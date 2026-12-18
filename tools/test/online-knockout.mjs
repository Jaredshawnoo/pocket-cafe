// Online Knockout (v0.90): a Knockout party for 2 to 10 chefs over our relay. Runs against a local relay only
// (never the live one). From the repo root, with Playwright and the relay's dependencies installed:
//   node tools/test/online-knockout.mjs index.html [outdir]
// Checks: a host makes a party code and friends join with Join a friend; the host's shop shows for everyone; every
// chef cooks their own round and the lowest score is out; a knocked-out chef watches; the last chef wins and gets
// the coins; Play again keeps the party; a chef who leaves mid-round is out; the host leaving ends it gently.
// The relay: only fixed fields pass (no names or text), older games can't join a party, 10 chefs at most,
// no joining once cooking has started.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const out = process.argv[3] ? resolve(process.argv[3]) : null;
if (out) mkdirSync(out, { recursive: true });
const port = +(process.env.TEST_PORT || 19781);
const { WebSocket } = createRequire(resolve('server/package.json'))('ws'); // the relay's own library, so we can send an allowed origin
const relay = spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', BACKUP_DB: ':memory:', PORT: String(port), ALLOWED_ORIGINS: 'null' }, stdio: 'inherit' });
await new Promise(r => setTimeout(r, 900));
const browser = await chromium.launch();
const errors = [];
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); };

async function chef(kind, col, w = 852, h = 393) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  p.on('pageerror', e => errors.push(kind + ': ' + e.message));
  p.setDefaultTimeout(15000);
  await p.addInitScript(() => { window.relayV90Test = true; }); // the new relay's features (t_board.js RELAY_V90)
  await p.goto(url);
  await p.evaluate(([port, kind, col]) => {
    localStorage.clear();
    localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port);
    localStorage.setItem('pocketcafe.profiles', JSON.stringify({ cur: 0, list: [{ id: 0, kind, col, kids: false }] }));
  }, [port, kind, col]);
  await p.reload();
  await p.waitForFunction(() => typeof partyHost === 'function');
  await p.evaluate("wnShow=false; S().online=true; save.mode='normal'; go('online')");
  await p.waitForFunction('!trans');
  return p;
}
async function tap(p, x, y) { const pt = await p.evaluate(([x, y]) => toScreen(x, y), [x, y]); await p.touchscreen.tap(pt.x, pt.y); }
const shot = async (p, name) => { if (out) { await p.waitForTimeout(350); await p.screenshot({ path: join(out, name + '.png') }); } };
// a raw connection to the relay, as another device would make
function raw() {
  return new Promise((res, rej) => {
    const ws = new WebSocket('ws://127.0.0.1:' + port, { origin: 'null' }), got = [];
    ws.on('message', m => got.push(JSON.parse(m))); ws.on('error', rej);
    ws.on('open', () => res({ ws, got, send: o => ws.send(JSON.stringify(o)), wait: async (t, ms = 3000) => { const end = Date.now() + ms; for (;;) { const m = got.find(x => x.t === t); if (m) { got.splice(got.indexOf(m), 1); return m; } if (Date.now() > end) return null; await new Promise(r => setTimeout(r, 30)); } } }));
  });
}
// make every chef still cooking finish the round now, with these points
async function finishRound(pages, points) {
  await Promise.all(pages.map(p => p.waitForFunction("KO.state==='play' || KO.state==='watch'")));
  await Promise.all(pages.map((p, i) => p.evaluate(s => { if (KO.state === 'play') { KO.me.score = s; KO.t = KO.time - 0.05; } }, points[i])));
}
const st = p => p.evaluate(() => ({ state: KO.state, on: KO.on, online: KO.online, round: KO.round, alive: koAlive().map(q => q.id), out: KO.out?.id ?? null, champ: KO.champ?.id ?? null, me: KO.me?.id, meOut: KO.me?.out, place: KO.me?.place, coins: KO.coins, players: KO.players?.length }));

try {
  const [H, A, B] = await Promise.all([chef('bunny', '#fff3f6'), chef('fox', '#f08a4b'), chef('panda', '#ffffff')]);
  await shot(H, 'online-menu-852');

  // 1. The host makes a party; two friends join with the code
  await tap(H, 500, 508);
  await H.waitForFunction("ONLINE.st==='party' && ONLINE.party.code.length===4");
  const code = await H.evaluate('ONLINE.party.code');
  for (const p of [A, B]) { await p.evaluate(c => { ONLINE.st = 'join'; ONLINE.entry = c; onlineJoin(); }, code); await p.waitForFunction("ONLINE.st==='party'"); }
  await H.waitForFunction('ONLINE.party.players.length===3');
  const seats = await Promise.all([H, A, B].map(p => p.evaluate('ONLINE.party.you')));
  check('1 the host makes a code and two friends join it', seats.join() === '0,1,2', seats.join());
  const looks = await H.evaluate('JSON.stringify(ONLINE.party.players)');
  check('1b the party knows only seats and chef animals', /"fox"/.test(looks) && /"panda"/.test(looks) && !/name|key|profile/i.test(looks), looks);

  // 2. The host picks Pizza; the friends see it
  await tap(H, 130 + 1 * 148, 458);
  await A.waitForFunction("ONLINE.party.shop==='pizza'");
  check('2 the host\'s shop shows in every kitchen\'s party', true);
  await shot(H, 'party-host-852'); await shot(A, 'party-guest-852');

  // 3. Start: everyone cooks round 1 in Pizza Place
  await tap(H, 500, 560);
  await Promise.all([H, A, B].map(p => p.waitForFunction("screenName==='play' && KO.online && KO.state==='count'")));
  const r1 = await Promise.all([H, A, B].map(p => p.evaluate('[KO.round, P.shop || "bakery", KO.players.length, KO.time]')));
  check('3 Start puts all three in round 1 of Pizza Place', r1.every(r => r[0] === 1 && r[1] === 'pizza' && r[2] === 3 && r[3] === 60), JSON.stringify(r1));
  await Promise.all([H, A, B].map(p => p.waitForFunction("KO.state==='play'")));
  await shot(A, 'round1-guest-852');
  // points travel between kitchens
  await A.evaluate('KO.me.score=40');
  await H.waitForFunction('koPlayer(1).score===40');
  check('3b a friend\'s points reach the host\'s bar', true);

  // 4. Lowest score is out: the panda (B) with 10
  await finishRound([H, A, B], [30, 40, 10]);
  await Promise.all([H, A, B].map(p => p.waitForFunction("KO.state==='roundEnd'")));
  const e1 = await Promise.all([H, A, B].map(st));
  check('4 the lowest score is out in every kitchen', e1.every(s => s.out === 2), JSON.stringify(e1.map(s => s.out)));
  check('4b the knocked-out chef gets coins for third', e1[2].meOut && e1[2].place === 3 && e1[2].coins === 5, JSON.stringify(e1[2]));
  await shot(B, 'round1-out-852'); await shot(H, 'round1-safe-852');

  // 5. The host moves everyone to the final; the panda watches
  await H.waitForFunction("KO.round===2 && KO.state!=='roundEnd'", null, { timeout: 12000 });
  await B.waitForFunction("KO.state==='watch' && KO.round===2");
  const r2 = await H.evaluate('[KO.time, koIsFinal(), koAlive().length]');
  check('5 the final starts by itself after the standings, 45 seconds, two chefs', r2[0] === 45 && r2[1] && r2[2] === 2, JSON.stringify(r2));
  await A.waitForFunction("KO.state==='play'"); await shot(B, 'final-watching-852');
  await finishRound([H, A, B], [20, 70, 0]);
  await Promise.all([H, A, B].map(p => p.waitForFunction("KO.state==='final'")));
  const e2 = await Promise.all([H, A, B].map(st));
  check('5b the fox wins the final in every kitchen', e2.every(s => s.champ === 1), JSON.stringify(e2.map(s => s.champ)));
  check('5c winner\'s coins and the runner-up\'s', e2[1].coins === 45 && e2[0].coins === 10 && e2[2].coins === 5, e2.map(s => s.coins).join());
  const stick = await A.evaluate("[!!save.stickers.ko_play, !!save.stickers.ko_champ]");
  check('5d the winner earns the Knockout stickers', stick.every(Boolean));
  await shot(A, 'final-winner-852');

  // 6. Play again: the same party, back in the lobby
  await H.waitForTimeout(900); await tap(H, 620, 562); // the card's buttons answer after 0.8 s
  await Promise.all([H, A, B].map(p => p.waitForFunction("screenName==='online' && ONLINE.st==='party' && !KO.on")));
  check('6 Play again brings the whole party back to the lobby', true);

  // 7. A chef who leaves mid-round is out; the host leaving ends it gently
  await H.waitForTimeout(600); /* the lobby just opened */ await H.evaluate("ONLINE.party.mix=true; partyPick()"); await tap(H, 500, 560);
  await Promise.all([H, A, B].map(p => p.waitForFunction("KO.online && KO.state==='play'")));
  await A.evaluate('partyLeave()');
  await H.waitForFunction('koPlayer(1).out');
  const l = await H.evaluate('[koAlive().map(p=>p.id).join(), koPlayer(1).place]');
  check('7 a chef who leaves is out, last of those cooking', l[0] === '0,2' && l[1] === 3, JSON.stringify(l));
  await H.evaluate('partyLeave()');
  await B.waitForFunction("KO.state==='gone'");
  const g = await st(B);
  check('7b the host leaving ends the Knockout with coins for the place reached', g.coins > 0 && g.place >= 1, JSON.stringify(g));
  await shot(B, 'host-left-852');
  await B.waitForFunction('KO.endT > 0.7'); await tap(B, 500, 410); await B.waitForFunction("screenName==='online' && ONLINE.st==='menu'");
  check('7c Done goes back to the Online screen', true);

  // 8. The relay: fixed fields only, older games, ten at most, no joining once started
  const h = await raw(); h.send({ t: 'phost', look: { kind: 'bear', col: '#c8915f', name: 'Sam' } });
  const room = await h.wait('proom');
  check('8 a party room is made with a 4-number code', !!room && room.code.length === 4 && !JSON.stringify(room).includes('Sam'));
  const old = await raw(); old.send({ t: 'join', code: room.code, look: { kind: 'cat' } });
  check('8b an older game typing a party code hears "no one has that code"', !!(await old.wait('nope')));
  const guests = [];
  for (let i = 0; i < 9; i++) { const g2 = await raw(); g2.send({ t: 'join', code: room.code, party: true, look: { kind: 'cat', col: '#ffffff' } }); guests.push(g2); assert.ok(await g2.wait('pjoined'), 'guest ' + i); }
  const extra = await raw(); extra.send({ t: 'join', code: room.code, party: true, look: { kind: 'cat' } });
  const full = await extra.wait('pfull');
  check('8c the eleventh chef hears the party is full', !!full && !full.started);
  guests[0].send({ t: 'msg', d: { k: 'sc', r: 1, s: 55, m: 1, name: 'Sam', text: 'hi' } });
  const got = await h.wait('pmsg');
  check('8d only numbers pass: no names or text', !!got && got.n === 1 && got.d.s === 55 && !('name' in got.d) && !('text' in got.d), JSON.stringify(got));
  guests[0].send({ t: 'msg', d: { k: 'go', r: 1, shop: 'pizza', time: 60, alive: [0, 1] } });
  await new Promise(r => setTimeout(r, 800));
  check('8e only the host can start a round', !guests[1].got.some(m => m.t === 'pmsg' && m.d.k === 'go'));
  h.send({ t: 'msg', d: { k: 'go', r: 1, shop: 'pizza', time: 60, alive: [0, 1, 2] } });
  await guests[1].wait('pmsg');
  guests[8].ws.close(); await h.wait('pleft');
  const late = await raw(); late.send({ t: 'join', code: room.code, party: true, look: { kind: 'cat' } });
  const f2 = await late.wait('pfull');
  check('8f no joining once the cooking has started', !!f2 && f2.started);
  h.ws.close();
  const bye = await guests[1].wait('left');
  check('8g the host leaving closes the party for everyone', !!bye && bye.reason === 'host');
  for (const c of [old, extra, late, ...guests]) try { c.ws.close(); } catch {}

  // 9. Kids mode never sees it (Online is off for Kids chefs)
  const kids = await chef('chick', '#ffd84d');
  const k = await kids.evaluate("PROF.list[PROF.cur].kids=true; [onlineOK(), typeof partyHost]");
  check('9 Kids mode can\'t reach Online, so no parties', k[0] === false);
  // small phone shots
  if (out) {
    const sm = await chef('cat', '#9a8fa8', 568, 320); await shot(sm, 'online-menu-568');
    await tap(sm, 500, 508); await sm.waitForFunction("ONLINE.st==='party'"); await sm.evaluate("ONLINE.party.players.push(...[1,2,3,4,5,6].map(n=>({n,look:{kind:KINDS[n].kind,col:KINDS[n].cols[0]}})))"); await shot(sm, 'party-host-568');
  }
  check('page errors []', errors.length === 0, JSON.stringify(errors));
} finally {
  await browser.close(); relay.kill();
}
const failed = results.filter(r => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passed`);
if (failed.length) process.exit(1);
