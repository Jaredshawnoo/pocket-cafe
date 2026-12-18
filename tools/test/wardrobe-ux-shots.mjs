// node tools/test/wardrobe-ux-shots.mjs <html> <outdir> <before|after>
// Review pictures for the wardrobe UX pass (Dec 18, docs/review/wardrobe-ux): the same scenes on the old and the new
// build, as small JPEGs, at 568x320, a notched landscape iPhone (852x393 with its safe areas) and an iPad (1180x820),
// right and left hand:
//   shop-tiles   the Shop's Chef tab, Hats: an equipped hat (Santa), an owned one, one tried on (the witch hat, not
//                bought), and locked ones (the gold crown at Lv 30, the beret's sticker)
//   ward-face    the wardrobe's Face tab: glasses worn (and, on the new build, the star sticker with them), owned
//                sunglasses tried on
//   chef-card    the chef screen in the stress-test outfit: star crown, cherry clip, monocle and gold whisk
//   badge        online Team Cook's bar with the same chef as the tiny kitchen badge (no relay: a stand-in socket)
//   busy-moods   a busy bakery shift with the same fox guest in dark sunglasses three times: happy, waiting, upset
//                (guests didn't change, so only the new build: the pictures would be the same)
// Plus two sheets (toque-steady, badges): see SHEETS below (toque-steady is for the wear builder's alignment work).
// Uses only the page's own storage: no real saves, relay or leaderboard. Fails on any page error.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir } from 'node:fs/promises';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3] || 'docs/review/wardrobe-ux', tag = process.argv[4] || 'after';
await mkdir(out, { recursive: true });
// [name, width, height, safe-area padding, pixel density]
const SIZES = [['568x320', 568, 320, null, 1.5], ['iphone-852x393', 852, 393, '0px 59px 21px 59px', 1.5], ['ipad-1180x820', 1180, 820, '24px 0px 20px 0px', 1]];
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; navCard = null; navBought = null; if (typeof lvCard !== 'undefined') lvCard = null; popups.length = 0; screenName = id; screen().enter?.(); step(2); };
  var wear = look => { const pr = PROF.list[PROF.cur]; Object.assign(pr, lookFields({ ...lookOf(pr), ...look })); saveProfiles(); spriteCache.clear(); };
  var pageWith = (mode, id) => { for (let pg = 0; pg < 12; pg++) { WD.page = pg; if (wardGrid(mode).tiles.some(t => t.it.id === id)) return; } };
`;
// a chef part-way through (Chef Level 13-ish), a bear, with a few things bought
const SEED = `(() => {
  ['bakery', 'pizza', 'taco', 'pasta'].forEach(k => save.open[k] = true); save.coins = 2480; save.mode = 'normal';
  for (let i = 0; i < 15; i++) levelsOf('bakery')[i] = 3; for (let i = 0; i < 12; i++) levelsOf('pizza')[i] = 3;
  save.ward = ['santa', 'headband', 'shades', 'starcheek', 'monocle', 'starcrown', 'cherryclip', 'goldwhisk', 'bunnyband'];
  const pr = PROF.list[PROF.cur]; pr.kind = 'bear'; saveProfiles(); persist();
  S().reduceMotion = true; Math.random = mulberry32(7); T = 10; curShop = 'bakery';
})()`;
const STRESS = `{ hat: 'starcrown', clip: 'cherryclip', face: 'monocle', held: 'goldwhisk', cheek: 'nocheek' }`;
const LIST = [
  ['shop-tiles', `wear({ hat: 'santa', face: 'noface', cheek: 'nocheek', held: 'nohold', clip: 'noclip' }); backTo = 'title'; shopTab = 4; at('shop'); wardDraw('shop'); WD.tab = 0; pageWith('shop', 'crown'); wardTap(WARD_BY.witch, 'shop', 0, 0)`],
  ['ward-face', `wear({ hat: 'santa', face: 'glasses', cheek: 'starcheek' }); at('wardrobe'); WD.tab = 1; WD.page = 0; wardTap(WARD_BY.shades, 'wardrobe', 0, 0)`],
  ['chef-card', `wear(${STRESS}); chefPick = false; at('chefs')`],
  ['badge', `wear(${STRESS}); ONLINE.host = true; ONLINE.other = { kind: 'cat', col: '#cfcfd8' }; ONLINE.ws = { readyState: 0, send() {}, close() {} }; startOnlineBattle('bakery', true); step(120); P.intro = false; step(2)`],
  ['busy-moods', `wear(${STRESS}); P = null; startAny('bakery', 8); trans = null; screenName = 'play'; step(5); P.intro = false;
    for (let i = 0; i < 3; i++) spawnCustomer(); step(80);
    P.slots.forEach((c, i) => { if (!c) return; Object.assign(c, { kind: 'fox', acc: 'shades', critic: false, vip: false, state: 'wait', t: 2, x: CL().spots[c.slot].x, mood: ['giggle', 'idle', 'sad'][c.slot], moodT: 999 }); c.pat = c.patMax * [0.9, 0.6, 0.12][c.slot]; });
    P.oven = P.oven.map((o, i) => ({ what: i === 1 ? 'cookie' : 'cup', st: ['bake', 'done', 'burnt'][i % 3], t: 0.3 }));
    P.trays = P.trays.map((_, i) => [{ k: 'cup', frost: 'straw', tiers: 3, spr: true, cherry: true }, { k: 'cookie' }, { k: 'batter', fill: 2 }, { k: 'cup', frost: 'choc', tiers: 2 }, null][i % 5]); step(2)`],
];
const browser = await chromium.launch(); const errors = []; let n = 0;
for (const [size, w, h, pad, dpr] of SIZES) for (const left of [false, true]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(`${size}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; localStorage.setItem('pocketcafe.whatsnew', 'v9'); Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof WARD === 'object' && Object.keys(ART).every(n => artOK(n)) && Object.values(CH_PIC_ART).every(a => a.im.complete && a.im.naturalWidth), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#saveStatus { display: none !important; }' });
  await page.evaluate(([p, left]) => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; S().leftHand = left; spriteCache.clear(); bgCache.clear(); }, [pad, left]);
  await page.evaluate(HELPERS + SEED);
  for (const [file, js] of LIST) {
    if (file === 'busy-moods' && tag === 'before') continue;
    try { await page.evaluate(HELPERS + `PROF.list[PROF.cur].kids = false; P = null; BATTLE.on = false; S().leftHand = ${left}; ${js}; frame(last);`); }
    catch (e) { errors.push(`${size} ${file}: ${e.message.split('\n')[0]}`); continue; }
    await page.screenshot({ path: join(out, `${file}-${size}-${left ? 'left' : 'right'}-${tag}.jpg`), type: 'jpeg', quality: 62 }); n++;
  }
  await page.close();
}
// Two sheets at 1000x625: every animal in the toque and in a beanie side by side, with the hatless chef's eye line (red)
// and feet (blue) across both, and the kitchen badge (Team Cook's, r 20, zoomed 1.6x) with tall hats and the stress outfit.
const SHEETS = [
  ['toque-steady', `screens.__t = { draw() { ctx.fillStyle = '#fff8f0'; ctx.fillRect(-500, -500, 3000, 2000);
    KINDS.forEach((k, i) => { const x = 60 + (i % 5) * 196, y = 154 + ((i / 5) | 0) * 300, r = 50;
      for (const [j, hat] of [[0, 'toque'], [1, 'beanie']]) drawChefLook({ ...lookOf({ kind: k.kind }), hat }, x + j * 92, y, r);
      const H = chPicHead({ kind: k.kind, chef: true, hatless: true, full: true }, x, y, r);
      line(x - 50, H.eye, x + 150, H.eye, 1.5, 'rgba(255,0,0,.7)'); line(x - 50, H.base, x + 150, H.base, 1.5, 'rgba(0,0,255,.7)'); }); } }; at('__t')`],
  ['badges', `screens.__t = { draw() { ctx.fillStyle = '#7fb0d8'; ctx.fillRect(-500, -500, 3000, 2000);
    const looks = [{ hat: 'toque' }, { hat: 'witch' }, { hat: 'bunnyband' }, { hat: 'partyhat' }, { hat: 'starcrown', clip: 'cherryclip', face: 'monocle', held: 'goldwhisk' }, { hat: 'santa', held: 'balloon' }, { hat: 'sunhat', face: 'diamondspecs', cheek: 'starcheek' }, { hat: 'hearts' }];
    ['bear', 'cat', 'bunny', 'hedgehog', 'fox'].forEach((k, j) => looks.forEach((L, i) => { const x = 80 + i * 112, y = 92 + j * 112;
      const pr = { kind: k, ...lookFields({ ...lookOf({ kind: k }), ...L }) };
      ctx.save(); ctx.translate(x, y); ctx.scale(1.6, 1.6); circ(0, 0, 30, '#ffffff', 4, '#3f8fd8'); chefFace(pr, 0, 3, 20); ctx.restore(); })); } }; at('__t')`]];
{ const page = await browser.newPage({ viewport: { width: 1000, height: 625 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push(`sheet: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; localStorage.setItem('pocketcafe.whatsnew', 'v9'); });
  await page.goto(url);
  await page.waitForFunction(() => typeof WARD === 'object' && Object.values(CH_PIC_ART).every(a => a.im.complete && a.im.naturalWidth), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: '#saveStatus { display: none !important; }' });
  await page.evaluate(() => { wnShow = false; S().reduceMotion = true; T = 10; });
  for (const [file, js] of SHEETS) { await page.evaluate(HELPERS + js + '; frame(last);'); await page.screenshot({ path: join(out, `${file}-${tag}.jpg`), type: 'jpeg', quality: 70 }); n++; }
  await page.close(); }
await browser.close();
console.log(errors.length ? 'page errors ' + JSON.stringify(errors) : `${n} pictures in ${out}, page errors []`);
if (errors.length) process.exitCode = 1;
