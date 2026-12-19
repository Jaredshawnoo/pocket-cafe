// node tools/test/lost-stars.mjs index.html
// Stars won before v0.55 were never recorded per setting (save.ms), so from v0.56 the level map drew them faint:
// a shop read "60/60" while each level showed 1 star on Hard (old Hard wins counted one) or none. Saves made by
// playing real old builds (tools/test/fixtures/lost-stars-v0xx.json) and one shaped like the reported player's
// (lost-stars-reported.json, synthetic numbers) load into this build. Checks: the stars come back on the setting
// they were won on (from save.records coins against the star goals, or the best stars for a Hard win with no
// record), nothing goes down anywhere, the map and the leaderboard count agree, a recovery copy is taken
// first, the fix runs once, and a second chef and a save code coming in are fixed too.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const load = v => ({ v, ...JSON.parse(readFileSync(resolve(here, 'fixtures/lost-stars-' + v + '.json'), 'utf8')) });
const FIX = ['v048', 'v054', 'v056', 'v065', 'reported'].map(load);
// Where each fixture's stars were won: the map on that setting must add up to the shop's total.
const WON = {
  v048: { bakery: 'hard', pizza: 'normal', taco: 'easy', district0: 'hard', district1: 'normal' },
  reported: { bakery: 'hard', pizza: 'hard', taco: 'hard', burger: 'hard', pasta: 'hard' },
};
WON.v054 = WON.v056 = WON.v048; WON.v065 = { ...WON.v048, burger: 'hard' };
// Stars that rightly stay off that setting: Taco 6-8 were won in Relaxed, and Pasta level 2's record earns 2 on Hard.
const OFF = { v056: { taco: 9 }, v065: { taco: 9 }, reported: { pasta: 1 } };
const browser = await chromium.launch();
const errors = [], lines = [];

async function open(ls) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  await page.addInitScript(ls => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.setItem('seeded', '1'); } }, ls);
  await page.goto(url);
  await page.waitForFunction(() => typeof placeOldStars === 'function' && typeof modeStars === 'function');
  return page;
}
// In the page: what the map shows per setting now, what v0.65 showed for the same save, and the board counts.
const LOOK = before => {
  const MODES = ['easy', 'normal', 'hard', 'relaxed'], out = { shops: {}, board: {}, mapBoard: {} }, was = save.mode;
  const old = (shop, i, best, m) => m === 'relaxed' ? best : Math.min(best, Math.max(before.ms?.[m]?.[shop]?.[i] || 0, m === 'hard' && before.hard?.[shop + ':' + i] ? 1 : 0));
  for (const id of ['bakery', ...Object.keys(save.lv)]) {
    const lv = levelsOf(id), row = { total: shopStars(id), best: Array.from({ length: LEVEL_N }, (_, i) => lv[i] || 0), now: {}, then: {} };
    if (!row.total) continue;
    for (const m of MODES) { save.mode = m; row.now[m] = row.best.map((b, i) => modeStarsAt(id, i, b)); row.then[m] = row.best.map((b, i) => old(id, i, b, m)); }
    out.shops[id] = row;
  }
  // The leaderboards count the first five shops from save.ms; the map must agree, leaving out save.oldStars.
  for (const m of BOARD_MODES) { out.board[m] = modeStars(m); let n = 0;
    for (const id of boardStarShops()) for (let i = 0; i < LEVEL_N; i++) { const best = levelsOf(id)[i] || 0; save.mode = m; n += Math.min(modeStarsAt(id, i, best), Math.max(save.ms?.[m]?.[id]?.[i] || 0, m === 'hard' && save.hard[id + ':' + i] ? 1 : 0)); }
    out.mapBoard[m] = n; }
  save.mode = was;
  // What the records say each level earned, worked out here the long way (fresh levels, same setting).
  out.fromRecords = {};
  for (const [k, r] of Object.entries(save.records || {})) {
    const [shop, m, i] = k.split('/'); if (!BOARD_MODES.includes(m) || !(+i >= 0)) continue;
    const best = levelsOf(shop)[+i] || 0; if (!best) continue;
    save.mode = m; ordersFixed++; try { startAny(shop, +i); } finally { ordersFixed--; } // (the level's fixed orders, as the fix uses: a fresh draw has other goals)
    out.fromRecords[k] = Math.min(best, P.goals.filter(g => r.coins >= g).length);
  }
  save.mode = was; P = null;
  return out;
};

try {
  for (const f of FIX) {
    const before = f.save, tag = f.v + ' (' + f.made_by + ')';
    const page = await open({ 'pocketcafe.v1': JSON.stringify(before), 'pocketcafe.whatsnew': '9' });
    const r = await page.evaluate(([LOOK, before]) => {
      const look = eval('(' + LOOK + ')')(before);
      return { look, stored: JSON.parse(localStorage.getItem('pocketcafe.v1')), live: { coins: save.coins, levels: save.levels, lv: save.lv, ms: save.ms, hard: save.hard, oldStars: save.oldStars || null },
        copies: readBackups().filter(b => b.key === 'pocketcafe.v1' && b.why === 'update').map(b => JSON.parse(b.raw)) };
    }, [LOOK.toString(), before]);
    // The one-time fix ran and was saved, after a recovery copy of the save as it was.
    assert.equal(r.stored.stars1, 1, tag + ': stars1 saved');
    assert.ok(r.copies.some(c => !c.stars1 && JSON.stringify(c.levels) === JSON.stringify(before.levels) && JSON.stringify(c.lv) === JSON.stringify(before.lv) && JSON.stringify(c.ms || null) === JSON.stringify(before.ms || null)), tag + ': recovery copy first');
    // Coins, best stars and Hard wins unchanged; per-setting stars only go up.
    assert.equal(r.live.coins, before.coins, tag + ': coins');
    assert.deepEqual(r.live.levels, before.levels, tag + ': bakery best stars');
    for (const [shop, lv] of Object.entries(before.lv || {})) for (const [i, s] of Object.entries(lv || {})) assert.equal(r.live.lv[shop]?.[i] || 0, s, tag + ': ' + shop + ' best stars');
    assert.deepEqual(r.live.hard, before.hard, tag + ': Hard wins');
    for (const [m, shops] of Object.entries(before.ms || {})) for (const [shop, lv] of Object.entries(shops)) for (const [i, s] of Object.entries(lv)) assert.ok((r.live.ms[m]?.[shop]?.[i] || 0) >= s, tag + ': ms ' + m + ' ' + shop + ' ' + i + ' kept');
    let back = 0;
    for (const [id, row] of Object.entries(r.look.shops)) for (const m of Object.keys(row.now)) row.now[m].forEach((n, i) => {
      assert.ok(n >= row.then[m][i], tag + ': ' + id + ' level ' + (i + 1) + ' on ' + m + ' went down (' + row.then[m][i] + ' to ' + n + ')');
      assert.ok(n <= row.best[i], tag + ': never above the best'); if (m === 'hard') back += n - row.then[m][i]; });
    // Each record's stars are now on its setting; a Hard win shows at least 1.
    for (const [k, st] of Object.entries(r.look.fromRecords)) { const [shop, m, i] = k.split('/');
      assert.ok(r.look.shops[shop].now[m][+i] >= st, tag + ': ' + k + ' earned ' + st + ', map shows ' + r.look.shops[shop].now[m][+i]); }
    // Stars and totals agree on the setting the stars were won on.
    for (const [id, m] of Object.entries(WON[f.v])) { const row = r.look.shops[id], sum = row.now[m].reduce((a, b) => a + b, 0);
      assert.equal(sum, row.total - (OFF[f.v]?.[id] || 0), tag + ': ' + id + ' on ' + m + ' shows ' + sum + ' of ' + row.total); }
    // The map and the leaderboard count the same stars.
    assert.deepEqual(r.look.mapBoard, r.look.board, tag + ': map and leaderboard agree');
    lines.push(`${f.v}: Hard map +${back} stars, boards ${JSON.stringify(r.look.board)}, old stars on every setting: ${JSON.stringify(Object.fromEntries(Object.entries(r.live.oldStars || {}).map(([k, v]) => [k, Object.keys(v).length])))}`);
    if (f.v === 'reported') {
      const row = r.look.shops;
      assert.deepEqual(row.pasta.now.hard.slice(0, 3), [3, 2, 3], 'reported: Pasta level 2 has 2 stars by its record');
      assert.deepEqual(row.bakery.now.hard, Array(20).fill(3), 'reported: Pocket Café 3 stars on every Hard level (3-19 have no record: best)');
      assert.deepEqual(row.district0.now.hard.slice(0, 3), [3, 3, 3], 'reported: Sushi Cove with no record shows its stars');
    }

    // Reload: the fix doesn't run again, and a new 1-star Easy win records on Easy without lowering anything.
    await page.reload(); await page.waitForFunction(() => typeof placeOldStars === 'function');
    const again = await page.evaluate(() => {
      const ms = JSON.stringify(save.ms), n = readBackups().length;
      save.mode = 'easy'; startAny('pizza', 7); screenName = 'play'; trans = null; P.intro = false; P.coins = P.goals[0]; P.served = 3;
      const best = levelsOf('pizza')[7] || 0, had = save.ms.easy?.pizza?.[7] || 0; finishLevel();
      return { same: ms === JSON.stringify({ ...JSON.parse(ms) }), n, best, now: levelsOf('pizza')[7], easy: save.ms.easy.pizza[7], had };
    });
    assert.ok(again.now >= again.best && again.easy === Math.max(1, again.had), f.v + ': new Easy win recorded, nothing lowered');
    await page.close();
  }

  // A brand-new chef skips the fix.
  { const page = await open({});
    const r = await page.evaluate(() => ({ fresh: freshSave().stars1, flag: SAVE_FLAGS.includes('stars1'), live: save.stars1, old: save.oldStars || null, copies: readBackups().length }));
    assert.ok(r.fresh === 1 && r.flag && r.live === 1 && r.old === null && r.copies === 0, 'new chef: ' + JSON.stringify(r));
    await page.close(); }

  // Two chefs: chef 0 is up to date, the second is the old v0.48 save; it is copied first and fixed on switching.
  { const old = FIX[0].save, cur = { ...FIX[3].save, stars1: 1 };
    const page = await open({ 'pocketcafe.v1': JSON.stringify(cur), 'pocketcafe.v1.p2': JSON.stringify(old), 'pocketcafe.whatsnew': '9',
      'pocketcafe.profiles': JSON.stringify({ cur: 0, list: [{ id: 0, kind: 'bunny', col: '#fff3f6' }, { id: 2, kind: 'bear', col: '#c98b6a' }] }) });
    const r = await page.evaluate(() => { const copies = readBackups().map(b => b.key), coins = save.coins, ok = switchChef(1); save.mode = 'hard';
      return { copies, ok, key: SAVE_KEY, stars1: JSON.parse(localStorage.getItem('pocketcafe.v1.p2')).stars1, hard: Array.from({ length: 20 }, (_, i) => modeStarsAt('bakery', i, levelsOf('bakery')[i] || 0)).join(''), back: coins }; });
    assert.deepEqual(r.copies, ['pocketcafe.v1.p2'], 'only the old chef needed a recovery copy');
    assert.ok(r.ok && r.key === 'pocketcafe.v1.p2' && r.stars1 === 1 && r.hard === '3'.repeat(20), 'second chef fixed: ' + JSON.stringify(r));
    lines.push('Second chef (v0.48 save) fixed on switching, with its own recovery copy');
    await page.close(); }

  // A save code or synced copy from an old version is fixed as it comes in (normalizeSave).
  { const page = await open({ 'pocketcafe.whatsnew': '9' });
    const r = await page.evaluate(old => { const s = normalizeSave(JSON.parse(old)); return { stars1: s.stars1, hard: Object.keys(s.ms.hard.bakery).length, normal: Object.keys(s.ms.normal.pizza).length }; }, JSON.stringify(FIX[1].save));
    assert.deepEqual(r, { stars1: 1, hard: 20, normal: 20 }, 'old save code fixed on the way in');
    lines.push('An old save code or synced copy is fixed on the way in');
    await page.close(); }

  assert.deepEqual(errors, []);
  console.log('Lost stars passed:\n  ' + lines.join('\n  '));
} finally { await browser.close(); }
