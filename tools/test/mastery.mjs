// node tools/test/mastery.mjs index.html [screenshot folder]
// Mastery (zv_mastery.js): crown days on Normal and Hard, a shop mastered with 3 timed stars on every level,
// the gold trophy in its kitchen, the Master pill, and the stickers. Relaxed and Easy never give a crown,
// and Relaxed stars never master a shop.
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
  // the rules, with the frame loop stopped so nothing moves between steps
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  await page.goto(file);
  await page.waitForFunction("typeof mastered==='function'", null, { polling: 50 });
  const r = await page.evaluate(() => {
    const o = {};
    const step = (n = 10) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
    const day = (shop, i, mode, f = {}) => {
      save.mode = mode; startAny(shop, i); go('play'); step(); P.intro = false;
      P.served = 6; P.score = 1e6; P.coins = f.coins ?? 0; P.lost = f.lost || 0; P.burnt = f.burnt || 0; if (f.free) P.free = true;
      finishLevel(); return P.result;
    };
    wnShow = false; save.open.pizza = true;
    // other news (a shop to open, the neon sign) rightly comes first on the card, so keep it out of the way
    save.coins = 0; save.mycafe = { pizza: { c: 9, r: {}, got: 3, on: 3 } };
    let res; const c0 = save.coins; save.coins = 0; res = day('pizza', 3, 'easy', { coins: 0 }); save.coins = c0; /* no "You can open" news ahead of the hint */ o.easy = [res.stars, !!res.crown, hasCrown('pizza', 3), res.unlock];
    res = day('pizza', 0, 'normal');
    o.crown = [res.stars, !!res.crown, hasCrown('pizza', 0), res.unlock, !!save.stickers.crown_day];
    res = day('pizza', 1, 'hard', { burnt: 1 }); o.burnt = [res.stars, !!res.crown, hasCrown('pizza', 1), res.unlock];
    res = day('pizza', 2, 'normal', { lost: 1 }); o.lost = [!!res.crown, hasCrown('pizza', 2), res.unlock];
    res = day('pizza', 4, 'relaxed'); o.relaxed = [res.stars, !!res.crown, hasCrown('pizza', 4), res.unlock || ''];
    res = day('pizza', 0, 'normal'); o.again = [!!res.crown, !!res.newCrown];
    // Master: Relaxed stars alone never master a shop
    for (let i = 0; i < LEVEL_N; i++) levelsOf('taco')[i] = 3;
    o.relaxedMaster = mastered('taco');
    // nineteen levels with 3 timed stars, then the last one on Normal
    save.ms ||= {}; (save.ms.easy ||= {}).pasta = {}; for (let i = 0; i < LEVEL_N - 1; i++) { save.ms.easy.pasta[i] = 3; levelsOf('pasta')[i] = 3; }
    o.before = mastered('pasta'); save.open.pasta = true;
    res = day('pasta', LEVEL_N - 1, 'normal');
    o.master = [mastered('pasta'), !!res.master, res.unlock, !!save.stickers.master_shop];
    o.wallKey = masterWallKey();
    // stars from before settings were kept count
    save.oldStars ||= {}; save.oldStars.burger = {}; for (let i = 0; i < LEVEL_N; i++) save.oldStars.burger[i] = 3;
    o.old = mastered('burger');
    // every shop mastered: the Grand master sticker on the next finished day
    for (const s of boardStarShops()) { (save.ms.hard ||= {})[s] = {}; for (let i = 0; i < LEVEL_N; i++) save.ms.hard[s][i] = 3; }
    save.stickers.master_shop = 0; delete save.stickers.master_shop; save.ms.hard.bakery[5] = 2; save.ms.easy.bakery = {}; delete save.oldStars.bakery;
    res = day('bakery', 5, 'hard'); o.all = [masterShops().length, boardStarShops().length, !!save.stickers.master_all];
    // nothing of it goes to the leaderboard profile
    o.board = String(JSON.stringify(boardProfile(save))).includes('crown');
    // a crown survives a save and load
    persist(); o.kept = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => localStorage.getItem(k)?.includes('"crown"')) || 'null') || 'null') !== null;
    return o;
  });
  check('1 a 3-star Normal day with no slip-ups earns a crown', r.crown[0] === 3 && r.crown[1] && r.crown[2] && r.crown[4], JSON.stringify(r.crown));
  check('1b the card says so', r.crown[3] === 'Crown earned! No slip-ups', r.crown[3]);
  check('2 burnt food: no crown, and the card says why', r.burnt[0] === 3 && !r.burnt[1] && !r.burnt[2] && r.burnt[3] === 'A crown needs nothing burnt', JSON.stringify(r.burnt));
  check('3 a guest who walked off: no crown', !r.lost[0] && !r.lost[1], JSON.stringify(r.lost));
  check('4 Easy: no crown, a hint to try Normal or Hard', r.easy[0] === 3 && !r.easy[1] && !r.easy[2] && r.easy[3] === 'Win on Normal or Hard for a crown', JSON.stringify(r.easy));
  check('5 Relaxed: no crown and no crown hint', !r.relaxed[1] && !r.relaxed[2] && !/crown/i.test(r.relaxed[3]), JSON.stringify(r.relaxed));
  check('6 a crown day again shows the crown without a new one', r.again[0] && !r.again[1]);
  check('7 Relaxed stars never master a shop', r.relaxedMaster === false);
  check('8 the last 3-star level masters the shop', !r.before && r.master[0] && r.master[1] && r.master[3], JSON.stringify(r.master));
  check('8b the card names the reward', r.master[2] === 'Pasta Palace mastered! A gold trophy', r.master[2]);
  check('8c the kitchen wall picture redraws with the trophy', r.wallKey === '|master', r.wallKey);
  check('9 stars from older saves count', r.old === true);
  check('10 every shop mastered earns Grand master', r.all[0] === r.all[1] && r.all[2], JSON.stringify(r.all));
  check('11 crowns stay off the leaderboard', r.board === false);
  check('12 crowns are kept in the save', r.kept === true);

  // pictures: the shelf trophy, the Master pill, the map crown, the results card
  for (const [w, h, tag] of [[852, 393, '852'], [568, 320, '568']]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(file); await p.waitForFunction("typeof mastered==='function' && typeof screens!=='undefined'");
    await p.evaluate(() => {
      wnShow = false; save.mode = 'normal'; for (const s of ['bakery', 'pizza', 'district0']) { save.open[s] = true; ((save.ms ||= {}).normal ||= {})[s] = {}; for (let i = 0; i < LEVEL_N; i++) { save.ms.normal[s][i] = 3; levelsOf(s)[i] = 3; } }
      save.open.taco = true; save.crown = { pizza: 0b1011, taco: 1 }; for (let i = 0; i < 8; i++) levelsOf('taco')[i] = 3; persist();
    });
    const shot = async name => { if (!out) return; await p.waitForTimeout(500); await p.screenshot({ path: join(out, name + '-' + tag + '.png') }); };
    const kitchen = async shop => { await p.evaluate(s => { startAny(s, 3); go('play'); }, shop); await p.waitForTimeout(400); await p.evaluate(() => { P.intro = false; }); };
    for (const s of ['pizza', 'bakery', 'district0']) {
      await kitchen(s);
      const drawn = await p.evaluate(() => masterWallKey());
      check(`13 ${s}: the trophy is up in its kitchen (${tag})`, drawn === '|master');
      await shot('trophy-' + s);
    }
    await p.evaluate(() => { curShop = 'pizza'; go('map'); }); await shot('map-crowns');
    await p.waitForTimeout(600); await p.evaluate(() => { go('town'); }); await p.waitForTimeout(900); await p.evaluate(() => { const ids = streetIds(), at = townPos(ids.indexOf('pizza')); street.x = street.to = street.x + at.x - 500; }); await shot('street-master');
    await p.evaluate(() => { save.mode = 'hard'; startAny('taco', 1); go('play'); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { P.intro = false; P.served = 6; P.score = 1e6; P.coins = 300; P.lost = 0; P.burnt = 0; finishLevel(); });
    await p.waitForTimeout(1900); if (out) await p.screenshot({ path: join(out, 'result-crown-' + tag + '.png') });
    await p.close();
  }
  check('page errors', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
} finally { await browser.close(); }
console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
