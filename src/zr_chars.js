/* =====================================================================
   CHARACTER MOCKUPS, round 2 (docs/review/characters/round2): the critters redrawn to be cuter, in the flat UI style.
   Review only: nothing here runs unless the address has ?chars=a|b|c (CHAR_STYLE in c_art.js); the game is unchanged.
   Every option draws the same animals with new proportions (a bigger, rounder head, the face set lower, eyes further
   apart and lower, a small mouth), a flat fill, a thin warm outline (tinted from the fill, never dark brown), one soft
   highlight and one gentle shade. They differ in proportion and eyes:
     A · Sparkly  big eyes with a large dark iris, two white shines and a soft lower-lid glow
     B · Dots     small dot eyes with one shine, a wider head and big soft blush
     C · Chibi    sparkly eyes on a slightly smaller head with a short round body and tiny paws (peeking over the counter)
   Moods: happy and giggle squint (^^), waiting looks up, upset has droopy brows and a tear, wow has big round eyes.
   The accessories, crowns and berets are today's (critterAcc in c_art.js), drawn with the thin warm outline.
   ===================================================================== */
let CHAR_STICK = 0, CH_DARK = false; // CH_DARK: the eyes sit on dark patches (the panda): white lines and a white rim
const CH_EYE = '#3b2a2e', CH_LINE = '#6a4040';
// A warm outline for a fill: its own darker shade mixed with warm brown, never the old dark brown.
function charStroke(fill, stroke) {
  const hex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c), base = hex(fill) ? fill : fill && hex(fill.__c) ? fill.__c : null;
  if (!base) return iconDark(stroke) || !stroke ? '#b08470' : stroke;
  const light = hexRGB(base).reduce((a, v) => a + v, 0) > 660;
  return mixHex(shade(base, light ? -0.3 : -0.34), '#c08060', 0.35);
}
// A flat shape with the thin warm outline.
function chFill(path, col, lw = CHAR_LW) { path(); ctx.fillStyle = col; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = charStroke(col); ctx.lineJoin = 'round'; ctx.stroke(); } }
const chEll = (x, y, rx, ry, rot = 0) => () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); };
// The head (or any big round part): flat colour, one gentle shade at the bottom, one soft highlight, the outline.
function chHead(path, col, R) {
  path(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.ellipse(0, R * 1.0, R * 1.2, R * 0.55, 0, 0, TAU); ctx.fillStyle = shade(col, -0.4); ctx.fill();
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(-R * 0.42, -R * 0.52, R * 0.22, R * 0.11, -0.45, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();
  path(); ctx.lineWidth = CHAR_LW; ctx.strokeStyle = charStroke(col); ctx.lineJoin = 'round'; ctx.stroke();
}
// One eye at (cx, cy), er its size; sg -1 left, 1 right.
function chEye(cx, cy, er, mood, blink, sg, look) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = CH_DARK ? '#ffffff' : CH_EYE;
  const dots = CHAR_STYLE === 'b', w = Math.max(1.2, er * (dots ? 0.7 : 0.42));
  const squint = mood === 'happy' || mood === 'giggle' || (mood === 'silly' && sg < 0);
  if (squint) { const k = dots ? 1.6 : 0.95; ctx.beginPath(); ctx.moveTo(cx - er * k, cy + er * 0.35 * k); ctx.quadraticCurveTo(cx, cy - er * 0.95 * k, cx + er * k, cy + er * 0.35 * k); ctx.lineWidth = w; ctx.stroke(); return; }
  if (blink > 0.5) { const k = dots ? 1.5 : 0.95; ctx.beginPath(); ctx.moveTo(cx - er * k, cy); ctx.quadraticCurveTo(cx, cy + er * 0.7 * k, cx + er * k, cy); ctx.lineWidth = w; ctx.stroke(); return; }
  const big = mood === 'wow' ? 1.2 : mood === 'sad' ? 0.94 : 1;
  const up = mood === 'idle' ? -0.28 : mood === 'sad' ? 0.1 : 0;
  const px = cx + (look?.x || 0) * er * 0.18, py = cy + (up + (mood === 'idle' ? 0 : (look?.y || 0) * 0.12)) * er;
  if (CH_DARK) chFill(chEll(px, py, er * big * 1.28, er * 1.3 * big * (dots ? 1.18 : 1.1)), '#ffffff', 0);
  if (dots) {
    chFill(chEll(px, py, er * big, er * 1.22 * big), CH_EYE, 0);
    ctx.beginPath(); ctx.arc(px + er * 0.32, py - er * 0.4, er * 0.34, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
  } else {
    const rx = er * big, ry = er * 1.16 * big;
    ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fillStyle = CH_EYE; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.clip();
    ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(px, py + ry * 0.78, rx * 0.8, ry * 0.42, 0, 0, TAU); ctx.fillStyle = '#86607a'; ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px + rx * 0.33, py - ry * 0.36, rx * 0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(px - rx * 0.34, py + ry * 0.3, rx * 0.17, 0, TAU); ctx.fill();
  }
  if (mood === 'sad') { // a tear at the outer corner
    const tx = cx + sg * er * 0.9, ty = cy + er * 1.25;
    ctx.beginPath(); ctx.moveTo(tx, ty - er * 0.55); ctx.quadraticCurveTo(tx + er * 0.38, ty, tx, ty + er * 0.32); ctx.quadraticCurveTo(tx - er * 0.38, ty, tx, ty - er * 0.55); ctx.fillStyle = '#9fd3ff'; ctx.fill();
  }
}
// The face, set low on the head. R: the head's size; o: the kind's own placement (eyes, mouth, nose, beak).
function chFace(R, mood, blink, look, o = {}) {
  const B = CHAR_STYLE === 'b', ex = (o.ex ?? (B ? 0.42 : 0.37)) * R, ey = (o.ey ?? 0.12) * R, er = (o.er ?? (B ? 0.085 : CHAR_STYLE === 'c' ? 0.16 : 0.175)) * R, my = (o.my ?? 0.4) * R;
  // soft round blush
  const bx = (o.bx ?? (B ? 0.6 : 0.6)) * R, bry = B ? 0.115 : 0.085, brx = B ? 0.19 : 0.14;
  ctx.fillStyle = B ? 'rgba(255,120,150,.5)' : 'rgba(255,125,155,.42)';
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * bx, ey + R * 0.24, R * brx, R * bry, 0, 0, TAU); ctx.fill(); }
  CH_DARK = !!o.dark; for (const sg of [-1, 1]) chEye(sg * ex, ey, er, mood, blink, sg, look); CH_DARK = false;
  // brows only where they tell the feeling: upset droops, wow lifts, waiting lifts a little
  ctx.strokeStyle = CH_LINE; ctx.lineWidth = Math.max(1, R * 0.03); ctx.lineCap = 'round';
  for (const sg of [-1, 1]) {
    const bx0 = sg * ex, by = ey - er * (B ? 3 : 1.75);
    if (mood === 'sad') { ctx.beginPath(); ctx.moveTo(bx0 - sg * R * 0.1, by - R * 0.05); ctx.quadraticCurveTo(bx0, by - R * 0.03, bx0 + sg * R * 0.09, by + R * 0.03); ctx.stroke(); }
    else if (mood === 'wow' || mood === 'idle') { ctx.beginPath(); ctx.arc(bx0, by + R * 0.05, R * 0.08, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  }
  if (o.beak) { // a small beak that opens when happy
    const open = mood === 'happy' || mood === 'giggle' || mood === 'wow' ? R * 0.07 : 0, by = my - R * 0.06;
    chFill(() => { ctx.beginPath(); ctx.moveTo(-R * 0.1, by); ctx.quadraticCurveTo(0, by - R * 0.12, R * 0.1, by); ctx.quadraticCurveTo(0, by + R * 0.04, -R * 0.1, by); ctx.closePath(); }, '#ffae3a');
    if (open) chFill(() => { ctx.beginPath(); ctx.moveTo(-R * 0.08, by + R * 0.02); ctx.quadraticCurveTo(0, by + R * 0.04 + open * 1.3, R * 0.08, by + R * 0.02); ctx.closePath(); }, '#ff8a3a');
    return;
  }
  if (o.nose) chFill(() => { const ny = my - R * 0.1; ctx.beginPath(); ctx.moveTo(-R * 0.045, ny - R * 0.02); ctx.quadraticCurveTo(0, ny - R * 0.045, R * 0.045, ny - R * 0.02); ctx.quadraticCurveTo(0, ny + R * 0.045, -R * 0.045, ny - R * 0.02); ctx.closePath(); }, o.nose, 0);
  ctx.strokeStyle = CH_LINE; ctx.lineWidth = Math.max(1.1, R * 0.032); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const mw = o.wide ? 1.5 : 1, s = R * 0.05 * mw;
  const omega = () => { ctx.beginPath(); ctx.arc(-s, my, s, 0.1 * Math.PI, 0.95 * Math.PI); ctx.moveTo(s * 2, my); ctx.arc(s, my, s, 0.05 * Math.PI, 0.9 * Math.PI); ctx.stroke(); };
  if (mood === 'happy' || mood === 'giggle') {
    const k = mood === 'giggle' ? 1.35 : 1;
    chFill(() => { ctx.beginPath(); ctx.moveTo(-R * 0.085 * k * mw, my - R * 0.01); ctx.quadraticCurveTo(0, my + R * 0.15 * k, R * 0.085 * k * mw, my - R * 0.01); ctx.closePath(); }, '#e0607a', 0);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-R * 0.085 * k * mw, my - R * 0.01); ctx.quadraticCurveTo(0, my + R * 0.15 * k, R * 0.085 * k * mw, my - R * 0.01); ctx.closePath(); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, my + R * 0.11 * k, R * 0.05 * k, R * 0.04 * k, 0, 0, TAU); ctx.fillStyle = '#ff9ab0'; ctx.fill(); ctx.restore();
  } else if (mood === 'wow') { chFill(chEll(0, my + R * 0.03, R * 0.045, R * 0.06), '#e0607a', 0); }
  else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, my + R * 0.08, R * 0.065 * mw, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  else if (mood === 'silly') { omega(); chFill(chEll(s * 0.6, my + R * 0.06, R * 0.035, R * 0.045), '#ff9ab0', 0); }
  else omega();
}
// A critter, redrawn: the same kinds, colours, moods and accessories as drawCritter.
function chCritter(c, x, y, r, sq = 1) {
  const col = c.col, seed = c.arr || 0, mo = S().reduceMotion, C = CHAR_STYLE === 'c', B = CHAR_STYLE === 'b';
  const breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + seed) * 0.018, wig = mo ? 0 : Math.sin(T * 2.6 + seed * 1.7) * 0.05;
  const dx = LOOK.x - x, dy = LOOK.y - y, dl = Math.max(1, Math.hypot(dx, dy)), look = { x: dx / dl, y: dy / dl };
  ctx.save(); ctx.translate(x, y + r); const sv = clamp(sq, 0.7, 1.4); ctx.scale(sv / breathe, breathe / sv); ctx.translate(0, -r);
  const R = C ? r * 0.92 : r, hx = B ? 1.1 : 1.05, hy = B ? 0.94 : 0.97;
  if (C) { // a short round body with tiny paws under the head
    const bc = c.kind === 'penguin' ? '#ffffff' : c.kind === 'fox' ? '#fff4e8' : shade(col, 0.08);
    ctx.save(); ctx.translate(0, -r * 0.08);
    chHead(chEll(0, R * 1.18, R * 0.62, R * 0.5), c.kind === 'penguin' ? col : col, R * 0.6);
    chFill(chEll(0, R * 1.24, R * 0.38, R * 0.32), bc, 0);
    for (const sg of [-1, 1]) chFill(chEll(sg * R * 0.5, R * 1.08, R * 0.13, R * 0.17, sg * 0.5), shade(col, -0.04));
    ctx.restore();
  }
  ctx.save(); if (C) ctx.translate(0, -r * 0.08);
  const headP = chEll(0, 0, R * hx, R * hy);
  let face = {};
  switch (c.kind) {
    case 'bunny': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.34, -R * 0.72); ctx.rotate(sg * (0.14 + (sg > 0 ? wig : -wig * 0.5)));
        chFill(chEll(0, -R * 0.5, R * 0.2, R * 0.56), col); chFill(chEll(0, -R * 0.45, R * 0.1, R * 0.38), '#ffbfd0', 0); ctx.restore(); }
      chHead(headP, col, R); face = { nose: '#ff8fab' }; break; }
    case 'bear': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.7, -R * 0.66); ctx.rotate(sg * wig * 0.5); chFill(chEll(0, 0, R * 0.27, R * 0.27), col); chFill(chEll(0, R * 0.03, R * 0.14, R * 0.14), shade(col, 0.4), 0); ctx.restore(); }
      chHead(headP, col, R);
      chFill(chEll(0, R * 0.36, R * 0.27, R * 0.2), shade(col, 0.5), 0);
      face = { nose: '#5a3a2e', my: 0.43 }; break; }
    case 'chick': {
      ctx.save(); ctx.translate(0, -R * 0.92); ctx.rotate(wig * 0.6);
      [[-0.14, -0.22, -0.5], [0, -0.3, 0], [0.14, -0.22, 0.5]].forEach(([fx, fy, a]) => { ctx.save(); ctx.translate(fx * R, 0); ctx.rotate(a); chFill(chEll(0, fy * R * 0.55, R * 0.07, R * 0.17), shade(col, -0.05)); ctx.restore(); });
      ctx.restore();
      chHead(headP, col, R); face = { beak: true, my: 0.38 }; break; }
    case 'frog': {
      for (const sg of [-1, 1]) chFill(chEll(sg * R * 0.44, -R * 0.66, R * 0.3, R * 0.28), col);
      chHead(chEll(0, 0.04 * R, R * 1.12, R * 0.9), col, R);
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * R * 0.44, -R * 0.66, R * 0.29, R * 0.27, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
      face = { ex: 0.44, ey: -0.64, er: B ? 0.08 : 0.15, my: 0.32, wide: true, bx: 0.62 }; break; }
    case 'cloud': {
      const P = [[0, 0.08, 0.84], [-0.62, 0.22, 0.52], [0.62, 0.22, 0.52], [-0.34, -0.48, 0.55], [0.36, -0.5, 0.6]];
      ctx.lineWidth = CHAR_LW * 2; ctx.strokeStyle = charStroke(col); for (const p of P) { ctx.beginPath(); ctx.arc(p[0] * R, p[1] * R, p[2] * R, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = col; for (const p of P) { ctx.beginPath(); ctx.arc(p[0] * R, p[1] * R, p[2] * R, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(-R * 0.42, -R * 0.55, R * 0.2, R * 0.1, -0.45, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1;
      face = { ey: 0.1, my: 0.38 }; break; }
    case 'hedgehog': {
      ctx.beginPath(); const n = 11; for (let i = 0; i <= n; i++) { const a = Math.PI * (0.92 + (i / n) * 1.16); ctx.arc(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98, R * 0.3, a - 1.2, a + 1.2); } ctx.closePath(); chFill(() => {}, shade(col, -0.22));
      ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = Math.PI * (0.92 + (i / n) * 1.16); ctx.moveTo(Math.cos(a) * R * 0.98 + R * 0.3, Math.sin(a) * R * 0.98); ctx.arc(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98, R * 0.3, 0, TAU); }
      ctx.fillStyle = shade(col, -0.22); ctx.fill(); ctx.lineWidth = CHAR_LW; ctx.strokeStyle = charStroke(shade(col, -0.22)); ctx.stroke();
      chHead(headP, col, R);
      chFill(chEll(0, R * 0.18, R * 0.74, R * 0.62), shade(col, 0.55), 0);
      face = { nose: '#4a3028', my: 0.42 }; break; }
    case 'cat': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.rotate(sg * wig * 0.35);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.2, -R * 0.84); ctx.quadraticCurveTo(sg * R * 0.62, -R * 1.32, sg * R * 0.78, -R * 1.04); ctx.quadraticCurveTo(sg * R * 0.86, -R * 0.7, sg * R * 0.84, -R * 0.4); ctx.closePath(); }, col);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.34, -R * 0.8); ctx.quadraticCurveTo(sg * R * 0.6, -R * 1.12, sg * R * 0.7, -R * 0.96); ctx.lineTo(sg * R * 0.72, -R * 0.6); ctx.closePath(); }, '#ffbfd0', 0); ctx.restore(); }
      chHead(headP, col, R);
      if (col === '#ffb36b') for (const sg of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 0.2, -R * 0.94); ctx.quadraticCurveTo(sg * R * 0.22, -R * 0.82, sg * R * 0.2, -R * 0.7); ctx.lineWidth = R * 0.06; ctx.strokeStyle = shade(col, -0.18); ctx.lineCap = 'round'; ctx.stroke(); }
      ctx.lineWidth = Math.max(1, R * 0.022); ctx.strokeStyle = 'rgba(120,70,60,.45)';
      for (const sg of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 0.74, R * (0.32 + k * 0.04)); ctx.lineTo(sg * R * 1.02, R * (0.27 + k * 0.1)); ctx.stroke(); }
      face = { nose: '#ff8fab' }; break; }
    case 'panda': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.68, -R * 0.68); ctx.rotate(sg * wig * 0.5); chFill(chEll(0, 0, R * 0.26, R * 0.26), '#4a4a58'); ctx.restore(); }
      chHead(headP, col, R);
      const ex = B ? 0.42 : 0.37;
      for (const sg of [-1, 1]) chFill(chEll(sg * R * ex, R * 0.16, R * (B ? 0.17 : 0.22), R * (B ? 0.2 : 0.25), sg * 0.45), '#4a4a58', 0);
      face = { nose: '#3a3a44', dark: true }; break; }
    case 'fox': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.rotate(sg * wig * 0.35);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.16, -R * 0.82); ctx.quadraticCurveTo(sg * R * 0.5, -R * 1.2, sg * R * 0.68, -R * 1.3); ctx.quadraticCurveTo(sg * R * 0.92, -R * 0.84, sg * R * 0.9, -R * 0.42); ctx.closePath(); }, col);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.52, -R * 1.14); ctx.quadraticCurveTo(sg * R * 0.6, -R * 1.24, sg * R * 0.68, -R * 1.3); ctx.quadraticCurveTo(sg * R * 0.78, -R * 1.1, sg * R * 0.76, -R * 1.0); ctx.closePath(); }, '#5a3a32', 0);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.36, -R * 0.82); ctx.quadraticCurveTo(sg * R * 0.6, -R * 1.06, sg * R * 0.66, -R * 0.9); ctx.lineTo(sg * R * 0.74, -R * 0.56); ctx.closePath(); }, '#fff0e0', 0); ctx.restore(); }
      chHead(headP, col, R);
      ctx.save(); headP(); ctx.clip(); ctx.beginPath(); ctx.moveTo(-R * 1.2, R * 0.12); ctx.quadraticCurveTo(-R * 0.4, R * 0.02, 0, R * 0.26); ctx.quadraticCurveTo(R * 0.4, R * 0.02, R * 1.2, R * 0.12); ctx.lineTo(R * 1.2, R * 1.2); ctx.lineTo(-R * 1.2, R * 1.2); ctx.closePath(); ctx.fillStyle = '#fff4e8'; ctx.fill(); ctx.restore();
      headP(); ctx.lineWidth = CHAR_LW; ctx.strokeStyle = charStroke(col); ctx.stroke();
      face = { nose: '#4a3028' }; break; }
    case 'penguin': {
      chHead(headP, col, R);
      chFill(() => { ctx.beginPath(); ctx.moveTo(0, -R * 0.36); ctx.bezierCurveTo(R * 0.5, -R * 0.72, R * 0.98, -R * 0.1, R * 0.74, R * 0.42); ctx.quadraticCurveTo(R * 0.44, R * 0.9, 0, R * 0.9); ctx.quadraticCurveTo(-R * 0.44, R * 0.9, -R * 0.74, R * 0.42); ctx.bezierCurveTo(-R * 0.98, -R * 0.1, -R * 0.5, -R * 0.72, 0, -R * 0.36); ctx.closePath(); }, '#ffffff', 0);
      face = { beak: true, my: 0.38 }; break; }
    default: chHead(headP, col, R);
  }
  chFace(R, c.mood, c.blink, look, face);
  // today's accessories (glasses and shades moved down to the new eyes)
  if (['glasses', 'shades'].includes(c.acc) && !c.critic && !c.vip && c.kind !== 'frog') { ctx.save(); ctx.translate(0, R * 0.27); ctx.scale(B ? 1.35 : 1.2, 1); critterAcc(c, r); ctx.restore(); }
  else critterAcc(c, r);
  ctx.restore();
  ctx.restore();
}
// Little round paws on the counter (lift brings them up to the mouth while eating).
function chPaws(c, x, y, r, lift = 0) {
  const col = c.col, base = y + r + 2;
  for (const sg of [-1, 1]) {
    const px = x + sg * lerp(r * 0.5, r * 0.24, lift), py = lerp(base, y + r * 0.6, lift);
    ctx.save(); ctx.translate(px, py); ctx.rotate(sg * lift * -0.5);
    if (c.kind === 'chick') chFill(() => { ctx.beginPath(); ctx.ellipse(0, 0, r * 0.16, r * 0.09, sg * -0.4, 0, TAU); }, shade(col, -0.05));
    else if (c.kind === 'cloud') { for (const fx of [-0.07, 0.07]) chFill(chEll(fx * r, 0, r * 0.09, r * 0.09), col); }
    else { chFill(chEll(0, 0, r * 0.16, r * 0.1), col); ctx.fillStyle = 'rgba(255,140,170,.55)'; for (const fx of [-0.06, 0, 0.06]) { ctx.beginPath(); ctx.arc(fx * r, -r * 0.035, r * 0.022, 0, TAU); ctx.fill(); } }
    ctx.restore();
  }
}
// Biscuit, chibi: a big round head, a short round body, tiny legs, floppy ears and a wagging tail. The tricks move as before.
function chPuppy(x, y, r, o = {}) {
  const mo = S().reduceMotion, tr = o.trick, t = o.t || 0, col = '#f2c48a', dark = '#c98a52', light = '#fff2dc';
  const wagA = mo ? 0.3 : Math.sin(T * (tr === 'wag' ? 26 : 7)) * (tr === 'wag' ? 0.7 : 0.35);
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, r * 0.95, r * 0.95, r * 0.18, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fill();
  let jy = 0, rot = 0, beg = tr === 'beg' ? Math.sin(Math.min(1, t / 0.25) * Math.PI / 2) : 0;
  if (tr === 'jump') jy = -Math.sin(Math.min(1, t / 0.7) * Math.PI) * r * 1.6;
  if (tr === 'spin') rot = Math.min(1, t / 0.7) * TAU;
  if (tr === 'roll') rot = Math.min(1, t / 0.8) * TAU;
  ctx.translate(0, jy);
  if (tr === 'spin') ctx.scale(Math.cos(rot) * (o.look || 1), 1); else { ctx.scale(o.look || 1, 1); if (rot) { ctx.translate(0, r * 0.3); ctx.rotate(rot); ctx.translate(0, -r * 0.3); } }
  if (beg) { ctx.translate(0, r * 0.7); ctx.rotate(-beg * 0.5); ctx.translate(0, -r * 0.7); }
  ctx.save(); ctx.translate(-r * 0.62, r * 0.38); ctx.rotate(-0.8 + wagA); chFill(chEll(0, -r * 0.24, r * 0.12, r * 0.28), col); ctx.restore();
  for (const fx of [-0.42, -0.12]) chFill(chEll(fx * r, r * 0.84, r * 0.13, r * 0.11), col);
  chHead(chEll(-r * 0.05, r * 0.5, r * 0.62, r * 0.44), col, r * 0.5);
  chFill(chEll(-r * 0.02, r * 0.56, r * 0.3, r * 0.24), light, 0);
  if (!beg) for (const fx of [0.12, 0.38]) chFill(chEll(fx * r, r * 0.86, r * 0.13, r * 0.11), col);
  else for (const fx of [0.36, 0.6]) chFill(chEll(fx * r, r * 0.22, r * 0.12, r * 0.16), col);
  chFill(() => rr(-r * 0.2, r * 0.08, r * 0.62, r * 0.13, r * 0.065), '#ff6a8a'); chFill(chEll(r * 0.12, r * 0.27, r * 0.08, r * 0.08), '#ffd23d');
  // the head
  ctx.save(); ctx.translate(r * 0.3, -r * 0.42); const R = r * 0.82;
  const flop = mo ? 0 : Math.sin(T * 3) * 0.08 + (tr === 'jump' ? -0.4 : 0);
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.82, -R * 0.42); ctx.rotate(sg * (0.35 + flop)); chFill(chEll(0, R * 0.36, R * 0.24, R * 0.46), dark); ctx.restore(); }
  chHead(chEll(0, 0, R * 1.05, R * 0.95), col, R);
  chFill(chEll(R * 0.36, R * 0.0, R * 0.26, R * 0.22), light, 0);
  chFill(chEll(0, R * 0.42, R * 0.32, R * 0.24), light, 0);
  chFace(R, tr ? 'giggle' : o.mood || 'happy', o.blink || 0, null, { nose: '#4a3028', my: 0.46 });
  const acc = seasonAccOf();
  if (acc) { ctx.save(); ctx.translate(0, -R * 0.12); critterAcc({ kind: 'dog', acc }, R * 0.95); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}
// Style C's sticker-free parts are all in chCritter; the old round-1 sticker helper is gone.
if (CHAR_STYLE) {
  const charWrap = (fn, rOf) => function (...a) {
    const R = rOf(a), saved = [CHAR_ON, CHAR_LW, CHAR_GLOSS];
    if (!CHAR_ON) CHAR_GLOSS = 0;
    CHAR_ON++; CHAR_LW = Math.max(1.1, R * 0.034);
    try { return fn.apply(this, a); } finally { [CHAR_ON, CHAR_LW, CHAR_GLOSS] = saved; }
  };
  drawCritter = charWrap(chCritter, a => a[3]);
  drawPaws = charWrap(chPaws, a => a[3]);
  drawPuppy = charWrap(chPuppy, a => a[2]);
  dressedChef = charWrap(dressedChef, a => a[3]);
  drawPet = charWrap(drawPet, a => a[3]);
}
// (drawFace keeps working for anything that calls it directly while CHAR_ON: the round-2 face.)
function charFace(x, y, s, mood, blink, opt = {}) { ctx.save(); ctx.translate(x, y); chFace(s, mood, blink, opt.look, { nose: opt.nose, beak: opt.beak }); ctx.restore(); }
