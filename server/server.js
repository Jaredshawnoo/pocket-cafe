// Pocket Café battle relay.
// Links two devices with a 4-number code (4 food pictures for games before Dec 2026) and passes small game messages between them (hearts, rushes, scores).
// Knockout parties link 2 to 10 devices on one code the same way (seat numbers, chef animals, shop ids and scores only).
// Kid-safe on purpose: no chat, and no accounts or names for children. What persists: opted-in leaderboard
// records (with a username only once a grown-up approves it; board.js, names.js), encrypted family-key backups
// (Save & Sync; backup.js) and grown-up accounts that hold the family key locked with their password (account.js).
// Rooms live in memory only and are thrown away when a player leaves or after a time limit.
const { randomBytes, randomInt } = require('crypto');
const board = require('./board');
const backup = require('./backup');
const account = require('./account');
function tryBoard(action) {
  try { return action(); }
  catch { console.warn('Leaderboard unavailable'); return null; }
}
const RECOVERY_MS = 30000;
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 10000;
const ALLOWED = (process.env.ALLOWED_ORIGINS || 'https://jaredshawnoo.github.io').split(',').map(s => s.trim());
const FOODS = 8, DIGITS = 10, CODE_LEN = 4; // 4 numbers 0-9 = 10,000 codes (older games: 8 food pictures, 4096)
const ROOM_WAIT_MS = 10 * 60 * 1000;      // a code nobody joins expires after 10 minutes
const ROOM_MAX_MS = 3 * 60 * 60 * 1000;   // a linked pair is closed after 3 hours (friends can play many battles in a row)
const MAX_ROOMS = 400, MAX_MSG = 600, MAX_PER_SEC = 40;

const sessions = new Map(); // Temporary reconnect keys, never persisted or shared with the opponent.
const rooms = new Map(); // key "1-4-0-9" -> { host, guest, born, linked }

const server = http.createServer((req, res) => {
  if (req.url === '/healthz' || req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end('ok'); return; }
  if (req.url === '/backup') return backup.serve(req, res, ALLOWED);
  if (req.url === '/account') return account.serve(req, res, ALLOWED);
  res.writeHead(404); res.end();
});
const wss = new WebSocketServer({ server, maxPayload: MAX_MSG,
  verifyClient: ({ origin }) => ALLOWED.includes(origin) });

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const keyOf = code => Array.isArray(code) && code.length === CODE_LEN && code.every(n => Number.isInteger(n) && n >= 0 && n < DIGITS) ? code.join('-') : null;
const cleanLook = l => ({ kind: String((l && l.kind) || 'bunny').replace(/[^a-z]/g, '').slice(0, 12), col: /^#[0-9a-fA-F]{6}$/.test(l && l.col) ? l.col : '#ffffff' });
function close(room, who, reason = 'left') {
  const key = room.key; if (rooms.get(key) !== room) return; rooms.delete(key); clearTimeout(room.expiry);
  for (const seat of room.seats || []) {
    clearTimeout(seat.timer);
    sessions.delete(seat.token);
  }
  for (const ws of [room.host, room.guest]) if (ws && ws !== who) { send(ws, { t: 'left', reason }); ws.room = null; }
}

function disconnect(ws) {
  const room = ws.room;
  if (!room) return;
  if (room.party) return partyLeave(room, ws); // no reconnecting in a party: a chef who drops out is out
  ws.room = null;
  if (!room.seats) return close(room, ws);
  const role = room.host === ws ? 'host' : 'guest';
  const seat = room.seats.find(s => s.role === role);
  seat.timer = setTimeout(() => close(room, ws, 'connection'), RECOVERY_MS);
  send(room[seat.other], { t: 'waiting' });
}
function resume(ws, token) {
  const seat = sessions.get(token);
  if (!seat) return send(ws, { t: 'expired' });
  const { room, role, other } = seat;
  clearTimeout(seat.timer);
  const old = room[role];
  old.room = null;
  old.close();
  room[role] = ws; ws.room = room;
  send(ws, { t: 'resumed', waiting: !room[other].room });
  send(room[other], { t: 'back' });
  if (seat.result) send(ws, { t: 'msg', d: seat.result });
}
// Tied players may never have met. Rebuild every relayed action from
// fixed choices and numeric fields, including the host's cosmetic snapshot.
function rankedAction(d,host) {
  const number=(n,max=999)=>Number.isFinite(n)?Math.max(0,Math.min(n,max)):0;
  switch(d?.k) {
    case 'start':
      if(host && !d.coop && d.shop==='bakery')
        return {k:'start',shop:'bakery',room:[5,5,5,63,3,...Array(11).fill(35)].map((max,i)=>number(d.room?.[i],max)|0)};
      break;
    case 'st': return {k:'st',hp:number(d.hp,5),served:number(d.served),rush:number(d.rush,1),best:number(d.best),sent:number(d.sent)};
    case 'rush':
      if(['flour','sleepy','crowd','flip','bubbles','lights'].includes(d.a)) return {k:'rush',a:d.a};
      break;
    case 'hold': return {k:'hold',paused:d.paused===true,time:number(d.time,240)};
    case 'blocked': return {k:'blocked'};
    case 'sudden': if(host) return {k:'sudden'}; break;
    case 'end':
      if(host && ['host','guest','tie'].includes(d.w) && ['hearts','time','served'].includes(d.why))
        return {k:'end',w:d.w,why:d.why};
      break;
    case 'confirm':
      if(!host && ['host','guest','tie'].includes(d.w)) return {k:'confirm',w:d.w};
      break;
  }
}
function linkPlayers(room,ws,recovery,look) {
  if (room.recovery && recovery) {
    room.seats = ['host', 'guest'].map(role => {
      const seat = { room, role, other: role === 'host' ? 'guest' : 'host', token: randomBytes(24).toString('hex') };
      sessions.set(seat.token, seat);
      return seat;
    });
  }
  send(room.host, { t: 'joined', ranked:!!room.group, look, token: room.seats?.[0].token });
  send(ws, { t: 'joined', ranked:!!room.group, look: room.hostLook, token: room.seats?.[1].token, host: false }); return;
}
// Both chefs must actively search. Queue rooms never have a public code.
function matchTie(ws,m,now) {
  const hash=board.register(m.profile), group=board.opponentGroup(hash,m.tab);
  if (!group || rooms.size>=MAX_ROOMS) return send(ws,{t:'unavailable'});
  for (const room of rooms.values()) {
    if (room.group && Object.values(room.players).includes(hash)) return send(ws,{t:'unavailable'});
  }
  for (const room of rooms.values()) {
    if (room.group?.tab!==m.tab || room.guest || room.host.readyState!==1) continue;
    room.players.guest=hash;
    if (!board.eligible(room)) {delete room.players.guest;continue;}
    clearTimeout(room.expiry);
    room.guest=ws;room.linked=now;ws.room=room;
    return linkPlayers(room,ws,true,cleanLook(m.look));
  }
  const key='tie:'+hash;
  const room={key,group,players:{host:hash},host:ws,guest:null,born:now,recovery:true,hostLook:cleanLook(m.look)};
  ws.room=room;rooms.set(key,room);
  room.expiry=setTimeout(()=>close(room,null,'timeout'),60000);
  send(ws,{t:'searching'});
}
/* ---------- Knockout parties (game v0.90): 2 to 10 chefs on one code ----------
   The host makes a code, friends type it in. Only seat numbers (0-9), the chef animal and colour, shop ids and
   numbers pass through, each rebuilt here from fixed fields (no free text, no names). Nothing is kept: a party
   lives in memory and is thrown away when the host leaves or after the time limit. A chef who drops out is out. */
const PARTY_MAX = 10;
const partyPlayers = room => room.members.map(m => ({ n: m.n, look: m.look }));
function partySend(room, o, except) { for (const m of room.members) if (m.ws !== except) send(m.ws, o); }
function partyJoin(room, ws, look) {
  if (room.started || room.members.length >= PARTY_MAX) return send(ws, { t: 'pfull', started: !!room.started });
  let n = 0; while (room.members.some(m => m.n === n)) n++;
  room.members.push({ ws, n, look }); ws.room = room; ws.seat = n; room.linked ||= Date.now();
  send(ws, { t: 'pjoined', you: n, players: partyPlayers(room) });
  partySend(room, { t: 'pplayers', players: partyPlayers(room) }, ws);
}
function partyLeave(room, ws) {
  ws.room = null;
  if (room.members[0]?.ws === ws) { // the host keeps the score, so the party ends with them
    rooms.delete(room.key); clearTimeout(room.expiry);
    for (const m of room.members) if (m.ws !== ws) { send(m.ws, { t: 'left', reason: 'host' }); m.ws.room = null; }
    return;
  }
  const i = room.members.findIndex(m => m.ws === ws); if (i < 0) return;
  const [gone] = room.members.splice(i, 1);
  partySend(room, { t: 'pleft', n: gone.n, players: partyPlayers(room) });
}
// Rebuild each party message from fixed fields. host: from the party's host (seat 0).
function partyAction(d, host) {
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi ? v : null;
  const seats = a => Array.isArray(a) && a.length <= PARTY_MAX && a.every(n => int(n, 0, PARTY_MAX - 1) !== null) ? a.slice() : null;
  const shop = v => typeof v === 'string' && /^[a-z][a-z0-9]{0,11}$/.test(v) ? v : null;
  switch (d?.k) {
    case 'pick': if (host && shop(d.shop)) return { k: 'pick', shop: d.shop, mix: d.mix === true }; break;
    case 'go': {
      const r = int(d.r, 1, 20), t = int(d.time, 10, 90), a = seats(d.alive);
      if (host && r && t && a && a.length >= 2 && shop(d.shop)) return { k: 'go', r, shop: d.shop, time: t, alive: a };
      break; }
    case 'sc': { const r = int(d.r, 1, 20), sc = int(d.s, 0, 9999), m = int(d.m, 0, 99);
      if (r && sc !== null && m !== null) return { k: 'sc', r, s: sc, m, fin: d.fin === true }; break; }
    case 'res': {
      const r = int(d.r, 1, 20), out = int(d.out, -1, PARTY_MAX - 1), champ = int(d.champ, -1, PARTY_MAX - 1);
      const sc = Array.isArray(d.sc) && d.sc.length <= PARTY_MAX && d.sc.every(x => Array.isArray(x) && x.length === 3 && int(x[0], 0, PARTY_MAX - 1) !== null && int(x[1], 0, 9999) !== null && int(x[2], 0, 99) !== null) ? d.sc.map(x => x.slice()) : null;
      if (host && r && out !== null && champ !== null && sc) return { k: 'res', r, out, champ, sc };
      break; }
    case 'lobby': if (host) return { k: 'lobby' }; break;
  }
  return null;
}
function partyMsg(room, ws, d) {
  const host = room.members[0]?.ws === ws, me = room.members.find(m => m.ws === ws); if (!me) return;
  const a = partyAction(d, host); if (!a) return;
  if (a.k === 'go' && a.r === 1) room.started = true;  // no joining once the cooking starts
  if (a.k === 'lobby') room.started = false;          // Play again: friends can join the next one
  partySend(room, { t: 'pmsg', n: me.n, d: a }, ws);
}
wss.on('connection', ws => {
  ws.room = null; ws.n = 0; ws.sec = Date.now(); ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  send(ws, { t: 'hi', v: 1 });
  ws.on('message', raw => {
    const now = Date.now(); if (now - ws.sec > 1000) { ws.sec = now; ws.n = 0; } if (++ws.n > MAX_PER_SEC) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    if (m.t === 'board' && !ws.room) {
      if (ws.lastBoard && now-ws.lastBoard < 250) return send(ws,{t:'board',error:true});
      ws.lastBoard = now;
      const result = tryBoard(() => board.request(m));
      return send(ws,{t:'board',...(result || {error:true})});
    }
    if (m.t === 'resume' && !ws.room) return resume(ws, m.token);
    if (m.t === 'ping') { send(ws, { t: 'pong' }); return; }
    if (m.t==='match' && !ws.room) {
      try { matchTie(ws,m,now); } catch { send(ws,{t:'unavailable'}); }
      return;
    }
    if (m.t === 'host' && !ws.room) {
      if (rooms.size >= MAX_ROOMS) { send(ws, { t: 'busy' }); return; }
      // Games from Dec 2026 ask for numbers (digits: true); older ones show food pictures, so they get 0-7.
      const n = m.digits === true ? DIGITS : FOODS;
      let code, key, tries = 0;
      do { code = Array.from({ length: CODE_LEN }, () => randomInt(n)); key = code.join('-'); } while (rooms.has(key) && ++tries < 50);
      if (rooms.has(key)) { send(ws, { t: 'busy' }); return; }
      const room = { key, players: {host: tryBoard(() => board.register(m.profile))}, host: ws, guest: null, born: now, linked: 0, recovery: m.recovery === true, hostLook: cleanLook(m.look) };
      rooms.set(key, room); ws.room = room; send(ws, { t: 'room', code }); return;
    }
    if (m.t === 'phost' && !ws.room) {
      if (rooms.size >= MAX_ROOMS) { send(ws, { t: 'busy' }); return; }
      let code, key, tries = 0;
      do { code = Array.from({ length: CODE_LEN }, () => randomInt(DIGITS)); key = code.join('-'); } while (rooms.has(key) && ++tries < 50);
      if (rooms.has(key)) { send(ws, { t: 'busy' }); return; }
      const room = { key, party: true, members: [{ ws, n: 0, look: cleanLook(m.look) }], born: now, linked: 0, started: false };
      rooms.set(key, room); ws.room = room; ws.seat = 0;
      send(ws, { t: 'proom', code, you: 0, players: partyPlayers(room) }); return;
    }
    if (m.t === 'join' && !ws.room) {
      const key = keyOf(m.code), room = key && rooms.get(key);
      // a party code: only games that can play Knockout parties (party: true) join; older ones hear "no one has that code"
      if (room && room.party) { if (m.party === true) partyJoin(room, ws, cleanLook(m.look)); else send(ws, { t: 'nope' }); return; }
      if (!room || room.guest) { send(ws, { t: 'nope' }); return; }
      room.players.guest = tryBoard(() => board.register(m.profile));
      room.guest = ws; room.linked = now; ws.room = room;
      return linkPlayers(room,ws,m.recovery===true,cleanLook(m.look));
    }
    if (m.t === 'msg' && ws.room && ws.room.party) { partyMsg(ws.room, ws, m.d); return; }
    if (m.t === 'leave' && ws.room && ws.room.party) { partyLeave(ws.room, ws); return; }
    if (m.t === 'msg' && ws.room && ws.room.guest) {
      const r = ws.room, other = ws === r.host ? r.guest : r.host;
      if(m.d?.k==='reaction'){
        if(Number.isInteger(m.d.i)&&m.d.i>=0&&m.d.i<4&&now-(ws.reacted||0)>=2500){
          ws.reacted=now;send(other,{t:'msg',d:{k:'reaction',i:m.d.i}});
        }
        return;
      }
      if (r.group) {
        m.d=rankedAction(m.d,ws===r.host);
        if (!m.d) return;
        if (m.d.k==='start') {
          if (r.started) return;
          r.started=true;
        }
        if (m.d.k==='end' && (ws!==r.host || !r.playing)) return;
      }
      tryBoard(() => board.round(r, ws === r.host, m.d));
      if (m.d?.k === 'confirm') return;
      if (r.seats && ws === r.host) {
        if (m.d?.k === 'start') r.seats[1].result = null;
        if (m.d?.k === 'end') r.seats[1].result = m.d;
      }
      send(other, { t: 'msg', d: m.d }); return;
    }
    if (m.t === 'leave' && ws.room) { close(ws.room, ws); ws.room = null; }
  });
  ws.on('close', () => disconnect(ws));
  ws.on('error', () => {});
});

// tidy up: expire old rooms, drop dead connections
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    if (r.party) {
      // a party nobody joined goes after 10 minutes; any party after 3 hours
      if ((r.members.length < 2 && !r.started && now - r.born > ROOM_WAIT_MS) || now - r.born > ROOM_MAX_MS) {
        rooms.delete(r.key); for (const m of r.members) { send(m.ws, { t: 'left', reason: 'timeout' }); m.ws.room = null; try { m.ws.close(); } catch (e) {} }
      }
      continue;
    }
    if ((!r.guest && now - r.born > ROOM_WAIT_MS) || (r.linked && now - r.linked > ROOM_MAX_MS)) { close(r, null); try { r.host && r.host.close(); r.guest && r.guest.close(); } catch (e) {} }
  }
}, 30000);
// Bound the time a silent network drop can leave the other kitchen running.
setInterval(() => {
  wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; try { ws.ping(); } catch (e) {} });
}, 4000);

server.listen(PORT);
