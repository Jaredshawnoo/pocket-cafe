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
   Round 3 (CH_DETAIL 1 or 2, ?chars=a1|a2|c1|c2): the same characters with more detail, all in flat layers (no shadowBlur,
   no gradient objects, so a kitchen frame stays cheap): a two-tone iris with a faint ring, lashes when upset or surprised,
   a rim light and a second soft shade, head and cheek tufts, each kind's markings (tabby stripes, the fox's bib, the
   bear's belly, teardrop panda patches, the chick's wing, the bunny's tail, the frog's spots, the penguin's tummy, the
   cloud's inner puffs), a tooth when giggling, sparkles when happy, a sweat drop when upset, and stitches on the toque
   and apron. Level 2 adds the second tone, the cheek tufts, the coloured ring, sparkles and the sweat drop.
   Round 4 (CH_PAINT 1 or 2, ?chars=p1|p2): A++ heads (P1) or C++ chibis (P2) painted in the kitchen props' hand: the soft
   3D fill lit from the top left (warmer and darker at the bottom), a gloss band like the jars, a warm outline in each
   part's own hue, gradient inner ears and blush, a richer iris, a nose highlight, fur strokes at the head edge, and paws:
   mitten paws on the counter (P1) or arms and hands (P2) that wave when happy, go up for wow, hold the face when upset
   and tap while waiting. Each critter is cached as a sprite per kind, colour, mood, blink, size, accessory and glance,
   so a kitchen frame draws one picture per guest. CH_ANCHOR names the points the wardrobe hangs things on.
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
function chHead(path, col, R, cx = 0, cy = 0) {
  if (CH_PAINT) return chHeadPaint(path, col, R, cx, cy);
  path(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.ellipse(0, R * 1.0, R * 1.2, R * 0.55, 0, 0, TAU); ctx.fillStyle = shade(col, -0.4); ctx.fill();
  if (CH_DETAIL >= 2) { ctx.globalAlpha = 0.1; ctx.beginPath(); ctx.ellipse(0, R * 1.12, R * 0.9, R * 0.42, 0, 0, TAU); ctx.fillStyle = shade(col, -0.5); ctx.fill(); }
  if (CH_DETAIL) { ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.ellipse(R * 0.24, -R * 0.06, R * 0.9, R * 1.05, 0, 0, TAU); ctx.ellipse(R * 0.13, -R * 0.06, R * 0.9, R * 1.05, 0, 0, TAU, true); ctx.fillStyle = '#ffffff'; ctx.fill('evenodd'); }
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(-R * 0.42, -R * 0.52, R * 0.22, R * 0.11, -0.45, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
  if (CH_DETAIL) { ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(-R * 0.2, -R * 0.62, R * 0.045, 0, TAU); ctx.fill(); }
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
  if (CH_DARK) chFill(chEll(px, py, er * big * (CH_PAINT ? 1.14 : 1.28), er * big * (CH_PAINT ? 1.22 : 1.3 * (dots ? 1.18 : 1.1))), '#ffffff', 0);
  if (dots) {
    chFill(chEll(px, py, er * big, er * 1.22 * big), CH_EYE, 0);
    ctx.beginPath(); ctx.arc(px + er * 0.32, py - er * 0.4, er * 0.34, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
  } else {
    const rx = er * big, ry = er * 1.16 * big;
    ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fillStyle = CH_PAINT ? chIris(px, py, rx, ry) : CH_DETAIL ? '#4a3040' : CH_EYE; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.clip();
    if (CH_DETAIL && !CH_PAINT) { ctx.beginPath(); ctx.ellipse(px, py - ry * 0.5, rx * 1.2, ry * 0.75, 0, 0, TAU); ctx.fillStyle = '#24161c'; ctx.fill(); }
    if (CH_DETAIL >= 2) { ctx.beginPath(); ctx.ellipse(px, py, rx * 0.86, ry * 0.86, 0, 0, TAU); ctx.lineWidth = rx * 0.16; ctx.strokeStyle = 'rgba(190,120,170,.45)'; ctx.stroke(); }
    ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(px, py + ry * 0.78, rx * 0.8, ry * 0.42, 0, 0, TAU); ctx.fillStyle = '#86607a'; ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px + rx * 0.33, py - ry * 0.36, rx * 0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(px - rx * 0.34, py + ry * 0.3, rx * 0.17, 0, TAU); ctx.fill();
  }
  if (CH_DETAIL && !dots && (mood === 'sad' || mood === 'wow')) { // two little lashes at the outer corner
    ctx.strokeStyle = CH_EYE; ctx.lineWidth = Math.max(1, er * 0.2); ctx.lineCap = 'round';
    for (const k of [0, 1]) { const a = -0.35 - k * 0.45; ctx.beginPath(); ctx.moveTo(cx + sg * er * 0.8, cy - er * 0.85 + k * er * 0.2); ctx.lineTo(cx + sg * er * (1.12 + 0.1 * k), cy - er * (1.2 - k * 0.15)); ctx.stroke(); }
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
  for (const sg of [-1, 1]) { if (CH_PAINT) { chBlush(sg * bx, ey + R * 0.24, R * brx, R * bry); continue; } ctx.beginPath(); ctx.ellipse(sg * bx, ey + R * 0.24, R * brx, R * bry, 0, 0, TAU); ctx.fill(); }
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
  if (o.nose) { const ny = my - R * 0.1; chFill(() => { ctx.beginPath(); ctx.moveTo(-R * 0.045, ny - R * 0.02); ctx.quadraticCurveTo(0, ny - R * 0.045, R * 0.045, ny - R * 0.02); ctx.quadraticCurveTo(0, ny + R * 0.045, -R * 0.045, ny - R * 0.02); ctx.closePath(); }, CH_PAINT ? vgrad(ny - R * 0.045, ny + R * 0.04, shade(o.nose, 0.3), shade(o.nose, -0.08)) : o.nose, 0);
    if (CH_PAINT) { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(-R * 0.012, ny - R * 0.022, R * 0.016, R * 0.009, -0.3, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1; } }
  ctx.strokeStyle = CH_LINE; ctx.lineWidth = Math.max(1.1, R * 0.032); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const mw = o.wide ? 1.5 : 1, s = R * 0.05 * mw;
  const omega = () => { ctx.beginPath(); ctx.arc(-s, my, s, 0.1 * Math.PI, 0.95 * Math.PI); ctx.moveTo(s * 2, my); ctx.arc(s, my, s, 0.05 * Math.PI, 0.9 * Math.PI); ctx.stroke(); };
  if (mood === 'happy' || mood === 'giggle') {
    const k = mood === 'giggle' ? 1.35 : 1;
    chFill(() => { ctx.beginPath(); ctx.moveTo(-R * 0.085 * k * mw, my - R * 0.01); ctx.quadraticCurveTo(0, my + R * 0.15 * k, R * 0.085 * k * mw, my - R * 0.01); ctx.closePath(); }, '#e0607a', 0);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-R * 0.085 * k * mw, my - R * 0.01); ctx.quadraticCurveTo(0, my + R * 0.15 * k, R * 0.085 * k * mw, my - R * 0.01); ctx.closePath(); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, my + R * 0.11 * k, R * 0.05 * k, R * 0.04 * k, 0, 0, TAU); ctx.fillStyle = '#ff9ab0'; ctx.fill(); ctx.restore();
    if (CH_DETAIL && mood === 'giggle') { ctx.fillStyle = '#ffffff'; ctx.fillRect(-R * 0.03, my - R * 0.005, R * 0.06, R * 0.04); }
  } else if (mood === 'wow') { chFill(chEll(0, my + R * 0.03, R * 0.045, R * 0.06), '#e0607a', 0); }
  else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, my + R * 0.08, R * 0.065 * mw, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  else if (mood === 'silly') { omega(); chFill(chEll(s * 0.6, my + R * 0.06, R * 0.035, R * 0.045), '#ff9ab0', 0); }
  else omega();
  if (CH_DETAIL >= 2 && (mood === 'happy' || mood === 'giggle')) { // two little sparkles
    const tw = S().reduceMotion || CH_STILL ? 1 : 0.7 + 0.3 * Math.sin(T * 4); ctx.fillStyle = '#ffe27a';
    for (const [sx, sy, k] of [[0.95, -0.55, 1], [-1.02, -0.2, 0.7]]) { starPath(sx * R, sy * R, R * 0.09 * k * tw, 4, 0.35); ctx.fill(); }
  }
  if (CH_DETAIL >= 2 && mood === 'sad') { // a sweat drop on the side of the head
    const sx = R * 0.72, sy = -R * 0.42; ctx.beginPath(); ctx.moveTo(sx, sy - R * 0.1); ctx.quadraticCurveTo(sx + R * 0.07, sy, sx, sy + R * 0.06); ctx.quadraticCurveTo(sx - R * 0.07, sy, sx, sy - R * 0.1); ctx.fillStyle = 'rgba(150,205,255,.9)'; ctx.fill();
  }
}
// Round 3: a little tuft of fur on top of the head (and, at level 2, at the cheeks), in the fur's own darker shade.
function chTufts(R, col, cheeks) {
  ctx.strokeStyle = shade(col, -0.2); ctx.lineWidth = Math.max(1, R * 0.035); ctx.lineCap = 'round';
  ctx.beginPath(); for (const k of [-1, 0, 1]) { ctx.moveTo(k * R * 0.08, -R * 0.94); ctx.quadraticCurveTo(k * R * 0.12, -R * 1.08, k * R * 0.18 + R * 0.04, -R * 1.1); } ctx.stroke();
  if (cheeks && CH_DETAIL >= 2) for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 1.0, R * 0.12); ctx.lineTo(sg * R * 1.1, R * 0.2); ctx.lineTo(sg * R * 1.0, R * 0.28); ctx.lineTo(sg * R * 1.08, R * 0.36); ctx.lineTo(sg * R * 0.96, R * 0.42); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); }
}
// A critter, redrawn: the same kinds, colours, moods and accessories as drawCritter.
function chCritter(c, x, y, r, sq = 1) {
  const col = c.col, seed = c.arr || 0, mo = S().reduceMotion, C = CHAR_STYLE === 'c', B = CHAR_STYLE === 'b';
  const breathe = mo || CH_STILL ? 1 : 1 + Math.sin(T * 2.2 + seed) * 0.018, wig = mo || CH_STILL ? 0 : Math.sin(T * 2.6 + seed * 1.7) * 0.05;
  const dx = LOOK.x - x, dy = LOOK.y - y, dl = Math.max(1, Math.hypot(dx, dy)), look = CH_LOOKQ || { x: dx / dl, y: dy / dl };
  ctx.save(); ctx.translate(x, y + r); const sv = clamp(sq, 0.7, 1.4); ctx.scale(sv / breathe, breathe / sv); ctx.translate(0, -r);
  const R = C ? r * 0.92 : r, hx = B ? 1.1 : 1.05, hy = B ? 0.94 : 0.97;
  if (C) { // a short round body with tiny paws under the head
    const bc = c.kind === 'penguin' ? '#ffffff' : c.kind === 'fox' ? '#fff4e8' : shade(col, 0.08);
    ctx.save(); ctx.translate(0, -r * 0.08);
    chHead(chEll(0, R * 1.18, R * 0.62, R * 0.5), col, R * 0.6, 0, R * 1.18);
    chFill(chEll(0, R * 1.24, R * 0.38, R * 0.32), CH_PAINT ? vgrad(R * 0.92, R * 1.56, shade(bc, 0.1), shade(bc, -0.06)) : bc, 0);
    if (CH_DETAIL) { // the body's own markings and a soft shade where the head meets it
      ctx.save(); chEll(0, R * 1.18, R * 0.62, R * 0.5)(); ctx.clip(); ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.ellipse(0, R * 0.72, R * 0.7, R * 0.22, 0, 0, TAU); ctx.fillStyle = shade(col, -0.45); ctx.fill(); ctx.restore();
      if (c.kind === 'bear') chFill(chEll(0, R * 1.26, R * 0.3, R * 0.26), shade(col, 0.45), 0);
      if (c.kind === 'fox') chFill(() => { ctx.beginPath(); ctx.moveTo(-R * 0.3, R * 0.86); ctx.quadraticCurveTo(0, R * 1.62, R * 0.3, R * 0.86); ctx.closePath(); }, '#ffffff', 0);
      if (c.kind === 'penguin') { ctx.globalAlpha = 0.5; chFill(chEll(0, R * 1.24, R * 0.44, R * 0.38), '#ffffff', 0); ctx.globalAlpha = 1; }
      if (c.kind === 'chick') for (const sg of [-1, 1]) chFill(chEll(sg * R * 0.56, R * 1.2, R * 0.12, R * 0.2, sg * -0.35), shade(col, -0.1));
      if (c.kind === 'bunny') chFill(chEll(R * 0.6, R * 1.36, R * 0.13, R * 0.12), '#ffffff');
    }
    if (CH_PAINT !== 2) for (const sg of [-1, 1]) chFill(chEll(sg * R * 0.5, R * 1.08, R * 0.13, R * 0.17, sg * 0.5), shade(col, -0.04));
    ctx.restore();
  }
  ctx.save(); if (C) ctx.translate(0, -r * 0.08);
  const headP = chEll(0, 0, R * hx, R * hy);
  let face = {};
  switch (c.kind) {
    case 'bunny': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.34, -R * 0.72); ctx.rotate(sg * (0.14 + (sg > 0 ? wig : -wig * 0.5)));
        chFill(chEll(0, -R * 0.5, R * 0.2, R * 0.56), chP(0, -R * 0.6, R * 0.5, col)); chFill(chEll(0, -R * 0.45, R * 0.1, R * 0.38), CH_PAINT ? vgrad(-R * 0.83, -R * 0.07, '#ffdbe6', '#ff9ab8') : '#ffbfd0', 0); if (CH_DETAIL) chFill(chEll(0, -R * 0.3, R * 0.075, R * 0.2), '#ff9ab8', 0); ctx.restore(); }
      chHead(headP, col, R); chFur(R, col); if (CH_DETAIL) chTufts(R, col, false); face = { nose: '#ff8fab' }; break; }
    case 'bear': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.7, -R * 0.66); ctx.rotate(sg * wig * 0.5); chFill(chEll(0, 0, R * 0.27, R * 0.27), chP(0, 0, R * 0.27, col)); chFill(chEll(0, R * 0.03, R * 0.14, R * 0.14), CH_PAINT ? vgrad(-R * 0.11, R * 0.17, shade(col, 0.55), shade(col, 0.25)) : shade(col, 0.4), 0); ctx.restore(); }
      chHead(headP, col, R); chFur(R, col);
      chFill(chEll(0, R * 0.36, R * 0.27, R * 0.2), chP(0, R * 0.34, R * 0.27, shade(col, 0.5)), 0); if (CH_DETAIL) chTufts(R, col, true);
      face = { nose: '#5a3a2e', my: 0.43 }; break; }
    case 'chick': {
      ctx.save(); ctx.translate(0, -R * 0.92); ctx.rotate(wig * 0.6);
      [[-0.14, -0.22, -0.5], [0, -0.3, 0], [0.14, -0.22, 0.5]].forEach(([fx, fy, a]) => { ctx.save(); ctx.translate(fx * R, 0); ctx.rotate(a); chFill(chEll(0, fy * R * 0.55, R * 0.07, R * 0.17), shade(col, -0.05)); ctx.restore(); });
      ctx.restore();
      chHead(headP, col, R); chFur(R, col); if (CH_DETAIL && CHAR_STYLE !== 'c' && !CH_PAINT) chFill(chEll(R * 0.9, R * 0.32, R * 0.16, R * 0.26, -0.5), shade(col, -0.1)); face = { beak: true, my: 0.38 }; break; }
    case 'frog': {
      for (const sg of [-1, 1]) chFill(chEll(sg * R * 0.44, -R * 0.66, R * 0.3, R * 0.28), chP(sg * R * 0.44, -R * 0.66, R * 0.3, col));
      chHead(chEll(0, 0.04 * R, R * 1.12, R * 0.9), col, R);
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * R * 0.44, -R * 0.66, R * 0.29, R * 0.27, 0, 0, TAU); ctx.fillStyle = chP(sg * R * 0.44, -R * 0.66, R * 0.3, col); ctx.fill(); }
      if (CH_DETAIL) { ctx.fillStyle = shade(col, -0.16); for (const [fx, fy, fr] of [[-0.8, 0.08, 0.06], [-0.68, -0.08, 0.04], [0.78, 0.12, 0.055], [0.84, -0.04, 0.035]]) { ctx.beginPath(); ctx.arc(fx * R, fy * R, fr * R, 0, TAU); ctx.fill(); } }
      face = { ex: 0.44, ey: -0.64, er: B ? 0.08 : 0.15, my: 0.32, wide: true, bx: 0.62 }; break; }
    case 'cloud': {
      const P = [[0, 0.08, 0.84], [-0.62, 0.22, 0.52], [0.62, 0.22, 0.52], [-0.34, -0.48, 0.55], [0.36, -0.5, 0.6]];
      ctx.lineWidth = CHAR_LW * 2; ctx.strokeStyle = charStroke(col); for (const p of P) { ctx.beginPath(); ctx.arc(p[0] * R, p[1] * R, p[2] * R, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = col; for (const p of P) { ctx.beginPath(); ctx.arc(p[0] * R, p[1] * R, p[2] * R, 0, TAU); if (CH_PAINT) ctx.fillStyle = chG(p[0] * R, p[1] * R, p[2] * R, col); ctx.fill(); }
      if (CH_DETAIL) { ctx.globalAlpha = 0.1; ctx.fillStyle = '#7f94d0'; for (const p of [[-0.62, 0.34, 0.36], [0.62, 0.34, 0.36], [0, 0.5, 0.5]]) { ctx.beginPath(); ctx.arc(p[0] * R, p[1] * R, p[2] * R, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
      ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(-R * 0.42, -R * 0.55, R * 0.2, R * 0.1, -0.45, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 1;
      face = { ey: 0.1, my: 0.38 }; break; }
    case 'hedgehog': {
      ctx.beginPath(); const n = 11; for (let i = 0; i <= n; i++) { const a = Math.PI * (0.92 + (i / n) * 1.16); ctx.arc(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98, R * 0.3, a - 1.2, a + 1.2); } ctx.closePath(); chFill(() => {}, shade(col, -0.22));
      ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = Math.PI * (0.92 + (i / n) * 1.16); ctx.moveTo(Math.cos(a) * R * 0.98 + R * 0.3, Math.sin(a) * R * 0.98); ctx.arc(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98, R * 0.3, 0, TAU); }
      ctx.fillStyle = chP(0, -R * 0.2, R * 1.2, shade(col, -0.22)); ctx.fill(); ctx.lineWidth = CHAR_LW; ctx.strokeStyle = charStroke(shade(col, -0.22)); ctx.stroke();
      chHead(headP, col, R);
      chFill(chEll(0, R * 0.18, R * 0.74, R * 0.62), shade(col, 0.55), 0);
      if (CH_DETAIL >= 2) { ctx.strokeStyle = shade(col, -0.4); ctx.lineWidth = Math.max(1, R * 0.025); ctx.beginPath(); for (let i = 1; i < 11; i += 2) { const a = Math.PI * (0.92 + (i / 11) * 1.16); ctx.moveTo(Math.cos(a) * R * 1.0, Math.sin(a) * R * 1.0); ctx.lineTo(Math.cos(a) * R * 1.18, Math.sin(a) * R * 1.18); } ctx.stroke(); }
      face = { nose: '#4a3028', my: 0.42 }; break; }
    case 'cat': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.rotate(sg * wig * 0.35);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.2, -R * 0.84); ctx.quadraticCurveTo(sg * R * 0.62, -R * 1.32, sg * R * 0.78, -R * 1.04); ctx.quadraticCurveTo(sg * R * 0.86, -R * 0.7, sg * R * 0.84, -R * 0.4); ctx.closePath(); }, chP(sg * R * 0.55, -R * 0.85, R * 0.45, col));
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.34, -R * 0.8); ctx.quadraticCurveTo(sg * R * 0.6, -R * 1.12, sg * R * 0.7, -R * 0.96); ctx.lineTo(sg * R * 0.72, -R * 0.6); ctx.closePath(); }, CH_PAINT ? vgrad(-R * 1.1, -R * 0.6, '#ffdbe6', '#ff9ab8') : '#ffbfd0', 0); ctx.restore(); }
      chHead(headP, col, R); chFur(R, col);
      if (CH_DETAIL) { ctx.strokeStyle = shade(col, -0.2); ctx.lineWidth = R * 0.055; ctx.lineCap = 'round'; ctx.beginPath(); for (const sg of [-1, 0, 1]) { ctx.moveTo(sg * R * 0.2, -R * 0.94); ctx.quadraticCurveTo(sg * R * 0.23, -R * 0.8, sg * R * 0.2, -R * 0.66); }
        if (CH_DETAIL >= 2) for (const sg of [-1, 1]) for (const k of [0, 1]) { ctx.moveTo(sg * R * 1.0, R * (0.02 + k * 0.14)); ctx.lineTo(sg * R * 0.8, R * (0.06 + k * 0.14)); } ctx.stroke(); }
      else if (col === '#ffb36b') for (const sg of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 0.2, -R * 0.94); ctx.quadraticCurveTo(sg * R * 0.22, -R * 0.82, sg * R * 0.2, -R * 0.7); ctx.lineWidth = R * 0.06; ctx.strokeStyle = shade(col, -0.18); ctx.lineCap = 'round'; ctx.stroke(); }
      ctx.lineWidth = Math.max(1, R * 0.022); ctx.strokeStyle = 'rgba(120,70,60,.45)';
      for (const sg of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 0.74, R * (0.32 + k * 0.04)); ctx.lineTo(sg * R * 1.02, R * (0.27 + k * 0.1)); ctx.stroke(); }
      face = { nose: '#ff8fab' }; break; }
    case 'panda': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.68, -R * 0.68); ctx.rotate(sg * wig * 0.5); chFill(chEll(0, 0, R * 0.26, R * 0.26), chP(0, 0, R * 0.26, '#4a4a58')); ctx.restore(); }
      chHead(headP, col, R); chFur(R, col);
      const ex = B ? 0.42 : 0.37;
      for (const sg of [-1, 1]) {
        if (CH_DETAIL) chFill(() => { ctx.save(); ctx.translate(sg * R * ex, R * 0.12); ctx.rotate(-sg * 0.55); if (CH_PAINT) { ctx.translate(0, -R * 0.03); ctx.scale(1.3, 1.25); } ctx.beginPath(); ctx.moveTo(0, R * 0.32); ctx.bezierCurveTo(R * 0.24, R * 0.14, R * 0.24, -R * 0.22, 0, -R * 0.22); ctx.bezierCurveTo(-R * 0.24, -R * 0.22, -R * 0.24, R * 0.14, 0, R * 0.32); ctx.closePath(); ctx.restore(); }, '#4a4a58', 0); // soft teardrops, tips drooping outward (gentle, never cross)
        else chFill(chEll(sg * R * ex, R * 0.16, R * (B ? 0.17 : 0.22), R * (B ? 0.2 : 0.25), sg * 0.45), '#4a4a58', 0);
      }
      face = { nose: '#3a3a44', dark: true }; break; }
    case 'fox': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.rotate(sg * wig * 0.35);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.16, -R * 0.82); ctx.quadraticCurveTo(sg * R * 0.5, -R * 1.2, sg * R * 0.68, -R * 1.3); ctx.quadraticCurveTo(sg * R * 0.92, -R * 0.84, sg * R * 0.9, -R * 0.42); ctx.closePath(); }, chP(sg * R * 0.6, -R * 0.9, R * 0.5, col));
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.52, -R * 1.14); ctx.quadraticCurveTo(sg * R * 0.6, -R * 1.24, sg * R * 0.68, -R * 1.3); ctx.quadraticCurveTo(sg * R * 0.78, -R * 1.1, sg * R * 0.76, -R * 1.0); ctx.closePath(); }, '#5a3a32', 0);
        chFill(() => { ctx.beginPath(); ctx.moveTo(sg * R * 0.36, -R * 0.82); ctx.quadraticCurveTo(sg * R * 0.6, -R * 1.06, sg * R * 0.66, -R * 0.9); ctx.lineTo(sg * R * 0.74, -R * 0.56); ctx.closePath(); }, CH_PAINT ? vgrad(-R * 1.0, -R * 0.56, '#ffffff', '#ffd9c0') : '#fff0e0', 0); ctx.restore(); }
      chHead(headP, col, R);
      ctx.save(); headP(); ctx.clip(); ctx.beginPath(); ctx.moveTo(-R * 1.2, R * 0.12); ctx.quadraticCurveTo(-R * 0.4, R * 0.02, 0, R * 0.26); ctx.quadraticCurveTo(R * 0.4, R * 0.02, R * 1.2, R * 0.12); ctx.lineTo(R * 1.2, R * 1.2); ctx.lineTo(-R * 1.2, R * 1.2); ctx.closePath(); ctx.fillStyle = CH_PAINT ? vgrad(R * 0.05, R * 1.0, '#fffaf2', '#ffe2cc') : '#fff4e8'; ctx.fill(); ctx.restore();
      headP(); ctx.lineWidth = CHAR_LW; ctx.strokeStyle = charStroke(col); ctx.stroke(); chFur(R, col); if (CH_DETAIL) chTufts(R, col, true);
      face = { nose: '#4a3028' }; break; }
    case 'penguin': {
      chHead(headP, col, R);
      chFill(() => { ctx.beginPath(); ctx.moveTo(0, -R * 0.36); ctx.bezierCurveTo(R * 0.5, -R * 0.72, R * 0.98, -R * 0.1, R * 0.74, R * 0.42); ctx.quadraticCurveTo(R * 0.44, R * 0.9, 0, R * 0.9); ctx.quadraticCurveTo(-R * 0.44, R * 0.9, -R * 0.74, R * 0.42); ctx.bezierCurveTo(-R * 0.98, -R * 0.1, -R * 0.5, -R * 0.72, 0, -R * 0.36); ctx.closePath(); }, CH_PAINT ? vgrad(-R * 0.4, R * 0.9, '#ffffff', '#e8ecf6') : '#ffffff', 0);
      face = { beak: true, my: 0.38 }; break; }
    default: chHead(headP, col, R);
  }
  chFace(R, c.mood, c.blink, look, face);
  // today's accessories (glasses and shades moved down to the new eyes)
  if (['glasses', 'shades'].includes(c.acc) && !c.critic && !c.vip && c.kind !== 'frog') { ctx.save(); ctx.translate(0, R * 0.27); ctx.scale(B ? 1.35 : 1.2, 1); critterAcc(c, r); ctx.restore(); }
  else critterAcc(c, r);
  if (CH_DETAIL && c.acc === 'chefhat' && !c.critic && !c.vip && c.kind !== 'frog') { // the toque's fold lines and a stitch on its band
    ctx.save(); ctx.translate(r * 0.08, -r * 0.82); ctx.rotate(0.12); ctx.lineCap = 'round';
    ctx.strokeStyle = '#e2d6ce'; ctx.lineWidth = Math.max(1, r * 0.025); ctx.beginPath(); ctx.moveTo(-r * 0.11, -r * 0.32); ctx.quadraticCurveTo(-r * 0.12, -r * 0.24, -r * 0.09, -r * 0.18); ctx.moveTo(r * 0.11, -r * 0.32); ctx.quadraticCurveTo(r * 0.12, -r * 0.24, r * 0.09, -r * 0.18); ctx.stroke();
    ctx.setLineDash([r * 0.05, r * 0.04]); ctx.strokeStyle = '#d2c2b8'; ctx.beginPath(); ctx.moveTo(-r * 0.26, -r * 0.05); ctx.lineTo(r * 0.26, -r * 0.05); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  if (CH_PAINT === 2) chArms(c, R, chPose(c.mood), CH_LIVE ? 'still' : 'all'); // round 4: the chibi's arms and hands, over the body and face
  ctx.restore();
  ctx.restore();
}
// Little round paws on the counter (lift brings them up to the mouth while eating).
function chPaws(c, x, y, r, lift = 0) {
  if (CH_PAINT) return chPawsPaint(c, x, y, r, lift);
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
  chHead(chEll(-r * 0.05, r * 0.5, r * 0.62, r * 0.44), col, r * 0.5, -r * 0.05, r * 0.5);
  chFill(chEll(-r * 0.02, r * 0.56, r * 0.3, r * 0.24), light, 0);
  if (!beg) for (const fx of [0.12, 0.38]) chFill(chEll(fx * r, r * 0.86, r * 0.13, r * 0.11), col);
  else for (const fx of [0.36, 0.6]) chFill(chEll(fx * r, r * 0.22, r * 0.12, r * 0.16), col);
  chFill(() => rr(-r * 0.2, r * 0.08, r * 0.62, r * 0.13, r * 0.065), '#ff6a8a'); chFill(chEll(r * 0.12, r * 0.27, r * 0.08, r * 0.08), '#ffd23d');
  // the head
  ctx.save(); ctx.translate(r * 0.3, -r * 0.42); const R = r * 0.82;
  const flop = mo ? 0 : Math.sin(T * 3) * 0.08 + (tr === 'jump' ? -0.4 : 0);
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.82, -R * 0.42); ctx.rotate(sg * (0.35 + flop)); chFill(chEll(0, R * 0.36, R * 0.24, R * 0.46), dark); ctx.restore(); }
  chHead(chEll(0, 0, R * 1.05, R * 0.95), col, R); chFur(R, col); if (CH_DETAIL) chTufts(R, col, false);
  chFill(chEll(R * 0.36, R * 0.0, R * 0.26, R * 0.22), light, 0);
  chFill(chEll(0, R * 0.42, R * 0.32, R * 0.24), light, 0);
  chFace(R, tr ? 'giggle' : o.mood || 'happy', o.blink || 0, null, { nose: '#4a3028', my: 0.46 });
  const acc = seasonAccOf();
  if (acc) { ctx.save(); ctx.translate(0, -R * 0.12); critterAcc({ kind: 'dog', acc }, R * 0.95); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}
/* ---------- Round 4 (?chars=p1|p2): painted in the kitchen props' hand, with paws and hands ---------- */
let CH_STILL = 0, CH_LOOKQ = null, CH_LIVE = 0; // while a critter is drawn into its sprite: no breathing or wiggle, a set glance, no live parts
// The props' soft 3D fill (glow in c_art.js): lit from the top left, warmer and a little darker at the bottom. Keeps its
// base colour (__c) so the outline is the part's own warm hue.
function chG(x, y, r, col) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.15);
  g.addColorStop(0, shade(col, 0.36)); g.addColorStop(0.55, col); g.addColorStop(1, mixHex(shade(col, -0.16), '#c87058', 0.15)); g.__c = col; return g;
}
const chP = (x, y, r, col) => CH_PAINT ? chG(x, y, r, col) : col;
// The head (or body), painted: the 3D fill, a warm shade low down, a rim light on the right, the jars' gloss band and dot.
function chHeadPaint(path, col, R, cx, cy) {
  path(); ctx.fillStyle = chG(cx, cy, R * 1.05, col); ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.ellipse(cx, cy + R * 1.02, R * 1.2, R * 0.5, 0, 0, TAU); ctx.fillStyle = mixHex(shade(col, -0.4), '#c06048', 0.3); ctx.fill();
  ctx.globalAlpha = 0.13; ctx.beginPath(); ctx.ellipse(cx + R * 0.26, cy - R * 0.06, R * 0.9, R * 1.05, 0, 0, TAU); ctx.ellipse(cx + R * 0.14, cy - R * 0.06, R * 0.9, R * 1.05, 0, 0, TAU, true); ctx.fillStyle = '#ffffff'; ctx.fill('evenodd');
  ctx.globalAlpha = 0.38; ctx.beginPath(); ctx.ellipse(cx - R * 0.44, cy - R * 0.48, R * 0.26, R * 0.09, -0.62, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(cx - R * 0.18, cy - R * 0.66, R * 0.035, 0, TAU); ctx.fill();
  ctx.restore();
  path(); ctx.lineWidth = CHAR_LW; ctx.strokeStyle = charStroke(col); ctx.lineJoin = 'round'; ctx.stroke();
}
// A richer iris: warm plum low down, deep at the top.
function chIris(px, py, rx, ry) { const g = ctx.createRadialGradient(px, py + ry * 0.45, rx * 0.1, px, py + ry * 0.1, ry * 1.1); g.addColorStop(0, '#a87894'); g.addColorStop(0.5, '#4e2e42'); g.addColorStop(1, '#1f1219'); return g; }
// Soft blush that fades out at the edge.
function chBlush(x, y, rx, ry) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 1.35);
  g.addColorStop(0, 'rgba(255,105,140,.6)'); g.addColorStop(0.6, 'rgba(255,125,155,.3)'); g.addColorStop(1, 'rgba(255,140,165,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx * 1.35, 0, TAU); ctx.fill(); ctx.restore();
}
// Fur strokes just inside the head's edge, at the cheeks and the jaw.
function chFur(R, col) {
  if (!CH_PAINT) return;
  const hx = 1.05, hy = 0.97; ctx.save(); ctx.strokeStyle = mixHex(shade(col, -0.2), '#c08060', 0.2); ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(0.8, R * 0.022); ctx.lineCap = 'round';
  ctx.beginPath();
  for (const a of [0.1, 0.2, 0.3, 0.7, 0.8, 0.9, 1.06, 1.94]) { const t = a * Math.PI, ux = Math.cos(t), uy = Math.sin(t);
    ctx.moveTo(ux * R * hx * 0.97, uy * R * hy * 0.97); ctx.quadraticCurveTo(ux * R * hx * 0.9, uy * R * hy * 0.93, ux * R * hx * 0.85 - Math.sign(ux) * R * 0.02, uy * R * hy * 0.86 + R * 0.03); }
  ctx.stroke(); ctx.restore();
}
// Where the paws go in each pose. P1 (heads): in r from the critter's centre, the paws on the counter edge below the head.
// P2 (chibis): in the head's R from the head's centre, at the end of the arms from the shoulders. [left, right]
const CH_HANDS = {
  p1: { rest: [[-0.48, 1.0], [0.48, 1.0]], tap: [[-0.26, 1.0], [0.26, 1.0]], wave: [[-0.48, 1.0], [1.22, -0.3]], up: [[-1.22, -0.5], [1.22, -0.5]], face: [[-0.74, 0.46], [0.74, 0.46]] },
  p2: { shoulder: [[-0.46, 0.98], [0.46, 0.98]], rest: [[-0.52, 1.34], [0.52, 1.34]], tap: [[-0.2, 1.26], [0.2, 1.26]], wave: [[-0.52, 1.34], [1.0, 0.3]], up: [[-1.0, -0.04], [1.0, -0.04]], face: [[-0.74, 0.44], [0.74, 0.44]] },
};
// The pose for a mood: happy and giggling wave, wow puts both paws up, upset holds the face, waiting taps.
const chPose = m => m === 'happy' || (!CH_BODY && (m === 'giggle' || m === 'silly')) ? 'wave' : m === 'wow' ? 'up' : m === 'sad' ? 'face' : m === 'idle' ? 'tap' : 'rest';
const chPawCol = c => c.kind === 'panda' ? '#4a4a58' : c.kind === 'chick' ? shade(c.col, -0.06) : c.col;
// One paw at (0, 0), s its size; palm: the pads face us (raised paws); sg: the side. Wings for the chick and penguin, a puff for the cloud.
function chHand(c, s, palm, sg) {
  const col = chPawCol(c), k = c.kind;
  if (k === 'chick' || k === 'penguin') {
    chFill(() => { ctx.beginPath(); ctx.moveTo(-sg * s * 0.5, -s * 0.7); ctx.quadraticCurveTo(sg * s * 1.1, -s * 0.9, sg * s * 1.15, s * 0.35); ctx.quadraticCurveTo(sg * s * 0.4, s * 0.75, -sg * s * 0.55, s * 0.4); ctx.quadraticCurveTo(-sg * s * 0.8, -s * 0.1, -sg * s * 0.5, -s * 0.7); ctx.closePath(); }, chG(0, -s * 0.2, s * 1.1, col));
    ctx.strokeStyle = charStroke(col); ctx.lineWidth = Math.max(0.8, s * 0.08); ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(sg * s * 0.25, s * 0.1); ctx.quadraticCurveTo(sg * s * 0.6, s * 0.05, sg * s * 0.85, s * 0.3); ctx.moveTo(sg * s * 0.05, s * 0.38); ctx.quadraticCurveTo(sg * s * 0.35, s * 0.36, sg * s * 0.55, s * 0.52); ctx.stroke(); return;
  }
  if (k === 'cloud') { for (const [fx, fy, fr] of [[-0.45, 0.1, 0.55], [0.45, 0.1, 0.55], [0, -0.3, 0.62]]) chFill(chEll(fx * s, fy * s, fr * s, fr * s), chG(fx * s, fy * s, fr * s, col)); return; }
  chFill(chEll(0, 0, s, s * 0.84), chG(0, 0, s, col));
  ctx.save(); chEll(0, 0, s, s * 0.84)(); ctx.clip(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(-s * 0.35, -s * 0.4, s * 0.34, s * 0.14, -0.5, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  if (k === 'frog') { for (const fx of [-0.55, 0, 0.55]) chFill(chEll(fx * s, -s * 0.72, s * 0.24, s * 0.22), chG(fx * s, -s * 0.72, s * 0.24, shade(c.col, 0.14))); return; }
  const pad = k === 'panda' ? '#9a8098' : k === 'bear' || k === 'hedgehog' ? '#d98a7a' : '#ff9fb8';
  if (palm) { ctx.fillStyle = pad; ctx.beginPath(); ctx.ellipse(0, s * 0.2, s * 0.42, s * 0.32, 0, 0, TAU); ctx.fill(); for (const [fx, fy] of [[-0.48, -0.32], [0, -0.48], [0.48, -0.32]]) { ctx.beginPath(); ctx.arc(fx * s, fy * s, s * 0.17, 0, TAU); ctx.fill(); } return; }
  ctx.strokeStyle = charStroke(col); ctx.lineWidth = Math.max(0.8, s * 0.09); ctx.lineCap = 'round'; ctx.beginPath(); for (const fx of [-0.3, 0.3]) { ctx.moveTo(fx * s, -s * 0.8); ctx.lineTo(fx * s * 0.9, -s * 0.42); } ctx.stroke();
  ctx.fillStyle = pad; ctx.globalAlpha = 0.65; for (const fx of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.arc(fx * s, s * 0.52, s * 0.13, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
}
// Character pictures live in their own pool of canvases, all made the first time a character is drawn, and the oldest
// picture's canvas is redrawn for a new one (a new guest, mood or glance), so characters never make a canvas in play and
// their memory has a fixed cap (CH_POOL_N pictures). chPic(key, w, h, dens, draw): the picture, w x h units at dens pixels a unit.
const CH_POOL_N = CH_PICS ? 120 : 80, chPool = new Map(); let chFree = null;
function chPic(key, w, h, dens, draw) {
  let cv = chPool.get(key);
  if (cv) { chPool.delete(key); chPool.set(key, cv); return cv; }
  if (!chFree) { chFree = []; for (let i = 0; i < CH_POOL_N; i++) chFree.push(document.createElement('canvas')); }
  if (chFree.length) cv = chFree.pop(); else { const [k0, c0] = chPool.entries().next().value; chPool.delete(k0); cv = c0; }
  cv.width = Math.max(1, Math.ceil(w * dens)); cv.height = Math.max(1, Math.ceil(h * dens)); // (a new size also clears it)
  const g = cv.getContext('2d'); g.setTransform(dens, 0, 0, dens, 0, 0); g.clearRect(0, 0, w, h); withCtx(g, draw);
  chPool.set(key, cv); return cv;
}
const chHas = key => chPool.has(key);
// A paw from a cached sprite (they move every frame: waving, tapping), drawn at (x, y) turned by rot.
function chHandAt(c, s, palm, sg, x, y, rot) {
  const m = ctx.getTransform(), dens = Math.ceil((Math.hypot(m.a, m.b) || 1) * 8) / 8, k = s * 3.2;
  const pic = chPic(`chh|${c.kind}|${c.col}|${palm ? 1 : 0}|${sg}|${s.toFixed(1)}|${CHAR_LW.toFixed(2)}|${dens}`, k, k, dens, () => { ctx.translate(k / 2, k / 2); chHand(c, s, palm, sg); });
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(pic, -k / 2, -k / 2, k, k); ctx.restore();
}
// P1's paws on the counter, posed by mood (P2's raised hands are the chibi's arms; only resting and tapping hands sit on the counter).
function chPawsPaint(c, x, y, r, lift) {
  const pose = lift > 0 ? 'eat' : chPose(c.mood), P2 = CH_PAINT === 2, s = r * (P2 ? 0.19 : 0.23), mo = S().reduceMotion, t = T + (c.arr || 0) * 0.7, H = CH_HANDS.p1;
  if (P2 && !['rest', 'tap', 'eat'].includes(pose)) return;
  for (const sg of [-1, 1]) {
    const i = sg > 0 ? 1 : 0, at = (H[pose] || H.rest)[i];
    let px = x + at[0] * r, py = y + at[1] * r + 2 - s * 0.3, rot = 0, palm = false;
    if (pose === 'eat') { px = x + sg * lerp(r * 0.5, r * 0.24, lift); py = lerp(y + r + 2 - s * 0.3, y + r * 0.6, lift); rot = sg * lift * -0.5; palm = lift > 0.5; }
    else if (pose === 'tap') { py -= mo ? 0 : Math.max(0, Math.sin(t * 9 + i * Math.PI)) * r * 0.1; rot = sg * -0.15; }
    else if (pose === 'wave' && i) { py = y + at[1] * r; rot = mo ? 0.25 : 0.25 + Math.sin(t * 7) * 0.4; palm = true; }
    else if (pose === 'up') { py = y + at[1] * r + (mo ? 0 : Math.sin(t * 5 + sg) * r * 0.04); rot = sg * 0.35; palm = true; }
    else if (pose === 'face') { py = y + at[1] * r; rot = -sg * 0.45; }
    chHandAt(c, s, palm, sg, px, py, rot);
  }
}
// P2's arms: a soft sleeve of fur from each shoulder to its hand (wings and the cloud's puffs float without one).
// part: 'all', 'still' (all but the waving arm, for the sprite) or 'live' (only the waving arm, drawn each frame).
function chArms(c, R, pose, part) {
  const col = chPawCol(c), s = R * 0.17, wing = c.kind === 'chick' || c.kind === 'penguin', cloud = c.kind === 'cloud', mo = S().reduceMotion || CH_STILL, t = T + (c.arr || 0) * 0.7, H = CH_HANDS.p2;
  for (const sg of [-1, 1]) {
    const i = sg > 0 ? 1 : 0, waving = pose === 'wave' && i === 1;
    if ((part === 'still' && waving) || (part === 'live' && !waving)) continue;
    const at = (H[pose] || H.rest)[i], hx = at[0] * R, hy = at[1] * R, sx = H.shoulder[i][0] * R, sy = H.shoulder[i][1] * R;
    const rot = waving ? (mo ? 0.25 : 0.25 + Math.sin(t * 7) * 0.4) : pose === 'up' ? sg * 0.35 : pose === 'face' ? -sg * 0.45 : 0, palm = waving || pose === 'up';
    if (!wing && !cloud) {
      const mx = (sx + hx) / 2 + sg * R * 0.12, my = (sy + hy) / 2 + R * 0.06;
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy);
      ctx.lineWidth = s * 1.1 + CHAR_LW * 2; ctx.strokeStyle = charStroke(col); ctx.stroke();
      ctx.lineWidth = s * 1.1; ctx.strokeStyle = chG(mx, my, R * 0.45, col); ctx.stroke();
    }
    ctx.save(); ctx.translate(wing ? lerp(sx, hx, 0.72) : hx, wing ? lerp(sy, hy, 0.72) : hy); ctx.rotate(rot); chHand(c, wing ? s * 1.15 : s, palm, sg); ctx.restore();
  }
}
// A little whisk held up (the chef on the title): wire loops over a wooden handle.
function chWhisk(s) {
  ctx.strokeStyle = '#9aa6b8'; ctx.lineWidth = Math.max(1, s * 0.13);
  for (const k of [0.35, 0.7, 1]) { ctx.beginPath(); ctx.ellipse(0, -s * 2.7, s * 0.9 * k, s * 1.25, 0, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(0.8, s * 0.07); ctx.beginPath(); ctx.ellipse(-s * 0.1, -s * 2.8, s * 0.55, s * 1.0, 0, Math.PI * 1.08, Math.PI * 1.45); ctx.stroke();
  rr(-s * 0.24, -s * 1.6, s * 0.48, s * 1.9, s * 0.22); fs(vgrad(-s * 1.6, s * 0.3, '#f6cf98', '#c98a52'), CHAR_LW, '#9a6a44');
}
// A critter from its sprite: drawn once per kind, colour, accessory, mood, blink, size, glance (left, ahead, right) and
// screen density, then copied with its breathing and squash. Both blink states and all three glances are made together,
// while the pool has room, so a blink or a guest walking past the middle draws nothing new.
function chCritterCached(c, x, y, r, sq = 1) {
  const m = ctx.getTransform(), dens = Math.ceil((Math.hypot(m.a, m.b) || 1) * 8) / 8, P2 = CH_PAINT === 2;
  const dx = LOOK.x - x, dy = LOOK.y - y, dl = Math.max(1, Math.hypot(dx, dy)), lx = dx / dl > 0.4 ? 1 : dx / dl < -0.4 ? -1 : 0;
  const W = r * 2.8, top = r * 1.95, H = top + r * (P2 ? 1.9 : 1.15), pose = chPose(c.mood);
  const keyOf = (b, gl = lx) => `ch4|${CH_PAINT}|${c.kind}|${c.col}|${c.acc}|${c.mood}|${b}|${c.critic ? 1 : 0}${c.vip ? 1 : 0}|${r.toFixed(1)}|${gl}|${dens}|${CHAR_LW.toFixed(2)}`;
  const make = (b, gl) => chPic(keyOf(b, gl), W, H, dens, () => {
    ctx.translate(W / 2, top); const saved = [CH_STILL, CH_LOOKQ, CH_LIVE]; CH_STILL = 1; CH_LOOKQ = { x: gl, y: 0.3 }; CH_LIVE = 1;
    try { chCritter({ ...c, blink: b }, 0, 0, r, 1); } finally { [CH_STILL, CH_LOOKQ, CH_LIVE] = saved; }
  });
  const b = c.blink > 0.5 ? 1 : 0, cv = make(b, lx);
  if (chFree && chFree.length >= 6) { for (const gl of [-1, 0, 1]) for (const bb of [0, 1]) if (!chHas(keyOf(bb, gl))) make(bb, gl); make(b, lx); } // (while the pool has room)
  const mo = S().reduceMotion, breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + (c.arr || 0)) * 0.018, sv = clamp(sq, 0.7, 1.4);
  ctx.save(); ctx.translate(x, y + r); ctx.scale(sv / breathe, breathe / sv); ctx.translate(0, -r);
  ctx.drawImage(cv, -W / 2, -top, W, H);
  if (P2 && pose === 'wave') { ctx.translate(0, -r * 0.08); chArms(c, r * 0.92, pose, 'live'); }
  ctx.restore();
}
/* Anchor points for the wardrobe (claude/chef-wardrobe) to hang new accessories on. chAnchor(kind, version) gives them in
   units of the critter's r, measured from the centre passed to drawCritter (y down), for version 1 (P1, heads) or 2 (P2,
   chibis): head {x, y, rx, ry}; eyeY and eyeX (each eye's offset from the middle); mouthY; hatTop (where a hat's band sits);
   neck (under the chin: scarves, bows, collars); shoulders (P2); hands {rest, tap, wave, up, face}, each [[left], [right]]. */
const CH_ANCHOR = {
  unit: 'r',
  face: { eyeY: 0.12, eyeX: 0.37, mouthY: 0.4 }, // in the head's R, from the head's centre
  kinds: { frog: { eyeY: -0.64, eyeX: 0.44, mouthY: 0.32 }, bear: { mouthY: 0.43 }, chick: { mouthY: 0.38 }, penguin: { mouthY: 0.38 }, cloud: { eyeY: 0.1, mouthY: 0.38 }, hedgehog: { mouthY: 0.42 } },
  head: { rx: 1.05, ry: 0.97 }, hatTop: -0.82, neck: 0.95,
  p1: { R: 1, headY: 0 }, p2: { R: 0.92, headY: -0.08 }, hands: CH_HANDS,
};
function chAnchor(kind, version = CH_PAINT || 1) {
  if (CH_BODY) return bAnchor(kind, version === 'counter' ? 'counter' : 'stand'); // round 4b: the full bodies
  const A = CH_ANCHOR, v = version === 2 ? A.p2 : A.p1, f = { ...A.face, ...(A.kinds[kind] || {}) }, R = v.R, hy = v.headY;
  const pt = ([x, y]) => version === 2 ? [x * R, hy + y * R] : [x, y], hands = {};
  for (const p of ['rest', 'tap', 'wave', 'up', 'face']) hands[p] = (version === 2 ? A.hands.p2 : A.hands.p1)[p].map(pt);
  return { head: { x: 0, y: hy, rx: A.head.rx * R, ry: A.head.ry * R }, eyeY: hy + f.eyeY * R, eyeX: f.eyeX * R, mouthY: hy + f.mouthY * R,
    hatTop: hy + A.hatTop * R, neck: hy + A.neck * R, shoulders: version === 2 ? A.hands.p2.shoulder.map(pt) : null, hands };
}
/* ---------- Round 4b (?chars=b1|b2|b3): little full bodies, after the Figma concept sheets ----------
   docs/review/figma-characters: animals about two and a half heads tall with a real torso, short arms with mitten hands,
   short legs and rounded brown shoes, a snout or muzzle per animal, tiny brows, big glossy eyes with one highlight, rosy
   cheeks, the chefs in a white jacket with two gold buttons, a coloured neckerchief and apron and a tall hat, and the
   customers in their outfits (the cat's striped sweater and satchel, the frog's raincoat and boots, the penguin's scarf
   and book, the hedgehog's jacket and bag, Biscuit's bandana, the cloud's cocoa). Painted like the kitchen props.
   One proportion, b3, measured from the sheets (b1 plush and b2 storybook were dropped): a bun head about half the
   figure's height and 1.15 times wider than tall, matte fur, big eyes, a chubby pear body. Two layouts: standing (cards, the title, the chef screens: the figure fills the old critter's box,
   from the top of the head at y - r to the feet at y + 1.45r) and at the counter (kitchen guests: a bigger head, the
   upper body above the counter edge at y + r, the hands resting on it). Drawn into cached pictures like round 4. */
const CH_BV = { name: 'b3', total: 3.85, hrx: 1.06, hry: 0.88, topW: 0.5, botW: 0.86, limb: 0.33, leg: 0.3, eye: 0.17, eyeY: 0.05, eyeX: 0.42, ctr: 0.82 };
const B_LW = 0.036, B_INK = '#5a3226'; // outline width in head radii; eye and brow colour (warm dark brown, never black)
const B_CHEF_TINT = { bunny: '#e4505e', panda: '#4a7ad8', bear: '#4aa84a', chick: '#f08a2a', fox: '#9a6ad0', cat: '#2a9d96', frog: '#e4505e', penguin: '#e4a01c', hedgehog: '#4a7ad8', cloud: '#ff8fb0', dog: '#4a8ad8' };
// Fur is matte (no gloss): a soft radial, light at the top left and a warm darker rim at the bottom. Outlines are a warm
// brown of each part's own hue. Gloss is kept for the eyes, nose, shoes and buttons.
function bM(x, y, r, col) { const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y + r * 0.1, r * 1.2); g.addColorStop(0, shade(col, 0.16)); g.addColorStop(0.6, col); g.addColorStop(1, mixHex(shade(col, -0.2), '#b86a4a', 0.2)); g.__c = col; return g; }
const bStroke = col => { const h = typeof col === 'string' && /^#[0-9a-f]{6}$/i.test(col) ? col : col && col.__c || '#d8c0a8'; return mixHex(shade(h, -0.4), '#9a6244', 0.55); };
// The head: a soft bun, wider than tall (about 1.2:1 as on the sheets), domed on top, fullest at the cheeks.
const bBun = (rx, ry) => () => { ctx.beginPath(); ctx.moveTo(0, -ry);
  ctx.bezierCurveTo(rx * 0.62, -ry, rx * 0.96, -ry * 0.66, rx * 0.99, -ry * 0.08); ctx.bezierCurveTo(rx * 1.03, ry * 0.3, rx * 0.96, ry * 0.66, rx * 0.66, ry * 0.88);
  ctx.bezierCurveTo(rx * 0.42, ry * 1.02, rx * 0.2, ry * 1.0, 0, ry); ctx.bezierCurveTo(-rx * 0.2, ry * 1.0, -rx * 0.42, ry * 1.02, -rx * 0.66, ry * 0.88);
  ctx.bezierCurveTo(-rx * 0.96, ry * 0.66, -rx * 1.03, ry * 0.3, -rx * 0.99, -ry * 0.08); ctx.bezierCurveTo(-rx * 0.96, -ry * 0.66, -rx * 0.62, -ry, 0, -ry); ctx.closePath(); };
// The figure's shape in head radii, from the head's centre (y down).
function bGeo(c) {
  const V = CH_BV, k = c.kind, feet = V.total - V.hry, top = 0.6, round = k === 'penguin' || k === 'chick' || k === 'cloud';
  const leg = k === 'penguin' ? 0.12 : V.leg, bot = feet - 0.3 - leg + 0.06, bw = V.botW * (round ? 1.12 : 1), tw = V.topW * (round ? 1.15 : 1);
  return { feet, top, bot, bw, tw, limb: V.limb, sh: [[-(tw - 0.04), top + 0.22], [tw - 0.04, top + 0.22]] };
}
// What a customer wears (a chef's jacket when they wear the toque, or what the chef page picked: c.outfit).
function bOutfit(c) {
  if (c.outfit) return c.outfit;
  if (c.acc === 'chefhat') return { type: 'chef', tint: B_CHEF_TINT[c.kind] || '#e4505e' };
  if (c.acc === 'scarf' && !c.critic && !c.vip) return { type: 'scarf', tint: '#ff6a6a' };
  const pal = ['#5aa8e6', '#e4708a', '#4abfa1', '#f2a04a', '#a98ae0'], t = pal[Math.abs(c.arr | 0) % pal.length];
  return ({ cat: { type: 'sweater', tint: t }, frog: { type: 'raincoat', tint: '#f4c22e' }, penguin: { type: 'scarf', tint: '#e4505e' }, hedgehog: { type: 'jacket', tint: '#7f9a4e' },
    dog: { type: 'bandana', tint: '#4a8ad8' }, cloud: { type: 'cocoa', tint: '#9a6a4a' }, bear: { type: 'vest', tint: t }, panda: { type: 'overalls', tint: t }, bunny: { type: 'pinafore', tint: t },
    chick: { type: 'bowtie', tint: '#e4505e' }, fox: { type: 'hoodie', tint: t } })[c.kind] || { type: 'none' };
}
const bLimbCol = c => c.kind === 'panda' ? '#4a3e42' : c.kind === 'chick' ? shade(c.col, -0.04) : c.col;
// A painted part: the props' soft 3D fill and a warm outline in its own hue (in head radii: the context is scaled).
function bPaint(path, col, x, y, r, lw = B_LW) { path(); ctx.fillStyle = bM(x, y, r, col); ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = bStroke(col); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } }
const bEll = (x, y, rx, ry, rot = 0) => () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); };
function bInside(path, fn) { ctx.save(); path(); ctx.clip(); fn(); ctx.restore(); }
function bGloss(x, y, rx, ry, rot = -0.6, a = 0.42) { ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); }
// The pose's hand positions (head radii), [left, right]. ctr: the counter edge (at the counter) or null (standing).
function bHands(g, pose, ctr, hold) {
  const rest = ctr != null ? [[-g.bw * 0.7, ctr], [g.bw * 0.7, ctr]] : [[-g.bw * 0.92, g.top + 1.0], [g.bw * 0.92, g.top + 1.0]]; // standing: hands on the hips
  if (hold && pose !== 'up' && pose !== 'face') return [[-0.3, g.top + 0.62], [0.3, g.top + 0.62]];
  if (pose === 'wave') return [rest[0], [g.bw + 0.42, g.top - 0.44]];
  if (pose === 'up') return [[-(g.bw + 0.36), g.top - 0.58], [g.bw + 0.36, g.top - 0.58]];
  if (pose === 'face') return [[-0.68, 0.42], [0.68, 0.42]];
  if (pose === 'tap') return ctr != null ? [[-0.24, ctr], [0.24, ctr]] : [[-0.22, g.top + 0.72], [0.22, g.top + 0.72]];
  return rest;
}
function bTorsoPath(g) {
  const t = g.top, b = g.bot, tw = g.tw, bw = g.bw;
  return () => { ctx.beginPath(); ctx.moveTo(-tw, t + 0.2); ctx.quadraticCurveTo(-tw, t, 0, t - 0.02); ctx.quadraticCurveTo(tw, t, tw, t + 0.2);
    ctx.bezierCurveTo(bw * 1.06, t + (b - t) * 0.55, bw * 1.02, b - 0.06, bw * 0.72, b); ctx.quadraticCurveTo(0, b + 0.14, -bw * 0.72, b);
    ctx.bezierCurveTo(-bw * 1.02, b - 0.06, -bw * 1.06, t + (b - t) * 0.55, -tw, t + 0.2); ctx.closePath(); };
}
// A mitten hand (palm: the pads face us).
function bHand(c, x, y, s, palm, rot = 0) {
  const col = bLimbCol(c); ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (c.kind === 'cloud') { for (const [fx, fy, fr] of [[-0.35, 0.1, 0.6], [0.35, 0.1, 0.6], [0, -0.3, 0.66]]) bPaint(bEll(fx * s, fy * s, fr * s, fr * s), col, fx * s, fy * s, fr * s); ctx.restore(); return; }
  bPaint(bEll(0, 0, s, s * 0.9), col, 0, 0, s);
  const pad = c.kind === 'panda' ? '#9a8098' : c.kind === 'bear' || c.kind === 'hedgehog' || c.kind === 'dog' ? '#d98a7a' : c.kind === 'frog' ? shade(c.col, 0.25) : '#ff9fb8';
  ctx.fillStyle = pad;
  if (palm) { ctx.beginPath(); ctx.ellipse(0, s * 0.2, s * 0.4, s * 0.3, 0, 0, TAU); ctx.fill(); for (const [fx, fy] of [[-0.48, -0.32], [0, -0.48], [0.48, -0.32]]) { ctx.beginPath(); ctx.arc(fx * s, fy * s, s * 0.16, 0, TAU); ctx.fill(); } }
  else { ctx.strokeStyle = bStroke(col); ctx.lineWidth = B_LW * 0.7; ctx.beginPath(); for (const fx of [-0.3, 0.3]) { ctx.moveTo(fx * s, -s * 0.85); ctx.lineTo(fx * s * 0.9, -s * 0.45); } ctx.stroke(); }
  ctx.restore();
}
// One arm from the shoulder to its hand, in the outfit's sleeve; wings for the chick and penguin.
function bArm(c, g, sg, hand, sleeve, palm, rot) {
  const [sx, sy] = g.sh[sg > 0 ? 1 : 0], [hx, hy] = hand, wing = c.kind === 'chick' || c.kind === 'penguin', s = g.limb * 0.62;
  if (wing) { // a soft wing from the shoulder, its tip where the hand would be
    const col = c.kind === 'penguin' ? c.col : shade(c.col, -0.06), ang = Math.atan2(hy - sy, hx - sx), len = Math.hypot(hx - sx, hy - sy) + s * 0.6;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang - Math.PI / 2);
    bPaint(() => { ctx.beginPath(); ctx.moveTo(-s * 0.8, 0); ctx.bezierCurveTo(-s * 1.5, len * 0.45, -s * 0.9, len, 0, len); ctx.bezierCurveTo(s * 0.9, len, s * 1.5, len * 0.45, s * 0.8, 0); ctx.closePath(); }, col, 0, len * 0.4, len * 0.6);
    ctx.strokeStyle = bStroke(col); ctx.lineWidth = B_LW * 0.6; ctx.beginPath(); ctx.moveTo(-s * 0.3, len * 0.55); ctx.quadraticCurveTo(0, len * 0.75, s * 0.3, len * 0.55); ctx.stroke();
    ctx.restore(); return;
  }
  const bend = hy > sy && Math.abs(hx) < Math.abs(sx) + 0.5 ? 0.34 : 0.1, mx = (sx + hx) / 2 + sg * bend, my = (sy + hy) / 2 + 0.02, ang = Math.atan2(hy - sy, hx - sx), nx = -Math.sin(ang), ny = Math.cos(ang), w0 = g.limb * 0.62, w1 = g.limb * 0.4;
  const arm = () => { ctx.beginPath(); ctx.moveTo(sx + nx * w0, sy + ny * w0); ctx.quadraticCurveTo(mx + nx * (w0 + w1) / 2, my + ny * (w0 + w1) / 2, hx + nx * w1, hy + ny * w1);
    ctx.lineTo(hx - nx * w1, hy - ny * w1); ctx.quadraticCurveTo(mx - nx * (w0 + w1) / 2, my - ny * (w0 + w1) / 2, sx - nx * w0, sy - ny * w0); ctx.closePath(); };
  bPaint(arm, sleeve, mx, my, 0.5); // a short arm, tapered to the mitten
  if (bOutfit(c).type === 'sweater') bInside(arm, () => { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.07; for (let t = 0.25; t < 1; t += 0.3) { const qx = lerp(sx, hx, t), qy = lerp(sy, hy, t); ctx.beginPath(); ctx.moveTo(qx + nx, qy + ny); ctx.lineTo(qx - nx, qy - ny); ctx.stroke(); } });
  bHand(c, hx, hy, s, palm, rot);
}
// The outfit on the torso (clipped to it), and what hangs over it.
function bClothes(c, g, o, tp) {
  const t = g.top, b = g.bot, bw = g.bw, tint = o.tint || '#e4505e', edge = bStroke(tint);
  if (o.type === 'chef') {
    bInside(tp, () => { const jg = ctx.createLinearGradient(-bw, t, bw, b); jg.addColorStop(0, '#fffdf7'); jg.addColorStop(0.55, '#f6f2ea'); jg.addColorStop(1, '#d8dde8'); ctx.fillStyle = jg; ctx.fillRect(-2, t - 0.2, 4, 4);
      ctx.strokeStyle = 'rgba(120,134,160,.4)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0.05, t + 0.08); ctx.quadraticCurveTo(0.02, (t + b) / 2, 0.06, b); ctx.moveTo(-bw * 0.55, t + 0.3); ctx.quadraticCurveTo(-bw * 0.6, t + 0.5, -bw * 0.5, t + 0.62); ctx.stroke(); });
    tp(); ctx.lineWidth = B_LW; ctx.strokeStyle = '#9a9aac'; ctx.stroke(); // the jacket's own edge (cloth, not fur)
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 0.16, t + 0.64, 0.065, 0, TAU); ctx.fillStyle = chG(sg * 0.16, t + 0.64, 0.07, '#f2c23a'); ctx.fill(); ctx.lineWidth = B_LW * 0.5; ctx.strokeStyle = '#a8760a'; ctx.stroke(); }
    // the apron from the waist, with its pocket and ties
    const ay = t + (b - t) * 0.6, ab = b + 0.02, ap = () => { ctx.beginPath(); ctx.moveTo(-bw * 0.84, ay); ctx.lineTo(bw * 0.84, ay); ctx.quadraticCurveTo(bw * 0.92, ab - 0.16, bw * 0.8, ab); ctx.quadraticCurveTo(0, ab + 0.05, -bw * 0.8, ab); ctx.quadraticCurveTo(-bw * 0.92, ab - 0.16, -bw * 0.84, ay); ctx.closePath(); };
    bPaint(ap, tint, -0.2, ay + 0.2, 1.0);
    if (o.pattern === 1) bInside(ap, () => { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.07; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 0.2, ay); ctx.lineTo(i * 0.22, ab + 0.1); ctx.stroke(); } });
    if (o.pattern === 2) bInside(ap, () => { ctx.fillStyle = '#fff6de'; for (const yy of [ay + 0.18, ay + 0.42]) for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 0.2 + (yy > ay + 0.3 ? 0.1 : 0), yy, 0.04, 0, TAU); ctx.fill(); } });
    rr(-0.2, ay + 0.12, 0.4, 0.22, 0.06); ctx.fillStyle = shade(tint, 0.18); ctx.fill(); ctx.lineWidth = B_LW * 0.7; ctx.strokeStyle = edge; ctx.stroke();
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * (bw * 0.86), ay + 0.02, 0.09, 0.06, sg * 0.5, 0, TAU); ctx.fillStyle = tint; ctx.fill(); ctx.strokeStyle = edge; ctx.stroke(); }
  } else if (o.type === 'sweater' || o.type === 'hoodie' || o.type === 'jacket' || o.type === 'raincoat' || o.type === 'vest') {
    const coat = o.type === 'raincoat', low = coat ? b + 0.3 : b + 0.02;
    const cp = coat ? () => { ctx.beginPath(); ctx.moveTo(-g.tw - 0.02, t + 0.2); ctx.quadraticCurveTo(-g.tw, t - 0.02, 0, t - 0.04); ctx.quadraticCurveTo(g.tw, t - 0.02, g.tw + 0.02, t + 0.2); ctx.lineTo(bw * 1.1, low); ctx.quadraticCurveTo(0, low + 0.08, -bw * 1.1, low); ctx.closePath(); } : tp;
    if (o.type === 'vest') bInside(tp, () => { ctx.beginPath(); ctx.moveTo(-bw * 1.2, t - 0.1); ctx.lineTo(-0.12, t + 0.46); ctx.lineTo(0.12, t + 0.46); ctx.lineTo(bw * 1.2, t - 0.1); ctx.lineTo(bw * 1.2, b + 0.3); ctx.lineTo(-bw * 1.2, b + 0.3); ctx.closePath(); ctx.fillStyle = bM(-0.2, t + 0.4, 1.2, tint); ctx.fill(); });
    else { bPaint(cp, tint, -0.2, t + 0.4, 1.3); }
    if (o.type === 'sweater') bInside(tp, () => { ctx.fillStyle = 'rgba(255,255,255,.82)'; for (let y = t + 0.16; y < b; y += 0.3) ctx.fillRect(-2, y, 4, 0.13); });
    if (o.type === 'sweater' || o.type === 'hoodie') { ctx.beginPath(); ctx.ellipse(0, t + 0.04, g.tw * 0.62, 0.1, 0, 0, Math.PI); ctx.lineWidth = 0.09; ctx.strokeStyle = shade(tint, -0.15); ctx.stroke(); }
    if (o.type === 'hoodie') { rr(-0.26, t + 0.6, 0.52, 0.24, 0.1); ctx.fillStyle = shade(tint, -0.08); ctx.fill(); ctx.lineWidth = B_LW * 0.7; ctx.strokeStyle = edge; ctx.stroke(); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.12, t + 0.06); ctx.lineTo(sg * 0.14, t + 0.36); ctx.lineWidth = 0.04; ctx.strokeStyle = '#ffffff'; ctx.stroke(); } }
    if (o.type === 'jacket' || o.type === 'raincoat') {
      ctx.strokeStyle = edge; ctx.lineWidth = B_LW * 0.7; ctx.beginPath(); ctx.moveTo(0, t + 0.06); ctx.lineTo(0, low); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0.1, t + 0.3 + i * 0.32, 0.045, 0, TAU); ctx.fillStyle = coat ? '#c8901a' : '#5a4a2a'; ctx.fill(); }
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.02, t); ctx.lineTo(sg * 0.32, t - 0.02); ctx.lineTo(sg * 0.16, t + 0.26); ctx.closePath(); ctx.fillStyle = shade(tint, 0.12); ctx.fill(); ctx.stroke(); }
      if (coat) for (const sg of [-1, 1]) { rr(sg * 0.42 - 0.14, t + 0.86, 0.28, 0.06, 0.03); ctx.fillStyle = shade(tint, -0.12); ctx.fill(); }
    }
  } else if (o.type === 'overalls' || o.type === 'pinafore') {
    const by = t + 0.42, bp = () => { ctx.beginPath(); ctx.moveTo(-0.3, by); ctx.lineTo(0.3, by); ctx.lineTo(bw * 0.98, t + (b - t) * 0.72); ctx.quadraticCurveTo(bw * 1.02, b, bw * 0.72, b + (o.type === 'pinafore' ? 0.3 : 0.02)); ctx.quadraticCurveTo(0, b + (o.type === 'pinafore' ? 0.42 : 0.16), -bw * 0.72, b + (o.type === 'pinafore' ? 0.3 : 0.02)); ctx.quadraticCurveTo(-bw * 1.02, b, -bw * 0.98, t + (b - t) * 0.72); ctx.closePath(); };
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.24, by + 0.04); ctx.lineTo(sg * (g.tw - 0.1), t + 0.04); ctx.lineWidth = 0.12; ctx.strokeStyle = bStroke(o.tint); ctx.stroke(); ctx.lineWidth = 0.08; ctx.strokeStyle = o.tint; ctx.stroke(); }
    bPaint(bp, o.tint, -0.2, by + 0.3, 1.1);
    if (o.type === 'overalls') { rr(-0.16, by + 0.08, 0.32, 0.2, 0.05); ctx.fillStyle = shade(o.tint, 0.15); ctx.fill(); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 0.24, by + 0.06, 0.045, 0, TAU); ctx.fillStyle = '#f2c23a'; ctx.fill(); } }
    else { ctx.save(); ctx.translate(0, by + 0.22); heartPath(0, 0, 0.09); ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore(); }
  }
}
// The neck piece (over the chin's shadow, under the head's edge).
function bNeck(c, g, o) {
  const t = g.top, tint = o.tint || '#e4505e', edge = bStroke(tint);
  if (o.type === 'chef' || o.type === 'bandana') { // a neckerchief: a folded band, a knot and two tips
    bPaint(() => { ctx.beginPath(); ctx.moveTo(-g.tw * 0.86, t - 0.06); ctx.quadraticCurveTo(0, t + 0.16, g.tw * 0.86, t - 0.06); ctx.quadraticCurveTo(0, t + (o.type === 'bandana' ? 0.62 : 0.3), -g.tw * 0.86, t - 0.06); ctx.closePath(); }, tint, 0, t + 0.1, 0.5);
    if (o.type === 'bandana') { ctx.save(); ctx.translate(0, t + 0.3); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0.02, 0.05, 0, TAU); ctx.fill(); for (const [px, py] of [[-0.07, -0.05], [0, -0.08], [0.07, -0.05]]) { ctx.beginPath(); ctx.arc(px, py, 0.025, 0, TAU); ctx.fill(); } ctx.restore(); return; }
    for (const sg of [-1, 1]) bPaint(() => { ctx.beginPath(); ctx.moveTo(sg * 0.05, t + 0.16); ctx.quadraticCurveTo(sg * 0.2, t + 0.3, sg * 0.3, t + 0.46); ctx.lineTo(sg * 0.08, t + 0.42); ctx.closePath(); }, tint, sg * 0.12, t + 0.32, 0.24, B_LW * 0.8);
    bPaint(bEll(0, t + 0.14, 0.12, 0.1), shade(tint, 0.1), 0, t + 0.12, 0.12, B_LW * 0.8);
  } else if (o.type === 'scarf') {
    bPaint(() => { rr(-g.tw * 0.95, t - 0.12, g.tw * 1.9, 0.24, 0.12); }, tint, 0, t, 0.6);
    bPaint(() => { rr(0.1, t, 0.24, 1.0, 0.07); }, tint, 0.2, t + 0.5, 0.5);
    ctx.strokeStyle = shade(tint, 0.25); ctx.lineWidth = 0.04; ctx.beginPath(); for (let i = 0; i < 5; i++) { ctx.moveTo(0.12 + i * 0.05, t + 1.0); ctx.lineTo(0.12 + i * 0.05, t + 1.1); } ctx.stroke();
  } else if (o.type === 'bowtie') {
    ctx.save(); ctx.translate(0, t + 0.04); for (const sg of [-1, 1]) bPaint(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sg * 0.22, -0.12); ctx.quadraticCurveTo(sg * 0.26, 0, sg * 0.22, 0.12); ctx.closePath(); }, tint, sg * 0.12, 0, 0.2, B_LW * 0.8);
    bPaint(bEll(0, 0, 0.06, 0.06), shade(tint, 0.1), 0, 0, 0.06, B_LW * 0.8); ctx.restore();
  }
}
// The eyes: big and glossy, warm brown with one big highlight (and a small one), set where the variant puts them.
function bEye(x, y, er, mood, blink, look) {
  ctx.lineCap = 'round'; ctx.strokeStyle = B_INK; ctx.lineWidth = er * 0.42;
  if (mood === 'giggle' || (mood === 'silly')) { ctx.beginPath(); ctx.moveTo(x - er, y + er * 0.3); ctx.quadraticCurveTo(x, y - er * 1.0, x + er, y + er * 0.3); ctx.stroke(); return; }
  if (blink > 0.5) { ctx.beginPath(); ctx.moveTo(x - er, y); ctx.quadraticCurveTo(x, y + er * 0.7, x + er, y); ctx.stroke(); return; }
  const k = mood === 'wow' ? 1.14 : mood === 'sad' ? 0.94 : 1, rx = er * k, ry = er * 1.14 * k, px = x + (look?.x || 0) * er * 0.15, py = y + (mood === 'idle' ? -er * 0.12 : 0);
  const gr = ctx.createRadialGradient(px, py + ry * 0.45, rx * 0.1, px, py + ry * 0.1, ry * 1.1); gr.addColorStop(0, '#8a5a3a'); gr.addColorStop(0.5, '#3e2418'); gr.addColorStop(1, '#22120c');
  ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, TAU); ctx.fillStyle = gr; ctx.fill();
  ctx.beginPath(); ctx.ellipse(px, py, rx * 1.04, ry * 1.04, 0, 1.12 * Math.PI, 1.88 * Math.PI); ctx.strokeStyle = '#2a160e'; ctx.lineWidth = er * 0.2; ctx.stroke(); // the upper lid
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px + rx * 0.3, py - ry * 0.34, rx * 0.4, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(px - rx * 0.32, py + ry * 0.38, rx * 0.15, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  if (mood === 'sad') { const tx = x + er * 0.9, ty = y + er * 1.3; ctx.beginPath(); ctx.moveTo(tx, ty - er * 0.5); ctx.quadraticCurveTo(tx + er * 0.36, ty, tx, ty + er * 0.3); ctx.quadraticCurveTo(tx - er * 0.36, ty, tx, ty - er * 0.5); ctx.fillStyle = '#9fd3ff'; ctx.fill(); }
}
// The face: eyes, tiny brows, cheeks, the nose or beak and the mouth by mood. o: the kind's placement.
function bFace(c, V, o, look) {
  const mood = c.mood, er = V.eye * (o.er || 1), ex = (o.ex ?? V.eyeX), ey = (o.ey ?? V.eyeY), my = o.my ?? 0.44, ny = o.ny ?? 0.3;
  for (const sg of [-1, 1]) chBlushB(sg * (ex + 0.23), ey + 0.4, 0.15, 0.11, c.blush);
  for (const sg of [-1, 1]) bEye(sg * ex, ey, er, mood, c.blink, look);
  // tiny brows that tell the feeling
  ctx.strokeStyle = o.brow || mixHex(shade(c.col, -0.5), B_INK, 0.5); ctx.lineWidth = 0.035; ctx.lineCap = 'round';
  for (const sg of [-1, 1]) { const bx = sg * ex, by = ey - er * 1.75 - (mood === 'wow' ? 0.06 : 0); ctx.beginPath();
    if (mood === 'sad') { ctx.moveTo(bx - sg * 0.1, by - 0.06); ctx.lineTo(bx + sg * 0.08, by + 0.03); }
    else { ctx.moveTo(bx - 0.055, by + 0.015); ctx.quadraticCurveTo(bx, by - 0.025, bx + 0.055, by + 0.015); } ctx.stroke(); }
  if (o.beak) { const open = mood === 'happy' || mood === 'giggle' || mood === 'wow';
    bPaint(() => { ctx.beginPath(); ctx.moveTo(-0.14, ny); ctx.quadraticCurveTo(0, ny - 0.14, 0.14, ny); ctx.quadraticCurveTo(0, ny + 0.06, -0.14, ny); ctx.closePath(); }, '#ffa63a', 0, ny - 0.04, 0.15, B_LW * 0.8);
    if (open) bPaint(() => { ctx.beginPath(); ctx.moveTo(-0.11, ny + 0.03); ctx.quadraticCurveTo(0, ny + 0.17, 0.11, ny + 0.03); ctx.closePath(); }, '#ff7a3a', 0, ny + 0.08, 0.1, B_LW * 0.7);
    return; }
  if (o.nose) { bPaint(() => { ctx.beginPath(); ctx.moveTo(-o.ns, ny - o.ns * 0.4); ctx.quadraticCurveTo(0, ny - o.ns * 0.9, o.ns, ny - o.ns * 0.4); ctx.quadraticCurveTo(0, ny + o.ns * 0.9, -o.ns, ny - o.ns * 0.4); ctx.closePath(); }, o.nose, 0, ny - 0.02, o.ns, 0);
    bGloss(-o.ns * 0.25, ny - o.ns * 0.35, o.ns * 0.35, o.ns * 0.18, -0.3, 0.8);
    ctx.strokeStyle = B_INK; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, ny + o.ns * 0.5); ctx.lineTo(0, my - 0.03); ctx.stroke(); }
  ctx.strokeStyle = B_INK; ctx.lineWidth = 0.04; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const w = (o.wide ? 0.2 : 0.1);
  if (mood === 'happy' || mood === 'giggle' || (o.wide && mood !== 'sad' && mood !== 'wow')) { const k = mood === 'giggle' ? 1.3 : 1, mp = () => { ctx.beginPath(); ctx.moveTo(-w * k, my - 0.02); ctx.quadraticCurveTo(0, my + 0.17 * k, w * k, my - 0.02); ctx.closePath(); };
    mp(); ctx.fillStyle = '#a8384a'; ctx.fill(); bInside(mp, () => { ctx.beginPath(); ctx.ellipse(0, my + 0.13 * k, w * 0.7 * k, 0.07 * k, 0, 0, TAU); ctx.fillStyle = '#ff8aa0'; ctx.fill(); }); mp(); ctx.stroke(); }
  else if (mood === 'wow') { ctx.beginPath(); ctx.ellipse(0, my + 0.04, 0.05, 0.065, 0, 0, TAU); ctx.fillStyle = '#a8384a'; ctx.fill(); ctx.stroke(); }
  else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, my + 0.1, w * 0.7, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-w * 0.5, my - 0.01, w * 0.5, 0.15 * Math.PI, 0.9 * Math.PI); ctx.moveTo(w, my - 0.01); ctx.arc(w * 0.5, my - 0.01, w * 0.5, 0.1 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (mood === 'silly') { ctx.beginPath(); ctx.ellipse(0.04, my + 0.07, 0.05, 0.06, 0, 0, TAU); ctx.fillStyle = '#ff8aa0'; ctx.fill(); } }
}
function chBlushB(x, y, rx, ry, col = '#ff7896') { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 1.3); g.addColorStop(0, hexA(col, 0.55)); g.addColorStop(0.6, hexA(col, 0.28)); g.addColorStop(1, hexA(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx * 1.3, 0, TAU); ctx.fill(); ctx.restore(); }
// The head: ears, the head itself with its shading and gloss, the kind's markings and snout, then the face.
function bHead(c, V, look) {
  const k = c.kind, col = c.col, rx = V.hrx, ry = V.hry, hp = bBun(rx, ry), o = {};
  const ear = (x, y, ex, ey, rot, inner) => { bPaint(bEll(x, y, ex, ey, rot), col, x, y, Math.max(ex, ey)); if (inner) { ctx.beginPath(); ctx.ellipse(x, y + ey * 0.1, ex * 0.5, ey * 0.68, rot, 0, TAU); ctx.fillStyle = vgrad(y - ey, y + ey, '#ffdbe6', '#ff9ab8'); ctx.fill(); } };
  const point = (sg, h, inner, tip) => { const P = () => { ctx.beginPath(); ctx.moveTo(sg * 0.2, -ry * 0.82); ctx.quadraticCurveTo(sg * 0.5, -ry - h * 0.9, sg * 0.72, -ry - h); ctx.quadraticCurveTo(sg * 0.96, -ry * 0.6, sg * 0.9, -ry * 0.3); ctx.closePath(); };
    bPaint(P, col, sg * 0.6, -ry - h * 0.4, 0.5);
    if (tip) bInside(P, () => { ctx.beginPath(); ctx.arc(sg * 0.72, -ry - h, h * 0.42, 0, TAU); ctx.fillStyle = tip; ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(sg * 0.34, -ry * 0.78); ctx.quadraticCurveTo(sg * 0.56, -ry - h * 0.6, sg * 0.7, -ry - h * 0.72); ctx.lineTo(sg * 0.78, -ry * 0.48); ctx.closePath(); ctx.fillStyle = vgrad(-ry - h, -ry * 0.4, inner, shade(inner, -0.12)); ctx.fill(); };
  // behind the head
  if (k === 'bunny') for (const sg of [-1, 1]) ear(sg * 0.34, -ry - 0.62, 0.25, 0.72, sg * 0.14, true);
  else if (k === 'bear') for (const sg of [-1, 1]) { ear(sg * 0.78, -ry * 0.72, 0.33, 0.33, 0, false); ctx.beginPath(); ctx.arc(sg * 0.78, -ry * 0.7, 0.18, 0, TAU); ctx.fillStyle = vgrad(-ry, -ry * 0.5, shade(col, 0.5), shade(col, 0.25)); ctx.fill(); }
  else if (k === 'panda') for (const sg of [-1, 1]) bPaint(bEll(sg * 0.78, -ry * 0.72, 0.32, 0.32), '#4a3e42', sg * 0.78, -ry * 0.72, 0.32);
  else if (k === 'cat') for (const sg of [-1, 1]) point(sg, 0.42, '#ffbfd0');
  else if (k === 'fox') for (const sg of [-1, 1]) point(sg, 0.74, '#fff0e0', '#5a3a32');
  else if (k === 'hedgehog') { ctx.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const a = Math.PI * (0.9 + i / n * 1.2), rr0 = i % 2 ? 1.04 : 1.38; ctx.lineTo(Math.cos(a) * rx * rr0, Math.sin(a) * ry * rr0 + 0.05); } ctx.closePath(); bPaint(() => {}, shade(col, -0.32), 0, -0.3, 1.4); for (const sg of [-1, 1]) ear(sg * 0.62, -ry * 0.68, 0.18, 0.17, 0, true); }
  else if (k === 'dog') { /* floppy ears go in front */ }
  else if (k === 'chick') { ctx.save(); ctx.translate(0, -ry * 0.94); [[-0.14, -0.5], [0, 0], [0.14, 0.5]].forEach(([fx, a]) => { ctx.save(); ctx.translate(fx, 0); ctx.rotate(a); bPaint(bEll(0, -0.16, 0.08, 0.2), shade(col, -0.04), 0, -0.16, 0.2, B_LW * 0.8); ctx.restore(); }); ctx.restore(); }
  else if (k === 'frog') { for (const sg of [-1, 1]) bPaint(bEll(sg * 0.46, -ry * 0.8, 0.36, 0.34), col, sg * 0.46, -ry * 0.8, 0.36); }
  // the head
  let head = hp; if (k === 'frog') head = bEll(0, 0.04, rx * 1.12, ry * 0.88); if (k === 'cloud') head = () => { ctx.beginPath(); for (const [px, py, pr] of [[0, 0.08, 0.84], [-0.66, 0.26, 0.46], [0.66, 0.26, 0.46], [-0.58, -0.2, 0.42], [0.58, -0.22, 0.44], [-0.28, -0.56, 0.44], [0.26, -0.6, 0.46], [0, 0.56, 0.5], [-0.42, 0.58, 0.4], [0.42, 0.58, 0.4]]) { ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, TAU); } };
  if (k === 'cloud') { ctx.lineWidth = B_LW * 2; ctx.strokeStyle = bStroke(col); head(); ctx.stroke(); for (const [px, py, pr] of [[0, 0.08, 0.84], [-0.66, 0.26, 0.46], [0.66, 0.26, 0.46], [-0.58, -0.2, 0.42], [0.58, -0.22, 0.44], [-0.28, -0.56, 0.44], [0.26, -0.6, 0.46], [0, 0.56, 0.5], [-0.42, 0.58, 0.4], [0.42, 0.58, 0.4]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fillStyle = bM(px, py, pr, col); ctx.fill(); } }
  else { head(); ctx.fillStyle = bM(0, 0, 1.05, col); ctx.fill(); }
  bInside(head, () => {
    ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.ellipse(0, 1.0, 1.2, 0.5, 0, 0, TAU); ctx.fillStyle = mixHex(shade(col, -0.4), '#c06048', 0.3); ctx.fill(); ctx.globalAlpha = 1;
    if (k === 'fox') { ctx.beginPath(); ctx.moveTo(-1.3, 0.12); ctx.quadraticCurveTo(-0.5, 0.1, -0.12, 0.34); ctx.quadraticCurveTo(0, 0.28, 0.12, 0.34); ctx.quadraticCurveTo(0.5, 0.1, 1.3, 0.12); ctx.lineTo(1.3, 1.3); ctx.lineTo(-1.3, 1.3); ctx.closePath(); ctx.fillStyle = vgrad(0, 1, '#fffaf2', '#ffe2cc'); ctx.fill(); }
    if (k === 'penguin') { ctx.beginPath(); ctx.moveTo(0, -0.34); ctx.bezierCurveTo(0.5, -0.72, 1.0, -0.1, 0.76, 0.44); ctx.quadraticCurveTo(0.44, 0.92, 0, 0.92); ctx.quadraticCurveTo(-0.44, 0.92, -0.76, 0.44); ctx.bezierCurveTo(-1.0, -0.1, -0.5, -0.72, 0, -0.34); ctx.fillStyle = vgrad(-0.4, 0.9, '#ffffff', '#e8ecf6'); ctx.fill(); }
    if (k === 'hedgehog') { ctx.beginPath(); ctx.ellipse(0, 0.14, 0.92, 0.8, 0, 0, TAU); ctx.fillStyle = vgrad(-0.5, 0.9, '#f6e2c8', '#e8c8a4'); ctx.fill(); }
    if (k === 'dog') { ctx.beginPath(); ctx.moveTo(-0.14, -ry); ctx.quadraticCurveTo(-0.1, -0.2, -0.42, 0.2); ctx.quadraticCurveTo(0, 0.9, 0.42, 0.2); ctx.quadraticCurveTo(0.1, -0.2, 0.14, -ry); ctx.closePath(); ctx.fillStyle = vgrad(-1, 0.8, '#fffaf0', '#fbe6c8'); ctx.fill(); }
    if (k === 'cat') { ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 0.08; ctx.lineCap = 'round'; ctx.beginPath(); for (const sx of [-0.2, 0, 0.2]) { ctx.moveTo(sx, -ry); ctx.quadraticCurveTo(sx * 1.1, -ry * 0.78, sx, -ry * 0.6); } for (const sg of [-1, 1]) for (const yy of [0.02, 0.18]) { ctx.moveTo(sg * rx, yy); ctx.lineTo(sg * rx * 0.8, yy + 0.04); } ctx.stroke(); }
    if (k === 'panda') for (const sg of [-1, 1]) { const e = V.eye; ctx.save(); ctx.translate(sg * V.eyeX, V.eyeY + 0.03); ctx.rotate(-sg * 0.5); ctx.beginPath(); ctx.moveTo(0, -e * 1.5); ctx.bezierCurveTo(e * 1.75, -e * 1.5, e * 1.55, e * 1.3, 0, e * 2.3); ctx.bezierCurveTo(-e * 1.55, e * 1.3, -e * 1.75, -e * 1.5, 0, -e * 1.5); ctx.fillStyle = '#4a3e42'; ctx.fill(); ctx.restore(); } // tilted teardrops around the eyes
    // a faint tuft at the crown (no gloss on fur)
    if (!['frog', 'penguin', 'cloud', 'chick', 'hedgehog'].includes(k)) { ctx.strokeStyle = shade(col, -0.16); ctx.lineWidth = 0.03; ctx.lineCap = 'round'; ctx.beginPath(); for (const kk of [-1, 0, 1]) { ctx.moveTo(kk * 0.07, -ry + 0.02); ctx.quadraticCurveTo(kk * 0.09, -ry + 0.1, kk * 0.06 + 0.02, -ry + 0.16); } ctx.stroke(); }
  });
  if (k !== 'cloud') { head(); ctx.lineWidth = B_LW; ctx.strokeStyle = bStroke(col); ctx.stroke(); }
  // fur strokes at the cheeks and jaw
  if (!['frog', 'penguin', 'cloud'].includes(k)) { ctx.save(); ctx.strokeStyle = mixHex(shade(col, -0.2), '#c08060', 0.2); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.03; ctx.beginPath();
    for (const a of [0.1, 0.22, 0.78, 0.9, 1.06, 1.94]) { const t = a * Math.PI, ux = Math.cos(t), uy = Math.sin(t); ctx.moveTo(ux * rx * 0.97, uy * ry * 0.97); ctx.quadraticCurveTo(ux * rx * 0.9, uy * ry * 0.93, ux * rx * 0.84, uy * ry * 0.86 + 0.03); } ctx.stroke(); ctx.restore(); }
  // snouts and muzzles
  if (k === 'bear') { bPaint(bEll(0, 0.38, 0.42, 0.3), '#f4d4a4', 0, 0.34, 0.42, B_LW * 0.7); Object.assign(o, { nose: '#4a2a20', ns: 0.09, ny: 0.27, my: 0.46 }); }
  else if (k === 'dog') { bPaint(bEll(0, 0.38, 0.38, 0.28), '#fff3de', 0, 0.34, 0.38, B_LW * 0.6); Object.assign(o, { nose: '#4a2a20', ns: 0.1, ny: 0.27, my: 0.47 }); }
  else if (k === 'cat') { bPaint(bEll(0, 0.37, 0.34, 0.24), '#fff4e6', 0, 0.33, 0.34, B_LW * 0.5); Object.assign(o, { nose: '#ff8fab', ns: 0.065, ny: 0.27, my: 0.44 }); }
  else if (k === 'fox') Object.assign(o, { nose: '#4a2a20', ns: 0.08, ny: 0.28, my: 0.45 });
  else if (k === 'panda') Object.assign(o, { nose: '#3a3034', ns: 0.09, ny: 0.27, my: 0.45 });
  else if (k === 'bunny') { for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 0.2, 0.4, 0.28, 0.22, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); } Object.assign(o, { nose: '#ff8fab', ns: 0.065, ny: 0.27, my: 0.43 }); }
  else if (k === 'hedgehog') Object.assign(o, { nose: '#4a2a20', ns: 0.09, ny: 0.28, my: 0.46 });
  else if (k === 'chick' || k === 'penguin') Object.assign(o, { beak: true, ny: 0.3 });
  else if (k === 'frog') Object.assign(o, { ey: -ry * 0.8, ex: 0.46, er: 0.95, my: 0.3, wide: true });
  else if (k === 'cloud') Object.assign(o, { my: 0.36 });
  if (k === 'panda') o.brow = '#5a4a50';
  if (k === 'cat') { ctx.strokeStyle = 'rgba(120,70,60,.45)'; ctx.lineWidth = 0.025; for (const sg of [-1, 1]) for (const kk of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.3, 0.38 + kk * 0.04); ctx.lineTo(sg * 0.62, 0.34 + kk * 0.1); ctx.stroke(); } }
  bFace(c, V, o, look);
  if (k === 'dog') for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * 0.86, -ry * 0.72); ctx.rotate(sg * 0.32); bPaint(bEll(sg * 0.06, 0.4, 0.22, 0.5), shade(col, -0.16), 0, 0.3, 0.5); ctx.restore(); }
}
// The chef's tall toque, in head radii.
function bToque() {
  ctx.save(); ctx.translate(0.06, -0.8); ctx.rotate(0.06); ctx.scale(0.8, 0.84);
  const puff = [[-0.32, -0.42, 0.3], [0, -0.56, 0.36], [0.32, -0.42, 0.3]];
  ctx.beginPath(); for (const [px, py, pr] of puff) { ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, TAU); } ctx.rect(-0.46, -0.44, 0.92, 0.36); ctx.fillStyle = bM(-0.1, -0.5, 0.7, '#ffffff'); ctx.lineWidth = B_LW; ctx.strokeStyle = '#c4b0a6'; ctx.stroke(); ctx.fill();
  ctx.strokeStyle = '#e2d6ce'; ctx.lineWidth = 0.035; ctx.beginPath(); for (const px of [-0.16, 0.16]) { ctx.moveTo(px, -0.58); ctx.quadraticCurveTo(px * 1.1, -0.4, px, -0.2); } ctx.stroke();
  rr(-0.5, -0.2, 1.0, 0.24, 0.1); ctx.fillStyle = vgrad(-0.2, 0.04, '#ffffff', '#ece2da'); ctx.fill(); ctx.lineWidth = B_LW; ctx.strokeStyle = '#c4b0a6'; ctx.stroke();
  ctx.restore();
}
// Things held: the cloud's cocoa, the penguin's book.
function bHeld(c, g, o, hands) {
  if (o.type === 'cocoa') { const [x, y] = [0, (hands[0][1] + hands[1][1]) / 2 - 0.08]; rr(x - 0.22, y - 0.2, 0.44, 0.38, 0.08); ctx.fillStyle = bM(x - 0.05, y, 0.3, '#9a6a4a'); ctx.fill(); ctx.lineWidth = B_LW; ctx.strokeStyle = '#5a3a2a'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 0.2, 0.2, 0.06, 0, 0, TAU); ctx.fillStyle = '#fff6e8'; ctx.fill(); ctx.save(); ctx.translate(x, y + 0.02); heartPath(0, 0, 0.07); ctx.fillStyle = '#f6d8b8'; ctx.fill(); ctx.restore(); }
  if (o.type === 'scarf' && c.kind === 'penguin') { const [x, y] = hands[0]; ctx.save(); ctx.translate(x + 0.1, y - 0.1); ctx.rotate(-0.12); rr(-0.18, -0.26, 0.36, 0.5, 0.05); ctx.fillStyle = bM(0, -0.1, 0.4, '#b07a4a'); ctx.fill(); ctx.lineWidth = B_LW; ctx.strokeStyle = '#6a4228'; ctx.stroke(); ctx.restore(); }
}
// The whole figure at the head's centre, in head radii. layout 'stand' or 'counter' (ctr: the counter edge); part: 'all',
// 'still' (all but the waving arm) or 'live' (only the waving arm).
function bFigure(c, layout, ctr, part, look) {
  const V = CH_BV, g = bGeo(c), o = bOutfit(c), pose = chPose(c.mood), hold = o.type === 'cocoa' || (o.type === 'scarf' && c.kind === 'penguin' && layout === 'stand');
  const hands = bHands(g, pose, layout === 'counter' ? ctr : null, hold), live = pose === 'wave', sleeve = o.type === 'chef' ? '#f6f3ee' : ['sweater', 'hoodie', 'jacket', 'raincoat'].includes(o.type) ? o.tint : bLimbCol(c);
  const palm = i => pose === 'up' || (pose === 'wave' && i === 1);
  const rotOf = i => pose === 'wave' && i === 1 ? (S().reduceMotion || CH_STILL ? 0.25 : 0.25 + Math.sin(T * 7 + (c.arr || 0)) * 0.4) : pose === 'up' ? (i ? 0.35 : -0.35) : pose === 'face' ? (i ? -0.45 : 0.45) : 0;
  if (part === 'live') { if (live) bArm(c, g, 1, hands[1], sleeve, true, rotOf(1)); return; }
  const tp = bTorsoPath(g), stand = layout === 'stand';
  if (stand && !c.noShadow) { ctx.save(); ctx.translate(0, g.feet); ctx.scale(1, 0.18); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.1); q.addColorStop(0, 'rgba(110,60,40,.3)'); q.addColorStop(1, 'rgba(110,60,40,0)'); ctx.beginPath(); ctx.arc(0, 0, 1.1, 0, TAU); ctx.fillStyle = q; ctx.fill(); ctx.restore(); } // a soft shadow under the feet
  // tails, behind (hidden at the counter, where they'd poke up beside it)
  if (stand) {
  if (c.kind === 'fox') bPaint(() => { ctx.beginPath(); ctx.moveTo(g.bw * 0.5, g.bot - 0.2); ctx.bezierCurveTo(g.bw + 0.9, g.bot - 0.1, g.bw + 0.9, g.top - 0.1, g.bw + 0.5, g.top + 0.1); ctx.bezierCurveTo(g.bw + 0.5, g.top + 0.5, g.bw + 0.2, g.bot - 0.5, g.bw * 0.5, g.bot - 0.2); ctx.closePath(); }, c.col, g.bw + 0.5, g.bot - 0.6, 0.6);
  if (c.kind === 'fox') { ctx.beginPath(); ctx.ellipse(g.bw + 0.52, g.top + 0.2, 0.16, 0.12, -0.5, 0, TAU); ctx.fillStyle = '#fffaf2'; ctx.fill(); }
  if (c.kind === 'cat') { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-g.bw * 0.6, g.bot - 0.12); ctx.quadraticCurveTo(-g.bw - 0.7, g.bot - 0.1, -g.bw - 0.5, g.top + 0.3); ctx.lineWidth = 0.2 + B_LW * 2; ctx.strokeStyle = bStroke(c.col); ctx.stroke(); ctx.lineWidth = 0.2; ctx.strokeStyle = bM(-g.bw - 0.4, g.bot - 0.4, 0.6, c.col); ctx.stroke(); ctx.setLineDash([0.08, 0.16]); ctx.strokeStyle = shade(c.col, -0.28); ctx.stroke(); ctx.setLineDash([]); }
  if (c.kind === 'dog') { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(g.bw * 0.6, g.bot - 0.12); ctx.quadraticCurveTo(g.bw + 0.4, g.bot - 0.1, g.bw + 0.36, g.bot - 0.6); ctx.lineWidth = 0.16 + B_LW * 2; ctx.strokeStyle = bStroke(c.col); ctx.stroke(); ctx.lineWidth = 0.16; ctx.strokeStyle = c.col; ctx.stroke(); }
  if (c.kind === 'bunny') bPaint(bEll(-g.bw * 0.95, g.bot - 0.22, 0.17, 0.16), c.col, -g.bw * 0.95, g.bot - 0.22, 0.17);
  }
  // legs and shoes (the frog's boots, the penguin's feet)
  if (stand) for (const sg of [-1, 1]) {
    const lx = sg * g.bw * 0.42, k = c.kind;
    if (k !== 'penguin') { rr(lx - g.limb * 0.55, g.bot - 0.2, g.limb * 1.1, g.feet - g.bot + 0.02, g.limb * 0.5); ctx.fillStyle = bM(lx, g.bot, 0.5, k === 'frog' ? c.col : bLimbCol(c)); ctx.fill(); ctx.lineWidth = B_LW; ctx.strokeStyle = bStroke(bLimbCol(c)); ctx.stroke(); }
    if (k === 'frog') { rr(lx - g.limb * 0.7, g.feet - 0.42, g.limb * 1.4, 0.44, 0.1); ctx.fillStyle = bM(lx, g.feet - 0.3, 0.4, '#f4c22e'); ctx.fill(); ctx.lineWidth = B_LW; ctx.strokeStyle = bStroke('#f4c22e'); ctx.stroke(); ctx.beginPath(); ctx.ellipse(lx + sg * 0.05, g.feet - 0.04, g.limb * 0.85, 0.1, 0, 0, TAU); ctx.fillStyle = '#e8a81e'; ctx.fill(); ctx.stroke(); }
    else if (k === 'penguin') bPaint(bEll(lx + sg * 0.08, g.feet - 0.06, 0.26, 0.1), '#ffa63a', lx, g.feet - 0.08, 0.26);
    else { bPaint(bEll(lx + sg * 0.05, g.feet - 0.13, g.limb * 0.95, 0.17), '#8a5634', lx, g.feet - 0.16, 0.3); bGloss(lx + sg * 0.05 - 0.08, g.feet - 0.2, 0.1, 0.035, -0.2, 0.5); }
  }
  if (o.type === 'raincoat') { rr(-g.bw * 1.12, g.top + 0.12, g.bw * 2.24, 1.0, 0.18); ctx.fillStyle = bM(-0.3, g.top + 0.4, 1.2, '#d0623a'); ctx.fill(); ctx.lineWidth = B_LW; ctx.strokeStyle = bStroke('#d0623a'); ctx.stroke(); } // the frog's backpack
  // the torso, painted, with the soft shade under the head and the outfit on it
  if (c.kind === 'penguin') { bPaint(tp, c.col, -0.1, g.top + 0.5, 1.2); bInside(tp, () => { ctx.beginPath(); ctx.ellipse(0, (g.top + g.bot) / 2 + 0.1, g.bw * 0.66, (g.bot - g.top) * 0.5, 0, 0, TAU); ctx.fillStyle = vgrad(g.top, g.bot, '#ffffff', '#e8ecf6'); ctx.fill(); }); }
  else if (c.kind === 'cloud') { ctx.beginPath(); for (const [px, py, pr] of [[0, (g.top + g.bot) / 2, g.bw * 0.92], [-g.bw * 0.72, (g.top + g.bot) / 2 + 0.12, g.bw * 0.5], [g.bw * 0.72, (g.top + g.bot) / 2 + 0.12, g.bw * 0.5]]) { ctx.moveTo(px + pr, py); ctx.arc(px, py, pr, 0, TAU); } ctx.lineWidth = B_LW * 2; ctx.strokeStyle = bStroke(c.col); ctx.stroke(); for (const [px, py, pr] of [[0, (g.top + g.bot) / 2, g.bw * 0.92], [-g.bw * 0.72, (g.top + g.bot) / 2 + 0.12, g.bw * 0.5], [g.bw * 0.72, (g.top + g.bot) / 2 + 0.12, g.bw * 0.5]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fillStyle = bM(px, py, pr, c.col); ctx.fill(); } }
  else { bPaint(tp, c.col, -0.1, g.top + 0.5, 1.2); if (['bear', 'bunny', 'dog', 'fox', 'hedgehog', 'cat'].includes(c.kind)) bInside(tp, () => { ctx.beginPath(); ctx.ellipse(0, g.bot - 0.3, g.bw * 0.55, (g.bot - g.top) * 0.4, 0, 0, TAU); ctx.fillStyle = vgrad(g.top, g.bot, shade(c.col, 0.42), shade(c.col, 0.3)); ctx.fill(); }); }
  bClothes(c, g, o, tp);
  bInside(tp, () => { ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.ellipse(0, g.top - 0.02, g.tw * 1.1, 0.22, 0, 0, TAU); ctx.fillStyle = mixHex(shade(c.col, -0.45), '#a04a30', 0.3); ctx.fill(); ctx.globalAlpha = 1; });
  if (o.type === 'jacket' || (o.type === 'sweater' && layout === 'stand')) { // a satchel on a strap across the chest
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(g.tw * 0.8, g.top + 0.04); ctx.lineTo(-g.bw * 0.6, g.bot - 0.3); ctx.lineWidth = 0.09; ctx.strokeStyle = '#6a4228'; ctx.stroke(); ctx.lineWidth = 0.05; ctx.strokeStyle = '#9a6a44'; ctx.stroke();
    rr(-g.bw * 0.95, g.bot - 0.42, 0.42, 0.34, 0.06); ctx.fillStyle = bM(-g.bw * 0.8, g.bot - 0.3, 0.3, '#9a6a44'); ctx.fill(); ctx.lineWidth = B_LW; ctx.strokeStyle = '#5a3a24'; ctx.stroke();
    rr(-g.bw * 0.95, g.bot - 0.42, 0.42, 0.14, 0.05); ctx.fillStyle = '#7a4e30'; ctx.fill(); ctx.stroke(); }
  if (o.type === 'raincoat') for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * g.tw * 0.7, g.top + 0.02); ctx.quadraticCurveTo(sg * g.bw * 0.72, g.top + 0.5, sg * g.bw * 0.8, g.top + 0.98); ctx.lineWidth = 0.1; ctx.strokeStyle = bStroke('#d0623a'); ctx.stroke(); ctx.lineWidth = 0.065; ctx.strokeStyle = '#d0623a'; ctx.stroke(); }
  // arms (those that hold the face go over it, below)
  const armsLater = pose === 'face';
  if (!armsLater) for (const i of [0, 1]) { if (part === 'still' && live && i === 1) continue; bArm(c, g, i ? 1 : -1, hands[i], sleeve, palm(i), rotOf(i)); }
  if (hold) bHeld(c, g, o, hands);
  bHead(c, V, look);
  ctx.save(); ctx.translate(0, 0.14); bNeck(c, g, o); ctx.restore(); // the neck piece over the chin's edge, as on the sheets
  if (c.acc === 'chefhat' && !c.critic && !c.vip && c.kind !== 'frog') bToque();
  if (armsLater) for (const i of [0, 1]) bArm(c, g, i ? 1 : -1, hands[i], sleeve, false, rotOf(i));
}
// Where the figure goes for a critter drawn at (x, y) with radius r: its head radius H and head centre, in px.
function bPlace(c, x, y, r) {
  const V = CH_BV, counter = c.hopT === undefined && (c.state !== undefined || (r <= 30 && !c.full)); // small ones (badges, avatars) show from the waist up
  if (counter) { const H = r * V.ctr; return { H, hx: x, hy: y - r * 0.86 + V.hry * H, layout: 'counter', ctr: (y + r + 2 - (y - r * 0.86 + V.hry * H)) / H }; }
  const H = r * 2.45 / V.total; return { H, hx: x, hy: y - r + V.hry * H, layout: 'stand', ctr: null };
}
// The figure from its cached picture (the pool from round 4), with breathing and squash; the waving arm drawn live.
function bodyCritter(c, x, y, r, sq = 1) {
  const m = ctx.getTransform(), dens = Math.ceil((Math.hypot(m.a, m.b) || 1) * 8) / 8, p = bPlace(c, x, y, r), H = p.H;
  const dx = LOOK.x - x, dy = LOOK.y - y, dl = Math.max(1, Math.hypot(dx, dy)), lx = dx / dl > 0.4 ? 1 : dx / dl < -0.4 ? -1 : 0, o = bOutfit(c);
  const W = r * 3.0, top = r * 2.0, Hh = top + (p.layout === 'counter' ? r * 1.2 : r * 1.75);
  const keyOf = (b, gl) => `chb|${CH_BODY}|${c.kind}|${c.col}|${c.acc}|${c.mood}|${b}|${c.critic ? 1 : 0}${c.vip ? 1 : 0}|${o.type}|${o.tint}|${o.pattern || 0}|${c.blush || ''}|${c.noShadow ? 1 : 0}|${p.layout}|${r.toFixed(1)}|${gl}|${dens}`;
  const make = (b, gl) => chPic(keyOf(b, gl), W, Hh, dens, () => {
    const saved = [CH_STILL, CHAR_LW]; CH_STILL = 1;
    try { ctx.translate(W / 2, top + (p.hy - y)); ctx.scale(H, H); CHAR_LW = B_LW; bFigure({ ...c, blink: b }, p.layout, p.ctr, 'still', { x: gl, y: 0 });
      ctx.setTransform(1, 0, 0, 1, 0, 0); const d = dens; ctx.scale(d, d); ctx.translate(W / 2, top + (p.hy - y)); CHAR_LW = saved[1];
      if ((c.acc !== 'chefhat' && c.acc !== 'scarf') || c.critic || c.vip) { ctx.save(); critterAcc(c, H * 0.98); ctx.restore(); } }
    finally { [CH_STILL, CHAR_LW] = saved; }
  });
  const b = c.blink > 0.5 ? 1 : 0, cv = make(b, lx);
  if (chFree && chFree.length >= 6) { for (const gl of [-1, 0, 1]) for (const bb of [0, 1]) if (!chHas(keyOf(bb, gl))) make(bb, gl); make(b, lx); }
  const mo = S().reduceMotion, breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + (c.arr || 0)) * 0.015, sv = clamp(sq, 0.7, 1.4), base = p.layout === 'counter' ? y + r : y + r * 1.45;
  ctx.save(); ctx.translate(x, base); ctx.scale(sv / breathe, breathe / sv); ctx.translate(0, y - base);
  ctx.drawImage(cv, -W / 2, -top, W, Hh);
  if (chPose(c.mood) === 'wave') { ctx.translate(0, p.hy - y); ctx.scale(H, H); const lw = CHAR_LW; CHAR_LW = B_LW; bFigure(c, p.layout, p.ctr, 'live'); CHAR_LW = lw; }
  ctx.restore();
}
// At the counter the resting and tapping hands sit on its edge, over it (drawn after the counter's front).
function bodyPaws(c, x, y, r, lift = 0) {
  const p = bPlace({ ...c, state: c.state || 'wait' }, x, y, r), g = bGeo(c), pose = lift > 0 ? 'eat' : chPose(c.mood), H = p.H;
  if (!['rest', 'tap', 'eat'].includes(pose) || bOutfit(c).type === 'cocoa') return;
  const mo = S().reduceMotion, t = T + (c.arr || 0) * 0.7;
  ctx.save(); ctx.translate(x, p.hy); ctx.scale(H, H); const lw = CHAR_LW; CHAR_LW = B_LW;
  for (const i of [0, 1]) { const sg = i ? 1 : -1; let hx = sg * g.bw * 0.86, hy = p.ctr, rot = 0;
    if (pose === 'tap') { hx = sg * 0.24; hy -= mo ? 0 : Math.max(0, Math.sin(t * 9 + i * Math.PI)) * 0.14; }
    if (pose === 'eat') { hx = lerp(hx, sg * 0.22, lift); hy = lerp(hy, 0.5, lift); rot = sg * lift * -0.5; }
    if (c.kind === 'chick' || c.kind === 'penguin') bPaint(bEll(hx, hy, g.limb * 0.7, g.limb * 0.42, sg * 0.3), c.kind === 'penguin' ? c.col : shade(c.col, -0.06), hx, hy, g.limb * 0.7);
    else bHand(c, hx, hy, g.limb * 0.62, pose === 'eat' && lift > 0.5, rot); }
  CHAR_LW = lw; ctx.restore();
}
// Biscuit, standing on his own two feet: the same figure as a dog in his bandana, doing his tricks as before.
function bodyPuppy(x, y, r, o = {}) {
  const mo = S().reduceMotion, tr = o.trick, t = o.t || 0;
  let jy = 0, rot = 0, sx = o.look || 1;
  if (tr === 'jump') jy = -Math.sin(Math.min(1, t / 0.7) * Math.PI) * r * 1.6;
  if (tr === 'spin') sx *= Math.cos(Math.min(1, t / 0.7) * TAU);
  if (tr === 'roll') rot = Math.min(1, t / 0.8) * TAU;
  ctx.save(); ctx.translate(x, y + r * 0.95); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r * 0.16, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fill();
  ctx.translate(0, jy); ctx.scale(sx, 1); if (rot) { ctx.translate(0, -r); ctx.rotate(rot); ctx.translate(0, r); }
  const mood = tr ? 'giggle' : o.mood || 'happy';
  bodyCritter({ kind: 'dog', col: '#f2c48a', acc: seasonAccOf() || 'none', mood: tr === 'beg' ? 'wow' : mood, blink: o.blink || 0, arr: 3, noShadow: true }, 0, -r * 1.305, r * 0.9);
  ctx.restore();
}
// The chef (the title's door window, the chef picker, Save & Sync): standing, in the chef's jacket in their apron colour.
function bodyChef(pr, x, y, r) {
  const tint = typeof apronColours !== 'undefined' ? apronColours[pr.apron || 0] : '#ee7085', hat = typeof hatStyles !== 'undefined' ? hatStyles[pr.hat || 0] : 'chefhat';
  const win = screenName === 'title'; // in the title's door window: from the waist up
  bodyCritter({ ...pr, acc: hat, mood: 'happy', arr: 0, blink: 0, outfit: { type: 'chef', tint, pattern: pr.pattern || 0 }, state: win ? 'window' : undefined, full: !win, noShadow: win }, x, y, r);
}
/* Anchor points for the wardrobe (claude/chef-wardrobe): bAnchor(kind, layout) in units of r from the point passed to
   drawCritter (y down), for the standing figure (layout 'stand', the default) or the one at the counter ('counter'):
   head {x, y, r} (centre and radius), eyeY, eyeX, cheek {dx, y}, mouthY, hatTop, neck {y, w}, shoulders [[l], [r]],
   torso {x, y, w, h} (the chest box an outfit wraps), waist (where an apron ties), hands [[l], [r]] (resting), feet [[l], [r]]
   (standing). With ?chars=b1|b2|b3, chAnchor(kind, 'stand' | 'counter') gives these and CH_ANCHOR.body is the variant's shape. */
function bAnchor(kind, layout = 'stand') {
  const V = CH_BV, c = { kind, col: '#ffffff', mood: 'idle', state: layout === 'counter' ? 'wait' : undefined, full: layout !== 'counter' }, p = bPlace(c, 0, 0, 100), g = bGeo(c), H = p.H / 100, hy0 = p.hy / 100, Y = v => hy0 + v * H, X = v => v * H;
  const hands = bHands(g, 'rest', layout === 'counter' ? p.ctr : null, false);
  return { head: { x: 0, y: hy0, r: V.hry * H, rx: V.hrx * H }, eyeY: Y(V.eyeY), eyeX: X(V.eyeX), cheek: { dx: X(V.eyeX + 0.22), y: Y(V.eyeY + 0.26) }, mouthY: Y(0.44), hatTop: Y(-0.86),
    neck: { y: Y(g.top), w: X(g.tw * 1.7) }, shoulders: g.sh.map(([a, b]) => [X(a), Y(b)]), torso: { x: X(-g.bw), y: Y(g.top), w: X(g.bw * 2), h: (g.bot - g.top) * H }, waist: Y(g.top + (g.bot - g.top) * 0.5),
    hands: hands.map(([a, b]) => [X(a), Y(b)]), feet: layout === 'counter' ? null : [[X(-g.bw * 0.42), Y(g.feet)], [X(g.bw * 0.42), Y(g.feet)]] };
}
if (CH_BODY) CH_ANCHOR.body = { variant: CH_BV.name, shape: CH_BV, geo: kind => bGeo({ kind }), at: bAnchor };
/* ---------- Round 5 (?chars=pic): the characters are the Figma pictures themselves ----------
   Jared (Dec 17 2026): the Figma pictures in the game "look way better" than the drawn ones. src/art/characters holds the
   cut-out pictures (chefs, each customer happy / waiting / upset, Biscuit); build.py turns them into o_charpics.js
   (CHAR_SRC, resized WebP, and CHAR_ANCH, each picture's head measured by hand), so the game stays offline.
   A critter is drawn from its picture in one of three layouts:
     at the counter (kitchen guests): the head at about today's size, the chest above the counter edge (y + r) and the
       rest hidden behind it;
     standing (cards, the chef picker, the title's walkers, dressedChef): the whole figure, from the top of the head at
       y - r to the feet at y + 1.45r;
     head and shoulders (small badges and avatars, r <= 30).
   Each picture is drawn once per size into the fixed canvas pool (chPic), and a frame only copies it, with the
   critter's breathing, a small sway, its squash (sq) and a little bounce when its mood changes. The pictures already
   have a soft shadow under the feet. The critic's beret and monocle and the star guest's crown go on top. */
const CH_PIC_ART = {};
// Fur colour (for review: ?chars=pic&tint=1): each picture has one look. With the tint on, a critter in its kind's other
// colour (KINDS cols; the tabby picture is the grey one) gets a gentle wash of that colour, baked into its picture once.
const CH_TINT = (() => { try { return /[?&]tint=1(&|$)/.test(location.search); } catch (e) { return false; } })();
const picTint = c => { if (!CH_TINT || !c.col) return null; const kd = KINDS.find(k => k.kind === c.kind); if (!kd) return null; const nat = c.kind === 'cat' ? 1 : 0; return c.col !== kd.cols[nat] && kd.cols.includes(c.col) ? c.col : null; };
if (CH_PICS) for (const n in CHAR_SRC) { const [w, h, b] = CHAR_SRC[n], im = new Image(); im.src = 'data:image/webp;base64,' + b; ART['ch_' + n] = CH_PIC_ART[n] = { im, w, h }; }
// Which picture: the chef's when they wear the toque (or are drawn as a chef), else the mood's.
function picName(c) {
  const k = c.kind === 'dog' ? 'biscuit' : c.kind;
  if (k === 'biscuit') return 'biscuit';
  if ((c.chef || c.acc === 'chefhat' || c.outfit?.type === 'chef') && CHAR_SRC['chef-' + k]) return 'chef-' + k;
  const m = c.mood, mm = m === 'sad' ? 'upset' : m === 'idle' || m === 'eat' || m === 'calm' ? 'wait' : 'happy';
  return CHAR_SRC[k + '-' + mm] ? k + '-' + mm : null;
}
// Where the picture goes for a critter drawn at (x, y) with radius r: its scale (stage units a picture pixel) and top left.
function picPlace(c, x, y, r, n) {
  const [w, h] = CHAR_SRC[n], A = CHAR_ANCH[n], walker = c.hopT !== undefined;
  const counter = !walker && (c.state !== undefined || c.window), small = !counter && !walker && !c.full && r <= 30;
  let s, ox, oy;
  if (counter || small) { s = 2 * r * (small ? 1.04 : 0.96) / (A.hw * w); ox = x - A.hx * w * s; oy = y - r * (small ? 0.1 : 0.12) - A.hy * h * s; }
  else { s = 2.45 * r / ((A.foot - A.top) * h); ox = x - A.hx * w * s; oy = y - r - A.top * h * s; }
  return { s, ox, oy, w, h, A, layout: counter ? 'counter' : small ? 'small' : 'stand', base: oy + A.foot * h * s };
}
/* Anchor points for the wardrobe (claude/chef-wardrobe). CH_PIC_ANCHOR[picture] holds each picture's points as fractions
   of the picture (measured by hand, tools/charpics.py): hx, hy head centre, hw head width, top (top of the head, under ears
   and hat), eye (eye line), chin (for neck pieces), handx, handy (the hand on the viewer's right, for held items), foot
   (bottom of the shoes). Pictures: chef-<kind>, <kind>-happy|wait|upset, biscuit. chPicHead(c, x, y, r) gives the same
   points in stage units for a critter drawn by drawCritter(c, x, y, r) (the transform at that call): { x, y } head
   centre, w head width, top, eye, chin, hand { x, y }, base (the feet), picture, layout ('counter', 'stand', 'small'),
   and scale (stage units a picture pixel). picName(c) says which picture a critter shows. */
const CH_PIC_ANCHOR = CHAR_ANCH;
function chPicHead(c, x, y, r) {
  const n = picName(c); if (!n) return null; const p = picPlace(c, x, y, r, n), A = p.A, X = v => p.ox + v * p.w * p.s, Y = v => p.oy + v * p.h * p.s;
  return { x: X(A.hx), y: Y(A.hy), w: A.hw * p.w * p.s, top: Y(A.top), eye: Y(A.eye), chin: Y(A.chin), hand: { x: X(A.handx), y: Y(A.handy) }, base: p.base, picture: n, layout: p.layout, scale: p.s };
}
function picCritter(c, x, y, r, sq = 1) {
  const n = picName(c), a = n && CH_PIC_ART[n];
  if (!a || !(a.im.complete && a.im.naturalWidth)) return chCritter(c, x, y, r, sq); // until the picture has loaded
  const p = picPlace(c, x, y, r, n), m = ctx.getTransform(), dens = Math.ceil((Math.hypot(m.a, m.b) || 1) * 8) / 8;
  const W = p.w * p.s, top = p.oy, bot = p.layout === 'counter' ? Math.min(p.base, y + r * 1.3) : p.layout === 'small' ? Math.min(p.base, y + r * 1.15) : p.base, Hh = bot - top;
  const tint = picTint(c), key = `chp|${n}|${p.layout}|${p.s.toFixed(4)}|${Hh.toFixed(1)}|${dens}|${c.critic ? 1 : 0}${c.vip ? 1 : 0}|${tint || ''}`;
  const cv = chPic(key, W, Hh, dens, () => {
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(a.im, 0, 0, W, p.h * p.s);
    if (tint) { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.38; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, Hh); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(a.im, 0, 0, W, p.h * p.s); ctx.restore(); }
    if (c.critic || c.vip) { const A = p.A; ctx.save(); ctx.translate(A.hx * W, A.hy * p.h * p.s); critterAcc({ kind: c.kind, acc: 'none', critic: c.critic, vip: c.vip }, A.hw * W / 2); ctx.restore(); }
  });
  const mo = S().reduceMotion, seed = c.arr || 0, breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + seed) * 0.012, sway = mo ? 0 : Math.sin(T * 1.6 + seed * 1.3) * 0.018, sv = clamp(sq, 0.7, 1.4);
  if (c._pm !== n) { if (c._pm) c._pmT = T; c._pm = n; } // a little bounce when the mood (picture) changes
  const bt = c._pmT === undefined || mo ? 1 : (T - c._pmT) / 0.35, bounce = bt < 1 ? 1 + Math.sin(bt * Math.PI) * 0.07 : 1;
  const px = x, py = p.layout === 'counter' ? y + r : p.base;
  ctx.save(); ctx.translate(px, py); if (sway) ctx.rotate(sway); ctx.scale(sv / breathe * bounce, breathe / sv * bounce); ctx.translate(-px, -py);
  ctx.drawImage(cv, p.ox, top, W, Hh); ctx.restore();
}
// Biscuit, as his picture, doing his tricks as before (jump, spin, roll, beg).
function picPuppy(x, y, r, o = {}) {
  const tr = o.trick, t = o.t || 0; let jy = 0, rot = 0, sx = o.look || 1;
  if (tr === 'jump') jy = -Math.sin(Math.min(1, t / 0.7) * Math.PI) * r * 1.6;
  if (tr === 'spin') sx *= Math.cos(Math.min(1, t / 0.7) * TAU);
  if (tr === 'roll') rot = Math.min(1, t / 0.8) * TAU;
  const beg = tr === 'beg' ? Math.sin(Math.min(1, t / 0.25) * Math.PI / 2) : 0, R = r * 2.1 / 2.45;
  ctx.save(); ctx.translate(x, y + r * 0.95 + jy); ctx.scale(sx, 1); if (rot) { ctx.translate(0, -r); ctx.rotate(rot); ctx.translate(0, r); } if (beg) ctx.rotate(-beg * 0.25);
  picCritter({ kind: 'dog', mood: tr ? 'happy' : o.mood || 'happy', arr: 3, full: true }, 0, -1.45 * R, R);
  ctx.restore();
}
// The chef (dressedChef: the title's door window, the chef picker, Save & Sync): their chef picture.
function picChef(pr, x, y, r) { picCritter({ ...pr, chef: true, mood: 'happy', arr: 0, full: true, window: screenName === 'title' }, x, y, r); }
// Style C's sticker-free parts are all in chCritter; the old round-1 sticker helper is gone.
if (CHAR_STYLE) {
  const charWrap = (fn, rOf) => function (...a) {
    const R = rOf(a), saved = [CHAR_ON, CHAR_LW, CHAR_GLOSS];
    if (!CHAR_ON) CHAR_GLOSS = 0;
    CHAR_ON++; CHAR_LW = Math.max(1.1, R * (CH_PAINT ? 0.042 : 0.034));
    try { return fn.apply(this, a); } finally { [CHAR_ON, CHAR_LW, CHAR_GLOSS] = saved; }
  };
  drawCritter = charWrap(CH_PICS ? picCritter : CH_BODY ? bodyCritter : CH_PAINT ? chCritterCached : chCritter, a => a[3]);
  drawPaws = CH_PICS ? () => {} : charWrap(CH_BODY ? bodyPaws : chPaws, a => a[3]); // the pictures have no counter paws
  drawPuppy = charWrap(CH_PICS ? picPuppy : CH_BODY ? bodyPuppy : chPuppy, a => a[2]);
  if (CH_PICS) dressedChef = charWrap(picChef, a => a[3]);
  else if (CH_BODY) dressedChef = charWrap(bodyChef, a => a[3]);
  else { const dc0 = dressedChef; dressedChef = charWrap(function (pr, x, y, r) { // round 3: a fold line and a stitch on the apron
    dc0.apply(this, arguments); if (!CH_DETAIL) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(r / 60, r / 60); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(60,30,30,.14)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-14, 50); ctx.quadraticCurveTo(-17, 62, -12, 77); ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-35, 70); ctx.quadraticCurveTo(0, 82, 35, 70); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    if (CH_PAINT) { // round 4: two mitten hands at the apron's sides; on the title one holds a whisk up
      const whisk = screenName === 'title', lw = CHAR_LW; ctx.save(); ctx.translate(x, y); ctx.scale(r / 60, r / 60); CHAR_LW = 2.6;
      for (const sg of [-1, 1]) { const up = whisk && sg > 0; ctx.save(); ctx.translate(up ? 47 : sg * 41, up ? 20 : 60); ctx.rotate(up ? 0.3 : sg * -0.3); if (up) chWhisk(11); chHand(pr, 11, false, sg); ctx.restore(); }
      CHAR_LW = lw; ctx.restore();
    }
  }, a => a[3]); }
  drawPet = charWrap(drawPet, a => a[3]);
}
// (drawFace keeps working for anything that calls it directly while CHAR_ON: the round-2 face.)
function charFace(x, y, s, mood, blink, opt = {}) { ctx.save(); ctx.translate(x, y); chFace(s, mood, blink, opt.look, { nose: opt.nose, beak: opt.beak }); ctx.restore(); }
