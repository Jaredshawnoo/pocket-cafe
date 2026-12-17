// node tools/test/bughunt.mjs index.html
// Bugs found by the overnight bot hunt (Dec 17 2026), checked so they can't come back:
//  1. A Kids mode chef is always on Relaxed: after an erase, a save code, a recovery copy and an unreadable save.
//  2. Another chef whose save can't be opened isn't locked out for good: switching to them keeps a recovery copy and starts fresh.
//  3. A recovery copy that can't be opened says so (no crash, no "check storage"), and changes nothing.
//  4. Restore from code and bringing a copy back change nothing when no recovery copy of the current progress can be kept.
//  5. An erase keeps a recovery copy of the progress before it.
//  6. The dish of the day is only for the chef's own levels, not Chef Challenge or Team Cook.
//  7. The Beat-a-score pad starts empty each visit, and Back from a friend's card clears the code.
//  8. The album's new-photo stack is never drawn over the Challenge-a-friend code.
//  9. Kitchen Clash: a double tap on Next round starts one round, not two (it used to skip a round); online Play again too.
// 10. Turning a phone upright in an online match pauses it for both chefs, as hiding the app does.
// 11. A friend's Beat-a-score run gives no stickers or sticker coins (only the Friendly rival sticker for winning).
// 12. Knockout's round and final cards have no Pause or Hint buttons over them.
// 13. The online guest's end card shows the host's served count the host decided on.
// 15. If the host's end message is lost, the online guest ends by itself about 8 s after the clock, from its own numbers,
//     and says the result may differ; a late end message from the host still decides.
// 16. A friend's Beat-a-score run shows the friend's score on the goal bar, not the 3-star goals.
// 17. The Chefs screen shows every chef in their own outfit pieces (read from that chef's save), not only the playing chef.
// 18. Storage full: a new recovery copy makes room by dropping the same chef's oldest copies first, not another chef's.
// 19. A chef list that can't be read is rebuilt from the chef saves on the device, so chefs 2 to 4 aren't left behind.
// 14. Leaving an online match goes back to the Online screen it was opened from (the title if online is off), not 2 Players.
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const errors = [];
async function page(init) {
  const p = await browser.newPage({ viewport: { width: 932, height: 430 } });
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => { window.fetch = () => Promise.reject(Error('offline')); window.WebSocket = function () { throw Error('offline'); }; });
  if (init) await p.addInitScript(init);
  await p.goto(url); await p.waitForFunction("typeof restoreCopy === 'function'");
  await p.evaluate(() => { wnShow = false; });
  return p;
}
const click = (p, id) => p.evaluate(id => document.getElementById(id).click(), id);
try {
  // 1a. an erase on a kids chef: Relaxed, with a recovery copy of what was there (5)
  let p = await page();
  await p.evaluate(() => { PROF.list[0].kids = true; saveProfiles(); save.mode = 'hard'; save.coins = 4321; persist(); });
  await click(p, 'resetBtn'); await click(p, 'resetBtn');
  let r = await p.evaluate(() => ({ mode: save.mode, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).mode, coins: save.coins, copy: readBackups().find(b => b.key === SAVE_KEY && b.why === 'reset') }));
  assert.equal(r.mode, 'relaxed'); assert.equal(r.stored, 'relaxed'); assert.equal(r.coins, 0);
  assert.ok(r.copy && JSON.parse(r.copy.raw).coins === 4321, 'an erase keeps a recovery copy');
  // 1b. a save code made on Hard, restored into a kids chef
  r = await p.evaluate(() => { save.mode = 'hard'; save.coins = 77; const code = saveCodeOf(); save.mode = 'relaxed'; save.coins = 5; persist(); return code; });
  await p.evaluate(code => { document.getElementById('saveCode').value = code; }, r);
  await click(p, 'loadCode'); await click(p, 'loadCode');
  r = await p.evaluate(() => ({ mode: save.mode, coins: save.coins }));
  assert.equal(r.coins, 77, 'the code was restored'); assert.equal(r.mode, 'relaxed', 'a kids chef stays on Relaxed after a save code');
  // 1c. a recovery copy made on Hard, brought back to a kids chef
  r = await p.evaluate(() => { const raw = JSON.stringify({ ...save, mode: 'hard', coins: 999 }); keepBackup(SAVE_KEY, raw, 'update', 0); const b = chefCopies().find(c => c.raw === raw); return [restoreCopy(b), save.mode, save.coins]; });
  assert.deepEqual(r, [true, 'relaxed', 999]);
  // 3. copies that can't be opened: no crash, nothing changed, a clear message
  r = await p.evaluate(() => {
    const out = [];
    for (const raw of ['{"coins":12', 'null']) {
      keepBackup(SAVE_KEY, raw, 'unreadable', 0); const before = localStorage.getItem(SAVE_KEY);
      screenName = 'sync'; SY.page = 'copies'; SY.copyArm = null;
      const i = chefCopies().slice(0, 3).findIndex(c => c.raw === raw), s = { x: 790, y: 238 + i * 120 };
      screens.sync.down({ s }); screens.sync.down({ s });
      out.push([i >= 0, localStorage.getItem(SAVE_KEY) === before, document.getElementById('syncNote')?.textContent || SY.note || '']);
    }
    return out;
  });
  for (const [found, same] of r) { assert.ok(found, 'the copy is listed'); assert.ok(same, 'an unreadable copy changes nothing'); }
  assert.equal(await p.evaluate(() => restoreCopy({ raw: 'null' })), 'unreadable');
  // 4. storage full: no copy can be kept, so a save code and a copy change nothing
  r = await p.evaluate(() => {
    save.coins = 555; persist(); const code = saveCodeOf(), before = localStorage.getItem(SAVE_KEY);
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === BACKUP_KEY) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); };
    try {
      document.getElementById('saveCode').value = code.replace(/./, c => c); // the same code is fine
      const o = JSON.parse(before); o.coins = 1; const other = JSON.stringify(o);
      const res = restoreCopy({ raw: other });
      return { res, same: localStorage.getItem(SAVE_KEY) === before, coins: save.coins };
    } finally { Storage.prototype.setItem = set; }
  });
  assert.equal(r.res, false); assert.ok(r.same); assert.equal(r.coins, 555);
  // 18. storage full: room for a new copy comes from the same chef's oldest copies first
  r = await p.evaluate(() => {
    const big = n => JSON.stringify({ coins: n, pad: 'x'.repeat(2000) });
    localStorage.removeItem(BACKUP_KEY);
    keepBackup('pocketcafe.v1.p2', big(1), 'update', 2); keepBackup(SAVE_KEY, big(2), 'update', 0); keepBackup(SAVE_KEY, big(3), 'update', 0);
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === BACKUP_KEY && v.length > 6500) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); };
    let kept; try { kept = keptCopy(SAVE_KEY, big(4), 'update', 0); } finally { Storage.prototype.setItem = set; }
    const list = readBackups().map(b => b.key + ':' + JSON.parse(b.raw).coins);
    localStorage.removeItem(BACKUP_KEY);
    return { kept, list };
  });
  assert.equal(r.kept, true); assert.deepEqual(r.list, ['pocketcafe.v1.p2:1', 'pocketcafe.v1:3', 'pocketcafe.v1:4'], "the other chef's only copy stays");
  r = await p.evaluate(() => { const o = JSON.parse(localStorage.getItem(SAVE_KEY)); o.coins = 2; save.coins = 1; const c2 = (() => { const s0 = save; save = o; try { return saveCodeOf(); } finally { save = s0; } })(); save.coins = 555; persist(); return c2; });
  await p.evaluate(code => { document.getElementById('saveCode').value = code; window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === BACKUP_KEY) throw new DOMException('full', 'QuotaExceededError'); return window.__set.call(this, k, v); }; }, r);
  await click(p, 'loadCode'); await click(p, 'loadCode');
  r = await p.evaluate(() => { Storage.prototype.setItem = window.__set; return { coins: save.coins, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).coins, msg: document.getElementById('codeMsg').textContent }; });
  assert.equal(r.coins, 555); assert.equal(r.stored, 555, 'no copy kept, so the code changed nothing'); assert.match(r.msg, /copy/);
  await p.close();

  // 1d + start-up message: an unreadable save on a kids chef starts fresh on Relaxed and says why
  p = await page(() => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', 1); localStorage.setItem('pocketcafe.profiles', JSON.stringify({ cur: 0, list: [{ id: 0, kind: 'bunny', col: '#ffffff', kids: true }] })); localStorage.setItem('pocketcafe.v1', '{"coins":3'); } });
  r = await p.evaluate(() => ({ mode: save.mode, msg: document.getElementById('saveStatus').textContent, copy: readBackups().some(b => b.why === 'unreadable') }));
  assert.equal(r.mode, 'relaxed'); assert.match(r.msg, /couldn't be opened/); assert.ok(r.copy);
  await p.close();

  // 19. the chef list can't be read: every chef save on the device is still a chef
  p = await page(() => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', 1); localStorage.setItem('pocketcafe.profiles', '{"cur":1,"list":[{"id":0'); for (const [k, c] of [['pocketcafe.v1', 10], ['pocketcafe.v1.p1', 11], ['pocketcafe.v1.p3', 13]]) localStorage.setItem(k, JSON.stringify({ coins: c, mode: 'normal' })); } });
  r = await p.evaluate(() => ({ ids: PROF.list.map(q => q.id), kinds: new Set(PROF.list.map(q => q.kind)).size, coins: save.coins, other: PROF.list.length > 2 && switchChef(2) ? save.coins : null }));
  assert.deepEqual(r, { ids: [0, 1, 3], kinds: 3, coins: 10, other: 13 }, 'chefs are rebuilt from their saves');
  await p.close();

  // 2. another chef's save can't be opened: switching keeps a copy and starts them fresh (Relaxed for a kids chef)
  p = await page();
  r = await p.evaluate(() => {
    addChef('bear', '#c98b6a'); save.coins = 50; persist(); const bearKey = SAVE_KEY;
    PROF.list[1].kids = true; saveProfiles();
    switchChef(0); localStorage.setItem(bearKey, '{"coins":9');
    const ok = switchChef(1);
    return { ok, cur: PROF.cur, mode: save.mode, copy: readBackups().find(b => b.key === bearKey && b.why === 'unreadable')?.raw };
  });
  assert.deepEqual(r, { ok: true, cur: 1, mode: 'relaxed', copy: '{"coins":9' });
  // 17. Chefs screen: another chef wears the outfit pieces in their own save
  r = await p.evaluate(() => {
    const other = PROF.list.find((q, i) => i !== PROF.cur), key = profKey(other.id);
    const o = JSON.parse(localStorage.getItem(key) || '{}'); o.village = { ...(o.village || {}), wear: { 'fashion:5': 3, 'fashion:0': 2 }, hatSlot: 0 }; localStorage.setItem(key, JSON.stringify(o));
    save.village = { ...(save.village || {}), wear: {} };
    const before = localStorage.getItem(key);
    let marks = 0; const e0 = emblem; emblem = function () { marks++; return e0.apply(this, arguments); };
    try { trans = null; screenName = 'chefs'; screens.chefs.enter(); screens.chefs.draw(); screens.chefs.draw(); } finally { emblem = e0; }
    return { marks, same: localStorage.getItem(key) === before };
  });
  assert.equal(r.marks, 4, "the other chef's outfit pieces are drawn"); assert.ok(r.same, 'reading the look changes nothing');
  await p.close();
  // 6. dish of the day: on in the chef's own level, off in Chef Challenge and Team Cook
  p = await page();
  r = await p.evaluate(() => {
    save.mode = 'normal'; Object.keys(SHOPS).forEach(k => save.open[k] = true); for (let i = 0; i < 10; i++) levelsOf('pizza')[i] = 3;
    const st = dailyState(); st.shop = 'pizza'; st.flavor = dailyFlavours('pizza')[0];
    const out = {};
    startAny('pizza', 3); out.level = !!P.daily;
    startChallenge('pizza'); out.chal = !!P.daily;
    startTeam('pizza', 'small'); out.team = !!P.daily;
    return out;
  });
  assert.deepEqual(r, { level: true, chal: false, team: false });
  // 7. Beat a friend's score: a fresh pad every visit, Back from the card clears the code
  r = await p.evaluate(() => {
    const code = beatEncode('pizza', 3, 'normal', 160), out = {};
    trans = null; screenName = 'beat'; screens.beat.enter();
    beatPad.entry = code.slice(); beatPad.found = beatDecode ? beatDecode(code) : { shop: 'pizza' };
    hudButtons().find(b => b.id === 'back').tap(); out.back = [beatPad.found, beatPad.entry.length];
    beatPad.entry = code.slice(); beatPad.found = { shop: 'pizza' }; screens.beat.enter(); out.again = [beatPad.found, beatPad.entry.length];
    return out;
  });
  assert.deepEqual(r, { back: [null, 0], again: [null, 0] });
  // 8. the photo stack stays off the Challenge-a-friend code card
  r = await p.evaluate(() => {
    trans = null; screenName = 'play'; startAny('pizza', 3); P.result = { stars: 3, t: 3, code: { foods: beatEncode('pizza', 3, 'normal', 160), shop: 'pizza', lvl: 3, mode: 'normal', target: 160, t: 0 } };
    P.dayPhotos = [{ shop: 'pizza' }]; let shots = 0; const ps = polaroidStill; polaroidStill = function () { shots++; return ps.apply(this, arguments); };
    try { drawResult(); } catch (e) { return 'threw ' + e.message; } finally { polaroidStill = ps; }
    return shots ? 'photos drawn over the code' : 'ok';
  });
  assert.equal(r, 'ok');
  // 16. Beat-a-score run: the goal bar shows the friend's target (a trophy), not the three stars
  r = await p.evaluate(() => {
    const count = () => { let stars = 0, cups = 0; const s0 = starIcon, t0 = trophyIcon; starIcon = function () { stars++; return s0.apply(this, arguments); }; trophyIcon = function () { cups++; return t0.apply(this, arguments); };
      try { drawPlayHud(); } finally { starIcon = s0; trophyIcon = t0; } return [stars, cups]; };
    trans = null; screenName = 'play'; save.mode = 'normal'; BEAT = { shop: 'pizza', lvl: 3, mode: 'normal', target: 160 }; startAny('pizza', 3); P.coins = 60;
    const beat = count(); BEAT = null; startAny('pizza', 3); const own = count();
    return { beat, own };
  });
  assert.deepEqual(r.beat, [0, 1], "a friend's run shows their target, not the 3-star goals"); assert.deepEqual(r.own, [3, 0], 'an ordinary level keeps its stars');
  await p.close();

  // 9-13: two players, on an iPad-size screen
  p = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); window.WebSocket = function () { throw Error('offline'); }; });
  await p.goto(url); await p.waitForFunction("typeof startBattle === 'function'");
  r = await p.evaluate(() => {
    wnShow = false; const adv = n => { for (let i = 0; i < n; i++) { T += 0.05; updateFx(0.05); updateTrans(0.05); screen().update?.(0.05); } };
    const tap = (x, y, id = 1) => { const s = toScreen(x, y); for (const n of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(n, { pointerId: id, clientX: s.x, clientY: s.y })); };
    const out = {};
    // 9. best of 3, round 1 won, Next round tapped twice
    duoRounds = 3; duoShop = 'bakery'; trans = null; screenName = 'battle'; startBattle(); adv(110);
    BATTLE.halves[1].hp = 0; adv(32); tap(330, 412); tap(330, 412, 2); adv(10);
    out.clash = [BATTLE.round, BATTLE.state, BATTLE.wins.join()];
    BATTLE.on = false; BATTLE.halves = []; P = null;
    // 11. a friend's Beat run: no stickers
    trans = null; screenName = 'play'; BEAT = { shop: 'pizza', lvl: 3, mode: 'normal', target: 100 }; startAny('pizza', 3); P.beat = P.beat || { target: 100, mode: 'normal' };
    const st0 = Object.keys(save.stickers).length, c0 = save.coins; award('first_juice'); award('combo5');
    out.beat = [Object.keys(save.stickers).length - st0, save.coins - c0];
    BEAT = null; startAny('pizza', 3); award('first_juice'); out.own = Object.keys(save.stickers).length - st0;
    // 12. Knockout round card
    trans = null; screenName = 'knockout'; koNewGame('bakery', 4, false); screenName = 'play'; adv(100); KO.state = 'roundEnd';
    out.ko = hudButtons().map(b => b.id);
    KO.state = 'play'; out.koPlay = hudButtons().length > 0; koQuit('title');
    return out;
  });
  assert.deepEqual(r.clash, [2, 'count', '1,0'], 'a double tap on Next round goes to round 2 only');
  assert.deepEqual(r.beat, [0, 0], "a friend's Beat run gives no stickers"); assert.equal(r.own, 1, 'the chef\'s own level still does');
  assert.deepEqual(r.ko, [], 'no HUD over the Knockout round card'); assert.ok(r.koPlay);
  // 10 + 13: online match (no relay needed: messages are caught), upright phone and the end message
  r = await p.evaluate(() => {
    const sent = []; onlineSend = m => sent.push(m);
    startOnlineBattle('bakery', false, null, false); ONLINE.host = false; ONLINE.half = ONLINE.half || BATTLE.halves[0];
    BATTLE.state = 'play'; screenName = 'battle';
    const live = liveMatch();
    window.REAL_SCREEN = { orientation: { type: 'portrait-primary' } }; W = 430; H = 932;
    frame(last + 16); frame(last + 32);
    const holds = sent.filter(m => m.d?.k === 'hold');
    window.REAL_SCREEN = { orientation: { type: 'landscape-primary' } }; resize();
    const local = link.local; link.local = false;
    ONLINE.remote.served = 45; onlineMsg({ t: 'msg', d: { k: 'end', served: 46, w: 'host', why: 'served' } });
    return { live, holds: holds.length, paused: holds[0]?.d.paused, local, end: [BATTLE.state, BATTLE.winner, ONLINE.remote.served] };
  });
  assert.ok(r.live, 'the online match is live'); assert.equal(r.holds, 1, 'one hold message, not one a frame'); assert.equal(r.paused, true); assert.equal(r.local, true);
  assert.deepEqual(r.end, ['end', 1, 46], "the guest's card shows the host's count the host decided on");
  // 15. the host's end message is lost in sudden death: the guest ends by itself 8 s after the clock
  r = await p.evaluate(() => {
    const sent = []; onlineSend = m => sent.push(m);
    ONLINE.host = false; ONLINE.ws = { readyState: 1, send() {}, close() {} }; ONLINE.token = null;
    startOnlineBattle('bakery', false, null, false); screenName = 'play'; trans = null;
    const B = BATTLE, h = ONLINE.half, out = {};
    B.state = 'sudden'; h.hp = 1; ONLINE.remote.hp = 1; h.seenServed = 10; ONLINE.remote.served = 8;
    B.t = BATTLE_TIME + SUDDEN_TIME + 3; screens.play.update(0.05); out.early = B.state;
    B.t = BATTLE_TIME + SUDDEN_TIME + 8.1; screens.play.update(0.05); out.late = [B.state, B.winner, B.reason, !!B.guess];
    B.endT = 1; screens.play.draw(); // the end card says the result may differ
    onlineMsg({ t: 'msg', d: { k: 'end', served: 11, w: 'host', why: 'served' } }); out.host = [B.state, B.winner, !!B.guess, ONLINE.remote.served];
    ONLINE.ws = null; BATTLE.on = false; ONLINE.half = null; P = null;
    return out;
  });
  assert.equal(r.early, 'sudden', 'the guest waits a little for the host');
  assert.deepEqual(r.late, ['end', 0, 'served', true], 'the guest ends from its own numbers when the end message is lost');
  assert.deepEqual(r.host, ['end', 1, false, 11], "a late end message from the host still decides");
  // 14. Done after an online match: back to the Online screen, or the title when online play is off
  r = await p.evaluate(() => {
    const out = [];
    for (const on of [true, false]) { S().online = on; trans = null; screenName = 'play'; onlineQuit(); out.push(trans?.to); trans = null; }
    return out;
  });
  assert.deepEqual(r, ['online', 'title'], 'leaving an online match goes back to Online (or the title), not 2 Players');
  await p.close();
  assert.deepEqual(errors, []);
  console.log('bughunt passed: kids chefs on Relaxed, unreadable saves and copies, no copy no change, erase copy, dish of the day, Beat pad and stickers, photos off the code, Clash double tap, upright online pause, Knockout cards, guest end count, online Done goes back to Online, guest ends without the host\'s end message, Beat goal bar, other chefs\' outfits, full storage keeps other chefs\' copies, chef list rebuilt from saves');
} finally { await browser.close(); }
