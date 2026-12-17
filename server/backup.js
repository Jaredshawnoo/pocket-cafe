// Family-key backups for Save & Sync (opt-in by a grown-up, behind the parent gate).
// The game turns the family key into two things on the device: a lookup id and an encryption key. Only the
// lookup id and the encrypted café reach us, so we can't read a save or tie it to a person.
// Stored per café: a hash of the lookup id, a random café slot, a version number, the encrypted head (look and
// summary) and body (the save), and the day it was made and last used. No IPs, no names, no logs of contents.
// Backups nobody has used for 12 months are deleted.
const { createHash } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(process.env.BACKUP_DB || __dirname + '/backups.sqlite');
db.exec(`CREATE TABLE IF NOT EXISTS backups (
  lookup TEXT NOT NULL, slot TEXT NOT NULL, ver INTEGER NOT NULL,
  head TEXT NOT NULL, body TEXT NOT NULL, made INTEGER NOT NULL, used INTEGER NOT NULL,
  PRIMARY KEY (lookup, slot)
)`);
db.exec('CREATE INDEX IF NOT EXISTS backups_used ON backups(used)');

const MAX_HEAD = 4096;           // encrypted look + summary, base64
const MAX_BODY = 400 * 1024;     // encrypted save, base64 (a busy save is about 20 KB, so this is generous)
const MAX_REQ = MAX_BODY + MAX_HEAD + 1024;
const MAX_SLOTS = 8;             // cafés per family key (a device holds 4 chefs)
const MAX_TOTAL = 700 * 1024 * 1024; // all backups together, well under the 1 GB disk
const KEEP_DAYS = 366;
const day = (now = Date.now()) => Math.floor(now / 864e5);

const q = {
  list: db.prepare('SELECT slot, ver, head FROM backups WHERE lookup=? ORDER BY slot'),
  one: db.prepare('SELECT ver, head, body FROM backups WHERE lookup=? AND slot=?'),
  count: db.prepare('SELECT count(*) n FROM backups WHERE lookup=?'),
  size: db.prepare('SELECT length(head)+length(body) n FROM backups WHERE lookup=? AND slot=?'),
  add: db.prepare('INSERT INTO backups(lookup,slot,ver,head,body,made,used) VALUES(?,?,1,?,?,?,?)'),
  put: db.prepare('UPDATE backups SET ver=ver+1, head=?, body=?, used=? WHERE lookup=? AND slot=? AND ver=?'),
  touch: db.prepare('UPDATE backups SET used=? WHERE lookup=? AND used<>?'),
  wipe: db.prepare('DELETE FROM backups WHERE lookup=?'),
  sweep: db.prepare('DELETE FROM backups WHERE used<?'),
  total: db.prepare('SELECT coalesce(sum(length(head)+length(body)),0) n FROM backups')
};
let total = q.total.get().n;

const ID = /^[0-9a-f]{64}$/, SLOT = /^[0-9a-z]{8,16}$/, B64 = /^[A-Za-z0-9+/=_-]+$/;
// The server keeps only a hash of the lookup id, so a copy of the database can't be used to fetch or delete backups.
const lookupOf = id => (typeof id === 'string' && ID.test(id) ? createHash('sha256').update('pocket-cafe backup ' + id).digest('hex') : null);
const blob = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max && B64.test(s);

// One request: {op, id, slot?, base?, head?, body?}. Returns [http status, reply].
function handle(m, now = Date.now()) {
  if (!m || typeof m !== 'object') return [400, { error: 'bad' }];
  const lookup = lookupOf(m.id), today = day(now);
  if (!lookup) return [400, { error: 'bad' }];
  if (m.op === 'list') {
    const rows = q.list.all(lookup);
    if (rows.length) q.touch.run(today, lookup, today);
    return [200, { slots: rows.map(r => ({ slot: r.slot, ver: r.ver, head: r.head })) }];
  }
  if (m.op === 'wipe') { const n = Number(q.wipe.run(lookup).changes); total = q.total.get().n; return [200, { removed: n }]; }
  if (typeof m.slot !== 'string' || !SLOT.test(m.slot)) return [400, { error: 'bad' }];
  if (m.op === 'head' || m.op === 'pull') {
    const r = q.one.get(lookup, m.slot);
    if (!r) return m.op === 'head' ? [200, { ver: 0 }] : [404, { error: 'gone' }];
    q.touch.run(today, lookup, today);
    return [200, m.op === 'head' ? { ver: r.ver, head: r.head } : { ver: r.ver, head: r.head, body: r.body }];
  }
  if (m.op === 'push') {
    if (!Number.isInteger(m.base) || m.base < 0 || !blob(m.head, MAX_HEAD) || !blob(m.body, MAX_BODY)) return [400, { error: 'bad' }];
    const cur = q.one.get(lookup, m.slot), ver = cur ? cur.ver : 0;
    // Never let an older device write over a newer backup.
    if (m.base !== ver) return [409, { error: 'conflict', ver }];
    const size = m.head.length + m.body.length, was = cur ? q.size.get(lookup, m.slot).n : 0;
    if (total - was + size > MAX_TOTAL) return [503, { error: 'busy' }];
    if (!cur) {
      if (q.count.get(lookup).n >= MAX_SLOTS) return [400, { error: 'full' }];
      q.add.run(lookup, m.slot, m.head, m.body, today, today);
    } else if (!Number(q.put.run(m.head, m.body, today, lookup, m.slot, ver).changes)) return [409, { error: 'conflict', ver }];
    total += size - was;
    q.touch.run(today, lookup, today);
    return [200, { ver: ver + 1 }];
  }
  return [400, { error: 'bad' }];
}
// Delete backups nobody has used for 12 months.
function sweep(now = Date.now()) { const n = Number(q.sweep.run(day(now) - KEEP_DAYS).changes); total = q.total.get().n; return n; }

// Requests per IP, counted in memory for one minute and then forgotten. Nothing about IPs is stored.
const RATE = +process.env.BACKUP_RATE || 40;
let hits = new Map();
setInterval(() => { hits = new Map(); }, 60000).unref();
const limited = ip => { const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); return n > RATE; };

// POST /backup from the game's own site only (the same origin check as the relay).
function serve(req, res, allowed) {
  const origin = req.headers.origin, ok = typeof origin === 'string' && allowed.includes(origin);
  const head = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (ok) head['Access-Control-Allow-Origin'] = origin;
  const reply = (status, o) => { if (!res.headersSent) { res.writeHead(status, head); res.end(JSON.stringify(o)); } };
  if (!ok) return reply(403, { error: 'origin' });
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { ...head, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' });
    return res.end();
  }
  if (req.method !== 'POST') return reply(405, { error: 'bad' });
  const ip = String(req.headers['fly-client-ip'] || req.socket.remoteAddress || '');
  if (limited(ip)) return reply(429, { error: 'slow' });
  if (+req.headers['content-length'] > MAX_REQ) { reply(413, { error: 'big' }); return req.destroy(); }
  const parts = []; let size = 0;
  req.on('data', c => { size += c.length; if (size > MAX_REQ) { reply(413, { error: 'big' }); req.destroy(); } else parts.push(c); });
  req.on('end', () => {
    if (size > MAX_REQ) return;
    let m; try { m = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch (e) { return reply(400, { error: 'bad' }); }
    let out; try { out = handle(m); } catch (e) { out = [503, { error: 'busy' }]; }
    reply(out[0], out[1]);
  });
  req.on('error', () => {});
}

sweep();
setInterval(() => { try { sweep(); } catch (e) {} }, 12 * 3600 * 1000).unref();
module.exports = { serve, handle, sweep, lookupOf, MAX_BODY, MAX_HEAD, MAX_SLOTS, KEEP_DAYS };
