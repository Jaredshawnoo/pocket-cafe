// World leaderboard: every chef's true stars and challenge bests reach the relay (docs/review/board-stars).
// Runs against a local relay only (never the live one). From the repo root, with Playwright and the relay's
// dependencies installed (cd server && npm ci):
//   node tools/test/board-stars.mjs index.html [outdir]
// Each case is a bug that was real before this fix:
//   1. start-up: scores earned before opting in / before an update / on a chef not played since were never sent
//      until that chef opened the board (every opted-in chef on the device is synced at start-up now).
//   2. per-setting: a level won on Hard (or Easy, Normal) after it already had as many stars on another setting
//      was never sent, because sends only happened on a new best across all settings.
//   3. Pocket Café's Chef Challenge best never counted (SHOPS has no 'bakery' entry, so it was filtered out).
//   4. failure: a send that couldn't reach the relay was dropped; now it is sent again (back to front, online).
//   5. one refused answer switched the board to the old all-setting boards for the rest of the visit.
//   6. kid safety: a Kids chef, or anyone while a Kids chef is playing, sends nothing.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const out = process.argv[3] ? resolve(process.argv[3]) : null;
if (out) mkdirSync(out, { recursive: true });
const port = +(process.env.TEST_PORT || 19761);
const dir = mkdtempSync(join(tmpdir(), 'board-stars-'));
const dbFile = join(dir, 'board.sqlite');
let relay = null;
function startRelay() {
  relay = spawn(process.execPath, ['server/server.js'], {
    env: { ...process.env, BOARD_DB: dbFile, BACKUP_DB: ':memory:', PORT: String(port), ALLOWED_ORIGINS: 'null' }, stdio: 'inherit'
  });
  return new Promise(r => setTimeout(r, 700));
}
function stopRelay() { return new Promise(r => { if (!relay) return r(); relay.once('exit', r); relay.kill(); relay = null; }); }
const owner = key => createHash('sha256').update(key).digest('hex');
function row(key) {
  try {
    const db = new DatabaseSync(dbFile, { readOnly: true });
    try { return db.prepare('SELECT * FROM chefs WHERE owner=?').get(owner(key)) || null; } finally { db.close(); }
  } catch { return null; }
}
async function until(fn, ms = 9000, what = 'condition') {
  const end = Date.now() + ms;
  for (;;) { const v = fn(); if (v) return v; if (Date.now() > end) throw new Error('timed out waiting for ' + what); await new Promise(r => setTimeout(r, 150)); }
}
const K = c => c.repeat(64);
const A = K('a'), B = K('b'), KID = K('c');
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); };

// A save with stars per setting, built in the page from the game's own freshSave().
const SEED = `(o) => {
  const s = freshSave(); s.mode = o.mode || 'normal';
  s.levels = {}; s.lv = {}; s.ms = { easy: {}, normal: {}, hard: {} }; s.hard = {};
  for (const [m, shop, n, st] of o.won) {
    const best = shop === 'bakery' ? s.levels : (s.lv[shop] ||= {}), per = (s.ms[m][shop] ||= {});
    for (let i = 0; i < n; i++) { best[i] = Math.max(best[i] || 0, st); per[i] = Math.max(per[i] || 0, st); if (m === 'hard') s.hard[shop + ':' + i] = 1; }
  }
  s.chal = o.chal || {}; s.chalM = o.chalM || {};
  return s;
}`;
const browser = await chromium.launch();
const errors = [];
try {
  await startRelay();
  const page = await browser.newPage({ viewport: { width: 932, height: 430 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.relayV90Test = true; }); // the new relay's features (t_board.js RELAY_V90)
  await page.goto(url);
  // Two grown-up chefs who opted in on an older version (or before winning these stars), and a Kids chef.
  await page.evaluate(([port, SEED, A, B, KID]) => {
    const seed = eval(SEED);
    localStorage.clear();
    localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port);
    localStorage.setItem('pocketcafe.profiles', JSON.stringify({ cur: 0, list: [
      { id: 0, kind: 'bunny', col: '#fff3f6', alias: 5, boardKey: A, kids: false },
      { id: 1, kind: 'bear', col: '#c8915f', alias: 17, boardKey: B, kids: false },
      { id: 2, kind: 'chick', col: '#ffd84d', alias: 30, boardKey: KID, kids: true }] }));
    // Chef A: bakery 1-10 three stars on Easy, 1-4 two stars on Hard; Pocket Café challenge best 41 on Hard
    localStorage.setItem('pocketcafe.v1', JSON.stringify(seed({ mode: 'easy',
      won: [['easy', 'bakery', 10, 3], ['hard', 'bakery', 4, 2]], chal: { bakery: 41 }, chalM: { hard: { bakery: 41 } } })));
    // Chef B (not the current chef): pizza 1-20 three stars on Hard
    localStorage.setItem('pocketcafe.v1.p1', JSON.stringify(seed({ mode: 'hard', won: [['hard', 'pizza', 20, 3]] })));
    localStorage.setItem('pocketcafe.v1.p2', JSON.stringify(seed({ mode: 'relaxed', won: [['normal', 'bakery', 3, 3]] })));
  }, [port, SEED, A, B, KID]);
  await page.reload();
  await page.evaluate('wnShow=false');

  // 1. Start-up sync, every opted-in chef, without opening the board.
  let a = null, b = null;
  try { a = await until(() => row(A), 9000, 'chef A'); b = await until(() => row(B), 4000, 'chef B'); } catch {}
  check('1a start-up sends the current chef\'s totals', !!a && a.starsEasy === 30 && a.starsHard === 8, a ? `easy ${a.starsEasy} hard ${a.starsHard}` : 'no row');
  check('1b start-up sends another opted-in chef on this device', !!b && b.starsHard === 60, b ? `hard ${b.starsHard}` : 'no row');

  // 3. Pocket Café's challenge best counts (Hard board and the old all-setting board).
  check('3a Pocket Café challenge best reaches the Hard board', !!a && a.chalHard === 41 && a.challenge === 41, a ? `chalHard ${a.chalHard} challenge ${a.challenge}` : 'no row');
  await page.evaluate(`save.mode='normal'; startChallenge('bakery'); screenName='play'; trans=null; P.intro=false; P.served=23; finishLevel(); screenName='title'; P=null;`);
  let a2 = null; try { a2 = await until(() => { const r = row(A); return r && r.chalNormal === 23 && r; }, 6000, 'challenge'); } catch {}
  check('3b a new Pocket Café challenge best on Normal is sent', !!a2, a2 ? '' : `chalNormal ${row(A)?.chalNormal}`);

  // 2. Hard stars on levels that already had 3 stars on Easy (no new best across settings).
  const play = (shop, i, coins) => `startAny('${shop}', ${i}); screenName='play'; trans=null; P.intro=false; P.coins=${coins}; P.served=6; finishLevel(); screenName='title'; P=null;`;
  await page.evaluate(`save.mode='hard';` + play('bakery', 4, 99999) + play('bakery', 5, 99999));
  let h = null; try { h = await until(() => { const r = row(A); return r && r.starsHard === 14 && r; }, 6000, 'hard stars'); } catch {}
  check('2a Hard stars on levels already 3-starred on Easy are sent', !!h, `starsHard ${row(A)?.starsHard} (want 14)`);
  await page.evaluate(`save.mode='normal';` + play('bakery', 0, 99999));
  let n = null; try { n = await until(() => { const r = row(A); return r && r.starsNormal === 3 && r; }, 6000, 'normal stars'); } catch {}
  check('2b Normal stars on a level already 3-starred elsewhere are sent', !!n, `starsNormal ${row(A)?.starsNormal} (want 3)`);

  // 4. Relay unreachable when the stars are won: they are sent once it can be reached again.
  await stopRelay();
  await page.evaluate(`save.mode='normal';` + play('bakery', 1, 99999));
  await page.waitForTimeout(2500);
  await startRelay();
  await page.evaluate(`document.dispatchEvent(new Event('visibilitychange'))`);
  let r4 = null; try { r4 = await until(() => { const r = row(A); return r && r.starsNormal === 6 && r; }, 7000, 'retry'); } catch {}
  check('4a a send that failed is retried when the game comes back to the front', !!r4, `starsNormal ${row(A)?.starsNormal} (want 6)`);
  await stopRelay();
  await page.evaluate(`save.mode='normal';` + play('bakery', 2, 99999));
  await page.waitForTimeout(2500);
  await startRelay();
  await page.evaluate(`window.dispatchEvent(new Event('online'))`);
  let r5 = null; try { r5 = await until(() => { const r = row(A); return r && r.starsNormal === 9 && r; }, 7000, 'online'); } catch {}
  check('4b a send that failed is retried when the device comes back online', !!r5, `starsNormal ${row(A)?.starsNormal} (want 9)`);

  // 5. A single refused answer doesn't swap the difficulty boards for the old ones.
  const r6 = await page.evaluate(async () => {
    const real = boardRequest; let once = true;
    boardRequest = p => { if (once && p.tab >= 3) { once = false; return Promise.reject(new Error('refused')); } return real(p); };
    try {
      save.mode = 'hard'; screenName = 'title'; go('board');
      const end = Date.now() + 8000;
      while (ranks.state !== 'ready' && ranks.state !== 'offline' && Date.now() < end) await new Promise(r => setTimeout(r, 100));
      return { state: ranks.state, legacy: ranks.legacy, tab: boardTab(), score: ranks.data?.mine?.score };
    } finally { boardRequest = real; }
  });
  check('5 one refused answer keeps the Hard board', r6.state === 'ready' && !r6.legacy && r6.tab === 5 && r6.score === 14, JSON.stringify(r6));
  if (out) { await page.waitForFunction('!trans'); await page.waitForTimeout(300); await page.screenshot({ path: join(out, 'board-hard.png') }); }
  // The board's own numbers match the relay's: Chef Challenge on Hard
  const r7 = await page.evaluate(async () => {
    ranks.tab = 1; ranks.diff = 2; await refreshBoard();
    return { state: ranks.state, score: ranks.data?.mine?.score, place: ranks.data?.mine?.place };
  });
  check('3c the Chef Challenge Hard board shows the Pocket Café best', r7.state === 'ready' && r7.score === 41 && r7.place === 1, JSON.stringify(r7));
  if (out) { await page.waitForTimeout(300); await page.screenshot({ path: join(out, 'board-challenge-hard.png') }); }

  // 6. Kids: the Kids chef was never sent, and nothing is sent while a Kids chef plays.
  check('6a a Kids chef is never sent', row(KID) === null);
  const before = JSON.stringify(row(B));
  await page.evaluate(`go('title'); switchChef(2)`);
  await page.evaluate(`(() => { const s = JSON.parse(localStorage.getItem('pocketcafe.v1.p1')); s.ms.hard.bakery = {0: 3}; s.levels = {0: 3}; s.hard['bakery:0'] = 1; localStorage.setItem('pocketcafe.v1.p1', JSON.stringify(s)); })()`);
  await page.evaluate(`window.dispatchEvent(new Event('online')); document.dispatchEvent(new Event('visibilitychange')); boardSync(true)`).catch(() => {});
  await page.waitForTimeout(3000);
  check('6b nothing is sent while a Kids chef is playing', JSON.stringify(row(B)) === before && row(KID) === null);
  // Back on a grown-up chef, chef B's new stars go out with the next sync.
  await page.evaluate(`switchChef(0)`);
  await page.evaluate(`window.dispatchEvent(new Event('online'))`);
  let r8 = null; try { r8 = await until(() => { const r = row(B); return r && r.starsHard === 63 && r; }, 7000, 'chef B'); } catch {}
  check('6c back on a grown-up chef, the other chef\'s new stars are sent', !!r8, `chef B starsHard ${row(B)?.starsHard} (want 63)`);

  // 7. Food Street (Jared, Dec 18): a kitchen's stars count on the board of the setting they were won on, like the
  //    first five shops' stars, so the board matches the stars the game shows. The old all-setting board keeps
  //    the first five shops (300 stars), and Relaxed stars stay off every board.
  const before7 = row(A);
  await page.evaluate(`(() => {
    const per = ((save.ms ||= {}).hard ||= {}).district0 = {}, best = save.lv.district0 = {}, rel = (save.ms.relaxed ||= {}).district1 = {};
    for (let i = 0; i < LEVEL_N; i++) { per[i] = 3; best[i] = 3; rel[i] = 3; }
    save.lv.district1 = { ...rel }; persist();
  })()`);
  let r9 = null; try { r9 = await until(() => { const r = row(A); return r && r.starsHard === before7.starsHard + 60 && r; }, 7000, 'Food Street stars'); } catch {}
  check('7a Food Street stars on Hard reach the Hard board', !!r9, `starsHard ${row(A)?.starsHard} (want ${before7.starsHard + 60})`);
  check('7b Relaxed Food Street stars stay off every board', !!r9 && r9.starsEasy === before7.starsEasy && r9.starsNormal === before7.starsNormal);
  check('7c the old all-setting board keeps the first five shops', !!r9 && r9.stars === before7.stars, `stars ${r9?.stars} (was ${before7.stars})`);
  const shown = await page.evaluate(async () => { ranks.tab = 0; ranks.diff = 2; await refreshBoard(); return ranks.data?.mine?.score; });
  check('7d the Hard board shows them', shown === before7.starsHard + 60, `shows ${shown}`);

  // Nothing about the board is written to the device beyond what was there (the confirmed totals live in memory).
  const keys = await page.evaluate(() => Object.keys(localStorage).sort().join());
  check('no new storage keys', !/board|sent/i.test(keys), keys);
  check('page errors []', errors.length === 0, JSON.stringify(errors));
} finally {
  await browser.close();
  await stopRelay();
  rmSync(dir, { recursive: true, force: true });
}
const failed = results.filter(r => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passed`);
if (failed.length) process.exit(1);
