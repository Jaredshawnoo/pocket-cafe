/* =====================================================================
   SHOP FRONTS (Jared, Dec 19: "more customization for the main screen shop ... do it how the decor collections is.
   Give it a ton of options you can buy.")
   The café on the title screen (Pocket Café) wears a shop front. Each of the 35 decor collections has a matching front
   set: ten pieces (Awning, Walls, Door, Window, Sign, Flower box, Lanterns, Planters, Bunting, Doormat) and a bonus Crest
   for finishing it, 350 pieces in all. Same rules as the decor: coins only, the same Chef Level opens a set (the prestige
   sets by their feat), the same grades (Common, Rare with brass, Epic with brass and pink), mix and match piece by
   piece, Buy all, and nothing owned is ever lost.
   - Saved per chef: save.fstock (a bit mask per set, like save.stock) and save.front (eleven set ids, 0 = the café's own
     piece). Nothing goes to the relay. A spot left at 0 keeps the café makeover's own look (flower box, lights, tables).
   - Where: the Shop's Decor tab (Shop fronts), a tap on the café on the title, and My Café's Front tab (use what you own).
   - drawStorefront(t, F), signSprite(t, F) and storeMini(t, F) take the front (frontLook()); without one they draw the
     café exactly as before, so the Makeovers tab and the stickers keep showing the plain makeover looks.
   ===================================================================== */
const FRONT_PIECES = ['Awning', 'Walls', 'Door', 'Window', 'Sign', 'Flower box', 'Lanterns', 'Planters', 'Bunting', 'Doormat', 'Crest'];
const frontCost = (c, slot) => coinCost([50, 70, 90, 110, 120, 140, 150, 170, 190, 210, 0][slot] * c.tier);
const hasFront = (c, slot, st = save.fstock) => !!((st?.[c.id] | 0) & (1 << slot));
const frontCount = c => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => hasFront(c, i)).length;
const frontSize = () => collections.reduce((n, c) => n + frontCount(c), 0);
const frontLeft = c => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !hasFront(c, i)), frontLeftCost = c => frontLeft(c).reduce((a, i) => a + frontCost(c, i), 0);
function frontFitted() {
  return FRONT_PIECES.map((_, i) => { const n = save.front?.[i]; return boardNumber(n, collections.length) && n && hasFront(collections[n - 1], i) ? n : 0; });
}
const frontLook = (ids = frontFitted()) => ids.map(n => (n ? collections[n - 1] : null));
const frontSig = (F = frontLook()) => (F.some(Boolean) ? F.map(c => (c ? c.id : 0)).join('.') : '');
// Opens like the decor set: the same Chef Level, the prestige sets by their feat, Solid Gold once every other front is done.
const frontOthersDone = c => collections.every(o => o === c || o.prestige || frontCount(o) === 10);
function frontOpen(c) {
  if (frontCount(c) > 0) return true;
  if (c.prestige) return !isKids() && prestigeDone(c);
  return totalStars() >= setStars(c) && (!c.gold || frontOthersDone(c));
}
function frontNeed(c) {
  if (c.prestige) return PRESTIGE[c.icon].short;
  return totalStars() < setStars(c) ? 'Opens at Lv ' + setLv(c) : c.gold && !frontOthersDone(c) ? 'Finish every other front' : '';
}
function frontLockInfo(c) {
  if (c.prestige) return lockInfo(c);
  const L = setLv(c), s = totalStars();
  if (s >= setStars(c)) return { text: c.gold ? 'Finish every other front' : 'Open', f: 1 };
  return { text: c.gold ? 'Lv ' + L + ' + all fronts' : 'Opens at Lv ' + L, f: clamp(s / Math.max(1, setStars(c)), 0, 1) };
}
const fGrade = c => (c.rank ? 2 : decorRank(c));
const frontGradeSets = g => collections.filter(c => !c.rank && decorRank(c) === g);
const frontGradeDone = g => frontGradeSets(g).filter(c => frontCount(c) === 10).length;
const F_IV = '#fffaf0', F_BRASS_INK = '#6a4318';
const fBrass = (y0, y1, x0 = 0, x1 = 0) => dpBrass(y0, y1, x0, x1);
function fWith(c, fn) { if (c.sheen && !GOLD_SHEEN) withGold(true, fn, c.sheen); else fn(); }

/* ---------- the pieces, each in the storefront's own units (drawStorefront in c2_art.js) ---------- */
function fAwning(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge, alt = c.id % 2 ? F_IV : c.pale;
  for (let i = 0; i < 12; i++) {
    const x = 158 + i * 57, col = i % 2 ? alt : c.a;
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x + 57, 196);
    if (v === 0) { ctx.lineTo(x + 57, 230); ctx.arc(x + 28.5, 230, 28.5, 0, Math.PI); }
    else if (v === 1) { ctx.lineTo(x + 57, 228); ctx.lineTo(x + 28.5, 256); ctx.lineTo(x, 228); }
    else if (v === 2) { ctx.lineTo(x + 57, 244); ctx.lineTo(x, 244); }
    else { ctx.lineTo(x + 57, 234); ctx.arc(x + 42.75, 234, 14.25, 0, Math.PI); ctx.arc(x + 14.25, 234, 14.25, 0, Math.PI); }
    ctx.closePath(); fs(vgrad(196, 258, shade(col, -0.14), col), 4, e);
    line(x + 8, 211, x + 8, 231, 4, 'rgba(255,255,255,.38)');
    if (v === 2) for (let k = 0; k < 4; k++) circ(x + 7 + k * 14.3, 249, 4.5, k % 2 ? c.b : col, 1.5, e);
  }
  rr(150, 182, 700, 22, 10); fs(vgrad(182, 204, shade(c.a, 0.18), shade(c.a, -0.12)), 4, g ? '#7a4a16' : e);
  if (g) { rr(154, 185, 692, 6, 3); fs('rgba(255,236,170,.55)', 0); for (const x of [158, 842]) circ(x, 193, 6, fBrass(187, 199), 1.5, F_BRASS_INK); }
  for (const x of [240, 760]) emblem(c, x, 193, 8);
  if (g === 2) for (let i = 1; i < 12; i++) { const x = 158 + i * 57, y = v === 1 ? 228 : v === 2 ? 244 : 232; line(x, 204, x, y + 4, 1.5, '#b8862e'); circ(x, y + 8, 4, i % 2 ? GRADE_COL[2][0] : '#ffd65a', 1.2, '#7a4a16'); }
}
function fWalls(c, shadow = true) {
  const g = fGrade(c), v = c.id % 4, e = c.edge, ln = shade(c.a, -0.2) + '33';
  if (shadow) shadowOn(20, 10, 0.3);
  rr(180, 150, 640, 340, 20); fs(vgrad(150, 490, shade(c.pale, 0.3), shade(c.pale, -0.06)), 5, e);
  if (shadow) shadowOff();
  ctx.save(); rr(180, 150, 640, 340, 20); ctx.clip();
  if (v === 0) for (let x = 200; x < 820; x += 40) line(x, 262, x, 488, 2, ln);
  else if (v === 1) for (let r = 0; r < 11; r++) { const y = 262 + r * 22; line(180, y, 820, y, 2, ln); for (let x = 180 + (r % 2) * 30; x < 820; x += 60) line(x, y, x, y + 22, 2, ln); }
  else if (v === 2) { ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let x = 180; x < 820; x += 64) ctx.fillRect(x, 262, 32, 228); }
  else for (let r = 0; r < 11; r++) for (let x = 160 + (r % 2) * 20; x < 830; x += 40) { ctx.beginPath(); ctx.arc(x + 20, 262 + r * 22, 20, 0, Math.PI); fs(null, 2, ln); }
  if (g) { ctx.fillStyle = vgrad(404, 490, shade(c.a, 0.38), shade(c.a, 0.12)); ctx.fillRect(180, 404, 640, 86); line(180, 404, 820, 404, 5, fBrass(400, 408)); line(180, 408, 820, 408, 1.5, F_BRASS_INK); }
  if (g === 2) for (const x of [204, 796]) { circ(x, 372, 19, null, 2, GRADE_COL[2][1]); circ(x, 372, 16, c.pale, 2, '#7a4a16'); emblem(c, x, 372, 11); }
  ctx.restore();
}
function fDoor(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge, panel = 'rgba(0,0,0,.17)';
  if (v === 1) { ctx.beginPath(); ctx.moveTo(592, 488); ctx.lineTo(592, 330); ctx.quadraticCurveTo(592, 264, 682, 264); ctx.quadraticCurveTo(772, 264, 772, 330); ctx.lineTo(772, 488); ctx.closePath(); }
  else rr(592, 286, 180, 202, v === 3 ? 8 : 16);
  fs(vgrad(264, 488, shade(c.a, 0.3), c.a), 5, e);
  rr(622, 306, 120, 90, 14); fs('#f2fffb', 4, e); // (the chef waves from this window on the title: it stays put)
  for (const x of [641, 656]) line(x, 355, x + 26, 317, 6, '#c7ebe8');
  if (v === 0) { rr(612, 418, 140, 54, 10); fs(null, 3, panel); }
  else if (v === 1) { rr(612, 414, 64, 58, 10); fs(null, 3, panel); rr(688, 414, 64, 58, 10); fs(null, 3, panel); }
  else if (v === 2) for (const y of [414, 445]) { rr(612, y, 140, 26, 8); fs(null, 3, panel); }
  else { rr(612, 414, 140, 58, 6); fs(null, 3, panel); line(618, 420, 746, 466, 4, 'rgba(0,0,0,.12)'); line(746, 420, 618, 466, 4, 'rgba(0,0,0,.12)'); }
  rr(607, 474, 150, 9, 4); fs(shade(c.a, -0.25), 0);
  circ(756, 404, 9, g ? fBrass(395, 413) : '#ffd56b', 3, '#8a6416');
  if (g) { rr(600, 472, 164, 12, 4); fs(fBrass(472, 484), 2, F_BRASS_INK); }
  if (g === 2) { circ(682, 443, 15, c.pale, 2, '#7a4a16'); circ(682, 443, 18, null, 2, GRADE_COL[2][1]); emblem(c, 682, 443, 11); }
}
function fWindow(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge;
  rr(228, 286, 290, 194, 18); fs(vgrad(286, 480, '#ffe9b8', '#ffc98a'), 5, e);
  ctx.save(); rr(228, 286, 290, 194, 18); ctx.clip();
  ctx.fillStyle = vgrad(286, 440, shade(c.a, -0.3), shade(c.pale, 0.4)); ctx.fillRect(228, 286, 290, 154);
  for (const x of [283, 373, 463]) {
    const halo = ctx.createRadialGradient(x, 325, 3, x, 339, 72); halo.addColorStop(0, '#fffbb6'); halo.addColorStop(1, 'rgba(255,210,100,0)');
    ctx.fillStyle = halo; ctx.fillRect(x - 74, 290, 148, 124);
    line(x, 286, x, 309, 4, '#97572f'); ctx.beginPath(); ctx.arc(x, 318, 15, Math.PI, TAU); ctx.closePath(); fs(c.b, 3, '#97572f'); ell(x, 319, 15, 4, '#fff6bb', 2, '#97572f');
  }
  for (const x of [247, 262]) line(x, 352, x + 36, 298, 6, 'rgba(255,255,255,.27)');
  ctx.fillStyle = vgrad(430, 480, shade(c.b, 0.35), shade(c.b, -0.1)); ctx.fillRect(228, 430, 290, 50);
  line(228, 430, 518, 430, 4, shade(c.b, -0.45)); line(228, 459, 518, 459, 3, '#ffe69f');
  for (const x of [293, 373, 453]) {
    if (v === 0) { // cake stands
      rr(x - 4, 414, 8, 16, 2); fs('#ffffff', 1.5, '#b9a49a'); ell(x, 414, 28, 5, '#ffffff', 2, '#b9a49a');
      rr(x - 22, 380, 44, 34, 9); fs(vgrad(380, 414, F_IV, c.pale), 2, e);
      ctx.beginPath(); ctx.moveTo(x - 22, 388); for (let k = 0; k <= 4; k++) ctx.quadraticCurveTo(x - 22 + k * 11 - 5.5, 398, x - 22 + k * 11, 388); ctx.lineTo(x + 22, 384); ctx.lineTo(x - 22, 384); ctx.closePath(); fs(c.a, 0);
      emblem(c, x, 403, 8); circ(x, 376, 5, c.b, 1.5, e);
    } else if (v === 1) { // macaron towers
      for (let k = 0; k < 4; k++) { const y = 422 - k * 13, w = 22 - k * 4; ell(x, y, w, 6, k % 2 ? c.a : c.pale, 2, e); line(x - w + 4, y + 1, x + w - 4, y + 1, 2, F_IV); }
      emblem(c, x, 368, 8);
    } else if (v === 2) { // sweet jars
      rr(x - 19, 380, 38, 48, 10); fs('rgba(255,255,255,.4)', 2.5, '#8aa8b4');
      for (const [u, w, col] of [[-8, 418, c.a], [6, 420, c.b], [-2, 408, c.pale], [9, 404, c.a], [-10, 398, c.b], [3, 394, c.pale]]) circ(x + u, w, 5, col, 1, e);
      rr(x - 15, 372, 30, 10, 4); fs(c.b, 2, e); circ(x, 410, 8, F_IV, 1.2, e); emblem(c, x, 410, 5.5);
    } else { // iced cookies on easels
      line(x - 12, 428, x - 4, 410, 3, '#8a5a3a'); line(x + 12, 428, x + 4, 410, 3, '#8a5a3a');
      circ(x, 402, 22, '#eab26d', 2.5, '#8a5a3a'); circ(x, 402, 16, c.pale, 0); emblem(c, x, 402, 11);
    }
  }
  ctx.restore();
  rr(228, 286, 290, 194, 18); fs(null, 5, g ? fBrass(286, 480, 228, 518) : e);
  if (g) { rr(234, 292, 278, 182, 14); fs(null, 1.5, e); }
  if (g === 2) { rr(238, 296, 270, 174, 12); fs(null, 2, GRADE_COL[2][1]); }
}
function fFlowers(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge, cols = [c.a, F_IV, c.pale, c.b];
  for (let i = 0; i < 11; i++) {
    const fx = 236 + i * 27.5, fy = 466 - (i % 2) * 6, col = cols[i % 4];
    leafPath(fx + 8, 472, 7, 0.6); fs('#5fbf5a', 1.5, '#2f7a2a');
    if (v === 0) { for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(fx + Math.cos(a) * 5.5, fy + Math.sin(a) * 5.5, 4.5, col, 1.5, e); } circ(fx, fy, 3, '#ffd23d', 0); }
    else if (v === 1) { ctx.beginPath(); ctx.moveTo(fx - 7, fy - 6); ctx.lineTo(fx - 3.5, fy - 1); ctx.lineTo(fx, fy - 8); ctx.lineTo(fx + 3.5, fy - 1); ctx.lineTo(fx + 7, fy - 6); ctx.quadraticCurveTo(fx + 7, fy + 7, fx, fy + 7); ctx.quadraticCurveTo(fx - 7, fy + 7, fx - 7, fy - 6); fs(col, 1.8, e); }
    else if (v === 2) { for (let k = 0; k < 8; k++) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(k * Math.PI / 4); ell(0, -5.5, 2.5, 4.5, '#ffffff', 1, e); ctx.restore(); } circ(fx, fy, 3.2, col === F_IV ? c.a : col, 1, e); }
    else { circ(fx, fy, 8, '#5fbf5a', 1.8, '#2f7a2a'); circ(fx - 3, fy - 2, 2.6, col === F_IV ? c.a : col, 0); circ(fx + 3, fy + 1, 2.6, col === F_IV ? c.b : col, 0); }
  }
  rr(220, 474, 306, 22, 8); fs(vgrad(474, 496, shade(c.b, 0.25), shade(c.b, -0.15)), 3.5, shade(c.b, -0.5));
  if (g) { rr(222, 475, 302, 6, 3); fs(fBrass(475, 481), 0); }
  if (g === 2) circ(373, 485, 9, c.pale, 1.5, '#7a4a16');
  emblem(c, 373, 485, 6.5);
}
function fLanterns(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge, metal = g ? fBrass(298, 312) : shade(c.b, -0.1);
  for (const x of [555, 791]) {
    circ(x, 328, 26, 'rgba(255,240,170,.28)', 0);
    if (v === 0) { rr(x - 9, 310, 18, 37, 7); fs('#fff2ad', 4, e); rr(x - 13, 305, 26, 10, 4); fs(c.a, 3, e); line(x - 9, 347, x + 9, 347, 5, e); }
    else if (v === 1) { line(x, 300, x, 312, 4, e); circ(x, 327, 14, glow(x - 3, 322, 14, '#fff6c0'), 3, e); rr(x - 8, 309, 16, 6, 3); fs(metal, 2, e); circ(x, 327, 5, c.a, 0); }
    else if (v === 2) { line(x - 14, 302, x, 302, 4, e); rr(x - 10, 302, 20, 8, 3); fs(c.a, 2.5, e); rr(x - 8, 310, 16, 30, 4); fs('#fff2ad', 3, e); ctx.beginPath(); ctx.moveTo(x - 10, 340); ctx.lineTo(x + 10, 340); ctx.lineTo(x, 350); ctx.closePath(); fs(c.a, 2.5, e); }
    else { line(x, 300, x, 311, 3, e); starPath(x, 328, 17, 5, 0.55); fs(glow(x, 326, 16, '#fff6c0'), 3, e); circ(x, 329, 5, c.a, 0); }
    if (g) circ(x, 302, 4, metal, 1.5, F_BRASS_INK);
    if (g === 2) { line(x, 352, x, 362, 2, GRADE_COL[2][1]); circ(x, 365, 4, GRADE_COL[2][0], 1.2, '#7a1f5e'); }
  }
}
function fPlanters(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge;
  for (const px of [150, 850]) {
    ell(px, 490, 30, 6, 'rgba(0,0,0,.15)', 0);
    if (v === 0) { line(px, 440, px, 404, 4, '#7a5a3a'); circ(px, 392, 24, glow(px - 6, 384, 24, '#6fc25c'), 3, '#2f7a2a'); for (const [u, w] of [[-10, -6], [8, -10], [2, 6], [12, 4], [-8, 8]]) circ(px + u, 392 + w, 3.5, c.a, 1, e); }
    else if (v === 1) { ctx.beginPath(); ctx.moveTo(px, 352); ctx.quadraticCurveTo(px + 26, 410, px + 22, 440); ctx.lineTo(px - 22, 440); ctx.quadraticCurveTo(px - 26, 410, px, 352); fs(glow(px - 6, 400, 40, '#5fb85a'), 3, '#2f7a2a'); starPath(px, 352, 8, 5); fs(c.pale, 1.5, e); }
    else if (v === 2) { for (let k = 0; k < 5; k++) { leafPath(px - 20 + k * 10, 424 - (k % 2) * 16, 18, (k - 2) * 0.4); fs('#6fc25c', 2.5, '#2f7a2a'); }
      for (const [u, w] of [[-14, -26], [0, -38], [14, -24], [-6, -12], [8, -10]]) { const fx = px + u, fy = 440 + w; for (let q = 0; q < 5; q++) { const a = q * TAU / 5; circ(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4, q % 2 ? c.pale : c.a, 1.2, e); } circ(fx, fy, 2.5, '#ffd23d', 0); } }
    else { line(px, 440, px, 372, 4, '#7a5a3a'); circ(px, 412, 17, glow(px - 4, 406, 17, '#6fc25c'), 3, '#2f7a2a'); circ(px, 372, 20, glow(px - 5, 366, 20, '#6fc25c'), 3, '#2f7a2a'); for (const j of [-1, 1]) { ell(px + j * 7, 392, 7, 4, c.a, 1.2, e); } circ(px, 392, 3, c.b, 1, e); }
    if (v % 2) { ctx.beginPath(); ctx.moveTo(px - 28, 440); ctx.lineTo(px + 28, 440); ctx.lineTo(px + 20, 490); ctx.lineTo(px - 20, 490); ctx.closePath(); } else rr(px - 27, 440, 54, 50, 10);
    fs(vgrad(440, 490, shade(c.a, 0.2), shade(c.a, -0.15)), 3.5, e);
    rr(px - 31, 436, 62, 12, 5); fs(g ? fBrass(436, 448) : c.b, 3, g ? F_BRASS_INK : e);
    circ(px, 467, 12, c.pale, 2, g ? '#7a4a16' : e); emblem(c, px, 467, 8.5);
    if (g === 2) { for (const j of [-1, 1]) circ(px + j * 17, 491, 4, '#ffd65a', 1.2, '#7a4a16'); rr(px - 31, 436, 62, 12, 5); fs(null, 1.5, GRADE_COL[2][1]); }
  }
}
function fBunting(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge, cols = [c.a, c.b, c.pale];
  const Y = x => { const s = (x - 170) / 220, f = s - Math.floor(s); return 264 + Math.sin(f * Math.PI) * 16; };
  ctx.beginPath(); ctx.moveTo(170, Y(170)); for (let x = 175; x <= 830; x += 5) ctx.lineTo(x, Y(x)); ctx.lineWidth = 2.5; ctx.strokeStyle = e; ctx.stroke();
  for (let i = 0, x = 186; x <= 818; x += 26, i++) {
    const y = Y(x), col = cols[i % 3];
    if (v === 0) { ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y); ctx.lineTo(x, y + 22); ctx.closePath(); fs(col, 1.6, e); }
    else if (v === 1) { ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y); ctx.lineTo(x + 10, y + 10); ctx.arc(x, y + 10, 10, 0, Math.PI); ctx.closePath(); fs(col, 1.6, e); }
    else if (v === 2) { line(x, y, x, y + 4, 1.5, e); ell(x, y + 14, 8, 10, glow(x - 2, y + 11, 9, col), 1.6, e); rr(x - 4, y + 2, 8, 3, 1); fs(e, 0); }
    else circ(x, y + 8, 7, glow(x - 2, y + 6, 7, col), 1.5, e);
    if (i % 4 === 2 && v < 2) emblem(c, x, y + 8, 5.5);
  }
  if (g) for (const x of [170, 390, 610, 830]) circ(x, 264, 5, fBrass(259, 269), 1.5, F_BRASS_INK);
  if (g === 2) for (const x of [280, 500, 720]) { const y = Y(x); line(x, y, x, y + 30, 1.5, '#b8862e'); circ(x, y + 33, 4, GRADE_COL[2][0], 1.2, '#7a1f5e'); }
}
function fDoormat(c) {
  const g = fGrade(c), v = c.id % 4, e = c.edge;
  const path = () => { ctx.beginPath(); ctx.moveTo(606, 485); ctx.lineTo(758, 485); ctx.lineTo(772, 503); ctx.lineTo(592, 503); ctx.closePath(); };
  path(); fs(vgrad(485, 503, shade(c.a, 0.15), shade(c.a, -0.15)), 3, e);
  ctx.save(); path(); ctx.clip();
  if (v === 0) for (const y of [490, 498]) line(590, y, 776, y, 3, c.b);
  else if (v === 1) { ctx.beginPath(); ctx.moveTo(612, 489); ctx.lineTo(752, 489); ctx.lineTo(762, 499); ctx.lineTo(602, 499); ctx.closePath(); fs(null, 2, c.pale); }
  else if (v === 2) for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? c.pale : c.b; ctx.fillRect(596 + i * 15, 486 + (i % 2) * 8, 15, 8); }
  else for (let x = 604; x < 764; x += 14) circ(x, 494, 3, c.pale, 0);
  ctx.restore();
  emblem(c, 682, 494, 7);
  if (g) line(606, 485, 758, 485, 3, fBrass(483, 487));
  if (g === 2) for (let x = 598; x <= 766; x += 12) line(x, 503, x, 508, 2, '#ffd65a');
}
function fCrest(c) {
  const e = c.edge;
  for (const j of [-1, 1]) { ctx.beginPath(); ctx.moveTo(500 + j * 14, 222); ctx.lineTo(500 + j * 46, 238); ctx.lineTo(500 + j * 38, 226); ctx.lineTo(500 + j * 50, 214); ctx.lineTo(500 + j * 18, 206); ctx.closePath(); fs(vgrad(206, 238, shade(c.a, 0.15), shade(c.a, -0.1)), 2.5, e); }
  circ(500, 211, 31, fBrass(180, 242), 3, F_BRASS_INK); circ(500, 211, 25, c.pale, 2, e); emblem(c, 500, 211, 19);
}
const F_DRAW = [fAwning, c => fWalls(c), fDoor, fWindow, null, fFlowers, fLanterns, fPlanters, fBunting, fDoormat, fCrest];

/* ---------- the café's sign wearing a set ---------- */
function frontSignSprite(t, c) {
  return sprite('signF' + t + '|' + c.id, 600, 170, (cx, cy) => fWith(c, () => {
    const g = fGrade(c), v = c.id % 4, e = c.edge, ink = g ? '#7a4a16' : e, top = F_IV, bot = shade(c.pale, 0.12), r = v === 3 ? 18 : 40;
    if (v === 3) for (const j of [-1, 1]) { line(cx + j * 200, 0, cx + j * 200, cy - 60, 4, '#8a6a5a'); circ(cx + j * 200, cy - 62, 5, g ? '#e2b55a' : '#b9a49a', 2, '#6a4a3a'); }
    if (v === 2) for (const j of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + j * 248, cy - 34); ctx.lineTo(cx + j * 294, cy - 34); ctx.lineTo(cx + j * 276, cy); ctx.lineTo(cx + j * 294, cy + 34); ctx.lineTo(cx + j * 248, cy + 34); ctx.closePath(); fs(shade(c.a, -0.08), 4, e); }
    if (v === 1) for (let k = -4; k <= 4; k++) circ(cx + k * 58, cy - 58, 17, top, 5, ink);
    shadowOn(16, 8, 0.3); rr(cx - 270, cy - 62, 540, 124, r); fs(vgrad(cy - 62, cy + 62, top, bot), 6, ink); shadowOff();
    if (g) { rr(cx - 260, cy - 52, 520, 104, r - 8); fs(null, 3, fBrass(cy - 52, cy + 52)); }
    if (g === 2) { rr(cx - 254, cy - 46, 508, 92, r - 12); fs(null, 2, GRADE_COL[2][1]); }
    for (const j of [-1, 1]) { circ(cx + j * 222, cy + 2, 26, c.pale, 2.5, g ? '#7a4a16' : c.a); emblem(c, cx + j * 222, cy + 2, 19); }
    ctx.font = `700 80px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 15; ctx.strokeStyle = e; ctx.strokeText('Pocket Café', cx, cy + 6, 372);
    const gr = ctx.createLinearGradient(0, cy - 40, 0, cy + 40); gr.addColorStop(0, shade(c.a, 0.35)); gr.addColorStop(1, c.gold ? '#e8a90f' : c.a);
    ctx.fillStyle = gr; ctx.fillText('Pocket Café', cx, cy + 4, 372);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillText('Pocket Café', cx - 2, cy, 372); ctx.fillStyle = gr; ctx.fillText('Pocket Café', cx, cy + 5, 372);
    for (let i = 0; i < t; i++) starIcon(cx - (t - 1) * 22 + i * 44, cy - 64, 16, true);
  }));
}

/* ---------- the café, with its front ---------- */
{ const ds = drawStorefront;
  drawStorefront = function (t, F) {
    if (!F || !F.some(Boolean)) return ds(t);
    const c = CAFE[t], P = slot => { const s = F[slot]; if (s) fWith(s, () => F_DRAW[slot](s)); return !!s; };
    if (!P(9) && t >= 3) { ctx.beginPath(); ctx.moveTo(600, 484); ctx.lineTo(764, 484); ctx.lineTo(780, 502); ctx.lineTo(584, 502); ctx.closePath(); fs(vgrad(484, 502, '#ff5a6a', '#c8303f'), 3, '#8a1a2a'); }
    if (!P(1)) { shadowOn(20, 10, 0.3); rr(180, 150, 640, 340, 20); fs(vgrad(150, 490, c.wall[0], c.wall[1]), 5, c.edge); shadowOff(); for (let x = 200; x < 820; x += 40) line(x, 270, x, 488, 2, 'rgba(0,0,0,.08)'); }
    if (t >= 3) { rr(180, 262, 640, 10, 4); fs('#ffd23d', 3, '#9a6a0a'); }
    if (!P(3)) {
      rr(228, 286, 290, 194, 18); fs(vgrad(286, 480, '#ffe9b8', '#ffc98a'), 5, c.edge);
      ctx.save(); rr(228, 286, 290, 194, 18); ctx.clip(); displayWindow(c);
      const cups = t >= 2 ? [['straw', 274, 1], ['choc', 340, 0], ['vanilla', 406, 1], ['straw', 472, 0]] : [['straw', 293, 1], ['choc', 373, 1], ['vanilla', 453, 1]], size = t >= 2 ? 0.64 : 0.78;
      for (const [frost, x, cherry] of cups) { ell(x, 442, 42 * size, 6, 'rgba(92,40,20,.19)', 0); drawCupcake({ frost, spr: true, cherry: t >= 1 && cherry, state: 'baked' }, x, 442 - 43 * size, size); }
      ctx.restore(); rr(228, 286, 290, 194, 18); fs(null, 5, c.edge);
    }
    if (!P(5) && t >= 1) { rr(220, 474, 306, 22, 8); fs(vgrad(474, 496, '#c98a5a', '#9a6438'), 3.5, '#6a3a1a'); for (let i = 0; i < 11; i++) { const fx = 236 + i * 27.5; circ(fx, 470 - (i % 2) * 5, 8, ['#ff8fb3', '#ffd56b', '#ffffff', '#c3a2f2'][i % 4], 2.5, 'rgba(0,0,0,.35)'); circ(fx, 470 - (i % 2) * 5, 2.5, '#ff9a2a', 0); } }
    if (!P(2)) {
      rr(592, 286, 180, 202, 16); fs(vgrad(286, 488, c.door[0], c.door[1]), 5, c.doorEdge); rr(622, 306, 120, 90, 14); fs('#f2fffb', 4, c.doorEdge); circ(748, 420, 9, '#ffd56b', 3, '#8a6416');
      rr(612, 418, 140, 54, 10); fs(null, 3, 'rgba(0,0,0,.18)');
      for (const x of [641, 656]) line(x, 355, x + 26, 317, 6, '#c7ebe8');
      rr(607, 468, 150, 9, 4); fs(shade(c.door[1], -0.25), 0);
    }
    ctx.fillStyle = vgrad(230, 284, 'rgba(92,40,17,.3)', 'rgba(92,40,17,0)'); ctx.fillRect(183, 230, 634, 54); // the awning's shadow
    if (!P(6)) for (const x of [555, 791]) { rr(x - 9, 310, 18, 37, 7); fs('#fff2ad', 4, c.edge); rr(x - 13, 305, 26, 10, 4); fs('#db913b', 3, c.edge); line(x - 9, 347, x + 9, 347, 5, c.edge); }
    if (!P(0)) {
      for (let i = 0; i < 12; i++) { const x = 158 + i * 57; ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x + 57, 196); ctx.lineTo(x + 57, 230); ctx.arc(x + 28.5, 230, 28.5, 0, Math.PI); ctx.closePath(); const color = c.awn[i % 2]; fs(vgrad(196, 258, shade(color, -0.14), color), 4, c.awnEdge); line(x + 8, 211, x + 8, 231, 4, 'rgba(255,255,255,.38)'); }
      rr(150, 182, 700, 22, 10); fs(c.bar, 4, c.awnEdge);
    }
    if (!P(8) && t >= 2) for (let i = 0; i < 14; i++) { const bx = 170 + i * 50, by = 278 + (i % 2) * 4; circ(bx, by, 6, ['#ffd56b', '#ff8fb3', '#9fd6ff', '#b5f0a0'][i % 4], 2, 'rgba(0,0,0,.3)'); }
    if (!P(7)) for (const px of [150, 850]) {
      if (t >= 2) {
        const ux = px === 150 ? 110 : 890;
        line(ux, 372, ux, 470, 5, '#8a6a5a'); ctx.beginPath(); ctx.moveTo(ux - 66, 384); ctx.quadraticCurveTo(ux, 320, ux + 66, 384); ctx.closePath(); fs(vgrad(330, 384, c.awn[0], shade(c.awn[0], -0.2)), 4, c.awnEdge);
        for (let k = -2; k <= 2; k++) line(ux, 336, ux + k * 26, 384, 2, 'rgba(255,255,255,.55)');
        ell(ux, 468, 40, 10, '#ffffff', 3.5, '#8a6a5a'); line(ux, 470, ux, 488, 5, '#8a6a5a'); ell(ux, 489, 22, 5, '#8a6a5a', 0);
        for (const sx of [-52, 52]) { rr(ux + sx - 13, 456, 26, 30, 6); fs(c.door[0], 3, c.doorEdge); }
      } else { rr(px - 26, 444, 52, 48, 10); fs(vgrad(444, 492, '#e98a5f', '#c96a40'), 4, '#7a3a1a'); for (let k = 0; k < 5; k++) { leafPath(px - 20 + k * 10, 424 - (k % 2) * 18, 18, (k - 2) * 0.4); fs('#6fc25c', 3, '#2f7a2a'); } }
    }
    if (t >= 3) [[836, 226, '#ff8fb3'], [860, 196, '#ffd56b'], [882, 232, '#9fd6ff']].forEach(b => { line(b[0], b[1] + 25, 846, 300, 2, '#8a6a5a'); ell(b[0], b[1], 20, 25, glow(b[0], b[1], 22, b[2]), 3, shade(b[2], -0.5)); gloss(b[0] - 7, b[1] - 9, 4, 7, 0.7); });
    P(10);
  };
}
{ const sg = signSprite; signSprite = function (t, F) { const c = F && F[4]; return c ? frontSignSprite(t, c) : sg(t); }; }
{ const sm = storeMini;
  storeMini = function (t, F) {
    if (!F || !F.some(Boolean)) return sm(t);
    return sprite('storeMini' + t + '|' + frontSig(F), 300, 200, (cx, cy) => {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(0.4, 0.4); ctx.translate(-500, -310);
      rr(40, 30, 920, 520, 40); fs(vgrad(30, 486, '#bfe8ff', '#eef9ff'), 0); ctx.save(); rr(40, 30, 920, 520, 40); ctx.clip(); ctx.fillStyle = '#c9c2cf'; ctx.fillRect(40, 486, 920, 80); drawStorefront(t, F); ctx.restore();
      rr(40, 30, 920, 520, 40); fs(null, 8, '#c98b6a');
      ctx.drawImage(signSprite(t, F), 200, 34, 600, 170);
      ctx.restore();
    });
  };
}
// The café as on the title: sky, sidewalk, the shop and its sign, in a box (painted once per look; tap targets go by the box).
function frontScene(t, F) {
  ctx.fillStyle = vgrad(-40, 560, '#8fd6ff', '#e8f8ff'); ctx.fillRect(-120, -40, 1240, 620);
  [[140, 90, 1], [860, 70, 1.2], [700, 150, 0.8]].forEach(c => { ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[2]); [[0, 0, 30], [32, -10, 36], [66, 2, 28]].forEach(p => circ(p[0], p[1], p[2], '#ffffff', 0)); ctx.restore(); });
  ctx.fillStyle = vgrad(486, 580, '#c9c2cf', '#a9a0b0'); ctx.fillRect(-120, 486, 1240, 100); line(-120, 488, 1120, 488, 4, '#9a90a4');
  drawStorefront(t, F);
  if (xmas()) drawStorefrontSnow(); else drawSeasonFront();
  ctx.drawImage(signSprite(t, F), 200, 19, 600, 170);
}
function frontPreview(t, F, x, y, w, h) {
  paintOnce('fprev|' + t + '|' + frontSig(F) + '|' + (season() || '') + '|' + w + 'x' + h, x - 4, y - 4, x + w + 4, y + h + 4, () => {
    ctx.save(); rr(x, y, w, h, 18); ctx.clip();
    const X0 = 40, Y0 = 20, X1 = 960, Y1 = 512, k = Math.min(w / (X1 - X0), h / (Y1 - Y0));
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X0 + X1) / 2, -(Y0 + Y1) / 2 - 6);
    frontScene(t, F); ctx.restore();
    rr(x, y, w, h, 18); fs(null, 3, '#c98b6a');
  });
}
// A tile's picture: the piece alone, cut from the café and fitted to the tile (sign and doormat get their own small pictures).
const FT_BOX = [[158, 180, 386, 262], [186, 276, 330, 420], [586, 258, 778, 496], [222, 280, 524, 486], null, [214, 440, 380, 500], [526, 294, 584, 370], [108, 344, 192, 496], [170, 254, 340, 300], null, [464, 176, 536, 246]];
function frontThumb(c, slot, x, y, k = 1) {
  const W = 70 * k, H = 60 * k;
  paintOnce('fthumb|' + c.id + '|' + slot, Math.floor(x - W / 2 - 6), Math.floor(y - H / 2 - 6), Math.ceil(x + W / 2 + 6), Math.ceil(y + H / 2 + 6), () => fWith(c, () => {
    ctx.save(); ctx.translate(x, y);
    if (slot === 4 || slot === 9) {
      ctx.scale(k, k); const g = fGrade(c);
      if (slot === 4) { rr(-34, -18, 68, 36, 12); fs(vgrad(-18, 18, F_IV, shade(c.pale, 0.12)), 2.5, g ? '#7a4a16' : c.edge); if (g) { rr(-30, -14, 60, 28, 9); fs(null, 1.5, fBrass(-14, 14)); }
        circ(-19, 0, 9.5, c.pale, 1.5, c.a); emblem(c, -19, 0, 7); rr(-5, -8, 30, 6, 3); fs(c.a, 0); rr(-5, 2, 24, 6, 3); fs(shade(c.a, 0.3), 0); }
      else { rr(-33, -15, 66, 30, 6); fs(vgrad(-15, 15, shade(c.a, 0.15), shade(c.a, -0.15)), 2.5, c.edge); rr(-27, -9, 54, 18, 4); fs(null, 2, c.id % 4 === 0 ? c.b : c.pale); emblem(c, 0, 0, 8);
        if (g) line(-33, -15, 33, -15, 3, fBrass(-17, -13)); if (g === 2) for (let u = -30; u <= 30; u += 10) line(u, 15, u, 20, 2, '#ffd65a'); }
    } else {
      const [x0, y0, x1, y1] = FT_BOX[slot], s = Math.min(W / (x1 - x0), H / (y1 - y0));
      ctx.scale(s, s); ctx.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
      ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
      if (slot === 1) fWalls(c, false); else F_DRAW[slot](c);
    }
    ctx.restore();
  }));
}

/* ---------- stickers ---------- */
STICKERS.push(
  { id: 'front_first', name: 'New shop front', how: 'Buy a piece for your café\'s shop front', bg: '#ffe6ef', draw: r => frontThumb(collections[0], 0, 0, 0, r / 42) },
  { id: 'front_set', name: 'Fancy front', how: 'Finish a whole shop front set', bg: '#fff0c8', draw: r => frontThumb(collections[10], 10, 0, 0, r / 36) });

/* ---------- buying and using ---------- */
const frontStore = { set: 0, slot: 0, page: 0, book: false, zoom: false, full: false, current: false, confirm: false, lock: 0, from: 'title' };
function openFronts(from) { frontStore.from = from; go('fronts'); }
function frontCommit(action) {
  const d = frontStore, c = collections[d.set], slot = d.slot, owned = hasFront(c, slot), fit = frontFitted(), next = { ...save };
  if (action === 'buy') {
    const cost = frontCost(c, slot);
    if (owned || slot === 10 || !frontOpen(c) || !boardNumber(save.coins) || save.coins < cost) return false;
    next.coins -= cost; const m = ((save.fstock?.[c.id] | 0) & 1023) | (1 << slot); next.fstock = { ...save.fstock, [c.id]: m === 1023 ? 2047 : m };
    fit[slot] = c.id;
  } else if (action === 'buyall') {
    const cost = frontLeftCost(c);
    if (!frontLeft(c).length || !frontOpen(c) || !boardNumber(save.coins) || save.coins < cost) return false;
    next.coins -= cost; next.fstock = { ...save.fstock, [c.id]: 2047 }; fit.fill(c.id);
  } else if (action === 'set') { if (frontCount(c) !== 10) return false; fit.fill(c.id); }
  else if (action === 'toggle' && owned) fit[slot] = fit[slot] === c.id ? 0 : c.id;
  else return false;
  next.front = fit;
  if (!writeVerified(SAVE_KEY, next)) { saveNotice(false, 'Could not save. Check device storage.'); return false; }
  save = next; bgCache.clear();
  Object.assign(d, { confirm: false, full: false, current: true, lock: T + 0.35 });
  if (action === 'buy' || action === 'buyall') {
    sfx.buy(); buzz(20); burst(250, 330, 28, { shape: 'star', colors: CONFETTI, speed: 230, g: 330, size: 11 });
    award('front_first');
    if (frontCount(c) === 10) { d.slot = 10; d.current = false; sfx.fanfare(); saveNotice(true, c.name + ' front complete! Bonus crest unlocked.'); award('front_set'); }
  } else sfx.pop();
  return true;
}
function frontSelect(changes) { Object.assign(frontStore, { current: false, full: false, confirm: false }, changes); sfx.pop(); }
function frontBack() {
  const d = frontStore;
  if (d.zoom) d.zoom = false; else if (d.confirm) d.confirm = false; else if (d.book) d.book = false; else go(d.from || 'title');
}
function frontLockLine(c, x, y) {
  const k = frontLockInfo(c), s = totalStars();
  const t = c.prestige ? k.text : s < setStars(c) ? 'You\'re Lv ' + chefLevel() + '  /  ' + (setStars(c) - s) + ' more \u2605' + (c.gold ? '  /  then every front' : '') : 'Then finish every other front';
  rr(x - 188, y - 5, 96, 10, 5); fs('#efdecb', 0); rr(x - 188, y - 5, Math.max(10, 96 * k.f), 10, 5); fs(c.prestige || c.gold ? c.edge : '#e6a23a', 0);
  fittedLabel(t, x + 58, y, 286, TY.min, '#825641');
}
function frontConfirmAll(c) {
  const left = frontLeft(c).length, cost = frontLeftCost(c), ready = save.coins >= cost;
  fillView('rgba(64,29,33,.56)'); boardPanel(213, 84, 574, 446);
  fittedLabel(c.name + ' shop front', 500, 134, 519, 32, c.gold ? '#8a5200' : INK);
  rankTag(c, 500, 99);
  circ(500, 218, 59, c.pale, 3, c.a); emblem(c, 500, 218, 40);
  fittedLabel(ready ? 'The ' + left + ' missing piece' + (left > 1 ? 's' : '') + ' and the bonus crest' : (cost - save.coins) + ' more coins needed', 500, 310, 527, 24, '#85513d');
  fittedLabel(ready ? 'Put up on your café now' : 'Or buy one piece at a time', 500, 348, 516, 22);
  if (ready) fittedLabel(save.coins + ' coins  -  ' + cost + '  =  ' + (save.coins - cost) + ' left', 500, 388, 514, 23, '#207355');
  else fittedLabel('Replay levels or try Chef Challenge', 500, 388, 514, 21, '#207355');
  cafeButton(361, 466, 218, 'Cancel', '#9462b8', 62);
  cafeButton(631, 466, 240, ready ? 'Buy all' : 'Choose a piece', ready ? '#bf6727' : '#218265', 62);
}
function frontConfirm(c) {
  const d = frontStore, cost = frontCost(c, d.slot);
  fillView('rgba(64,29,33,.56)'); boardPanel(213, 84, 574, 446);
  fittedLabel(c.name + ' ' + FRONT_PIECES[d.slot].toLowerCase(), 500, 134, 519, 32, c.gold ? '#8a5200' : INK);
  rankTag(c, 500, 99);
  circ(500, 218, 59, c.pale, 3, c.a); frontThumb(c, d.slot, 500, 218, 1.4);
  fittedLabel('Buy once, yours to keep', 500, 310, 527, 24, '#85513d');
  fittedLabel('It goes up on your café now', 500, 348, 516, 22);
  fittedLabel(save.coins + ' coins  -  ' + cost + '  =  ' + (save.coins - cost) + ' left', 500, 388, 514, 23, '#207355');
  cafeButton(361, 466, 218, 'Cancel', '#9462b8', 62);
  cafeButton(631, 466, 240, 'Buy for ' + cost, '#218265', 62);
}
// The book: every set, 12 a page, like the decor's (sbPos, bookPages: the same grid). A card shows the set's awning
// across its top, its badge, its grade and how many pieces are yours (or what opens it).
function frontBook() {
  const d = frontStore;
  decorHeading('Shop fronts   ' + frontSize() + ' / ' + collections.length * 10);
  shownSets().slice(d.page * 12, d.page * 12 + 12).forEach((c, i) => {
    const { x, y } = sbPos(i), n = frontCount(c), open = frontOpen(c), shiny = c.gold || c.prestige, h = sbW() / 216, X = v => x + v * h, done = n === 10, k = open ? null : frontLockInfo(c);
    const key = 'fbook|' + c.id + '|' + n + '|' + open + '|' + (k ? k.text + '|' + k.f.toFixed(3) : '') + '|' + h.toFixed(4), box = [X(-112), y - 69, X(112), y + 69];
    paintOnce(key, ...box, () => {
      rr(X(-106), y - 63, 212 * h, 126, 21); fs(c.gold ? goldMetal(y - 63, y + 63) : c.prestige ? prestMetal(c, y - 63, y + 63) : open ? vgrad(y - 63, y + 63, '#fffdf8', '#fff3e2') : '#efe4da', shiny ? 4.5 : 3, open || shiny ? c.edge : '#c9b2a2');
      ctx.save(); rr(X(-106), y - 63, 212 * h, 126, 21); ctx.clip(); if (!open) ctx.globalAlpha = 0.45;
      ctx.translate(x, y - 63); ctx.scale(0.36 * h, 0.36); ctx.translate(-500, -186); fWith(c, () => fAwning(c)); ctx.restore();
      if (done) { rr(X(-106), y - 63, 212 * h, 126, 21); fs(null, 4.5, fBrass(y - 63, y + 63, X(-106), X(106))); }
      ctx.save(); if (!open) ctx.globalAlpha = 0.5; circ(x, y - 14, 24, c.gold ? '#fff6d0' : c.prestige ? '#ffffff' : c.pale, 2, shiny ? c.edge : c.a); emblem(c, x, y - 14, 17); ctx.restore();
      if (!open) {
        fittedLabel(c.name, x, y + 22, 190 * h, 22, shiny ? INK : '#8a7060');
        lockIcon(X(-80), y + 42, 0.42); fittedLabel(k.text, X(14), y + 42, 168 * h, TY.min, shiny ? INK : '#8a5a3a');
        return;
      }
      fittedLabel(c.name, x, y + 22, 190 * h, 22, INK);
      rr(X(-88), y + 38, 100 * h, 12, 6); fs('#efdecb', 0);
      if (n) { rr(X(-88), y + 38, n * 10 * h, 12, 6); fs(done ? fBrass(y + 38, y + 50) : '#259769', 0); }
      fittedLabel(done ? 'Complete' : n + '/10', X(56), y + 44, 72 * h, TY.min, done ? '#8a5a10' : '#755037');
      if (done) selectionMark(X(82), y - 40);
    });
    if (shiny || done) goldSweep(X(-106), y - 63, 212 * h, 126, 21);
  });
  bookPages().forEach((label, i) => cafeButton(bookPageX(i), SB_PAGEY, 236, label, d.page === i ? '#24866c' : '#99715a', 57));
}
screens.fronts = {
  enter() { Snd.setMood('menu'); Object.assign(frontStore, { slot: 0, page: 0, book: false, zoom: false, full: false, current: false, confirm: false, lock: 0 }); if (!collections[frontStore.set]) frontStore.set = 0; },
  draw() {
    drawMapBg(false);
    const d = frontStore, { slot, set } = d, c = collections[set], n = frontCount(c), t = cafeTier();
    if (d.book) return frontBook();
    decorHeading('Shop fronts');
    fittedLabel('Your café on the title screen', 500, DC_ROW, 650, TY.label, '#8a4a36');
    ctx.save(); ctx.translate(0, DC_DY);
    const fit = frontFitted(), F = frontLook(fit), equipped = fit[slot] === c.id, owned = hasFront(c, slot);
    if (d.full) F.fill(c); else if (!d.current) F[slot] = c;
    boardPanel(33, 186, 430, 405);
    fittedLabel(d.full ? 'Full front preview' : d.current ? 'On your café' : 'Try it on your café', 248, 219, 392, 25, '#895031');
    frontPreview(t, F, 47, 240, 402, 192);
    circ(424, 265, 18, '#fffdf3', 2, '#794830'); circ(421, 262, 7, null, 2.5, INK); line(426, 267, 433, 274, 3, INK);
    fittedLabel(d.full ? c.name + ' shop front' : c.name + ' ' + FRONT_PIECES[slot].toLowerCase(), 248, 455, 401, 25);
    const price = frontCost(c, slot), open = frontOpen(c);
    const label = owned ? (equipped ? 'Remove' : 'Use free') : slot === 10 ? 'Collect all 10' : !open ? frontNeed(c) : save.coins >= price ? 'Buy for ' + price : (price - save.coins) + ' more coins';
    cafeButton(248, 509, 331, d.full ? (n === 10 ? 'Use full set' : open ? 'Buy all for ' + frontLeftCost(c) : frontNeed(c)) : label,
      d.full ? (n === 10 ? '#258362' : open ? '#bf6727' : '#98705d') : !open && !owned ? '#98705d' : (!owned && slot !== 10) ? (save.coins >= price ? '#bf6727' : '#98705d') : '#258362', 58);
    if (!open && !owned) frontLockLine(c, 248, 562);
    else fittedLabel(d.full ? (n < 10 && open ? (10 - n) + ' pieces and the bonus crest' : 'Includes the bonus crest') : owned ? 'Yours, use it any time' : slot === 10 ? 'Bonus for finishing this set' : 'Buy once, yours to keep', 248, 562, 398, TY.min, '#825641');
    boardPanel(482, 186, 485, 405);
    if (c.gold || c.prestige) { rr(488, 192, 473, 393, 24); fs(null, 6, c.gold ? goldMetal(192, 585) : prestMetal(c, 192, 585)); rr(488, 192, 473, 393, 24); fs(null, 1.5, c.edge); goldTwinkle([[505, 215, 7], [945, 300, 6], [505, 570, 6]]); }
    const gr = c.rank ? -1 : decorRank(c);
    if (gr > 0) { rr(488, 192, 473, 393, 24); fs(null, 4, dpBrass(192, 585, 488, 585)); if (gr === 2) { rr(490, 194, 469, 389, 22); fs(null, 2, GRADE_COL[2][1]); goldTwinkle([[505, 215, 6], [945, 215, 5], [505, 570, 5]]); } }
    cafeButton(532, 238, 66, '<', '#9760ad', 54);
    cafeButton(918, 238, 66, '>', '#9760ad', 54);
    fittedLabel(c.name, 725, 224, 290, 28, c.edge);
    if (gr >= 0) {
      const done = frontGradeDone(gr), all = frontGradeSets(gr).length, tx = done >= all ? 'All ' + all + ' done!' : done + ' of ' + all + ' done', tg = gradeTagW(c, 0.8);
      ctx.font = `700 ${TY.min}px ${FONT}`; const tw = Math.min(283 - tg - SP.s, ctx.measureText(tx).width), x0 = 725 - (tg + SP.s + tw) / 2;
      gradeTag(c, x0 + tg / 2, 255, 0.8); fittedLabel(tx, x0 + tg + SP.s + tw / 2, 255, tw, TY.min, done >= all ? '#207355' : '#78513d');
    } else fittedLabel(c.rank + ' set  /  ' + n + ' owned', 725, 255, 283, TY.min, c.gold ? '#8a5200' : c.prestige ? shade(c.edge, -0.2) : '#6a3fa0');
    for (let i = 0; i < 10; i++) {
      const x = 544 + (i % 5) * 90, y = i < 5 ? 323 : 435, got = hasFront(c, i), on = slot === i && !d.full;
      rr(x - 41, y - 51, 82, 103, 14); fs(on ? c.pale : c.gold ? '#fff6d6' : c.prestige ? '#f8fbff' : gr > 0 ? '#fffaf0' : '#fff1dc', on ? 3.5 : c.sheen ? 2.5 : gr > 0 ? 2.5 : 1.5, on ? c.edge : c.gold ? '#d9a414' : c.prestige ? shade(c.a, 0.3) : gr > 0 ? dpBrass(y - 51, y + 52) : '#e0b792');
      if (gr === 2 && !on) { rr(x - 37, y - 47, 74, 95, 11); fs(null, 1.5, GRADE_COL[2][0]); }
      frontThumb(c, i, x, y - 12);
      const big = !got && frontCost(c, i) >= 10000;
      if (!got) coinIcon(big ? x - 32 : x - 26, y + 32, big ? 7 : 9);
      fittedLabel(got ? (fit[i] === c.id ? 'In use' : 'Yours') : '' + frontCost(c, i), x + (got ? 0 : big ? 7 : 10), y + 32, got ? 78 : big ? 66 : 54, TY.min, got ? '#16754d' : '#84420d');
    }
    cafeButton(582, 539, 158, 'All sets', '#9161b7', 60);
    cafeButton(756, 539, 158, d.full ? 'One piece' : 'Try set', '#318574', 60);
    circ(906, 538, 38, slot === 10 ? c.pale : '#ffe3a3', 3, '#bc7b32');
    frontThumb(c, 10, 906, 538, 0.95);
    if (n === 10) selectionMark(933, 515);
    ctx.restore();
    drawParts();
    if (d.zoom) {
      fillView('rgba(64,29,33,.62)'); boardPanel(40, 63, 920, 500);
      fittedLabel('Pocket Café   /   ' + (d.full ? c.name + ' shop front' : c.name + ' ' + FRONT_PIECES[slot].toLowerCase()), 500, 107, 840, 30);
      frontPreview(t, F, 67, 136, 866, 380);
      fittedLabel('Tap to go back', 500, 536, 560, TY.body);
    }
    if (d.confirm === 'all') frontConfirmAll(c); else if (d.confirm) frontConfirm(c);
  },
  down({ s }) {
    const d = frontStore, { slot, set } = d, c = collections[set];
    if (T < d.lock) return true;
    if (d.zoom) { d.zoom = false; return true; }
    if (d.confirm) {
      if (inBox(s, 361, 466, 228, 88)) d.confirm = false;
      if (inBox(s, 631, 466, 250, 88)) { if (d.confirm === 'all') { if (save.coins >= frontLeftCost(c)) frontCommit('buyall'); else frontSelect({}); } else frontCommit('buy'); }
      return true;
    }
    if (d.book) {
      const list = shownSets();
      for (let i = 0; i < 12; i++) if (list[d.page * 12 + i] && inBox(s, sbPos(i).x, sbPos(i).y, sbW(), 132)) frontSelect({ set: list[d.page * 12 + i].id - 1, book: false, full: true, slot: 0 });
      bookPages().forEach((_, i) => { if (inBox(s, bookPageX(i), SB_PAGEY, 250, 86)) d.page = i; });
      return true;
    }
    s = { x: s.x, y: s.y - DC_DY };
    if (inBox(s, 248, 336, 402, 192)) { d.zoom = true; return true; }
    for (let i = 0; i < 10; i++) if (inBox(s, 544 + (i % 5) * 90, i < 5 ? 323 : 435, 87, 108)) frontSelect({ slot: i });
    const list = shownSets(), N = list.length, at = Math.max(0, list.indexOf(c));
    if (inBox(s, 532, 238, 86, 86)) frontSelect({ set: list[(at + N - 1) % N].id - 1, full: d.full });
    if (inBox(s, 918, 238, 86, 86)) frontSelect({ set: list[(at + 1) % N].id - 1, full: d.full });
    if (inBox(s, 582, 539, 158, 86)) frontSelect({ book: true, page: Math.floor(at / 12) });
    if (inBox(s, 756, 539, 158, 86)) frontSelect({ full: !d.full });
    if (inBox(s, 906, 538, 90, 90)) frontSelect({ slot: 10 });
    if (inBox(s, 248, 509, 348, 86)) {
      if (d.full) { if (frontCount(c) === 10) frontCommit('set'); else if (frontOpen(c)) d.confirm = 'all'; else { sfx.no(); buzz(8); } }
      else if (hasFront(c, slot)) frontCommit('toggle');
      else if (slot === 10) frontSelect({ full: true });
      else if (!frontOpen(c) || save.coins < frontCost(c, slot)) { sfx.no(); buzz(8); }
      else d.confirm = true;
    }
    return true;
  }
};

/* ---------- the title: tap the café to open its shop fronts (not in Kids mode, which has no shop) ---------- */
{ const tDown = screens.title.down;
  screens.title.down = function (p) {
    if (tDown.call(this, p)) return true;
    if (!isKids() && !wnShow && !navCard && inBox(p.s, 500, 318, 640, 300)) { sfx.pop(1.1); openFronts('title'); return true; }
    return false;
  };
}

/* =====================================================================
   MY CAFÉ: ONE PLACE FOR EVERY LOOK (Jared, Dec 19: "Let's have a customization page for all of our custom stuff ...
   Keep it my cafe but add in the customization stuff there.")
   My Café's tabs: Decor (the inside), Front (the café on the title screen), Chef (what the chef wears), then Kitchen,
   Items and Rewards. Equipment and Inventory are called Kitchen and Items now, so six tabs fit on one row.
   - Front: the shop front's picture and its eleven spots, all on one page. Tap a spot for the next piece you own for it
     (the café's own piece first), saved at once (there's nothing to Apply: a piece is only ever yours or not). Plain
     takes every piece down (still yours); Get more opens Shop fronts, and its Back comes back here.
   - Chef: the chef as everyone sees them, and the four kinds of things to wear with what's on now. A tile, or Dress up,
     opens Dress up at that kind; Get more opens the Shop's Chef tab. Both come back here.
   ===================================================================== */
MYCAFE_TABS.find(t => t.id === 'equipment').label = 'Kitchen';
MYCAFE_TABS.find(t => t.id === 'inventory').label = 'Items';
const FT_NAME = ['Awning', 'Walls', 'Door', 'Window', 'Sign', 'Flowers', 'Lanterns', 'Planters', 'Bunting', 'Doormat', 'Crest'];
// Front: 4 across, 116 x 86, SP.m apart (the right column's width), three rows: the eleven spots and Plain
const MF_TW = (MY_RW - 3 * SP.m) / 4, mfX = i => MY_RL + MF_TW / 2 + (i % 4) * (MF_TW + SP.m), mfY = i => MY_ROWS3[(i / 4) | 0];
// the sets a spot can show, in order: the café's own piece (0), then each set whose piece for it is yours
const frontChoices = slot => [0, ...collections.filter(c => hasFront(c, slot)).map(c => c.id)];
function frontWrite(fit, line) {
  const next = { ...save, front: fit };
  if (!writeVerified(SAVE_KEY, next)) { saveNotice(false, 'Could not save. Check device storage.'); return false; }
  save = next; bgCache.clear(); if (line) myMsg(line); return true;
}
function cycleFront(slot) {
  const L = frontChoices(slot), fit = frontFitted();
  if (L.length < 2) { sfx.no(); buzz(8); bS('fSlot' + slot).kick(-4); myMsg(slot === 10 ? 'Finish a front set for its crest' : 'No ' + FT_NAME[slot].toLowerCase() + ' yet. Get more to buy one'); return; }
  const n = L[(L.indexOf(fit[slot]) + 1) % L.length]; fit[slot] = n;
  if (frontWrite(fit, FT_NAME[slot] + ': ' + (n ? collections[n - 1].name : 'your café\'s own'))) { sfx.pop(1.2); bS('fSlot' + slot).kick(4); }
}
function plainFront() {
  if (!frontFitted().some(Boolean)) { sfx.no(); buzz(8); myMsg('Your café\'s own front is already up'); return; }
  if (frontWrite(FRONT_PIECES.map(() => 0), 'Your café\'s own front. Every piece is still yours')) sfx.pop(0.9);
}
const frontTab = {
  id: 'front', label: 'Front', col: '#ff9a6a',
  targets: () => [
    { id: 'fPreview', x: MY_CL + MY_LW / 2, y: MY_IN + MY_PV_H / 2, w: MY_LW, h: MY_PV_H, fn: () => openFronts('mycafe') },
    { id: 'fGet', press: 'fGet', x: MY_CL + MY_LW / 2, y: MY_ROWS3[2], w: MY_LW, h: 86, label: 'Get more fronts', col: '#d9643f', fn: () => openFronts('mycafe') },
    ...FRONT_PIECES.map((_, i) => ({ id: 'fSlot' + i, press: 'fSlot' + i, slot: i, x: mfX(i), y: mfY(i), w: MF_TW, h: 86, fn: () => cycleFront(i) })),
    { id: 'fPlain', press: 'fPlain', x: mfX(11), y: mfY(11), w: MF_TW, h: 86, fn: plainFront }],
  draw(shop, T0) {
    const F = frontLook(), fit = frontFitted();
    frontPreview(cafeTier(), F, MY_CL, MY_IN, MY_LW, MY_PV_H);
    fittedLabel('Your café on the title screen', MY_CL + MY_LW / 2, (MY_IN + MY_PV_H + MY_ROWS3[2] - 43) / 2, MY_LW, TY.min, '#8a5a4a', 600);
    for (const t of T0) {
      const k = bS(t.press || t.id).v;
      if (t.id === 'fGet') { ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); button(0, 0, t.w - 6, t.h - 6, t.col); fittedLabel(t.label, 0, -4, t.w - 40, 26, '#ffffff', 700, shade(t.col, -0.5)); ctx.restore(); continue; }
      if (t.slot != null) {
        const n = fit[t.slot], c = n && collections[n - 1], more = frontChoices(t.slot).length > 1;
        ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); myPanelCard(0, 0, t.w - 4, t.h - 4, !!c);
        if (c) frontThumb(c, t.slot, 0, -11, 0.62);
        else { ctx.save(); ctx.setLineDash([5, 5]); circ(0, -11, 17, null, 2.5, more ? '#c98b6a' : '#d8b8a8'); ctx.restore(); line(-6, -11, 6, -11, 3, more ? '#c98b6a' : '#d8b8a8'); line(0, -17, 0, -5, 3, more ? '#c98b6a' : '#d8b8a8'); }
        fittedLabel(FT_NAME[t.slot], 0, 25, t.w - 12, TY.min, c ? INK : '#9a7a6a', 700);
        ctx.restore(); continue;
      }
      if (t.id === 'fPlain') { const on = !fit.some(Boolean); ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); myPanelCard(0, 0, t.w - 4, t.h - 4, on);
        blit(storeMini(cafeTier()), 0, -11, 300, 200, 0.2);
        fittedLabel('Plain', 0, 25, t.w - 12, TY.min, on ? INK : '#9a7a6a', 700); if (on) selectionMark(t.w / 2 - 16, -t.h / 2 + 14); ctx.restore(); }
    }
    drawMyMsg(MY_CL + MY_LW / 2, MY_IN + MY_PV_H / 2, MY_LW - SP.m);
  }
};
// Chef: the chef's card on the left; on the right the four kinds (2 x 2, 248 x 86) and Dress up / Get more
const MC_TW = (MY_RW - SP.m) / 2, mcX = i => MY_RL + MC_TW / 2 + (i % 2) * (MC_TW + SP.m);
function chefTabWear(i) { WD.tab = i; WD.from = 'mycafe'; sfx.pop(1.1); go('wardrobe'); }
const chefTab = {
  id: 'chef', label: 'Chef', col: '#b07ae0',
  targets: () => [
    { id: 'cCard', x: MY_CL + MY_LW / 2, y: (MY_IN + MY_ROWS3[2] + 43) / 2, w: MY_LW, h: MY_ROWS3[2] + 43 - MY_IN, fn: () => chefTabWear(WD.tab) },
    ...WARD_TABS.map((_, i) => ({ id: 'cKind' + i, press: 'cKind' + i, kind: i, x: mcX(i), y: MY_ROWS3[(i / 2) | 0], w: MC_TW, h: 86, fn: () => chefTabWear(i) })),
    { id: 'cDress', press: 'cDress', x: mcX(0), y: MY_ROWS3[2], w: MC_TW, h: 86, label: 'Dress up', col: '#e0608a', fn: () => chefTabWear(WD.tab) },
    { id: 'cGet', press: 'cGet', x: mcX(1), y: MY_ROWS3[2], w: MC_TW, h: 86, label: 'Get more', col: '#9760ad', fn: () => { sfx.pop(1.1); WD.mode = ''; navOpenShop(myCafe.shop, 4); } }],
  draw(shop, T0) {
    const L = lookOf(PROF.list[PROF.cur]), c = T0[0];
    wardCard(L.card, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 20);
    drawChefIn(L, c.x - c.w / 2 + SP.m, c.y - c.h / 2 + SP.m, c.w - 2 * SP.m, c.h - 2 * SP.m);
    const owned = WARD.filter(it => !WARD_NONE.has(it.id) && wardShown(it)), mine = owned.filter(wardOwns).length;
    { const tx = mine + ' of ' + owned.length + ' yours'; ctx.font = `700 ${TY.min}px ${FONT}`; const tw = ctx.measureText(tx).width + 28, px = c.x - c.w / 2 + SP.s + 4, py = c.y - c.h / 2 + SP.s + 2;
      rr(px, py, tw, 34, 17); fs('rgba(255,255,255,.92)', 2.5, '#c98b6a'); fittedLabel(tx, px + tw / 2, py + 17, tw - 20, TY.min, '#7a4a36', 700); }
    for (const t of T0) {
      if (t.id === 'cCard') continue; const k = bS(t.press || t.id).v;
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
      if (t.label) { button(0, 0, t.w - 6, t.h - 6, t.col); fittedLabel(t.label, 0, -4, t.w - 40, 26, '#ffffff', 700, shade(t.col, -0.5)); }
      else {
        const tab = WARD_TABS[t.kind], worn = tab.slots.map(s => L[s]).filter(id => id && !WARD_NONE.has(id) && !/^(blushPink|cardPlain)$/.test(id)).map(id => WARD_BY[id]?.name).filter(Boolean);
        myPanelCard(0, 0, t.w - 4, t.h - 4, worn.length > 0);
        rr(-t.w / 2 + 12, -t.h / 2 + 16, 8, t.h - 32, 4); fs(tab.col, 0); // the kind's colour, as on Dress up's tabs
        fittedLabel(tab.name, 8, -14, t.w - 2 * SP.m - 24, TY.min); fittedLabel(worn.length ? worn.join(', ') : 'Nothing on', 8, 16, t.w - 2 * SP.m - 24, TY.min, worn.length ? '#257449' : '#9a7a6a', 700);
      }
      ctx.restore();
    }
  }
};
// the Decor tab first, then Front and Chef, then Kitchen, Items and Rewards
MYCAFE_TABS.splice(1, 0, frontTab, chefTab);
{ const mu = screens.mycafe.update; screens.mycafe.update = function (dt) { mu.call(this, dt); for (const id of ['fGet', 'fPlain', 'cDress', 'cGet', ...FRONT_PIECES.map((_, i) => 'fSlot' + i), ...WARD_TABS.map((_, i) => 'cKind' + i)]) bS(id).update(dt); }; }
