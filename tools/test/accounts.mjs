// node tools/test/accounts.mjs index.html
// Grown-up accounts and chef usernames in the game, against a LOCAL relay (in-memory databases; never the live
// relay or leaderboard):
//   1. first open: a brand-new install shows the welcome, "Play as a guest" goes to the title and it never comes
//      back; an existing player never sees it; Kids mode is untouched (no welcome, no leaderboard, no name card)
//   2. sign up through the parent gate and the card: the recovery key (the family key) shows, the played chef is
//      backed up, and nothing but hashes and encrypted data reaches the relay (no password, no family key)
//   3. sign out and sign in again; a wrong password says so; five wrong lock the account (and say so)
//   4. two devices: a second device signs in, its blank chef takes the café, play there syncs back
//   5. forgot the password: the recovery key and a new password; the old one stops working
//   6. delete account: the account and every backup on it go; the cafés stay on the device
//   7. usernames: the rules and the filter (look-alikes, Scunthorpe words, pretend-to-be-us names), the same in
//      the game and on the relay; the name card only lets letters and numbers in
//   8. approval: a typed name never leaves the device; the board shows "Chef ####" until a grown-up approves it in
//      Family Settings, then the name; a taken name is refused kindly; a changed name (via "Grown-up: say yes") replaces it
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const NAMES = require(resolve('server/names.js'));
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const port = 19400 + Math.floor(Math.random() * 400), server = `ws://127.0.0.1:${port}`, http = `http://127.0.0.1:${port}`;
const relay = spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', BACKUP_DB: ':memory:', ACCOUNT_DB: ':memory:', BACKUP_RATE: '1000', ACCOUNT_RATE: '1000', ACCOUNT_HOURLY: '100', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: ['ignore', 'ignore', 'inherit'] });
const browser = await chromium.launch();
const errors = [];
const PLAYED = { settings: { music: 0.2, sfx: 0.5 }, mode: 'normal', coins: 437, levels: { 0: 3, 1: 3, 2: 2 }, open: { bakery: true }, stats: { served: 40 } };
async function device({ seed = null, welcome = false, kids = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 625 } });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  page.sent = []; // everything this page sends to the relay
  page.on('request', q => { if (q.url().startsWith(http)) page.sent.push(q.postData() || ''); });
  page.on('websocket', ws => ws.on('framesent', f => page.sent.push(String(f.payload))));
  await page.addInitScript(([s, server, welcome, kids]) => {
    if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1);
    localStorage.setItem('pocketcafe.devserver', server);
    if (welcome) localStorage.setItem('pocketcafe.welcometest', '1');
    if (s) localStorage.setItem('pocketcafe.v1', s);
    if (kids) localStorage.setItem('pocketcafe.profiles', JSON.stringify({ cur: 0, list: [{ id: 0, kind: 'bunny', col: '#fff3f6', kids: true }] }));
  }, [seed ? JSON.stringify(seed) : null, server, welcome, kids]);
  await page.goto(url);
  await page.waitForFunction("typeof screens!=='undefined' && screens.welcome && typeof acctCard==='function'", null, { polling: 50 });
  await page.evaluate(() => { wnShow = false; });
  return page;
}
const tap = async (page, x, y) => { const p = await page.evaluate(([x, y]) => toScreen(x, y), [x, y]); await page.mouse.click(p.x, p.y); await page.waitForTimeout(150); };
// the name card opens from the chef screen's Pick a name / Change name (the leaderboard has no name button)
async function nameCard(page) { await page.evaluate(() => { trans = null; go('chefs'); }); await page.waitForFunction(() => screenName === 'chefs' && !trans, null, { polling: 50 }); await page.waitForTimeout(150); const q = await page.evaluate(() => cpName()); await tap(page, q.x, q.y); await page.waitForSelector('#uname:not(.hidden)'); }
async function passGate(page) {
  await page.waitForSelector('#gate:not(.hidden)');
  const n = String(await page.evaluate(() => gateNum));
  for (const d of n) await page.click(`#keys button:text-is("${d}")`);
}
const msg = page => page.locator('#acMsg').textContent();
const waitMsg = (page, re) => page.waitForFunction(re => new RegExp(re).test(document.getElementById('acMsg').textContent), re.source, { polling: 50, timeout: 20000 });
const settle = page => page.evaluate(() => syncQ);
const signedIn = page => page.waitForFunction(() => ACC.meta && SY.meta.acct && !ACC.busy && (!ACC.summary || !ACC.summary.busy) && screenName === 'sync' && !trans, null, { polling: 50, timeout: 30000 });
async function fillCard(page, fields) { for (const [id, v] of Object.entries(fields)) await page.fill('#' + id, v); await page.click('#acGo'); }
const post = m => fetch(http + '/backup', { method: 'POST', headers: { Origin: 'null' }, body: JSON.stringify(m) }).then(r => r.json());
const acct = m => fetch(http + '/account', { method: 'POST', headers: { Origin: 'null' }, body: JSON.stringify(m) }).then(async r => [r.status, await r.json()]);
try {
  for (let i = 0; i < 50; i++) { try { await fetch(http + '/healthz'); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

  /* 1. First open */
  { const N = await device({ welcome: true });
    assert.equal(await N.evaluate(() => screenName), 'welcome', 'a brand-new install opens on the welcome');
    assert.deepEqual(await N.evaluate(() => hudButtons()), [], 'no corner buttons: nothing to wander off to');
    await tap(N, ...(await N.evaluate(() => WEL.play.slice(0, 2)))); await N.waitForTimeout(900);
    assert.equal(await N.evaluate(() => screenName), 'title', 'Play as a guest goes straight to the title');
    assert.equal(await N.evaluate(() => localStorage.getItem('pocketcafe.welcomed')), '1');
    await N.reload(); await N.waitForFunction("typeof screens!=='undefined' && screens.welcome", null, { polling: 50 }); await N.waitForTimeout(300);
    assert.equal(await N.evaluate(() => screenName), 'title', 'only once');
    assert.equal(N.sent.length, 0, 'a guest sends nothing');
    // the grown-up button asks the gate first
    const G = await device({ welcome: true });
    await tap(G, ...(await G.evaluate(() => WEL.adult.slice(0, 2)))); await G.waitForSelector('#gate:not(.hidden)');
    assert.ok(await G.locator('#acct').evaluate(e => e.classList.contains('hidden')), 'no account card before the gate');
    await G.click('#gclose'); assert.equal(await G.evaluate(() => screenName), 'welcome', 'a missed gate stays on the welcome, still a guest');
    await tap(G, ...(await G.evaluate(() => WEL.adult.slice(0, 2)))); await passGate(G);
    await G.waitForSelector('#acct:not(.hidden)');
    assert.equal(await G.locator('#acTitle').textContent(), 'Grown-up account');
    await G.click('#acClose'); await G.waitForTimeout(900);
    assert.equal(await G.evaluate(() => screenName), 'title', 'closing the card lands on the title as a guest');
    // an existing player never sees it
    const E = await device({ seed: PLAYED, welcome: true });
    assert.equal(await E.evaluate(() => screenName), 'title', 'existing players skip the welcome');
    // Kids mode is untouched
    const K = await device({ seed: PLAYED, welcome: true, kids: true });
    const k = await K.evaluate(() => { const before = screenName, hud = hudButtons().map(b => b.id); openBoard('title'); const after = screenName; unameCard(); openParent(); return [before, hud, after, document.getElementById('uname').classList.contains('hidden'), document.getElementById('nameBox').classList.contains('hidden')]; });
    assert.deepEqual(k, ['title', ['chefs', 'gear', 'goals'], 'title', true, true], 'Kids mode: no welcome, no leaderboard (Goals has its own Kids list), no name card, no name approval');
    for (const p of [N, G, E, K]) await p.context().close();
    console.log('1 first open passed'); }

  /* 2. Sign up */
  const A = await device({ seed: PLAYED });
  assert.equal(await A.evaluate(() => onlineOK()), false, 'a guest starts with Online play off');
  await A.evaluate(() => go('sync')); await A.waitForTimeout(900);
  await tap(A, await A.evaluate(() => hdrRight() - 104), await A.evaluate(() => HDR.y)); await passGate(A);
  await A.waitForSelector('#acct:not(.hidden)'); await A.click('#acAlt');
  assert.equal(await A.locator('#acTitle').textContent(), 'Make an account');
  assert.ok(await A.locator('#acPrivacy').isVisible(), 'the privacy note shows at sign-up');
  assert.ok(!(await A.locator('#acRec').isVisible()) && !(await A.locator('#acCode').isVisible()), 'only the sign-up fields');
  await fillCard(A, { acEmail: 'grownup@example.com', acPass: 'short', acPass2: 'short' });
  assert.match(await msg(A), /8 letters or more/);
  await fillCard(A, { acEmail: 'grownup@example.com', acPass: 'maple-syrup-42', acPass2: 'maple-syrup-43' });
  assert.match(await msg(A), /don't match/);
  await fillCard(A, { acEmail: ' GrownUp@Example.com ', acPass: 'maple-syrup-42', acPass2: 'maple-syrup-42' });
  await A.waitForSelector('#syncKey:not(.hidden)', { timeout: 20000 });
  assert.equal(await A.locator('#fkTitle').textContent(), 'Your recovery key');
  assert.match(await A.locator('#fkWhy').textContent(), /Anyone with it can get into this account/);
  const key = await A.evaluate(() => SY.meta.acct.key);
  assert.equal(await A.locator('#fkWords').textContent(), key, 'the recovery key is the family key');
  await A.click('#fkDone'); await signedIn(A); await settle(A);
  assert.deepEqual(await A.evaluate(() => [ACC.meta.email, syncState()]), ['grownup@example.com', 'synced'], 'signed in, and the played chef is backed up');
  const lid = await A.evaluate(() => SY.meta.acct.lid);
  assert.equal((await post({ op: 'list', id: lid })).slots.length, 1, 'one café on the relay');
  const sentA = A.sent.join('\n');
  assert.ok(!sentA.includes('maple-syrup-42') && !sentA.includes(key) && !/grown/i.test(sentA.replace(/"email":"[^"]*"/g, '')), 'no password or family key leaves the device; the email only as the email field');
  assert.ok(!(await A.evaluate(() => JSON.stringify(localStorage))).includes('maple-syrup'), 'the password is never stored');
  // the summary card
  await A.waitForFunction(() => SY.ask && SY.ask.title === 'Signed in', null, { polling: 50 });
  assert.match(await A.evaluate(() => SY.ask.text), /Every chef here syncs to your account/);
  await tap(A, 500, 430);
  // (Jared, Dec 19) making an account switches Online play on for this device's chefs, not Kids mode
  assert.deepEqual(await A.evaluate(() => [onlineOK(), S().online, familyOnline()]), [true, true, true], 'sign-up turns Online play on');
  { const U = await device({ seed: PLAYED });
    const r = await U.evaluate(() => {
      const keep = PROF; PROF = { cur: 0, list: [...PROF.list, { id: 7, kind: 'frog', col: '#8ad47a' }, { id: 8, kind: 'cat', col: '#ffffff', kids: true }] };
      for (const id of [7, 8]) localStorage.setItem(profKey(id), JSON.stringify({ ...freshSave(), settings: { ...freshSave().settings, online: false } }));
      S().online = false; onlineForFamily();
      const read = id => JSON.parse(localStorage.getItem(profKey(id))).settings.online, out = [S().online, read(7), read(8)];
      PROF = keep; for (const id of [7, 8]) localStorage.removeItem(profKey(id)); return out; });
    assert.deepEqual(r, [true, true, false], 'every chef here gets Online play on, but not a Kids mode chef');
    const nw = await U.evaluate(() => { const s0 = save.settings; delete s0.online; const a = onlineOK(); s0.online = false; const b = onlineOK(); PROF.list[PROF.cur].kids = true; s0.online = true; const c = onlineOK(); PROF.list[PROF.cur].kids = false; return [a, b, c]; });
    assert.deepEqual(nw, [true, false, false], 'a new chef starts with it on; Settings can switch it off; Kids mode never sees it');
    await U.context().close(); }
  console.log('2 sign up passed');

  /* 3. Sign out, sign in, wrong password, lockout */
  await A.evaluate(() => acctSignOut()); await tap(A, 626, 430);
  assert.deepEqual(await A.evaluate(() => [ACC.meta, SY.meta.acct, syncState()]), [null, null, 'guest'], 'signed out: the café stays, syncing stops');
  await A.evaluate(() => acctCard('signin'));
  await fillCard(A, { acEmail: 'grownup@example.com', acPass: 'wrong-password' });
  await waitMsg(A, /don't match/);
  await fillCard(A, { acEmail: 'nobody@example.com', acPass: 'maple-syrup-42' });
  await waitMsg(A, /don't match/); // the same answer for an email with no account
  await fillCard(A, { acEmail: 'grownup@example.com', acPass: 'maple-syrup-42' });
  await signedIn(A); await settle(A);
  assert.deepEqual(await A.evaluate(() => [SY.meta.acct.key, syncState()]), [key, 'synced'], 'signed in again: the same family key, still synced');
  await A.evaluate(() => { SY.ask = null; });
  // lockout, on its own account
  assert.equal((await acct({ op: 'signup', email: 'locked@example.com', auth: 'a'.repeat(64), rec: '1'.repeat(64), box: 'Ym94Ym94Ym94Ym94Ym94Ym94Ym94Ym94' }))[0], 200);
  const L = await device({ seed: PLAYED });
  await L.evaluate(() => acctCard('signin'));
  for (let i = 0; i < 4; i++) { await fillCard(L, { acEmail: 'locked@example.com', acPass: 'guess-number-' + i }); await waitMsg(L, /don't match/); await L.evaluate(() => { document.getElementById('acMsg').textContent = ''; }); }
  await fillCard(L, { acEmail: 'locked@example.com', acPass: 'guess-number-5' }); await waitMsg(L, /Too many tries. Try again in 15 minutes/);
  await L.context().close();
  console.log('3 sign out, sign in, wrong password and lockout passed');

  /* 4. Two devices */
  const B = await device();
  await B.evaluate(() => acctCard('signin'));
  await fillCard(B, { acEmail: 'grownup@example.com', acPass: 'maple-syrup-42' });
  await signedIn(B); await settle(B);
  assert.equal(await B.evaluate(() => familyOnline()), false, 'signing in on another device leaves Online play as it was');
  assert.deepEqual(await B.evaluate(() => [PROF.list.length, save.coins, syncState()]), [1, 437, 'synced'], "the new device's blank chef takes the café");
  await B.waitForFunction(() => SY.ask && SY.ask.title === 'Signed in', null, { polling: 50 });
  assert.match(await B.evaluate(() => SY.ask.text), /1 café added from your account/);
  await B.evaluate(() => { SY.ask = null; save.coins = 900; persist(); }); await B.waitForTimeout(1800); await settle(B);
  assert.equal(await B.evaluate(() => syncState()), 'synced', 'play on B reaches the cloud');
  assert.equal(await A.evaluate(() => syncCheck()), 'pulled'); assert.equal(await A.evaluate(() => save.coins), 900, 'A brings it in');
  // a second chef on A arrives on B as a new chef
  await A.evaluate(() => { addChef('frog', '#8ad47a'); save.coins = 55; save.levels = { 0: 1 }; persist(); });
  await A.waitForTimeout(300); await A.evaluate(() => acctSyncAll()); await settle(A);
  assert.equal((await post({ op: 'list', id: lid })).slots.length, 2);
  await B.evaluate(() => acctSyncAll().then(r => (window.__r = r))); await settle(B);
  assert.deepEqual(await B.evaluate(() => [window.__r.added, PROF.list.length, PROF.cur]), [1, 2, 0], 'added as a new chef, without switching who is playing');
  console.log('4 two devices passed');

  /* 5. Forgot the password: the recovery key */
  await B.evaluate(() => { acctSignOut(); }); await tap(B, 626, 430);
  await B.evaluate(() => acctCard('signin')); await B.click('#acForgot');
  assert.equal(await B.locator('#acTitle').textContent(), 'Forgot your password?');
  await fillCard(B, { acEmail: 'grownup@example.com', acRec: '1234 5678 9012 3450', acPass: 'pancake-tower-9', acPass2: 'pancake-tower-9' });
  await waitMsg(B, /don't match/);
  await fillCard(B, { acEmail: 'grownup@example.com', acRec: key.replace(/ /g, '-'), acPass: 'pancake-tower-9', acPass2: 'pancake-tower-9' });
  await signedIn(B);
  assert.equal(await B.evaluate(() => SY.meta.acct.key), key, 'the same family key, so every café is still there');
  assert.equal((await acct({ op: 'signin', email: 'grownup@example.com', auth: 'f'.repeat(64) }))[0], 401);
  // A was signed out by the recovery: on its next start it notices and stops quietly, keeping its cafés
  await A.reload(); await A.waitForFunction("typeof ACC!=='undefined'", null, { polling: 50 }); await A.waitForTimeout(3500);
  assert.deepEqual(await A.evaluate(() => [ACC.meta, SY.meta.acct, save.coins]), [null, null, 55], 'A: signed out after the reset, its cafés kept');
  console.log('5 recovery key passed');

  /* 6. Delete account */
  await B.evaluate(() => { SY.ask = null; acctCard('delete'); });
  await fillCard(B, { acOld: 'maple-syrup-42' }); await waitMsg(B, /don't match/);
  await fillCard(B, { acOld: 'pancake-tower-9' });
  await B.waitForFunction(() => !ACC.meta, null, { polling: 50, timeout: 20000 });
  assert.deepEqual(await post({ op: 'list', id: lid }), { slots: [] }, 'every backup on the account is gone');
  assert.equal((await acct({ op: 'signin', email: 'grownup@example.com', auth: 'a'.repeat(64) }))[1].error, 'nomatch', 'the account is gone');
  assert.deepEqual(await B.evaluate(() => [SY.meta.acct, syncState(), PROF.list.length, save.coins]), [null, 'guest', 2, 900], 'the cafés stay on the device');
  console.log('6 delete account passed');

  /* 7. Username rules and the filter */
  const TABLE = [
    ['Chef4Life', true], ['Pancake42', true], ['Maple', true], ['bunny7', true], ['ab1234', true], ['Cupcake', true], ['Pizza', true], ['Jazz', true],
    ['class', true], ['Bassoon', true], ['grape', true], ['Scunthorpe', true], ['cocktail', true], ['peacock', true], ['title', true], ['spoon', true],
    ['button', true], ['cucumber', true], ['analyst', true], ['Essex', true], ['therapist', true], ['shiitake', true], ['raccoon', true], ['model', true], ['Devon', true], ['shoe', true], ['twinkle', true],
    ['ab', false], ['x', false], ['ThirteenChars', false], ['has space', false], ['chef!', false], ['emoji😀', false], ['12345abc', false], ['1234', false], ['a1234567', false],
    ['fuuuck', false], ['FvCk', false], ['f4ck', false], ['f2u2c2k', false], ['sh1t', false], ['5hit', false], ['Bi7ch', false], ['bigass', false], ['ass99', false], ['tit5', false],
    ['r4pe', false], ['buttface', false], ['nazi', false], ['n4zi', false], ['coon', false], ['sexy', false],
    ['admin', false], ['Adm1n', false], ['mod', false], ['m0d', false], ['mod7', false], ['Pocketcafe', false], ['p0cketcafe', false], ['official1', false], ['Jared', false]];
  const inGame = await A.evaluate(t => t.map(([n]) => NAMES.check(n).ok), TABLE);
  TABLE.forEach(([n, ok], i) => { assert.equal(NAMES.check(n).ok, ok, 'relay: ' + n); assert.equal(inGame[i], ok, 'game: ' + n); });
  assert.equal(NAMES.check('12345abc').why, 'mostly');
  // the card only lets letters and numbers in, and explains kindly
  await nameCard(A);
  await A.locator('#unInput').pressSequentially('Pan cake!42');
  assert.equal(await A.inputValue('#unInput'), 'Pancake42', 'spaces and symbols never get in');
  assert.equal(await A.locator('#unMsg').textContent(), 'Looks good!');
  await A.fill('#unInput', 'sh1tface'); await A.dispatchEvent('#unInput', 'input');
  assert.equal(await A.locator('#unMsg').textContent(), 'Try a different name.');
  await A.click('#unSave'); assert.ok(await A.locator('#uname').isVisible(), "a blocked name isn't saved");
  await A.fill('#unInput', '99999chef'); await A.dispatchEvent('#unInput', 'input');
  assert.equal(await A.locator('#unMsg').textContent(), 'Use mostly letters, like Chef4Life.');
  console.log('7 username rules passed (' + TABLE.length + ' names, the same in the game and on the relay)');

  /* 8. Approval: a typed name stays on the device until a grown-up says yes */
  await A.evaluate(() => { document.getElementById('uname').classList.add('hidden'); openParent(); optBoard.checked = true; document.getElementById('doneBtn').click(); });
  await A.waitForFunction(() => ranks.state === 'ready', null, { polling: 50, timeout: 15000 });
  const id = await A.evaluate(() => ranks.data.mine.id);
  assert.equal(await A.evaluate(() => boardName(ranks.data.mine)), 'Chef ' + id, 'no name yet: "Chef" and a number');
  A.sent.length = 0;
  await nameCard(A); await A.fill('#unInput', 'Pancake42'); await A.click('#unSave');
  assert.deepEqual(await A.evaluate(() => boardChef().uname), { want: 'Pancake42' });
  await A.evaluate(() => refreshBoard()); await A.waitForFunction(() => ranks.state === 'ready', null, { polling: 50 });
  assert.equal(await A.evaluate(() => boardName(ranks.data.mine)), 'Chef ' + id, 'still "Chef ####" before approval');
  assert.match(await A.evaluate(() => (unameOf().want ? 'Waiting for a grown-up' : '')), /Waiting/);
  assert.ok(!A.sent.join('\n').includes('Pancake42'), "a name that isn't approved never leaves the device");
  // the grown-up approves it in Family Settings (the chef tapped Later on the name card)
  await A.click('#unCancel'); await A.evaluate(() => openParent());
  assert.match(await A.locator('#nameLine').textContent(), /Pancake42 \(waiting\)/);
  assert.match(await A.locator('#nameNote').textContent(), /isn't their real name/);
  await A.click('#nameOK'); await A.waitForFunction(() => /Approved/.test(document.getElementById('nameMsg').textContent), null, { polling: 50, timeout: 15000 });
  await A.evaluate(() => document.getElementById('doneBtn').click());
  await A.waitForFunction(() => ranks.state === 'ready' && ranks.data.mine.name === 'Pancake42', null, { polling: 50, timeout: 15000 });
  assert.equal(await A.evaluate(() => boardName(ranks.data.mine)), 'Pancake42', 'approved: the name shows on the board');
  // B's chef wants the same name: taken, kindly
  await B.evaluate(() => { openParent(); optBoard.checked = true; document.getElementById('doneBtn').click(); boardChef().uname = { want: 'PANCAKE42' }; saveProfiles(); openParent(); });
  await B.waitForFunction(() => !!boardChef().boardKey, null, { polling: 50 });
  await B.click('#nameOK'); await B.waitForFunction(() => /Someone already has that name/.test(document.getElementById('nameMsg').textContent), null, { polling: 50, timeout: 15000 });
  assert.deepEqual(await B.evaluate(() => boardChef().uname), {}, 'the refused name is cleared for the chef to pick again');
  // a new name: the card offers the grown-up a shortcut (gate, then Family Settings at the name); approved, the board changes
  await A.evaluate(() => { document.getElementById('parent').classList.add('hidden'); }); await nameCard(A); await A.fill('#unInput', 'Waffle7'); await A.click('#unSave');
  assert.ok(await A.locator('#unAsk').isVisible(), 'after a new name the card offers "Grown-up: say yes"');
  assert.equal(await A.evaluate(() => boardName(ranks.data.mine)), 'Pancake42', 'the old name stays on the board until a grown-up says yes');
  await A.click('#unAsk'); await passGate(A); await A.waitForSelector('#parent:not(.hidden)'); await A.waitForTimeout(200);
  assert.ok(await A.evaluate(() => { const r = nameEls.nameBox.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'Family Settings opens at the name');
  await A.click('#nameOK'); await A.waitForFunction(() => /Approved/.test(document.getElementById('nameMsg').textContent), null, { polling: 50, timeout: 15000 });
  await A.evaluate(() => document.getElementById('doneBtn').click());
  await A.waitForFunction(() => ranks.state === 'ready' && ranks.data.mine.name === 'Waffle7', null, { polling: 50, timeout: 15000 });
  assert.equal(await A.evaluate(() => boardName(ranks.data.mine)), 'Waffle7', 'a changed name shows on the board once approved');
  // take it off
  await A.evaluate(() => openParent()); await A.click('#nameOff');
  await A.waitForFunction(() => /Taken off/.test(document.getElementById('nameMsg').textContent), null, { polling: 50, timeout: 15000 });
  await A.evaluate(() => { document.getElementById('doneBtn').click(); });
  await A.waitForFunction(() => ranks.state === 'ready' && ranks.data.mine.name == null, null, { polling: 50, timeout: 15000 });
  console.log('8 approval passed');

  assert.deepEqual(errors, [], 'page errors');
  console.log('Accounts passed: first open as a guest, Kids mode untouched, sign up with the recovery key, sign out/in, wrong password and lockout, two devices, recovery, delete, username rules and filter, approval with "Chef ####" before it');
} finally { relay.kill(); await browser.close(); }
