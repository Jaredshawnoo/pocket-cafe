// node tools/test/account-server.mjs
// Grown-up accounts and usernames on the relay (server/account.js, board.js, names.js), with no browser:
// sign up, sign in, sign out; the same answer for a wrong password and an unknown email; the lock after 5 wrong
// passwords (and that it doubles); change password signs other devices out; recovery with the family key;
// email reset (with a test mailbox) clears the box and rebox refills it; delete removes sessions and backups;
// the 12-month clean-up; what is stored (no email address); and over HTTP the origin check, size cap and rate
// limits. Then usernames on the board: approved names only, the filter, unique case aside, rows carry the name.
// Runs on in-memory databases and a local port; never touches the live relay or board.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { resolve, join } from 'node:path';
import { mkdtempSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
const mailDir = mkdtempSync(join(tmpdir(), 'pc-mail-'));
const dbFile = join(mailDir, 'accounts.sqlite');
process.env.BACKUP_DB = ':memory:'; process.env.BOARD_DB = ':memory:'; process.env.ACCOUNT_DB = dbFile;
const require = createRequire(import.meta.url);
const B = require(resolve('server/backup.js')), A = require(resolve('server/account.js')), BD = require(resolve('server/board.js'));
const hex = c => c.repeat(64), box = 'Ym94Ym94Ym94Ym94Ym94Ym94Ym94Ym94', box2 = 'bmV3Ym94bmV3Ym94bmV3Ym94bmV3Ym94';
const now0 = Date.UTC(2026, 11, 17, 12);
try {
  // ---- sign up, sign in, sign out
  assert.deepEqual(await A.handle({ op: 'caps' }), [200, { mail: false }], 'no mail key: reset by email is off');
  for (const email of ['', 'no-at-sign', 'a@b', 'two@@x.com', 'sp ace@x.com', 'x'.repeat(250) + '@x.com', 7])
    assert.deepEqual(await A.handle({ op: 'signup', email, auth: hex('a'), rec: hex('1'), box }), [400, { error: 'email' }], 'email check: ' + email);
  assert.equal((await A.handle({ op: 'signup', email: 'p@x.com', auth: 'short', rec: hex('1'), box }))[0], 400);
  let [st, r] = await A.handle({ op: 'signup', email: '  Parent@Example.COM ', auth: hex('a'), rec: hex('1'), box }, now0);
  assert.equal(st, 200); assert.match(r.token, /^[A-Za-z0-9_-]{43}$/);
  const t1 = r.token;
  assert.deepEqual(await A.handle({ op: 'signup', email: 'parent@example.com', auth: hex('b'), rec: hex('2'), box }), [409, { error: 'taken' }], 'one account per email, case aside');
  assert.deepEqual(await A.handle({ op: 'me', token: t1 }), [200, { box, mail: false }]);
  [st, r] = await A.handle({ op: 'signin', email: 'PARENT@example.com', auth: hex('a') }, now0);
  assert.equal(st, 200); assert.equal(r.box, box, 'sign-in returns the box'); const t2 = r.token; assert.notEqual(t1, t2);
  assert.deepEqual(await A.handle({ op: 'signout', token: t2 }), [200, { ok: true }]);
  assert.deepEqual(await A.handle({ op: 'me', token: t2 }), [401, { error: 'signedout' }], 'signed out');
  assert.deepEqual(await A.handle({ op: 'me', token: 'x'.repeat(43) }), [401, { error: 'signedout' }]);

  // ---- what is stored: no address, hashes only
  { const db = new DatabaseSync(dbFile), raw = JSON.stringify(db.prepare('SELECT * FROM accounts').all()) + JSON.stringify(db.prepare('SELECT * FROM sessions').all());
    assert.ok(!/example|parent|@/i.test(raw), 'no email address stored'); assert.ok(!raw.includes(hex('a')) && !raw.includes(hex('1')) && !raw.includes(t1), 'no auth key, recovery proof or token stored');
    assert.deepEqual(Object.keys(db.prepare('SELECT * FROM accounts').get()).sort(), ['auth', 'box', 'email', 'fails', 'id', 'lockN', 'locked', 'made', 'rec', 'rsalt', 'salt', 'used'], 'only these fields');
    db.close(); }

  // ---- wrong password, unknown email, lockout
  assert.deepEqual(await A.handle({ op: 'signin', email: 'nobody@example.com', auth: hex('a') }), [401, { error: 'nomatch' }], 'unknown email: the same answer');
  for (let i = 1; i < A.MAX_FAILS; i++) assert.deepEqual(await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('f') }, now0), [401, { error: 'nomatch' }], 'wrong ' + i);
  assert.deepEqual(await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('f') }, now0), [429, { error: 'locked', mins: 15 }], '5th wrong password locks for 15 minutes');
  assert.deepEqual(await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, now0 + 60e3), [429, { error: 'locked', mins: 14 }], 'even the right password waits');
  [st, r] = await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, now0 + 16 * 60e3);
  assert.equal(st, 200, 'unlocked after 15 minutes');
  for (let i = 0; i < 5; i++) await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('f') }, now0 + 17 * 60e3);
  [st, r] = await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, now0 + 17 * 60e3);
  assert.deepEqual([st, r], [429, { error: 'locked', mins: 15 }], 'a right password resets the count');
  // that lock ends at minute 32; five more wrong after it, with no right password between, and the lock doubles
  for (let i = 0; i < 5; i++) await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('f') }, now0 + 40 * 60e3);
  assert.deepEqual(await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, now0 + 40 * 60e3), [429, { error: 'locked', mins: 30 }], 'the next lock doubles');
  const later = now0 + 2 * 3600e3;

  // ---- change password: old one needed, other devices signed out, box replaced
  [, r] = await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, later); const t3 = r.token;
  [, r] = await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, later); const t4 = r.token;
  assert.deepEqual(await A.handle({ op: 'password', token: t3, auth: hex('f'), newAuth: hex('c'), newBox: box2 }, later), [401, { error: 'nomatch' }]);
  assert.deepEqual(await A.handle({ op: 'password', token: t3, auth: hex('a'), newAuth: hex('c'), newBox: box2 }, later), [200, { ok: true }]);
  assert.deepEqual(await A.handle({ op: 'me', token: t4 }, later), [401, { error: 'signedout' }], 'other devices signed out');
  assert.deepEqual(await A.handle({ op: 'me', token: t3 }, later), [200, { box: box2, mail: false }], 'this device stays, new box');
  assert.equal((await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, later))[0], 401, 'old password gone');

  // ---- forgot the password: the recovery key (family key's lookup id) works without email
  assert.deepEqual(await A.handle({ op: 'recover', email: 'parent@example.com', rec: hex('9'), newAuth: hex('d'), newBox: box }, later), [401, { error: 'nomatch' }], 'a wrong recovery key');
  [st, r] = await A.handle({ op: 'recover', email: 'parent@example.com', rec: hex('1'), newAuth: hex('d'), newBox: box }, later);
  assert.equal(st, 200); const t5 = r.token;
  assert.deepEqual(await A.handle({ op: 'me', token: t3 }, later), [401, { error: 'signedout' }], 'recovery signs every device out');
  assert.equal((await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('d') }, later))[1].box, box, 'new password opens the same family key');
  assert.deepEqual(await A.handle({ op: 'resetStart', email: 'parent@example.com' }), [503, { error: 'nomail' }], 'no mail key: no reset email');

  // ---- delete: the password again, then the account, its sessions and its backups go
  B.handle({ op: 'push', id: hex('1'), slot: 'cafe0001', base: 0, head: 'aGVhZA==', body: 'Ym9keQ==' });
  B.handle({ op: 'push', id: hex('7'), slot: 'cafe0001', base: 0, head: 'aGVhZA==', body: 'Ym9keQ==' });
  assert.deepEqual(await A.handle({ op: 'delete', token: t5, auth: hex('a'), lid: hex('1') }, later), [401, { error: 'nomatch' }]);
  assert.deepEqual(await A.handle({ op: 'delete', token: t5, auth: hex('d'), lid: hex('7') }, later), [200, { removed: true, backups: 0 }], 'someone else\'s lookup id wipes nothing');
  assert.deepEqual(B.handle({ op: 'list', id: hex('7') })[1].slots.length, 1);
  await A.handle({ op: 'signup', email: 'parent@example.com', auth: hex('a'), rec: hex('1'), box }, later);
  [, r] = await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }, later);
  assert.deepEqual(await A.handle({ op: 'delete', token: r.token, auth: hex('a'), lid: hex('1') }, later), [200, { removed: true, backups: 1 }]);
  assert.deepEqual(B.handle({ op: 'list', id: hex('1') }), [200, { slots: [] }], 'its backups are gone');
  assert.deepEqual(await A.handle({ op: 'signin', email: 'parent@example.com', auth: hex('a') }), [401, { error: 'nomatch' }], 'the account is gone');
  assert.deepEqual(await A.handle({ op: 'me', token: r.token }), [401, { error: 'signedout' }]);

  // ---- 12 months unused
  await A.handle({ op: 'signup', email: 'old@example.com', auth: hex('a'), rec: hex('2'), box }, now0);
  await A.handle({ op: 'signup', email: 'busy@example.com', auth: hex('a'), rec: hex('3'), box }, now0);
  await A.handle({ op: 'signin', email: 'busy@example.com', auth: hex('a') }, now0 + 300 * 864e5);
  assert.equal(A.sweep(now0 + 367 * 864e5), 1, 'one unused account deleted');
  assert.equal((await A.handle({ op: 'signin', email: 'busy@example.com', auth: hex('a') }, now0 + 367 * 864e5))[0], 200, 'the one in use stays');
  assert.equal((await A.handle({ op: 'signin', email: 'old@example.com', auth: hex('a') }))[0], 401);

  // ---- bad requests
  for (const m of [null, {}, { op: 'nope', email: 'a@b.co' }, { op: 'signin', email: 'busy@example.com' }, { op: 'signin', email: 'busy@example.com', auth: 'ZZ'.repeat(32) },
    { op: 'signup', email: 'n@example.com', auth: hex('a'), rec: hex('2'), box: 'not base64!' }, { op: 'recover', email: 'busy@example.com', rec: hex('3') }])
    assert.ok([400, 401].includes((await A.handle(m))[0]), JSON.stringify(m));
  console.log('account ops passed');

  // ---- usernames on the board
  const N = require(resolve('server/names.js'));
  const prof = (k, extra = {}) => ({ key: k.repeat(64), alias: 0, stars: 3, challenge: 0, ...extra });
  let d = BD.request({ ...prof('a'), op: 'sync', tab: 0, page: 0 });
  assert.equal(d.mine.name, null, 'no name until a grown-up approves one');
  assert.deepEqual(BD.request({ ...prof('a'), op: 'name', name: 'Pancake42' }), { named: 'Pancake42' });
  assert.deepEqual(BD.request({ ...prof('b'), op: 'name', name: 'PANCAKE42' }), { named: false, why: 'taken' }, 'unique, case aside');
  assert.deepEqual(BD.request({ ...prof('b'), op: 'name', name: 'sh1tface' }), { named: false, why: 'blocked' }, 'the relay filters too');
  assert.deepEqual(BD.request({ ...prof('b'), op: 'name', name: 'Has Space' }), { named: false, why: 'blocked' });
  assert.deepEqual(BD.request({ ...prof('a'), op: 'name', name: 'pancake42' }), { named: 'pancake42' }, 'your own name in other capitals');
  d = BD.request({ ...prof('b'), op: 'sync', tab: 0, page: 0 });
  assert.deepEqual(d.rows.map(r => [r.name, r.score]), [['pancake42', 3], [null, 3]], 'rows carry the approved name, or none');
  assert.deepEqual(BD.request({ ...prof('a'), op: 'name', name: null }), { named: null }, 'a grown-up can take it off');
  assert.deepEqual(BD.request({ ...prof('b'), op: 'name', name: 'Pancake42' }), { named: 'Pancake42' }, 'free again');
  assert.deepEqual(BD.request({ op: 'remove', key: 'b'.repeat(64) }), { removed: true });
  assert.deepEqual(BD.request({ ...prof('c'), op: 'name', name: 'Pancake42' }), { named: 'Pancake42' }, 'removing a chef frees the name');
  assert.ok(N.check('Pancake42').ok && !N.check('f4ck').ok);
  console.log('board names passed');

  // ---- over HTTP: origin, size, rate limits, mail test box (signup confirm + reset)
  const port = 19000 + Math.floor(Math.random() * 900), base = `http://127.0.0.1:${port}/account`;
  const relay = spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', BACKUP_DB: ':memory:', ACCOUNT_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'null', ACCOUNT_RATE: '1000', ACCOUNT_HOURLY: '3', MAIL_TEST_DIR: mailDir }, stdio: ['ignore', 'ignore', 'inherit'] });
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${port}/healthz`); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }
    const post = (m, origin = 'null') => fetch(base, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'text/plain' }, body: typeof m === 'string' ? m : JSON.stringify(m) }).then(async x => [x.status, await x.json().catch(() => null)]);
    assert.deepEqual(await post({ op: 'caps' }, 'https://evil.example'), [403, { error: 'origin' }], 'other sites refused');
    assert.deepEqual(await post({ op: 'caps' }), [200, { mail: true }], 'the test mailbox turns mail on');
    assert.deepEqual(await post('x'.repeat(5000)), [413, { error: 'big' }]);
    // with mail on, sign-up proves the address first
    assert.deepEqual(await post({ op: 'signup', email: 'mum@example.com', auth: hex('a'), rec: hex('1'), box }), [200, { confirm: true }]);
    const mail = () => readdirSync(mailDir).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(mailDir, f), 'utf8'))).find(m => m.to === 'mum@example.com');
    assert.equal(mail().why, 'confirm');
    assert.deepEqual(await post({ op: 'signup', email: 'mum@example.com', auth: hex('a'), rec: hex('1'), box, code: '000000' === mail().code ? '111111' : '000000' }), [401, { error: 'code' }]);
    let [s, o] = await post({ op: 'signup', email: 'mum@example.com', auth: hex('a'), rec: hex('1'), box, code: mail().code });
    assert.equal(s, 200, 'right code makes the account');
    // reset by email: the box is cleared, the family key refills it
    assert.deepEqual(await post({ op: 'resetStart', email: 'nobody@example.com' }), [200, { ok: true }], 'the same answer for no account');
    assert.deepEqual(await post({ op: 'resetStart', email: 'mum@example.com' }), [200, { ok: true }]);
    assert.equal(mail().why, 'reset');
    [s, o] = await post({ op: 'resetFinish', email: 'mum@example.com', code: mail().code, newAuth: hex('e') });
    assert.equal(s, 200); assert.equal(o.box, null, 'the old box needs the old password, so it goes');
    assert.deepEqual(await post({ op: 'resetFinish', email: 'mum@example.com', code: mail().code, newAuth: hex('e') }), [401, { error: 'code' }], 'a code works once');
    assert.deepEqual(await post({ op: 'rebox', token: o.token, rec: hex('8'), box }), [401, { error: 'nomatch' }], 'only the family key can refill it');
    assert.deepEqual(await post({ op: 'rebox', token: o.token, rec: hex('1'), box }), [200, { ok: true }]);
    assert.equal((await post({ op: 'signin', email: 'mum@example.com', auth: hex('e') }))[1].box, box, 'back in the box');
    // 3 an hour here (5 on Fly): sign-ups per IP
    await post({ op: 'signup', email: 'x1@example.com', auth: hex('a'), rec: hex('1'), box });
    await post({ op: 'signup', email: 'x2@example.com', auth: hex('a'), rec: hex('1'), box });
    assert.deepEqual(await post({ op: 'signup', email: 'x3@example.com', auth: hex('a'), rec: hex('1'), box }), [429, { error: 'slow' }], 'sign-ups are limited per IP');
    const pre = await fetch(base, { method: 'OPTIONS', headers: { Origin: 'null', 'Access-Control-Request-Method': 'POST' } });
    assert.equal(pre.status, 204);
  } finally { relay.kill(); }
  console.log('Account server passed: sign up/in/out, same answer for unknown email, lock after 5 (doubling), password change signs others out, recovery key, reset email (test box) and rebox, delete removes backups, 12-month sweep, no address stored, approved names only, filter and uniqueness on the relay, origin/size/rate limits');
} finally { rmSync(mailDir, { recursive: true, force: true }); }
