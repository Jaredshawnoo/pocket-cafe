// node tools/test/bughunt.mjs index.html
// Bugs found by the overnight bot hunt (Dec 17 2026), one check each, so they can't come back.
// Each check opens its own page; each one fails on the build before its fix.
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const errors = [];
async function page(init, size = { width: 932, height: 430 }) {
  const p = await browser.newPage({ viewport: size, hasTouch: true });
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => { window.fetch = () => Promise.reject(Error('offline')); window.WebSocket = function () { throw Error('offline'); }; });
  if (init) await p.addInitScript(init);
  await p.goto(url); await p.waitForFunction("typeof restoreCopy === 'function'");
  await p.evaluate(() => { wnShow = false; });
  return p;
}
const click = (p, id) => p.evaluate(id => document.getElementById(id).click(), id);
const checks = [];
const check = (name, fn) => checks.push([name, fn]);

// 1. A Kids mode chef is always on Relaxed: after an erase, a save code, a recovery copy, a chef switch and an unreadable save.
check('kids chefs stay on Relaxed', async () => {
  let p = await page();
  await p.evaluate(() => { PROF.list[0].kids = true; saveProfiles(); save.mode = 'hard'; save.coins = 4321; persist(); });
  await click(p, 'resetBtn'); await click(p, 'resetBtn');
  let r = await p.evaluate(() => ({ mode: save.mode, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).mode, coins: save.coins }));
  assert.deepEqual(r, { mode: 'relaxed', stored: 'relaxed', coins: 0 }, 'an erase');
  const code = await p.evaluate(() => { save.mode = 'hard'; save.coins = 77; const c = saveCodeOf(); save.mode = 'relaxed'; save.coins = 5; persist(); return c; });
  await p.evaluate(code => { document.getElementById('saveCode').value = code; }, code);
  await click(p, 'loadCode'); await click(p, 'loadCode');
  r = await p.evaluate(() => [save.coins, save.mode]);
  assert.deepEqual(r, [77, 'relaxed'], 'a save code made on Hard');
  r = await p.evaluate(() => { const raw = JSON.stringify({ ...save, mode: 'hard', coins: 999 }); keepBackup(SAVE_KEY, raw, 'update', 0); return [restoreCopy(chefCopies().find(c => c.raw === raw)), save.mode, save.coins]; });
  assert.deepEqual(r, [true, 'relaxed', 999], 'a recovery copy made on Hard');
  r = await p.evaluate(() => { addChef('bear', '#c98b6a'); save.mode = 'hard'; persist(); PROF.list[1].kids = true; saveProfiles(); switchChef(0); switchChef(1); return save.mode; });
  assert.equal(r, 'relaxed', 'switching to a kids chef');
  await p.close();
  p = await page(() => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', 1); localStorage.setItem('pocketcafe.profiles', JSON.stringify({ cur: 0, list: [{ id: 0, kind: 'bunny', col: '#ffffff', kids: true }] })); localStorage.setItem('pocketcafe.v1', '{"coins":3'); } });
  assert.equal(await p.evaluate(() => save.mode), 'relaxed', 'an unreadable save at start-up');
  await p.close();
});

// 2. Another chef whose save can't be opened isn't locked out for good: switching keeps a recovery copy and starts them fresh.
check('unreadable chef keeps a copy and starts fresh', async () => {
  const p = await page();
  const r = await p.evaluate(() => {
    addChef('bear', '#c98b6a'); save.coins = 50; persist(); const bearKey = SAVE_KEY;
    switchChef(0); localStorage.setItem(bearKey, '{"coins":9');
    const ok = switchChef(1);
    return { ok, cur: PROF.cur, coins: save.coins, copy: readBackups().find(b => b.key === bearKey && b.why === 'unreadable')?.raw };
  });
  assert.deepEqual(r, { ok: true, cur: 1, coins: 0, copy: '{"coins":9' });
  await p.close();
});

// 3. A recovery copy that can't be opened says so (no crash, no "check storage") and changes nothing;
//    an unreadable save at start-up says what happened.
check('unreadable copies explained', async () => {
  let p = await page();
  const r = await p.evaluate(() => {
    save.coins = 31; persist(); const out = [];
    for (const raw of ['{"coins":12', 'null']) {
      keepBackup(SAVE_KEY, raw, 'unreadable', 0); const before = localStorage.getItem(SAVE_KEY);
      screenName = 'sync'; SY.page = 'copies'; SY.copyArm = null;
      const i = chefCopies().slice(0, 3).findIndex(c => c.raw === raw), s = { x: 790, y: 238 + i * 120 };
      screens.sync.down({ s }); screens.sync.down({ s });
      out.push([i >= 0, localStorage.getItem(SAVE_KEY) === before, save.coins, SY.note]);
    }
    return out;
  });
  for (const [found, same, coins, note] of r) { assert.ok(found && same); assert.equal(coins, 31); assert.match(note, /can't be opened/); }
  await p.close();
  p = await page(() => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', 1); localStorage.setItem('pocketcafe.v1', '{"coins":3'); } });
  assert.match(await p.evaluate(() => document.getElementById('saveStatus').textContent), /couldn't be opened/);
  await p.close();
});

// 4. An erase keeps a recovery copy of the progress before it, and erases nothing when that copy can't be kept.
check('an erase keeps a copy', async () => {
  const p = await page();
  await p.evaluate(() => { save.coins = 4321; persist(); window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === BACKUP_KEY) throw new DOMException('full', 'QuotaExceededError'); return window.__set.call(this, k, v); }; });
  await click(p, 'resetBtn'); await click(p, 'resetBtn');
  let r = await p.evaluate(() => { Storage.prototype.setItem = window.__set; return [save.coins, JSON.parse(localStorage.getItem(SAVE_KEY)).coins]; });
  assert.deepEqual(r, [4321, 4321], 'no copy, no erase');
  await click(p, 'resetBtn'); await click(p, 'resetBtn');
  r = await p.evaluate(() => { const c = readBackups().find(b => b.key === SAVE_KEY && b.why === 'reset'); return [save.coins, c && JSON.parse(c.raw).coins, COPY_WHY.reset]; });
  assert.deepEqual(r, [0, 4321, 'Before an erase']);
  await p.close();
});

// 5. The dish of the day is only for the chef's own levels, not Chef Challenge or Team Cook (it paid out in both).
check('dish of the day only in own levels', async () => {
  const p = await page();
  const r = await p.evaluate(() => {
    save.mode = 'relaxed'; Object.keys(SHOPS).forEach(k => save.open[k] = true); for (let i = 0; i < 10; i++) levelsOf('pizza')[i] = 3;
    const st = dailyState(); st.shop = 'pizza'; st.flavor = dailyFlavours('pizza')[0];
    const out = {};
    startAny('pizza', 3); out.level = !!P.daily;
    startChallenge('pizza'); out.chal = !!P.daily;
    startTeam('pizza', 'small'); out.team = !!P.daily;
    return out;
  });
  assert.deepEqual(r, { level: true, chal: false, team: false });
  await p.close();
});

// 6. The Beat-a-score pad starts empty each visit, and Back from a friend's card clears the code
//    (it kept the old code, and any tap brought the old friend's card back).
check('Beat pad starts fresh', async () => {
  const p = await page();
  const r = await p.evaluate(() => {
    const code = beatEncode('pizza', 3, 'normal', 160), out = {};
    trans = null; screenName = 'beat'; screens.beat.enter();
    beatPad.entry = code.slice(); beatPad.found = beatDecode(code);
    hudButtons().find(b => b.id === 'back').tap(); out.back = [beatPad.found, beatPad.entry.length];
    beatPad.entry = code.slice(); beatPad.found = beatDecode(code); screens.beat.enter(); out.again = [beatPad.found, beatPad.entry.length];
    return out;
  });
  assert.deepEqual(r, { back: [null, 0], again: [null, 0] });
  await p.close();
});

// 7. A friend's Beat-a-score run gives no stickers or sticker coins (only Friendly rival, for winning).
check("no stickers from a friend's run", async () => {
  const p = await page();
  const r = await p.evaluate(() => {
    trans = null; screenName = 'play'; const out = {};
    BEAT = { shop: 'pizza', lvl: 3, mode: 'normal', target: 100 }; startAny('pizza', 3); P.beat = P.beat || { target: 100, mode: 'normal' };
    const st0 = Object.keys(save.stickers).length, c0 = save.coins; award('first_juice'); award('combo5');
    out.beat = [Object.keys(save.stickers).length - st0, save.coins - c0];
    award('beat_friend'); out.rival = !!save.stickers.beat_friend;
    BEAT = null; startAny('pizza', 3); award('first_juice'); out.own = !!save.stickers.first_juice;
    return out;
  });
  assert.deepEqual(r, { beat: [0, 0], rival: true, own: true });
  await p.close();
});

// 8. The album's new-photo stack is never drawn over the Challenge-a-friend code (it covered the 7th food).
check('photos stay off the friend code', async () => {
  const p = await page();
  const r = await p.evaluate(() => {
    trans = null; screenName = 'play'; startAny('pizza', 3);
    P.result = { stars: 3, t: 3, code: { foods: beatEncode('pizza', 3, 'normal', 160), shop: 'pizza', lvl: 3, mode: 'normal', target: 160, t: 0 } };
    P.dayPhotos = [{ shop: 'pizza' }]; let shots = 0; const ps = polaroidStill; polaroidStill = function () { shots++; return ps.apply(this, arguments); };
    try { drawResult(); } finally { polaroidStill = ps; }
    return shots;
  });
  assert.equal(r, 0);
  await p.close();
});

// 9. Kitchen Clash best of 3: a double tap on Next round starts round 2, not two rounds (it skipped to round 3).
check('Clash double tap', async () => {
  const p = await page(() => { window.requestAnimationFrame = () => 0; }, { width: 1180, height: 820 });
  const r = await p.evaluate(() => {
    const adv = n => { for (let i = 0; i < n; i++) { T += 0.05; updateFx(0.05); updateTrans(0.05); screen().update?.(0.05); } };
    const tap = (x, y, id = 1) => { const s = toScreen(x, y); for (const n of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(n, { pointerId: id, clientX: s.x, clientY: s.y })); };
    duoRounds = 3; duoShop = 'bakery'; trans = null; screenName = 'battle'; startBattle(); adv(110);
    BATTLE.halves[1].hp = 0; adv(32); tap(330, 412); tap(330, 412, 2); adv(10);
    const out = [BATTLE.round, BATTLE.state, BATTLE.wins.join()]; BATTLE.on = false; BATTLE.halves = []; P = null; return out;
  });
  assert.deepEqual(r, [2, 'count', '1,0']);
  await p.close();
});

// 10. Turning a phone upright in an online match pauses it for both chefs (one hold message), as hiding the app does.
//     Before, only that kitchen froze while the other clock ran on.
check('upright phone pauses an online match', async () => {
  const p = await page(() => { window.requestAnimationFrame = () => 0; });
  const r = await p.evaluate(() => {
    const sent = []; onlineSend = m => sent.push(m);
    startOnlineBattle('bakery', false, null, false); ONLINE.host = false; BATTLE.state = 'play'; screenName = 'battle';
    const live = liveMatch();
    window.REAL_SCREEN = { orientation: { type: 'portrait-primary' } }; W = 430; H = 932;
    frame(last + 16); frame(last + 32);
    const holds = sent.filter(m => m.d?.k === 'hold');
    return { live, holds: holds.length, paused: holds[0]?.d.paused, local: link.local };
  });
  assert.deepEqual(r, { live: true, holds: 1, paused: true, local: true });
  await p.close();
});

// 11. The online guest's end card shows the served count the host decided on (it could read "Bunny wins" at 45 to 45).
check('guest end card agrees with the host', async () => {
  const p = await page(() => { window.requestAnimationFrame = () => 0; });
  const r = await p.evaluate(() => {
    onlineSend = () => 0; startOnlineBattle('bakery', false, null, false); ONLINE.host = false; BATTLE.state = 'sudden'; screenName = 'battle';
    ONLINE.remote.served = 45; onlineMsg({ t: 'msg', d: { k: 'end', served: 46, w: 'host', why: 'served' } });
    return [BATTLE.state, BATTLE.winner, ONLINE.remote.served];
  });
  assert.deepEqual(r, ['end', 1, 46]);
  await p.close();
});

// ---- end of checks ----

const passed = [];
try {
  for (const [name, fn] of checks) { await fn(); passed.push(name); }
  assert.deepEqual(errors, []);
  console.log('bughunt passed: ' + passed.join(', '));
} finally { await browser.close(); }
