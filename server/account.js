// Grown-up accounts for Save & Sync (Jared, Dec 17 2026). POST /account, from the game's own site only.
// An account is a locked box around the family key: the device turns email + password into an auth key (sent)
// and a box key (never sent), and stores the family key here encrypted with the box key. Backups stay exactly
// as backup.js keeps them, encrypted with the family key. So this server never sees a password, a family key or
// a café, and can't open the box.
// Stored per account: an HMAC of the email (never the address), scrypt hashes of the auth key and of the
// recovery proof (the family key's lookup id), the box, a wrong-password count and lock, and the day it was made
// and last used. Sessions: a SHA-256 of a random token and two days. No names, IPs or logs.
// Only a grown-up reaches this, behind the parent gate. Accounts unused for 12 months are deleted.
const { createHash, createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const backup = require('./backup');
const db = new DatabaseSync(process.env.ACCOUNT_DB || __dirname + '/accounts.sqlite');
db.exec(`CREATE TABLE IF NOT EXISTS accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL,
  auth TEXT NOT NULL, salt TEXT NOT NULL, rec TEXT NOT NULL, rsalt TEXT NOT NULL, box TEXT,
  fails INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0, lockN INTEGER NOT NULL DEFAULT 0,
  made INTEGER NOT NULL, used INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, account INTEGER NOT NULL, made INTEGER NOT NULL, used INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account);
CREATE TABLE IF NOT EXISTS codes (email TEXT NOT NULL, kind TEXT NOT NULL, code TEXT NOT NULL, until INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (email, kind));
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);`);

// The email pepper: 32 random bytes made on first start and kept with the database, so it can't be lost by
// forgetting a secret. A copy of the database could test guessed addresses, but never list them.
let pepper = db.prepare("SELECT v FROM meta WHERE k='pepper'").get()?.v;
if (!pepper) { pepper = randomBytes(32).toString('hex'); db.prepare("INSERT INTO meta(k,v) VALUES('pepper',?)").run(pepper); }

const KEEP_DAYS = 366, SESSION_DAYS = 180, MAX_SESSIONS = 10, MAX_FAILS = 5, LOCK_MIN = 15, LOCK_MAX = 24 * 60, CODE_MIN = 30, CODE_TRIES = 5;
const day = (now = Date.now()) => Math.floor(now / 864e5), minute = (now = Date.now()) => Math.floor(now / 6e4);

const q = {
  byEmail: db.prepare('SELECT * FROM accounts WHERE email=?'),
  byId: db.prepare('SELECT * FROM accounts WHERE id=?'),
  add: db.prepare('INSERT INTO accounts(email,auth,salt,rec,rsalt,box,made,used) VALUES(?,?,?,?,?,?,?,?)'),
  fail: db.prepare('UPDATE accounts SET fails=?, locked=?, lockN=? WHERE id=?'),
  good: db.prepare('UPDATE accounts SET fails=0, locked=0, lockN=0, used=? WHERE id=?'),
  setAuth: db.prepare('UPDATE accounts SET auth=?, salt=?, box=? WHERE id=?'),
  setBox: db.prepare('UPDATE accounts SET box=? WHERE id=?'),
  touch: db.prepare('UPDATE accounts SET used=? WHERE id=? AND used<>?'),
  drop: db.prepare('DELETE FROM accounts WHERE id=?'),
  sess: db.prepare('SELECT account, used FROM sessions WHERE hash=?'),
  sessAdd: db.prepare('INSERT INTO sessions(hash,account,made,used) VALUES(?,?,?,?)'),
  sessTouch: db.prepare('UPDATE sessions SET used=? WHERE hash=? AND used<>?'),
  sessDrop: db.prepare('DELETE FROM sessions WHERE hash=?'),
  sessAll: db.prepare('DELETE FROM sessions WHERE account=?'),
  sessOthers: db.prepare('DELETE FROM sessions WHERE account=? AND hash<>?'),
  sessTrim: db.prepare('DELETE FROM sessions WHERE account=? AND hash NOT IN (SELECT hash FROM sessions WHERE account=? ORDER BY used DESC, made DESC LIMIT ?)'),
  code: db.prepare('SELECT * FROM codes WHERE email=? AND kind=?'),
  codeSet: db.prepare('INSERT OR REPLACE INTO codes(email,kind,code,until,tries) VALUES(?,?,?,?,0)'),
  codeTry: db.prepare('UPDATE codes SET tries=tries+1 WHERE email=? AND kind=?'),
  codeDrop: db.prepare('DELETE FROM codes WHERE email=? AND kind=?'),
  sweepAcc: db.prepare('SELECT id FROM accounts WHERE used<?'),
  sweepSess: db.prepare('DELETE FROM sessions WHERE used<?'),
  sweepCodes: db.prepare('DELETE FROM codes WHERE until<?')
};

/* ---- checks ---- */
const HEX = /^[0-9a-f]{64}$/, B64 = /^[A-Za-z0-9+/=]{24,400}$/, TOKEN = /^[A-Za-z0-9_-]{43}$/, CODE = /^\d{6}$/;
// Trimmed and lowercased; one @, a dot in the domain, no spaces.
function cleanEmail(e) {
  if (typeof e !== 'string') return null;
  const s = e.trim().toLowerCase();
  return s.length >= 6 && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && !/\.\./.test(s) ? s : null;
}
const emailKey = e => createHmac('sha256', pepper).update(e).digest('hex');
const sha = s => createHash('sha256').update(s).digest('hex');

/* ---- scrypt, at most two at a time (one small machine) ---- */
const SCRYPT = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
let running = 0; const waiting = [];
async function slow(secret, salt) {
  if (running >= 2) await new Promise(r => waiting.push(r));
  running++;
  try { return await new Promise((ok, no) => scrypt(secret, Buffer.from(salt, 'hex'), 32, SCRYPT, (e, k) => e ? no(e) : ok(k.toString('hex')))); }
  finally { running--; waiting.shift()?.(); }
}
async function hashNew(secret) { const salt = randomBytes(16).toString('hex'); return { salt, hash: await slow(secret, salt) }; }
async function same(secret, salt, hash) { const h = Buffer.from(await slow(secret, salt), 'hex'), w = Buffer.from(hash, 'hex'); return h.length === w.length && timingSafeEqual(h, w); }
const DUMMY = randomBytes(16).toString('hex');

/* ---- sessions ---- */
function newSession(id, today) {
  const token = randomBytes(32).toString('base64url');
  q.sessAdd.run(sha(token), id, today, today);
  q.sessTrim.run(id, id, MAX_SESSIONS);
  return token;
}
function session(token, today) {
  if (typeof token !== 'string' || !TOKEN.test(token)) return null;
  const h = sha(token), s = q.sess.get(h);
  if (!s || s.used < today - SESSION_DAYS) { if (s) q.sessDrop.run(h); return null; }
  q.sessTouch.run(today, h, today);
  const a = q.byId.get(s.account);
  if (a) q.touch.run(today, a.id, today);
  return a ? { a, h } : null;
}

/* ---- wrong passwords: 5, then a lock of 15 minutes that doubles each time, up to a day ---- */
const lockedFor = (a, now) => Math.max(0, a.locked - minute(now));
function wrong(a, now) {
  let fails = a.fails + 1, locked = a.locked, lockN = a.lockN;
  if (fails >= MAX_FAILS) { lockN++; locked = minute(now) + Math.min(LOCK_MAX, LOCK_MIN * 2 ** (lockN - 1)); fails = 0; }
  q.fail.run(fails, locked, lockN, a.id);
  return fails === 0 ? [429, { error: 'locked', mins: locked - minute(now) }] : [401, { error: 'nomatch' }];
}
// Checks a secret against an account, with the lock. Returns null when it matches, or the reply to send.
async function proof(a, secret, salt, hash, now) {
  const mins = lockedFor(a, now);
  if (mins) return [429, { error: 'locked', mins }];
  if (await same(secret, salt, hash)) return null;
  return wrong(q.byId.get(a.id), now);
}

/* ---- email (optional): reset and confirm codes. Off until RESEND_API_KEY and MAIL_FROM are set. ---- */
const MAIL_TEST = process.env.MAIL_TEST_DIR; // tests only: the email is written to a file there instead of sent
const mailOn = () => !!((process.env.RESEND_API_KEY && process.env.MAIL_FROM) || MAIL_TEST);
async function sendMail(to, code, why) {
  const text = `Your Pocket Café code is ${code}. It works for ${CODE_MIN} minutes.\n\n` +
    (why === 'reset' ? 'Type it in the game to pick a new password. ' : 'Type it in the game to finish making your account. ') +
    "If you didn't ask for this, you can ignore this email.";
  const msg = { from: process.env.MAIL_FROM, to: [to], subject: 'Your Pocket Café code', text };
  if (MAIL_TEST) { require('node:fs').writeFileSync(require('node:path').join(MAIL_TEST, sha(to).slice(0, 12) + '.json'), JSON.stringify({ to, code, why })); return true; }
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(msg), signal: AbortSignal.timeout(10000) });
    return r.ok;
  } catch (e) { return false; }
}
async function makeCode(email, kind, now) {
  const code = String(randomInt(0, 1e6)).padStart(6, '0'), key = emailKey(email);
  q.codeSet.run(key, kind, sha(key + ':' + code), minute(now) + CODE_MIN);
  return sendMail(email, code, kind);
}
// true when the code is right (and uses it up); false otherwise, counting the try.
function useCode(email, kind, code, now) {
  const key = emailKey(email), c = q.code.get(key, kind);
  if (!c || c.until < minute(now) || c.tries >= CODE_TRIES) { if (c) q.codeDrop.run(key, kind); return false; }
  if (typeof code !== 'string' || !CODE.test(code) || sha(key + ':' + code) !== c.code) { q.codeTry.run(key, kind); return false; }
  q.codeDrop.run(key, kind); return true;
}

/* ---- one request: {op, ...} -> [http status, reply] ---- */
async function handle(m, now = Date.now()) {
  if (!m || typeof m !== 'object' || typeof m.op !== 'string') return [400, { error: 'bad' }];
  const today = day(now), op = m.op;
  if (op === 'caps') return [200, { mail: mailOn() }];

  // token ops
  if (['me', 'signout', 'password', 'rebox', 'delete'].includes(op)) {
    const s = session(m.token, today);
    if (!s) return [401, { error: 'signedout' }];
    const a = s.a;
    if (op === 'me') return [200, { box: a.box, mail: mailOn() }];
    if (op === 'signout') { q.sessDrop.run(s.h); return [200, { ok: true }]; }
    if (op === 'rebox') { // after an email reset: a device that still holds the family key puts it back
      if (!HEX.test(m.rec || '') || !B64.test(m.box || '')) return [400, { error: 'bad' }];
      const no = await proof(a, m.rec, a.rsalt, a.rec, now); if (no) return no;
      q.setBox.run(m.box, a.id); return [200, { ok: true }];
    }
    if (!HEX.test(m.auth || '')) return [400, { error: 'bad' }];
    if (op === 'password') {
      if (!HEX.test(m.newAuth || '') || !B64.test(m.newBox || '')) return [400, { error: 'bad' }];
      const no = await proof(a, m.auth, a.salt, a.auth, now); if (no) return no;
      const h = await hashNew(m.newAuth);
      q.setAuth.run(h.hash, h.salt, m.newBox, a.id); q.good.run(today, a.id); q.sessOthers.run(a.id, s.h);
      return [200, { ok: true }];
    }
    // delete: the password again; with the family key's lookup id, every backup on it goes too
    const no = await proof(a, m.auth, a.salt, a.auth, now); if (no) return no;
    let backups = 0;
    if (HEX.test(m.lid || '') && await same(m.lid, a.rsalt, a.rec)) backups = backup.handle({ op: 'wipe', id: m.lid })[1].removed || 0;
    q.sessAll.run(a.id); q.drop.run(a.id);
    return [200, { removed: true, backups }];
  }

  const email = cleanEmail(m.email);
  if (!email) return [400, { error: 'email' }];
  const key = emailKey(email);

  if (op === 'signup') {
    if (!HEX.test(m.auth || '') || !HEX.test(m.rec || '') || !B64.test(m.box || '')) return [400, { error: 'bad' }];
    if (q.byEmail.get(key)) return [409, { error: 'taken' }];
    if (mailOn()) { // with email set up, prove the address first
      if (m.code === undefined) return (await makeCode(email, 'confirm', now)) ? [200, { confirm: true }] : [503, { error: 'busy' }];
      if (!useCode(email, 'confirm', m.code, now)) return [401, { error: 'code' }];
    }
    const h = await hashNew(m.auth), r = await hashNew(m.rec);
    let id;
    try { id = Number(q.add.run(key, h.hash, h.salt, r.hash, r.salt, m.box, today, today).lastInsertRowid); }
    catch (e) { return [409, { error: 'taken' }]; } // two sign-ups at once
    return [200, { token: newSession(id, today) }];
  }
  const a = q.byEmail.get(key);
  if (op === 'signin') {
    if (!HEX.test(m.auth || '')) return [400, { error: 'bad' }];
    if (!a) { await slow(m.auth, DUMMY); return [401, { error: 'nomatch' }]; } // the same answer, in the same time
    const no = await proof(a, m.auth, a.salt, a.auth, now); if (no) return no;
    q.good.run(today, a.id);
    return [200, { token: newSession(a.id, today), box: a.box }];
  }
  if (op === 'recover') { // forgot the password, but has the recovery key (the family key)
    if (!HEX.test(m.rec || '') || !HEX.test(m.newAuth || '') || !B64.test(m.newBox || '')) return [400, { error: 'bad' }];
    if (!a) { await slow(m.rec, DUMMY); return [401, { error: 'nomatch' }]; }
    const no = await proof(a, m.rec, a.rsalt, a.rec, now); if (no) return no;
    const h = await hashNew(m.newAuth);
    q.setAuth.run(h.hash, h.salt, m.newBox, a.id); q.good.run(today, a.id); q.sessAll.run(a.id);
    return [200, { token: newSession(a.id, today) }];
  }
  if (op === 'resetStart') {
    if (!mailOn()) return [503, { error: 'nomail' }];
    if (a) await makeCode(email, 'reset', now);
    return [200, { ok: true }]; // the same answer whether or not the address has an account
  }
  if (op === 'resetFinish') {
    if (!mailOn()) return [503, { error: 'nomail' }];
    if (!HEX.test(m.newAuth || '')) return [400, { error: 'bad' }];
    if (!a || !useCode(email, 'reset', m.code, now)) return [401, { error: 'code' }];
    // The box needs the old password, so it goes: a device with the family key or the recovery key refills it.
    const h = await hashNew(m.newAuth);
    q.setAuth.run(h.hash, h.salt, null, a.id); q.good.run(today, a.id); q.sessAll.run(a.id);
    return [200, { token: newSession(a.id, today), box: null }];
  }
  return [400, { error: 'bad' }];
}

// Accounts nobody has used for 12 months go, with their sessions; old sessions and codes too.
function sweep(now = Date.now()) {
  const today = day(now), old = q.sweepAcc.all(today - KEEP_DAYS);
  for (const { id } of old) { q.sessAll.run(id); q.drop.run(id); }
  q.sweepSess.run(today - SESSION_DAYS); q.sweepCodes.run(minute(now));
  return old.length;
}

// Requests per IP, counted in memory and forgotten (each minute, or hour for sign-ups and emails). Nothing stored.
const RATE = +process.env.ACCOUNT_RATE || 20, HOURLY = +process.env.ACCOUNT_HOURLY || 5;
let hits = new Map(), hourly = new Map();
setInterval(() => { hits = new Map(); }, 60000).unref();
setInterval(() => { hourly = new Map(); }, 3600000).unref();
const count = (map, k) => { const n = (map.get(k) || 0) + 1; map.set(k, n); return n; };

const MAX_REQ = 4096;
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
  if (count(hits, ip) > RATE) return reply(429, { error: 'slow' });
  if (+req.headers['content-length'] > MAX_REQ) { reply(413, { error: 'big' }); return req.destroy(); }
  const parts = []; let size = 0;
  req.on('data', c => { size += c.length; if (size > MAX_REQ) { reply(413, { error: 'big' }); req.destroy(); } else parts.push(c); });
  req.on('end', async () => {
    if (size > MAX_REQ) return;
    let m; try { m = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch (e) { return reply(400, { error: 'bad' }); }
    if (m && ['signup', 'resetStart'].includes(m.op) && count(hourly, m.op + ' ' + ip) > HOURLY) return reply(429, { error: 'slow' });
    let out; try { out = await handle(m); } catch (e) { console.warn('Account store unavailable'); out = [503, { error: 'busy' }]; }
    reply(out[0], out[1]);
  });
  req.on('error', () => {});
}

sweep();
setInterval(() => { try { sweep(); } catch (e) {} }, 12 * 3600 * 1000).unref();
module.exports = { serve, handle, sweep, cleanEmail, KEEP_DAYS, MAX_FAILS };
