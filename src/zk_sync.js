/* ---------- Save & Sync: a family key and an encrypted backup ----------
   Guests are the default: every chef's café is saved on this device and nothing else is needed.
   A grown-up (behind the parent gate) can back up a chef's café and continue it on another device.
   The device makes a family key (16 numbers in groups of four; with a grown-up account it is the recovery key) that the
   grown-up writes down and types on the other device. From the key, the device works out two things:
   a lookup id and an AES-GCM key (PBKDF2). Only the lookup id and the encrypted café go to our relay
   (server/backup.js), so the server can't read a save or tie it to a person.
   What syncs: everything in the chef's save except save.settings (sound, comfort, handedness, season, online
   switch), plus the chef's look (animal, colour and what they wear; bought chef items are in the save, save.ward). Kids mode and leaderboard keys stay on the device.
   Rules: a backup only lands if the cloud is still at the version this device last saw (base); if both sides
   changed, the grown-up picks one and the other becomes a recovery copy (keepBackup in b_core.js). Coins and
   unlocks are never merged. "Synced" only shows after the cloud confirms.
   Tests use fakeCloud() (localStorage['pocketcafe.synctest'] = '1'), the same calls answered in this page. */
const SYNC_KEY = 'pocketcafe.sync', SYNC_V = 2;
let syncLabelMemo = { t: 0, v: '' }; // syncStatus() cache, cleared whenever sync state is saved
const CHEF_LOOK = ['kind', 'col', 'hat', 'apron', 'pattern', 'wh', 'wl', 'wf', 'ws', 'wb', 'wn', 'wi', 'wk']; // wh..wk: the wardrobe (zs_wardrobe.js; ws the cheek sticker; wo and wc, the old outfit and fabric, are no longer used)
const chefLook = pr => { const o = {}; for (const k of CHEF_LOOK) if (pr && pr[k] !== undefined && /^[#\w-]{0,24}$/.test(String(pr[k]))) o[k] = pr[k]; return o; };

/* ---- the family key: 16 numbers (Dec 2026) ----
   "4821 0937 5560 2174": 15 random digits and a check digit (Damm), about 50 bits. The check digit catches any one
   wrong number and any two neighbours swapped, so a typo is caught before it reaches the cloud. Spaces, dashes
   and dots are fine. Turning a key into its lookup id takes PBKDF2 with many rounds, so guessing keys is slow even
   for someone holding a copy of the server's database.
   Before it, testers' keys were five words and a number; those still open (typed or kept on a device):
   256 short, kid-safe words (food, animals, nature, things), no two a typo apart, then a number from 100 to 999:
   5 words x 8 bits + 9.8 bits, about 50 bits. Turning a key into its lookup id takes PBKDF2 with many rounds,
   so guessing keys is slow even for someone holding a copy of the server's database. */
const FK_WORDS = ('apple bagel banana basil butter cake cocoa cookie corn cream curry grape gravy honey jam jelly kiwi lemon lime mango maple melon mint muffin noodle ' +
  'olive onion pasta peach pepper pickle pizza popcorn potato pudding radish rice salad salsa soup taco toast tomato waffle almond cashew ginger sugar ' +
  'syrup egg peanut raisin celery squash turnip walnut cracker biscuit cheese pancake cupcake brownie custard fudge caramel toffee bread bunny chick cow ' +
  'crab dog dove duck eagle elk fish fox frog goose hen koala lamb lion llama mouse newt otter owl panda pig pony puppy robin sheep snail swan tiger toad ' +
  'trout turtle wolf zebra camel gecko hippo parrot raven salmon sloth bison badger beetle cricket dolphin donkey finch hamster jaguar lobster moth ' +
  'octopus oyster pelican pigeon rabbit rhino shrimp spider walrus breeze brook cloud comet coral creek daisy dawn dune fern field forest frost garden ' +
  'hill island leaf lily meadow moon moss ocean palm pebble petal planet river shell sky spring stone stream sunset tree tulip valley willow cactus ' +
  'clover oak canyon reef bamboo blossom puddle rainbow pumpkin anchor apron ball balloon banjo basket bike blanket boat bucket button candle castle ' +
  'chair clock crayon crown cup drum flag flute gift glove guitar harp helmet kite ladder lantern map marble paint pencil piano puzzle quilt robot rocket ' +
  'ruler scarf scooter shovel slide sock spoon sled swing table teapot tent ticket trumpet tuba violin wagon wheel whistle window zipper train tractor ' +
  'bridge tower igloo jacket kettle ribbon saddle sandal stamp sticker magnet compass feather bubble amber gold green jade').split(' ');
const FK_N = 5, FK_ITER = 250000, FK_SALT = 'pocket-cafe family key v1', FK_EXAMPLE = '4821 0937 5560 2174', FK_OLD_EXAMPLE = 'apple tiger cloud kite moon 482';
// Damm check digit: one table, no weights
const DAMM = ['0317598642', '7092154863', '4206871359', '1750983426', '6123045978', '3674209581', '5869720134', '8945362017', '9438617205', '2581436790'];
const dammOf = ds => { let c = 0; for (const d of ds) c = +DAMM[c][+d]; return c; };
const fkGroups = ds => ds.match(/.{4}/g).join(' ');
function makeFamilyKey() {
  let ds = '';
  while (ds.length < 15) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 250 && ds.length < 15) ds += b % 10; // no bias
  const k = fkGroups(ds + dammOf(ds));
  return k === FK_EXAMPLE ? makeFamilyKey() : k;
}
function editDist1(a, b) { // one letter wrong, missing, extra, or two letters swapped
  if (a === b) return true; const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
// Whatever the grown-up typed (spaces, dashes, dots) -> the key, or what to fix.
function readFamilyKey(text) {
  const raw = String(text || '');
  if (!/[a-z]/i.test(raw)) {
    const ds = raw.replace(/\D/g, '');
    if (ds.length !== 16) return { err: 'A family key is 16 numbers, like "' + FK_EXAMPLE + '". ' + (ds.length ? `That's ${ds.length}.` : '') };
    const key = fkGroups(ds);
    if (key === FK_EXAMPLE) return { err: "That's the example. Type the key your family wrote down." }; // or everyone who copies it shares one backup
    if (dammOf(ds) !== 0) return { err: "One of the numbers doesn't look right. Check each group of four." };
    return { key };
  }
  return readWordKey(raw);
}
// Testers' keys from before Dec 2026: capitals, commas, dashes and one small typo per word are fine.
function readWordKey(text) {
  const t = String(text || '').toLowerCase().replace(/([a-z])(\d)/g, '$1 $2').replace(/(\d)([a-z])/g, '$1 $2').split(/[^a-z0-9]+/).filter(Boolean);
  if (t.length !== FK_N + 1 || !/^[1-9]\d\d$/.test(t[FK_N])) return { err: 'A family key is 16 numbers, like "' + FK_EXAMPLE + '".' };
  const words = [];
  for (let i = 0; i < FK_N; i++) {
    if (FK_WORDS.includes(t[i])) { words.push(t[i]); continue; }
    const near = FK_WORDS.filter(w => editDist1(t[i], w));
    if (near.length !== 1) return { err: `Word ${i + 1} doesn't look right. Check its spelling.` };
    words.push(near[0]);
  }
  const key = words.join(' ') + ' ' + t[FK_N];
  if (key === FK_OLD_EXAMPLE) return { err: "That's the example. Type the key your family wrote down." };
  return { key };
}
const fkLabel = k => { const p = String(k || '').split(' '); return p.length > 2 ? p[0] + ' … ' + p[p.length - 1] : ''; };
const toHex = a => Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
function toB64(a) { let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// key -> { lid: the lookup id the server sees, ek: the encryption key, which never leaves this device }
async function familyKeyParts(key) {
  if (!window.crypto || !crypto.subtle) throw { nocrypto: true };
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(key), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(FK_SALT), iterations: FK_ITER }, base, 512));
  return { lid: toHex(bits.subarray(0, 32)), ek: toB64(bits.subarray(32)) };
}
const aesMemo = new Map();
function aesOf(acct) {
  if (!aesMemo.has(acct.ek)) aesMemo.set(acct.ek, crypto.subtle.importKey('raw', fromB64(acct.ek), 'AES-GCM', false, ['encrypt', 'decrypt']));
  return aesMemo.get(acct.ek);
}
// Encrypted text: base64 of a fresh 12-byte IV and the AES-GCM result. The slot and part are bound in, so the
// server can't swap one café's data for another's.
async function seal(acct, obj, tag) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(tag) }, await aesOf(acct), new TextEncoder().encode(JSON.stringify(obj))));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return toB64(out);
}
async function unseal(acct, b64, tag) {
  try {
    const a = fromB64(b64);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.subarray(0, 12), additionalData: new TextEncoder().encode(tag) }, await aesOf(acct), a.subarray(12));
    return JSON.parse(new TextDecoder().decode(pt));
  } catch (e) { throw { bad: 'key' }; }
}
const syncSlotId = () => toHex(crypto.getRandomValues(new Uint8Array(6)));

/* ---- the cloud: the same calls for the real relay and the pretend one ----
   Every call is async and can fail with {offline}, {bad}, {full} or {conflict, ver}.
   send(request) talks to POST /backup on the relay (or the pretend server in tests). */
function familyCloud(send, test) {
  const api = {
    test, online: true,
    async list(a) {
      const r = await send({ op: 'list', id: a.lid }), out = [];
      for (const c of r.slots || []) { try { const h = await unseal(a, c.head, 'head:' + c.slot); out.push({ slot: c.slot, ver: c.ver, at: h.at, chef: h.chef, sum: h.sum }); } catch (e) {} }
      return out.sort((x, y) => y.at - x.at);
    },
    async head(a, slot) { const r = await send({ op: 'head', id: a.lid, slot }); return r.ver ? { slot, ver: r.ver } : null; },
    async pull(a, slot) {
      const r = await send({ op: 'pull', id: a.lid, slot }), h = await unseal(a, r.head, 'head:' + slot);
      return { slot, ver: r.ver, at: h.at, chef: h.chef, sum: h.sum, data: await unseal(a, r.body, 'body:' + slot) };
    },
    async push(a, slot, base, p) {
      const head = await seal(a, { at: p.at, chef: p.chef, sum: p.sum }, 'head:' + slot), body = await seal(a, p.data, 'body:' + slot);
      const r = await send({ op: 'push', id: a.lid, slot, base, head, body }); return { slot, ver: r.ver };
    },
    async wipe(a) { return send({ op: 'wipe', id: a.lid }); }
  };
  return api;
}
// The real one: our own relay on Fly.io (the same address as Online Clash; tests point it at a local relay).
const syncURL = () => onlineURL().replace(/^ws/, 'http') + '/backup';
async function httpSend(req) {
  let res, o = {};
  try {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
    res = await fetch(syncURL(), { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(req), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ac.signal });
    clearTimeout(t); o = await res.json();
  } catch (e) { throw { offline: true }; } // no internet, or a relay without backups yet: keep it here and try later
  if (res.ok) return o;
  if (res.status === 409) throw { conflict: true, ver: o.ver | 0 };
  if (o.error === 'gone') throw { bad: 'gone' };
  if (o.error === 'full') throw { full: true };
  if (res.status === 400 || res.status === 413) throw { bad: o.error || 'bad' };
  throw { offline: true }; // busy or slow down: try again later
}
// The pretend one: the relay's rules, in this page's memory.
function fakeCloud() {
  const rows = {};
  const handle = m => {
    const k = rows[m.id] || (rows[m.id] = {});
    if (m.op === 'list') return { slots: Object.entries(k).map(([slot, c]) => ({ slot, ver: c.ver, head: c.head })) };
    if (m.op === 'wipe') { const n = Object.keys(k).length; delete rows[m.id]; return { removed: n }; }
    const c = k[m.slot];
    if (m.op === 'head') return { ver: c ? c.ver : 0 };
    if (m.op === 'pull') { if (!c) throw { bad: 'gone' }; return { ver: c.ver, head: c.head, body: c.body }; }
    if (m.op === 'push') {
      const ver = c ? c.ver : 0; if (m.base !== ver) throw { conflict: true, ver }; // never let an older device write over a newer backup
      if (!c && Object.keys(k).length >= 8) throw { full: true };
      k[m.slot] = { ver: ver + 1, head: m.head, body: m.body }; return { ver: ver + 1 };
    }
    throw { bad: 'bad' };
  };
  const api = familyCloud(async m => { await new Promise(r => setTimeout(r, 30)); if (!api.online) throw { offline: true }; return handle(JSON.parse(JSON.stringify(m))); }, true);
  // tests: copy the cloud between two pages to act as one shared server
  api.export = () => JSON.stringify(rows);
  api.import = j => { const o = JSON.parse(j); for (const k of Object.keys(rows)) delete rows[k]; Object.assign(rows, o); };
  return api;
}

/* ---- local sync state (never part of a save, never synced) ----
   acct: the family key on this device {id, key, lid, ek} or null. id names the key in links; key is the words,
   kept so a grown-up can look it up again here (behind the parent gate).
   chefs[profile id]: { at: last played, link: { acct, slot, base (cloud version last seen), hash (what the cloud
   confirmed), err, conflict, behind } }. A link only counts while its own key is on the device. */
function readSyncMeta() {
  try { const m = JSON.parse(localStorage.getItem(SYNC_KEY)); if (m && m.v === SYNC_V && m.chefs && typeof m.chefs === 'object') return m; } catch (e) {}
  return { v: SYNC_V, acct: null, chefs: {} }; // stage 1 (v1) only ever held the pretend cloud: start fresh
}
const SY = { meta: readSyncMeta(), cloud: localStorage.getItem('pocketcafe.synctest') === '1' ? fakeCloud() : familyCloud(httpSend, false),
  page: 'main', from: 'title', adult: false, busy: 0, list: null, listErr: '', cf: null, ask: null, note: '', noteT: 0, copyArm: null,
  memo: { raw: null, h: '' }, pushT: 0, retryT: 0 };
const saveSyncMeta = () => { syncLabelMemo.t = 0; try { localStorage.setItem(SYNC_KEY, JSON.stringify(SY.meta)); } catch (e) {} };
const curChefId = () => PROF.list[PROF.cur].id;
const chefMeta = id => SY.meta.chefs[id] || (SY.meta.chefs[id] = {});
function chefLink(id = curChefId()) { const L = SY.meta.chefs[id]?.link, a = SY.meta.acct; return a && L && L.acct === a.id ? L : null; }
// No free text leaves the device. The game has no place where a child types, so a save holds only the game's
// own ids, numbers and colours; anything with spaces or odd characters (a hand-edited save code) stays here.
function scrubText(v) {
  if (typeof v === 'string') return v.length <= 400 && /^[\x21-\x7e]*$/.test(v) ? v : undefined;
  if (Array.isArray(v)) return v.map(scrubText).filter(x => x !== undefined);
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) { const x = scrubText(v[k]); if (x !== undefined && scrubText(k) !== undefined) o[k] = x; } return o; }
  return v;
}
// The café part of a save: everything but the device's own settings.
const syncPart = s => { const o = { ...s }; delete o.settings; return scrubText(o); };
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
  if (L.err || L.behind || storedHash(profKey(id)) !== L.hash) return 'pending';
  return 'synced';
}
const SYNC_LABELS = { guest: 'Saved on this device', pending: 'Saved on this device · Sync pending', conflict: 'Saved on this device · Pick a save', synced: 'Synced' };
// Cheap enough to call every frame (the main menu shows it): worked out at most twice a second.
function syncStatus() {
  const now = performance.now(); if (now - syncLabelMemo.t < 500 && syncLabelMemo.v) return syncLabelMemo.v;
  let v; try { v = SYNC_LABELS[syncState()]; } catch (e) { v = SYNC_LABELS.guest; }
  syncLabelMemo = { t: now, v }; return v;
}
// Chefs on this device whose newest progress hasn't reached the family key's backup yet.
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
  if (L) { L.err = e && e.offline ? 'offline' : 'error'; saveSyncMeta(); }
  clearTimeout(SY.retryT); SY.retryT = setTimeout(() => syncPush(), 20000); // keep trying; the save is safe here
  return 'offline';
}
// This café's backup was deleted (from another device): it stays here as a guest café, and isn't made again.
function syncGone(id) {
  const m = chefMeta(id); delete m.link; saveSyncMeta(); SY.list = null;
  if (id === curChefId()) syncNote("This café's backup was deleted. It's saved on this device.");
  return 'gone';
}
const payloadOf = (id, raw) => { const data = syncPart(JSON.parse(raw)), pr = PROF.list.find(p => p.id === id); return { at: chefMeta(id).at || Date.now(), chef: chefLook(pr), sum: cafeSum(data), data }; };

// Send this chef's café if it changed. Returns 'synced', 'same', 'offline', 'conflict', 'gone', 'full' or 'guest'.
function syncPush(id = curChefId()) {
  return syncRun(async () => {
    const L = chefLink(id); if (!L) return 'guest';
    if (L.conflict) return 'conflict';
    const key = profKey(id), raw = localStorage.getItem(key); if (raw == null) return 'same';
    const h = storedHash(key); if (h === L.hash && !L.err && !L.behind) return 'same';
    if (L.behind) return syncCheckNow(id);
    return pushNow(id);
  });
}
// Only swap a newer backup in where nothing is mid-game.
const syncSafeNow = () => ['title', 'sync', 'chefs'].includes(screenName);
// Compare this chef with its backup: send ours, bring a newer one in, or ask the grown-up.
function syncCheck(id = curChefId()) { return syncRun(() => syncCheckNow(id)); }
async function syncCheckNow(id) {
  const L = chefLink(id), acct = SY.meta.acct; if (!L) return 'guest'; if (L.conflict) return 'conflict';
  let head;
  try { head = await SY.cloud.head(acct, L.slot); } catch (e) { return cloudFail(L, e); }
  const key = profKey(id), dirty = storedHash(key) !== L.hash;
  if (!head) return L.base > 0 ? syncGone(id) : pushNow(id); // never landed yet: send it now
  if (head.ver === L.base) { L.behind = false; saveSyncMeta(); return dirty || L.err ? pushNow(id) : 'same'; }
  if (head.ver < L.base) { L.base = head.ver; saveSyncMeta(); return pushNow(id); }
  if (dirty) { L.conflict = true; L.behind = false; saveSyncMeta(); return 'conflict'; } // both changed: a grown-up picks
  if (id !== curChefId() || !syncSafeNow()) { L.behind = true; saveSyncMeta(); return 'behind'; }
  let full; try { full = await SY.cloud.pull(acct, L.slot); } catch (e) { return e && e.bad === 'gone' ? syncGone(id) : cloudFail(L, e); }
  if (storedHash(key) !== L.hash || !syncSafeNow()) { L.behind = true; saveSyncMeta(); return 'behind'; } // played meanwhile
  if (!adoptCloud(id, full, 'cloud')) return 'error';
  syncNote('Brought in the newer backup');
  return 'pulled';
}
async function pushNow(id) {
  const L = chefLink(id), acct = SY.meta.acct, key = profKey(id), raw = localStorage.getItem(key), h = storedHash(key);
  if (!L || raw == null) return 'guest';
  try { const r = await SY.cloud.push(acct, L.slot, L.base, payloadOf(id, raw)); L.base = r.ver; L.hash = h; L.err = null; L.behind = false; saveSyncMeta(); return 'synced'; }
  catch (e) {
    if (e && e.conflict) {
      if (e.ver === 0 && L.base > 0) return syncGone(id);
      L.conflict = true; L.err = null; saveSyncMeta(); return 'conflict';
    }
    if (e && e.full) { delete chefMeta(id).link; saveSyncMeta(); return 'full'; }
    return cloudFail(L, e);
  }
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
// Put a family key on this device (made here, or typed from another device).
async function syncUseKey(key) {
  const parts = await familyKeyParts(key);
  SY.meta.acct = { id: parts.lid.slice(0, 16), key, lid: parts.lid, ek: parts.ek }; SY.list = null; saveSyncMeta();
  return SY.meta.acct;
}
// Back up the current chef: a new café on the family key, or a sync if it's already linked.
// The link is made first, so a backup that can't reach the cloud yet keeps trying by itself.
async function syncBackUp() {
  const id = curChefId(), acct = SY.meta.acct; if (!acct) return 'guest';
  if (chefLink(id)) return syncPush(id).then(r => (r === 'same' ? 'synced' : r));
  if (!persist()) return 'error';
  chefMeta(id).link = { acct: acct.id, slot: syncSlotId(), base: 0, hash: '', err: null }; saveSyncMeta(); SY.list = null;
  return syncPush(id);
}
async function syncLoadList() {
  const acct = SY.meta.acct; SY.list = null; SY.listErr = '';
  if (!acct) return null;
  try { SY.list = await SY.cloud.list(acct); }
  catch (e) { SY.listErr = "Can't reach the cloud right now. Every café is still saved on this device."; }
  return SY.list;
}
// The chef on this device that already holds a cloud café (by key and slot), if any.
const chefOfSlot = slot => PROF.list.findIndex(p => { const L = chefLink(p.id); return L && L.slot === slot; });
// "Continue my café": never writes over a chef's progress without the chooser.
async function syncContinue(slot) {
  const acct = SY.meta.acct; if (!acct) return 'guest';
  const here = chefOfSlot(slot);
  if (here >= 0) { if (here !== PROF.cur && !switchChef(here)) return 'error'; return syncCheck(); }
  let full; try { full = await SY.cloud.pull(acct, slot); } catch (e) { return cloudFail(null, e); }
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
  let full; try { full = await SY.cloud.pull(acct, L.slot); } catch (e) { return e && e.bad === 'gone' ? syncGone(curChefId()) : cloudFail(L, e); }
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
// "Forget this key on this device": saves stay. Links stay too, but only count when the same key is typed again.
function syncForget() {
  if (!SY.meta.acct) return;
  SY.meta.acct = null; SY.list = null; SY.cf = null; saveSyncMeta();
}
// "Delete this backup": every café on this family key leaves the cloud. Every café stays on this device.
function syncDelete() {
  return syncRun(async () => {
    const acct = SY.meta.acct; if (!acct) return 'guest';
    try { await SY.cloud.wipe(acct); } catch (e) { return 'offline'; }
    for (const m of Object.values(SY.meta.chefs)) if (m.link && m.link.acct === acct.id) delete m.link;
    syncForget(); return 'deleted';
  });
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
// no: null for a card with one button (the sign-in summary); nofn runs when the grown-up says no
function syncAsk(title, text, yes, fn, no = 'Not now', nofn = null) { SY.ask = { title, text, yes, fn, no, nofn }; }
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
  softShadow(-180, -180, 360, 370, 30, 10, 5, 0.22, 4); rr(-180, -180, 360, 370, 30); fs('#fffaf2', 4, '#c98b6a'); stitch(-170, -170, 340, 350, 24);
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
// The released game talks to our relay; tests use the pretend cloud (localStorage['pocketcafe.synctest'] = '1').
const syncCloudOn = () => !SY.cloud.test || localStorage.getItem('pocketcafe.synctest') === '1';
const CANT_REACH = "Can't reach the cloud. Saved here, and it will keep trying.";
function syncMainButtons() {
  const a = SY.meta.acct, st = syncState(), out = [];
  if (!syncCloudOn()) return [['Recovery copies', '#9a7ad0', () => syncAdult(() => { SY.page = 'copies'; SY.copyArm = null; })]];
  if (st === 'conflict') out.push(['Choose a save', '#e8843a', () => syncAdult(() => syncOpenConflict().then(r => { if (r === 'choose') SY.page = 'conflict'; else if (r !== 'gone') syncNote("Can't reach the cloud. Try again soon."); }))]);
  else if (a && chefLink()) out.push(['Sync now', '#32996e', () => syncAdult(() => syncCheck().then(r => { if (r !== 'gone') syncNote(r === 'conflict' ? 'Both changed. Pick which café to keep.' : syncState() === 'synced' ? 'Synced!' : CANT_REACH); }))]);
  else out.push(['Back up this café', '#32996e', () => syncAdult(() => (SY.meta.acct ? doBackUp() : keyCard('new', doBackUp)))]);
  out.push(['Continue my café', '#3b8fd0', () => syncAdult(() => (SY.meta.acct ? openList() : keyCard('type', openList)))]);
  out.push(['Recovery copies', '#9a7ad0', () => syncAdult(() => { SY.page = 'copies'; SY.copyArm = null; })]);
  if (a) out.push(['Family key', '#c96a5a', () => syncAdult(() => { SY.page = 'key'; })]);
  return out;
}
const doBackUp = () => syncBackUp().then(r => syncNote(r === 'synced' ? 'Backed up! Synced.' : r === 'conflict' ? 'Both changed. Pick which café to keep.'
  : r === 'full' ? 'This family key already holds 8 cafés.' : r === 'error' ? "Couldn't save here. Check device storage." : CANT_REACH));
function openList() { SY.page = 'list'; syncLoadList(); }
// The "Family key" page: show it again, forget it here, or delete the backup.
const KEY_BTNS = [
  ['Show the family key', '#3b8fd0', () => keyCard('show')],
  ['Forget this key on this device', '#9a8070', () => askForget()],
  ['Delete this backup', '#c96a5a', () => askDelete()]];
function askForget() {
  const n = unsyncedChefs().length;
  syncAsk('Forget this key here?', (n ? `${n === 1 ? 'One chef has' : n + ' chefs have'} progress that hasn't reached the backup yet. It stays saved on this device, but it won't be backed up until the key is typed again. ` : 'Every café stays saved on this device. ')
    + 'The backup stays in the cloud for your other devices.', n ? 'Forget anyway' : 'Forget it', () => { syncForget(); SY.page = 'main'; syncNote('Forgot the family key. Every café is still on this device.'); });
}
function askDelete() {
  syncAsk('Delete this backup?', 'Every café backed up with this family key is removed from the cloud for good. They all stay saved on the devices that have them.',
    'Delete it', () => syncDelete().then(r => { if (r === 'deleted') { SY.page = 'main'; syncNote('Backup deleted. Every café is still on this device.'); } else syncNote("Can't reach the cloud, so nothing was deleted. Try again soon."); }));
}
// The main page's buttons and the note under them make one group, centred on the chef card (158 to 558).
// (STYLE-GUIDE 4.1) Tap areas are 88 tall and SP.m apart; the note is TY.min on two lines.
// (layout audit) the first button SP.l under the text above it, rows 104 apart; the Account page uses the same rows
const KEY_Y = [272, 376, 480];
const syBtnY = (i, n) => Math.max(146, 358 - (n * 88 + (n - 1) * SP.m + SP.m + 50) / 2) + 44 + i * (88 + SP.m), syNoteY = n => syBtnY(n - 1, n) + 44 + SP.m + 25;
screens.sync = {
  enter() { Snd.setMood('menu'); SY.page = 'main'; SY.ask = null; SY.cf = null; SY.adult = false; SY.note = ''; if (SY.meta.acct && chefLink()) syncCheck(); },
  update(dt) { for (const id of ['sy0', 'sy1', 'sy2', 'sy3', 'syK0', 'syK1', 'syK2', 'syL', 'syR', 'syY', 'syN', 'syC0', 'syC1', 'syC2', 'syC3']) bS(id).update(dt); },
  draw() {
    drawMapBg(false);
    menuTitle('Save & Sync');
    const a = SY.meta.acct, noteOn = SY.note && T - SY.noteT < 5;
    fittedLabel(noteOn ? SY.note : ACC.meta ? 'Signed in: ' + maskEmail(ACC.meta.email) : a ? 'Family key on this device: ' + fkLabel(a.key) : 'Playing as a guest', 500, 128, 760, 22, noteOn ? '#2f7d58' : '#8a5a4a', 700);
    if (acctOn() && !SY.ask) cafeButton(hdrRight() - 104, HDR.y, 204, 'Account', '#8a62b8', HDR.h + 8);
    if (ACC.summary && !SY.ask) acctSummary();
    if (SY.page === 'main') this.drawMain();
    else if (SY.page === 'list') this.drawList();
    else if (SY.page === 'conflict' && SY.cf) {
      cafeCard(290, 374, SY.cf.local, 'On this device', 'Keep this one', 'syL');
      cafeCard(710, 374, SY.cf.cloud, 'In the backup', 'Keep this one', 'syR');
      fittedLabel(SY.cf.why === 'continue' ? 'All 4 chef spots are taken, so pick one café for ' + chefLabel() + '.' : 'Both changed since the last sync. Pick the café to keep.', 500, 166, 860, TY.min, INK, 700);
      fittedLabel('The other one is kept as a recovery copy, so nothing is lost.', 500, 584, 860, TY.min, '#8a5a4a', 600);
    } else if (SY.page === 'copies') this.drawCopies();
    else if (SY.page === 'key') this.drawKey();
    else if (SY.page === 'account') this.drawAccount();
    if (!syncCloudOn()) fittedLabel('Backing up to another device is coming soon.', 500, 584, 800, TY.min, '#a07a6a', 600);
    else if (SY.cloud.test) fittedLabel('Test mode: the cloud is pretend. Nothing leaves this device.', 500, 584, 800, TY.min, '#a07a6a', 600);
    else if (SY.page === 'main' && !SY.ask) fittedLabel(ACC.meta ? "Backups are locked with your password. We can't read them." : "Backups are locked with your family key. We can't read them.", 500, 584, 800, TY.min, '#a07a6a', 600);
    if (SY.ask) {
      ctx.fillStyle = 'rgba(70,36,30,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
      drawCard(600, 330); fittedLabel(SY.ask.title, 500, 205, 520, 32, '#923853');
      syWrap(SY.ask.text, 500, 258, 520, TY.min, INK);
      if (SY.ask.no) { ctx.save(); ctx.translate(374, 430); ctx.scale(bS('syN').v, bS('syN').v); cafeButton(0, 0, 220, SY.ask.no, '#9a8070', 62); ctx.restore(); }
      ctx.save(); ctx.translate(SY.ask.no ? 626 : 500, 430); ctx.scale(bS('syY').v, bS('syY').v); cafeButton(0, 0, 220, SY.ask.yes, SY.ask.no ? '#c96a5a' : '#32996e', 62); ctx.restore();
    }
    drawParts();
  },
  drawMain() {
    const pr = PROF.list[PROF.cur], st = syncState();
    softShadow(70, 158, 410, 400, 32, 10, 5, 0.22, 4); rr(70, 158, 410, 400, 32); fs('#fffaf2', 4, '#c98b6a'); stitch(80, 168, 390, 380, 26);
    dressedChef(pr, 275, 246, 46);
    fittedLabel(chefLabel(), 275, 330, 360, 24, INK);
    statusBadge(st, 275, 384, 340);
    const why = { guest: SY.meta.acct ? "This café isn't backed up yet. A grown-up can back it up to continue on another device." : "This café is saved on this phone or tablet. It won't follow you to a new device unless a grown-up backs it up.",
      pending: "Saved here. It will reach the cloud when there's internet.",
      conflict: 'This device and the backup both changed. A grown-up picks which café to keep.', synced: 'Saved here and backed up. It can continue on another device.' }[st];
    syWrap(why, 275, 446, 370, TY.min);
    syncMainButtons().forEach(([label, col], i, a) => { const y = syBtnY(i, a.length), k = bS('sy' + i).v; ctx.save(); ctx.translate(735, y); ctx.scale(k, k); cafeButton(0, 0, i === 3 ? 260 : 380, label, col, i === 3 ? 60 : 68); ctx.restore(); });
    // (with four buttons there's no room above the footer line, which says the more important thing)
    if (syncMainButtons().length < 4) wrapLabel('Sound, controls and left-hand layout stay on each device.', 735, syNoteY(syncMainButtons().length), 420, TY.min, '#8a5a4a', 600, 2, 25);
  },
  drawList() {
    fittedLabel('Pick a café to continue on this device', 500, 166, 760, 22, INK, 700);
    if (!SY.list) { syWrap(SY.listErr || 'Looking in the cloud…', 500, 330, 640, 24, INK); return; }
    if (!SY.list.length) { syWrap('No cafés are backed up with this family key yet. Check each word, or on the other device tap "Back up this café".', 500, 320, 640, 24, INK); return; }
    SY.list.slice(0, 4).forEach((c, i) => {
      const n = Math.min(4, SY.list.length), x = 500 + (i - (n - 1) / 2) * 225, y = 360, k = bS('syC' + i).v, here = chefOfSlot(c.slot);
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      softShadow(-102, -160, 204, 320, 26, 10, 5, 0.22, 4); rr(-102, -160, 204, 320, 26); fs(here === PROF.cur ? '#fff1c8' : '#fffaf2', 4, here === PROF.cur ? '#ffb020' : '#c98b6a');
      dressedChef({ kind: 'bunny', col: '#fff3f6', ...c.chef }, 0, -92, 38);
      fittedLabel(SHOP_NAME(c.sum.cafe) || 'Bakery', 0, -12, 186, TY.min, INK); fittedLabel('Level ' + c.sum.level, 0, 16, 186, TY.min, INK, 600);
      starIcon(-52, 50, 13, true); fittedLabel(String(c.sum.stars), -20, 51, 48, TY.min, INK); coinIcon(24, 50, 13); fittedLabel(String(c.sum.coins), 64, 51, 66, TY.min, INK);
      fittedLabel(syncWhen(c.at), 0, 86, 186, TY.min, '#8a5a4a', 600);
      fittedLabel(here >= 0 ? 'On this device' : 'Continue', 0, 128, 170, 22, here >= 0 ? '#8a5a4a' : '#2f7d58', 700);
      ctx.restore();
    });
  },
  drawKey() {
    const a = SY.meta.acct; if (!a) { SY.page = 'main'; return; }
    fittedLabel('Family key', 500, 172, 760, 26, '#923853', 700);
    fittedLabel('It opens this backup on any phone or tablet. Keep it written down somewhere safe.', 500, 204, 900, TY.min, '#8a5a4a', 600); // one line, like the Account page
    KEY_BTNS.forEach(([label, col], i) => { const k = bS('syK' + i).v; ctx.save(); ctx.translate(500, KEY_Y[i]); ctx.scale(k, k); cafeButton(0, 0, 460, label, col, 68); ctx.restore(); });
    fittedLabel('Forgetting keeps the backup. Deleting removes it from the cloud.', 500, 548, 800, TY.min, '#8a5a4a', 600);
  },
  drawCopies() {
    const list = chefCopies().slice(0, 3);
    fittedLabel('Recovery copies of ' + chefLabel(), 500, 166, 760, 22, INK, 700);
    if (!list.length) { syWrap('No copies yet. One is kept here before a game update, a backup coming in, or a sync choice.', 500, 320, 640, 24, INK); return; }
    list.forEach((b, i) => {
      let sum; try { sum = cafeSum(JSON.parse(b.raw)); } catch (e) { sum = { stars: 0, coins: 0, cafe: 'bakery', level: 1 }; }
      const y = 240 + i * 120, k = bS('syC' + i).v; ctx.save(); ctx.translate(500, y); ctx.scale(k, k);
      softShadow(-400, -50, 800, 100, 26, 8, 4, 0.2, 4); rr(-400, -50, 800, 100, 26); fs('#fffaf2', 4, '#c98b6a');
      fittedLabel(COPY_WHY[b.why] || 'A copy', -200, -16, 360, TY.min, INK); fittedLabel(syncWhen(b.at), -200, 16, 360, TY.min, '#8a5a4a', 600);
      fittedLabel(sumLine(sum), 70, -14, 220, TY.min, INK, 600); starIcon(14, 18, 12, true); fittedLabel(String(sum.stars), 46, 19, 44, TY.min, INK); coinIcon(88, 18, 12); fittedLabel(String(sum.coins), 128, 19, 64, TY.min, INK);
      cafeButton(290, -2, 190, SY.copyArm === b.id ? 'Tap again' : 'Bring back', SY.copyArm === b.id ? '#e8843a' : '#32996e', 58);
      ctx.restore();
    });
    fittedLabel("Bringing a copy back keeps the chef's current café as a copy too.", 500, 584, 800, TY.min, '#8a5a4a', 600);
  },
  down(p) {
    const s = p.s;
    if (SY.ask) {
      if (SY.ask.no && inBox(s, 374, 430, 236, 88)) { pressBtn('syN'); const f = SY.ask.nofn; SY.ask = null; if (f) f(); }
      else if (inBox(s, SY.ask.no ? 626 : 500, 430, 236, 88)) { pressBtn('syY'); const f = SY.ask.fn; SY.ask = null; if (f) f(); }
      else sfx.tap(1);
      return true;
    }
    if (acctOn() && inBox(s, hdrRight() - 104, HDR.y, 212, 88)) { pressBtn('syA'); syncAdult(() => (ACC.meta ? (SY.page = 'account') : acctCard('signin'))); return true; }
    if (SY.page === 'account') return acctDown(s);
    if (SY.page === 'main') {
      const bs = syncMainButtons();
      for (let i = 0; i < bs.length; i++) if (inBox(s, 735, syBtnY(i, bs.length), (i === 3 ? 260 : 380) + 12, 88)) { pressBtn('sy' + i); bs[i][2](); return true; }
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
      for (const [x, keep, id] of [[290, 'device', 'syL'], [710, 'cloud', 'syR']]) if (inBox(s, x, 374 + 138, 274, 88)) {
        pressBtn(id); syncResolve(keep).then(r => { SY.page = 'main'; syncNote(r === 'error' ? "Couldn't save. Check device storage." : r === 'kept' ? "Kept this chef's café. Nothing changed." : r === 'synced' || r === 'cloud' ? 'Done! The other café is a recovery copy.' : 'Kept. It will back up when the cloud is reachable.'); });
        return true;
      }
      return false;
    }
    if (SY.page === 'key') {
      for (let i = 0; i < KEY_BTNS.length; i++) if (inBox(s, 500, KEY_Y[i], 472, 88)) { pressBtn('syK' + i); KEY_BTNS[i][2](); return true; }
      return false;
    }
    if (SY.page === 'copies') {
      const list = chefCopies().slice(0, 3);
      for (let i = 0; i < list.length; i++) if (inBox(s, 790, 238 + i * 120, 204, 88)) {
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
    if (SY.ask) { const f = SY.ask.nofn; SY.ask = null; if (f) f(); return; }
    if (SY.page !== 'main') { SY.page = 'main'; SY.cf = null; return; }
    go(screens[SY.from] && SY.from !== 'sync' ? SY.from : 'title');
  } }];
}; }

/* ---- the family key card (HTML, so the keyboard, copying and big readable text work) ----
   'new': make a key and show it to write down. 'type': type a key from another device ('join' when backing up
   into a key the family already has). 'show': this device's key again. */
const keyEl = document.getElementById('syncKey'), keyMsg = document.getElementById('fkMsg'), keyIn = document.getElementById('fkInput');
let keyNext = null, keyMade = '', keyMode = '', keyBusy = false;
function keyCard(mode, then) {
  keyNext = typeof then === 'function' ? then : null; keyMode = mode; keyBusy = false; keyMsg.textContent = '';
  if (mode === 'new') keyMade = makeFamilyKey();
  const show = mode === 'new' || mode === 'show' || mode === 'recovery';
  document.getElementById('fkShow').classList.toggle('hidden', !show); document.getElementById('fkType').classList.toggle('hidden', show);
  document.getElementById('fkTitle').textContent = mode === 'new' ? 'Your new family key' : mode === 'show' ? 'Your family key' : mode === 'recovery' ? 'Your recovery key' : 'Type your family key';
  // 'recovery': the same family key, shown once at sign-up (and on the Account page) as the account's recovery key
  document.getElementById('fkWhy').textContent = mode === 'recovery'
    ? "Keep this somewhere safe. Anyone with it can get into this account. If you forget your password, it gets your cafés back: we can't."
    : show
    ? "Write this down and keep it safe. You'll type it on another phone or tablet to continue. It's the only way back in: we can't send it to you or reset it."
    : '16 numbers, made when a café was first backed up. Find it on that device: Save & Sync, Family key, Show the family key.';
  document.getElementById('fkWords').textContent = mode === 'show' || mode === 'recovery' ? SY.meta.acct.key : keyMade;
  document.getElementById('fkDone').textContent = mode === 'new' || mode === 'recovery' ? 'I wrote it down' : 'Done';
  document.getElementById('fkHave').classList.toggle('hidden', mode !== 'new');
  keyIn.value = '';
  keyEl.classList.remove('hidden');
  if (!show) keyIn.focus();
}
const keyClose = () => { keyEl.classList.add('hidden'); keyMade = ''; keyIn.value = ''; };
// Make the key this device's, then carry on (back up, or open the list).
async function keyAccept(key, mustExist) {
  if (keyBusy) return; keyBusy = true; keyMsg.textContent = 'Opening…';
  try {
    if (mustExist) { // joining a family's key: check it holds a café, so a typo doesn't start a new backup by mistake
      const parts = await familyKeyParts(key), list = await SY.cloud.list(parts);
      if (!list.length) { keyMsg.textContent = 'No cafés are backed up with this key. Check each word and try again.'; keyBusy = false; return; }
    }
    await syncUseKey(key);
  } catch (e) {
    keyMsg.textContent = e && e.nocrypto ? "This browser can't open family keys." : "Can't reach the cloud right now. Your café is still saved here.";
    keyBusy = false; return;
  }
  keyClose(); syncNote('The family key is on this device.');
  const then = keyNext; keyNext = null; if (then) then();
}
document.getElementById('fkDone').addEventListener('click', () => { if (keyMode === 'new') keyAccept(keyMade, false); else { const then = keyNext; keyNext = null; keyClose(); if (then) then(); } });
document.getElementById('fkCopy').addEventListener('click', async () => {
  const el = document.getElementById('fkWords'); let ok = false;
  try { await navigator.clipboard.writeText(el.textContent); ok = true; } catch (e) {
    try { const r = document.createRange(); r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); ok = document.execCommand('copy'); } catch (e2) {}
  }
  keyMsg.textContent = ok ? 'Copied. Paste it somewhere safe, like your notes.' : 'Press on the words to select and copy them.';
});
// A family that already has a key: type it, and this café is backed up there too.
document.getElementById('fkHave').addEventListener('click', () => { keyCard('type', keyNext); keyMode = 'join'; });
document.getElementById('fkGo').addEventListener('click', () => {
  const r = readFamilyKey(keyIn.value);
  if (r.err) { keyMsg.textContent = r.err; return; }
  keyAccept(r.key, keyMode === 'join');
});
keyIn.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('fkGo').click(); });
document.getElementById('fkClose').addEventListener('click', () => { keyNext = null; keyClose(); });
// The one-time fixes above only write the save when they changed something, so an old save could keep a
// missing flag and be copied again on every start. Store the fixed save once (the copy was taken in b_core.js).
try { const raw = localStorage.getItem(SAVE_KEY); if (raw && needsFix(raw) && SAVE_FLAGS.every(f => save[f])) writeVerified(SAVE_KEY, save); } catch (e) {}
