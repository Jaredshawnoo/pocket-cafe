/* ---------- Chef Challenge: an endless day in one shop ----------
   Customers keep coming, a little faster each time. Three customers walk off and the day ends.
   Unlocks after level 5 of that shop. Uses everything the player has unlocked there.
   Never Relaxed (it needs timers): in Relaxed it plays like Normal. */
let chalBoot = false;
const CHAL_OPEN_AT = 4; // level index that has to be cleared (level 5)
const chalOpen = id => (levelsOf(id)[CHAL_OPEN_AT] || 0) > 0;
function startChallenge(shop) {
  let hi = 0; for (let i = 0; i < (SHOPS[shop]?.district ? districtCount : LEVEL_N); i++) if (unlockedAny(i, shop)) hi = i; // the challenge is shop-wide, so any setting's wins count
  chalBoot = true; try { startAny(shop, hi); } finally { chalBoot = false; }
  P.chal = { shop, best: (save.chal || {})[shop] || 0, chunk: 0, pat0: P.sp.patience, lives: 3 };
  P.sp = { ...P.sp, n: 1e9, newItem: null }; P.goals = [1e9, 1e9, 1e9];
  P.queue = P.queue.slice(0, 6); P.intro = true; P.introT = 0;
}
function chalTopUp() {
  if (P.spawned < P.queue.length - 1) return;
  const c = ++P.chal.chunk, sp2 = { ...P.sp, i: 40 + c * 3 + (P.lvl || 0), n: 6, maxItems: Math.min(4, P.sp.maxItems + (c >= 4 ? 1 : 0)) };
  P.queue.push(...(P.g ? genCustomersG(sp2) : genCustomers(sp2)));
}
function chalServed() { P.sp.patience = Math.max(P.chal.pat0 * 0.55, P.sp.patience * 0.975); P.sp.gap = Math.max(3.2, P.sp.gap * 0.97); }
function chalUpdate() {
  if (P.battle) { chalTopUp(); return; } // battle hearts are counted by the battle itself
  P.chal.lives = Math.max(0, 3 - P.lost);
  chalTopUp();
  if (!P.ended && P.lost >= 3) { scheduleFinish(0.9); }
}
function finishChallenge() {
  const shop = P.chal.shop, s = P.served; save.chal = save.chal || {};
  const prev = save.chal[shop] || 0; save.chal[shop] = Math.max(prev, s);
  // Challenge bests per difficulty for the leaderboards; Relaxed plays a challenge like Normal.
  { const m = save.mode === 'relaxed' ? 'normal' : save.mode; if (BOARD_MODES.includes(m)) { const c = ((save.chalM ||= {})[m] ||= {}); c[shop] = Math.max(c[shop] || 0, s); } } save.coins += P.coins; if(persist()) goalNotice();
  boardSync(); // a best on this setting counts even when another setting has a higher one
  if (s >= 10) award('chal_10'); if (s >= 25) award('chal_25'); if (s >= 50) award('chal_50');
  P.result = { t: 0, chal: true, stars: 0, newBest: s > prev && s > 0, snd: [false, false, false] };
  if (P.result.newBest) { sfx.fanfare(); burst(500, 100, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 }); } else sfx.star();
}
function trophyIcon(x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rr(-12, 18, 24, 8, 3); fs('#c98a2a', 2.5, '#7a4a0a'); rr(-5, 8, 10, 12, 2); fs('#ffcf3d', 2.5, '#9a6a0a');
  ctx.beginPath(); ctx.arc(-17, -8, 8, Math.PI * 0.5, Math.PI * 1.5); fs(null, 4, '#9a6a0a'); // the handles share the icon stroke (fs)
  ctx.beginPath(); ctx.arc(17, -8, 8, -Math.PI * 0.5, Math.PI * 0.5); fs(null, 4, '#9a6a0a');
  ctx.beginPath(); ctx.moveTo(-16, -18); ctx.lineTo(16, -18); ctx.quadraticCurveTo(16, 8, 0, 10); ctx.quadraticCurveTo(-16, 8, -16, -18); ctx.closePath(); fs(glow(-4, -10, 20, '#ffd23d'), 2.5, '#9a6a0a');
  starPath(0, -6, 6); fs('#fff6c8', 0); gloss(-8, -12, 3, 5, 0.6);
  ctx.restore();
}
function drawChalHud() {
  pill(318, 10, 364, 54, '#ffffff', '#c9a896');
  trophyIcon(350, 36, 0.62); txt(String(P.served), 392, 38, 28, INK, 'center', 700);
  const ck = stS('coins').v; ctx.save(); ctx.translate(448, 37); ctx.scale(ck, ck); coinIcon(0, 0, 15); ctx.restore(); txt(String(P.coins), 486, 38, 22, INK, 'center', 700);
  for (let i = 0; i < 3; i++) heartIcon(560 + i * 36, 37, 13, i < P.chal.lives);
}
function drawChalIntro() {
  txt('Chef Challenge', 500, 158, 44, '#ff8a3a', 'center', 700, true, '#8a3a2e');
  txt(SHOP_NAME(P.chal.shop), 500, 206, 26, INK, 'center', 700);
  trophyIcon(500, 278, 1.9);
  txt('Customers keep coming, faster and faster!', 500, 350, 22, '#8a5a4a', 'center', 600);
  for (let i = 0; i < 3; i++) heartIcon(326 + i * 30, 392, 12, true);
  txt('3 misses and the day ends', 416, 393, 20, '#8a5a4a', 'left', 600);
  if (P.chal.best) { rr(612, 260, 116, 40, 20); fs('#fff1c8', 3, '#e8b04a'); txt(`Best: ${P.chal.best}`, 670, 281, 20, '#9a6a0a', 'center', 700); }
}
function drawChalResult() {
  const r = P.result; txt(r.newBest ? 'New best!' : 'Great shift!', 500, 158, 46, r.newBest ? '#ff8a3a' : '#ff5a7a', 'center', 700, true, '#8a3a2e');
  const pk = easeOutBack(Math.min(1, r.t * 2.5)); ctx.save(); ctx.translate(500, 252); ctx.scale(pk, pk); trophyIcon(-86, 0, 1.6); txt(String(P.served), 30, 4, 72, INK, 'center', 700); ctx.restore();
  txt('customers served', 500, 314, 22, '#8a5a4a', 'center', 600);
  { ctx.font = `700 32px ${FONT}`; const tw = ctx.measureText(`+${P.coins}`).width, x0 = 500 - (44 + tw) / 2; coinIcon(x0 + 18, 360, 18); txt(`+${P.coins}`, x0 + 44, 362, 32, INK, 'left', 700); }
  txt(`Best: ${Math.max(P.served, P.chal.best)}`, 500, 404, 22, '#9a6a0a', 'center', 700);
}

/* ---------- chef ranks: from all the stars across Food Street ---------- */
const RANKS = [[0, 'Kitchen Helper'], [15, 'Junior Chef'], [45, 'Chef'], [90, 'Head Chef'], [135, 'Master Chef'], [180, 'Food Street Star'], [260, 'Kitchen Legend']];
// every shop counts: the first five and the Food Street kitchens
const totalStars = () => [...SHOP_LIST, ...Object.keys(SHOPS).filter(id => SHOPS[id].district)].reduce((a, id) => a + shopStars(id), 0);
function rankIdx(s = totalStars()) { let r = 0; RANKS.forEach((x, i) => { if (s >= x[0]) r = i; }); return r; }
function chefHat(x, y, k = 1, band = '#ff8fb3') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  [[-14, -10, 13], [0, -16, 15], [14, -10, 13]].forEach(([a, b, r]) => circ(a, b, r, '#ffffff', 3, '#b8a49a'));
  rr(-20, -8, 40, 22, 6); fs('#ffffff', 3, '#b8a49a'); rr(-20, 6, 40, 8, 3); fs(band, 0);
  ctx.restore();
}
/* ---------- Chef Level: the stars as numbered levels (Jared, Dec 17: "make a leveling system") ----------
   34 levels over the 780 stars: small steps early (3 to 5 stars), bigger ones later (40 to 60).
   The steps sit on the star totals that open the decor sets (SET_NEED in v_boutique.js) and the ranks (RANKS),
   so most levels open a set and the rank names become titles across bands of levels.
   Kids mode scales the totals to its 300 stars, as the sets did before. */
const LV_STARS = [0, 3, 6, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 105, 120, 135, 160, 180, 200, 230, 260, 290, 320, 350, 390, 430, 470, 510, 550, 600, 660, 720, 780];
const LV_MAX = LV_STARS.length;
// the stars that reach level L (1 to LV_MAX) on this chef's setting
const lvStars = L => { const s = LV_STARS[clamp(L, 1, LV_MAX) - 1]; return isKids() ? Math.ceil(s * 300 / 780) : s; };
function chefLevel(s = totalStars()) { let L = 1; for (let i = 2; i <= LV_MAX; i++) if (s >= lvStars(i)) L = i; return L; }
// the level whose (full-game) star total is the highest at or under n: a set that opened at n stars opens at this level
function lvFor(n) { let L = 1; LV_STARS.forEach((s, i) => { if (s <= n) L = i + 1; }); return L; }
// the title for a level: the rank whose stars the level's (full-game) total has reached
const lvTitle = L => RANKS[rankIdx(LV_STARS[clamp(L, 1, LV_MAX) - 1])][1];
const lvHat = L => ['#ff8fb3', '#7fd6c2', '#ffb03a', '#8fc3ff', '#c3a2f2', '#ffd23d', '#ff5a4a'][rankIdx(LV_STARS[clamp(L, 1, LV_MAX) - 1])];
// progress from this level to the next: { L, next, have, need, f }
function lvProgress(s = totalStars()) { const L = chefLevel(s); if (L >= LV_MAX) return { L, next: 0, have: 0, need: 0, f: 1 }; const a = lvStars(L), b = lvStars(L + 1); return { L, next: L + 1, have: s - a, need: b - a, f: clamp((s - a) / (b - a), 0, 1), left: b - s }; }
function checkRanks() { const r = rankIdx(); for (let i = 1; i <= Math.min(4, r); i++) award('rank_' + i); }
// The Chef Level badge (Food Street): "Lv 12 · Head Chef", a bar to the next level and the stars still to earn.
const lvName = L => 'Lv ' + L + ' \u00b7 ' + lvTitle(L);
// The pill (STYLE-GUIDE 4.1, 8-point grid): SP.m padding; row 1 the hat, "Lv 12 · Head Chef" (TY.body) and, on the right,
// "15 ★ to Lv 13" (TY.min); row 2 the bar, the full inside width. 72 tall from `top`, centred on x.
const LV_PILL_H = 72;
function lvPillParts() {
  const g = lvProgress(), L = g.L, name = lvName(L);
  ctx.font = `700 ${TY.body}px ${FONT}`; const nw = ctx.measureText(name).width;
  const right = g.next ? [String(g.left), ' to Lv ' + g.next] : ['Top level!', ''];
  ctx.font = `700 ${TY.min}px ${FONT}`; const rw = ctx.measureText(right[0]).width + (g.next ? 26 : 0) + ctx.measureText(right[1]).width;
  return { g, L, name, nw, right, rw, w: Math.max(440, SP.m + 40 + SP.s + nw + SP.l + rw + SP.m) };
}
function rankBadgeW() { return lvPillParts().w; }
function drawRankBadge(top, x = 500) {
  const { g, L, name, right, rw, w } = lvPillParts(), x0 = x - w / 2, x1 = x + w / 2, y1 = top + 28, by = top + 48;
  rr(x0, top, w, LV_PILL_H, 24); fs('#fffaf3', 3, '#c98b6a');
  chefHat(x0 + SP.m + 20, y1 + 2, 0.62, lvHat(L));
  txt(name, x0 + SP.m + 40 + SP.s, y1, TY.body, INK, 'left', 700);
  // the stars to go: number, star, words, right-aligned to the padding
  let rx = x1 - SP.m - rw; ctx.font = `700 ${TY.min}px ${FONT}`;
  txt(right[0], rx, y1, TY.min, '#9a6a0a', 'left', 700); rx += ctx.measureText(right[0]).width;
  if (g.next) { starIcon(rx + 13, y1 - 1, 10, true); txt(right[1], rx + 26, y1, TY.min, '#9a6a0a', 'left', 700); }
  const bx = x0 + SP.m, bw = w - 2 * SP.m;
  rr(bx, by, bw, 10, 5); fs('#f3e3d8', 0); rr(bx, by, Math.max(10, bw * g.f), 10, 5); fs('#ffc23d', 0);
}

/* ---------- sticker book, page 2 ---------- */
const stkSide = id => r => drawSide(id, 0, 4, r / 40);
const stkShopDish = (shop, o) => r => { const sv = P; P = { g: SHOPS[shop] }; SHOPS[shop].draw({ k: 'g', cooked: true, ...o }, 0, r * ({ burger: 0.68, pizza: 0.18, pasta: 0.38, taco: 0.52 }[shop]), r / 68); P = sv; };
const stkChilis = n => r => { for (let i = 0; i < n; i++) drawChili((i - (n - 1) / 2) * r * 0.36, 2, r / 34); };
STICKERS.push(
  ...Object.keys(SIDES).filter(id => SIDES[id].shop !== 'burger').map(id => ({ id: 'first_' + id, name: SIDES[id].name, how: `Serve ${SIDES[id].name.toLowerCase()}`, bg: { donut: '#ffd6e2', cocoa: '#dce8fa', gbread: '#fff0c4', cone: '#ffe0ea', churro: '#ffe7c4', nachos: '#fff3b8', bstick: '#f6e6cc', gelato: '#d6f4e2' }[id], draw: stkSide(id) })),
  { id: 'hard_win', name: 'Spicy!', how: 'Win a level on Hard', bg: '#ffd6cc', draw: stkChilis(1) },
  { id: 'hard_five', name: 'Hot streak', how: 'Win 5 levels on Hard', bg: '#ffc8b8', draw: stkChilis(2) },
  { id: 'hard_all', name: 'Fire chef', how: 'Win all 15 levels of one shop on Hard', bg: '#ffb8a8', draw: stkChilis(3) },
  { id: 'champ_pizza', name: 'Pizza champion', how: 'Finish all 15 Pizza Place levels', bg: '#ffe2c4', draw: stkShopDish('pizza', { choice: 'tomato', tops: ['cheese', 'olive', 'pepperoni'] }) },
  { id: 'champ_taco', name: 'Taco champion', how: 'Finish all 15 Taco Town levels', bg: '#fff0b0', draw: stkShopDish('taco', { choice: 'chicken', tops: ['guac', 'salsa', 'tcheese'] }) },
  { id: 'champ_pasta', name: 'Pasta champion', how: 'Finish all 15 Pasta Palace levels', bg: '#dce8fa', draw: stkShopDish('pasta', { choice: 'pesto', tops: ['basil', 'parmesan', 'peas'] }) },
  { id: 'free_pizza', name: 'Pizza party', how: 'Feed 10 friends in the Free Kitchen pizza shop', bg: '#ffe0d6', draw: r => { stkShopDish('pizza', { choice: 'white', tops: ['mushroom'] })(r * 0.85); heartIcon(r * 0.42, -r * 0.42, r * 0.2, true); } },
  { id: 'free_taco', name: 'Taco party', how: 'Feed 10 friends in the Free Kitchen taco shop', bg: '#f4f8c8', draw: r => { stkShopDish('taco', { choice: 'beans', tops: ['corn'] })(r * 0.85); heartIcon(r * 0.42, -r * 0.42, r * 0.2, true); } },
  { id: 'free_pasta', name: 'Pasta party', how: 'Feed 10 friends in the Free Kitchen pasta shop', bg: '#e8f0ff', draw: r => { stkShopDish('pasta', { choice: 'cream', tops: ['meatball'] })(r * 0.85); heartIcon(r * 0.42, -r * 0.42, r * 0.2, true); } },
  { id: 'free_100', name: 'Big heart', how: 'Feed 100 friends in Free Kitchen', bg: '#ffd6e2', draw: r => heartIcon(0, 2, r * 0.5, true) },
  { id: 'chal_10', name: 'Busy shift', how: 'Serve 10 in a Chef Challenge', bg: '#fff0c8', draw: r => trophyIcon(0, 0, r / 44) },
  { id: 'chal_25', name: 'Rush hour', how: 'Serve 25 in a Chef Challenge', bg: '#ffe0b0', draw: r => { trophyIcon(0, 0, r / 40); txt('25', r * 0.4, r * 0.42, r * 0.34, '#9a5a0a', 'center', 700, true, '#ffffff'); } },
  { id: 'chal_50', name: 'Legend', how: 'Serve 50 in a Chef Challenge', bg: '#ffd0a0', draw: r => { starPath(0, 0, r * 0.66, 10, 0.75); fs('#fff1a8', 0); trophyIcon(0, 0, r / 40); txt('50', r * 0.4, r * 0.42, r * 0.34, '#9a5a0a', 'center', 700, true, '#ffffff'); } },
  ...[1, 2, 3, 4].map(i => ({ id: 'rank_' + i, name: RANKS[i][1], how: `Earn ${RANKS[i][0]} stars across Food Street`, bg: ['', '#d4f2ea', '#fff0c8', '#dce8fa', '#ece0ff'][i], draw: r => chefHat(0, 4, r / 34, ['', '#7fd6c2', '#ffb03a', '#8fc3ff', '#c3a2f2'][i]) })),
  { id: 'loaded', name: 'Loaded!', how: 'Serve a dish with 4 toppings (Hard)', bg: '#ffe2c4', draw: stkShopDish('pizza', { choice: 'tomato', tops: ['cheese', 'mushroom', 'olive', 'pepper'] }) },
  { id: 'street_star', name: 'Whole street', how: 'Open every shop on Food Street', bg: '#d8ecff', draw: r => { blit(shopMini('taco'), -r * 0.22, -r * 0.08, 300, 230, r / 190); blit(shopMini('pizza'), r * 0.22, r * 0.12, 300, 230, r / 190); } },
  { id: 'smiles_250', name: '250 smiles', how: 'Serve 250 customers', bg: '#d6f4e2', draw: r => { drawMoodFace(0, -4, 1, r * 0.42); txt('250', 0, r * 0.52, r * 0.3, '#2f7a4a', 'center', 700, true, '#ffffff'); } },
  { id: 'combo5', name: 'Super combo', how: 'Get a ×5 combo', bg: '#ffd8a8', draw: r => { starPath(0, 0, r * 0.66, 10, 0.6); fs(glow(0, 0, r * 0.6, '#ff8a3a'), 3, '#9a3a0a'); txt('×5', 0, 2, r * 0.42, '#ffffff', 'center', 700, true, '#9a3a0a'); } },
  { id: 'rich', name: 'Piggy bank', how: 'Have 1,000 coins at once', bg: '#fff1a8', draw: r => { [[-0.3, 0.25], [0.3, 0.25], [0, -0.05], [-0.15, -0.35], [0.18, -0.38]].forEach(([a, b]) => coinIcon(a * r, b * r, r * 0.3)); } }
);
const STK_PAGE = 30;
// sticker hooks for the new content
function stickersAfterLevel(stars) {
  const hk = Object.keys(save.hard || {}); if (hk.length >= 1) award('hard_win'); if (hk.length >= 5) award('hard_five');
  if (SHOP_LIST.some(id => hk.filter(k => k.startsWith(id + ':') && +k.split(':')[1] < MAIN_N).length >= MAIN_N)) award('hard_all');
  ['pizza', 'taco', 'pasta', 'burger'].forEach(id => { if (Object.keys(levelsOf(id)).filter(k => k < MAIN_N && levelsOf(id)[k] > 0).length >= MAIN_N) award('champ_' + id); });
  if (save.coins >= 1000) award('rich'); checkRanks();
}
function stickersFreeFed() {
  if (!P || !P.free) return; const st = save.stats; st.free = st.free || {}; const id = P.shop || 'bakery'; st.free[id] = (st.free[id] || 0) + 1;
  if (id !== 'bakery' && st.free[id] >= 10) award('free_' + id);
  if (Object.values(st.free).reduce((a, b) => a + b, 0) >= 100) award('free_100');
}

// which shop's music to play: the shop being played, or the one picked on the map
function musicShop() { if (screenName === 'battle' && BATTLE.on) return BATTLE.shop; if (screenName === 'play' && P && P.shop) return P.shop; if (screenName === 'map') return curShop; return 'bakery'; }

/* ---------- sticker book, page 3: Burger Bar and new friends ---------- */
STICKERS.push(
  { id: 'open_burger', name: 'Burger Bar', how: 'Open the Burger Bar', bg: '#d8f0ff', draw: r => blit(shopMini('burger'), 0, 4, 300, 230, r / 150) },
  { id: 'first_burger', name: 'First burger', how: 'Serve a burger', bg: '#ffe8c8', draw: stkShopDish('burger', { choice: 'patty', tops: ['bcheese', 'lettuce'] }) },
  { id: 'first_fries', name: 'Fries', how: 'Serve fries', bg: '#fff3b8', draw: stkSide('fries') },
  { id: 'first_sundae', name: 'Sundaes', how: 'Serve a sundae', bg: '#ffe0ea', draw: stkSide('sundae') },
  { id: 'champ_burger', name: 'Burger champion', how: 'Finish all 15 Burger Bar levels', bg: '#d8f0ff', draw: stkShopDish('burger', { choice: 'chickp', tops: ['bcheese', 'btomato', 'lettuce', 'pickle'] }) },
  { id: 'free_burger', name: 'Burger party', how: 'Feed 10 friends in the Free Kitchen burger shop', bg: '#ffe0d6', draw: r => { stkShopDish('burger', { choice: 'veggie', tops: ['lettuce'] })(r * 0.85); heartIcon(r * 0.42, -r * 0.42, r * 0.2, true); } },
  ...['cat', 'panda', 'fox', 'penguin'].map(k => ({ id: 'meet_' + k, name: k[0].toUpperCase() + k.slice(1) + ' friend', how: 'Serve a ' + k, bg: { cat: '#ffe8d0', panda: '#eef0f4', fox: '#ffe0c8', penguin: '#dce8fa' }[k], draw: critStk(k) }))
);

/* ---------- special guests: the Food Critic (level 7+) and Twins (level 5+) ---------- */
function specialGuests(list, sp) {
  const free = i => list[i] && !list[i].vip && !list[i].critic && !list[i].twin;
  if (sp.i >= 6 && list.length > 3) { let i = list.length - 2; while (i > 0 && !free(i)) i--; if (i > 0 && free(i)) { const c = list[i]; c.critic = true; c.acc = 'none';
    const it = c.items.find(x => x.t === 'main' || x.t === 'cup');
    if (it && it.t === 'main') { const g = SHOPS[sp.shop], have = g.tops.filter(t => sp.have.includes(t.id)).map(t => t.id); it.tops = have.slice(0, Math.min(have.length, relaxed() ? 3 : D().maxTops + (sp.i >= MAIN_N ? 1 : 0), 4)).sort(); }
    else if (it && it.t === 'cup') { if (sp.have.includes('spr')) it.spr = true; if (sp.have.includes('cherry')) it.cherry = true; }
    // The critic's dish leads the order, and the rest still has to fit the bubble.
    if (it) c.items = fitOrder([it, ...c.items.filter(x => x !== it)], SHOPS[sp.shop] || null); } }
  if (sp.i >= 4 && list.length > 4) { const i = 2; if (free(i)) { const c = list[i], it = c.items.find(x => x.t !== 'juice') || c.items[0]; c.twin = true; c.acc = 'none'; c.items = [{ ...it }, { ...it }];
    // Twins order the same dish twice, so it loses toppings until both fit the bubble.
    while (!orderFits(c.items, SHOPS[sp.shop] || null) && c.items[0].tops?.length) { const tops = c.items[0].tops.slice(0, -1); c.items = c.items.map(x => ({ ...x, tops })); } } }
}
STICKERS.push(
  { id: 'critic', name: 'Food critic', how: 'Serve a food critic', bg: '#ece0ff', draw: r => drawCritter({ kind: 'cat', col: '#cfcfd8', acc: 'none', mood: 'happy', blink: 0, critic: true }, 0, 8, r * 0.5) },
  { id: 'twins', name: 'Twins', how: 'Serve the twins', bg: '#d4f2ea', draw: r => { drawCritter({ kind: 'chick', col: '#ffd84d', acc: 'none', mood: 'happy', blink: 0, arr: 7 }, r * 0.3, r * 0.2, r * 0.3); drawCritter({ kind: 'chick', col: '#ffd84d', acc: 'none', mood: 'happy', blink: 0 }, -r * 0.12, 0, r * 0.44); } }
);

/* ---------- Expert stickers ---------- */
STICKERS.push(
  { id: 'expert_1', name: 'Expert chef', how: 'Beat an Expert level (16-20)', bg: '#ece0ff', draw: r => { starPath(0, 2, r * 0.6, 5, 0.5); fs(glow(0, 0, r * 0.6, '#c3a2f2'), 3, '#4a2a8a'); txt('16', 0, 6, r * 0.34, '#ffffff', 'center', 700, true, '#4a2a8a'); } },
  { id: 'night_owl', name: 'Night shift', how: 'Cook under the stars (an Expert level)', bg: '#d8dcf4', draw: r => { circ(0, 0, r * 0.62, '#26345e', 0); circ(-r * 0.12, -r * 0.06, r * 0.3, '#fff3c4', 0); circ(r * 0.02, -r * 0.16, r * 0.28, '#26345e', 0); [[r * 0.3, -r * 0.3], [r * 0.38, r * 0.12], [-r * 0.3, r * 0.34]].forEach(([x, y]) => { starPath(x, y, r * 0.08, 4, 0.4); fs('#fff6c8', 0); }); } },
  { id: 'expert_all', name: 'Expert of experts', how: 'Beat all 5 Expert levels in one shop', bg: '#e4d4ff', draw: r => { [-1, 0, 1].forEach(k => { starPath(k * r * 0.34, k ? r * 0.08 : -r * 0.1, r * (k ? 0.26 : 0.34), 5, 0.5); fs(glow(0, 0, r * 0.4, '#c3a2f2'), 2.5, '#4a2a8a'); }); } }
);
function stickersExpert() {
  if (!P || P.chal || P.free || P.lvl < MAIN_N) return; award('night_owl');
  if (P.result && P.result.stars > 0) award('expert_1');
  const lv = levelsOf(P.shop || 'bakery'); let n = 0; for (let i = MAIN_N; i < LEVEL_N; i++) if ((lv[i] || 0) > 0) n++; if (n >= LEVEL_N - MAIN_N) award('expert_all');
}
