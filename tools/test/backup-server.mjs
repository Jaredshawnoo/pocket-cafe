// node tools/test/backup-server.mjs
// The family-key backup endpoint on the relay (server/backup.js), with no browser:
// versions (an older device can't write over a newer backup), slots per key, size caps, keys kept apart,
// delete, the 12-month clean-up, and over HTTP the origin check, size cap, rate limit and CORS preflight.
// Runs its own relay on a local port with in-memory databases; never touches the live server.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
process.env.BACKUP_DB = ':memory:';
const require = createRequire(import.meta.url);
const B = require(resolve('server/backup.js'));
const id = c => c.repeat(64), slot = 'abc12345';
const h = 'aGVhZA==', b = 'Ym9keQ==';

// versions
let r = B.handle({ op: 'head', id: id('a'), slot });
assert.deepEqual(r, [200, { ver: 0 }], 'no backup yet');
assert.deepEqual(B.handle({ op: 'pull', id: id('a'), slot }), [404, { error: 'gone' }]);
assert.deepEqual(B.handle({ op: 'push', id: id('a'), slot, base: 0, head: h, body: b }), [200, { ver: 1 }]);
assert.deepEqual(B.handle({ op: 'push', id: id('a'), slot, base: 0, head: h, body: b }), [409, { error: 'conflict', ver: 1 }], 'an older device is refused');
assert.deepEqual(B.handle({ op: 'push', id: id('a'), slot, base: 1, head: h, body: 'bmV3' }), [200, { ver: 2 }]);
assert.deepEqual(B.handle({ op: 'push', id: id('a'), slot, base: 5, head: h, body: b }), [409, { error: 'conflict', ver: 2 }]);
assert.deepEqual(B.handle({ op: 'pull', id: id('a'), slot }), [200, { ver: 2, head: h, body: 'bmV3' }]);
assert.deepEqual(B.handle({ op: 'list', id: id('a') }), [200, { slots: [{ slot, ver: 2, head: h }] }]);
// keys stay apart
assert.deepEqual(B.handle({ op: 'list', id: id('b') }), [200, { slots: [] }]);
assert.deepEqual(B.handle({ op: 'head', id: id('b'), slot }), [200, { ver: 0 }]);
// bad requests
for (const m of [null, {}, { op: 'list', id: 'A'.repeat(64) }, { op: 'list', id: id('a').slice(1) }, { op: 'head', id: id('a'), slot: 'x' },
  { op: 'push', id: id('a'), slot: 'Bad Slot!', base: 0, head: h, body: b }, { op: 'push', id: id('a'), slot, base: -1, head: h, body: b },
  { op: 'push', id: id('a'), slot, base: 2, head: 'no spaces allowed', body: b }, { op: 'push', id: id('a'), slot, base: 2, head: h, body: '' },
  { op: 'push', id: id('a'), slot, base: 2, head: h, body: 'Q'.repeat(B.MAX_BODY + 1) }, { op: 'push', id: id('a'), slot, base: 2, head: 'Q'.repeat(B.MAX_HEAD + 1), body: b },
  { op: 'nope', id: id('a') }]) assert.equal(B.handle(m)[0], 400, JSON.stringify(m).slice(0, 80));
assert.deepEqual(B.handle({ op: 'pull', id: id('a'), slot }), [200, { ver: 2, head: h, body: 'bmV3' }], 'bad requests changed nothing');
// slots per key
for (let i = 1; i < B.MAX_SLOTS; i++) assert.equal(B.handle({ op: 'push', id: id('a'), slot: 'slot000' + i, base: 0, head: h, body: b })[0], 200);
assert.deepEqual(B.handle({ op: 'push', id: id('a'), slot: 'slot0009', base: 0, head: h, body: b }), [400, { error: 'full' }]);
// delete removes every café on that key and nothing else
B.handle({ op: 'push', id: id('b'), slot, base: 0, head: h, body: b });
assert.deepEqual(B.handle({ op: 'wipe', id: id('a') }), [200, { removed: B.MAX_SLOTS }]);
assert.deepEqual(B.handle({ op: 'list', id: id('a') }), [200, { slots: [] }]);
assert.equal(B.handle({ op: 'list', id: id('b') })[1].slots.length, 1);
// the server keeps only a hash of the lookup id
assert.notEqual(B.lookupOf(id('b')), id('b')); assert.match(B.lookupOf(id('b')), /^[0-9a-f]{64}$/);
// 12 months unused: gone. Used within the year: kept.
const now = Date.now(), DAY = 864e5;
B.handle({ op: 'push', id: id('c'), slot, base: 0, head: h, body: b }, now - 400 * DAY);
B.handle({ op: 'push', id: id('d'), slot, base: 0, head: h, body: b }, now - 400 * DAY);
B.handle({ op: 'list', id: id('d') }, now - 30 * DAY); // opened a month ago
assert.equal(B.sweep(now), 1);
assert.equal(B.handle({ op: 'list', id: id('c') })[1].slots.length, 0);
assert.equal(B.handle({ op: 'list', id: id('d') })[1].slots.length, 1);

// over HTTP, against a local relay
const port = 19000 + Math.floor(Math.random() * 500), base = `http://127.0.0.1:${port}/backup`;
const relay = spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', BACKUP_DB: ':memory:', BACKUP_RATE: '12', PORT: port, ALLOWED_ORIGINS: 'https://game.test,null' }, stdio: ['ignore', 'ignore', 'inherit'] });
try {
  for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${port}/healthz`); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }
  const post = (body, origin = 'https://game.test', extra = {}) => fetch(base, { method: 'POST', headers: { 'Content-Type': 'text/plain', ...(origin ? { Origin: origin } : {}), ...extra }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  let res = await post({ op: 'list', id: id('e') });
  assert.equal(res.status, 200); assert.equal(res.headers.get('access-control-allow-origin'), 'https://game.test'); assert.deepEqual(await res.json(), { slots: [] });
  res = await post({ op: 'list', id: id('e') }, 'https://elsewhere.example'); assert.equal(res.status, 403, 'other sites are refused');
  assert.equal(res.headers.get('access-control-allow-origin'), null);
  res = await post({ op: 'list', id: id('e') }, null); assert.equal(res.status, 403, 'no origin is refused');
  res = await fetch(base, { method: 'OPTIONS', headers: { Origin: 'https://game.test', 'Access-Control-Request-Method': 'POST' } });
  assert.equal(res.status, 204); assert.equal(res.headers.get('access-control-allow-methods'), 'POST');
  res = await fetch(base, { headers: { Origin: 'https://game.test' } }); assert.equal(res.status, 405);
  res = await post('Q'.repeat(B.MAX_BODY + 8000)); assert.equal(res.status, 413, 'too big');
  res = await post('{not json'); assert.equal(res.status, 400);
  res = await post({ op: 'push', id: id('e'), slot, base: 0, head: h, body: b }); assert.deepEqual([res.status, await res.json()], [200, { ver: 1 }]);
  res = await post({ op: 'push', id: id('e'), slot, base: 0, head: h, body: b }); assert.deepEqual([res.status, await res.json()], [409, { error: 'conflict', ver: 1 }]);
  // 12 requests a minute here (40 live), then a gentle "slow down"
  let codes = [];
  for (let i = 0; i < 10; i++) codes.push((await post({ op: 'head', id: id('e'), slot })).status);
  assert.deepEqual(codes.slice(0, 3), [200, 200, 200]); assert.equal(codes.at(-1), 429, 'rate limited: ' + codes);
  // the relay still works
  assert.equal(await (await fetch(`http://127.0.0.1:${port}/healthz`)).text(), 'ok');
  console.log('Backup server passed: versions, slots, caps, keys apart, delete, 12-month clean-up, origin check, size cap, rate limit');
} finally { relay.kill(); }
