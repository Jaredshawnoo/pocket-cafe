/* ---------- Chef Challenge: an endless day in one shop ----------
   Customers keep coming, a little faster each time. Three customers walk off and the day ends.
   Unlocks after level 5 of that shop. Uses everything the player has unlocked there.
   Never Relaxed (it needs timers): in Relaxed it plays like Normal. */
let chalBoot = false;
const CHAL_OPEN_AT = 4; // level index that has to be cleared (level 5)
const chalOpen = id => (levelsOf(id)[CHAL_OPEN_AT] || 0) > 0;
function startChallenge(shop) {
  let hi = 0; for (let i = 0; i < LEVEL_N; i++) if (unlocked(i, shop)) hi = i;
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
  P.chal.lives = Math.max(0, 3 - P.lost);
  chalTopUp();
  if (!P.ended && P.lost >= 3) { P.ended = true; later(0.9, finishLevel); }
}
function finishChallenge() {
  const shop = P.chal.shop, s = P.served; save.chal = save.chal || {};
  const prev = save.chal[shop] || 0; save.chal[shop] = Math.max(prev, s); save.coins += P.coins; persist();
  if (s >= 10) award('chal_10'); if (s >= 25) award('chal_25'); if (s >= 50) award('chal_50');
  P.result = { t: 0, chal: true, stars: 0, newBest: s > prev && s > 0, snd: [false, false, false] };
  if (P.result.newBest) { sfx.fanfare(); burst(500, 100, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 }); } else sfx.star();
}
function trophyIcon(x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rr(-12, 18, 24, 8, 3); fs('#c98a2a', 2.5, '#7a4a0a'); rr(-5, 8, 10, 12, 2); fs('#ffcf3d', 2.5, '#9a6a0a');
  ctx.beginPath(); ctx.arc(-17, -8, 8, Math.PI * 0.5, Math.PI * 1.5); ctx.lineWidth = 4; ctx.strokeStyle = '#9a6a0a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(17, -8, 8, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -18); ctx.lineTo(16, -18); ctx.quadraticCurveTo(16, 8, 0, 10); ctx.quadraticCurveTo(-16, 8, -16, -18); ctx.closePath(); fs(glow(-4, -10, 20, '#ffd23d'), 2.5, '#9a6a0a');
  starPath(0, -6, 6); fs('#fff6c8', 0); gloss(-8, -12, 3, 5, 0.6);
  ctx.restore();
}
function drawChalHud() {
  rr(318, 10, 364, 54, 27); fs('rgba(255,255,255,.95)', 4, '#c9a896');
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
const totalStars = () => SHOP_LIST.reduce((a, id) => a + shopStars(id), 0);
function rankIdx(s = totalStars()) { let r = 0; RANKS.forEach((x, i) => { if (s >= x[0]) r = i; }); return r; }
function chefHat(x, y, k = 1, band = '#ff8fb3') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  [[-14, -10, 13], [0, -16, 15], [14, -10, 13]].forEach(([a, b, r]) => circ(a, b, r, '#ffffff', 3, '#b8a49a'));
  rr(-20, -8, 40, 22, 6); fs('#ffffff', 3, '#b8a49a'); rr(-20, 6, 40, 8, 3); fs(band, 0);
  ctx.restore();
}
function checkRanks() { const r = rankIdx(); for (let i = 1; i <= Math.min(4, r); i++) award('rank_' + i); }
function drawRankBadge(y) {
  const s = totalStars(), r = rankIdx(s), next = RANKS[r + 1], name = RANKS[r][1];
  ctx.font = `700 24px ${FONT}`; const w = Math.max(250, ctx.measureText(name).width + 170);
  rr(500 - w / 2, y - 26, w, 52, 26); fs('rgba(255,255,255,.92)', 3.5, '#c98b6a');
  chefHat(500 - w / 2 + 32, y + 2, 0.72, ['#ff8fb3', '#7fd6c2', '#ffb03a', '#8fc3ff', '#c3a2f2', '#ffd23d', '#ff5a4a'][r]);
  txt(name, 500 - w / 2 + 62, y - 4, 24, INK, 'left', 700);
  if (next) { const f = (s - RANKS[r][0]) / (next[0] - RANKS[r][0]), bx = 500 - w / 2 + 62, bw = w - 120; rr(bx, y + 12, bw, 8, 4); fs('#f3e3d8', 0); rr(bx, y + 12, Math.max(8, bw * f), 8, 4); fs('#ffc23d', 0);
    starIcon(bx + bw + 22, y + 4, 11, true); txt(String(next[0] - s), bx + bw + 22, y + 26, 13, '#9a6a0a', 'center', 700); }
}

/* ---------- sticker book, page 2 ---------- */
const stkSide = id => r => drawSide(id, 0, 4, r / 40);
const stkShopDish = (shop, o) => r => { const sv = P; P = { g: SHOPS[shop] }; SHOPS[shop].draw({ k: 'g', cooked: true, ...o }, 0, 14, r / 52); P = sv; };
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
function musicShop() { if (screenName === 'play' && P && P.shop) return P.shop; if (screenName === 'map') return curShop; return 'bakery'; }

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
