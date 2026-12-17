// node tools/test/ranked-room.mjs
// A ranked (tie challenge) Online Clash on a local relay, with no browser: two tied chefs link through the queue,
// and the host's kitchen reaches the guest with every decor set kept (Chef Levels' sets 33-35 included; ids past
// 35 are capped). Needs the relay's dependencies (cd server && npm ci). Never touches the live relay.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(resolve('server/package.json'));
const WebSocket = require('ws');
const port = 19800 + Math.floor(Math.random() * 150);
const relay = spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', BACKUP_DB: ':memory:', ACCOUNT_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: ['ignore', 'ignore', 'inherit'] });
const open = () => new Promise((ok, no) => { const ws = new WebSocket(`ws://127.0.0.1:${port}`, { origin: 'null' }); ws.msgs = []; ws.on('message', m => ws.msgs.push(JSON.parse(m))); ws.on('open', () => ok(ws)); ws.on('error', no); });
const waitFor = (ws, t) => new Promise((ok, no) => { const end = Date.now() + 5000; const tick = () => { const m = ws.msgs.find(x => x.t === t); if (m) ok(m); else if (Date.now() > end) no(Error('no ' + t)); else setTimeout(tick, 20); }; tick(); });
const profile = k => ({ key: k.repeat(64), alias: 0, stars: 9, challenge: 0 });
try {
  for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${port}/healthz`); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }
  const [a, b] = [await open(), await open()];
  // the same score on the stars board: a tie, so both may search
  for (const [ws, k] of [[a, 'a'], [b, 'b']]) { ws.send(JSON.stringify({ t: 'board', op: 'sync', tab: 0, page: 0, ...profile(k) })); await waitFor(ws, 'board'); }
  a.send(JSON.stringify({ t: 'match', tab: 0, profile: profile('a') })); await waitFor(a, 'searching');
  b.send(JSON.stringify({ t: 'match', tab: 0, profile: profile('b') }));
  await waitFor(a, 'joined'); await waitFor(b, 'joined');
  const room = [1, 2, 3, 40, 2, 33, 34, 35, 36, 0, 12, 24, 25, 32, 99, 7];
  a.send(JSON.stringify({ t: 'msg', d: { k: 'start', shop: 'bakery', room } }));
  const got = (await waitFor(b, 'msg')).d;
  assert.deepEqual(got.room, [1, 2, 3, 40, 2, 33, 34, 35, 35, 0, 12, 24, 25, 32, 35, 7], 'decor sets up to 35 arrive as sent; higher ids are capped at 35');
  a.close(); b.close();
  console.log('Ranked room passed: a tied pair links, and the host kitchen keeps decor sets 25-35');
} finally { relay.kill(); }
