// node tools/test/savesync.mjs index.html [screenshot folder]
// Save & Sync against the pretend cloud: an old guest save survives (with a recovery copy taken before the
// one-time fixes), two devices back up and continue a café, offline progress syncs when the cloud is back,
// a conflict can be settled either way with the other kept as a copy, and a new account never sees the old one's cafés.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, shots = process.argv[3];
const browser = await chromium.launch();
const errors = [];
// A save from before the one-time fixes (no menu2/up2..up5 flags): a chef who reached Taco Town.
const OLD = { settings: { music: 0.2, sfx: 0.5, reduceMotion: false, leftHand: true, sleepyMin: 0 }, mode: 'normal', coins: 437,
  levels: { 0: 3, 1: 3, 2: 2, 3: 3, 4: 1, 5: 2, 6: 3, 7: 3, 8: 2 }, lv: { pizza: { 0: 3, 1: 2, 2: 3, 3: 1 }, taco: { 0: 2 } },
  open: { bakery: true, pizza: true, taco: true }, up: { ovenSpeed: 1, patience: 2, drinkSpeed: 3 }, stickers: { first: 1 }, stats: { served: 210 } };
async function device(seed) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 625 } });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  if (seed !== 'released') await page.addInitScript(() => localStorage.setItem('pocketcafe.synctest', '1'));
  if (seed && seed !== 'released') await page.addInitScript(s => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('pocketcafe.v1', s); sessionStorage.setItem('seeded', 1); } }, JSON.stringify(seed));
  await page.goto(url);
  await page.waitForFunction("typeof screens!=='undefined' && screens.sync && typeof syncStatus==='function'", null, { polling: 50 });
  return page;
}
const shot = (page, name) => shots ? page.screenshot({ path: resolve(shots, name + '.png') }) : null;
const tap = async (page, x, y) => { const p = await page.evaluate(([x, y]) => toScreen(x, y), [x, y]); await page.mouse.click(p.x, p.y); await page.waitForTimeout(120); };
async function passGate(page) {
  await page.waitForSelector('#gate:not(.hidden)');
  const n = String(await page.evaluate(() => gateNum));
  for (const d of n) await page.click(`#keys button:text-is("${d}")`);
}
const signIn = (page, email) => page.evaluate(async e => { await SY.cloud.requestCode(e); await syncSignedIn(await SY.cloud.verify(e, SY.cloud.testCode)); }, email);
const shareCloud = async (from, to) => { const j = await from.evaluate(() => SY.cloud.export()); await to.evaluate(j => SY.cloud.import(j), j); };
const settle = page => page.evaluate(() => syncQ);
try {
  /* 0. The released game, before the family-key cloud exists: only recovery copies, no pretend backup. */
  { const R = await device('released');
    const r = await R.evaluate(() => { go('sync'); return syncMainButtons().map(b => b[0]).join(','); });
    assert.equal(r, 'Recovery copies', 'no pretend backup in the released game');
    // Restore from code replaces this chef's progress, but keeps it as a recovery copy that brings it back
    const c = await R.evaluate(() => {
      save.coins = 777; localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      const o = JSON.parse(JSON.stringify(save)); o.coins = 42;
      openParent(); document.getElementById('saveCode').value = 'PC1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
      const btn = document.getElementById('loadCode'); btn.click(); btn.click();
      const after = save.coins, copy = readBackups().find(b => b.why === 'code'); if (!copy) return { after };
      restoreCopy(copy); return { after, kept: JSON.parse(copy.raw).coins, back: save.coins };
    });
    assert.deepEqual(c, { after: 42, kept: 777, back: 777 }, 'restore from code keeps a recovery copy');
    // If storage refuses the recovery copy, nothing is replaced: not by a code, not by bringing back a copy
    const f = await R.evaluate(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (k === BACKUP_KEY) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); };
      save.coins = 555; localStorage.setItem(SAVE_KEY, JSON.stringify(save)); const before = readBackups().length;
      const o = JSON.parse(JSON.stringify(save)); o.coins = 90;
      document.getElementById('saveCode').value = 'PC1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
      const btn = document.getElementById('loadCode'); btn.click(); btn.click();
      const r = { coins: save.coins, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).coins, msg: document.getElementById('codeMsg').textContent.startsWith("Couldn't keep a recovery copy"),
        copy: restoreCopy(readBackups()[0]), after: save.coins, copies: readBackups().length === before };
      Storage.prototype.setItem = set; return r;
    });
    assert.deepEqual(f, { coins: 555, stored: 555, msg: true, copy: false, after: 555, copies: true }, 'no overwrite when the recovery copy is refused');
    await R.context().close(); }
  /* 1. An old guest save loads, keeps its progress, and was copied before the fixes ran. */
  const A = await device(OLD);
  let r = await A.evaluate(() => ({ coins: save.coins, taco: !!save.open.taco, left: S().leftHand, stars: cafeSum(save).stars, sum: cafeSum(save), status: syncStatus(),
    copies: readBackups().map(b => ({ why: b.why, key: b.key, coins: JSON.parse(b.raw).coins, flags: !!JSON.parse(b.raw).up4 })), flags: [save.menu2, save.up2, save.up3, save.up4, save.up5] }));
  assert.equal(r.coins >= 437, true, 'coins kept (a refund for the old drink level may add some)');
  assert.equal(r.taco, true); assert.equal(r.left, true); assert.equal(r.stars, 22 + 9 + 2);
  assert.deepEqual(r.sum, { stars: 33, coins: r.coins, cafe: 'taco', level: 2 });
  assert.deepEqual(r.flags, [1, 1, 1, 1, 1]);
  assert.equal(r.status, 'Saved on this device');
  assert.deepEqual(r.copies, [{ why: 'update', key: 'pocketcafe.v1', coins: 437, flags: false }], 'a copy of the save exactly as it was');
  // a reload makes no second copy (the save is already fixed)
  await A.reload(); await A.waitForFunction("typeof syncStatus==='function'");
  assert.equal(await A.evaluate(() => readBackups().length), 1);
  const coinsA = await A.evaluate(() => save.coins);

  /* 2. Guest screen, then "Back up this café" through the gate and the sign-in card. */
  await A.evaluate(() => go('sync')); await A.waitForTimeout(900);
  assert.equal(await A.evaluate(() => SY.page + '|' + syncState()), 'main|guest');
  await shot(A, 'guest');
  await tap(A, 735, 214); await passGate(A);
  await A.waitForSelector('#syncSign:not(.hidden)');
  await A.fill('#signEmail', 'Mom@Example.com'); await A.click('#signSend');
  await A.waitForSelector('#signStep2:not(.hidden)');
  assert.match(await A.textContent('#signMsg'), /Test mode: the code is 123456/);
  await A.fill('#signCode', '000000'); await A.click('#signGo'); await A.waitForTimeout(150);
  assert.match(await A.textContent('#signMsg'), /doesn't match/);
  await A.fill('#signCode', '123456'); await A.click('#signGo');
  await A.waitForFunction("syncState()==='synced'", null, { polling: 50, timeout: 4000 });
  r = await A.evaluate(() => ({ label: syncStatus(), acct: SY.meta.acct.label, link: chefLink(), json: localStorage.getItem('pocketcafe.sync') }));
  assert.equal(r.label, 'Synced'); assert.equal(r.acct, 'm•••@example.com');
  assert.equal(r.link.base, 1); assert.doesNotMatch(r.json, /mom@example/i, 'the email itself is not kept on the device');
  await A.waitForTimeout(400); await shot(A, 'backup');
  // only after the gate: a second visit asks again
  await A.evaluate(() => { go('title'); }); await A.waitForTimeout(900); await A.evaluate(() => go('sync')); await A.waitForTimeout(900);
  await tap(A, 735, 386); assert.equal(await A.evaluate(() => !gateEl.classList.contains('hidden')), true, 'grown-up actions ask the gate again');
  await A.click('#gclose');

  /* 3. A second device with its own guest chef continues the café as a new chef; its own chef is untouched. */
  const B = await device({ ...OLD, settings: { ...OLD.settings, music: 0.6, leftHand: false }, coins: 12, levels: { 0: 1 }, lv: {}, open: { bakery: true }, up4: 1, up2: 1, up3: 1, up5: 1, menu2: 1 });
  const bOwn = await B.evaluate(() => localStorage.getItem('pocketcafe.v1'));
  await shareCloud(A, B);
  await B.evaluate(() => go('sync')); await B.waitForTimeout(900);
  await tap(B, 735, 300); await passGate(B);
  await B.fill('#signEmail', 'mom@example.com'); await B.click('#signSend'); await B.waitForSelector('#signStep2:not(.hidden)');
  await B.fill('#signCode', '123456'); await B.click('#signGo');
  await B.waitForFunction("SY.page==='list' && SY.list && SY.list.length===1", null, { polling: 50, timeout: 4000 });
  await B.waitForTimeout(300); await shot(B, 'restore');
  await tap(B, 500, 360);
  await B.waitForFunction("PROF.list.length===2 && PROF.cur===1 && syncState()==='synced'", null, { polling: 50, timeout: 4000 });
  r = await B.evaluate(() => ({ coins: save.coins, taco: !!save.open.taco, left: S().leftHand, own: localStorage.getItem('pocketcafe.v1'), copies: readBackups().length }));
  assert.equal(r.coins, coinsA); assert.equal(r.taco, true); assert.equal(r.left, false);
  { const was = JSON.parse(bOwn), now = JSON.parse(r.own); // written again (tidied) by the chef switch, same progress
    assert.deepEqual([now.coins, now.levels, now.open, now.stickers], [was.coins, was.levels, was.open, was.stickers], "the device's own chef is not overwritten"); }
  // sound and controls stay per device: B's settings came from B, not from the backup
  assert.equal(await B.evaluate(() => S().music), 0.6);

  /* 4. Offline: progress keeps saving here, shows Sync pending, and syncs when the cloud is back. */
  await B.evaluate(() => { SY.cloud.online = false; save.coins += 50; persist(); });
  await B.waitForTimeout(1900); await settle(B);
  r = await B.evaluate(() => ({ label: syncStatus(), err: chefLink().err, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).coins }));
  assert.equal(r.label, 'Saved on this device · Sync pending'); assert.equal(r.err, 'offline'); assert.equal(r.stored, coinsA + 50);
  await B.waitForTimeout(400); await shot(B, 'sync-pending');
  await B.evaluate(() => { SY.cloud.online = true; window.dispatchEvent(new Event('online')); });
  await B.waitForFunction("syncStatus()==='Synced'", null, { polling: 50, timeout: 4000 });
  assert.equal(await B.evaluate(() => chefLink().base), 2);

  /* 5. An older device never writes over a newer backup: A (unchanged) brings B's newer café in instead. */
  await shareCloud(B, A);
  await A.evaluate(() => go('title')); await A.waitForTimeout(900);
  r = await A.evaluate(async () => [await syncCheck(), save.coins, chefLink().base, syncStatus()]);
  assert.deepEqual(r, ['pulled', coinsA + 50, 2, 'Synced']);
  assert.equal(await A.evaluate(() => readBackups().filter(b => b.why === 'cloud').length), 1, 'a copy is kept before a backup comes in');

  /* 6. Conflict: both change while apart. B keeps the cloud's; then again, and A keeps its own. */
  await A.evaluate(() => { save.coins = 1000; persist(); }); await A.waitForTimeout(1900); await settle(A);
  assert.equal(await A.evaluate(() => syncStatus()), 'Synced');
  await B.evaluate(() => { SY.cloud.online = false; save.coins = 7; persist(); });
  await B.waitForTimeout(1900); await settle(B);
  await shareCloud(A, B); await B.evaluate(() => { SY.cloud.online = true; });
  r = await B.evaluate(async () => [await syncPush(), syncState(), syncStatus()]);
  assert.deepEqual(r, ['conflict', 'conflict', 'Saved on this device · Pick a save'], 'B cannot overwrite the newer backup');
  await B.evaluate(() => go('title')); await B.waitForTimeout(900); await B.evaluate(() => go('sync')); await B.waitForTimeout(900);
  await tap(B, 735, 214); await passGate(B);
  await B.waitForFunction("SY.page==='conflict'", null, { polling: 50, timeout: 4000 });
  r = await B.evaluate(() => [SY.cf.local.sum.coins, SY.cf.cloud.sum.coins, typeof SY.cf.local.at, SY.cf.cloud.sum.cafe]);
  assert.deepEqual(r, [7, 1000, 'number', 'taco']);
  await B.waitForTimeout(300); await shot(B, 'conflict');
  await tap(B, 710, 512);
  await B.waitForFunction("SY.page==='main' && syncState()==='synced'", null, { polling: 50, timeout: 4000 });
  r = await B.evaluate(() => [save.coins, chefCopies().map(b => JSON.parse(b.raw).coins)]);
  assert.equal(r[0], 1000); assert.equal(r[1][0], 7, "B's own café is the newest recovery copy");
  // ... and it can be brought back from Recovery copies (twice-tap), which goes up as the newest backup
  await tap(B, 735, 386); await B.waitForTimeout(150); assert.equal(await B.evaluate(() => SY.page), 'copies');
  await tap(B, 790, 238); await tap(B, 790, 238);
  await B.waitForTimeout(1900); await settle(B);
  r = await B.evaluate(() => [save.coins, syncStatus(), chefLink().base, chefCopies()[0].why]);
  assert.deepEqual(r, [7, 'Synced', 4, 'restore']);
  // the other way: A changes offline (now behind), keeps its own, and the cloud's copy stays on A
  await A.evaluate(() => { SY.cloud.online = false; save.coins = 555; persist(); }); await A.waitForTimeout(1900); await settle(A);
  await shareCloud(B, A); await A.evaluate(() => { SY.cloud.online = true; });
  assert.equal(await A.evaluate(() => syncCheck()), 'conflict');
  r = await A.evaluate(async () => { await syncOpenConflict(); return [await syncResolve('device'), save.coins, syncStatus(), chefCopies()[0].why, JSON.parse(chefCopies()[0].raw).coins, JSON.parse(chefCopies()[0].raw).settings.music]; });
  assert.deepEqual(r, ['synced', 555, 'Synced', 'choice', 7, 0.2]);
  assert.equal(await A.evaluate(() => SY.cloud.pull(SY.meta.acct.token, chefLink().slot).then(c => c.data.coins)), 555);

  /* 7. Switching accounts: a warning about unsynced progress, saves kept, and the next account sees nothing of the last. */
  await A.evaluate(() => { SY.cloud.online = false; save.coins = 600; persist(); }); await A.waitForTimeout(1900); await settle(A);
  await A.evaluate(() => go('sync')); await A.waitForTimeout(900);
  await tap(A, 735, 472); await passGate(A);
  r = await A.evaluate(() => SY.ask && [SY.ask.title, SY.ask.text, SY.ask.yes]);
  assert.equal(r[0], 'Sign out?'); assert.match(r[1], /hasn't reached the cloud yet/); assert.equal(r[2], 'Sign out anyway');
  await tap(A, 620, 430);
  r = await A.evaluate(() => [SY.meta.acct, syncStatus(), save.coins, SY.list, localStorage.getItem('pocketcafe.sync').includes('"token"')]);
  assert.deepEqual(r, [null, 'Saved on this device', 600, null, false], 'signed out, café kept, no token left');
  await A.evaluate(() => { SY.cloud.online = true; });
  await signIn(A, 'dad@example.com');
  r = await A.evaluate(async () => [await syncLoadList(), syncStatus(), chefLink(), await syncBackUp()]);
  assert.deepEqual(r.slice(0, 3), [[], 'Saved on this device', null], "dad's account shows none of mom's cafés");
  assert.equal(r[3], 'synced');
  assert.equal(await A.evaluate(() => syncLoadList().then(l => l.length)), 1);
  // mom again: her link is still there and her café is untouched by dad's backup
  await A.evaluate(() => syncSignOut()); await signIn(A, 'mom@example.com');
  r = await A.evaluate(async () => (await syncLoadList()).map(c => c.sum.coins));
  assert.deepEqual(r, [555]);
  // Kids mode: the grown-up gate still guards every action
  await A.evaluate(() => { PROF.list[PROF.cur].kids = true; go('title'); }); await A.waitForTimeout(900);
  await A.evaluate(() => go('sync')); await A.waitForTimeout(900);
  await tap(A, 735, 214); assert.equal(await A.evaluate(() => !gateEl.classList.contains('hidden')), true);

  assert.deepEqual(errors, []);
  console.log('Save & Sync passed: old guest save kept with a recovery copy, two devices back up and continue, offline syncs later, conflicts settle either way, accounts stay apart');
} finally { await browser.close(); }
