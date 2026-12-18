/* =====================================================================
   KNOCKOUT (v0.63)
   Up to 10 chefs cook at once, round after round. Every order served scores points, a missed customer or burnt
   food loses some, and when the clock runs out the lowest score is knocked out. The last chef cooking wins.
   This first version is played against critter chefs on one device (offline); each critter cooks at its own
   pace, a little faster or slower from round to round. Extras: a golden customer worth double each round,
   "Danger!" when you're in last place, shops that change every round (Mix), and a final showdown.
   Coins for every place (more the longer you last), stickers for winning.
   ===================================================================== */
const KO_LVL = 7, KO_SIZES = [4, 6, 8, 10], KO_MIX = ['bakery', 'pizza', 'taco', 'pasta', 'burger'];
const KO_PTS = { item: 10, quick: 5, missed: 15, burnt: 10 };
const KO = { on: false, players: [], round: 0, state: '', t: 0, time: 60, count: 0, endT: 0, size: 6, mix: false, shop: 'bakery', out: null, me: null, seenLost: 0, golden: false };
let koSize = 6, koMix = false;
const koAlive = () => KO.players.filter(p => !p.out);
const koLive = () => KO.on && !!P && !!P.ko;
const koOrdinal = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
// rank order: most points first; fewer slip-ups breaks a tie
const koRanked = () => koAlive().slice().sort((a, b) => b.score - a.score || a.miss - b.miss || a.id - b.id);
const koRoundTime = () => (koAlive().length > 6 ? 45 : 60);
const koIsFinal = () => koAlive().length === 2;
// a critter's pace by the chef's setting: Easy critters cook slower, Hard ones faster
const koPace = () => ({ relaxed: 0.8, easy: 0.85, normal: 1, hard: 1.15 })[save.mode] || 1;

function koNewGame(shop, size, mix) {
  const me = { id: 0, me: true, look: myLook(), score: 0, miss: 0, out: false, place: 0 };
  const kinds = KINDS.filter(k => k.kind !== me.look.kind).sort(() => Math.random() - 0.5);
  const players = [me];
  for (let i = 1; i < size; i++) { const k = kinds[(i - 1) % kinds.length];
    // spread from steady to speedy, so somebody new is always close behind
    players.push({ id: i, look: { kind: k.kind, col: pick(k.cols) }, bot: true, skill: (0.72 + 0.5 * (i - 1) / Math.max(1, size - 2)) * koPace(), score: 0, miss: 0, out: false, place: 0 }); }
  Object.assign(KO, { on: true, online: false, done: false, coins: 0, players, me, round: 0, size, mix, shop, out: null, champ: null, state: '' });
  koStartRound();
}
function koShopOf(round) { if (!KO.mix) return KO.shop; const i = KO_MIX.indexOf(KO.shop); return KO_MIX[((i < 0 ? 0 : i) + round - 1) % KO_MIX.length]; }
// g: a round the online host started ({r, shop, time}, zu_koonline.js); without it the next round here
function koStartRound(g) {
  KO.round = g ? g.r : KO.round + 1; KO.out = null; KO.fin = {}; KO.sendT = 0;
  for (const p of koAlive()) { p.score = 0; p.miss = 0; if (p.bot) { p.form = rnd(0.85, 1.15); p.next = rnd(2.5, 5) / (p.skill * p.form); } }
  KO.time = g ? g.time : koIsFinal() ? 45 : koRoundTime(); KO.t = 0; KO.count = 3.6; KO.endT = 0; KO.state = 'count'; KO.lastBeep = 4; KO.golden = false;
  const shop = g ? g.shop : koShopOf(KO.round); KO.roundShop = shop;
  P = null; chalBoot = true; KIT_BOOT = clashKit(shop, save, true);
  try { startAny(shop, KO_LVL); } finally { chalBoot = false; KIT_BOOT = null; }
  P.chal = { shop, best: 0, chunk: 0, pat0: P.sp.patience, lives: 99 }; P.battle = { side: 0, ko: true }; P.ko = true; P.intro = false;
  P.sp = { ...P.sp, n: 1e9, newItem: null }; P.goals = [1e9, 1e9, 1e9]; P.queue = P.queue.slice(0, 6);
  P.sp.gap = gapOf(KO_LVL) * 0.8; P.nextSpawn = 0.3; P.chal.pat0 = P.sp.patience;
  KO.seenLost = 0; KO.goldAt = rnd(0.3, 0.6) * KO.time;
  if (screenName !== 'play') { trans = null; go('play'); }
  Snd.setMood('rush');
}
function koPoints(p, n, x, y, col) {
  p.score = Math.max(0, p.score + n);
  if (p.me && x != null) popup(x, y, (n > 0 ? '+' : '−') + Math.abs(n), col || (n > 0 ? '#ffd23d' : '#ff6a6a'), n > 0 ? 40 : 34);
}
// points for an order: 10 a dish, +5 if served quickly, double for the golden customer
function koServed(c) {
  const quick = c.patMax ? c.pat / c.patMax > 0.6 : false;
  let n = KO_PTS.item * c.items.length + (quick ? KO_PTS.quick : 0); if (c.koGold) n *= 2;
  koPoints(KO.me, n, c.x, c.y - 60, c.koGold ? '#ffd23d' : null);
  if (c.koGold) later(0.4, () => popup(c.x, c.y - 112, 'Golden order ×2!', '#ffd23d', 30));
}
function koMistake(word, n) {
  const me = KO.me; me.miss++; koPoints(me, -n, 500, 250); KO.hurt = 0.5; KO.banner = { txt: word, t: 0 }; buzz();
}
function koBots(dt) {
  for (const p of koAlive()) if (p.bot) {
    p.next -= dt; if (p.next > 0) continue;
    const items = 1 + (Math.random() < 0.55 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0);
    if (Math.random() < 0.07 / p.skill) { p.miss++; p.score = Math.max(0, p.score - (Math.random() < 0.5 ? KO_PTS.missed : KO_PTS.burnt)); }
    else p.score += KO_PTS.item * items + (Math.random() < 0.45 * p.skill ? KO_PTS.quick : 0);
    p.next = rnd(4.2, 7.4) / (p.skill * p.form);
  }
}
// given: the chef the online host says is out (null: nobody this round, a chef left instead)
function koEndRound(given) {
  const ranked = koRanked(), out = given === undefined ? ranked[ranked.length - 1] : given;
  if (out) { out.out = true; out.place = ranked.length; } KO.out = out; KO.state = 'roundEnd'; KO.endT = 0; KO.lastRanked = ranked;
  cancelGestures(); P.paused = false;
  if (out && out.me) { sfx.aww(); koFinish(); }
  else { sfx.star(); if (koAlive().length === 1) { KO.champ = koAlive()[0]; KO.champ.place = 1; koFinish(); } }
}
// once the chef is out or has won: coins for their place, stats and stickers
function koFinish() {
  if (KO.done) return; KO.done = true; // once a Knockout (an online one can end twice: knocked out, then the winner)
  const me = KO.me, place = me.out ? me.place : 1;
  const coins = 5 * (KO.size - place + 1) + (place === 1 ? 30 : 0);
  KO.coins = coins; save.coins += coins;
  const st = save.stats; st.ko = (st.ko || 0) + 1; if (place === 1) st.koWins = (st.koWins || 0) + 1;
  award('ko_play'); if (place === 1) { award('ko_champ'); if (KO.size === 10) award('ko_ten'); }
  seasonSticker(); persist();
  if (place === 1) { sfx.fanfare(); burst(500, 120, 60, { shape: 'confetti', colors: CONFETTI, speed: 480, g: 520, size: 15, life: 2.2 }); }
}
// after the chef is knocked out, the critters cook the remaining rounds (it takes a moment, not minutes)
function koSimulateRest() {
  while (koAlive().length > 1) {
    for (const p of koAlive()) { p.form = rnd(0.85, 1.15); p.score = 0; p.miss = 0; p.next = rnd(2.5, 5) / (p.skill * p.form); }
    const time = koAlive().length === 2 ? 45 : koRoundTime();
    for (let t = 0; t < time; t += 0.25) koBots(0.25);
    const r = koRanked(), o = r[r.length - 1]; o.out = true; o.place = r.length;
  }
  KO.champ = koAlive()[0]; KO.champ.place = 1; KO.state = 'final'; KO.endT = 0;
}
function koQuit(to = 'duo') { KO.on = false; KO.state = ''; P = null; spriteCache.clear(); go(to); }

/* ---------- playing a round ---------- */
{ const u0 = screens.play.update, d0 = screens.play.draw, dn0 = screens.play.down, mv0 = screens.play.move, up0 = screens.play.up;
  screens.play.update = function (dt) {
    if (!koLive()) return u0.call(this, dt);
    if (KO.state === 'roundEnd' || KO.state === 'final') { KO.endT += dt; return; }
    if (P.paused) return u0.call(this, dt);
    if (KO.state === 'count') { KO.count -= dt; const n = Math.ceil(KO.count - 1); if (n < KO.lastBeep && n > 0 && n <= 3) { KO.lastBeep = n; sfx.tap(n); } if (KO.count > 1) return; KO.state = 'play'; sfx.bell(); KO.banner = { txt: 'Cook!', t: 0, good: true }; }
    KO.t += dt; u0.call(this, dt); if (!koLive()) return;
    // slip-ups: a customer who gave up, or food left to burn
    if (P.lost > KO.seenLost) { for (let i = KO.seenLost; i < P.lost; i++) koMistake('Missed!', KO_PTS.missed); KO.seenLost = P.lost; }
    for (const o of P.oven) if (o && o.st === 'burnt' && !o.koBurnt) { o.koBurnt = true; koMistake('Burnt!', KO_PTS.burnt); }
    // one golden customer a round, worth double
    if (!KO.golden && KO.t >= KO.goldAt) { const c = P.slots.find(c => c && c.state === 'wait' && !c.koGold) || P.queue[0]; if (c) { c.koGold = true; c.golden = true; KO.golden = true; } }
    koBots(dt);
    if (KO.banner && (KO.banner.t += dt) > 1.4) KO.banner = null;
    if (KO.hurt > 0) KO.hurt -= dt;
    if (KO.t >= KO.time) { if (KO.online) koTimeUp(); else koEndRound(); }
  };
  screens.play.draw = function () {
    d0.call(this); if (!koLive()) return;
    koBar();
    if (KO.banner) { const b = KO.banner, a = Math.min(1, (1.4 - b.t) * 3); ctx.save(); ctx.globalAlpha = Math.max(0, a); txt(b.txt, 500, 170 - b.t * 20, 44, b.good ? '#4fcf7a' : '#ff5a5a', 'center', 700, true, '#ffffff'); ctx.restore(); }
    if (KO.state === 'count') koCountdown();
    if (KO.state === 'roundEnd' && KO.endT > 0.5) koRoundCard();
    if (KO.state === 'final') koFinalCard();
  };
  screens.play.down = function (p) {
    if (!koLive()) return dn0.call(this, p);
    if (KO.state === 'roundEnd' || KO.state === 'final') { if (KO.endT > 0.8) koCardDown(p.s); return true; }
    if (KO.state === 'count') return true;
    if (inBox(p.s, 500, 37, 640, 62)) return true;
    return dn0.call(this, p);
  };
  screens.play.move = function (p) { if (koLive() && KO.state !== 'play') return; return mv0.call(this, p); };
  screens.play.up = function (p) { if (koLive() && KO.state !== 'play') { P.drag = null; return; } return up0.call(this, p); };
}
{ const pc = payCustomer; payCustomer = function (c) {
  if (!koLive()) return pc(c);
  // the shop's coin popup would read like points; Knockout shows its own
  const pp = popup; popup = (x, y, t, ...r) => { if (!/^\+\d+$/.test(t)) pp(x, y, t, ...r); };
  try { pc(c); } finally { popup = pp; }
  koServed(c);
}; }
// the pause card: leave asks first, Again starts the whole Knockout over
{ const pd = pauseDown; pauseDown = function (p) {
  if (!koLive()) return pd(p);
  const hit = x => inBox(p.s, x, 380, 116, 104);
  if (hit(368)) { sfx.pop(); confirmLeave(() => koQuit(), () => { P.paused = true; }); }
  else if (hit(500)) { sfx.pop(); koNewGame(KO.shop, KO.size, KO.mix); }
  else if (hit(632)) { sfx.pop(); P.paused = false; lastInteract = T; }
  return true;
}; }
{ const g0 = go; go = function (name, ...rest) { if (name !== 'play' && KO.on) { KO.on = false; KO.state = ''; } return g0(name, ...rest); }; }

/* ---------- drawing ---------- */
function koFace(p, x, y, r, ring) {
  circ(x, y, r + 3, '#ffffff', 3, ring);
  drawCritter({ ...p.look, acc: 'none', mood: p.out ? 'sad' : 'happy', blink: 0, arr: p.id + 1 }, x, y + r * 0.1, r * 0.72);
}
function koBar() {
  // Same height as the goal bar in an ordinary shift (y 10-64), so the order bubbles and their photo badges stay clear.
  const me = KO.me, r = koRanked(), rank = r.indexOf(me) + 1, last = r[r.length - 1], danger = !me.out && last === me && KO.state === 'play' && r.length > 1;
  shadowOn(10, 4, 0.25); rr(180, 8, 640, 58, 29); fs(danger ? '#ffe3e0' : 'rgba(255,248,240,.97)', 4, danger ? '#ff5a5a' : '#c98b6a'); shadowOff();
  if (KO.hurt > 0) { ctx.save(); ctx.globalAlpha = KO.hurt; rr(180, 8, 640, 58, 29); fs(null, 6, '#ff3a3a'); ctx.restore(); }
  koFace(me, 214, 37, 20, '#3f8fd8');
  txt(String(me.score), 296, 30, 26, INK, 'center', 700); txt('points', 296, 52, 13, '#8a5a4a', 'center', 700);
  if (danger) { const pul = S().reduceMotion ? 1 : 1 + Math.sin(T * 8) * 0.06; ctx.save(); ctx.translate(390, 37); ctx.scale(pul, pul); rr(-46, -16, 92, 32, 16); fs('#ff5a5a', 3, '#9a1a1a'); txt('Danger!', 0, 1, 18, '#ffffff', 'center', 700); ctx.restore(); }
  else if (!rank) { txt('Out', 390, 30, 24, '#a3473a', 'center', 700); txt('watching', 390, 52, 13, '#8a5a4a', 'center', 700); } // knocked out: not in the ranking, so no "0th"
  else { txt(koOrdinal(rank), 390, 30, 24, rank === 1 ? '#e8a020' : '#3f8fd8', 'center', 700); txt('of ' + r.length, 390, 52, 13, '#8a5a4a', 'center', 700); }
  const left = Math.max(0, KO.time - KO.t), tot = Math.ceil(left), lowTime = KO.state === 'play' && left <= 10;
  circ(500, 37, 31, lowTime ? glow(493, 30, 31, '#ff8a6a') : glow(493, 30, 31, '#ffd23d'), 4, '#9a6a0a');
  txt(`${(tot / 60) | 0}:${String(tot % 60).padStart(2, '0')}`, 500, 31, 18, INK, 'center', 700);
  txt(koIsFinal() ? 'FINAL' : 'Round ' + KO.round, 500, 50, 11, '#8a5a4a', 'center', 700);
  // everyone still cooking, best first; the last place is ringed red
  const n = r.length, step = Math.min(27, 232 / Math.max(1, n - 1)), x0 = 560 + (232 - step * (n - 1)) / 2;
  r.forEach((p, i) => koFace(p, x0 + i * step, 28, 10, p.me ? '#3f8fd8' : i === n - 1 ? '#ff4a4a' : '#e0c8b8'));
  if (n > 1) fittedLabel('Lowest: ' + last.score, 676, 54, 220, 14, '#a3473a', 700);
}
function koCountdown() {
  ctx.fillStyle = 'rgba(70,30,25,.35)'; ctx.fillRect(VX0 - 2, 72, VX1 - VX0 + 4, VY1 - 70);
  const n = Math.max(1, Math.ceil(KO.count - 1)), k = 1 + (KO.count - Math.floor(KO.count)) * 0.3;
  ctx.save(); ctx.translate(500, 250); ctx.scale(k, k); txt(String(n), 0, 0, 120, '#ffffff', 'center', 700, true, '#8a3a2e'); ctx.restore();
  const shop = KO.roundShop || koShopOf(KO.round);
  txt(koIsFinal() ? 'The final!' : 'Round ' + KO.round + ' · ' + SHOP_NAME(shop), 500, 360, 34, '#ffffff', 'center', 700, true, '#8a3a2e');
  txt(koIsFinal() ? 'Most points wins' : 'Lowest score is out!', 500, 404, 24, '#fff1a8', 'center', 700, true, '#8a3a2e');
}
// the standings after a round: who's safe and who's out
function koStandings(list, y0, rowH) {
  list.forEach((p, i) => { const y = y0 + i * rowH, out = p === KO.out;
    rr(316, y - rowH / 2 + 3, 368, rowH - 6, (rowH - 6) / 2); fs(p.me ? '#e3f1ff' : out ? '#ffe3e0' : '#ffffff', 2.5, p.me ? '#3f8fd8' : out ? '#ff6a6a' : '#e0c8b8');
    txt(String(i + 1), 342, y + 1, Math.min(20, rowH * 0.5), '#8a5a4a', 'center', 700);
    koFace(p, 378, y, Math.min(13, rowH * 0.34), p.me ? '#3f8fd8' : '#e0c8b8');
    fittedLabel(p.me ? 'You' : capName(p.look.kind), 450, y + 1, 110, Math.min(20, rowH * 0.5), INK, 700);
    txt(String(p.score), 560, y + 1, Math.min(20, rowH * 0.5), INK, 'center', 700);
    if (out) { rr(598, y - 11, 74, 22, 11); fs('#ff5a5a', 0); txt('Out', 635, y, 14, '#ffffff', 'center', 700); }
    else if (KO.state === 'roundEnd' || KO.state === 'final') { rr(598, y - 11, 74, 22, 11); fs('#4fcf7a', 0); txt(p === KO.champ ? 'Winner' : 'Safe', 635, y, 14, '#ffffff', 'center', 700); }
  });
}
function koRoundCard() {
  dim(); const k = easeOutBack(Math.min(1, (KO.endT - 0.5) * 3)); ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(520, 560);
  const me = KO.me, list = KO.lastRanked, out = KO.out;
  if (me.out && out === me) {
    txt('Knocked out!', 500, 86, 40, '#ff8a3a', 'center', 700, true, '#8a3a2e');
    txt('You came ' + koOrdinal(me.place) + ' of ' + KO.size + '. Well cooked!', 500, 122, 20, '#8a5a4a', 'center', 700);
  } else if (KO.champ === me) {
    txt('You win!', 500, 86, 44, '#ffb020', 'center', 700, true, '#8a3a2e'); drawCrown(500, 40, 1);
    txt('Last chef cooking out of ' + KO.size + '!', 500, 122, 20, '#8a5a4a', 'center', 700);
  } else {
    txt(KO.round === 1 ? 'Round 1 done!' : 'Round ' + KO.round + ' done!', 500, 86, 38, '#4fa0d8', 'center', 700, true, '#ffffff');
    // online: a chef watching after being knocked out isn't "safe"; a chef who left goes without a knock-out
    txt(!out ? 'A chef left the kitchen.' : capName(out.look.kind) + (me.out ? ' is out.' : ' is out. You\'re safe!'), 500, 122, 20, '#8a5a4a', 'center', 700);
  }
  const rowH = Math.min(46, 330 / list.length); koStandings(list, 150 + (350 - rowH * list.length) / 2 + rowH / 2, rowH);
  koCardButtons(); ctx.restore();
}
function koFinalCard() {
  dim(); const k = easeOutBack(Math.min(1, KO.endT * 3)); ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(520, 560);
  const c = KO.champ; drawCrown(500, 44, 0.8);
  txt(c.me ? 'You win!' : capName(c.look.kind) + ' wins!', 500, 94, 38, '#ffb020', 'center', 700, true, '#8a3a2e');
  txt('You came ' + koOrdinal(KO.me.place) + ' of ' + KO.size, 500, 128, 20, '#8a5a4a', 'center', 700);
  const list = KO.players.slice().sort((a, b) => a.place - b.place), rowH = Math.min(44, 320 / list.length), y0 = 150 + (330 - rowH * list.length) / 2;
  list.forEach((p, i) => { const y = y0 + rowH / 2 + i * rowH;
    rr(316, y - rowH / 2 + 3, 368, rowH - 6, (rowH - 6) / 2); fs(p.me ? '#e3f1ff' : '#ffffff', 2.5, p.me ? '#3f8fd8' : '#e0c8b8');
    txt(koOrdinal(p.place), 350, y + 1, Math.min(18, rowH * 0.5), '#8a5a4a', 'center', 700); koFace(p, 400, y, Math.min(12, rowH * 0.32), p.me ? '#3f8fd8' : '#e0c8b8');
    fittedLabel(p.me ? 'You' : capName(p.look.kind), 500, y + 1, 150, Math.min(19, rowH * 0.5), INK, 700); if (p.place === 1) drawCrown(620, y - 2, 0.22); });
  koCardButtons(); ctx.restore();
}
function koCardBtns() {
  const me = KO.me;
  if (KO.state === 'final' || KO.champ) return [['Done', '#c3a2f2', 'done', 380], ['Play again', '#4fcf7a', 'again', 620]];
  if (me.out) return [['Done', '#c3a2f2', 'done', 380], ['See who wins', '#4fa0d8', 'watch', 620]];
  return [['Next round', '#4fcf7a', 'next', 500]];
}
function koCardButtons() {
  const me = KO.me;
  if ((KO.champ || KO.state === 'final' || me.out) && KO.coins) { coinIcon(452, 508, 15); txt('+' + KO.coins + ' coins', 520, 510, 22, INK, 'center', 700); }
  for (const [label, col, , x] of koCardBtns()) cafeButton(x, 562, label === 'Next round' ? 260 : 210, label, col, 64);
}
function koCardDown(s) {
  for (const [, , id, x] of koCardBtns()) if (inBox(s, x, 562, id === 'next' ? 270 : 220, 76)) {
    sfx.pop(1.1);
    if (id === 'next') koStartRound();
    else if (id === 'watch') koSimulateRest();
    else if (id === 'again') koNewGame(KO.shop, KO.size, KO.mix);
    else koQuit();
    return;
  }
}
function drawCrown(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, 18); ctx.lineTo(-44, -22); ctx.lineTo(-20, 0); ctx.lineTo(0, -30); ctx.lineTo(20, 0); ctx.lineTo(44, -22); ctx.lineTo(40, 18); ctx.closePath();
  fs(glow(0, -6, 50, '#ffd84d'), 4, '#9a6a0a'); rr(-42, 12, 84, 14, 6); fs('#ffc23d', 3, '#9a6a0a');
  circ(0, -30, 6, '#ff5a7a', 2.5, '#8a1a3a'); circ(-44, -22, 5, '#5ab0ff', 2.5, '#1a4a8a'); circ(44, -22, 5, '#5ab0ff', 2.5, '#1a4a8a'); gloss(-14, -6, 8, 4, 0.5);
  ctx.restore();
}

/* ---------- setting up: on the 2 Players menu ---------- */
// The Knockout menu's rows (STYLE-GUIDE 4.1): shop cards, then Mix and the chef count on one centred row (Mix 300,
// SP.l, the label, SP.s, four 96-wide chips SP.m apart), the line-up of faces and Start.
const KO_ROW = 382, KO_FACES = 452, KO_GO = 540, KO_ROW_W = 300 + SP.l + 64 + SP.s + 4 * 96 + 3 * SP.m;
const KO_MIX_X = 500 - KO_ROW_W / 2 + 150, KO_LABEL_X = KO_MIX_X + 150 + SP.l + 32, koSizeX = i => KO_LABEL_X + 32 + SP.s + 48 + i * (96 + SP.m);
screens.knockout = {
  enter() { Snd.setMood('menu'); if (!SHOP_LIST.includes(duoShop)) duoShop = 'bakery'; },
  update(dt) { ['kGo', 'kMix', ...KO_SIZES.map(n => 'kn' + n), ...SHOP_LIST.map(s => 'ks' + s)].forEach(id => bS(id).update(dt)); },
  draw() {
    drawMapBg(false);
    menuTitle('Knockout', '#e0603a');
    fittedLabel('Serve the most each round. Lowest score is out. Last chef cooking wins!', 500, HDR.bot + SP.m + 12, 760, TY.min, '#8a5a4a', 700);
    SHOP_LIST.forEach((id, i) => { const x = 500 + (i - 2) * 170, sel = !koMix && id === duoShop, k = bS('ks' + id).v; ctx.save(); ctx.translate(x, 232); ctx.scale(k, k);
      softShadow(-76, -86, 152, 172, 22, 10, 5, 0.22, sel ? 6 : 4); rr(-76, -86, 152, 172, 22); fs(sel ? '#fff1a8' : '#ffffff', sel ? 6 : 4, sel ? '#ffb020' : '#c98b6a');
      blit(shopMini(id), 0, -26, 300, 230, 0.42); if (sel) selectionMark(60, -70); fittedLabel(SHOP_NAME(id), 0, 58, 136, TY.min, INK, 700); ctx.restore(); });
    // Mix and the number of chefs share one row (layout audit, Dec 17), so each tap area is 88 tall
    { const k = bS('kMix').v; ctx.save(); ctx.translate(KO_MIX_X, KO_ROW); ctx.scale(k, k); rr(-150, -28, 300, 56, 28); fs(koMix ? '#fff1a8' : '#ffffff', koMix ? 5 : 3, koMix ? '#ffb020' : '#c98b6a');
      txt(koMix ? '✓ New shop every round' : 'New shop every round', 0, 1, TY.min, '#77432d', 'center', 700); ctx.restore(); }
    txt('Chefs', KO_LABEL_X, KO_ROW, TY.min, '#8a5a4a', 'center', 700);
    KO_SIZES.forEach((n, i) => { const x = koSizeX(i), sel = n === koSize, k = bS('kn' + n).v; ctx.save(); ctx.translate(x, KO_ROW); ctx.scale(k, k);
      rr(-48, -28, 96, 56, 28); fs(sel ? '#fff1a8' : '#ffffff', sel ? 5 : 3, sel ? '#ffb020' : '#c98b6a'); txt(String(n), 0, 1, 28, INK, 'center', 700); ctx.restore(); });
    // the line-up: you and the critter chefs
    const faces = Math.min(koSize, 10), kinds = KINDS.filter(k => k.kind !== myLook().kind);
    for (let i = 0; i < faces; i++) { const x = 500 + (i - (faces - 1) / 2) * 44, lk = i === 0 ? myLook() : { kind: kinds[i - 1].kind, col: kinds[i - 1].cols[0] };
      koFace({ look: lk, id: i }, x, KO_FACES, 15, i === 0 ? '#3f8fd8' : '#e0c8b8'); }
    const gk = bS('kGo').v * (S().reduceMotion ? 1 : 1 + Math.sin(T * 3) * 0.03); ctx.save(); ctx.translate(500, KO_GO); ctx.scale(gk, gk);
    button(0, 0, 260, 76, '#e0603a'); txt('Start!', 0, -4, 36, '#ffffff', 'center', 700, true, '#8a2a0a'); ctx.restore();
    drawParts();
  },
  down(p) {
    const s = p.s;
    for (let i = 0; i < SHOP_LIST.length; i++) if (inBox(s, 500 + (i - 2) * 170, 232, 154, 180)) { bS('ks' + SHOP_LIST[i]).kick(-5); sfx.pop(1.1); duoShop = SHOP_LIST[i]; koMix = false; return true; }
    if (inBox(s, KO_MIX_X, KO_ROW, 300, 88)) { pressBtn('kMix'); koMix = !koMix; return true; }
    for (let i = 0; i < KO_SIZES.length; i++) if (inBox(s, koSizeX(i), KO_ROW, 96, 88)) { bS('kn' + KO_SIZES[i]).kick(-5); sfx.pop(1.1); koSize = KO_SIZES[i]; return true; }
    if (inBox(s, 500, KO_GO, 276, 88)) { pressBtn('kGo'); later(0.15, () => koNewGame(duoShop, koSize, koMix)); return true; }
    return false;
  },
  hint() { showHint({ type: 'tap', x: 500, y: KO_GO }); }
};
{ const hud = hudButtons; hudButtons = function () {
  // between rounds the standings card has its own buttons, so pause and the hint bulb step aside
  if (screenName === 'play' && koLive() && (KO.state === 'roundEnd' || KO.state === 'final')) return [];
  if (screenName !== 'knockout') return hud();
  const B = hudB(), m = 14;
  return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => go('duo') }];
}; }
STICKERS.push(
  { id: 'ko_play', name: 'Knockout', how: 'Play a Knockout', bg: '#ffe6d8', draw: r => { koFace({ look: { kind: 'fox', col: '#ff9a4a' }, id: 2 }, -r * 0.28, r * 0.1, r * 0.3, '#e0c8b8'); koFace({ look: { kind: 'bear', col: '#c8915f' }, id: 1 }, r * 0.3, r * 0.1, r * 0.3, '#e0c8b8'); } },
  { id: 'ko_champ', name: 'Last chef cooking', how: 'Win a Knockout', bg: '#fff1c8', draw: r => drawCrown(0, r * 0.06, r / 52) },
  { id: 'ko_ten', name: 'Top of ten', how: 'Win a Knockout with 10 chefs', bg: '#ffe0f0', draw: r => { drawCrown(0, -r * 0.1, r / 64); txt('10', 0, r * 0.42, r * 0.42, '#c0306a', 'center', 700, true, '#ffffff'); } });
