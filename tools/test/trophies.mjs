// node tools/test/trophies.mjs index.html [screenshot folder]
// Trophy room (zx_trophies.js): opened from the gold corner button in My Café; a trophy per shop (gold once mastered),
// stars then crowns under it, a gem per decor grade with its sets, the card a tap opens, Back closing the card and then
// going back to My Café, nothing changed in the save, and every tap area on screen on a phone and an iPad.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdirSync } from 'node:fs';
const file = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
let pass = 0, fail = 0;
const check = (name, ok, info = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); ok ? pass++ : fail++; };
const browser = await chromium.launch();
const errors = [];
try {
  for (const [view, w, h, dpr] of [['phone', 932, 430, 3], ['iPad', 1180, 820, 2]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); });
    await page.goto(file);
    await page.waitForFunction("typeof screens !== 'undefined' && !!screens.trophies", null, { polling: 50 });
    const r = await page.evaluate(() => {
      const o = {}, step = (n = 10) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } frame(last + 16); };
      const hud = id => hudButtons().find(b => b.id === id), tapHud = id => { const b = hud(id); b.tap(); step(20); };
      wnShow = false;
      // the bakery mastered with 7 crowns, taco 9 levels won, every Common set finished
      save.ms = { hard: { bakery: {} }, normal: { taco: {} } }; for (let i = 0; i < LEVEL_N; i++) save.ms.hard.bakery[i] = 3; for (let i = 0; i < 9; i++) save.ms.normal.taco[i] = 3;
      save.crown = { bakery: 0x7f }; save.stock = {}; gradeSets(0).forEach(c => save.stock[c.id] = 2047);
      go('mycafe'); step(30);
      const before = JSON.stringify(save); // (after My Café, which marks new pieces as seen)
      const btn = hud('trophies');
      o.button = !!btn; o.buttonInView = !!btn && btn.x >= 0 && btn.x + btn.w <= W && btn.y >= 0 && btn.w >= 44;
      const back = hud('back'); o.noOverlap = !!btn && !!back && btn.x > back.x + back.w;
      tapHud('trophies'); o.opened = screenName === 'trophies';
      const spots = trSpots(); o.shops = spots.filter(s => s.kind === 'shop').length; o.gems = spots.filter(s => s.kind === 'gem').length; o.story = spots.filter(s => s.kind === 'story').length;
      o.count = trWon() + '/' + trAll();
      o.bakeryLine = mastered('bakery') && trStars('bakery') === 60 && crownCount('bakery') === 7;
      o.tacoStars = trStars('taco');
      // every trophy and gem is tappable, and its spot lies inside the stage
      o.inside = spots.every(s => s.x - 46 >= 0 && s.x + 46 <= 1000 && s.y - 80 >= 92 && s.y + 80 <= 640);
      // tapping the bakery's trophy opens its card; a tap closes it
      const b0 = spots.find(s => s.shop === 'bakery'); screens.trophies.down({ s: { x: b0.x, y: b0.y - 30 } }); step();
      o.card = trBig?.shop === 'bakery'; o.cardLine = trShopLine('bakery');
      screens.trophies.down({ s: { x: 500, y: 320 } }); o.closed = trBig === null;
      // a tap between two Food Street trophies opens the nearer one
      const f2 = spots.filter(s => s.r === 1)[2]; screens.trophies.down({ s: { x: f2.x + 30, y: f2.y + 30 } }); o.near = trBig?.shop === f2.shop; trBig = null;
      const g = spots.find(s => s.kind === 'gem' && s.g === 0); screens.trophies.down({ s: { x: g.x, y: g.y - 30 } }); step();
      o.gemCard = trBig?.g === 0; o.gemLine = trGemLine(0); o.rareLine = trGemLine(1);
      // Back closes the card first, then goes to My Café
      tapHud('back'); o.backCloses = trBig === null && screenName === 'trophies';
      tapHud('back'); o.backHome = screenName === 'mycafe';
      o.saveSame = JSON.stringify(save) === before;
      // a new chef: every trophy pale, nothing broken
      save.ms = {}; save.crown = {}; save.oldStars = {}; save.hard = {}; save.stock = {};
      go('trophies'); step(30); o.fresh = trWon() + '/' + trAll() + ' ' + screenName;
      return o;
    });
    check(`${view}: gold trophy button in My Café, top right, clear of Back`, r.button && r.buttonInView && r.noOverlap);
    check(`${view}: it opens the Trophy room`, r.opened);
    check(`${view}: 13 shop trophies, 4 decor gems and the Story book`, r.shops === 13 && r.gems === 4 && r.story === 1, `${r.shops} + ${r.gems} + ${r.story}`);
    check(`${view}: count shows bakery mastered and Common sets done`, r.count === '2/18', r.count);
    check(`${view}: bakery 60 stars and 7 crowns, taco 27 stars`, r.bakeryLine && r.tacoStars === 27, String(r.tacoStars));
    check(`${view}: every spot on the stage`, r.inside);
    check(`${view}: a trophy opens its card, a tap closes it`, r.card && r.closed && /crown every level/.test(r.cardLine), r.cardLine);
    check(`${view}: a tap near a Food Street trophy opens that one`, r.near);
    check(`${view}: a gem opens its card`, r.gemCard && /yours/.test(r.gemLine) && /Finish \d+ more/.test(r.rareLine), r.gemLine + ' | ' + r.rareLine);
    check(`${view}: Back closes the card, then goes to My Café`, r.backCloses && r.backHome);
    check(`${view}: looking changes nothing in the save`, r.saveSame);
    check(`${view}: a new chef sees an empty room`, r.fresh === '0/18 trophies', r.fresh);
    if (out) { await page.evaluate(() => { go('trophies'); for (let i = 0; i < 30; i++) frame(last + 16); }); await page.screenshot({ path: join(out, `trophies-${view}.png`) }); }
    await page.close();
  }
  check('no page errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); }
console.log(fail ? `Trophy room: ${fail} failed, ${pass} passed` : `Trophy room passed: ${pass} checks`);
process.exit(fail ? 1 : 0);
