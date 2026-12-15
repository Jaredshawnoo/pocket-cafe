// Pocket Café battle relay.
// Links two devices with a 4-food code and passes small game messages between them (hearts, rushes, scores).
// Kid-safe on purpose: no accounts, no names, no chat, nothing is written to disk or logged.
// Rooms live in memory only and are thrown away when a player leaves or after a time limit.
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 10000;
const ALLOWED = (process.env.ALLOWED_ORIGINS || 'https://jaredshawnoo.github.io').split(',').map(s => s.trim());
const FOODS = 8, CODE_LEN = 4;            // 8 food pictures, 4 in a code = 4096 codes
const ROOM_WAIT_MS = 10 * 60 * 1000;      // a code nobody joins expires after 10 minutes
const ROOM_MAX_MS = 3 * 60 * 60 * 1000;   // a linked pair is closed after 3 hours (friends can play many battles in a row)
const MAX_ROOMS = 400, MAX_MSG = 600, MAX_PER_SEC = 40;

const rooms = new Map(); // key "1-4-0-7" -> { host, guest, born, linked }

const server = http.createServer((req, res) => {
  if (req.url === '/healthz' || req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end('ok'); return; }
  res.writeHead(404); res.end();
});
const wss = new WebSocketServer({ server, maxPayload: MAX_MSG,
  verifyClient: ({ origin }) => ALLOWED.includes(origin) });

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const keyOf = code => Array.isArray(code) && code.length === CODE_LEN && code.every(n => Number.isInteger(n) && n >= 0 && n < FOODS) ? code.join('-') : null;
const cleanLook = l => ({ kind: String((l && l.kind) || 'bunny').replace(/[^a-z]/g, '').slice(0, 12), col: /^#[0-9a-fA-F]{6}$/.test(l && l.col) ? l.col : '#ffffff' });
function close(room, who) {
  const key = room.key; if (!rooms.has(key)) return; rooms.delete(key);
  for (const ws of [room.host, room.guest]) if (ws && ws !== who) { send(ws, { t: 'left' }); ws.room = null; }
}

wss.on('connection', ws => {
  ws.room = null; ws.n = 0; ws.sec = Date.now(); ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  send(ws, { t: 'hi', v: 1 });
  ws.on('message', raw => {
    const now = Date.now(); if (now - ws.sec > 1000) { ws.sec = now; ws.n = 0; } if (++ws.n > MAX_PER_SEC) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    if (m.t === 'ping') { send(ws, { t: 'pong' }); return; }
    if (m.t === 'host' && !ws.room) {
      if (rooms.size >= MAX_ROOMS) { send(ws, { t: 'busy' }); return; }
      let code, key, tries = 0;
      do { code = Array.from({ length: CODE_LEN }, () => Math.floor(Math.random() * FOODS)); key = code.join('-'); } while (rooms.has(key) && ++tries < 50);
      if (rooms.has(key)) { send(ws, { t: 'busy' }); return; }
      const room = { key, host: ws, guest: null, born: now, linked: 0, hostLook: cleanLook(m.look) };
      rooms.set(key, room); ws.room = room; send(ws, { t: 'room', code }); return;
    }
    if (m.t === 'join' && !ws.room) {
      const key = keyOf(m.code), room = key && rooms.get(key);
      if (!room || room.guest) { send(ws, { t: 'nope' }); return; }
      room.guest = ws; room.linked = now; ws.room = room;
      send(room.host, { t: 'joined', look: cleanLook(m.look) }); send(ws, { t: 'joined', look: room.hostLook, host: false }); return;
    }
    if (m.t === 'msg' && ws.room && ws.room.guest) {
      const r = ws.room, other = ws === r.host ? r.guest : r.host; send(other, { t: 'msg', d: m.d }); return;
    }
    if (m.t === 'leave' && ws.room) { close(ws.room, ws); ws.room = null; }
  });
  ws.on('close', () => { if (ws.room) close(ws.room, ws); });
  ws.on('error', () => {});
});

// tidy up: expire old rooms, drop dead connections
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) if ((!r.guest && now - r.born > ROOM_WAIT_MS) || (r.linked && now - r.linked > ROOM_MAX_MS)) { close(r, null); try { r.host && r.host.close(); r.guest && r.guest.close(); } catch (e) {} }
  wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; try { ws.ping(); } catch (e) {} });
}, 30000);

server.listen(PORT);
