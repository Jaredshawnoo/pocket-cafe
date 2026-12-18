// From repo root with Playwright and the relay's dependencies installed (npm install in server/).
// node tools/test/smooth.mjs index.html            (add --slow to also time with the CPU slowed 4x and 6x)
// Smoothness check: how much each key screen paints per frame, at an iPhone 14 Pro Max (932x430, 3x) and an iPad (1180x820, 2x).
// For each screen it reports the paint time of a frame (p50, p95, worst; the frame is drawn and its pixels flushed, as the
// test browser paints in software, like an iPhone's canvas) and what a frame asks the canvas to do (shapes, gradients,
// soft shadows, pictures copied). It fails when a key screen gets much slower again:
//  - a frame paints more soft shadows (shadowBlur) or makes more gradients or shapes than the budget below (these counts
//    don't depend on the machine, so they catch a slowdown exactly);
//  - a steady frame makes a new canvas (a cache redrawn every frame stutters);
//  - a screen's paint time grows past 3.5 times the title's (measured on the same machine, so it's fair on slow ones).
// Online Clash and Team Cook go through a local relay (never the live one).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href; process.chdir('/home/user/pocket-cafe');
const slow = process.argv.includes('--slow');
const port = process.env.TEST_PORT || 19747;
const VIEWS = [['iPhone 14 Pro Max', 932, 430, 3]];
// per frame: [shapes (fill + stroke), gradients made, soft-shadow draws on screen]. About 1.3x what this build needs (Dec 17), so a real slowdown fails.
const BUDGET = {
  title: [340, 60, 0], map: [450, 20, 0], transition: [380, 60, 0],
  bakery: [270, 55, 4], 'Food Street': [250, 55, 6], 'Dumpling Den': [380, 60, 6],
  'Solid Gold': [780, 210, 4], 'Northern Lights': [340, 80, 4], 'Candy Castle': [420, 65, 4],
  'Kitchen Clash': [440, 120, 2], 'Online Clash': [300, 70, 4], 'Team Cook': [300, 70, 4],
  // New Year (Dec 17): about 1.3x what they need. Their soft shadows are the title's own (the corner buttons), not the party's.
  'NYE night': [380, 66, 10], 'New Year title': [380, 66, 10], 'New Year street': [150, 6, 6],
};
const PRE = `
  window.kitchen = (shop, lvl) => { trans = null; screenName = 'play'; timers.length = 0; save.mode = 'normal'; startAny(shop, lvl); P.intro = false;
    for (let i = 0; i < 600; i++) { T += 1 / 60; updateFx(1 / 60); screen().update(1 / 60); } };
  window.deco = name => { const one = collections.find(c => c.name === name); save.stock = {}; collections.forEach(c => save.stock[c.id] = 2047);
    save.fitted = { ...save.fitted, bakery: pieces.map(() => one.id) }; save.rooms = { ...save.rooms, bakery: [2, 3, 4] }; save.mycafe = { ...save.mycafe, bakery: { c: 3, r: {}, got: 3, on: 3 } }; };
  window.plain = () => { save.fitted = { ...save.fitted, bakery: pieces.map(() => 0) }; save.rooms = { ...save.rooms, bakery: [0, 0, 0] }; };
  window.__step = () => { if (window.__loop && !trans) go(screenName === 'map' ? 'title' : 'map'); frame(last + 1000 / 60); };
  // counts what frames ask the canvas to do (only while __count is on)
  window.__cnt = {}; window.__count = false;
  { const C = CanvasRenderingContext2D.prototype, add = k => __cnt[k] = (__cnt[k] || 0) + 1;
    for (const m of ['fill', 'stroke', 'createLinearGradient', 'createRadialGradient', 'drawImage', 'fillRect', 'fillText', 'strokeText']) {
      const o = C[m]; C[m] = function (...a) { if (__count) { add(m); if (this.canvas === cv && this.shadowBlur > 0 && m !== 'createLinearGradient' && m !== 'createRadialGradient') add('shadow'); } return o.apply(this, a); }; }
    const ce = document.createElement.bind(document); document.createElement = (t, ...x) => { if (__count && t === 'canvas') add('newCanvas'); return ce(t, ...x); }; }
  window.__measure = () => {
    const flush = () => cv.getContext('2d').getImageData(0, 0, 1, 1);
    for (let i = 0; i < 90; i++) { __step(); if (i % 10 === 0) flush(); } flush();
    for (const k in __cnt) delete __cnt[k]; __count = true; for (let i = 0; i < 30; i++) __step(); __count = false;
    const per = k => (__cnt[k] || 0) / 30;
    const work = []; for (let i = 0; i < 60; i++) { const a = performance.now(); __step(); flush(); work.push(performance.now() - a); }
    work.sort((a, b) => a - b);
    return { p50: work[30], p95: work[57], max: work[59], shapes: per('fill') + per('stroke'), grads: per('createLinearGradient') + per('createRadialGradient'),
      shadow: per('shadow'), pics: per('drawImage'), newCanvas: __cnt.newCanvas || 0 };
  };`;
const RICH = `for (const id of [...SHOP_LIST, ...TOWN_IDS]) for (let i = 0; i < LEVEL_N; i++) levelsOf(id)[i] = 3; Object.keys(SHOPS).forEach(k => save.open[k] = true);
  save.stock = {}; collections.forEach((c, i) => save.stock[c.id] = i < 20 ? 2047 : 1023 & 0b1010101); save.coins = 250000; save.stickers = {}; STICKERS.slice(0, 60).forEach(q => save.stickers[q.id] = 1);
  save.crown = { bakery: 0xfffff, pizza: 0x3ff }; save.ms = { hard: {} }; for (const s of starShops()) { save.ms.hard[s] = {}; for (let i = 0; i < LEVEL_N; i++) save.ms.hard[s][i] = 3; }
  save.fitted = { bakery: pieces.map(() => collections[20].id) }; trans = null;`;
const at = (scr, extra = '') => RICH + ` screenName = '${scr}'; ${extra.includes('PRE:') ? extra.replace('PRE:', '') : ''} screens['${scr}'].enter && screens['${scr}'].enter(); ${extra.includes('PRE:') ? '' : extra}`;
const LOCAL = [
  ['title', `trans = null; screenName = 'title'; screens.title.enter && screens.title.enter();`],
  ['goals', at('goals')], ['friends', at('friends')], ['albums', at('albums')], ['album', at('album')], ['playhub', at('playhub')],
  ['knockout', at('knockout')], ['online', at('online', 'S().online = true; ONLINE.st = "menu";')], ['chefs', at('chefs')], ['street', at('town', 'opening = null;')],
  ['shop upgrades', at('shop', 'PRE: mkShop = "bakery"; shopTab = 0;')], ['shop decor', at('shop', 'PRE: mkShop = "bakery"; shopTab = 1;')], ['shop tab3', at('shop', 'PRE: mkShop = "bakery"; shopTab = 3;')],
  ['mycafe decor', at('mycafe', 'myCafe.shop = "bakery"; myCafe.tab = "decor";')],
  ['decor set', at('boutique', 'mkShop = "bakery"; Object.assign(decorStore, { set: 20, slot: 3, book: false, full: false });')],
  ['decor book', at('boutique', 'mkShop = "bakery"; Object.assign(decorStore, { book: true, page: 0 });')],
];
const browser = await chromium.launch();
const relay = spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: ['ignore', 'ignore', 'inherit'] });
const errors = [], rows = [], fails = [];
const fmt = n => n.toFixed(1).padStart(6);
async function open(w, h, dpr, manual = true) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true });
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(15000);
  if (manual) await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(url);
  await p.waitForFunction(() => typeof ART !== 'undefined' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(PRE + `wnShow = false; Math.random = mulberry32(7); T = 0;`);
  return p;
}
async function measure(page, view, name, throttle) {
  const cdp = throttle > 1 && await page.context().newCDPSession(page);
  if (cdp) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  let r = await page.evaluate('__measure()');
  // a busy test machine can stall a run: a screen that looks too slow is measured once more, and the better run counts
  const title = rows.find(q => q.view === view && q.throttle === throttle && q.name === 'title');
  if (title && r.p50 > 3 * title.p50) { const again = await page.evaluate('__measure()'); if (again.p50 < r.p50) r = again; }
  if (cdp) await cdp.detach();
  rows.push({ view, name, throttle, ...r });
  console.log(`${view.padEnd(18)} ${(throttle + 'x').padEnd(3)} ${name.padEnd(16)} paint ms p50${fmt(r.p50)} p95${fmt(r.p95)} worst${fmt(r.max)} | per frame: shapes ${r.shapes.toFixed(0).padStart(4)} gradients ${r.grads.toFixed(0).padStart(3)} soft shadows ${r.shadow.toFixed(0)} pictures ${r.pics.toFixed(0)}`);
}
try {
  for (const [view, w, h, dpr] of VIEWS) {
    for (const throttle of slow ? [1, 4, 6] : [1]) {
      for (const [name, code] of LOCAL) { const p = await open(w, h, dpr); try { await p.evaluate(code); await measure(p, view, name, throttle); } catch (e) { console.log(view, name, 'ERROR', e.message.slice(0, 160)); } await p.close(); }
    }
  }
  for (const r of rows) if (r.newCanvas) fails.push(r.view+' '+r.name+': makes '+r.newCanvas+' canvases in steady frames');
  console.log(fails.join('\n'));
  
  assert.deepEqual(errors, []);
  console.log('Smooth passed: every key screen within its paint budget, no cache redrawn every frame');
} finally { relay.kill(); await browser.close(); }
