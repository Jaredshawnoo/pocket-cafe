/* =====================================================================
   DISH OF THE DAY (v0.61)
   Each day one open shop features one flavour the chef already has. Customers there ask for it more often,
   and each special dish served puts +3 coins straight in the coin jar. That's outside the level's own coins,
   so stars, leaderboards and friends' score codes stay fair. Five in a day pays +15 more, and the sticker
   comes after five such days (any days, never a streak). Offline, every mode including Relaxed and Kids,
   and no timers: the special just waits for whenever the chef plays.
   ===================================================================== */
// +3 and +15 since the coin balance (Dec 17 2026; were +5 and +25), the same share of a shift as before.
const DAILY_EACH = 3, DAILY_GOAL = 5, DAILY_DONE = 15, DAILY_DAYS = 5;
// Kids chefs only see the first five shops, so Food Street kitchens are never their special
const dailyShopOpen = id => id === 'bakery' || (SHOPS[id]?.district ? !isKids() && townOpen(SHOPS[id].index + 5) : !!save.open[id]);
// the flavours this chef can already make in a shop (those of the furthest level they can play)
function dailyFlavours(id) {
  const L = Object.keys(levelsOf(id)).length;
  if (id === 'bakery') return UNLOCKS.slice(0, L + 1).filter(f => FROST[f]);
  const g = SHOPS[id], have = [].concat(...unlockList(g).slice(0, L + 1));
  return g.choices.filter(c => have.includes(c.id)).map(c => c.id);
}
function dailyPick(day) {
  const chef = PROF.list[PROF.cur].id, shops = ['bakery', ...SHOP_LIST.filter(s => s !== 'bakery'), ...TOWN_IDS].filter(dailyShopOpen);
  const r = mulberry32(day * 7919 + chef * 104729), shop = shops[(r() * shops.length) | 0], fl = dailyFlavours(shop);
  return { shop, flavor: fl[(r() * fl.length) | 0] };
}
// Today's special is picked once per day and chef, then kept in the save so it never changes mid-day.
function dailyToday() {
  const st = dailyState();
  if (!st.shop || !dailyShopOpen(st.shop) || !dailyFlavours(st.shop).includes(st.flavor)) Object.assign(st, dailyPick(st.day));
  const bakery = st.shop === 'bakery';
  if (!st.flavor) return null;
  return { day: st.day, shop: st.shop, flavor: st.flavor, bakery, name: bakery ? FROST[st.flavor].name + ' cupcake' : SHOPS[st.shop].choices.find(c => c.id === st.flavor).name };
}
function dailyState() {
  const day = dayNum(); let s = save.daily;
  if (!s || s.day !== day) s = save.daily = { day, n: 0, done: false, days: (s && s.days) || 0 };
  return s;
}
const dailyKey = d => (d.bakery ? 'frost' : 'choice');
// P.own: startChallenge and startTeam only set P.chal / P.team after startAny (where dailyMark runs) returns.
const dailyLevel = () => !!P && P.own && !P.practice && !P.chal && !P.team && !P.coop && !P.online && !P.beat && !P.free && !P.kit && !P.battle
  && !(typeof BATTLE !== 'undefined' && BATTLE.on);
// After a level starts in today's shop, about 4 in 10 customers ask for the special.
function dailyMark() {
  if (DAILY_OFF || !dailyLevel()) return;
  const d = dailyToday(); if (!d || (P.shop || 'bakery') !== d.shop || !P.sp.have.includes(d.flavor)) return;
  const key = dailyKey(d), kind = d.bakery ? 'cup' : 'main', r = mulberry32(d.day * 31 + P.lvl * 7 + 3);
  P.daily = { n: 0, coins: 0 };
  P.queue.forEach(c => {
    const it = c.items.find(x => x.t === kind); if (!it) return;
    // twins keep matching plates, so both change together
    if (it[key] !== d.flavor && r() < 0.4) (c.twin ? c.items.filter(x => x.t === kind) : [it]).forEach(x => x[key] = d.flavor);
    if (c.items.some(x => x[key] === d.flavor)) c.daily = true;
  });
}
function dailyServed(c) {
  const d = dailyToday(); if (!d) return;
  const n = c.items.filter(x => x[dailyKey(d)] === d.flavor).length; if (!n) return;
  const st = dailyState(), pay = DAILY_EACH * n;
  save.coins += pay; st.n += n; P.daily.n += n; P.daily.coins += pay;
  later(0.7, () => popup(c.x, c.y - 160, 'Dish of the day +' + pay, '#ffd23d', 28));
  if (!st.done && st.n >= DAILY_GOAL) {
    st.done = true; st.days++; save.coins += DAILY_DONE; P.daily.coins += DAILY_DONE;
    later(1.3, () => { popup(500, 250, 'Dish of the day done! +' + DAILY_DONE, '#ffd23d', 40); sfx.star(); });
    if (st.days >= DAILY_DAYS) award('daily_chef');
  }
}
// recipe practice starts a level and then swaps in its own customer: no special there, and today's pick stays untouched
let DAILY_OFF = false;
{ const sp = startPractice; startPractice = function () { DAILY_OFF = true; try { sp(); } finally { DAILY_OFF = false; } }; }
{ const sa = startAny; startAny = function (shop, i) { sa(shop, i); dailyMark(); }; }
{ const pc = payCustomer; payCustomer = function (c) { pc(c); if (c.daily && P && P.daily && !P.practice) dailyServed(c); }; }

/* ---------- where the special shows ---------- */
// a gold star on the bubble of a customer who wants the special
{ const db = drawBubble; drawBubble = function (c) {
  db(c);
  if (!c.daily || c.state !== 'wait' || c.t < 0.25 || !c.items.length) return;
  const b = bubbleLayout(c); starPath(b.bx - b.w / 2 + 8, b.top + 6, 14, 5, 0.5); fs('#ffd23d', 2.5, '#9a6a0a');
}; }
function dailyDish(d, x, y) {
  if (d.bakery) return drawCupcake({ frost: d.flavor, state: 'baked' }, x, y + 22, 0.95);
  const g = SHOPS[d.shop];
  if (g.district) return districtPiece(g.menu.find(m => m.id === d.flavor).art, x, y, 1.72);
  const saved = P; if (!P || P.g !== g) P = { g }; try { g.draw({ k: 'g', choice: d.flavor, tops: [], cooked: true }, x, y + 36, 1.15); } finally { P = saved; }
}
// the level card, in place of "N hungry customers"
function drawDailyIntro() {
  const d = dailyToday(), st = dailyState(), cx = 400;
  starPath(cx, 284, 66, 10, 0.75, T); fs('#fff1a8', 0); dailyDish(d, cx, 284);
  txt('Dish of the day!', 590, 246, 32, '#e08a00', 'center', 700, true, '#ffffff');
  fittedLabel(d.name, 590, 284, 300, 24, INK, 700);
  fittedLabel(st.done ? 'Done today: +' + DAILY_EACH + ' coins each still' : '+' + DAILY_EACH + ' coins each, ' + Math.min(st.n, DAILY_GOAL) + ' of ' + DAILY_GOAL + ' today', 590, 316, 300, 19, '#8a5a4a', 600);
}
// a gold star badge on the corner of today's shop in the street (a green tick once it's done)
function dailyTag(x, y) {
  const st = dailyState(), spin = S().reduceMotion ? 0 : Math.sin(T * 2) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
  starPath(0, 0, 27, 5, 0.52); fs(st.done ? '#7fdc9a' : '#ffd23d', 3.5, st.done ? '#1f7a3e' : '#9a6a0a');
  if (st.done) { line(-8, 1, -2, 7, 4, '#ffffff'); line(-2, 7, 9, -6, 4, '#ffffff'); } else gloss(-6, -6, 5, 3, 0.6);
  ctx.restore();
}
{ const dsc = drawStreetCard; drawStreetCard = function (id, i) {
  dsc(id, i);
  if (townFree) return; const d = dailyToday(); if (!d || d.shop !== id) return;
  const p = townPos(i); if (p.x < VX0 - 100 || p.x > VX1 + 100) return;
  const k = bS('t' + id).v; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); dailyTag(74, -84); ctx.restore();
}; }
STICKERS.push({ id: 'daily_chef', name: 'Dish of the day', how: 'Finish the dish of the day on 5 days', bg: '#fff1a8',
  draw: r => { starPath(0, 2, r * 0.55, 5, 0.5); fs('#ffd23d', 3, '#9a6a0a'); } });
