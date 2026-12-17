// node tools/test/savesync.mjs index.html [screenshot folder]
// Save & Sync with a family key. Against the pretend cloud: an old guest save survives (with a recovery copy taken
// before the one-time fixes), a grown-up makes a family key and backs up, a second device types the key (messy
// typing is fine) and continues the café, offline progress syncs when the cloud is back, a conflict can be settled
// either way with the other kept as a copy, forgetting the key keeps every café, another key sees nothing of the
// first, and deleting the backup removes it everywhere. Then against a local relay (never the live one): the real
// endpoint gets only a lookup id and encrypted data, two devices sync through it, and a relay without the backup
// endpoint (or no internet) fails gently and keeps trying.
// With a screenshot folder, also draws the screens on an iPhone (932x430 at 3x) and an iPad (1180x820).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, shots = process.argv[3];
const browser = await chromium.launch();
const errors = [];
// A save from before the one-time fixes (no menu2/up2..up5 flags): a chef who reached Taco Town.
const OLD = { settings: { music: 0.2, sfx: 0.5, reduceMotion: false, leftHand: true, sleepyMin: 0 }, mode: 'normal', coins: 437,
  levels: { 0: 3, 1: 3, 2: 2, 3: 3, 4: 1, 5: 2, 6: 3, 7: 3, 8: 2 }, lv: { pizza: { 0: 3, 1: 2, 2: 3, 3: 1 }, taco: { 0: 2 } },
  open: { bakery: true, pizza: true, taco: true }, up: { ovenSpeed: 1, patience: 2, drinkSpeed: 3 }, stickers: { first: 1 }, stats: { served: 210 } };
// opts: seed (a save), test (the pretend cloud), server (a local relay's ws:// address), size
async function device({ seed = null, test = true, server = null, size = { width: 1000, height: 625 }, scale = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: scale });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  // Touch localStorage only on the first load. A Playwright init script that reads or writes localStorage at the
  // very start of a reloaded file:// page sometimes gets a fresh, empty storage area that then replaces the stored
  // one, so the whole save vanished after A.reload() (savesync.mjs used to fail there about 1 run in 4).
  await page.addInitScript(([s, test, server]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', 1);
    if (test) localStorage.setItem('pocketcafe.synctest', '1');
    if (server) localStorage.setItem('pocketcafe.devserver', server);
    if (s) localStorage.setItem('pocketcafe.v1', s);
  }, [seed ? JSON.stringify(seed) : null, test, server]);
  await page.goto(url);
  await page.waitForFunction("typeof screens!=='undefined' && screens.sync && typeof syncStatus==='function'", null, { polling: 50 });
  await page.evaluate(() => { wnShow = false; });
  return page;
}
const shot = (page, name) => shots ? page.screenshot({ path: resolve(shots, name + '.png') }) : null;
const tap = async (page, x, y) => { const p = await page.evaluate(([x, y]) => toScreen(x, y), [x, y]); await page.mouse.click(p.x, p.y); await page.waitForTimeout(120); };
// the main page's buttons sit centred on the chef card, so find the i-th one where it is now
const syTap = async (page, i) => tap(page, 735, await page.evaluate(i => syBtnY(i, syncMainButtons().length), i));
async function passGate(page) {
  await page.waitForSelector('#gate:not(.hidden)');
  const n = String(await page.evaluate(() => gateNum));
  for (const d of n) await page.click(`#keys button:text-is("${d}")`);
}
// Put a family key on the device without the card (the card itself is tested in steps 2 and 3).
const useKey = (page, key) => page.evaluate(k => syncUseKey(k), key);
const shareCloud = async (from, to) => { const j = await from.evaluate(() => SY.cloud.export()); await to.evaluate(j => SY.cloud.import(j), j); };
const settle = page => page.evaluate(() => syncQ);
const openSync = async page => { await page.evaluate(() => go('title')); await page.waitForTimeout(900); await page.evaluate(() => go('sync')); await page.waitForTimeout(900); };
try {
  /* 0. The released game uses the real cloud: Back up and Continue show, and nothing is sent until a grown-up acts. */
  { const R = await device({ test: false }); const sent = [];
    R.on('request', q => { if (!q.url().startsWith('file:')) sent.push(q.url()); });
    const r = await R.evaluate(() => { go('sync'); return [SY.cloud.test, syncMainButtons().map(b => b[0]).join(',')]; });
    assert.deepEqual(r, [false, 'Back up this café,Continue my café,Recovery copies'], 'the full screen in the released game');
    await R.waitForTimeout(1500); assert.deepEqual(sent, [], 'no network calls before a grown-up backs up');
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

  /* The family key itself */
  { const K = await device();
    const r = await K.evaluate(() => {
      const keys = Array.from({ length: 300 }, makeFamilyKey), k0 = keys[0], ds = k0.replace(/ /g, '');
      // one digit changed, and two neighbours swapped (where they differ): the check digit catches both
      const oneOff = ds.slice(0, 5) + ((+ds[5] + 3) % 10) + ds.slice(6);
      let sw = 0; while (ds[sw] === ds[sw + 1]) sw++;
      const swapped = ds.slice(0, sw) + ds[sw + 1] + ds[sw] + ds.slice(sw + 2);
      return { words: FK_WORDS.length, uniq: new Set(FK_WORDS).size, close: FK_WORDS.filter((a, i) => FK_WORDS.some((b, j) => j !== i && editDist1(a, b))),
        ok: keys.every(k => /^\d{4}( \d{4}){3}$/.test(k) && readFamilyKey(k).key === k), distinct: new Set(keys).size,
        dashes: readFamilyKey('  ' + ds.slice(0, 4) + '-' + ds.slice(4, 8) + '.' + ds.slice(8, 12) + ' ' + ds.slice(12) + ' ').key === k0,
        oneOff: readFamilyKey(oneOff).err, swappedDigits: readFamilyKey(swapped).err, digitsExample: readFamilyKey('4821-0937-5560-2174').err, fifteen: readFamilyKey(ds.slice(1)).err,
        // testers' keys from before Dec 2026 (five words and a number) still open
        messy: readFamilyKey('  Apple,TIGR - cloud  kiet moon483 ').key ?? readFamilyKey('  Apple,TIGR - cloud  kiet moon483 ').err,
        swapped: readFamilyKey('apple tiger cloud kite mono 483').key, example: readFamilyKey('Apple Tiger Cloud Kite Moon 482').err,
        short: readFamilyKey('apple tiger cloud 482').err, nonum: readFamilyKey('apple tiger cloud kite moon').err,
        wrong: readFamilyKey('apple tiger xyzzy kite moon 482').err, zero: readFamilyKey('apple tiger cloud kite moon 048').err };
    });
    assert.equal(r.words, 256); assert.equal(r.uniq, 256); assert.deepEqual(r.close, [], 'no two words a typo apart');
    assert.equal(r.ok, true, '16 numbers in groups of four'); assert.equal(r.distinct, 300); assert.equal(r.dashes, true, 'spaces, dashes and dots are fine');
    assert.match(r.oneOff, /doesn't look right/, 'one wrong number is caught'); assert.match(r.swappedDigits, /doesn't look right/, 'two swapped numbers are caught');
    assert.match(r.digitsExample, /That's the example/); assert.match(r.fifteen, /16 numbers.*That's 15/);
    assert.equal(r.messy, 'apple tiger cloud kite moon 483', 'capitals, commas, dashes, a missing or swapped letter');
    assert.equal(r.swapped, 'apple tiger cloud kite moon 483'); assert.match(r.example, /That's the example/, 'the example key is refused');
    assert.match(r.short, /16 numbers/); assert.match(r.nonum, /16 numbers/); assert.match(r.zero, /16 numbers/);
    assert.equal(r.wrong, "Word 3 doesn't look right. Check its spelling.");
    // the same key gives the same lookup id and encryption key on every device; another key gives others
    const p = await K.evaluate(async () => [await familyKeyParts('apple tiger cloud kite moon 482'), await familyKeyParts('apple tiger cloud kite moon 483')]);
    assert.match(p[0].lid, /^[0-9a-f]{64}$/); assert.notEqual(p[0].lid, p[1].lid); assert.notEqual(p[0].ek, p[1].ek);
    assert.equal(p[0].ek.length, 44); assert.equal(p[0].lid.includes(Buffer.from(p[0].ek, 'base64').toString('hex').slice(0, 16)), false);
    assert.equal((await K.evaluate(() => familyKeyParts('apple tiger cloud kite moon 482'))).lid, p[0].lid);
    // no free text leaves the device
    const s = await K.evaluate(() => syncPart({ settings: { music: 1 }, coins: 5, good: ['a1', '#ffcc00', '{"t":"cup","x":[1,2]}'], note: 'Hello my name is Sam', 'two words': 1, emoji: 'é' }));
    assert.deepEqual(s, { coins: 5, good: ['a1', '#ffcc00', '{"t":"cup","x":[1,2]}'] });
    await K.context().close(); }

  /* 1. An old guest save loads, keeps its progress, and was copied before the fixes ran. */
  const A = await device({ seed: OLD });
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

  /* 2. Guest screen, then "Back up this café" through the gate: the device makes a family key to write down. */
  await A.evaluate(() => { wnShow = false; go('sync'); }); await A.waitForTimeout(900);
  assert.equal(await A.evaluate(() => SY.page + '|' + syncState()), 'main|guest');
  await shot(A, 'guest');
  await syTap(A, 0); await passGate(A);
  await A.waitForSelector('#syncKey:not(.hidden) #fkShow:not(.hidden)');
  const key = (await A.textContent('#fkWords')).trim();
  assert.match(key, /^\d{4}( \d{4}){3}$/, "16 numbers in groups of four");
  assert.equal(await A.textContent('#fkTitle'), 'Your new family key'); assert.equal(await A.isVisible('#fkHave'), true);
  await A.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await A.click('#fkCopy'); await A.waitForTimeout(100);
  assert.match(await A.textContent('#fkMsg'), /Copied/);
  await shot(A, 'new-key');
  await A.click('#fkDone');
  await A.waitForFunction("syncState()==='synced'", null, { polling: 50, timeout: 6000 });
  r = await A.evaluate(() => ({ label: syncStatus(), acct: SY.meta.acct, link: chefLink(), cloud: SY.cloud.export(), hidden: keyEl.classList.contains('hidden') }));
  assert.equal(r.label, 'Synced'); assert.equal(r.acct.key, key); assert.equal(r.link.base, 1); assert.equal(r.hidden, true);
  assert.match(r.link.slot, /^[0-9a-f]{12}$/);
  // what the cloud holds: the lookup id and encrypted data, nothing readable
  { const rows = JSON.parse(r.cloud); assert.deepEqual(Object.keys(rows), [r.acct.lid]);
    const text = JSON.stringify(rows);
    for (const plain of ['coins', 'taco', 'bunny', 'kind', key, key.replace(/ /g, ''), String(coinsA), r.acct.ek]) assert.equal(text.includes(plain), false, 'the cloud cannot read ' + plain); }
  await A.waitForTimeout(400); await shot(A, 'backup');
  // only after the gate: a second visit asks again
  await openSync(A);
  await syTap(A, 2); assert.equal(await A.evaluate(() => !gateEl.classList.contains('hidden')), true, 'grown-up actions ask the gate again');
  await A.click('#gclose');

  /* 3. A second device with its own guest chef types the key (messily) and continues the café as a new chef. */
  const B = await device({ seed: { ...OLD, settings: { ...OLD.settings, music: 0.6, leftHand: false }, coins: 12, levels: { 0: 1 }, lv: {}, open: { bakery: true }, up4: 1, up2: 1, up3: 1, up5: 1, menu2: 1 } });
  const bOwn = await B.evaluate(() => localStorage.getItem('pocketcafe.v1'));
  await shareCloud(A, B);
  await openSync(B);
  await syTap(B, 1); await passGate(B);
  await B.waitForSelector('#syncKey:not(.hidden) #fkType:not(.hidden)');
  assert.equal(await B.evaluate(() => document.activeElement.id), 'fkInput');
  await B.fill('#fkInput', '4821 0937'); await B.click('#fkGo');
  assert.match(await B.textContent('#fkMsg'), /16 numbers/);
  await shot(B, 'type-key');
  // dashes instead of spaces, and spaces around it
  const messy = ' ' + key.replace(/ /g, '-') + ' ';
  await B.fill('#fkInput', messy); await B.press('#fkInput', 'Enter');
  await B.waitForFunction("SY.page==='list' && SY.list && SY.list.length===1", null, { polling: 50, timeout: 6000 });
  assert.equal(await B.evaluate(() => SY.meta.acct.key), key);
  await B.waitForTimeout(300); await shot(B, 'restore');
  await tap(B, 500, 360);
  await B.waitForFunction("PROF.list.length===2 && PROF.cur===1 && syncState()==='synced'", null, { polling: 50, timeout: 6000 });
  r = await B.evaluate(() => ({ coins: save.coins, taco: !!save.open.taco, left: S().leftHand, own: localStorage.getItem('pocketcafe.v1'), copies: readBackups().length }));
  assert.equal(r.coins, coinsA); assert.equal(r.taco, true); assert.equal(r.left, false);
  { const was = JSON.parse(bOwn), now = JSON.parse(r.own); // written again (tidied) by the chef switch, same progress
    assert.deepEqual([now.coins, now.levels, now.open, now.stickers], [was.coins, was.levels, was.open, was.stickers], "the device's own chef is not overwritten"); }
  // sound and controls stay per device: B's settings came from B, not from the backup
  assert.equal(await B.evaluate(() => S().music), 0.6);
  // "We already have a family key" from Back up: a key with no backups is refused, so a typo can't start a new one
  { const C = await device(); await shareCloud(A, C); await openSync(C);
    await syTap(C, 0); await passGate(C); await C.waitForSelector('#fkHave'); await C.click('#fkHave');
    await C.waitForSelector('#fkType:not(.hidden)');
    await C.fill('#fkInput', await C.evaluate(() => makeFamilyKey())); await C.click('#fkGo'); // a real key, but not this family's
    await C.waitForFunction("/No cafés are backed up with this key/.test(fkMsg.textContent)", null, { polling: 50, timeout: 6000 });
    assert.equal(await C.evaluate(() => SY.meta.acct), null);
    await C.fill('#fkInput', key); await C.click('#fkGo');
    await C.waitForFunction("syncState()==='synced' && SY.meta.acct", null, { polling: 50, timeout: 6000 });
    assert.equal(await C.evaluate(() => SY.cloud.list(SY.meta.acct).then(l => l.length)), 2, "this café joins the family's key");
    await C.context().close(); }

  /* 4. Offline: progress keeps saving here, shows Sync pending, and syncs when the cloud is back. */
  await B.evaluate(() => { SY.cloud.online = false; save.coins += 50; persist(); });
  await B.waitForTimeout(1900); await settle(B);
  r = await B.evaluate(() => ({ label: syncStatus(), err: chefLink().err, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).coins }));
  assert.equal(r.label, 'Saved on this device · Sync pending'); assert.equal(r.err, 'offline'); assert.equal(r.stored, coinsA + 50);
  await B.evaluate(() => go('sync')); await B.waitForTimeout(900); await shot(B, 'sync-pending');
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
  await openSync(B);
  await syTap(B, 0); await passGate(B);
  await B.waitForFunction("SY.page==='conflict'", null, { polling: 50, timeout: 4000 });
  r = await B.evaluate(() => [SY.cf.local.sum.coins, SY.cf.cloud.sum.coins, typeof SY.cf.local.at, SY.cf.cloud.sum.cafe]);
  assert.deepEqual(r, [7, 1000, 'number', 'taco']);
  await B.waitForTimeout(300); await shot(B, 'conflict');
  await tap(B, 710, 512);
  await B.waitForFunction("SY.page==='main' && syncState()==='synced'", null, { polling: 50, timeout: 4000 });
  r = await B.evaluate(() => [save.coins, chefCopies().map(b => JSON.parse(b.raw).coins)]);
  assert.equal(r[0], 1000); assert.equal(r[1][0], 7, "B's own café is the newest recovery copy");
  // ... and it can be brought back from Recovery copies (twice-tap), which goes up as the newest backup
  await syTap(B, 2); await B.waitForTimeout(150); assert.equal(await B.evaluate(() => SY.page), 'copies');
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
  assert.equal(await A.evaluate(() => SY.cloud.pull(SY.meta.acct, chefLink().slot).then(c => c.data.coins)), 555);

  /* 7. Forget this key: a warning about unsynced progress, saves kept, and another key sees nothing of the first. */
  await A.evaluate(() => { SY.cloud.online = false; save.coins = 600; persist(); }); await A.waitForTimeout(1900); await settle(A);
  await openSync(A);
  r = await A.evaluate(() => syncMainButtons().map(b => b[0]));
  assert.deepEqual(r, ['Sync now', 'Continue my café', 'Recovery copies', 'Family key']);
  await syTap(A, 3); await passGate(A);
  assert.equal(await A.evaluate(() => SY.page), 'key'); await A.waitForTimeout(300); await shot(A, 'family-key');
  await tap(A, 500, 262); await A.waitForSelector('#syncKey:not(.hidden)');
  assert.equal((await A.textContent('#fkWords')).trim(), key, 'the key can be looked up again here'); assert.equal(await A.isVisible('#fkHave'), false);
  await A.click('#fkDone'); assert.equal(await A.isVisible('#syncKey'), false);
  await tap(A, 500, 362);
  r = await A.evaluate(() => SY.ask && [SY.ask.title, SY.ask.text, SY.ask.yes]);
  assert.equal(r[0], 'Forget this key here?'); assert.match(r[1], /hasn't reached the backup yet/); assert.equal(r[2], 'Forget anyway');
  await tap(A, 620, 430);
  r = await A.evaluate(() => [SY.meta.acct, syncStatus(), save.coins, SY.list, SY.page, localStorage.getItem('pocketcafe.sync')]);
  assert.deepEqual(r.slice(0, 5), [null, 'Saved on this device', 600, null, 'main'], 'key forgotten, café kept');
  assert.equal(r[5].includes(key) || r[5].includes('"ek"'), false, 'no key left on the device');
  await A.evaluate(() => { SY.cloud.online = true; });
  const other = 'zebra zipper jade gold green 777';
  await useKey(A, other);
  r = await A.evaluate(async () => [await syncLoadList(), syncStatus(), chefLink(), await syncBackUp()]);
  assert.deepEqual(r.slice(0, 3), [[], 'Saved on this device', null], "another key shows none of the first one's cafés");
  assert.equal(r[3], 'synced');
  assert.equal(await A.evaluate(() => syncLoadList().then(l => l.length)), 1);
  // the first key again: its cafés are untouched by the other key's backup
  await A.evaluate(() => syncForget()); await useKey(A, key);
  r = await A.evaluate(async () => (await syncLoadList()).map(c => c.sum.coins));
  assert.deepEqual(r, [555]);

  /* 8. Delete this backup: gone from the cloud, kept on the devices; B finds its link gone and stays a guest café. */
  await shareCloud(A, B); const firstId = await A.evaluate(() => SY.meta.acct.id);
  await openSync(A); await syTap(A, 3); await passGate(A); await tap(A, 500, 462);
  r = await A.evaluate(() => SY.ask && [SY.ask.title, SY.ask.yes]); assert.deepEqual(r, ['Delete this backup?', 'Delete it']);
  await A.waitForTimeout(300); await shot(A, 'delete');
  await tap(A, 620, 430);
  await A.waitForFunction("SY.meta.acct===null && SY.page==='main'", null, { polling: 50, timeout: 4000 });
  r = await A.evaluate(id => [syncStatus(), save.coins, Object.values(SY.meta.chefs).some(m => m.link && m.link.acct === id), JSON.parse(SY.cloud.export())], firstId);
  assert.equal(r[0], 'Saved on this device'); assert.equal(r[1], 600); assert.equal(r[2], false);
  assert.equal(Object.keys(r[3]).some(k => Object.keys(r[3][k]).length), true, "the other key's backup is untouched");
  await shareCloud(A, B);
  r = await B.evaluate(async () => [await syncCheck(), syncStatus(), chefLink(), save.coins, SY.note]);
  assert.deepEqual(r, ['gone', 'Saved on this device', null, 7, "This café's backup was deleted. It's saved on this device."], 'deleted means deleted: B does not make it again');
  assert.equal(await B.evaluate(() => syncPush()), 'guest');

  /* 9. Kids mode: the grown-up gate still guards every action */
  await A.evaluate(() => { PROF.list[PROF.cur].kids = true; go('title'); }); await A.waitForTimeout(900);
  await A.evaluate(() => go('sync')); await A.waitForTimeout(900);
  await syTap(A, 0); assert.equal(await A.evaluate(() => !gateEl.classList.contains('hidden')), true);
  await A.context().close(); await B.context().close();

  /* 10. A local relay: the real endpoint. */
  const port = 19800 + Math.floor(Math.random() * 150), ws = 'ws://127.0.0.1:' + port;
  const relay = spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', BACKUP_DB: ':memory:', BACKUP_RATE: '1000', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: ['ignore', 'ignore', 'inherit'] });
  // an old relay: no /backup yet (what the game meets until the new relay is deployed)
  const old = createServer((q, s) => { s.writeHead(404); s.end(); }); await new Promise(r => old.listen(0, '127.0.0.1', r));
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${port}/healthz`); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }
    const sent = [];
    const R1 = await device({ seed: { ...OLD, up2: 1, up3: 1, up4: 1, up5: 1, menu2: 1 }, test: false, server: 'ws://127.0.0.1:' + old.address().port });
    R1.on('request', q => { if (q.url().includes('/backup')) sent.push(q.postDataJSON()); });
    await openSync(R1); await syTap(R1, 0); await passGate(R1); await R1.waitForSelector('#fkShow:not(.hidden)');
    const realKey = (await R1.textContent('#fkWords')).trim();
    await R1.click('#fkDone');
    await R1.waitForFunction("SY.note && /Can't reach the cloud/.test(SY.note)", null, { polling: 50, timeout: 8000 });
    r = await R1.evaluate(() => [SY.note, syncStatus(), chefLink().err, !!SY.meta.acct]);
    assert.deepEqual(r, ["Can't reach the cloud. Saved here, and it will keep trying.", 'Saved on this device · Sync pending', 'offline', true], 'an old relay fails gently');
    await R1.waitForTimeout(300); await shot(R1, 'cant-reach');
    // the relay is updated: the next try lands
    await R1.evaluate(ws => { localStorage.setItem('pocketcafe.devserver', ws); window.dispatchEvent(new Event('online')); }, ws);
    await R1.waitForFunction("syncStatus()==='Synced'", null, { polling: 50, timeout: 8000 });
    // what reached the server: only a lookup id, a random slot, a version and encrypted text
    const lid = await R1.evaluate(() => SY.meta.acct.lid), ek = await R1.evaluate(() => SY.meta.acct.ek);
    assert.ok(sent.length >= 2);
    for (const m of sent) {
      assert.deepEqual(Object.keys(m).filter(k => !['op', 'id', 'slot', 'base', 'head', 'body'].includes(k)), []);
      assert.equal(m.id, lid); const t = JSON.stringify(m);
      for (const plain of ['coins', 'taco', 'kind', realKey, realKey.replace(/ /g, ''), ek]) assert.equal(t.includes(plain), false, 'sent in the clear: ' + plain);
    }
    // a second device continues through the relay
    const R2 = await device({ test: false, server: ws });
    await openSync(R2); await syTap(R2, 1); await passGate(R2); await R2.waitForSelector('#fkType:not(.hidden)');
    await R2.fill('#fkInput', realKey.toUpperCase()); await R2.click('#fkGo');
    await R2.waitForFunction("SY.page==='list' && SY.list && SY.list.length===1", null, { polling: 50, timeout: 8000 });
    await tap(R2, 500, 360);
    await R2.waitForFunction("PROF.list.length===2 && syncState()==='synced'", null, { polling: 50, timeout: 8000 });
    const c1 = await R1.evaluate(() => save.coins); assert.equal(await R2.evaluate(() => save.coins), c1);
    // R2 plays; R1 brings it in. Then both change: the relay refuses the older one and R1 picks.
    await R2.evaluate(() => { save.coins += 9; persist(); }); await R2.waitForFunction("syncStatus()==='Synced' && !SY.busy", null, { polling: 50, timeout: 8000 });
    await R1.evaluate(() => go('title')); await R1.waitForTimeout(900);
    assert.deepEqual(await R1.evaluate(async () => [await syncCheck(), save.coins]), ['pulled', c1 + 9]);
    await R2.evaluate(() => { save.coins = 1; persist(); }); await R2.waitForFunction("syncStatus()==='Synced' && !SY.busy", null, { polling: 50, timeout: 8000 });
    await R1.evaluate(() => { localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:1'); save.coins = 2; persist(); }); await R1.waitForTimeout(1900); await settle(R1);
    assert.equal(await R1.evaluate(() => syncStatus()), 'Saved on this device · Sync pending', 'no internet');
    await R1.evaluate(ws => localStorage.setItem('pocketcafe.devserver', ws), ws);
    assert.equal(await R1.evaluate(() => syncPush()), 'conflict');
    assert.deepEqual(await R1.evaluate(async () => { await syncOpenConflict(); return [await syncResolve('device'), save.coins, syncStatus()]; }), ['synced', 2, 'Synced']);
    // delete through the relay
    assert.equal(await R1.evaluate(() => syncDelete()), 'deleted');
    const left = await (await fetch(`http://127.0.0.1:${port}/backup`, { method: 'POST', headers: { Origin: 'null' }, body: JSON.stringify({ op: 'list', id: lid }) })).json();
    assert.deepEqual(left, { slots: [] }, 'nothing left on the relay');
    assert.equal(await R2.evaluate(() => syncCheck()), 'gone');
    await R1.context().close(); await R2.context().close();
  } finally { relay.kill(); old.close(); }

  /* Screenshots for review: iPhone 932x430 at 3x, iPad 1180x820 */
  if (shots) for (const [name, size, scale] of [['iphone', { width: 932, height: 430 }, 3], ['ipad', { width: 1180, height: 820 }, 2]]) {
    const D = await device({ seed: { ...OLD, up2: 1, up3: 1, up4: 1, up5: 1, menu2: 1 }, size, scale });
    await openSync(D); await shot(D, name + '-1-guest');
    await syTap(D, 0); await passGate(D); await D.waitForSelector('#fkShow:not(.hidden)'); await D.waitForTimeout(200); await shot(D, name + '-2-new-key');
    await D.click('#fkDone'); await D.waitForFunction("syncState()==='synced'", null, { polling: 50, timeout: 6000 }); await D.waitForTimeout(500); await shot(D, name + '-3-synced');
    await syTap(D, 3); await D.waitForTimeout(300); await shot(D, name + '-4-family-key');
    await tap(D, 500, 462); await D.waitForTimeout(300); await shot(D, name + '-5-delete');
    await tap(D, 380, 430); await D.evaluate(() => { SY.page = 'main'; syncForget(); SY.adult = false; }); await D.waitForTimeout(300);
    await syTap(D, 1); await passGate(D); await D.waitForSelector('#fkType:not(.hidden)'); await D.fill('#fkInput', '4821 0937'); await D.click('#fkGo'); await D.waitForTimeout(200); await shot(D, name + '-6-type-key');
    await D.context().close();
  }

  assert.deepEqual(errors, []);
  console.log('Save & Sync passed: family key made, written down and typed on a second device, only encrypted data reaches the relay, offline and an old relay fail gently, conflicts settle either way, forget and delete work, keys stay apart');
} finally { await browser.close(); }
