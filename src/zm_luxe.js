/* =====================================================================
   The top decor sets, drawn as their own pieces (Jared, Dec 17: "make them actually look really good
   in the game. Make them actually worth grinding for").
   - Solid Gold (Legendary): emerald velvet walls, white marble with gold inlay, crystal chandeliers,
     a gilded window and pelmet, a sunburst clock, gold swags, urns and booths. No repeated stickers.
   - Northern Lights (Premium): a starry night wall with a slow aurora across it and in the window,
     glowing orb lamps and a frosted worktop.
   - Candy Castle (Premium): candy-stripe walls with a frosting drip, glossy hard-candy turret booths,
     gumdrop lamps and a frosted candy counter.
   Each set's art replaces pieceArt (so the shop, previews and kitchens match) and the wall, curtain,
   window and counter layers. Everything is background: drawn under stations, guests, bubbles and buttons.
   Moving things (aurora, twinkles) stand still with Reduce motion.
   ===================================================================== */
const LX_INK = '#6b3f00', LX_HI = '#fff8d8';
// Polished gold: pale top, bright band, deep amber, a second reflection, dark foot.
function lxGold(y0, y1, x0 = 0, x1 = 0) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of [[0, '#fff5c8'], [0.22, '#ffd84e'], [0.5, '#d99510'], [0.68, '#ffe17a'], [0.85, '#c88208'], [1, '#8f5600']]) g.addColorStop(t, col);
  return g;
}
const lxEmerald = (y0, y1) => vgrad(y0, y1, '#3f8f76', '#1d5545');
function lxBead(x, y, r) { circ(x, y, r, lxGold(y - r, y + r), 1.2, LX_INK); circ(x - r * 0.35, y - r * 0.35, r * 0.3, LX_HI, 0); }
function lxGem(x, y, r, col = '#2fae7d') {
  circ(x, y, r + 2.2, lxGold(y - r - 2, y + r + 2), 1.4, LX_INK);
  circ(x, y, r, glow(x, y, r, col), 1, shade(col, -0.5));
  ell(x - r * 0.35, y - r * 0.4, r * 0.35, r * 0.22, '#ffffff', 0);
}
// A rope of gold: dark under-stroke, gold, and a highlight thread.
function lxRope(path, w = 6) {
  path(); ctx.lineCap = 'round'; ctx.lineWidth = w + 3; ctx.strokeStyle = LX_INK; ctx.stroke();
  path(); ctx.lineWidth = w; ctx.strokeStyle = '#e0a418'; ctx.stroke();
  path(); ctx.lineWidth = w * 0.3; ctx.strokeStyle = 'rgba(255,248,210,.85)'; ctx.stroke();
}
function lxTassel(x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  circ(0, 0, 4, lxGold(-4, 4), 1.2, LX_INK);
  ctx.beginPath(); ctx.moveTo(-3, 3); ctx.lineTo(-6, 17); ctx.quadraticCurveTo(0, 20, 6, 17); ctx.lineTo(3, 3); ctx.closePath(); fs(lxGold(3, 19, -6, 6), 1.2, LX_INK);
  for (const u of [-3, 0, 3]) line(u, 8, u * 1.3, 16, 1, 'rgba(110,60,0,.45)');
  ctx.restore();
}
// White marble with a few soft grey veins, always the same for the same box.
function lxMarble(x, y, w, h, top = '#ffffff', bot = '#ebe4d8', veins = 0.22) {
  ctx.fillStyle = vgrad(y, y + h, top, bot); ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = 0; i < Math.ceil(w / 110); i++) {
    const u = x + i * 110 + ((i * 47) % 60);
    ctx.beginPath(); ctx.moveTo(u, y - 4); ctx.bezierCurveTo(u + 30, y + h * 0.3, u - 18, y + h * 0.6, u + 26, y + h + 4);
    ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(150,138,124,${veins})`; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(u + 26, y + h * 0.45); ctx.quadraticCurveTo(u + 50, y + h * 0.55, u + 64, y + h * 0.9);
    ctx.lineWidth = 0.9; ctx.strokeStyle = `rgba(150,138,124,${veins * 0.7})`; ctx.stroke();
  }
  ctx.restore();
}
// A damask flourish (the velvet wall's pattern), drawn in one quiet colour.
function lxDamask(x, y, k, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(9, -12, 9, -4, 0, 4); ctx.bezierCurveTo(-9, -4, -9, -12, 0, -22); ctx.fill();
  for (const j of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(j * 16, -2, j * 20, 10, j * 10, 14); ctx.bezierCurveTo(j * 14, 6, j * 8, 4, 0, 8); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(0, 20); ctx.lineTo(3, 8); ctx.fill();
  ctx.restore();
}

/* ---------- Solid Gold ---------- */
const lxClock = () => {
  for (let i = 0; i < 16; i++) { ctx.save(); ctx.rotate(i * Math.PI / 8); const L = i % 2 ? 37 : 43;
    ctx.beginPath(); ctx.moveTo(-3.2, -26); ctx.lineTo(0, -L); ctx.lineTo(3.2, -26); ctx.closePath(); fs(lxGold(-L, -26), 1.3, LX_INK); ctx.restore(); }
  circ(0, 0, 29, lxGold(-29, 29, -20, 20), 2.5, LX_INK);
  circ(0, 0, 23, vgrad(-23, 23, '#fffdf6', '#efe5cf'), 2, '#a7700f');
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); line(0, -20, 0, i % 3 ? -17.5 : -15, i % 3 ? 1.4 : 2.6, '#7d4a06'); ctx.restore(); }
  line(0, 0, -8, -8, 3, INK); line(0, 0, 11, -6, 2.2, INK); lxGem(0, 0, 2.6, '#2fae7d');
  ell(-9, -12, 6, 3, 'rgba(255,255,255,.55)', 0);
};
const lxChandelier = () => {
  ctx.scale(1.2, 1.2);
  // canopy and stem
  rr(-7, -2, 14, 6, 3); fs(lxGold(-2, 4), 1.5, LX_INK);
  line(0, 4, 0, 20, 3.5, LX_INK); line(0, 4, 0, 20, 2, '#f2c040');
  for (const y of [8, 14]) lxBead(0, y, 2.8);
  // arms curling out to candle cups
  for (const j of [-1, 1]) for (const [r, cy] of [[34, 15], [18, 18]]) {
    lxRope(() => { ctx.beginPath(); ctx.moveTo(0, 26); ctx.bezierCurveTo(j * r * 0.4, 34, j * r, 32, j * r, cy + 4); }, 2.4);
    rr(j * r - 5, cy, 10, 5, 2); fs(lxGold(cy, cy + 5), 1.2, LX_INK);
    rr(j * r - 2, cy - 8, 4, 8, 1.5); fs('#fffdf4', 1, '#c9b48a');
    circ(j * r, cy - 11, 4.5, 'rgba(255,214,120,.45)', 0); ell(j * r, cy - 11, 1.8, 3, '#ffcf4a', 0.8, '#e88a10');
  }
  // gold bowl
  ctx.beginPath(); ctx.moveTo(-13, 22); ctx.quadraticCurveTo(0, 38, 13, 22); ctx.closePath(); fs(lxGold(22, 34), 1.6, LX_INK);
  // crystal drops: clear glass with a blue edge and a bright glint
  for (const [x, y, s] of [[-34, 24, 1], [-17, 30, 1.1], [0, 38, 1.35], [17, 30, 1.1], [34, 24, 1], [-26, 30, 0.75], [26, 30, 0.75]]) {
    line(x, y - 6, x, y - 1, 0.8, 'rgba(150,170,190,.7)');
    ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.bezierCurveTo(x + 4 * s, y + 3 * s, x + 3 * s, y + 9 * s, x, y + 11 * s); ctx.bezierCurveTo(x - 3 * s, y + 9 * s, x - 4 * s, y + 3 * s, x, y - 1); ctx.closePath();
    fs(vgrad(y, y + 11 * s, 'rgba(240,250,255,.95)', 'rgba(190,215,240,.9)'), 1, '#7f97b0');
    line(x - 1, y + 2, x - 1, y + 6 * s, 1, '#ffffff');
  }
};
const lxUrn = () => {
  // topiary ball
  circ(0, -44, 16, glow(0, -44, 16, '#4c9a62'), 2, '#245b36');
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 4 + (i * 5) % 10; ell(Math.cos(a) * r, -44 + Math.sin(a) * r, 3.5, 2, 'rgba(160,220,150,.55)', 0); }
  line(0, -28, 0, -22, 3, '#7a5233');
  // gold urn on a foot
  ctx.beginPath(); ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.bezierCurveTo(14, -12, 8, -8, 5, -6); ctx.lineTo(8, 0); ctx.lineTo(-8, 0); ctx.lineTo(-5, -6); ctx.bezierCurveTo(-8, -8, -14, -12, -15, -24); ctx.closePath();
  fs(lxGold(-24, 0, -14, 14), 2, LX_INK);
  rr(-17, -27, 34, 5, 2.5); fs(lxGold(-27, -22), 1.5, LX_INK);
  line(-9, -19, -6, -10, 2, 'rgba(255,250,220,.8)');
};
const lxBooth = () => {
  rr(-101, -5, 202, 10, 5); fs(lxGold(-5, 5), 1.5, LX_INK);
  rr(-97, 2, 194, 60, 12); fs(lxEmerald(2, 62), 2.5, '#123d31');
  ctx.save(); rr(-97, 2, 194, 60, 12); ctx.clip();
  for (let x = -112; x <= 112; x += 28) { line(x, 2, x + 30, 62, 1.4, 'rgba(8,40,30,.35)'); line(x + 30, 2, x, 62, 1.4, 'rgba(8,40,30,.35)'); }
  for (let x = -84; x <= 84; x += 28) for (const y of [17, 47]) { circ(x, y, 2.6, '#f4c43a', 1, LX_INK); }
  for (let x = -98; x <= 98; x += 28) circ(x, 32, 2.6, '#f4c43a', 1, LX_INK);
  ell(-40, 12, 50, 6, 'rgba(255,255,255,.12)', 0);
  ctx.restore();
  for (const j of [-1, 1]) { rr(j * 99 - 4, -6, 8, 70, 4); fs(lxGold(-6, 64, j * 99 - 4, j * 99 + 4), 1.5, LX_INK); }
};
const lxTrim = variant => {
  rr(-40, -6, 80, 12, 1); fs(lxGold(-6, 6), 0); line(-40, -6, 40, -6, 1.5, LX_INK); line(-40, 6, 40, 6, 1.5, LX_INK);
  line(-40, -3.5, 40, -3.5, 1, 'rgba(255,250,220,.85)');
  if (variant === 0) lxGem(0, 0, 4.2); else if (variant === 80) { ctx.save(); ctx.rotate(Math.PI / 4); rr(-3, -3, 6, 6, 1); fs('#fff1b8', 1, LX_INK); ctx.restore(); }
};
const lxLight = () => {
  circ(0, 13, 12, 'rgba(255,214,120,.3)', 0);
  rr(-3.5, 0, 7, 6, 2); fs(lxGold(0, 6), 1, LX_INK);
  circ(0, 13, 6, glow(-1, 11, 7, '#ffe9a6'), 1.2, '#c98a00');
  circ(-2, 11, 1.6, '#ffffff', 0);
};
const lxSwag = (x0, y0, x1, y1, dip) => lxRope(() => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + dip, x1, y1); }, 5);
const lxRosette = (x, y) => { for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(x, y); ctx.rotate(i * Math.PI / 4); ell(0, -5, 2.6, 4, lxGold(-9, 0), 1, LX_INK); ctx.restore(); } lxGem(x, y, 2.8, '#2fae7d'); };
const lxView = () => {
  // twilight over a palace garden: the window's best view
  ctx.fillStyle = vgrad(-75, 75, '#1f2b5e', '#f3a86a'); ctx.fillRect(-108, -75, 216, 150);
  ctx.fillStyle = vgrad(-20, 75, 'rgba(160,90,170,0)', 'rgba(255,190,120,.55)'); ctx.fillRect(-108, -20, 216, 95);
  for (let i = 0; i < 14; i++) { starPath(-100 + (i * 53) % 200, -68 + (i * 29) % 40, i % 3 ? 1.6 : 2.6, 4, 0.4); fs('#fff6d0', 0); }
  ctx.beginPath(); ctx.arc(62, -46, 12, 0, TAU); ctx.arc(67, -50, 11, 0, TAU, true); ctx.fillStyle = '#ffe08a'; ctx.fill('evenodd');
  // palace silhouette with domes and lit windows
  const P2 = '#3b2a5c';
  ctx.fillStyle = P2; ctx.fillRect(-80, 6, 160, 70);
  for (const [x, w, h] of [[-62, 26, 40], [0, 44, 52], [62, 26, 40]]) {
    ctx.fillRect(x - w / 2, 66 - h - 6, w, h + 16);
    ctx.beginPath(); ctx.arc(x, 66 - h - 6, w / 2, Math.PI, TAU); ctx.fill();
    line(x, 66 - h - 6 - w / 2, x, 66 - h - 14 - w / 2, 2, '#ffd23d'); circ(x, 66 - h - 15 - w / 2, 2.2, '#ffd23d', 0);
  }
  for (let i = -3; i <= 3; i++) for (const y of [26, 46]) { rr(i * 20 - 4, y, 8, 11, 4); fs('#ffd56b', 0); }
  ctx.fillStyle = '#243a2e'; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.ellipse(i * 28, 78, 18, 14, 0, 0, TAU); ctx.fill(); }
};
// The wall: emerald velvet with a quiet damask, gilded crown moulding and a gold picture rail.
function lxGoldWall() {
  fillView(vgrad(VY0, 260, '#3a8068', '#245a4b'));
  for (let x = Math.floor(VX0 / 80) * 80 - 40; x < VX1 + 40; x += 80) for (let j = 0; j < 4; j++) lxDamask(x + (j % 2) * 40, 30 + j * 62, 1, 'rgba(16,58,46,.35)');
  ctx.fillStyle = vgrad(VY0, VY0 + 90, 'rgba(0,0,0,.12)', 'rgba(0,0,0,0)'); ctx.fillRect(VX0 - 2, VY0, VX1 - VX0 + 4, 90);
  // crown moulding
  const y = VY0;
  ctx.fillStyle = lxGold(y, y + 16); ctx.fillRect(VX0 - 2, y, VX1 - VX0 + 4, 16); line(VX0 - 2, y + 16, VX1 + 2, y + 16, 2, LX_INK);
  line(VX0 - 2, y + 4, VX1 + 2, y + 4, 1.2, 'rgba(255,250,220,.8)');
  for (let x = Math.floor(VX0 / 14) * 14; x < VX1 + 14; x += 14) { ell(x, y + 21, 4, 4.5, lxGold(y + 16, y + 26), 1, LX_INK); }
  // picture rail
  line(VX0 - 2, 246, VX1 + 2, 246, 6, LX_INK); line(VX0 - 2, 246, VX1 + 2, 246, 4, '#e0a418'); line(VX0 - 2, 245, VX1 + 2, 245, 1.2, LX_HI);
}
function lxGoldWainscot() {
  lxMarble(VX0 - 10, 255, VX1 - VX0 + 20, 80, '#fffdf8', '#e7dfd1', 0.25);
  for (let x = Math.floor(VX0 / 80) * 80; x < VX1; x += 80) { rr(x + 10, 266, 60, 60, 6); fs(null, 4, LX_INK); rr(x + 10, 266, 60, 60, 6); fs(null, 2.4, '#e9b232'); rr(x + 15, 271, 50, 50, 4); fs(null, 1, 'rgba(200,150,40,.6)'); }
  line(VX0 - 2, 256, VX1 + 2, 256, 7, LX_INK); line(VX0 - 2, 256, VX1 + 2, 256, 5, '#e6ab20'); line(VX0 - 2, 255, VX1 + 2, 255, 1.4, LX_HI);
}
// Cream silk drapes with gold tiebacks and a scalloped gold pelmet with a crest.
function lxGoldDrapes() {
  for (const sx of [368, 632]) {
    ctx.beginPath(); ctx.moveTo(sx - 20, 50); ctx.lineTo(sx + 20, 50); ctx.quadraticCurveTo(sx + 6, 150, sx + 18, 224); ctx.lineTo(sx - 18, 224); ctx.quadraticCurveTo(sx - 6, 150, sx - 20, 50); ctx.closePath();
    fs(vgrad(50, 224, '#fffaf0', '#eadcc0'), 2.5, '#a88a5a');
    for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(sx + dx, 58); ctx.quadraticCurveTo(sx + dx * 0.4, 150, sx + dx * 1.2, 220); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(180,150,100,.35)'; ctx.stroke(); }
    line(sx + (sx < 500 ? 17 : -17), 56, sx + (sx < 500 ? 15 : -15), 220, 3, '#e6ab20');
    lxRope(() => { ctx.beginPath(); ctx.moveTo(sx - 16, 150); ctx.quadraticCurveTo(sx, 158, sx + 16, 150); }, 3.5);
    lxTassel(sx + (sx < 500 ? 14 : -14), 152, 1);
  }
  // pelmet
  ctx.beginPath(); ctx.moveTo(336, 36); ctx.lineTo(664, 36); ctx.lineTo(664, 54);
  for (let i = 8; i > 0; i--) { const x0 = 336 + i * 41, x1 = x0 - 41; ctx.quadraticCurveTo((x0 + x1) / 2, 72, x1, 54); }
  ctx.closePath(); fs(lxGold(36, 68), 2.5, LX_INK);
  line(338, 41, 662, 41, 1.4, LX_HI);
  for (let i = 0; i < 8; i++) { const x = 336 + 20.5 + i * 41; lxBead(x, 62, 2.4); }
  // crest
  ctx.save(); ctx.translate(500, 38);
  for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(-Math.PI / 2 + (i - 3) * 0.36); ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.lineTo(0, -20); ctx.lineTo(3.5, 0); ctx.closePath(); fs(lxGold(-20, 0), 1.2, LX_INK); ctx.restore(); }
  ctx.restore(); lxGem(500, 38, 5.5, '#2fae7d');
}
// The window gets a bevelled gold frame and a marble sill.
function lxGoldFrame() {
  rr(386, 54, 228, 162, 21); fs(null, 12, LX_INK); rr(386, 54, 228, 162, 21); fs(null, 9, lxGold(54, 216));
  rr(386, 54, 228, 162, 21); fs(null, 1.2, LX_HI); rr(392, 60, 216, 150, 18); fs(null, 1.5, LX_INK);
  line(500, 64, 500, 206, 7, LX_INK); line(500, 64, 500, 206, 5, '#ecb22a'); line(396, 135, 604, 135, 7, LX_INK); line(396, 135, 604, 135, 5, '#ecb22a');
  lxMarble(378, 204, 244, 17, '#ffffff', '#e4dccd', 0.3); rr(378, 204, 244, 17, 6); fs(null, 2, '#9b7a3a'); line(380, 205, 620, 205, 2, '#e6ab20');
}
function lxGoldCounter() {
  lxMarble(VX0 - 2, 318, VX1 - VX0 + 4, 34, '#ffffff', '#e8e0d2', 0.3);
  for (const y of [318, 352]) { line(VX0, y, VX1, y, 6, LX_INK); line(VX0, y, VX1, y, 4, '#e6ab20'); line(VX0, y - 1, VX1, y - 1, 1.2, LX_HI); }
  line(VX0, 335, VX1, 335, 1.6, '#d4a02a');
  for (let x = Math.floor(VX0 / 160) * 160 + 80; x < VX1; x += 160) { ctx.save(); ctx.translate(x, 335); ctx.rotate(Math.PI / 4); rr(-4.5, -4.5, 9, 9, 1.5); fs(lxGold(-5, 5), 1.2, LX_INK); ctx.restore(); }
  // worktop: pale marble, quiet so the stations and food stand out
  lxMarble(VX0 - 2, 355, VX1 - VX0 + 4, VY1 - 353, '#f8f4ec', '#e6ddcd', 0.13);
  line(VX0, 400, VX1, 400, 1.5, 'rgba(201,150,40,.35)');
}
function lxGoldFlags() {
  for (const side of [0, 1]) {
    const x0 = side ? 650 : VX0 - 10, x1 = side ? VX1 + 10 : 350, n = Math.max(2, Math.round((x1 - x0) / 120)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t); pts.push([x, 58 + 12 * 2 * t * (1 - t)]); }
    for (let i = 0; i < n; i++) lxSwag(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 22);
    pts.forEach(([x, y], i) => { if (x > VX0 && x < VX1) { lxTassel(x, y + 4, 0.9); lxRosette(x, y); } });
  }
}

/* ---------- Northern Lights ---------- */
function lxNightWall() {
  fillView(vgrad(VY0, 260, '#13234a', '#24486a'));
  for (let i = 0; i < 60; i++) { const x = VX0 + ((i * 137) % Math.max(1, VX1 - VX0)), y = VY0 + ((i * 71) % Math.max(1, 240 - VY0)); circ(x, y, i % 5 ? 1 : 1.8, `rgba(235,245,255,${i % 3 ? 0.35 : 0.6})`, 0); }
}
function lxNightWainscot() {
  rr(VX0 - 10, 255, VX1 - VX0 + 20, 80, 0); fs(vgrad(255, 335, '#1e4b58', '#163a46'), 0);
  for (let x = Math.floor(VX0 / 80) * 80; x < VX1; x += 80) { rr(x + 10, 268, 60, 58, 8); fs(null, 2, 'rgba(150,230,210,.35)'); }
  line(VX0, 255, VX1, 255, 4, '#9be3c9'); line(VX0, 254, VX1, 254, 1.2, '#ffffff');
}
function lxFrostCounter() {
  ctx.fillStyle = vgrad(318, 352, '#3a6f86', '#22506a'); ctx.fillRect(VX0 - 2, 318, VX1 - VX0 + 4, 34);
  line(VX0, 318, VX1, 318, 4, '#9be3c9'); line(VX0, 352, VX1, 352, 3, '#183a4a');
  ctx.fillStyle = vgrad(355, VY1, '#eef6f8', '#d6e6ec'); ctx.fillRect(VX0 - 2, 354, VX1 - VX0 + 4, VY1 - 352);
  for (let i = 0; i < 26; i++) { const x = VX0 + ((i * 97) % Math.max(1, VX1 - VX0)), y = 370 + ((i * 61) % Math.max(10, VY1 - 380)); starPath(x, y, 3, 6, 0.3); fs('rgba(160,200,220,.25)', 0); }
}
// The aurora: soft ribbons of green and violet. t is time (0 when Reduce motion is on, so it stays still).
function lxAurora(x0, x1, y, h, t, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [['rgba(90,255,190,', 0, 1], ['rgba(140,110,255,', 1.7, 0.7], ['rgba(110,230,255,', 3.1, 0.55]].forEach(([col, ph, k]) => {
    ctx.beginPath(); const N = 24;
    for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(x0, x1, u), yy = y + Math.sin(u * 5 + t * 0.35 + ph) * h * 0.35 + Math.sin(u * 11 - t * 0.2 + ph) * h * 0.12; i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
    const g = ctx.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, col + '0)'); g.addColorStop(0.5, col + (a * k).toFixed(3) + ')'); g.addColorStop(1, col + '0)');
    ctx.lineWidth = h * 0.9; ctx.lineCap = 'round'; ctx.strokeStyle = g; ctx.stroke();
  });
  ctx.restore();
}
const lxNightView = () => {
  ctx.fillStyle = vgrad(-75, 75, '#0e1a3e', '#2b4a78'); ctx.fillRect(-108, -75, 216, 150);
  for (let i = 0; i < 16; i++) { starPath(-100 + (i * 47) % 200, -70 + (i * 31) % 70, i % 3 ? 1.4 : 2.4, 4, 0.4); fs('#f2fbff', 0); }
  lxAurora(-120, 120, -30, 46, 0, 0.5);
  ctx.fillStyle = '#eaf4fb'; ctx.beginPath(); ctx.ellipse(-40, 78, 100, 32, 0, 0, TAU); ctx.ellipse(70, 82, 90, 30, 0, 0, TAU); ctx.fill();
  for (const [x, s] of [[-80, 1], [-56, 0.7], [58, 0.9], [84, 1.15]]) { ctx.fillStyle = '#123a3a'; ctx.beginPath(); ctx.moveTo(x, 50 - 52 * s); ctx.lineTo(x + 16 * s, 56); ctx.lineTo(x - 16 * s, 56); ctx.fill(); }
};
const lxOrbLamp = () => {
  line(0, -13, 0, 4, 3, '#2b4a5a');
  rr(-6, 2, 12, 6, 3); fs('#bfe9e0', 1.5, '#2b4a5a');
  circ(0, 26, 30, 'rgba(150,255,220,.16)', 0);
  circ(0, 24, 18, glow(-4, 18, 18, '#c9fff0'), 2, '#3b7a8a');
  ell(-6, 17, 6, 4, 'rgba(255,255,255,.7)', 0);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 24, 17, 0, TAU); ctx.clip(); lxAurora(-20, 20, 26, 12, 0, 0.35); ctx.restore();
};

/* ---------- Candy Castle ---------- */
function lxCandyWall() {
  fillView(vgrad(VY0, 260, '#ffe9f2', '#ffd3e6'));
  for (let x = Math.floor(VX0 / 48) * 48; x < VX1; x += 48) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x, VY0, 18, 260 - VY0); ctx.fillStyle = 'rgba(214,140,200,.12)'; ctx.fillRect(x + 18, VY0, 3, 260 - VY0); }
  // a glossy frosting drip along the top
  const y = VY0 + 20, drip = () => { ctx.beginPath(); ctx.moveTo(VX0 - 4, VY0 - 2); ctx.lineTo(VX1 + 4, VY0 - 2); ctx.lineTo(VX1 + 4, y);
    for (let x = VX1 + 4, i = 0; x > VX0 - 40; x -= 34, i++) { const d = 6 + ((i * 7) % 4) * 7; ctx.quadraticCurveTo(x - 4, y, x - 6, y + d); ctx.arc(x - 13, y + d, 7, 0, Math.PI); ctx.quadraticCurveTo(x - 22, y, x - 34, y); }
    ctx.closePath(); };
  ctx.save(); ctx.translate(0, 3); drip(); fs('rgba(200,90,150,.25)', 0); ctx.restore();
  drip(); fs(vgrad(VY0, y + 30, '#ffffff', '#ffe6f2'), 3, '#e07fb0');
  for (let x = VX0 + 20; x < VX1; x += 34) ell(x, VY0 + 10, 8, 2.5, 'rgba(255,255,255,.9)', 0);
  for (let i = 0; i < 40; i++) { const x = VX0 + ((i * 89) % Math.max(1, VX1 - VX0)), yy = VY0 + 3 + (i * 5) % 8; ctx.save(); ctx.translate(x, yy); ctx.rotate(i); line(-2.5, 0, 2.5, 0, 2, ['#ff7aa8', '#8fd3ff', '#ffd56b', '#9be38a', '#c49aff'][i % 5]); ctx.restore(); }
}
function lxCandyWainscot() {
  rr(VX0 - 10, 255, VX1 - VX0 + 20, 80, 0); fs(vgrad(255, 335, '#d8c4f6', '#b9a0ea'), 0);
  for (let x = Math.floor(VX0 / 80) * 80; x < VX1; x += 80) { rr(x + 10, 268, 60, 58, 14); fs('rgba(255,255,255,.18)', 2, 'rgba(255,255,255,.6)'); }
  for (let x = Math.floor(VX0 / 16) * 16; x < VX1 + 16; x += 16) circ(x, 257, 6, '#fffafc', 1.5, '#c49ad8');
}
const lxCandyBooth = () => {
  // castle wall in glossy strawberry candy, crenellated, with two lavender turrets
  ctx.beginPath(); ctx.moveTo(-84, 62); ctx.lineTo(-84, 6);
  for (let x = -84; x < 84; x += 24) { ctx.lineTo(x, -4); ctx.lineTo(x + 12, -4); ctx.lineTo(x + 12, 6); ctx.lineTo(x + 24, 6); }
  ctx.lineTo(84, 62); ctx.closePath(); fs(vgrad(-4, 62, '#ff8fbf', '#e0558f'), 2.5, '#9a2f62');
  ell(-30, 16, 46, 5, 'rgba(255,255,255,.35)', 0);
  for (const [x, col] of [[-48, '#8fd3ff'], [-16, '#ffd56b'], [16, '#9be38a'], [48, '#c49aff']]) { circ(x, 36, 7, glow(x - 2, 33, 8, col), 1.6, shade(col, -0.45)); circ(x - 2.5, 33, 2, '#ffffff', 0); }
  for (let x = -80; x <= 80; x += 10) circ(x, 58, 4, '#fffafc', 1, '#d99ac4');
  for (const j of [-1, 1]) {
    rr(j * 92 - 13, -8, 26, 72, 8); fs(vgrad(-8, 64, '#e2d2ff', '#a98ae6'), 2.5, '#5a3a9a');
    ell(j * 92 - 5, 10, 3, 18, 'rgba(255,255,255,.5)', 0);
    ctx.beginPath(); ctx.moveTo(j * 92 - 17, -6); ctx.quadraticCurveTo(j * 92, -16, j * 92, -42); ctx.quadraticCurveTo(j * 92, -16, j * 92 + 17, -6); ctx.closePath(); fs(vgrad(-42, -6, '#ffb5d6', '#ff6aa8'), 2.2, '#9a2f62');
    ell(j * 92, -6, 17, 4, '#fffafc', 1.5, '#d99ac4');
    circ(j * 92, -44, 3.5, '#ffd56b', 1.2, '#a0701a');
  }
};
const lxGumdrop = () => {
  line(0, -13, 0, 2, 3, '#9a2f62');
  circ(0, 22, 26, 'rgba(255,170,210,.18)', 0);
  ctx.beginPath(); ctx.moveTo(-28, 30); ctx.bezierCurveTo(-28, 4, -12, 2, 0, 2); ctx.bezierCurveTo(12, 2, 28, 4, 28, 30); ctx.closePath();
  fs(vgrad(2, 30, 'rgba(255,150,200,.95)', 'rgba(230,70,140,.95)'), 2.5, '#9a2f62');
  for (let i = 0; i < 10; i++) circ(-20 + (i * 37) % 40, 10 + (i * 13) % 16, 1.2, 'rgba(255,255,255,.7)', 0);
  ell(-11, 11, 7, 4, 'rgba(255,255,255,.75)', 0);
  for (let x = -26; x <= 26; x += 8.6) circ(x, 31, 4, '#fffafc', 1.2, '#d99ac4');
  ell(0, 34, 8, 4, '#fff6c8', 1.2, '#e0a050');
};
function lxCandyCounter() {
  ctx.fillStyle = vgrad(318, 352, '#ff9ccb', '#e8609c'); ctx.fillRect(VX0 - 2, 318, VX1 - VX0 + 4, 34);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(VX0 - 2, 322, VX1 - VX0 + 4, 5);
  for (let x = Math.floor(VX0 / 14) * 14; x < VX1 + 14; x += 14) { ctx.beginPath(); ctx.arc(x, 318, 7, 0, Math.PI); fs('#fffafc', 1.3, '#d99ac4'); }
  ctx.fillStyle = vgrad(355, VY1, '#fff4ef', '#f6ded8'); ctx.fillRect(VX0 - 2, 354, VX1 - VX0 + 4, VY1 - 352);
  for (let y = 410; y < VY1; y += 64) { ctx.beginPath(); for (let x = VX0; x <= VX1; x += 20) ctx.lineTo(x, y + Math.sin(x / 20) * 3); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(230,140,180,.18)'; ctx.stroke(); }
}
const lxCandyView = () => {
  ctx.fillStyle = vgrad(-75, 75, '#bfe6ff', '#ffe0f0'); ctx.fillRect(-108, -75, 216, 150);
  for (const [x, y, r] of [[-70, -40, 16], [-50, -46, 20], [70, -50, 14], [86, -44, 18]]) circ(x, y, r, '#fff5fb', 0);
  for (const [x, w, h, col] of [[-40, 22, 54, '#c49aff'], [0, 34, 76, '#ff8fbf'], [40, 22, 54, '#8fd3ff']]) {
    rr(x - w / 2, 70 - h, w, h, 4); fs(col, 1.6, shade(col, -0.45));
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 4, 70 - h); ctx.lineTo(x, 70 - h - w * 1.1); ctx.lineTo(x + w / 2 + 4, 70 - h); ctx.closePath(); fs('#ff6aa8', 1.6, '#9a2f62');
    rr(x - 4, 50, 8, 20, 4); fs('#7a4a8a', 0);
  }
  for (const [x, col] of [[-90, '#9be38a'], [-66, '#ffd56b'], [72, '#ff8fbf'], [96, '#8fd3ff']]) { ctx.beginPath(); ctx.arc(x, 76, 16, Math.PI, TAU); fs(col, 1.4, shade(col, -0.4)); }
};

/* ---------- Northern Lights pieces ---------- */
const NL_INK = '#16324a', NL_SILVER = (y0, y1) => vgrad(y0, y1, '#ffffff', '#9fb8cc');
const nlRope = path => { path(); ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = NL_INK; ctx.stroke(); path(); ctx.lineWidth = 3; ctx.strokeStyle = '#cfe6f2'; ctx.stroke(); };
const nlIcicles = (x0, x1, y) => { for (let x = x0 + 6, i = 0; x < x1 - 4; x += 11, i++) { const h = 7 + (i * 5) % 9; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x, y + h); ctx.lineTo(x + 3, y); ctx.closePath(); fs('rgba(230,248,255,.95)', 1, '#7fa8c4'); } };
const nlStar = (x, y, r) => { circ(x, y, r * 1.8, 'rgba(160,255,220,.25)', 0); starPath(x, y, r, 5, 0.45); fs(glow(x, y, r, '#e9fff6'), 1.4, '#3b7a8a'); };
function nlFlags() {
  for (const side of [0, 1]) {
    const x0 = side ? 650 : VX0 - 10, x1 = side ? VX1 + 10 : 350, n = Math.max(2, Math.round((x1 - x0) / 120)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(x0, x1, t), 58 + 24 * t * (1 - t)]); }
    for (let i = 0; i < n; i++) { const [a, b] = [pts[i], pts[i + 1]]; nlRope(() => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 18, b[0], b[1]); }); }
    pts.forEach(([x, y]) => { if (x > VX0 && x < VX1) { line(x, y, x, y + 12, 1.2, '#9fb8cc'); nlStar(x, y + 19, 7); } });
  }
}
const nlLight = () => { line(0, 0, 0, 5, 1.2, '#9fb8cc'); circ(0, 13, 11, 'rgba(150,255,220,.25)', 0); circ(0, 13, 6, glow(-1, 11, 7, '#d6fff0'), 1.2, '#3b7a8a'); circ(-2, 11, 1.6, '#ffffff', 0); };
const nlPine = () => {
  for (const [y, w] of [[-58, 10], [-46, 15], [-32, 19]]) { ctx.beginPath(); ctx.moveTo(0, y - 12); ctx.lineTo(w, y + 6); ctx.lineTo(-w, y + 6); ctx.closePath(); fs(vgrad(y - 12, y + 6, '#3f8f7a', '#1f5a52'), 1.6, NL_INK); ell(0, y - 6, w * 0.4, 2.2, '#f4fbff', 0); }
  starPath(0, -72, 4, 5, 0.45); fs('#fff3b0', 1, '#a0801a');
  ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(14, -24); ctx.lineTo(10, 0); ctx.lineTo(-10, 0); ctx.closePath(); fs(vgrad(-24, 0, '#2c4f7a', '#1a3358'), 2, NL_INK);
  line(-12, -20, 12, -20, 2, '#9be3c9'); ell(-5, -14, 2.5, 5, 'rgba(255,255,255,.35)', 0);
};
function nlDrapes() {
  for (const sx of [368, 632]) {
    ctx.beginPath(); ctx.moveTo(sx - 20, 50); ctx.lineTo(sx + 20, 50); ctx.quadraticCurveTo(sx + 6, 150, sx + 18, 224); ctx.lineTo(sx - 18, 224); ctx.quadraticCurveTo(sx - 6, 150, sx - 20, 50); ctx.closePath();
    fs(vgrad(50, 224, '#2f7380', '#1b4656'), 2.5, NL_INK);
    for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(sx + dx, 58); ctx.quadraticCurveTo(sx + dx * 0.4, 150, sx + dx * 1.2, 220); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(160,240,220,.22)'; ctx.stroke(); }
    nlRope(() => { ctx.beginPath(); ctx.moveTo(sx - 16, 150); ctx.quadraticCurveTo(sx, 158, sx + 16, 150); }); nlStar(sx, 156, 6);
  }
  rr(336, 40, 328, 14, 7); fs(NL_SILVER(40, 54), 2, NL_INK); nlIcicles(340, 660, 53);
  for (let x = 340; x < 660; x += 18) ell(x + 9, 41, 10, 4, '#f6fcff', 0);
}
const nlBooth = () => {
  rr(-99, 0, 198, 63, 14); fs(vgrad(0, 63, '#2c4f7a', '#18304f'), 3, NL_INK);
  for (let x = -66; x <= 66; x += 66) { rr(x - 28, 8, 56, 47, 10); fs('rgba(255,255,255,.05)', 1.6, 'rgba(155,227,201,.55)'); }
  ctx.save(); rr(-99, 0, 198, 63, 14); ctx.clip(); lxAurora(-110, 110, 22, 14, 0, 0.22); ctx.restore();
  rr(-101, -4, 202, 8, 4); fs(NL_SILVER(-4, 4), 1.5, NL_INK);
};
const nlTrim = variant => { rr(-40, -6, 80, 12, 1); fs(NL_SILVER(-6, 6), 0); line(-40, -6, 40, -6, 1.5, NL_INK); line(-40, 6, 40, 6, 1.5, NL_INK); line(-40, 0, 40, 0, 1.4, '#9be3c9'); if (variant === 0) nlStar(0, 0, 5); };
const nlClock = () => {
  circ(0, 0, 32, 'rgba(160,255,220,.18)', 0);
  circ(0, 0, 27, NL_SILVER(-27, 27), 2.5, NL_INK); circ(0, 0, 21, vgrad(-21, 21, '#1d3560', '#2c4f7a'), 1.5, NL_INK);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); circ(0, -17, i % 3 ? 1 : 1.8, '#e9fff6', 0); ctx.restore(); }
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.clip(); lxAurora(-22, 22, 6, 10, 0, 0.45); ctx.restore();
  line(0, 0, -7, -9, 2.6, '#f4fbff'); line(0, 0, 11, -4, 2, '#f4fbff'); circ(0, 0, 2.5, '#9be3c9', 1, NL_INK);
  ctx.beginPath(); ctx.arc(14, -24, 8, 0, TAU); ctx.arc(18, -27, 7, 0, TAU, true); ctx.fillStyle = '#fff3b0'; ctx.fill('evenodd');
};
/* ---------- Candy Castle pieces ---------- */
const CC_INK = '#9a2f62', CC_COLS = ['#ff8fbf', '#8fd3ff', '#ffd56b', '#9be38a', '#c49aff'];
const ccRope = path => { path(); ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = CC_INK; ctx.stroke(); path(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); path(); ctx.setLineDash([5, 5]); ctx.lineWidth = 6; ctx.strokeStyle = '#ff5a95'; ctx.stroke(); ctx.setLineDash([]); };
const ccCandy = (x, y, col, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (const j of [-1, 1]) { ctx.beginPath(); ctx.moveTo(j * 6, 0); ctx.lineTo(j * 13, -6); ctx.lineTo(j * 13, 6); ctx.closePath(); fs(col, 1.4, shade(col, -0.45)); } circ(0, 0, 7, glow(-2, -2, 8, col), 1.6, shade(col, -0.45)); ell(-2.5, -2.5, 2.5, 1.5, '#ffffff', 0); ctx.restore(); };
function ccFlags() {
  for (const side of [0, 1]) {
    const x0 = side ? 650 : VX0 - 10, x1 = side ? VX1 + 10 : 350, n = Math.max(2, Math.round((x1 - x0) / 120)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(x0, x1, t), 58 + 24 * t * (1 - t)]); }
    for (let i = 0; i < n; i++) { const [a, b] = [pts[i], pts[i + 1]]; ccRope(() => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 18, b[0], b[1]); }); }
    pts.forEach(([x, y], i) => { if (x > VX0 && x < VX1) ccCandy(x, y + 2, CC_COLS[i % 5]); });
  }
}
const ccLight = variant => { const col = CC_COLS[[0, 2, 1][variant] ?? 0]; line(0, 0, 0, 5, 1.2, CC_INK); circ(0, 14, 11, shade(col, 0.4) + '55', 0); ctx.beginPath(); ctx.moveTo(-6, 18); ctx.quadraticCurveTo(-6, 6, 0, 6); ctx.quadraticCurveTo(6, 6, 6, 18); ctx.closePath(); fs(glow(-1, 10, 8, col), 1.3, shade(col, -0.45)); circ(-2, 10, 1.4, '#ffffff', 0); };
const ccLolly = () => {
  line(0, -30, 0, -20, 3, '#fffafc'); line(0, -30, 0, -20, 1.5, '#e0a0c0');
  circ(0, -44, 15, '#fffafc', 2, CC_INK);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -44, 14, 0, TAU); ctx.clip();
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0, -44, 3 + i * 2.2, i, i + 3.2); ctx.lineWidth = 2.4; ctx.strokeStyle = CC_COLS[i % 5]; ctx.stroke(); } ctx.restore();
  ell(-5, -50, 4, 2.5, 'rgba(255,255,255,.85)', 0);
  ccCandy(0, -30, '#ff8fbf', 0.6);
  ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(14, -22); ctx.lineTo(10, 0); ctx.lineTo(-10, 0); ctx.closePath(); fs(vgrad(-22, 0, '#e2d2ff', '#a98ae6'), 2, '#5a3a9a');
  for (let x = -13; x <= 13; x += 6.5) circ(x, -22, 3.3, '#fffafc', 1, '#d99ac4');
};
function ccDrapes() {
  for (const sx of [368, 632]) {
    ctx.beginPath(); ctx.moveTo(sx - 20, 50); ctx.lineTo(sx + 20, 50); ctx.quadraticCurveTo(sx + 6, 150, sx + 18, 224); ctx.lineTo(sx - 18, 224); ctx.quadraticCurveTo(sx - 6, 150, sx - 20, 50); ctx.closePath();
    fs(vgrad(50, 224, '#ffc2dc', '#ff8fbf'), 2.5, CC_INK);
    for (const dx of [-8, 8]) line(sx + dx, 60, sx + dx * 1.1, 216, 4, 'rgba(255,255,255,.45)');
    for (let y = 60; y < 222; y += 12) circ(sx + (sx < 500 ? 16 : -16), y, 3.6, '#fffafc', 1, '#d99ac4');
    ccCandy(sx, 152, '#ffd56b', 0.9);
  }
  ctx.beginPath(); ctx.moveTo(336, 36); ctx.lineTo(664, 36); ctx.lineTo(664, 52);
  for (let i = 8; i > 0; i--) { const x0 = 336 + i * 41; ctx.arc(x0 - 20.5, 52, 20.5, 0, Math.PI); }
  ctx.closePath(); fs(vgrad(36, 72, '#fffafc', '#ffe0ee'), 2.5, '#e07fb0');
  for (let i = 0; i < 8; i++) { const x = 356.5 + i * 41; circ(x, 50, 4.5, glow(x - 1, 48, 5, '#ff3a5a'), 1.2, '#8a1a2a'); line(x, 46, x + 4, 38, 1.5, '#3f8a4a'); }
}
const ccTrim = variant => { rr(-40, -6, 80, 12, 6); fs('#fffafc', 1.5, CC_INK); ctx.save(); rr(-40, -6, 80, 12, 6); ctx.clip(); for (let x = -46; x < 46; x += 12) { ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x + 6, 8); ctx.lineTo(x + 14, -8); ctx.lineTo(x + 8, -8); ctx.closePath(); fs('#ff5a95', 0); } ctx.restore(); ell(-20, -2.5, 14, 1.5, 'rgba(255,255,255,.7)', 0); if (variant === 0) ccCandy(0, 0, '#c49aff', 0.75); };
const ccClock = () => {
  circ(0, 0, 30, glow(-6, -8, 30, '#f5b97a'), 2.5, '#8a4a1a');
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = 27 + (i % 2 ? 2 : -1); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); fs(vgrad(-28, 28, '#ffb5d6', '#ff6aa8'), 1.6, CC_INK);
  for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 22 + (i % 3); ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a * 2); line(-2.5, 0, 2.5, 0, 2, CC_COLS[i % 5]); ctx.restore(); }
  circ(0, 0, 17, vgrad(-17, 17, '#fffdf6', '#fde9f2'), 1.8, '#8a4a1a');
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); line(0, -14, 0, -11, 2.2, CC_INK); ctx.restore(); }
  line(0, 0, -6, -7, 2.6, INK); line(0, 0, 9, -3, 2, INK); circ(0, 0, 2.5, '#ff5a95', 1, CC_INK);
  ell(-12, -16, 6, 3, 'rgba(255,255,255,.6)', 0);
};

/* ---------- the registry ---------- */
// art: replacements for pieceArt by slot. wall / wainscot / drapes / frame / counter / flags: the kitchen's layers.
const LUXE = {
  trophy: {
    art: {
      0: () => { lxSwag(-24, -2, 24, -2, 18); for (const x of [-24, 24]) { lxTassel(x, 2, 0.8); lxRosette(x, -2); } },
      1: lxUrn, 2: lxLight, 4: lxChandelier, 6: lxBooth, 7: lxTrim, 10: lxClock,
      3: () => { ctx.save(); ctx.scale(0.42, 0.42); ctx.translate(-500, -130); lxGoldDrapes(); ctx.restore(); },
      5: () => { ctx.save(); rr(-32, -29, 64, 58, 8); ctx.clip(); ctx.fillStyle = vgrad(-29, 29, '#3a8068', '#245a4b'); ctx.fillRect(-32, -29, 64, 58); lxDamask(-14, 2, 0.9, 'rgba(16,58,46,.45)'); lxDamask(16, -4, 0.9, 'rgba(16,58,46,.45)');
        ctx.fillStyle = lxGold(-29, -19); ctx.fillRect(-32, -29, 64, 9); ctx.restore(); rr(-32, -29, 64, 58, 8); fs(null, 2.5, LX_INK); },
      8: () => { ctx.save(); rr(-36, -23, 72, 46, 5); ctx.clip(); lxMarble(-36, -23, 72, 46); ctx.restore(); for (const y of [-21, 21]) { line(-34, y, 34, y, 5, LX_INK); line(-34, y, 34, y, 3, '#e6ab20'); } lxGem(0, 0, 5); rr(-36, -23, 72, 46, 5); fs(null, 2, LX_INK); },
      9: () => { ctx.save(); rr(-108, -75, 216, 150, 14); ctx.clip(); lxView(); ctx.restore(); }
    },
    wall: lxGoldWall, wainscot: lxGoldWainscot, drapes: lxGoldDrapes, frame: lxGoldFrame, counter: lxGoldCounter, flags: lxGoldFlags,
    // rare, bright glints: crystal drops, the clock, the crest and the counter rail
    glints: { 4: [[250, 62, 7], [750, 62, 7]], 10: [[285, 128, 7]], 3: [[500, 24, 7]], 8: [[180, 318, 6], [820, 318, 6]], 9: [[592, 76, 6]] }
  },
  aurora: {
    art: { 0: () => { nlRope(() => { ctx.beginPath(); ctx.moveTo(-24, -2); ctx.quadraticCurveTo(0, 18, 24, -2); }); for (const x of [-24, 24]) nlStar(x, 14, 6); nlStar(0, 24, 5); },
      1: nlPine, 2: nlLight, 6: nlBooth, 7: nlTrim, 10: nlClock,
      3: () => { ctx.save(); ctx.scale(0.42, 0.42); ctx.translate(-500, -130); nlDrapes(); ctx.restore(); },
      4: lxOrbLamp, 9: () => { ctx.save(); rr(-108, -75, 216, 150, 14); ctx.clip(); lxNightView(); ctx.restore(); },
      5: () => { ctx.save(); rr(-32, -29, 64, 58, 8); ctx.clip(); ctx.fillStyle = vgrad(-29, 29, '#13234a', '#24486a'); ctx.fillRect(-32, -29, 64, 58); lxAurora(-40, 40, -8, 26, 0, 0.6); ctx.restore(); rr(-32, -29, 64, 58, 8); fs(null, 2.5, '#13234a'); },
      8: () => { ctx.save(); rr(-36, -23, 72, 46, 5); ctx.clip(); ctx.fillStyle = vgrad(-23, 23, '#3a6f86', '#22506a'); ctx.fillRect(-36, -23, 72, 46); line(-36, -12, 36, -12, 3, '#9be3c9'); ctx.restore(); rr(-36, -23, 72, 46, 5); fs(null, 2, '#183a4a'); } },
    wall: lxNightWall, wainscot: lxNightWainscot, counter: lxFrostCounter, drapes: nlDrapes, flags: nlFlags,
    glints: { 4: [[250, 44, 6], [750, 44, 6]], 10: [[290, 132, 6]], 7: [[420, 359, 5]] },
    // the slow aurora across the wall (wallpaper) and in the window (view)
    sky: (slots, t) => {
      if (slots.has(5)) lxAurora(VX0 - 40, VX1 + 40, VY0 + 58, 54, t, 0.42);
      if (slots.has(9)) { ctx.save(); rr(392, 60, 216, 150, 18); ctx.clip(); lxAurora(380, 620, 96, 40, t * 1.3, 0.38); ctx.restore(); }
    }
  },
  castle: {
    art: { 0: () => { ccRope(() => { ctx.beginPath(); ctx.moveTo(-24, -2); ctx.quadraticCurveTo(0, 18, 24, -2); }); ccCandy(-22, 0, '#8fd3ff', 0.8); ccCandy(22, 0, '#ffd56b', 0.8); },
      1: ccLolly, 2: ccLight, 7: ccTrim, 10: ccClock,
      3: () => { ctx.save(); ctx.scale(0.42, 0.42); ctx.translate(-500, -130); ccDrapes(); ctx.restore(); },
      4: lxGumdrop, 6: lxCandyBooth, 9: () => { ctx.save(); rr(-108, -75, 216, 150, 14); ctx.clip(); lxCandyView(); ctx.restore(); },
      5: () => { ctx.save(); rr(-32, -29, 64, 58, 8); ctx.clip(); ctx.fillStyle = '#ffd3e6'; ctx.fillRect(-32, -29, 64, 58); for (let x = -32; x < 32; x += 16) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x, -29, 7, 58); }
        ctx.beginPath(); ctx.moveTo(-32, -29); ctx.lineTo(32, -29); ctx.lineTo(32, -20); for (let x = 32; x > -32; x -= 13) ctx.quadraticCurveTo(x - 6, -6, x - 13, -20); ctx.closePath(); fs('#fffafc', 1.5, '#d99ac4'); ctx.restore(); rr(-32, -29, 64, 58, 8); fs(null, 2.5, '#9a2f62'); },
      8: () => { ctx.save(); rr(-36, -23, 72, 46, 5); ctx.clip(); ctx.fillStyle = vgrad(-23, 23, '#ff9ccb', '#e8609c'); ctx.fillRect(-36, -23, 72, 46); for (let x = -36; x < 40; x += 12) { ctx.beginPath(); ctx.arc(x, -23, 6, 0, Math.PI); fs('#fffafc', 1.2, '#d99ac4'); } ctx.restore(); rr(-36, -23, 72, 46, 5); fs(null, 2, '#9a2f62'); } },
    wall: lxCandyWall, wainscot: lxCandyWainscot, counter: lxCandyCounter, drapes: ccDrapes, flags: ccFlags,
    glints: { 6: [[208, 228, 6], [592, 228, 6]], 4: [[238, 30, 5], [738, 30, 5]] }
  }
};
const luxeOf = c => (c && LUXE[c.icon]) || null;
// pieceArt calls this first: true when the set draws this piece itself.
function luxeArt(c, slot, x, y, k, variant) {
  const f = luxeOf(c)?.art?.[slot];
  if (!f) return false;
  const prev = GOLD_SHEEN; GOLD_SHEEN = null;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  try { f(variant); } finally { ctx.restore(); GOLD_SHEEN = prev; }
  return true;
}
// A layer of the kitchen ('wall', 'wainscot', 'drapes', 'frame', 'counter', 'flags'): true when a top set drew it.
function luxeLayer(name, c) { const f = luxeOf(c)?.[name]; if (!f) return false; const prev = GOLD_SHEEN; GOLD_SHEEN = null; try { f(c); } finally { GOLD_SHEEN = prev; } return true; }
// Which slots each top set has up in this café.
function luxeUp() {
  const out = new Map();
  for (let s = 0; s < 11; s++) { const c = pieceAt(s), L = luxeOf(c); if (L) { if (!out.has(L)) out.set(L, new Set()); out.get(L).add(s); } }
  return out;
}
// Live layers, drawn every frame over the cached background and under everything you tap or read:
// 'sky' right after the wall (the aurora), 'wall' after the lamps and booths, 'front' after the counter (rare glints).
function luxeLive(layer) {
  const up = luxeUp(); if (!up.size) return;
  const still = S().reduceMotion, t = still ? 0 : T;
  for (const [L, slots] of up) {
    if (layer === 'sky' && L.sky) L.sky(slots, t);
    if (layer !== 'sky' && L.glints && !still) {
      const spots = [];
      for (const s of slots) for (const p of L.glints[s] || []) if ((p[1] >= 300) === (layer === 'front')) spots.push(p);
      lxGlints(spots);
    }
  }
}
// A glint now and then: one spot in the room at a time, about every two and a half seconds, bright, with a soft halo.
function lxGlints(spots) {
  if (!spots.length) return;
  const k = Math.floor(T / 2.5), ph = (T % 2.5) / 0.45;
  if (ph >= 1) return;
  const [x, y, r] = spots[(k * 7) % spots.length], s = Math.sin(ph * Math.PI);
  if (s <= 0.02) return;
  ctx.save(); ctx.globalAlpha *= s; ctx.translate(x, y);
  circ(0, 0, r * 2.4, 'rgba(255,244,200,.35)', 0);
  starPath(0, 0, r * 1.9 * s + r * 0.4, 4, 0.18); fs('#ffffff', 0);
  ctx.rotate(Math.PI / 4); starPath(0, 0, r * 0.9 * s, 4, 0.25); fs('#fffbe6', 0);
  ctx.restore();
}

/* ---------- earning it: a card when a Premium or Legendary set is finished ---------- */
{ const dc = decorCommit;
  decorCommit = function (action) {
    const c = collections[decorStore.set], had = c ? setCount(c) : 0, ok = dc(action);
    if (ok && (action === 'buy' && had === 9 || action === 'buyall') && c.rank && setCount(c) === 10 && screenName === 'boutique') {
      const shop = decorStore.id;
      navBought = { party: c, shop, t: T, equipped: () => fittedPieces(shop).every((n, i) => i > 9 || n === c.id) };
      if (!S().reduceMotion) { burst(500, 200, 60, { shape: 'star', colors: c.gold ? ['#ffd23d', '#fff3b0', '#ffffff', '#e8a90f'] : CONFETTI, speed: 520, g: 380, size: 13, life: 1.8 }); }
    }
    return ok;
  };
}
{ const nt = navBoughtTargets;
  navBoughtTargets = function () {
    const b = navBought;
    if (!b?.party) return nt();
    const c = b.party, shop = b.shop;
    return [
      ...(b.equipped() ? [] : [{ id: 'bPutUp', x: 352, y: 522, w: 270, h: 80, label: 'Put it all up', col: c.gold ? '#d9a414' : '#9b6ad0', fn: () => { Object.assign(decorStore, { id: shop, set: c.id - 1, full: true }); decorCommit('set'); sfx.fanfare(); } }]),
      { id: 'bView', x: b.equipped() ? 352 : 644, y: 522, w: 270, h: 80, label: 'View in My Café', col: '#ff8fb3', fn: () => { myCafe.shop = shop; myCafe.tab = 'decor'; myCafe.page = 0; navBought = null; go('mycafe'); } },
      ...(b.equipped() ? [{ id: 'bKeep', x: 644, y: 522, w: 236, h: 80, label: 'Hooray!', col: '#4fcf7a', fn: () => { navBought = null; sfx.pop(0.9); } }] : [])];
  };
}
{ const db = drawBought;
  drawBought = function () {
    const b = navBought;
    if (!b.party) return db();
    const c = b.party, k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, (T - b.t) * 2.5));
    dim(); ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
    rr(150, 52, 700, 530, 34); fs(c.gold ? lxGold(52, 582) : c.prestige ? prestMetal(c, 52, 582) : vgrad(52, 582, '#efe2ff', '#c9a8f2'), 5, c.gold ? LX_INK : c.prestige ? c.edge : '#553080');
    rr(164, 66, 672, 502, 26); fs('#fffaf0', 2, c.gold ? '#e0a418' : '#9b6ad0');
    if (c.gold || c.prestige) goldSweep(150, 52, 700, 530, 34);
    rankTag(c, 500, 66, 1.2);
    fittedLabel(c.gold ? 'Solid Gold café!' : c.name + ' café!', 500, 116, 600, 44, c.gold ? '#8a5200' : c.prestige ? shade(c.edge, -0.2) : '#6a3fa0', 700);
    fittedLabel('You collected every piece. It\'s the best in town!', 500, 156, 600, 22, '#8a5a4a', 600);
    const room = shopRoom(b.shop); room.splice(5, 11, ...pieces.map(() => c.id));
    roomPreview(b.shop, room, 216, 180, 568);
    lxGlints([[230, 190, 9], [770, 190, 9], [500, 420, 8]]); lxGlints([[620, 230, 8], [330, 400, 8]]);
    fittedLabel(b.equipped() ? 'It\'s up in ' + SHOP_NAME(b.shop) + ' now' : 'Every piece is yours, in every shop', 500, 446 + 12, 600, 22, '#207355', 700);
    navBoughtTargets().forEach(navBtn);
    ctx.restore();
  };
}
{ const bd = boughtDown;
  boughtDown = function (s) {
    if (!navBought.party) return bd(s);
    if (T - navBought.t < 0.5) return true;
    if (!navTap(navBoughtTargets(), s) && !inBox(s, 500, 317, 700, 530)) { navBought = null; sfx.pop(0.9); }
    return true;
  };
}
// My Café's café card says when a café is decked out in a top set (at least 8 of its 10 spots).
function luxeCafe(id) {
  const f = fittedPieces(id), best = collections.filter(c => c.rank).map(c => [c, f.slice(0, 10).filter(n => n === c.id).length]).sort((a, b) => b[1] - a[1] || b[0].tier - a[0].tier)[0];
  return best && best[1] >= 8 ? best[0] : null;
}
