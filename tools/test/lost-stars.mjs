// node tools/test/lost-stars.mjs index.html
// Stars won before v0.55 were never recorded per setting, so from v0.56 the level map drew them faint:
// a shop read "60/60" while each level showed 1 star (Hard) or none (Easy, Normal). Saves made by real
// old builds (tools/test/fixtures/lost-stars-*.json) load into this build, and on every setting the map
// must show the stars the totals count. Nothing goes down, a recovery copy is taken first, the fix runs
// once, the leaderboard records (save.ms) are untouched, and a second chef and a restored code are fixed too.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const FIX = ['v048', 'v054', 'v056', 'v065'].map(v => ({ v, ...JSON.parse(readFileSync(resolve(here, 'fixtures/lost-stars-' + v + '.json'), 'utf8')) }));
const browser = await chromium.launch();
const errors = [], lines = [];

// Load a page with localStorage seeded once (reloads keep what the game wrote).
async function open(ls) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  await page.addInitScript(ls => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); for (const k in ls) localStorage.setItem(k, ls[k]); sessionStorage.setItem('seeded', '1'); } }, ls);
  await page.goto(url);
  await page.waitForFunction(() => typeof modeStarsAt === 'function' && typeof shopStars === 'function');
  return page;
}
// What every shop's map shows on each setting, against the shop's total.
const SHOWN = () => {
  const out = {}, was = save.mode;
  for (const id of ['bakery', ...Object.keys(save.lv)]) {
    const lv = levelsOf(id), row = { total: shopStars(id), best: Array.from({ length: LEVEL_N }, (_, i) => lv[i] || 0) };
    for (const m of ['easy', 'normal', 'hard', 'relaxed']) { save.mode = m; row[m] = row.best.map((b, i) => modeStarsAt(id, i, b)); }
    out[id] = row;
  }
  save.mode = was;
  return out;
};

try {
  for (const f of FIX) {
    const before = f.save, raw = JSON.stringify(before);
    const page = await open({ 'pocketcafe.v1': raw, 'pocketcafe.whatsnew': '9' });
    const r = await page.evaluate(SHOWN => {
      const shown = eval('(' + SHOWN + ')')();
      const stored = JSON.parse(localStorage.getItem('pocketcafe.v1'));
      return { shown, stored, live: { coins: save.coins, levels: save.levels, lv: save.lv, ms: save.ms || null, hard: save.hard, stars1: save.stars1, oldStars: save.oldStars || null },
        copies: readBackups().filter(b => b.key === 'pocketcafe.v1' && b.why === 'update').map(b => JSON.parse(b.raw)),
        board: typeof modeStars === 'function' ? ['easy', 'normal', 'hard'].map(modeStars) : null };
    }, SHOWN.toString());
    const tag = f.v + ' (' + f.made_by + ')';
    // The one-time fix ran, and was saved.
    assert.equal(r.stored.stars1, 1, tag + ': stars1 flag saved');
    // Stars and coins never go down; the per-setting records are untouched.
    assert.ok(r.live.coins >= before.coins, tag + ': coins kept');
    for (const [i, s] of Object.entries(before.levels || {})) assert.ok((r.live.levels[i] || 0) >= s, tag + ': bakery level ' + i + ' kept');
    for (const [shop, lv] of Object.entries(before.lv || {})) for (const [i, s] of Object.entries(lv || {})) assert.ok((r.live.lv[shop]?.[i] || 0) >= s, tag + ': ' + shop + ' level ' + i + ' kept');
    assert.deepEqual(r.live.ms, before.ms || null, tag + ': per-setting records (leaderboards) unchanged');
    assert.deepEqual(r.live.hard, before.hard, tag + ': Hard wins unchanged');
    // A recovery copy of the save as it was, taken before the fix.
    assert.ok(r.copies.some(c => !c.stars1 && JSON.stringify(c.levels) === JSON.stringify(before.levels) && JSON.stringify(c.lv) === JSON.stringify(before.lv)), tag + ': recovery copy before the fix');
    // On every setting, each shop's map shows the stars its total counts.
    let full = 0;
    for (const [id, row] of Object.entries(r.shown)) {
      if (!row.total) continue;
      for (const m of ['easy', 'normal', 'hard', 'relaxed']) {
        assert.deepEqual(row[m], row.best, tag + ': ' + id + ' on ' + m + ' shows ' + row[m].join('') + ', best ' + row.best.join(''));
        assert.equal(row[m].reduce((a, b) => a + b, 0), row.total, tag + ': ' + id + ' on ' + m + ' adds up to ' + row.total);
      }
      if (row.total === 60) full++;
    }
    lines.push(`${f.v}: ${Object.values(r.shown).filter(x => x.total).length} shops, ${full} at 60/60, every level shows its best on Easy/Normal/Hard/Relaxed; boards ${JSON.stringify(r.board)}`);

    // Reload: the fix doesn't run again, and a new win still counts on its own setting.
    await page.reload(); await page.waitForFunction(() => typeof modeStarsAt === 'function');
    const again = await page.evaluate(() => {
      const copies = readBackups().length, old = JSON.stringify(save.oldStars || null);
      save.mode = 'easy'; startAny('pizza', 7); screenName = 'play'; trans = null; P.intro = false; P.coins = P.goals[0]; P.served = 3;
      const best = levelsOf('pizza')[7] || 0; finishLevel();
      return { copies, old, stars1: save.stars1, easy: save.ms.easy.pizza[7], best: levelsOf('pizza')[7], before: best, shown: modeStarsAt('pizza', 7, levelsOf('pizza')[7]) };
    });
    assert.equal(again.stars1, 1);
    assert.ok(again.best >= again.before && again.easy === 1, f.v + ': a new 1-star Easy win is recorded on Easy and never lowers the best');
    assert.equal(again.shown, Math.max(again.easy, JSON.parse(again.old)?.pizza?.[7] || 0), f.v + ': map shows the better of the two');
    await page.close();
  }

  // A brand-new chef has nothing to keep; a v0.65 chef already fixed keeps its oldStars.
  {
    const page = await open({});
    const r = await page.evaluate(() => ({ fresh: freshSave().stars1, flags: SAVE_FLAGS.includes('stars1'), live: save.stars1, old: save.oldStars || null, copies: readBackups().length }));
    assert.ok(r.fresh === 1 && r.flags && r.live === 1 && r.old === null && r.copies === 0, 'new chef: flag set, nothing kept, no copy ' + JSON.stringify(r));
    await page.close();
  }

  // Two chefs: chef 0 is up to date, chef 2 is an old v0.48 save. Both get a recovery copy and chef 2 is fixed on switching.
  {
    const old = FIX[0].save, cur = { ...FIX[3].save, stars1: 1 };
    const page = await open({ 'pocketcafe.v1': JSON.stringify(cur), 'pocketcafe.v1.p2': JSON.stringify(old), 'pocketcafe.whatsnew': '9',
      'pocketcafe.profiles': JSON.stringify({ cur: 0, list: [{ id: 0, kind: 'bunny', col: '#fff3f6' }, { id: 2, kind: 'bear', col: '#c98b6a' }] }) });
    const r = await page.evaluate(SHOWN => {
      const copies = readBackups().map(b => b.key);
      const ok = switchChef(1); const shown = eval('(' + SHOWN + ')')();
      return { copies, ok, key: SAVE_KEY, stars1: JSON.parse(localStorage.getItem('pocketcafe.v1.p2')).stars1, shown };
    }, SHOWN.toString());
    assert.deepEqual(r.copies, ['pocketcafe.v1.p2'], 'only the old chef needed a recovery copy');
    assert.ok(r.ok && r.key === 'pocketcafe.v1.p2' && r.stars1 === 1, 'second chef fixed and saved');
    for (const [id, row] of Object.entries(r.shown)) for (const m of ['easy', 'normal', 'hard']) assert.deepEqual(row[m], row.best, 'second chef ' + id + ' on ' + m);
    lines.push('Second chef (v0.48 save) fixed on switching; recovery copy taken only for that chef');
    await page.close();
  }

  // A save code or Save & Sync copy from an old version is fixed as it comes in (normalizeSave).
  {
    const page = await open({ 'pocketcafe.v1': JSON.stringify(freshSaveLike()), 'pocketcafe.whatsnew': '9' });
    const r = await page.evaluate(old => { const s = normalizeSave(JSON.parse(old)); return { stars1: s.stars1, bakery: s.oldStars?.bakery, kitchen: s.oldStars?.district0 }; }, JSON.stringify(FIX[1].save));
    assert.ok(r.stars1 === 1 && Object.values(r.bakery).every(v => v === 3) && Object.keys(r.kitchen).length === 20, 'old save code fixed on the way in');
    lines.push('An old save code or synced copy is fixed on the way in');
    await page.close();
  }

  assert.deepEqual(errors, []);
  console.log('Lost stars passed:\n  ' + lines.join('\n  '));
} finally { await browser.close(); }

function freshSaveLike() { return { coins: 0, levels: {}, lv: {}, open: { bakery: true }, mode: 'relaxed', menu2: 1, up2: 1, up3: 1, up4: 1, up5: 1, stars1: 1 }; }
