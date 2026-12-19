// From repo root with Playwright and the relay's dependencies installed (npm install in server/).
// node tools/test/smooth.mjs index.html            (about 8 minutes; add --slow to also time with the CPU slowed 4x and 6x)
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

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const slow = process.argv.includes('--slow');
const port = process.env.TEST_PORT || 19747;
const VIEWS = [['iPhone 14 Pro Max', 932, 430, 3], ['iPad', 1180, 820, 2]];
// per frame: [shapes (fill + stroke), gradients made, soft-shadow draws on screen]. About 1.3x what this build needs (Dec 17), so a real slowdown fails.
const BUDGET = {
  title: [340, 60, 0], map: [450, 20, 0], transition: [380, 60, 0],
  bakery: [270, 55, 4], 'Food Street': [250, 55, 6], 'Dumpling Den': [380, 60, 6],
  'Solid Gold': [780, 210, 4], 'Northern Lights': [340, 80, 4], 'Candy Castle': [420, 65, 4],
  'Kitchen Clash': [440, 120, 2], 'Online Clash': [300, 70, 4], 'Team Cook': [300, 70, 4],
  // New Year (Dec 17): about 1.3x what they need. Their soft shadows are the title's own (the corner buttons), not the party's.
  'NYE night': [380, 66, 10], 'New Year title': [380, 66, 10], 'New Year street': [150, 6, 6],
  // Menus (Dec 18): panels cast cached shadows (softShadow) and the decor room preview is painted once per look (u_studio.js),
  // so these stay near the title's cost. About 1.3x what they need; the album's are its photo captions' small text shadows.
  friends: [30, 5, 0], goals: [55, 5, 0], albums: [85, 20, 0], album: [190, 12, 8], playhub: [220, 50, 0], knockout: [50, 5, 0], online: [100, 8, 0],
  'My Café decor': [120, 10, 0], 'decor set': [530, 65, 0], 'decor luxe': [590, 50, 0], 'decor book': [40, 18, 0], 'trophy room': [60, 10, 0],
  // Shop fronts and the looks in My Café (Dec 19): the set page and book paint their pictures once; the title with a front costs what the plain title does
  'shop fronts': [65, 6, 0], 'fronts book': [20, 18, 0], 'title front': [340, 60, 0], 'My Café front': [65, 6, 0], 'My Café chef': [100, 24, 0], 'shop kitchen': [175, 15, 0],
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
const LOCAL = [
  ['title', `trans = null; screenName = 'title'; screens.title.enter && screens.title.enter();`],
  ['map', `trans = null; screenName = 'map'; screens.map.enter && screens.map.enter();`],
  ['transition', `trans = null; screenName = 'map'; screens.map.enter && screens.map.enter(); window.__loop = true;`],
  ['bakery', `plain(); kitchen('bakery', 9);`],
  ['Food Street', `kitchen('district0', 9);`],
  ['Dumpling Den', `kitchen('district6', 9);`],
  ['Solid Gold', `deco('Solid Gold'); kitchen('bakery', 9);`],
  ['Northern Lights', `deco('Northern Lights'); kitchen('bakery', 9);`],
  ['Candy Castle', `deco('Candy Castle'); kitchen('bakery', 9);`],
  // New Year (zh_newyear.js): the title on New Year's Eve after dark (snow, fireworks, the ribbon, balloons, the advent present),
  // the title in the New Year look after dark (confetti too) and the Food Street strip with confetti
  ['NYE night', `clockNow = () => new Date(2026, 11, 31, 21); seasonMemo.t = -1; trans = null; screenName = 'title'; screens.title.enter && screens.title.enter();`],
  ['New Year title', `clockNow = () => new Date(2027, 0, 1, 21); seasonMemo.t = -1; trans = null; screenName = 'title'; screens.title.enter && screens.title.enter();`],
  ['New Year street', `clockNow = () => new Date(2027, 0, 2, 12); seasonMemo.t = -1; trans = null; townFree = false; screenName = 'town'; screens.town.enter && screens.town.enter(); opening = null;`],
  // menus, with every decor set bought (the decor screens show the room preview)
  ...[['friends'], ['goals'], ['albums'], ['album'], ['playhub'], ['knockout'], ['online', `S().online = true; ONLINE.st = 'menu';`],
    ['My Café decor', `myCafe.shop = 'bakery'; myCafe.tab = 'decor';`, 'mycafe'],
    ['decor set', `Object.assign(decorStore, { set: 20, slot: 3 });`, 'boutique'], ['decor luxe', `Object.assign(decorStore, { set: collections.findIndex(c => luxeOf(c)), full: true });`, 'boutique'],
    ['decor book', `Object.assign(decorStore, { book: true, page: 1 });`, 'boutique'], ['trophy room', '', 'trophies'],
    ['shop fronts', `save.fstock = {}; collections.forEach(c => save.fstock[c.id] = 2047); save.front = FRONT_PIECES.map((_, i) => 1 + (i * 3) % 20); Object.assign(frontStore, { set: 4, slot: 2, book: false, full: false });`, 'fronts'],
    ['fronts book', `save.fstock = {}; collections.forEach(c => save.fstock[c.id] = 2047); Object.assign(frontStore, { book: true, page: 1 });`, 'fronts'],
    ['My Café front', `save.fstock = {}; collections.forEach(c => save.fstock[c.id] = 2047); save.front = FRONT_PIECES.map((_, i) => 1 + (i * 3) % 20); myCafe.shop = 'bakery'; myCafe.tab = 'front';`, 'mycafe'],
    ['My Café chef', `myCafe.shop = 'bakery'; myCafe.tab = 'chef';`, 'mycafe'],
    ['shop kitchen', `shopTab = 0;`, 'shop'],
    ['title front', `save.fstock = {}; collections.forEach(c => save.fstock[c.id] = 2047); save.front = FRONT_PIECES.map((_, i) => 1 + (i * 3) % 20);`, 'title']].map(([name, after = '', scr = name]) => [name,
    `save.stock = {}; collections.forEach(c => save.stock[c.id] = 2047); save.coins = 250000; Object.keys(SHOPS).forEach(k => save.open[k] = true);
     trans = null; mkShop = 'bakery'; screenName = '${scr}'; screens['${scr}'].enter && screens['${scr}'].enter(); ${after}`]),
  ['Kitchen Clash', `plain(); trans = null; duoShop = 'bakery'; startBattle(); screenName = 'battle'; for (let i = 0; i < 300; i++) { T += 1 / 60; updateFx(1 / 60); screen().update(1 / 60); }`],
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
  await p.evaluate(PRE + `wnShow = false; Math.random = mulberry32(7); ordersFixed = 1; T = 0; // ordersFixed: the same orders the budgets were set for (levels are random since v0.94)`);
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
      for (const [name, code] of LOCAL) { const p = await open(w, h, dpr); await p.evaluate(code); await measure(p, view, name, throttle); await p.close(); }
      // Online Clash and Team Cook, host and guest through the local relay; the host's frames are measured
      for (const [name, x] of [['Online Clash', 330], ['Team Cook', 670]]) {
        const [a, b] = [await open(w, h, dpr, false), await open(1024, 768, 2, false)];
        for (const p of [a, b]) await p.evaluate(port => { localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port); S().online = true; screenName = 'online'; trans = null; plain(); }, port);
        await a.evaluate("duoShop = 'bakery'; onlineHost()"); await a.waitForFunction("ONLINE.st === 'hosting' && !!ONLINE.code");
        await b.evaluate(c => { ONLINE.entry = c; onlineJoin(); }, await a.evaluate('ONLINE.code'));
        await Promise.all([a, b].map(p => p.waitForFunction("ONLINE.st === 'lobby' && !!ONLINE.token")));
        await a.waitForFunction('ONLINE.teamReady');
        await a.evaluate(`screens.online.draw(); screens.online.down({ s: { x: ${x}, y: 548 } })`);
        await Promise.all([a, b].map(p => p.waitForFunction("P?.online && BATTLE.state === 'play' && !trans")));
        await a.waitForTimeout(1500);
        await a.evaluate('window.requestAnimationFrame = () => 0'); await a.waitForTimeout(100);
        await measure(a, view, name, throttle);
        for (const p of [a, b]) { await p.evaluate('onlineQuit()').catch(() => {}); await p.close(); }
      }
    }
  }
  for (const r of rows) {
    const [shapes, grads, shadow] = BUDGET[r.name], tag = `${r.view} ${r.name}`;
    if (r.shapes > shapes) fails.push(`${tag}: ${r.shapes.toFixed(0)} shapes a frame (budget ${shapes})`);
    if (r.grads > grads) fails.push(`${tag}: ${r.grads.toFixed(0)} gradients a frame (budget ${grads})`);
    if (r.shadow > shadow) fails.push(`${tag}: ${r.shadow.toFixed(0)} soft-shadow draws a frame (budget ${shadow})`);
    if (r.newCanvas) fails.push(`${tag}: makes ${r.newCanvas} canvases in steady frames`);
    const title = rows.find(q => q.view === r.view && q.throttle === r.throttle && q.name === 'title');
    if (r.throttle === 1 && r.p50 > Math.max(3.5 * title.p50, 4)) fails.push(`${tag}: paints in ${r.p50.toFixed(1)} ms, over 3.5x the title (${title.p50.toFixed(1)} ms)`);
  }
  assert.deepEqual(fails, [], 'screens that got slower');
  assert.deepEqual(errors, []);
  console.log('Smooth passed: every key screen within its paint budget, no cache redrawn every frame');
} finally { relay.kill(); await browser.close(); }
