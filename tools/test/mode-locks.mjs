// node tools/test/mode-locks.mjs index.html [shots folder]
// Each difficulty is its own run: on Easy, Normal and Hard a level opens only once the level before it is won on that
// same setting. Relaxed and Kids mode keep best stars from any setting. Checks the level map (lock, yellow "next",
// faint stars), map taps, the next-level button after a win, the Expert row message, Food Street maps (Kitchen,
// Quick play, old pre-split access), the Chef Challenge's kitchen, the one-time hint card, that nothing in the save
// changes, and that old saves (tools/test/fixtures/lost-stars-*.json) keep their Hard wins open on Hard.
// With a shots folder: the same map on each setting and the hint, on an iPhone (932x430 at 3x) and an iPad (1180x820).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname, join } from 'node:path';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, shots = process.argv[3];
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const open = async (ls = null, w = 1000, h = 625, dpr = 1) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(`${w}x${h}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  if (ls) await page.addInitScript(ls => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.setItem('seeded', '1'); } }, ls);
  await page.goto(url);
  await page.waitForFunction(() => typeof modeLocks === 'function' && typeof placeOldStars === 'function');
  await page.evaluate(() => { wnShow = false; });
  return page;
};
// In the page: seed a save, read the map, tap it, finish a level.
const HELPERS = `
  var step = (n = 10) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; screenName = id; screen().enter?.(); step(2); };
  var draw = () => frame(last);
  var stars = (n, s = 3) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, s]));
  var seed = o => {
    PROF.list[PROF.cur].kids = !!o.kids;
    save.levels = { ...(o.best?.bakery || {}) }; save.lv = {}; for (const [k, v] of Object.entries(o.best || {})) if (k !== 'bakery') save.lv[k] = { ...v };
    save.ms = JSON.parse(JSON.stringify(o.ms || {})); save.hard = { ...(o.hard || {}) }; delete save.oldStars;
    save.village = JSON.parse(JSON.stringify(o.village || {})); save.mode = o.mode || 'normal'; save.modeTip = o.modeTip;
    Object.keys(SHOPS).forEach(k => save.open[k] = true); curShop = o.shop || 'bakery'; P = null; modeTip = null;
  };
  var keep = () => JSON.stringify({ c: save.coins, l: save.levels, lv: save.lv, ms: save.ms, h: save.hard, o: save.oldStars || null, r: save.records || null });
  // what the map draws: open, the yellow next level, and stars shown full / faint
  var look = (shop = curShop) => { const rec = []; const d = drawLevelNode;
    drawLevelNode = (s, i, p, open, st, isNext, ex, quick) => { rec[i] = { open, next: isNext, full: quick ? st : modeStarsAt(s, i, st), faint: quick ? 0 : st - modeStarsAt(s, i, st) }; return d(s, i, p, open, st, isNext, ex, quick); };
    try { if (shop.startsWith('district')) { plaza.actions = []; districtLevels(); } else { curShop = shop; screens.map.drawFg(); } } finally { drawLevelNode = d; }
    return rec; };
  var openList = rec => rec.map((r, i) => r.open ? i : -1).filter(i => i >= 0);
  var nextOf = rec => rec.map((r, i) => r.next ? i : -1).filter(i => i >= 0);
  // tap a level node on the map; returns what started (or 'no')
  var tapNode = i => { const sa = startAny, g = go, nn = sfx.no; let out = 'none';
    startAny = (s, l) => { out = s + ':' + l; }; go = () => {}; sfx.no = () => { out = 'no'; };
    try { timers.length = 0; screenName = 'map'; const n = nodePos(i); screens.map.down({ s: { x: n.x, y: n.y } }); timers.splice(0).forEach(t => t.fn()); }
    finally { startAny = sa; go = g; sfx.no = nn; } return out; };
  var tapDistrict = i => { const sa = startAny, g = go, nn = sfx.no, bt = beginTownCook; let out = 'none';
    startAny = (s, l) => { out = s + ':' + l; }; go = () => {}; sfx.no = () => { out = 'no'; }; beginTownCook = (k, s, l) => { out = 'quick:' + s + ':' + l; };
    try { screenName = 'plaza'; plaza.page = 'levels'; plaza.lock = 0; plaza.actions = []; districtLevels(); const n = nodePos(i); const hit = plaza.actions.find(b => inBox({ x: n.x, y: n.y }, b.x, b.y, b.w, b.h)); hit.fn(); }
    finally { startAny = sa; go = g; sfx.no = nn; beginTownCook = bt; } return out; };
  // play a level for real and finish it with a number of coins; returns the result buttons and the unlock line
  var play = (shop, i, coins) => { startAny(shop, i); screenName = 'play'; trans = null; P.intro = false; P.coins = coins; P.served = coins ? 6 : 0; finishLevel();
    return { buttons: resultButtons().map(b => b.id), unlock: P.result.unlock, stars: P.result.stars }; };
`;
const MODES = ['relaxed', 'easy', 'normal', 'hard'];
const range = n => Array.from({ length: n }, (_, i) => i);
let checks = 0;
const eq = (a, b, msg) => { checks++; assert.deepEqual(a, b, msg); };
try {
  const page = await open();
  const r = await page.evaluate(HELPERS + `(() => {
    const out = {};
    // 1. Won on Normal only (bakery 1-4): open on Normal, locked past level 1 on Easy and Hard, open in Relaxed.
    const normalOnly = { best: { bakery: stars(4) }, ms: { normal: { bakery: stars(4) } } };
    out.normalOnly = {};
    for (const m of ${JSON.stringify(MODES)}) { seed({ ...normalOnly, mode: m }); const before = keep(); const rec = look();
      out.normalOnly[m] = { open: openList(rec), next: nextOf(rec), faint0: rec[0].faint, full0: rec[0].full,
        tap2: tapNode(2), tap4: tapNode(4), tap5: tapNode(5), hintAt: (screens.map.hint(), hint && Math.round(hint.x)), node0: Math.round(nodePos(0).x), node4: Math.round(nodePos(4).x), same: keep() === before }; }
    // 2. Won in Relaxed only: open in Relaxed, locked on every timed setting.
    out.relaxedOnly = {};
    for (const m of ${JSON.stringify(MODES)}) { seed({ best: { pizza: stars(6, 3) }, mode: m, shop: 'pizza' }); const rec = look('pizza'); out.relaxedOnly[m] = { open: openList(rec), next: nextOf(rec), tap3: tapNode(3) }; }
    // 3. Kids mode: everything it had stays open, whatever setting the save holds, and no hint card.
    out.kids = {};
    for (const m of ${JSON.stringify(MODES)}) { seed({ best: { bakery: stars(8) }, ms: { hard: stars(1) }, mode: m, kids: true }); const rec = look(); out.kids[m] = { open: openList(rec), tap7: tapNode(7), tap8: tapNode(8) }; }
    seed({ best: { bakery: stars(8) }, mode: 'relaxed', kids: true }); at('map'); diffDown({ s: { x: diffBtnX('hard'), y: headerY } }, headerY); out.kidsTip = !!modeTip;
    // 4. The next-level button after a win, on the setting being played.
    seed({ ...normalOnly, mode: 'hard' }); out.hardWin0 = play('bakery', 0, 1e6);          // wins level 1 on Hard: level 2 opens there
    seed({ ...normalOnly, mode: 'hard' }); out.hardLose1 = play('bakery', 1, 0);           // no stars on Hard: no next, even with Normal stars
    seed({ ...normalOnly, mode: 'normal' }); out.normalLose1 = play('bakery', 1, 0);       // Normal already has level 2 won: next stays
    seed({ ...normalOnly, mode: 'relaxed' }); out.relaxedPlay = play('bakery', 2, 0);       // Relaxed: any star counts
    // after the Hard win, the map opens level 2 on Hard and leaves Normal as it was
    seed({ ...normalOnly, mode: 'hard' }); play('bakery', 0, 1e6); save.mode = 'hard'; out.afterHard = openList(look('bakery')); save.mode = 'normal'; out.afterHardNormal = openList(look('bakery'));
    // 5. The Expert row: winning level 15 on Hard after Normal says so, and its Try it plays an open level.
    seed({ best: { bakery: stars(15) }, ms: { normal: { bakery: stars(15) }, hard: { bakery: stars(14) } }, mode: 'hard' });
    out.expert = play('bakery', 14, 1e6); out.expertOpen = unlocked(15, 'bakery');
    // 6. Food Street: Kitchen levels per setting, Quick play and old pre-split access on every setting.
    out.district = {};
    for (const m of ${JSON.stringify(MODES)}) {
      seed({ best: { district1: stars(5) }, ms: { normal: { district1: stars(5) } }, village: { quickWins: { 1: 0b111 }, levels: { 1: 2 } }, mode: m });
      plaza.shop = 1; plaza.quick = false; const rec = look('district1');
      const res = { open: openList(rec), next: nextOf(rec), tap4: tapDistrict(4), tap5: tapDistrict(5) };
      plaza.quick = true; const q = look('district1'); res.quickOpen = openList(q); res.quickTap3 = tapDistrict(3); res.quickTap4 = tapDistrict(4); plaza.quick = false;
      play('district1', 2, 0); res.nextAfter3 = resultButtons().some(b => b.id === 'next');
      out.district[m] = res;
    }
    // 7. The Chef Challenge kitchen is shop-wide: it starts from the furthest level won on any setting.
    seed({ ...normalOnly, mode: 'hard' }); startChallenge('bakery'); out.chalLvl = P.lvl; P = null;
    // 8. The hint card: once per setting, only where levels lock again, never in Relaxed.
    seed({ ...normalOnly, mode: 'normal' }); at('map'); out.tips = [];
    const sw = m => { diffDown({ s: { x: diffBtnX(m), y: headerY } }, headerY); const t = modeTip && modeTip.mode; modeTip = null; return t; };
    out.tips.push(sw('hard'), sw('relaxed'), sw('normal'), sw('hard'), sw('easy'), sw('easy'));
    out.tipSaved = save.modeTip;
    seed({ best: { bakery: stars(3) }, ms: { normal: { bakery: stars(3) }, hard: { bakery: stars(3) } }, mode: 'normal' }); at('map'); out.tipNoLocks = sw('hard');
    // a tap while the card is up only puts it away
    seed({ ...normalOnly, mode: 'normal' }); at('map'); diffDown({ s: { x: diffBtnX('hard'), y: headerY } }, headerY); modeTip.t = 1; out.tapUnder = tapNode(0); out.tipGone = !modeTip;
    seed({ best: { district1: stars(5) }, ms: { normal: { district1: stars(5) } }, mode: 'normal' }); at('plaza'); townPage('levels', { shop: 1, quick: false }); districtLevels(); out.tipDistrict = sw('hard');
    PROF.list[PROF.cur].kids = false;
    return out;
  })()`);
  const n4 = range(5), n1 = [0];
  for (const m of MODES) {
    const o = r.normalOnly[m], timed = m === 'easy' || m === 'hard';
    eq(o.open, timed ? n1 : n4, `Normal-only save on ${m}: open levels`);
    eq(o.next, timed ? [0] : [4], `Normal-only save on ${m}: yellow next level`);
    eq(o.tap2, timed ? 'no' : 'bakery:2', `Normal-only save on ${m}: tap level 3`);
    eq(o.tap4, timed ? 'no' : 'bakery:4', `Normal-only save on ${m}: tap level 5`);
    eq(o.tap5, 'no', `Normal-only save on ${m}: tap level 6`);
    eq(o.hintAt, timed ? o.node0 : o.node4, `Normal-only save on ${m}: the map hint points at the furthest open level`);
    eq(o.same, true, `Normal-only save on ${m}: nothing in the save changes`);
    if (timed) eq([o.full0, o.faint0], [0, 3], `Normal-only save on ${m}: Normal stars show faint on the open level 1`);
    const q = r.relaxedOnly[m];
    eq(q.open, m === 'relaxed' ? range(7) : [0], `Relaxed-only save on ${m}: open levels`);
    eq(q.tap3, m === 'relaxed' ? 'pizza:3' : 'no', `Relaxed-only save on ${m}: tap level 4`);
    const k = r.kids[m];
    eq(k.open, range(9), `Kids mode on ${m}: everything it had stays open`);
    eq([k.tap7, k.tap8], ['bakery:7', 'bakery:8'], `Kids mode on ${m}: taps start levels`);
    const d = r.district[m];
    // levels 1-3 are old pre-split access (open everywhere); past that, Normal's wins open 4-6 on Normal (and Relaxed)
    eq(d.open, timed ? [0, 1, 2] : range(6), `Food Street on ${m}: open levels`);
    eq(d.next, timed ? [0] : [5], `Food Street on ${m}: yellow next level`);
    eq(d.tap4, timed ? 'no' : 'district1:4', `Food Street on ${m}: tap level 5`);
    eq(d.tap5, timed ? 'no' : 'district1:5', `Food Street on ${m}: tap level 6`);
    eq(d.quickOpen, [0, 1, 2, 3], `Food Street Quick play on ${m}: one order at a time, no settings`);
    eq([d.quickTap3, d.quickTap4], ['quick:1:3', 'no'], `Food Street Quick play on ${m}: taps`);
    eq(d.nextAfter3, !timed, `Food Street on ${m}: next button after a lost level 3`);
  }
  eq(r.kidsTip, false, 'Kids mode: no hint card');
  eq(r.hardWin0.buttons.includes('next'), true, 'Hard win of level 1: next level');
  eq(r.hardLose1.buttons.includes('next'), false, 'Hard, no stars on level 2: no next level (Normal stars don\'t count)');
  eq(r.normalLose1.buttons.includes('next'), true, 'Normal, level 2 already won on Normal: next level');
  eq(r.relaxedPlay.buttons.includes('next'), true, 'Relaxed: next level from best stars');
  eq(r.afterHard, [0, 1], 'after the Hard win: level 2 opens on Hard');
  eq(r.afterHardNormal, range(5), 'after the Hard win: Normal unchanged');
  eq(r.expert.unlock, 'Expert levels unlocked!', 'first Hard win of level 15 says the Expert row opened');
  eq(r.expertOpen, true, 'Expert row open on Hard');
  eq(r.chalLvl, 4, 'Chef Challenge kitchen goes by best stars');
  eq(r.tips, ['hard', null, null, null, 'easy', null], 'hint card: once per setting, never Relaxed or Normal here');
  eq(r.tipSaved, { hard: 1, easy: 1 }, 'hint card remembered per chef');
  eq(r.tipNoLocks, null, 'no hint card when nothing locks');
  eq([r.tapUnder, r.tipGone], ['none', true], 'a tap on the hint card only closes it');
  eq(r.tipDistrict, 'hard', 'hint card on Food Street maps too');
  await page.close();

  // 9. Old saves from real old builds: stars placed by zj_stars keep each setting's wins open there.
  const WON = { v048: { bakery: 'hard', pizza: 'normal', taco: 'easy', district0: 'hard', district1: 'normal' }, reported: { bakery: 'hard', pizza: 'hard', taco: 'hard', burger: 'hard', pasta: 'hard' } };
  WON.v054 = WON.v056 = WON.v048; WON.v065 = { ...WON.v048, burger: 'hard' };
  for (const v of ['v048', 'v054', 'v056', 'v065', 'reported']) {
    const f = JSON.parse(readFileSync(resolve(here, 'fixtures/lost-stars-' + v + '.json'), 'utf8'));
    const pg = await open({ 'pocketcafe.v1': JSON.stringify(f.save), 'pocketcafe.whatsnew': '9' });
    const res = await pg.evaluate(won => {
      const out = {}, was = save.mode;
      for (const [shop, m] of Object.entries(won)) {
        save.mode = m; const lv = levelsOf(shop), d = shop.startsWith('district') ? +shop.slice(8) : -1, row = { bad: [], open: 0, won: 0, wonHere: 0 };
        const isOpen = i => d >= 0 ? districtOpen(d, i) : unlocked(i, shop);
        for (let i = 0; i < LEVEL_N; i++) {
          const best = lv[i] || 0, here = modeStarsAt(shop, i, best);
          if (best) row.won++; if (here) row.wonHere++; if (isOpen(i)) row.open++;
          if (here && !isOpen(i)) row.bad.push('level ' + (i + 1) + ' won here but locked');
          if (here && i + 1 < LEVEL_N && !isOpen(i + 1)) row.bad.push('level ' + (i + 2) + ' locked after a win here');
        }
        out[shop] = row;
      }
      save.mode = was; return out;
    }, WON[v]);
    for (const [shop, row] of Object.entries(res)) {
      eq(row.bad, [], `${v} ${shop} on ${WON[v][shop]}: wins there stay open`);
      checks++; assert.ok(row.wonHere > 0 && row.wonHere >= row.won - 3, `${v} ${shop} on ${WON[v][shop]}: ${row.wonHere} of ${row.won} won levels count there`);
      console.log(`  ${v} ${shop} on ${WON[v][shop]}: ${row.wonHere}/${row.won} won levels count there, ${row.open} open`);
    }
    await pg.close();
  }

  // 10. Screenshots: one shop map on each setting, and the hint card.
  if (shots) for (const [name, w, h, dpr] of [['iphone-932x430', 932, 430, 3], ['ipad-1180x820', 1180, 820, 2]]) {
    const pg = await open(null, w, h, dpr);
    await pg.evaluate(HELPERS + `(() => { spriteCache.clear(); bgCache.clear();
      seed({ best: { bakery: stars(10) }, mode: 'relaxed' });
      save.ms = { easy: { bakery: stars(5, 2) }, normal: { bakery: { ...stars(7), 2: 2 } }, hard: { bakery: stars(3, 1) } };
      at('map'); })()`);
    for (const [i, m] of MODES.entries()) {
      await pg.evaluate(HELPERS + `save.mode = '${m}'; modeTip = null; step(4); draw();`);
      await pg.screenshot({ path: join(shots, `${name}-${i + 1}-${m}.png`) });
    }
    await pg.evaluate(HELPERS + `save.mode = 'normal'; save.modeTip = undefined; diffDown({ s: { x: diffBtnX('hard'), y: headerY } }, headerY); step(12); modeTip.t = 1; draw();`);
    await pg.screenshot({ path: join(shots, `${name}-5-hint.png`) });
    await pg.close();
  }
  eq(errors, [], 'page errors');
  console.log(`Mode locks: ${checks} checks passed. Easy, Normal and Hard each open level by level on their own wins; Relaxed and Kids mode keep best stars; Food Street, Quick play, next-level button, Expert row, Chef Challenge, hint card and old saves OK; save unchanged`);
} finally { await browser.close(); }
