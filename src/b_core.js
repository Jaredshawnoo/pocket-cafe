'use strict';
/* =====================================================================
   0. UTILITIES
   ===================================================================== */
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const TAU = Math.PI * 2;
class Spring {   // damped spring: the squash-and-stretch behind every bounce
  constructor(v = 1) { this.v = v; this.t = v; this.vel = 0; }
  kick(a) { this.vel += a; }
  update(dt, k = 260, d = 12) { const f = (this.t - this.v) * k - this.vel * d; this.vel += f * dt; this.v += this.vel * dt; }
}
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hexRGB(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function mixHex(a, b, t) { const A = hexRGB(a), B = hexRGB(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1))).toString(16).padStart(2, '0')).join(''); }
const shade = (c, t) => (t < 0 ? mixHex(c, '#2a1410', -t) : mixHex(c, '#ffffff', t));

/* =====================================================================
   1. SAVE DATA - stays in this browser only
   ===================================================================== */
// Family chefs: up to 4 players on one device, each with their own save. Chef 0 keeps the original save key.
const SAVE_BASE = 'pocketcafe.v1', PROF_KEY = 'pocketcafe.profiles';
function loadProfiles() { try { const p = JSON.parse(localStorage.getItem(PROF_KEY)); if (p && Array.isArray(p.list) && p.list.length) return { cur: clamp(p.cur | 0, 0, p.list.length - 1), list: p.list }; } catch (e) {} return { cur: 0, list: chefsFromSaves() }; }
// The chef list can't be read: rebuild it from the chef saves on the device (pocketcafe.v1, .p1, .p2...), so no
// chef's progress is left behind. Their faces are lost with the list, so each gets a different critter to tell them apart.
function chefsFromSaves() {
  const looks = [['bunny', '#fff3f6'], ['bear', '#c8915f'], ['chick', '#ffd84d'], ['frog', '#8ad47a']], ids = [];
  try { for (let i = 0; i < localStorage.length; i++) { const m = /^pocketcafe\.v1(?:\.p([1-9]\d{0,5}))?$/.exec(localStorage.key(i) || ''); if (m) ids.push(m[1] ? +m[1] : 0); } } catch (e) {}
  if (!ids.length) ids.push(0);
  return ids.sort((a, b) => a - b).slice(0, 4).map((id, i) => ({ id, kind: looks[i][0], col: looks[i][1] }));
}
// A brand-new install (no chef list and no chef saves yet): the welcome card shows once (zp_account.js).
const FRESH_START = (() => { try { if (localStorage.getItem(PROF_KEY) != null) return false; for (let i = 0; i < localStorage.length; i++) if (/^pocketcafe\.v1/.test(localStorage.key(i) || '')) return false; return true; } catch (e) { return false; } })();
let PROF = loadProfiles();
const profKey = id => (id === 0 ? SAVE_BASE : SAVE_BASE + '.p' + id);
let SAVE_KEY = profKey(PROF.list[PROF.cur].id);
let saveNoticeTimer;
function saveNotice(ok, message) {
  const el = document.getElementById('saveStatus');
  clearTimeout(saveNoticeTimer);
  el.classList.toggle('shift', ok && screenName==='play');
  el.classList.toggle('error', !ok);
  el.textContent = message || (ok ? '✓ Saved' : 'Could not save. Check device storage.');
  saveNoticeTimer = setTimeout(() => { el.textContent = ''; }, ok ? 1300 : 5500);
}
function writeVerified(key, value) {
  try {
    const data = JSON.stringify(value);
    localStorage.setItem(key, data);
    return localStorage.getItem(key) === data;
  } catch (e) { return false; }
}
function saveProfiles(next = PROF) { return writeVerified(PROF_KEY, next); }
function defaultSave() {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { settings: { music: 0.35, sfx: 0.85, reduceMotion: !!reduce, leftHand: false, sleepyMin: 0, holiday: 'auto' },
           mode: 'relaxed', coins: 0, levels: {}, up: { ovenSpeed: 0, ovenSlot: 0, drinkSpeed: 0, drinkSlot: 0, patience: 0, tips: 0, mixer: 0, bigBowl: 0, piping: 0, bunting: 0, lights: 0, wallpaper: 0, plants: 0, cafe: 0, mk_pizza: 0, mk_taco: 0, mk_pasta: 0, mk_burger: 0 }, seenNew: {}, stickers: {}, newSticker: false, stats: { served: 0, fl: {} }, lv: { pizza: {}, taco: {}, pasta: {} }, open: { bakery: true }, hard: {}, chal: {} };
}
// A brand-new or reset chef has nothing to convert: mark every one-time save fix as done.
// A new chef starts on Normal (Jared, Dec 17); Relaxed is one tap away, and Kids mode switches to it.
const freshSave = () => ({ ...defaultSave(), mode: 'normal', menu2: 1, up2: 1, up3: 1, up4: 1, up5: 1, stars1: 1, ward2: 1 });
// A Kids mode chef always plays on Relaxed (no timers), whatever save it gets: a fresh one, a reset, a code or a copy.
const kidsSafe = (s, pr = PROF.list[PROF.cur]) => { if (pr && pr.kids && s && typeof s === 'object') s.mode = 'relaxed'; return s; };
const UNREADABLE_MSG = "This café couldn't be opened, so it starts fresh. A copy was kept in Save & Sync.";
function normalizeSave(s) {
  const d = defaultSave();
  return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) }, levels: { ...(s.levels || {}) }, up: { ...d.up, ...(s.up || {}) }, seenNew: { ...(s.seenNew || {}) }, stickers: { ...(s.stickers || {}) }, stats: { ...d.stats, ...(s.stats || {}), fl: { ...((s.stats || {}).fl || {}) } }, lv: { pizza: {}, taco: {}, pasta: {}, burger: {}, ...(s.lv || {}) }, open: { bakery: true, ...(s.open || {}) }, hard: { ...(s.hard || {}) }, chal: { ...(s.chal || {}) }, mode: s.mode === 'rush' ? 'normal' : (s.mode || d.mode) };
}
function readChef(key) {
  const raw = localStorage.getItem(key);
  return raw === null ? freshSave() : normalizeSave(JSON.parse(raw));
}
function loadSave() {
  try { return readChef(SAVE_KEY); } catch (e) {
    // The stored save couldn't be opened. Keep it as a recovery copy before the fresh one can write over it.
    try { keepBackup(SAVE_KEY, localStorage.getItem(SAVE_KEY), 'unreadable', (PROF.list[PROF.cur] || {}).id); } catch (e2) {}
    saveNotice(false, UNREADABLE_MSG); return kidsSafe(freshSave());
  }
}
// Recovery copies: a versioned local copy of a chef's save, taken before anything rewrites it (a one-time
// save fix, a café brought back from Save & Sync, a sync choice, a restore). Never leaves the device.
// SAVE_FLAGS lists the one-time fixes (z_district.js, za_album.js, e_screens.js). Add the flag of any new fix here,
// so an old save gets copied before that fix changes it.
const BACKUP_KEY = 'pocketcafe.backups', BACKUP_V = 1, BACKUP_MAX = 12, SAVE_FLAGS = ['menu2', 'up2', 'up3', 'up4', 'up5', 'stars1', 'ward2']; // ward2: the chef items taken out, refunded (zs_wardrobe.js)
function readBackups() {
  try { const b = JSON.parse(localStorage.getItem(BACKUP_KEY)); if (b && b.v === BACKUP_V && Array.isArray(b.list)) return b.list; } catch (e) {}
  return [];
}
// raw: the save exactly as stored (a string). why: 'update', 'cloud', 'choice', 'restore'. Returns false if storage is full.
function keepBackup(key, raw, why, chefId) {
  if (raw == null) return false;
  let list = readBackups().filter(b => !(b.key === key && b.raw === raw)); // the same copy once is enough
  list.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), key, chef: chefId, at: Date.now(), why, fmt: SAVE_FLAGS.length, raw });
  // Keep the newest 3 copies of each chef, and 12 in all.
  const per = {}; list = list.reverse().filter(b => (per[b.key] = (per[b.key] || 0) + 1) <= 3).slice(0, BACKUP_MAX).reverse();
  // Storage full: make room by dropping this chef's own oldest copies first, then other chefs' oldest. The new copy goes last.
  const fresh = list[list.length - 1];
  while (list.length) {
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify({ v: BACKUP_V, list })); return true; }
    catch (e) { let i = list.findIndex(b => b !== fresh && b.key === key); if (i < 0) i = list.findIndex(b => b !== fresh); if (i < 0) return false; list.splice(i, 1); }
  }
  return false;
}
// Keep a recovery copy before something writes over a save, and check it is really there. True when there is
// nothing to keep (raw is null) or the copy was kept; false means storage refused it, so the caller must not overwrite.
function keptCopy(key, raw, why, chefId) {
  if (raw == null) return true;
  try { return keepBackup(key, raw, why, chefId) && readBackups().some(b => b.key === key && b.raw === raw); } catch (e) { return false; }
}
const NO_COPY_MSG = "Couldn't keep a recovery copy, so nothing was changed. Free up some device storage, or use a chef with no progress yet.";
const needsFix = raw => { try { const s = JSON.parse(raw); return !!s && typeof s === 'object' && SAVE_FLAGS.some(f => !s[f]); } catch (e) { return false; } };
// Before this version's one-time fixes run, copy every chef's save that still needs one.
function backupBeforeFixes() {
  for (const p of PROF.list) { try { const key = profKey(p.id), raw = localStorage.getItem(key); if (raw && needsFix(raw)) keepBackup(key, raw, 'update', p.id); } catch (e) {} }
}
backupBeforeFixes();
let save = loadSave();
function persist() {
  const ok = writeVerified(SAVE_KEY, save);
  saveNotice(ok);
  return ok;
}
// Existing profiles inherit their effects volume until they set a separate voice level.
const characterVolume = () => S().character ?? S().sfx;
const S = () => save.settings;
// Christmas café: on by itself in December (parents can switch it on or off in the parent area)
// Seasonal looks: Christmas (December), New Year (Jan 1-7), Halloween (October), Valentine's (Feb 1-14), spring (Mar 20 - May),
// summer (Jun 21 - Aug). Parents can pick one, or switch them off, in the parent area. 'on' is the old "Christmas always" setting.
// clockNow() is the device clock for every dated thing (seasons, the advent calendar, the New Year party). It's a function
// declaration so tests can move the clock.
function clockNow() { return new Date(); }
const SEASONS = ['xmas', 'newyear', 'halloween', 'valentine', 'spring', 'summer'];
let seasonMemo = { t: -1, v: null };
function season() {
  const h = S().holiday || 'auto'; if (h === 'off') return null; if (h === 'on') return 'xmas'; if (SEASONS.includes(h)) return h;
  const tk = h + ((performance.now() / 5000) | 0); if (seasonMemo.t === tk) return seasonMemo.v; // the date is checked every few seconds, not every draw
  const d = clockNow(), m = d.getMonth(), day = d.getDate();
  const v = m === 11 ? 'xmas' : m === 0 && day <= 7 ? 'newyear' : m === 9 ? 'halloween' : m === 1 && day <= 14 ? 'valentine' : (m === 2 && day >= 20) || m === 3 || m === 4 ? 'spring' : (m === 5 && day >= 21) || m === 6 || m === 7 ? 'summer' : null;
  seasonMemo = { t: tk, v }; return v;
}
const xmas = () => season() === 'xmas';
// Kids mode: a per-chef switch (parent area) for the littlest chefs: a simple title, the Free Kitchen, Team Cook, spoken hints
const isKids = () => !!(PROF.list[PROF.cur] || {}).kids;
// A run from a friend's Beat-a-score code plays on the code's setting, without changing the chef's own.
let BEAT = null;
const playMode = () => (BEAT ? BEAT.mode : save.mode);
const relaxed = () => (typeof P !== 'undefined' && (P?.practice || P?.coop)) || (playMode() === 'relaxed' && !(typeof chalBoot !== 'undefined' && chalBoot) && !(typeof P !== 'undefined' && P && P.chal)) || FREE() || (typeof P !== 'undefined' && !!P && !!P.team) || (typeof teamBoot !== 'undefined' && teamBoot);
// Difficulty: Relaxed (no timers) for little kids, then Easy / Normal / Hard (1-3 chili peppers) for grown-ups who want a challenge.
// pat = patience, gap = time between customers, items = order size change, more = extra customers, burn = seconds before food burns,
// coin = what each order pays, star = the order's value for the star goals (the pre-Dec 17 coin values, so stars never moved),
// tops = extra chance of each topping, maxTops = most toppings on one dish,
// bonus = extra coins at the end of a level, on top of what was earned: the harder the setting, the bigger the bonus.
// It doesn't move the star goals, so it is only ever a reward. Relaxed has no bonus (and no timers).
// Coin balance (Jared, Dec 17 2026: coins came too fast, Hard about twice Normal's pay a minute): pay went down about
// 35-40% and Hard pays about 1.35 times Normal a minute (docs/review/coin-balance). The star goals still count orders at
// `star` (P.score), so the same play earns the same stars as before.
const DIFFS = {
  easy:   { pat: 1.35, gap: 1.25, items: -1, more: 0, burn: 12, coin: 0.72, star: 1.05, tops: -0.08, maxTops: 2, bonus: 0.05 },
  normal: { pat: 1,    gap: 1,    items: 0,  more: 0, burn: 7,  coin: 0.85, star: 1.2,  tops: 0,     maxTops: 3, bonus: 0.1 },
  hard:   { pat: 0.74, gap: 0.7,  items: 1,  more: 3, burn: 5,  coin: [0.69, 1.1], star: 1.3,  tops: 0.14,  maxTops: 4, bonus: 0.25 } };
// Order value per setting. Since v0.57 a customer orders at most 3 things (fitOrder), which cut the coins
// a level can pay by about 4% on Easy, 16% on Normal and Relaxed and 27% on Hard; the star values put them back.
// The cap also took more work off Hard than off Normal, so since v0.59 Hard brings one more customer,
// a bit sooner and a bit less patient, which puts it back at about 1.6 times Normal's pace.
const RELAXED_COIN = 0.85, RELAXED_STAR = 1.2;
// A [first, last] coin goes from level 1 to level 20. Hard's three extra customers are a big share of a short early
// shift (7 guests to Normal's 4 at level 1, 20 to 17 at level 20), so its order value grows with the level to keep
// Hard at about 1.35 times Normal's coins a minute all the way up.
const coinAt = d => (Array.isArray(d.coin) ? d.coin[0] + (d.coin[1] - d.coin[0]) * clamp(((typeof P !== 'undefined' && P && +P.lvl) || 0) / (LEVEL_N - 1), 0, 1) : d.coin);
const coinK = () => (relaxed() ? RELAXED_COIN : coinAt(D()));
const starK = () => (relaxed() ? RELAXED_STAR : D().star);
// Coins paid for each star point: a shift's coins are its star points (P.score) times this, rounded.
const payK = () => coinK() / starK();
// Replay pay: a level already 3-starred on this setting pays this share of its shift (and its bonus) again.
// On Relaxed, a level already finished there pays it too. Kids mode, Free Kitchen and the 2-player modes keep full pay.
const REPLAY_PAY = 0.5;
const D = () => (typeof BATTLE !== 'undefined' && BATTLE.on ? DIFFS.normal : DIFFS[playMode()] || DIFFS.normal); // battles are always Normal, so it's fair
// The end-of-level coin bonus for the chef's setting (none in Relaxed, practice, Team Cook or battles).
const diffBonus = () => (relaxed() || (typeof BATTLE !== 'undefined' && BATTLE.on) ? 0 : D().bonus || 0);
const BURN = () => D().burn * ((typeof P !== 'undefined' && P && P.burnK) || 1) * [1, 1.4, 1.8][perk('warmer')]; // Warming lamp: food burns slower
// Prices: every upgrade, makeover and decor piece is its base price × PRICE_K, rounded to 5.
// Raise or lower PRICE_K to make saving up harder or easier (1.3 since Dec 16, 2026).
const PRICE_K = 1.3;
const coinCost = n => Math.round(n * PRICE_K / 5) * 5;
const coinCosts = (...a) => a.map(coinCost);
// Free Kitchen: the toddler sandbox (no customers to please, no timers, no coins)
const FREE = () => typeof P !== 'undefined' && !!P && !!P.free;

/* =====================================================================
   2. SOUND - every effect and the music are synthesised (nothing to license)
   ===================================================================== */
const Snd = (() => {
  let ac = null, sfxG, musG, charG, noiseBuf;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    sfxG = ac.createGain(); musG = ac.createGain(); sfxG.connect(comp); musG.connect(comp); charG = ac.createGain(); charG.connect(comp); setVolumes();
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0);
    if (ac.state === 'suspended') ac.resume();
  }
  function setVolumes() { if (!ac) return; sfxG.gain.value = S().sfx; charG.gain.value = characterVolume(); musG.gain.value = S().music * 0.45; }
  const ready = () => ac && ac.state === 'running';
  function tone(f, dur, o = {}) {
    if (!ready()) return;
    const t0 = o.at != null ? o.at : ac.currentTime + (o.delay || 0);
    const osc = ac.createOscillator(); osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t0);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t0 + dur);
    const g = ac.createGain(), v = o.vol != null ? o.vol : 0.3, a = Math.min(o.attack || 0.005, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = osc;
    if (o.vib) { const l = ac.createOscillator(); l.frequency.value = o.vib; const lg = ac.createGain(); lg.gain.value = o.vibAmt || f * 0.06; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    if (o.lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); node = fl; }
    node.connect(g); g.connect(o.bus === 'music' ? musG : o.bus === 'character' ? charG : sfxG); osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function noise(dur, o = {}) {
    if (!ready()) return;
    const t0 = o.at != null ? o.at : ac.currentTime + (o.delay || 0);
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const fl = ac.createBiquadFilter(); fl.type = o.ftype || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1000, t0); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t0 + dur); fl.Q.value = o.q != null ? o.q : 1;
    const g = ac.createGain(), v = o.vol != null ? o.vol : 0.3, a = Math.min(o.attack || 0.005, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(fl); fl.connect(g); g.connect(o.bus === 'music' ? musG : o.bus === 'character' ? charG : sfxG); src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  }
  // Music: a bouncy café loop on a pentatonic scale, so nothing ever clashes.
  let mood = 'calm', nextT = 0, step = 0, mel = 6;
  const CHORDS = [[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]];
  function setMood(m) { mood = m; }
  function musicTick() {
    if (!ready() || S().music <= 0.001) return;
    const beat = [0,0.34,0.43,0.38,0.29,0.42][townTrack()] || (mood === 'rush' ? 0.3 : mood === 'menu' ? 0.36 : 0.4);
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.25) { sched(nextT, step++, beat); nextT += beat; }
  }
  // each shop has its own flavour: the same gentle pentatonic loop, played on a different "instrument"
  const STY = { bakery: { tr: 1, mel: 'triangle', mv: 0.08 }, pizza: { tr: 1.122, mel: 'square', mv: 0.035, lp: 1600, trem: true },
    taco: { tr: 0.891, mel: 'sawtooth', mv: 0.035, lp: 1300, maraca: true }, pasta: { tr: 1.059, mel: 'sine', mv: 0.1, vib: 5.5, waltz: true },
    burger: { tr: 1.189, mel: 'square', mv: 0.03, lp: 2400, clap: true } };
  function sched(t, i, beat) {
    const track=townTrack(), st = STY[SHOP_LIST[track-1] || musicShop()] || STY.bakery, pn = n => pnote(n) * st.tr, bl = st.waltz ? 6 : 8;
    const bar = ((i / bl) | 0) % 4, ch = CHORDS[track?[0,2,3,1][(bar+track)%4]:bar];
    if (i % bl === 0) tone(pn(ch[0] - 5), beat * (bl - 0.5), { type: 'triangle', vol: 0.17, attack: 0.02, at: t, bus: 'music' });
    if (st.waltz ? i % 3 !== 0 && i % 3 === 1 : i % 4 === 2) { ch.forEach(n => tone(pn(n + 5), beat * 0.9, { type: 'sine', vol: 0.04, at: t, bus: 'music' })); }
    if (i % 2 === 0 || Math.random() < 0.3) { mel = clamp(mel + pick([-2, -1, 1, 1, 2]), 4, 13); if (Math.random() < 0.8) { const o = { type: st.mel, vol: st.mv, at: t, bus: 'music', lp: st.lp, vib: st.vib, vibAmt: st.vib ? 4 : undefined };
      tone(pn(mel + 5), beat * 0.9, o); if (st.trem) { tone(pn(mel + 5), beat * 0.3, { ...o, vol: st.mv * 0.6, at: t + beat * 0.33 }); tone(pn(mel + 5), beat * 0.3, { ...o, vol: st.mv * 0.45, at: t + beat * 0.66 }); } } }
    if (st.clap && i % 4 === 2) noise(0.08, { f: 1800, q: 0.7, vol: 0.07, at: t, bus: 'music' });
    if (st.maraca && i % 2 === 1) noise(0.06, { f: 5200, q: 1.5, vol: 0.05, at: t, bus: 'music' });
    if (xmas() && mood !== 'rush' && i % 2 === 1) noise(0.05, { f: 7500, q: 1.2, vol: 0.035, at: t, bus: 'music' });
    // the other seasons each add their own touch to the music (not during a rush)
    const ssn = mood !== 'rush' ? season() : null;
    if (ssn === 'halloween') { if (i % 16 === 8) tone(pn(mel), beat * 3.6, { type: 'sine', vol: 0.05, vib: 4.5, vibAmt: 12, attack: 0.5, at: t, bus: 'music' }); if (i % 2 === 1) noise(0.03, { f: 2600, q: 9, vol: 0.028, at: t, bus: 'music' }); }
    if (ssn === 'valentine' && i % 4 === 3) tone(pn(mel + 10), beat * 1.6, { type: 'sine', vol: 0.03, attack: 0.003, at: t, bus: 'music' });
    if (ssn === 'spring' && i % 8 === 5 && Math.random() < 0.6) { tone(2300, 0.07, { type: 'sine', slide: 3100, vol: 0.025, at: t, bus: 'music' }); tone(2500, 0.07, { type: 'sine', slide: 3300, vol: 0.022, at: t + 0.11, bus: 'music' }); }
    if (ssn === 'summer') { if (i % 2 === 0 && Math.random() < 0.7) tone(pn(mel + 10), beat * 0.45, { type: 'sine', vol: 0.025, attack: 0.002, at: t + beat * 0.5, bus: 'music' }); if (i % 4 === 1 || i % 4 === 3) noise(0.05, { f: 4800, q: 1.4, vol: 0.035, at: t, bus: 'music' }); }
    if (mood === 'rush' && i % 2 === 0) noise(0.04, { f: 6000, q: 0.8, vol: 0.05, at: t, bus: 'music' });
    if (mood === 'rush' && i % 4 === 0) tone(110, 0.15, { slide: 50, vol: 0.25, at: t, bus: 'music' });
  }
  return { init, setVolumes, tone, noise, musicTick, setMood, suspend() { if (ac && ac.state === 'running') ac.suspend(); }, resume() { if (ac && ac.state === 'suspended') ac.resume(); } };
})();
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0];
function pnote(i) { const o = Math.floor(i / 5), n = ((i % 5) + 5) % 5; return PENTA[n] * Math.pow(2, o); }
const { tone, noise } = Snd;
const sfx = {
  pop: (p = 1) => tone(700 * p, 0.09, { slide: 250 * p, vol: 0.33 }),
  tap: (i = 0) => tone(pnote(12 + (i % 6)), 0.12, { type: 'triangle', vol: 0.14 }),
  boing: (p = 1) => tone(170 * p, 0.35, { slide: 340 * p, vib: 18, vibAmt: 40 * p, vol: 0.25 }),
  no: () => { tone(330, 0.09, { type: 'triangle', vol: 0.15 }); tone(262, 0.14, { type: 'triangle', vol: 0.15, delay: 0.09 }); },
  giggle: (p = 1) => { for (let i = 0; i < 5; i++) tone((620 - i * 40) * p, 0.07, { bus: 'character', type: 'square', lp: 1800, vol: 0.09, delay: i * 0.085, vib: 30, vibAmt: 30 }); },
  coin: (i = 0) => { tone(1318 * Math.pow(1.06, i), 0.07, { type: 'square', lp: 4000, vol: 0.08 }); tone(1760 * Math.pow(1.06, i), 0.18, { type: 'square', lp: 4000, vol: 0.08, delay: 0.06 }); },
  cash: () => [0, 1, 2, 3].forEach(i => setTimeout(() => sfx.coin(i), i * 70)),
  squish: () => noise(0.22, { f: 500, f2: 1800, q: 3, vol: 0.33 }),
  sprinkle: () => [0, 0.05, 0.1, 0.15, 0.2].forEach(d => tone(rnd(2000, 3000), 0.04, { type: 'triangle', vol: 0.05, delay: d })),
  plop: () => { tone(320, 0.12, { slide: 140, vol: 0.32 }); noise(0.05, { f: 900, vol: 0.06 }); },
  oven: () => { tone(220, 0.06, { type: 'square', lp: 1200, vol: 0.1 }); noise(0.4, { f: 300, f2: 900, q: 1, vol: 0.08, attack: 0.1 }); },
  ding: () => { tone(1318, 0.8, { vol: 0.18 }); tone(1976, 0.6, { vol: 0.07 }); },
  // soft cooking sounds while something cooks: a grill sizzles, pots bubble, ovens crackle
  sizzle: () => noise(0.22, { f: 5200, f2: 3800, q: 0.6, vol: 0.035, attack: 0.04, ftype: 'highpass' }),
  bubble: () => tone(rnd(180, 320), 0.09, { slide: rnd(380, 520), vol: 0.05, type: 'sine' }),
  crackle: () => noise(0.03, { f: rnd(1800, 3200), q: 4, vol: 0.05 }),
  burn: () => noise(0.6, { f: 800, f2: 300, q: 0.7, vol: 0.12, attack: 0.1 }),
  pour: () => noise(0.35, { f: 600, f2: 1400, q: 2, vol: 0.12, attack: 0.05 }),
  whoosh: () => noise(0.3, { f: 300, f2: 2500, q: 1.5, vol: 0.18, attack: 0.08 }),
  trash: () => { noise(0.12, { f: 400, q: 0.8, vol: 0.3 }); tone(120, 0.15, { slide: 60, vol: 0.3, delay: 0.05 }); },
  check: () => { tone(pnote(14), 0.1, { type: 'triangle', vol: 0.16 }); tone(pnote(17), 0.18, { type: 'triangle', vol: 0.16, delay: 0.08 }); },
  aww: () => tone(420, 0.5, { bus: 'character', slide: 240, type: 'triangle', vol: 0.12, vib: 6 }),
  combo: n => [0, 2, 4, 7].slice(0, 2 + Math.min(2, n)).forEach((k, j) => tone(pnote(15 + k + n), 0.18, { type: 'square', lp: 3000, vol: 0.08, delay: j * 0.06 })),
  star: () => [0, 2, 4, 7].forEach((k, j) => tone(pnote(14 + k), 0.3, { vol: 0.13, delay: j * 0.07, type: 'triangle' })),
  fanfare: () => [0, 2, 4, 7, 9, 12].forEach((k, j) => tone(pnote(12 + k), 0.35, { type: 'square', lp: 2500, vol: 0.08, delay: j * 0.09 })),
  shutter: () => { noise(0.035, { f: 3200, q: 2.5, vol: 0.16 }); noise(0.05, { f: 1900, q: 2.5, vol: 0.12, delay: 0.075 }); tone(pnote(18), 0.1, { type: 'triangle', vol: 0.06, delay: 0.16 }); },
  paper: () => { noise(0.1, { f: 2500, f2: 4000, q: 1, vol: 0.1 }); tone(pnote(16), 0.08, { type: 'triangle', vol: 0.1 }); },
  munch: (i = 0) => { noise(0.07, { bus: 'character', f: 700 + i * 60, f2: 1500, q: 2, vol: 0.16 }); tone(240 + i * 20, 0.06, { bus: 'character', slide: 160, vol: 0.12 }); },
  bell: () => { tone(988, 0.25, { vol: 0.14 }); tone(1318, 0.4, { vol: 0.1, delay: 0.1 }); },
  buy: () => { sfx.cash(); setTimeout(() => sfx.star(), 250); }
};
function buzz(ms = 8) { if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }

/* =====================================================================
   3. CANVAS, LAYOUT (a 1000 x 625 stage scaled to fit) AND INPUT
   ===================================================================== */
let cv = document.getElementById('game');
let ctx = cv.getContext('2d');
// Sharp screen (on for everyone from v0.70; Family Settings can turn it off): on Jared's iPhone the page's own game canvas shows soft, while a
// canvas made fresh in code, sized before it goes on the page, stays sharp at full size (Sharpness test
// part 3). With the switch on, the game draws on such a fresh canvas, and a new one replaces it whenever
// the screen size changes. Listeners on the canvas go through cvOn so they move with it.
const cvEvents = [];
function cvOn(type, fn, opt) { cvEvents.push([type, fn, opt]); cv.addEventListener(type, fn, opt); }
const freshCanvasOn = () => { try { return localStorage.getItem('pocketcafe.freshcv') !== '0'; } catch (e) { return true; } };
function swapCanvas(w, h) {
  const old = cv, c = document.createElement('canvas');
  c.id = 'game'; c.setAttribute('aria-label', old.getAttribute('aria-label') || 'Pocket Café game');
  c.width = w; c.height = h; c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.zIndex = '1'; c.fresh = true;
  for (const [t, f, o] of cvEvents) c.addEventListener(t, f, o);
  old.replaceWith(c); cv = c;
  const oldCtx = ctx; ctx = c.getContext('2d');
  try { if (MAINV.ctx === oldCtx) MAINV.ctx = ctx; } catch (e) {}
}
const SW = 1000, SH = 625;
/* MENU LAYOUT SYSTEM (STYLE-GUIDE.md 4.1): the spacing scale, the type scale and the header row, in stage units.
   On a 568x320 phone 1 unit is 0.512 CSS px, so TY.min 22 is 11.3 CSS px. The helpers are in r_ui.js. */
const SP = { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48, xxxl: 64 };
const TY = { min: 22, body: 24, label: 28, head: 32, title: 40 };
// The header row: the title pill (and the map's coin and difficulty row) sits here on every menu.
// The first row under it starts at HDR.row2 (HDR.bot + SP.m).
const HDR = { y: 56, h: 48, top: 32, bot: 80, row2: 96, coinW: 160, titleMax: 384 };
const HUD_M = 16; // corner buttons sit 16 CSS px inside the safe area on every menu (the in-game HUD keeps 14/10)
let W = 0, H = 0, DPR = 1, SC = 1, OX = 0, OY = 0, VX0 = 0, VX1 = SW, VY0 = 0, VY1 = SH, RS = 1;
let safe = { t: 0, r: 0, b: 0, l: 0 };
const safeProbe = document.createElement('div');
safeProbe.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
document.body.appendChild(safeProbe);
function resize() {
  cancelGestures();
  DPR = Math.min(window.devicePixelRatio || 1, 3); // 3x phones (iPhone Pro Max) draw at full sharpness
  W = window.innerWidth; H = window.innerHeight;
  const cw = Math.round(W * DPR), ch = Math.round(H * DPR);
  if (freshCanvasOn()) { if (!cv.fresh || cv.width !== cw || cv.height !== ch) swapCanvas(cw, ch); else { cv.style.width = W + 'px'; cv.style.height = H + 'px'; } }
  else { cv.width = cw; cv.height = ch; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  const cs = getComputedStyle(safeProbe);
  safe = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  const aw = W - safe.l - safe.r, ah = H - safe.t - safe.b;
  SC = Math.min(aw / SW, ah / SH); OX = safe.l + (aw - SW * SC) / 2; OY = safe.t + (ah - SH * SC) / 2;
  VX0 = -OX / SC; VX1 = (W - OX) / SC; VY0 = -OY / SC; VY1 = (H - OY) / SC; RS = SC * DPR;
  spriteCache.clear(); bgCache.clear();
}
const toStage = (x, y) => ({ x: (x - OX) / SC, y: (y - OY) / SC });
const toScreen = (x, y) => ({ x: OX + x * SC, y: OY + y * SC });
const lx = x => (S().leftHand ? SW - x : x);
// The rotate prompt only shows when the device itself is upright. In iPad split-screen or a narrow
// desktop window the window can be taller than wide while the device lies sideways: play letterboxed then.
const devUpright = () => { const sc = window.REAL_SCREEN, o = sc && sc.orientation && sc.orientation.type; if (o) return o.startsWith('portrait'); if (typeof window.orientation === 'number') return Math.abs(window.orientation) !== 90; return true; };
const portrait = () => H > W * 1.05 && devUpright();
let T = 0, lastInteract = 0, lastPress = null;
const pointers = new Map();
function onDown(e) {
  e.preventDefault(); Snd.init();
  try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  const now = performance.now();
  const p = { id: e.pointerId, x: e.clientX, y: e.clientY, t0: now, lt: now, vx: 0, vy: 0, moved: 0, data: {} };
  p.s = toStage(p.x, p.y); p.s0 = { ...p.s }; LOOK = { x: p.s.x, y: p.s.y }; pointers.set(e.pointerId, p); lastInteract = T; hint = null; if (typeof P !== 'undefined' && P) P.hintT = 0;
  if (portrait() || trans) return;
  if (leaveMatch) { p.data.hud = true; leaveMatchDown(p.s); return; }
  for (const b of hudButtons()) if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { hudSpring(b.id).kick(-6); sfx.pop(1.2); buzz(); b.tap(); p.data.hud = true; return; }
  lastPress = { x: p.s.x, y: p.s.y, t: T }; // menu buttons squash where they were tapped
  const handled = screen().down && screen().down(p);
  if (!handled) tapRipple(p.x, p.y);
}
function onMove(e) {
  const p = pointers.get(e.pointerId); if (!p) return;
  const now = performance.now(), dt = Math.max(1, now - p.lt) / 1000;
  p.vx = p.vx * 0.4 + ((e.clientX - p.x) / dt) * 0.6; p.vy = p.vy * 0.4 + ((e.clientY - p.y) / dt) * 0.6;
  p.moved += Math.hypot(e.clientX - p.x, e.clientY - p.y); p.x = e.clientX; p.y = e.clientY; p.lt = now; p.s = toStage(p.x, p.y); lastInteract = T;
  if (!p.data.hud && !portrait() && screen().move) screen().move(p);
}
// Cancellation is never a tap or drop. Only release the initiating finger's drag.
function cancelPointer(e) {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  pointers.delete(p.id);
  const game = p.data.half?.P || P;
  if (game?.drag?.owner === p.id) game.drag = null;
  if (SN?.drag?.p === p.id) SN.drag = null;
}
function cancelGestures() {
  for (const pointerId of pointers.keys()) cancelPointer({ pointerId });
}
function onUp(e) {
  if (portrait() || trans) return cancelPointer(e);
  const prev = pointers.get(e.pointerId);
  if (prev && (e.clientX !== prev.x || e.clientY !== prev.y)) onMove(e);
  const p = pointers.get(e.pointerId); if (!p) return; pointers.delete(e.pointerId);
  if (!p.data.hud && !portrait() && screen().up) screen().up(p);
}
cvOn('pointerdown', onDown, { passive: false }); cvOn('pointermove', onMove);
cvOn('pointerup', onUp); cvOn('pointercancel', cancelPointer);
cvOn('lostpointercapture', cancelPointer);
window.addEventListener('blur', cancelGestures);
['touchend', 'click'].forEach(ev => document.addEventListener(ev, () => Snd.init(), { passive: true }));
['gesturestart', 'gesturechange', 'dblclick', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.target === cv) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelGestures(); Snd.suspend(); if (screenName === 'play' && P && !P.ended && !P.free && !P.online && !P.practice) P.paused = true; } else Snd.resume(); });
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));

/* =====================================================================
   4. JUICE: particles, pop-up numbers, tap ripples, delayed actions, hints
   ===================================================================== */
let parts = [], rings = [], timers = [], popups = []; // let: a battle swaps these per kitchen
function later(sec, fn) { timers.push({ t: sec, fn }); }
function burst(x, y, n, o = {}) {
  const rm = S().reduceMotion, cap = rm ? 80 : 260, k = rm ? Math.ceil(n / 2) : n;
  for (let i = 0; i < k && parts.length < cap; i++) {
    const a = o.angle != null ? o.angle + (Math.random() - 0.5) * (o.spread != null ? o.spread : TAU) : Math.random() * TAU;
    const sp = (o.speed != null ? o.speed : 300) * (0.4 + Math.random() * 0.8);
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g != null ? o.g : 700, life: 0, max: (o.life || 0.9) * (0.7 + Math.random() * 0.6),
      size: (o.size || 10) * (0.6 + Math.random() * 0.8), color: o.colors ? pick(o.colors) : (o.color || '#fff'), shape: o.shape || 'dot',
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 10, drag: o.drag != null ? o.drag : 0.985 });
  }
}
const CONFETTI = ['#ff7aa0', '#ffd56b', '#7fd6c2', '#8fc3ff', '#c3a2f2', '#ffa96b'];
function popup(x, y, txt, color = '#ffffff', size = 34) { popups.push({ x, y, txt, color, size, t: 0 }); }
function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life += dt; if (q.life >= q.max) { parts.splice(i, 1); continue; } const dr = Math.pow(q.drag, dt * 60); q.vy += q.g * dt; q.vx *= dr; q.vy *= dr; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; }
  for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > 0.5) rings.splice(i, 1); }
  for (let i = popups.length - 1; i >= 0; i--) { popups[i].t += dt; if (popups[i].t > 1.2) popups.splice(i, 1); }
  for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
}
function drawParts() {
  for (const q of parts) {
    ctx.globalAlpha = Math.min(1, (1 - q.life / q.max) * 1.6); ctx.fillStyle = q.color; const s = q.size;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
    if (q.shape === 'star') { starPath(0, 0, s, 5, 0.5); ctx.fill(); }
    else if (q.shape === 'heart') { heartPath(0, 0, s); ctx.fill(); }
    else if (q.shape === 'confetti') ctx.fillRect(-s * 0.6, -s * 0.3, s * 1.2, s * 0.6);
    else if (q.shape === 'smoke') { ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const p of popups) {
    const k = p.t < 0.15 ? easeOutBack(p.t / 0.15) : 1, a = p.t > 0.9 ? 1 - (p.t - 0.9) / 0.3 : 1;
    ctx.globalAlpha = clamp(a, 0, 1); txt(p.txt, p.x, p.y - p.t * 60, p.size * k, p.color, 'center', 700, true); ctx.globalAlpha = 1;
  }
}
let rippleN = 0;
function tapRipple(x, y) { rings.push({ x, y, t: 0 }); sfx.tap(rippleN++); const s = toStage(x, y); burst(s.x, s.y, 5, { shape: 'star', colors: CONFETTI, speed: 160, g: 200, size: 8, life: 0.45 }); }
let hint = null;
function showHint(h) { hint = { ...h, t: 0, dur: h.dur || 2.6 }; }
