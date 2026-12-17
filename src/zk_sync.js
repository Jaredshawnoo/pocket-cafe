/* ---------- Save & Sync (stage 1: a pretend cloud only) ----------
   Guests are the default: every chef's café is saved on this device and nothing else is needed.
   A grown-up (behind the parent gate) can sign in, back up a chef's café and continue it on another device.
   What syncs: everything in the chef's save except save.settings (sound, comfort, handedness, season, online
   switch), plus the chef's look (animal, colour, hat, apron). Kids mode and leaderboard keys stay on the device.
   Stage 1 talks only to fakeCloud(), which lives in this page's memory. No network calls until Jared picks
   a real service (docs/SAVE-SYNC-PROPOSAL.md).
   Rules: a backup only lands if the cloud is still at the version this device last saw (base); if both sides
   changed, the grown-up picks one and the other becomes a recovery copy (keepBackup in b_core.js). Coins and
   unlocks are never merged. "Synced" only shows after the cloud confirms. */
const SYNC_KEY = 'pocketcafe.sync', SYNC_V = 1;
let syncLabelMemo = { t: 0, v: '' }; // syncStatus() cache, cleared whenever sync state is saved
const CHEF_LOOK = ['kind', 'col', 'hat', 'apron', 'pattern'];
const chefLook = pr => { const o = {}; for (const k of CHEF_LOOK) if (pr && pr[k] !== undefined) o[k] = pr[k]; return o; };

/* ---- the pretend cloud: the same calls a real service would answer ----
   Every call is async and can fail with {offline}, {auth} (sign in again), {bad} or {conflict, ver}. */
function fakeCloud() {
  const accts = {}, tokens = {}, codes = {};
  const norm = e => String(e || '').trim().toLowerCase();
  const mask = e => { const [u, d] = e.split('@'); return u.slice(0, 1) + '•••@' + d; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const head = c => ({ slot: c.slot, ver: c.ver, at: c.at, chef: clone(c.chef), sum: clone(c.sum) });
  const api = {
    test: true, online: true, testCode: '123456',
    async ready() { await new Promise(r => setTimeout(r, 30)); if (!api.online) throw { offline: true }; },
    who(token) { const e = tokens[token]; if (!e || !accts[e]) throw { auth: true }; return accts[e]; },
    async requestCode(email) { await api.ready(); email = norm(email); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw { bad: 'email' }; codes[email] = api.testCode; return { sent: true }; },
    async verify(email, code) {
      await api.ready(); email = norm(email);
      if (!codes[email] || codes[email] !== String(code || '').trim()) throw { bad: 'code' };
      delete codes[email];
      const a = accts[email] || (accts[email] = { id: 'a' + Math.random().toString(36).slice(2, 10), label: mask(email), slots: {}, next: 1 });
      const token = 't' + Math.random().toString(36).slice(2) + Date.now().toString(36); tokens[token] = email;
      return { token, acct: { id: a.id, label: a.label } };
    },
    async list(token) { await api.ready(); return Object.values(api.who(token).slots).map(head).sort((a, b) => b.at - a.at); },
    async head(token, slot) { await api.ready(); const c = api.who(token).slots[slot]; return c ? head(c) : null; },
    async pull(token, slot) { await api.ready(); const c = api.who(token).slots[slot]; if (!c) throw { bad: 'gone' }; return { ...head(c), data: clone(c.data) }; },
    async push(token, slot, base, p) {
      await api.ready(); const a = api.who(token);
      if (slot == null) slot = 'c' + a.next++;
      const cur = a.slots[slot], ver = cur ? cur.ver : 0;
      if (base !== ver) throw { conflict: true, ver }; // never let an older device write over a newer backup
      a.slots[slot] = { slot, ver: ver + 1, at: p.at, chef: clone(p.chef), sum: clone(p.sum), data: clone(p.data) };
      return { slot, ver: ver + 1 };
    },
    async signOut(token) { delete tokens[token]; },
    // tests: copy the cloud between two pages to act as one shared server
    export() { return JSON.stringify(accts); },
    import(j) { const o = JSON.parse(j); for (const k of Object.keys(accts)) delete accts[k]; Object.assign(accts, o); }
  };
  return api;
}

/* ---- local sync state (never part of a save, never synced) ----
   acct: the signed-in grown-up {id, label, token, expired} or null.
   chefs[profile id]: { at: last played, link: { acct, slot, base (cloud version last seen), hash (what the cloud
   confirmed), err, conflict, behind } }. A link only counts while its own account is signed in. */
function readSyncMeta() {
  try { const m = JSON.parse(localStorage.getItem(SYNC_KEY)); if (m && m.v === SYNC_V && m.chefs && typeof m.chefs === 'object') return m; } catch (e) {}
  return { v: SYNC_V, acct: null, chefs: {} };
}
const SY = { meta: readSyncMeta(), cloud: fakeCloud(), page: 'main', from: 'title', adult: false, busy: 0, list: null, listErr: '',
  cf: null, ask: null, note: '', noteT: 0, copyArm: null, memo: { raw: null, h: '' }, pushT: 0, retryT: 0 };
const saveSyncMeta = () => { syncLabelMemo.t = 0; try { localStorage.setItem(SYNC_KEY, JSON.stringify(SY.meta)); } catch (e) {} };
const curChefId = () => PROF.list[PROF.cur].id;
const chefMeta = id => SY.meta.chefs[id] || (SY.meta.chefs[id] = {});
function chefLink(id = curChefId()) { const L = SY.meta.chefs[id]?.link, a = SY.meta.acct; return a && L && L.acct === a.id ? L : null; }
// The café part of a save: everything but the device's own settings.
const syncPart = s => { const o = { ...s }; delete o.settings; return o; };
function canon(v) { // the same text for the same save, whatever order its keys were written in
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
function hashText(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + t.length; }
// Always hash what is stored, so a half-played level that isn't saved yet never counts.
function storedHash(key) {
  const raw = localStorage.getItem(key);
  if (raw === SY.memo.raw && key === SY.memo.key) return SY.memo.h;
  let h = ''; try { h = raw == null ? '' : hashText(canon(syncPart(JSON.parse(raw)))); } catch (e) {}
  SY.memo = { key, raw, h }; return h;
}

/* ---- what the chooser shows: the café reached, stars, coins ---- */
const SYNC_SHOPS = () => [...SHOP_LIST, ...stalls.map((_, i) => districtId(i))];
function cafeSum(s) {
  s = s || {}; let stars = 0;
  Object.values(s.levels || {}).forEach(v => (stars += +v || 0)); Object.values(s.lv || {}).forEach(o => Object.values(o || {}).forEach(v => (stars += +v || 0)));
  let cafe = 'bakery';
  SYNC_SHOPS().forEach((id, i) => { if (i === 0 || (i < 5 ? s.open?.[id] : s.village?.buildings?.[i])) cafe = id; });
  const rec = cafe === 'bakery' ? s.levels : s.lv?.[cafe], done = Object.values(rec || {}).filter(v => +v > 0).length;
  return { stars, coins: s.coins | 0, cafe, level: Math.min(LEVEL_N, done + 1) };
}
const sumLine = sum => (SHOP_NAME(sum.cafe) || 'Bakery') + ' · level ' + sum.level;
function syncWhen(ms) {
  if (!ms) return 'Not played yet';
  const d = new Date(ms), now = new Date(), t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), diff = Math.round((day(now) - day(d)) / 864e5);
  return (diff === 0 ? 'Today' : diff === 1 ? 'Yesterday' : d.toLocaleDateString([], { month: 'short', day: 'numeric' })) + ', ' + t;
}

/* ---- status ---- */
// 'guest' (saved here only), 'pending' (waiting to reach the cloud), 'conflict' (a grown-up needs to pick), 'synced'
function syncState(id = curChefId()) {
  const L = chefLink(id); if (!L) return 'guest';
  if (L.conflict) return 'conflict';
  if (L.err || L.behind || SY.meta.acct.expired || storedHash(profKey(id)) !== L.hash) return 'pending';
  return 'synced';
}
const SYNC_LABELS = { guest: 'Saved on this device', pending: 'Saved on this device · Sync pending', conflict: 'Saved on this device · Pick a save', synced: 'Synced' };
// Cheap enough to call every frame (the main menu shows it): worked out at most twice a second.
function syncStatus() {
  const now = performance.now(); if (now - syncLabelMemo.t < 500 && syncLabelMemo.v) return syncLabelMemo.v;
  let v; try { v = SYNC_LABELS[syncState()]; } catch (e) { v = SYNC_LABELS.guest; }
  syncLabelMemo = { t: now, v }; return v;
}
// Chefs on this device whose newest progress hasn't reached the signed-in account yet.
const unsyncedChefs = () => PROF.list.filter(p => { const st = syncState(p.id); return st === 'pending' || st === 'conflict'; });

/* ---- every save write marks the chef as played and queues a backup ---- */
{ const wv = writeVerified;
  writeVerified = function (key, value) {
    const ok = wv(key, value);
    if (ok && key === SAVE_KEY) { const id = curChefId(); chefMeta(id).at = Date.now(); saveSyncMeta(); if (chefLink(id)) queuePush(1.5); }
    return ok;
  }; }
function queuePush(sec) { clearTimeout(SY.pushT); SY.pushT = setTimeout(() => syncPush(), sec * 1000); }
// One cloud call at a time.
let syncQ = Promise.resolve();
function syncRun(fn) { SY.busy++; const run = syncQ.then(fn); syncQ = run.catch(() => {}).then(() => { SY.busy--; }); return run; }
function cloudFail(L, e) {
  if (e && e.auth) { SY.meta.acct.expired = true; saveSyncMeta(); return 'auth'; }
  if (L) { L.err = e && e.offline ? 'offline' : 'error'; saveSyncMeta(); }
  clearTimeout(SY.retryT); SY.retryT = setTimeout(() => syncPush(), 20000); // keep trying; the save is safe here
  return 'offline';
}
const payloadOf = (id, raw) => { const data = syncPart(JSON.parse(raw)), pr = PROF.list.find(p => p.id === id); return { at: chefMeta(id).at || Date.now(), chef: chefLook(pr), sum: cafeSum(data), data }; };

// Send this chef's café if it changed. Returns 'synced', 'same', 'offline', 'auth', 'conflict' or 'guest'.
function syncPush(id = curChefId()) {
  return syncRun(async () => {
    const L = chefLink(id), acct = SY.meta.acct; if (!L) return 'guest';
    if (L.conflict) return 'conflict'; if (acct.expired) return 'auth';
    const key = profKey(id), raw = localStorage.getItem(key); if (raw == null) return 'same';
    const h = storedHash(key); if (h === L.hash && !L.err && !L.behind) return 'same';
    if (L.behind) return syncCheckNow(id);
    try {
      const r = await SY.cloud.push(acct.token, L.slot, L.base, payloadOf(id, raw));
      L.base = r.ver; L.hash = h; L.err = null; saveSyncMeta(); return 'synced';
    } catch (e) {
      if (e && e.conflict) {
        if (e.ver === 0 && L.base > 0) { L.base = 0; saveSyncMeta(); return 'retry'; } // the backup was removed: make it again
        L.err = null; L.conflict = true; saveSyncMeta(); return 'conflict';
      }
      return cloudFail(L, e);
    }
  }).then(r => (r === 'retry' ? syncPush(id) : r));
}
// Only swap a newer backup in where nothing is mid-game.
const syncSafeNow = () => ['title', 'sync', 'chefs'].includes(screenName);
// Compare this chef with its backup: send ours, bring a newer one in, or ask the grown-up.
function syncCheck(id = curChefId()) { return syncRun(() => syncCheckNow(id)); }
async function syncCheckNow(id) {
  const L = chefLink(id), acct = SY.meta.acct; if (!L) return 'guest'; if (acct.expired) return 'auth'; if (L.conflict) return 'conflict';
  let head;
  try { head = await SY.cloud.head(acct.token, L.slot); } catch (e) { return cloudFail(L, e); }
  const key = profKey(id), dirty = storedHash(key) !== L.hash;
  if (!head) { L.base = 0; L.behind = false; saveSyncMeta(); return pushNow(id); }
  if (head.ver === L.base) { L.behind = false; saveSyncMeta(); return dirty || L.err ? pushNow(id) : 'same'; }
  if (head.ver < L.base) { L.base = head.ver; saveSyncMeta(); return pushNow(id); }
  if (dirty) { L.conflict = true; L.behind = false; saveSyncMeta(); return 'conflict'; } // both changed: a grown-up picks
  if (id !== curChefId() || !syncSafeNow()) { L.behind = true; saveSyncMeta(); return 'behind'; }
  let full; try { full = await SY.cloud.pull(acct.token, L.slot); } catch (e) { return cloudFail(L, e); }
  if (storedHash(key) !== L.hash || !syncSafeNow()) { L.behind = true; saveSyncMeta(); return 'behind'; } // played meanwhile
  if (!adoptCloud(id, full, 'cloud')) return 'error';
  syncNote('Brought in the newer backup');
  return 'pulled';
}
async function pushNow(id) {
  const L = chefLink(id), acct = SY.meta.acct, key = profKey(id), raw = localStorage.getItem(key), h = storedHash(key);
  try { const r = await SY.cloud.push(acct.token, L.slot, L.base, payloadOf(id, raw)); L.base = r.ver; L.hash = h; L.err = null; saveSyncMeta(); return 'synced'; }
  catch (e) { if (e && e.conflict) { L.conflict = true; L.err = null; saveSyncMeta(); return 'conflict'; } return cloudFail(L, e); }
}
// Put a cloud café on this device's chef id (the current one), keeping a recovery copy of what was there.
function adoptCloud(id, full, why) {
  const key = profKey(id), old = localStorage.getItem(key);
  if (!keptCopy(key, old, why, id)) { syncNote(NO_COPY_MSG); return false; }
  const next = normalizeSave(full.data); next.settings = save.settings;
  if (!writeVerified(key, next)) { syncNote("Couldn't save here. Check device storage."); return false; }
  if (id === curChefId()) { save = next; bgCache.clear(); curShop = 'bakery'; }
  const L = chefLink(id); L.base = full.ver; L.hash = storedHash(key); L.err = null; L.conflict = false; L.behind = false;
  chefMeta(id).at = full.at; saveSyncMeta(); restyleChef(id, full.chef);
  return true;
}
function restyleChef(id, look) {
  if (!look || !look.kind) return;
  const next = { ...PROF, list: PROF.list.map(p => (p.id === id ? { ...p, ...chefLook(look) } : p)) };
  if (saveProfiles(next)) { PROF = next; useChefLook(); }
}

/* ---- grown-up actions ---- */
async function syncSignedIn(r) {
  SY.meta.acct = { id: r.acct.id, label: r.acct.label, token: r.token }; SY.list = null; saveSyncMeta();
  await syncCheck();
}
// Back up the current chef: a new café in the account, or a sync if it's already linked.
async function syncBackUp() {
  const id = curChefId(), acct = SY.meta.acct; if (!acct) return 'guest';
  if (chefLink(id)) return syncPush(id).then(r => (r === 'same' ? 'synced' : r));
  return syncRun(async () => {
    const key = profKey(id); if (!persist()) return 'error';
    const raw = localStorage.getItem(key);
    try {
      const r = await SY.cloud.push(acct.token, null, 0, payloadOf(id, raw));
      chefMeta(id).link = { acct: acct.id, slot: r.slot, base: r.ver, hash: storedHash(key), err: null }; saveSyncMeta(); SY.list = null; return 'synced';
    } catch (e) { return cloudFail(null, e); }
  });
}
async function syncLoadList() {
  const acct = SY.meta.acct; SY.list = null; SY.listErr = '';
  if (!acct) return null;
  try { SY.list = await SY.cloud.list(acct.token); }
  catch (e) { if (e && e.auth) { acct.expired = true; saveSyncMeta(); SY.listErr = 'Please sign in again.'; } else SY.listErr = "Can't reach the cloud right now. Every café is still saved on this device."; }
  return SY.list;
}
// The chef on this device that already holds a cloud café (by account and slot), if any.
const chefOfSlot = slot => PROF.list.findIndex(p => { const L = chefLink(p.id); return L && L.slot === slot; });
// "Continue my café": never writes over a chef's progress without the chooser.
async function syncContinue(slot) {
  const acct = SY.meta.acct; if (!acct) return 'guest';
  const here = chefOfSlot(slot);
  if (here >= 0) { if (here !== PROF.cur && !switchChef(here)) return 'error'; return syncCheck(); }
  let full; try { full = await SY.cloud.pull(acct.token, slot); } catch (e) { return cloudFail(null, e); }
  if (PROF.list.length < MAX_CHEFS) { // room for one more chef: the café arrives as a new chef
    const id = Math.max(...PROF.list.map(p => p.id)) + 1, key = profKey(id), stale = localStorage.getItem(key);
    if (!keptCopy(key, stale, 'cloud', id)) return 'error';
    const next = normalizeSave(full.data); next.settings = save.settings;
    if (!writeVerified(key, next)) return 'error';
    if (!switchChef(PROF.list.length, [...PROF.list, { id, ...chefLook(full.chef) }])) return 'error';
    chefMeta(id).link = { acct: acct.id, slot, base: full.ver, hash: storedHash(key), err: null }; chefMeta(id).at = full.at; saveSyncMeta();
    return 'added';
  }
  // Every chef spot is taken: show this chef and the backup side by side.
  if (!persist()) return 'error';
  SY.cf = { slot, local: localSide(), cloud: { chef: full.chef, sum: full.sum, at: full.at }, full, why: 'continue' };
  return 'choose';
}
const localSide = () => ({ chef: chefLook(PROF.list[PROF.cur]), sum: cafeSum(save), at: chefMeta(curChefId()).at });
async function syncOpenConflict() {
  const L = chefLink(), acct = SY.meta.acct; if (!L) return 'guest';
  let full; try { full = await SY.cloud.pull(acct.token, L.slot); } catch (e) { return cloudFail(L, e); }
  if (!persist()) return 'error';
  SY.cf = { slot: L.slot, local: localSide(), cloud: { chef: full.chef, sum: full.sum, at: full.at }, full, why: 'sync' };
  return 'choose';
}
// keep: 'device' or 'cloud'. The one not kept becomes a recovery copy on this device.
function syncResolve(keep) {
  const cf = SY.cf; if (!cf) return Promise.resolve('none');
  return syncRun(async () => {
    const id = curChefId(), key = profKey(id), acct = SY.meta.acct;
    // "Continue" onto a full device: keeping this chef's café just means not bringing the other one in.
    if (cf.why === 'continue' && keep === 'device') { SY.cf = null; return 'kept'; }
    if (cf.why === 'continue') chefMeta(id).link = { acct: acct.id, slot: cf.slot, base: 0, hash: '', err: null };
    const L = chefLink(id); if (!L) { SY.cf = null; return 'error'; }
    if (keep === 'cloud') { if (!adoptCloud(id, cf.full, 'choice')) return 'error'; SY.cf = null; return 'cloud'; }
    // Keep this device's café: the backup's copy stays here as a recovery copy, then ours goes up over it.
    const cloudRaw = JSON.stringify({ ...cf.full.data, settings: save.settings });
    if (!keptCopy(key, cloudRaw, 'choice', id)) return 'error'; // the other café must stay somewhere before ours goes up over it
    L.base = cf.full.ver; L.conflict = false; L.behind = false; L.hash = ''; saveSyncMeta(); SY.cf = null;
    return pushNow(id);
  });
}
function syncSignOut() {
  const a = SY.meta.acct; if (!a) return;
  try { SY.cloud.signOut(a.token).catch(() => {}); } catch (e) {}
  // Saves stay on the device. Links stay too, but only count when that same account signs in again.
  SY.meta.acct = null; SY.list = null; SY.cf = null; saveSyncMeta();
}
// Recovery copies of the current chef, newest first.
const chefCopies = () => readBackups().filter(b => b.key === SAVE_KEY).reverse();
function restoreCopy(b) {
  const key = SAVE_KEY, now = localStorage.getItem(key); let o;
  try { o = JSON.parse(b.raw); } catch (e) { return 'unreadable'; }
  if (!o || typeof o !== 'object') return 'unreadable';
  if (!keptCopy(key, now, 'restore', curChefId())) return false;
  const next = kidsSafe(normalizeSave(o)); next.settings = save.settings;
  if (!writeVerified(key, next)) return false;
  save = next; bgCache.clear(); curShop = 'bakery';
  return true;
}
const COPY_WHY = { unreadable: 'A save that could not be opened', update: 'Before a game update', cloud: 'Before a backup came in', choice: 'The save not picked', restore: 'Before bringing a copy back', code: 'Before a save code', reset: 'Before an erase' };

/* ---- keep trying while signed in ---- */
setInterval(() => { if (SY.meta.acct && chefLink() && !SY.busy && syncState() === 'pending') syncPush(); }, 30000);
window.addEventListener('online', () => { if (SY.meta.acct && chefLink()) syncPush(); });
setTimeout(() => { if (SY.meta.acct && chefLink()) syncCheck(); }, 1200);
{ const sc = switchChef; switchChef = function (...a) { const ok = sc(...a); if (ok && SY.meta.acct) setTimeout(() => syncCheck(), 300); return ok; }; }
{ const g = go; go = function (name, ...a) { if (name === 'sync' && screenName !== 'sync' && !trans) SY.from = screenName; return g(name, ...a); }; }

/* ---- the screen ---- */
function syncNote(t) { SY.note = t; SY.noteT = T; }
function syncAdult(fn) { if (SY.adult) return fn(); openGate(() => { SY.adult = true; fn(); }); }
function syncAsk(title, text, yes, fn, no = 'Not now') { SY.ask = { title, text, yes, fn, no }; }
function syWrap(s, x, y, width, size, color = '#8a5a4a', lh = 1.3) {
  ctx.font = `600 ${size}px ${FONT}`; const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > width && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  lines.forEach((l, i) => txt(l, x, y + i * size * lh, size, color, 'center', 600));
  return lines.length;
}
function cloudIcon(x, y, r, col = '#8fc3ff', mark = null) {
  ctx.beginPath(); ctx.arc(x - r * 0.45, y + r * 0.1, r * 0.45, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(x, y - r * 0.2, r * 0.58, Math.PI, 0);
  ctx.arc(x + r * 0.5, y + r * 0.12, r * 0.42, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); fs(glow(x, y, r, col), 3, INK);
  if (mark === 'check') { ctx.beginPath(); ctx.moveTo(x - r * 0.3, y + r * 0.05); ctx.lineTo(x - r * 0.05, y + r * 0.3); ctx.lineTo(x + r * 0.35, y - r * 0.2); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  if (mark === 'dots') for (let i = -1; i <= 1; i++) circ(x + i * r * 0.32, y + r * 0.08, r * 0.09, INK, 0);
  if (mark === 'pick') txt('?', x, y + r * 0.1, r * 0.8, INK, 'center', 700);
}
function deviceIcon(x, y, r) {
  ctx.beginPath(); ctx.moveTo(x - r * 0.8, y - r * 0.05); ctx.lineTo(x, y - r * 0.8); ctx.lineTo(x + r * 0.8, y - r * 0.05); ctx.closePath(); fs('#ff8a6a', 3, INK);
  rr(x - r * 0.58, y - r * 0.1, r * 1.16, r * 0.82, 4); fs('#fff4e2', 3, INK); rr(x - r * 0.16, y + r * 0.22, r * 0.32, r * 0.5, 3); fs('#ffc23d', 2.5, INK);
}
function statusBadge(st, x, y, w) {
  const col = { guest: '#fff4e2', pending: '#fff1a8', conflict: '#ffd8c8', synced: '#d8f4e4' }[st];
  rr(x - w / 2, y - 30, w, 60, 30); fs(col, 4, '#c98b6a');
  const ix = x - w / 2 + 38;
  if (st === 'guest') deviceIcon(ix, y + 4, 24); else cloudIcon(ix, y, 24, st === 'synced' ? '#7fd6c2' : '#8fc3ff', st === 'synced' ? 'check' : st === 'conflict' ? 'pick' : 'dots');
  const label = st === 'guest' ? 'Saved on this device' : st === 'pending' ? 'Sync pending' : st === 'conflict' ? 'Pick a save' : 'Synced';
  fittedLabel(label, x + 24, y + 1, w - 96, 24, INK);
}
function cafeCard(x, y, side, title, btn, id) {
  const k = bS(id).v; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shadowOn(10, 5, 0.22); rr(-180, -180, 360, 370, 30); fs('#fffaf2', 4, '#c98b6a'); shadowOff(); stitch(-170, -170, 340, 350, 24);
  fittedLabel(title, 0, -148, 320, 26, '#923853');
  dressedChef({ kind: 'bunny', col: '#fff3f6', ...side.chef }, 0, -66, 36);
  fittedLabel(sumLine(side.sum), 0, 12, 320, 23, INK);
  starIcon(-92, 50, 15, true); fittedLabel(String(side.sum.stars), -52, 51, 60, 23, INK);
  coinIcon(28, 50, 15); fittedLabel(String(side.sum.coins), 76, 51, 80, 23, INK);
  fittedLabel('Last played: ' + syncWhen(side.at), 0, 88, 320, 19, '#8a5a4a', 600);
  if (btn) cafeButton(0, 138, 260, btn, '#32996e', 60);
  ctx.restore();
}
// buttons on the main page: [label, colour, action]
// Until the real family-key cloud is built, the released game shows only recovery copies (the pretend
// cloud can be tried with localStorage['pocketcafe.synctest'] = '1', which savesync.mjs sets).
const syncCloudOn = () => !SY.cloud.test || localStorage.getItem('pocketcafe.synctest') === '1';
function syncMainButtons() {
  const a = SY.meta.acct, st = syncState(), out = [];
  if (!syncCloudOn()) return [['Recovery copies', '#9a7ad0', () => syncAdult(() => { SY.page = 'copies'; SY.copyArm = null; })]];
  if (a && a.expired) out.push(['Sign in again', '#e8843a', () => syncAdult(() => syncSignIn())]);
  else if (st === 'conflict') out.push(['Choose a save', '#e8843a', () => syncAdult(() => syncOpenConflict().then(r => { if (r === 'choose') SY.page = 'conflict'; else syncNote("Can't reach the cloud. Try again soon."); }))]);
  else if (a && chefLink()) out.push(['Sync now', '#32996e', () => syncAdult(() => syncCheck().then(r => syncNote(r === 'conflict' ? 'Both changed. Pick which café to keep.' : syncState() === 'synced' ? 'Synced!' : "Can't reach the cloud. It will keep trying.")))]);
  else out.push(['Back up this café', '#32996e', () => syncAdult(() => (SY.meta.acct ? doBackUp() : syncSignIn(doBackUp)))]);
  out.push(['Continue my café', '#3b8fd0', () => syncAdult(() => (SY.meta.acct ? openList() : syncSignIn(openList)))]);
  out.push(['Recovery copies', '#9a7ad0', () => syncAdult(() => { SY.page = 'copies'; SY.copyArm = null; })]);
  if (a) out.push(['Sign out', '#c96a5a', () => syncAdult(askSignOut)]);
  return out;
}
const doBackUp = () => syncBackUp().then(r => syncNote(r === 'synced' ? 'Backed up! Synced.' : r === 'conflict' ? 'Both changed. Pick which café to keep.' : "Can't reach the cloud. Saved here, and it will keep trying."));
function openList() { SY.page = 'list'; syncLoadList(); }
function askSignOut() {
  const n = unsyncedChefs().length;
  syncAsk('Sign out?', n ? `${n === 1 ? 'One chef has' : n + ' chefs have'} progress that hasn't reached the cloud yet. It stays saved on this device, but it won't be backed up until you sign in again.` : 'Every café stays saved on this device. Sign in again any time to keep backing up.',
    n ? 'Sign out anyway' : 'Sign out', () => { syncSignOut(); syncNote('Signed out. Every café is still on this device.'); });
}
const BTN_Y = [214, 300, 386, 472];
screens.sync = {
  enter() { Snd.setMood('menu'); SY.page = 'main'; SY.ask = null; SY.cf = null; SY.adult = false; SY.note = ''; if (SY.meta.acct && chefLink()) syncCheck(); },
  update(dt) { for (const id of ['sy0', 'sy1', 'sy2', 'sy3', 'syL', 'syR', 'syY', 'syN', 'syC0', 'syC1', 'syC2', 'syC3']) bS(id).update(dt); },
  draw() {
    drawMapBg(false);
    pill(320, 40, 360, 58); txt('Save & Sync', 500, 70, 32, '#ff5a7a', 'center', 700);
    const a = SY.meta.acct, noteOn = SY.note && T - SY.noteT < 5;
    fittedLabel(noteOn ? SY.note : a ? 'Grown-up signed in: ' + a.label : 'Playing as a guest', 500, 128, 760, 22, noteOn ? '#2f7d58' : '#8a5a4a', 700);
    if (SY.page === 'main') this.drawMain();
    else if (SY.page === 'list') this.drawList();
    else if (SY.page === 'conflict' && SY.cf) {
      cafeCard(290, 374, SY.cf.local, 'On this device', 'Keep this one', 'syL');
      cafeCard(710, 374, SY.cf.cloud, 'In the backup', 'Keep this one', 'syR');
      fittedLabel(SY.cf.why === 'continue' ? 'All 4 chef spots are taken, so pick one café for ' + chefLabel() + '.' : 'Both changed since the last sync. Pick the café to keep.', 500, 166, 800, 21, INK, 700);
      fittedLabel('The other one is kept as a recovery copy, so nothing is lost.', 500, 584, 800, 20, '#8a5a4a', 600);
    } else if (SY.page === 'copies') this.drawCopies();
    if (!syncCloudOn()) fittedLabel('Backing up to another device is coming soon.', 500, 610, 700, 18, '#a07a6a', 600);
    else if (SY.cloud.test) fittedLabel('Test mode: the cloud is pretend. Nothing leaves this device yet.', 500, 610, 700, 16, '#a07a6a', 600);
    if (SY.ask) {
      ctx.fillStyle = 'rgba(70,36,30,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
      drawCard(600, 330); fittedLabel(SY.ask.title, 500, 205, 520, 32, '#923853');
      syWrap(SY.ask.text, 500, 258, 500, 21, INK);
      ctx.save(); ctx.translate(380, 430); ctx.scale(bS('syN').v, bS('syN').v); cafeButton(0, 0, 220, SY.ask.no, '#9a8070', 62); ctx.restore();
      ctx.save(); ctx.translate(620, 430); ctx.scale(bS('syY').v, bS('syY').v); cafeButton(0, 0, 220, SY.ask.yes, '#c96a5a', 62); ctx.restore();
    }
    drawParts();
  },
  drawMain() {
    const pr = PROF.list[PROF.cur], st = syncState();
    shadowOn(10, 5, 0.22); rr(70, 158, 410, 400, 32); fs('#fffaf2', 4, '#c98b6a'); shadowOff(); stitch(80, 168, 390, 380, 26);
    dressedChef(pr, 275, 246, 46);
    fittedLabel(chefLabel(), 275, 330, 360, 24, INK);
    statusBadge(st, 275, 384, 340);
    const why = { guest: SY.meta.acct ? "This café isn't backed up yet. A grown-up can back it up to continue on another device." : "This café is saved on this phone or tablet. It won't follow you to a new device unless a grown-up backs it up.",
      pending: SY.meta.acct?.expired ? 'Saved here. A grown-up needs to sign in again before it can back up.' : "Saved here. It will reach the cloud when there's internet.",
      conflict: 'This device and the backup both changed. A grown-up picks which café to keep.', synced: 'Saved here and backed up. It can continue on another device.' }[st];
    syWrap(why, 275, 446, 360, 19);
    syncMainButtons().forEach(([label, col], i) => { const y = BTN_Y[i], k = bS('sy' + i).v; ctx.save(); ctx.translate(735, y); ctx.scale(k, k); cafeButton(0, 0, i === 3 ? 260 : 380, label, col, i === 3 ? 60 : 68); ctx.restore(); });
    fittedLabel('Sound, controls and left-hand layout stay on each device.', 735, 540, 420, 17, '#8a5a4a', 600);
  },
  drawList() {
    fittedLabel('Pick a café to continue on this device', 500, 166, 760, 22, INK, 700);
    if (!SY.list) { syWrap(SY.listErr || 'Looking in the cloud…', 500, 330, 640, 24, INK); return; }
    if (!SY.list.length) { syWrap('No cafés are backed up on this account yet. On the other device, tap "Back up this café".', 500, 320, 640, 24, INK); return; }
    SY.list.slice(0, 4).forEach((c, i) => {
      const n = Math.min(4, SY.list.length), x = 500 + (i - (n - 1) / 2) * 225, y = 360, k = bS('syC' + i).v, here = chefOfSlot(c.slot);
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      shadowOn(10, 5, 0.22); rr(-102, -160, 204, 320, 26); fs(here === PROF.cur ? '#fff1c8' : '#fffaf2', 4, here === PROF.cur ? '#ffb020' : '#c98b6a'); shadowOff();
      dressedChef({ kind: 'bunny', col: '#fff3f6', ...c.chef }, 0, -92, 38);
      fittedLabel(SHOP_NAME(c.sum.cafe) || 'Bakery', 0, -12, 186, 21, INK); fittedLabel('Level ' + c.sum.level, 0, 16, 186, 20, INK, 600);
      starIcon(-48, 50, 13, true); fittedLabel(String(c.sum.stars), -18, 51, 44, 20, INK); coinIcon(26, 50, 13); fittedLabel(String(c.sum.coins), 64, 51, 60, 20, INK);
      fittedLabel(syncWhen(c.at), 0, 86, 186, 17, '#8a5a4a', 600);
      fittedLabel(here >= 0 ? 'On this device' : 'Continue', 0, 128, 170, 22, here >= 0 ? '#8a5a4a' : '#2f7d58', 700);
      ctx.restore();
    });
  },
  drawCopies() {
    const list = chefCopies().slice(0, 3);
    fittedLabel('Recovery copies of ' + chefLabel(), 500, 166, 760, 22, INK, 700);
    if (!list.length) { syWrap('No copies yet. One is kept here before a game update, a backup coming in, or a sync choice.', 500, 320, 640, 24, INK); return; }
    list.forEach((b, i) => {
      let sum; try { sum = cafeSum(JSON.parse(b.raw)); } catch (e) { sum = { stars: 0, coins: 0, cafe: 'bakery', level: 1 }; }
      const y = 240 + i * 120, k = bS('syC' + i).v; ctx.save(); ctx.translate(500, y); ctx.scale(k, k);
      shadowOn(8, 4, 0.2); rr(-400, -50, 800, 100, 26); fs('#fffaf2', 4, '#c98b6a'); shadowOff();
      fittedLabel(COPY_WHY[b.why] || 'A copy', -200, -16, 360, 22, INK); fittedLabel(syncWhen(b.at), -200, 16, 360, 18, '#8a5a4a', 600);
      fittedLabel(sumLine(sum), 70, -14, 220, 19, INK, 600); starIcon(14, 18, 12, true); fittedLabel(String(sum.stars), 44, 19, 40, 18, INK); coinIcon(84, 18, 12); fittedLabel(String(sum.coins), 124, 19, 60, 18, INK);
      cafeButton(290, -2, 190, SY.copyArm === b.id ? 'Tap again' : 'Bring back', SY.copyArm === b.id ? '#e8843a' : '#32996e', 58);
      ctx.restore();
    });
    fittedLabel("Bringing a copy back keeps the chef's current café as a copy too.", 500, 590, 760, 17, '#8a5a4a', 600);
  },
  down(p) {
    const s = p.s;
    if (SY.ask) {
      if (inBox(s, 380, 430, 236, 80)) { pressBtn('syN'); SY.ask = null; }
      else if (inBox(s, 620, 430, 236, 80)) { pressBtn('syY'); const f = SY.ask.fn; SY.ask = null; f(); }
      else sfx.tap(1);
      return true;
    }
    if (SY.page === 'main') {
      const bs = syncMainButtons();
      for (let i = 0; i < bs.length; i++) if (inBox(s, 735, BTN_Y[i], (i === 3 ? 260 : 380) + 12, 80)) { pressBtn('sy' + i); bs[i][2](); return true; }
      return false;
    }
    if (SY.page === 'list') {
      const list = (SY.list || []).slice(0, 4), n = list.length;
      for (let i = 0; i < n; i++) {
        const x = 500 + (i - (n - 1) / 2) * 225; if (!inBox(s, x, 360, 210, 326)) continue;
        pressBtn('syC' + i);
        syncContinue(list[i].slot).then(r => {
          if (r === 'choose') { SY.page = 'conflict'; return; }
          SY.page = 'main';
          syncNote(r === 'added' ? 'Café added as ' + chefLabel() + '.' : r === 'pulled' ? 'Brought in the newer backup.' : r === 'synced' || r === 'same' ? 'Now playing ' + chefLabel() + '.' : r === 'conflict' ? 'Both changed. Pick which café to keep.' : "Couldn't bring that café in. Try again soon.");
        });
        return true;
      }
      return false;
    }
    if (SY.page === 'conflict' && SY.cf) {
      for (const [x, keep, id] of [[290, 'device', 'syL'], [710, 'cloud', 'syR']]) if (inBox(s, x, 374 + 138, 274, 76)) {
        pressBtn(id); syncResolve(keep).then(r => { SY.page = 'main'; syncNote(r === 'error' ? "Couldn't save. Check device storage." : r === 'kept' ? "Kept this chef's café. Nothing changed." : r === 'synced' || r === 'cloud' ? 'Done! The other café is a recovery copy.' : 'Kept. It will back up when the cloud is reachable.'); });
        return true;
      }
      return false;
    }
    if (SY.page === 'copies') {
      const list = chefCopies().slice(0, 3);
      for (let i = 0; i < list.length; i++) if (inBox(s, 790, 238 + i * 120, 204, 72)) {
        pressBtn('syC' + i);
        if (SY.copyArm !== list[i].id) { SY.copyArm = list[i].id; return true; }
        SY.copyArm = null; const r = restoreCopy(list[i]); syncNote(r === 'unreadable' ? "That copy can't be opened, so nothing was changed." : r ? 'Brought back. The café from before is a copy now.' : "Couldn't bring it back, so nothing changed. Check device storage."); SY.page = 'main';
        return true;
      }
      return false;
    }
    return false;
  }
};
{ const hud = hudButtons; hudButtons = function () {
  if (screenName !== 'sync') return hud();
  const B = hudB(), m = 14;
  return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => {
    if (SY.ask) { SY.ask = null; return; }
    if (SY.page !== 'main') { SY.page = 'main'; SY.cf = null; return; }
    go(screens[SY.from] && SY.from !== 'sync' ? SY.from : 'title');
  } }];
}; }

/* ---- the grown-up sign-in card (HTML, so the email keyboard works) ---- */
const signEl = document.getElementById('syncSign');
let signEmail = '', signNext = null;
function syncSignIn(then) {
  const go2 = () => {
    signNext = typeof then === 'function' ? then : null;
    document.getElementById('signStep1').classList.remove('hidden'); document.getElementById('signStep2').classList.add('hidden');
    document.getElementById('signMsg').textContent = ''; document.getElementById('signCode').value = '';
    signEl.classList.remove('hidden'); document.getElementById('signEmail').focus();
  };
  // Signing in as someone else while a café waits to back up: say so first.
  const a = SY.meta.acct, n = unsyncedChefs().length;
  if (a && !a.expired && n) return syncAsk('Switch grown-up?', "Some progress hasn't reached the cloud yet. It stays on this device, but it won't go to the other account.", 'Switch anyway', () => { syncSignOut(); go2(); });
  if (a && !a.expired) syncSignOut();
  go2();
}
document.getElementById('signSend').addEventListener('click', async () => {
  const msg = document.getElementById('signMsg'); signEmail = document.getElementById('signEmail').value;
  msg.textContent = 'Sending…';
  try {
    await SY.cloud.requestCode(signEmail);
    document.getElementById('signStep1').classList.add('hidden'); document.getElementById('signStep2').classList.remove('hidden');
    msg.textContent = 'Check your email for a 6-digit code.' + (SY.cloud.test ? ' (Test mode: the code is ' + SY.cloud.testCode + '.)' : '');
    document.getElementById('signCode').focus();
  } catch (e) { msg.textContent = e && e.bad ? "That email doesn't look right." : "Can't reach the cloud right now. Your café is still saved here."; }
});
document.getElementById('signGo').addEventListener('click', async () => {
  const msg = document.getElementById('signMsg');
  try {
    const r = await SY.cloud.verify(signEmail, document.getElementById('signCode').value);
    signEl.classList.add('hidden'); await syncSignedIn(r); syncNote('Signed in.');
    const then = signNext; signNext = null; if (then) then();
  } catch (e) { msg.textContent = e && e.bad ? "That code doesn't match. Check the email and try again." : "Can't reach the cloud right now."; }
});
document.getElementById('signClose').addEventListener('click', () => { signNext = null; signEl.classList.add('hidden'); });
// Temporary way in from the parent area (the main menu button comes with the new navigation).
// The one-time fixes above only write the save when they changed something, so an old save could keep a
// missing flag and be copied again on every start. Store the fixed save once (the copy was taken in b_core.js).
try { const raw = localStorage.getItem(SAVE_KEY); if (raw && needsFix(raw) && SAVE_FLAGS.every(f => save[f])) writeVerified(SAVE_KEY, save); } catch (e) {}
