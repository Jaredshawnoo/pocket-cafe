/* =====================================================================
   DAILY AND WEEKLY GOALS (Jared, Dec 17 2026: "a reason to come back each day")
   - Three small goals a day (new at local midnight, by the device clock) and three bigger ones a week (new on Monday).
     They're picked by a seeded random from the date and the chef, once, then kept in the chef's save, so they stay
     the same all day and travel with Save & Sync. Old saves simply start with today's goals.
   - Only goals the chef can do: shops they've opened, Hard only after a Hard win, the Chef Challenge only once it's
     open, nothing timed (wins on a setting, combos, challenges) while the chef plays on Relaxed. Kids mode has its own
     gentle goals from what a kids chef can play: Snack Time, Free Kitchen and Team Cook (goalsK, a separate list).
   - Rewards are coins, sized against what a shift pays (ROADMAP: 100 to 700 on Normal), growing a little with the
     Chef Level. Finishing all three weeklies pays a bonus, and the first time a sticker (goal_week).
   - Gentle: no streaks, no countdowns, nothing to lose. A goal finished and not collected before a new day or week
     is paid anyway, with a "kept for you" note on the next menu. No notifications, no network.
   - Progress never shows inside a kitchen: a finished goal waits for the results card or the next menu.
   Collect on the Goals screen (screens.goals), from the round button under the gear on the title.
   ===================================================================== */
const weekNum = d => Math.floor((d + 3) / 7); // day 0 (1 Jan 1970) was a Thursday: weeks start on Monday
const goalsKey = () => (isKids() ? 'goalsK' : 'goals');
const r5 = v => Math.max(5, Math.round(v / 5) * 5);
// Coins grow gently with the Chef Level: x1 at Lv 1, x2 at the top (late shifts pay about 6 times early ones).
const goalK = () => (isKids() ? 1 : 1 + (chefLevel() - 1) / (LV_MAX - 1));
// Coin balance (Dec 17 2026): shifts pay about 0.62 of what they did, so grown-ups' goal rewards and the
// "Earn N coins" targets shrink by the same share and stay the same part of a shift. Kids mode's pay didn't change.
// Goals already picked keep the reward they showed.
const GOAL_PAY_K = 0.62;
const goalPayK = () => (isKids() ? 1 : GOAL_PAY_K);
const GOAL_MODES = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
// the shops this chef has open (Kids mode plays none of them)
function goalShops() {
  return ['bakery', ...SHOP_LIST.filter(s => s !== 'bakery' && save.open[s]), ...TOWN_IDS.filter(id => townOpen(SHOPS[id].index + 5))];
}
// What the chef can do today. relaxed: nothing timed.
function goalCan() {
  const L = chefLevel(), shops = goalShops(), relax = save.mode === 'relaxed';
  return { L, shops, relax, hard: !relax && Object.keys(save.hard || {}).length > 0, chal: !relax && shops.some(id => chalOpen(id)),
    dish: typeof dailyToday === 'function' && !!dailyToday(), coinN: Math.max(50, Math.round((150 + L * 15) * GOAL_PAY_K / 50) * 50) };
}
// Each pool entry: [kind, can(c), make(c, r)] -> { n, pay, ... }. Pays are before goalK().
const GOALS_DAY = [
  ['serve', () => true, () => ({ n: 12, pay: 30 })],
  ['serveShop', c => c.shops.length > 1, (c, r) => ({ n: 8, pay: 35, shop: c.shops[(r() * c.shops.length) | 0] })],
  ['win', () => true, () => ({ n: 2, pay: 35 })],
  ['winMode', c => !c.relax, (c, r) => { const m = c.hard && r() < 0.34 ? 'hard' : r() < 0.5 ? 'easy' : 'normal'; return { n: 2, pay: m === 'hard' ? 50 : 40, mode: m }; }],
  ['coins', () => true, c => ({ n: c.coinN, pay: 30 })],
  ['stars3', () => true, () => ({ n: 1, pay: 35 })],
  ['chal', c => c.chal, () => ({ n: 1, pay: 40 })],
  ['combo', c => !c.relax, () => ({ n: 1, pay: 30 })],
  ['dish', c => c.dish, () => ({ n: 3, pay: 30 })]];
const GOALS_WEEK = [
  ['wstars', () => true, () => ({ n: 15, pay: 120 })],
  ['wserve', () => true, () => ({ n: 150, pay: 120 })],
  ['wshops', c => c.shops.length >= 3, c => ({ n: Math.min(4, c.shops.length), pay: 140, set: [] })],
  ['wcoins', () => true, c => ({ n: c.coinN * 8, pay: 110 })],
  ['wwin', () => true, () => ({ n: 10, pay: 120 })],
  ['whard', c => c.hard, () => ({ n: 3, pay: 160 })],
  ['wchal', c => c.chal, () => ({ n: 3, pay: 140 })],
  ['wdish', c => c.dish, () => ({ n: 3, pay: 110 })]];
const GOALS_KIDS_DAY = [
  ['kSnack', () => true, () => ({ n: 8, pay: 20 })], ['kFull', () => true, () => ({ n: 1, pay: 25 })],
  ['kFree', () => true, () => ({ n: 6, pay: 20 })], ['kTeam', () => true, () => ({ n: 4, pay: 25 })]];
const GOALS_KIDS_WEEK = [
  ['kSnack', () => true, () => ({ n: 40, pay: 60 })], ['kFull', () => true, () => ({ n: 5, pay: 70 })],
  ['kFree', () => true, () => ({ n: 30, pay: 60 })], ['kTeam', () => true, () => ({ n: 15, pay: 70 })]];
const GOAL_BONUS = 100, GOAL_BONUS_KIDS = 60;
const goalBonus = () => r5((isKids() ? GOAL_BONUS_KIDS : GOAL_BONUS) * goalK() * goalPayK());
// Three different kinds from the pool, seeded by the date and the chef.
function goalPick(pool, seed) {
  const c = isKids() ? {} : goalCan(), r = mulberry32(seed), k = goalK(), out = [];
  const ok = pool.filter(([, can]) => can(c));
  while (out.length < 3 && ok.length) { const [kind, , make] = ok.splice((r() * ok.length) | 0, 1)[0]; const q = make(c, r); out.push({ k: kind, got: 0, paid: 0, ...q, pay: r5(q.pay * k * goalPayK()) }); }
  return out;
}
const goalChef = () => (PROF.list[PROF.cur] || {}).id | 0;
let goalToasts = [];
// A finished goal that wasn't collected before the day or week changed is paid anyway: nothing is ever lost.
function goalKeep(list, extra = 0) {
  const n = (list || []).filter(q => q && q.got >= q.n && !q.paid).reduce((a, q) => a + (q.pay | 0), 0) + extra;
  if (n > 0) { save.coins += n; goalToasts.push({ t: 0, kept: n }); }
  return n;
}
function goalsData() { const k = goalsKey(); if (!save[k] || typeof save[k] !== 'object' || Array.isArray(save[k])) save[k] = {}; return save[k]; }
function goalsState() {
  const g = goalsData(), day = dayNum();
  if (g.day !== day || !Array.isArray(g.d)) {
    if (Array.isArray(g.d)) goalKeep(g.d);
    g.day = day; g.d = goalPick(isKids() ? GOALS_KIDS_DAY : GOALS_DAY, day * 7919 + goalChef() * 104729 + 17);
    goalsSave();
  }
  return g;
}
function goalsWeek() {
  const g = goalsData(), wk = weekNum(dayNum());
  if (g.wk !== wk || !Array.isArray(g.w)) {
    if (Array.isArray(g.w)) goalKeep(g.w, g.w.length && g.w.every(q => q.got >= q.n) && !g.wb ? (g.wbPay || goalBonus()) : 0);
    g.wk = wk; g.w = goalPick(isKids() ? GOALS_KIDS_WEEK : GOALS_WEEK, wk * 15485863 + goalChef() * 7727 + 91); g.wb = 0; g.wbPay = goalBonus();
    goalsSave();
  }
  return g;
}
// written straight to the device, without the "Saved" note (it can happen during a snack or a shift)
const goalsSave = () => { try { writeVerified(SAVE_KEY, save); } catch (e) {} };
const goalDone = q => q.got >= q.n;
const goalBonusReady = () => { const g = goalsWeek(); return g.w.length > 0 && g.w.every(q => q.paid) && !g.wb; };
const goalsReady = () => goalsState().d.filter(q => goalDone(q) && !q.paid).length + goalsWeek().w.filter(q => goalDone(q) && !q.paid).length + (goalBonusReady() ? 1 : 0);
const goalShopName = id => (SHOPS[id]?.name || SHOP_NAME(id));
function dgText(q) {
  const n = q.n, s = (one, many) => (n === 1 ? one : many);
  switch (q.k) {
    case 'serve': case 'wserve': return `Serve ${n} customers`;
    case 'serveShop': return `Serve ${n} customers in ${goalShopName(q.shop)}`;
    case 'win': case 'wwin': return `Win ${n} ${s('level', 'levels')}`;
    case 'winMode': return `Win ${n} ${s('level', 'levels')} on ${GOAL_MODES[q.mode]}`;
    case 'whard': return `Win ${n} levels on Hard`;
    case 'coins': case 'wcoins': return `Earn ${n.toLocaleString('en-US')} coins in shifts`;
    case 'stars3': return 'Get 3 stars on a level';
    case 'wstars': return `Earn ${n} stars`;
    case 'wshops': return `Win a level in ${n} different shops`;
    case 'chal': return 'Play a Chef Challenge';
    case 'wchal': return `Play ${n} Chef Challenges`;
    case 'combo': return 'Get a \u00d73 combo';
    case 'dish': return `Serve the dish of the day ${n} times`;
    case 'wdish': return `Finish the dish of the day on ${n} days`;
    case 'kSnack': return `Feed ${n} snacks in Snack Time`;
    case 'kFull': return n === 1 ? 'Fill up a friend in Snack Time' : `Fill up ${n} friends in Snack Time`;
    case 'kFree': return `Feed ${n} friends in Free Kitchen`;
    case 'kTeam': return `Serve ${n} friends in Team Cook`;
  }
  return '';
}
// the picture and colour of each kind of goal
const GOAL_LOOK = { serve: ['heart', '#ff8fb3'], wserve: ['heart', '#ff8fb3'], serveShop: ['shop', '#ffb03a'], win: ['play', '#4fcf7a'], wwin: ['play', '#4fcf7a'],
  winMode: ['play', '#4fcf7a'], whard: ['play', '#ff5a4a'], coins: ['coin', '#ffd56b'], wcoins: ['coin', '#ffd56b'], stars3: ['star', '#c3a2f2'], wstars: ['star', '#c3a2f2'],
  wshops: ['street', '#ff8a6a'], chal: ['trophy', '#8fc3ff'], wchal: ['trophy', '#8fc3ff'], combo: ['retry', '#ffb03a'], dish: ['book', '#c3a2f2'], wdish: ['book', '#c3a2f2'],
  kSnack: ['heart', '#ff8fb3'], kFull: ['heart', '#c3a2f2'], kFree: ['home', '#ff8a6a'], kTeam: ['heart', '#ffb03a'] };
const goalCol = q => (q.k === 'winMode' ? DIFF_UI.find(d => d[0] === q.mode)?.[2] || '#4fcf7a' : (GOAL_LOOK[q.k] || [0, '#7fd6c2'])[1]);

/* ---------- progress ---------- */
// ev: what happened, n: how much, o: { shop, mode, stars }
function goalBump(ev, n = 1, o = {}) {
  if (!(n > 0)) return;
  const lists = [goalsState().d, goalsWeek().w];
  for (const list of lists) for (const q of list) {
    if (goalDone(q)) continue;
    let add = 0;
    switch (q.k) {
      case 'serve': case 'wserve': add = ev === 'serve' ? n : 0; break;
      case 'serveShop': add = ev === 'serve' && o.shop === q.shop ? n : 0; break;
      case 'win': case 'wwin': add = ev === 'win' ? 1 : 0; break;
      case 'winMode': add = ev === 'win' && o.mode === q.mode ? 1 : 0; break;
      case 'whard': add = ev === 'win' && o.mode === 'hard' ? 1 : 0; break;
      case 'stars3': add = ev === 'win' && o.stars === 3 ? 1 : 0; break;
      case 'wstars': add = ev === 'win' ? o.stars | 0 : 0; break;
      case 'wshops': if (ev === 'win' && o.shop) { q.set = Array.isArray(q.set) ? q.set : []; if (!q.set.includes(o.shop)) { q.set.push(o.shop); q.got = q.set.length - 1; add = 1; } } break;
      case 'coins': case 'wcoins': add = ev === 'coins' ? n : 0; break;
      case 'chal': case 'wchal': add = ev === 'chal' ? 1 : 0; break;
      case 'combo': add = ev === 'combo' ? 1 : 0; break;
      case 'dish': add = ev === 'dish' ? n : 0; break;
      case 'wdish': add = ev === 'dishDone' ? 1 : 0; break;
      case 'kSnack': add = ev === 'snack' ? n : 0; break;
      case 'kFull': add = ev === 'snackFull' ? 1 : 0; break;
      case 'kFree': add = ev === 'free' ? 1 : 0; break;
      case 'kTeam': add = ev === 'team' ? 1 : 0; break;
    }
    if (!add) continue;
    q.got = Math.min(q.n, (q.got | 0) + add);
    if (goalDone(q)) goalToasts.push({ t: 0, q });
  }
  goalsSave();
}
// The chef's own shift (a level or a Chef Challenge): not practice, a friend's code, Free Kitchen, 2 players or online.
const goalShift = () => !!P && !isKids() && !P.practice && !P.team && !P.coop && !P.online && !P.beat && !P.free && !P.kit && !P.battle
  && !(typeof BATTLE !== 'undefined' && BATTLE.on) && (P.own || !!P.chal);
{ const pc = payCustomer; payCustomer = function (c) {
  const was = P && P.combo; pc(c);
  if (!P || P.practice) return;
  if (goalShift()) { goalBump('serve', 1, { shop: P.shop || 'bakery' }); if (P.combo >= 2 && !(was >= 2)) goalBump('combo'); }
  else if (isKids() && P.team && !P.coop && !P.online) goalBump('team');
}; }
{ const fl = finishLevel; finishLevel = function () {
  const own = goalShift(), shop = P && (P.shop || 'bakery'), mode = save.mode;
  fl();
  if (!own || !P || !P.result) return;
  const r = P.result;
  if (r.chal) { goalBump('chal'); goalBump('coins', P.coins); return; }
  if (r.team || r.beat || r.practice) return;
  if (r.stars > 0) goalBump('win', 1, { shop, mode, stars: r.stars });
  goalBump('coins', (r.coins ?? P.coins) + (r.bonus | 0)); // what was banked (after Replay pay)
}; }
{ const ds = dailyServed; dailyServed = function (c) {
  const st = dailyState(), n0 = st.n, d0 = st.done; ds(c);
  if (isKids()) return;
  if (st.n > n0) goalBump('dish', st.n - n0);
  if (st.done && !d0) goalBump('dishDone');
}; }
{ const sa = snackArrive; snackArrive = function (f) { sa(f); if (isKids()) goalBump('snack'); }; }
{ const sf = snackFull; snackFull = function () { const was = SN.phase; sf(); if (isKids() && was === 'eat' && SN.phase === 'full') goalBump('snackFull'); }; }
{ const ff = stickersFreeFed; stickersFreeFed = function () { ff(); if (isKids() && P && P.free) goalBump('free'); }; }

/* ---------- collecting ---------- */
function goalCollect(q) {
  if (!q || !goalDone(q) || q.paid) return false;
  q.paid = 1; save.coins += q.pay | 0; persist(); sfx.cash(); return true;
}
function goalCollectBonus() {
  if (!goalBonusReady()) return false;
  const g = goalsWeek(); g.wb = 1; g.wins = (g.wins | 0) + 1; save.coins += g.wbPay || goalBonus(); persist(); sfx.fanfare();
  award('goal_week');
  if (!S().reduceMotion) burst(500, 300, 40, { shape: 'confetti', colors: CONFETTI, speed: 420, g: 520, size: 14, life: 1.6 });
  return true;
}
STICKERS.push({ id: 'goal_week', name: 'Goal getter', how: 'Finish all three goals of a week', bg: '#d4f2ea',
  draw: r => soft(() => iconAt('goals', 0, 2, r * 1.15), '#4fbf9f') });
DIAMOND_SKIP.add('goal_week'); // picked by the calendar week, like the season stickers

/* ---------- the icon: a clipboard with a tick (STYLE-GUIDE 3, simple glyphs) ---------- */
ICON_GEO.goals = { parts: [IG('main', '#ffffff', IGrr(-16, -18, 32, 40, 6)), IG('main', '#ffffff', IGrr(-9, -23, 18, 10, 4)),
  IG('detail', 'T:#4fbf9f', IGrr(-4.5, -20, 9, 4, 2)),
  IG('line', '#4fbf9f', () => { ctx.beginPath(); ctx.moveTo(-8, 1); ctx.lineTo(-3, 6); ctx.lineTo(7, -4); }, 4.5, 1),
  IG('line', '#4fbf9f', () => { ctx.beginPath(); ctx.moveTo(-8, 14); ctx.lineTo(8, 14); }, 4, 1)] };
GLYPHS.goals = () => iconPaint('goals');
const GOAL_COL = '#4fbf9f';

/* ---------- the round Goals button on the title, under the gear (a red "!" when a reward is ready) ---------- */
let goalsFrom = 'title';
function openGoals() { goalsFrom = screenName; goalsTab = goalsReady() && !goalsState().d.some(q => goalDone(q) && !q.paid) ? 'week' : 'day'; go('goals'); }
{ const hud = hudButtons; hudButtons = function () {
  if (screenName === 'goals') { const B = hudB(), f = hdrFit(); return [{ id: 'back', x: safe.l + HUD_M, y: Math.max(safe.t, f.cy - B / 2), w: B, h: B, v: Math.min(B, f.v), cyv: f.cy, tap: () => go(goalsFrom && screens[goalsFrom] && goalsFrom !== 'goals' ? goalsFrom : 'title') }]; }
  const list = hud();
  if (screenName !== 'title') return list;
  const gear = list.find(b => b.id === 'gear'); if (!gear) return list;
  list.push({ id: 'goals', x: gear.x, y: gear.y + gear.h + 12, w: gear.w, h: gear.h, tap: openGoals, draw: () => {
    roundBtn(46, GOAL_COL); glyph('goals', 0, 0, HUD_GLYPH, GOAL_COL);
    if (goalsReady()) { const bb = S().reduceMotion ? 0 : Math.abs(Math.sin(T * 4)) * -6; circ(34, -34 + bb, 16, '#ff5a5a', 3, '#ffffff'); txt('!', 34, -35 + bb, 22, '#ffffff', 'center', 700); }
  } });
  return list;
}; }

/* ---------- the Goals screen: Today and This week tabs in the header band, three goal rows, the weekly bonus ----------
   (STYLE-GUIDE 4.1) Back and coins in the header; the tabs centred and slid right to clear the coins (like the Shop);
   the panel from HDR.row2; rows 96 tall SP.m apart; Collect buttons 88 tall. */
let goalsTab = 'day';
const GOAL_TABS = [['day', 'Today'], ['week', 'This week']], GOAL_TAB_W = 208;
const goalTabX = id => { const w = 2 * GOAL_TAB_W + SP.m, x0 = Math.max(500 - w / 2, hdrCoinX() + HDR.coinW + SP.m); return x0 + GOAL_TABS.findIndex(t => t[0] === id) * (GOAL_TAB_W + SP.m) + GOAL_TAB_W / 2; };
// Collect and Not yet are drawn the same height in their column (layout audit); Collect's tap area stays 88
const GOAL_BTN_H = 56;
const GP = { x: 60, w: 880, top: HDR.row2, bot: HDR.row2 + 480, row0: HDR.row2 + SP.l + 48, rowH: 96, btnW: 176 }; // 24 inside, top and bottom
const goalRowY = i => GP.row0 + i * (GP.rowH + SP.m);
const GOAL_FOOT = goalRowY(3); // the weekly bonus row / the note under the daily goals
const goalList = () => (goalsTab === 'week' ? goalsWeek().w : goalsState().d);
screens.goals = {
  enter() { Snd.setMood('menu'); goalsState(); goalsWeek(); },
  update(dt) { GOAL_TABS.forEach(t => bS('gt' + t[0]).update(dt)); },
  targets() {
    const out = GOAL_TABS.map(([id]) => ({ id: 'gt' + id, x: goalTabX(id), y: HDR.y, w: GOAL_TAB_W, h: 88, fn: () => { pressBtn('gt' + id); goalsTab = id; } }));
    goalList().forEach((q, i) => { if (goalDone(q) && !q.paid) out.push({ id: 'gc' + i, x: GP.x + GP.w - SP.m - SP.m - GP.btnW / 2, y: goalRowY(i), w: GP.btnW, h: 88,
      fn: () => { if (goalCollect(q)) { burst(GP.x + GP.w - 120, goalRowY(i), 16, { shape: 'star', colors: ['#ffd23d', '#ffffff'], speed: 260, g: 260, size: 11, life: 0.8 }); } } }); });
    if (goalsTab === 'week' && goalBonusReady()) out.push({ id: 'gbonus', x: GP.x + GP.w - SP.m - SP.m - GP.btnW / 2, y: GOAL_FOOT, w: GP.btnW, h: 88, fn: goalCollectBonus });
    return out;
  },
  draw() {
    drawMapBg(false);
    menuCoins();
    const ready = { day: goalsState().d.some(q => goalDone(q) && !q.paid), week: goalsWeek().w.some(q => goalDone(q) && !q.paid) || goalBonusReady() };
    for (const [id, label] of GOAL_TABS) {
      const x = goalTabX(id), on = goalsTab === id, k = bS('gt' + id).v;
      ctx.save(); ctx.translate(x, HDR.y); ctx.scale(k, k);
      // both tabs HDR.h + 8 tall (they were 64 and 60, and 8 from the panel under them)
      if (on) { button(0, 0, GOAL_TAB_W, HDR.h + 8, GOAL_COL); fittedLabel(label, 0, -4, GOAL_TAB_W - 40, TY.label, '#ffffff', 700, shade(GOAL_COL, -0.5)); }
      else { offPill(-GOAL_TAB_W / 2, -(HDR.h + 8) / 2, GOAL_TAB_W, HDR.h + 8, (HDR.h + 8) / 2); fittedLabel(label, 0, -2, GOAL_TAB_W - 40, TY.label, '#8a5a4a', 700); }
      if (ready[id]) { circ(GOAL_TAB_W / 2 - 14, -24, 12, '#ff5a5a', 3, '#ffffff'); }
      ctx.restore();
    }
    // the panel
    softShadow(GP.x, GP.top, GP.w, GP.bot - GP.top, 32, 14, 6, 0.2, 5); rr(GP.x, GP.top, GP.w, GP.bot - GP.top, 32); fs('#fff8f0', 5, '#c98b6a');
    stitch(GP.x + 10, GP.top + 10, GP.w - 20, GP.bot - GP.top - 20, 24);
    const week = goalsTab === 'week';
    goalList().forEach((q, i) => drawGoalRow(q, goalRowY(i), i));
    if (week) drawGoalBonus(GOAL_FOOT);
    else {
      const all = goalsState().d.every(q => q.paid);
      wrapLabel(all ? 'All done today! New goals tomorrow.' : 'New goals every day. Skipping a day is fine: nothing is lost.', 500, GOAL_FOOT, 760, TY.body, all ? '#207355' : '#8a5a4a', 600, 2);
    }
    drawParts();
  },
  down(p) { return navTap(this.targets(), p.s); },
  hint() { const t = this.targets().find(q => q.id.startsWith('gc') || q.id === 'gbonus'); if (t) showHint({ type: 'tap', x: t.x, y: t.y }); }
};
// one goal: picture, words, a bar with the count, the reward, and Collect (or a tick once collected)
function drawGoalRow(q, y, i) {
  const x0 = GP.x + SP.m + SP.s, w = GP.w - 2 * (SP.m + SP.s), done = goalDone(q), col = goalCol(q), look = (GOAL_LOOK[q.k] || ['star'])[0];
  rr(x0, y - GP.rowH / 2, w, GP.rowH, 24); fs(q.paid ? '#f3fbf6' : '#ffffff', 2, q.paid ? '#a9dcbd' : '#ecd5c4');
  const ix = x0 + 52; circ(ix, y, 32, col, 0); soft(() => iconAt(look, ix, y, 40), col);
  const tx = ix + 52, right = x0 + w - SP.m - GP.btnW - SP.m, rw = 104, tw = right - rw - SP.m - tx;
  ctx.font = `700 ${TY.label}px ${FONT}`; const s = dgText(q), size = clamp(TY.label * tw / Math.max(1, ctx.measureText(s).width), TY.min, TY.label);
  txt(s, tx, y - 16, size, INK, 'left', 700);
  // the bar and the count
  const cnt = `${(q.got | 0).toLocaleString('en-US')} / ${q.n.toLocaleString('en-US')}`; ctx.font = `700 ${TY.min}px ${FONT}`;
  const bw = tw - ctx.measureText(cnt).width - SP.m, f = clamp((q.got | 0) / q.n, 0, 1);
  rr(tx, y + 14, bw, 16, 8); fs('#f3e3d8', 0);
  if (f > 0) { rr(tx, y + 14, Math.max(16, bw * f), 16, 8); fs(done ? '#4fcf7a' : col, 0); }
  txt(cnt, tx + tw, y + 22, TY.min, '#8a5a4a', 'right', 700);
  // the reward
  const cx = right - rw / 2; coinIcon(cx - 30, y, 15); txt('+' + q.pay, cx + 12, y + 1, TY.body, '#9a6a0a', 'center', 700);
  // Collect, or a tick
  const bx = x0 + w - SP.m - GP.btnW / 2;
  if (q.paid) { const kx = bx - 62; circ(kx, y, 18, '#4fcf7a', 0); soft(() => { line(kx - 8, y, kx - 2, y + 6, 4.5, '#ffffff'); line(kx - 2, y + 6, kx + 9, y - 6, 4.5, '#ffffff'); }, '#4fcf7a'); txt('Collected', bx + 16, y + 1, TY.min, '#207355', 'center', 700); }
  else if (done) cafeButton(bx, y, GP.btnW, 'Collect', '#4fcf7a', GOAL_BTN_H);
  else { offPill(bx - GP.btnW / 2, y - GOAL_BTN_H / 2, GP.btnW, GOAL_BTN_H, GOAL_BTN_H / 2); txt('Not yet', bx, y - 2, TY.min, '#a08070', 'center', 700); }
}
// the weekly bonus: three ticks, the reward and Collect
function drawGoalBonus(y) {
  const g = goalsWeek(), x0 = GP.x + SP.m + SP.s, w = GP.w - 2 * (SP.m + SP.s), first = !save.stickers.goal_week, h = 96;
  rr(x0, y - h / 2, w, h, 24); fs(g.wb ? '#f3fbf6' : '#fff4d8', 2, g.wb ? '#a9dcbd' : '#ecc98a');
  for (let i = 0; i < 3; i++) { const cx = x0 + 40 + i * 44, on = g.w[i] && g.w[i].paid; circ(cx, y, 17, on ? '#4fcf7a' : '#efe2d8', 0);
    if (on) soft(() => { line(cx - 7, y, cx - 2, y + 5, 4, '#ffffff'); line(cx - 2, y + 5, cx + 8, y - 5, 4, '#ffffff'); }, '#4fcf7a'); }
  const tx = x0 + 40 + 2 * 44 + 36, bx = x0 + w - SP.m - GP.btnW / 2, tw = bx - GP.btnW / 2 - SP.m - tx;
  const lines = g.wb ? ['Week bonus collected!', 'New goals on Monday.'] : ['Finish all three this week', '+' + (g.wbPay || goalBonus()) + ' coins' + (first ? ' and a sticker' : '')];
  fittedLabel(lines[0], tx + tw / 2, y - 14, tw, TY.body, INK, 700); fittedLabel(lines[1], tx + tw / 2, y + 18, tw, TY.body, g.wb ? '#207355' : '#9a6a0a', 700);
  if (g.wb) { circ(bx, y, 22, '#4fcf7a', 0); soft(() => { line(bx - 9, y, bx - 3, y + 7, 5, '#ffffff'); line(bx - 3, y + 7, bx + 10, y - 7, 5, '#ffffff'); }, '#4fcf7a'); }
  else if (goalBonusReady()) cafeButton(bx, y, GP.btnW, 'Collect', '#4fcf7a', GOAL_BTN_H);
  else { offPill(bx - GP.btnW / 2, y - GOAL_BTN_H / 2, GP.btnW, GOAL_BTN_H, GOAL_BTN_H / 2); txt('Not yet', bx, y - 2, TY.min, '#a08070', 'center', 700); }
}

/* ---------- "Goal done!" notes: on the results card or the next menu, never during play ---------- */
const GOAL_TOAST_SCREENS = ['title', 'town', 'map', 'playhub'];
function goalToastShowing() {
  if (!goalToasts.length || stickerToasts.length || (typeof lvCard !== 'undefined' && lvCard) || trans || navCard || wnShow) return false;
  if (GOAL_TOAST_SCREENS.includes(screenName)) return true;
  return screenName === 'play' && !!P && !!P.result && P.result.t > 1.6 && !P.result.details && !P.result.code && !P.practice;
}
function drawGoalToast(dt) {
  if (screenName === 'goals') { goalToasts.length = 0; return; } // the screen itself shows it
  if (!goalToastShowing()) return;
  const q = goalToasts[0]; q.t += dt; if (q.t > 2.8) { goalToasts.shift(); return; }
  const onCard = screenName === 'play', k = q.t < 0.35 ? easeOutBack(q.t / 0.35) : q.t > 2.4 ? 1 - (q.t - 2.4) / 0.4 : 1, y = (onCard ? 50 : 92) + (1 - Math.min(1, k)) * -140;
  ctx.save(); ctx.globalAlpha = clamp(k, 0, 1); ctx.translate(500, y); if (onCard) ctx.scale(0.78, 0.78);
  softShadow(-230, -46, 460, 92, 46, 14, 6, 0.3, 5); rr(-230, -46, 460, 92, 46); fs('#fff8f0', 5, '#c98b6a');
  circ(-180, 0, 30, GOAL_COL, 0); soft(() => iconAt('goals', -180, 0, 38), GOAL_COL);
  if (q.kept) { fittedLabel('Kept for you!', 30, -16, 360, 26, '#207355', 700); fittedLabel('+' + q.kept + ' coins from finished goals', 30, 16, 360, TY.min, INK, 600); }
  else { fittedLabel('Goal done!', 30, -16, 360, 26, '#ff5a7a', 700); fittedLabel(dgText(q.q), 30, 16, 360, TY.min, INK, 600); }
  ctx.restore();
}
{ const st = drawStickerToast; drawStickerToast = function (dt) { st(dt); drawGoalToast(dt); }; }
// the rollover can happen while the app sits on the title overnight: check now and then on the menus
{ const tu = screens.title.update; screens.title.update = function (dt) { tu.call(this, dt); if (((T * 2) | 0) % 10 === 0) { goalsState(); goalsWeek(); } }; }
