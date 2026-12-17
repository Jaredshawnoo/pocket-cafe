/* =====================================================================
   CHARACTER MOCKUPS (docs/review/characters): three looks for the chef animals, the customers, Biscuit the puppy and
   the pets, to match the Soft buttons and the simple icons. Review only: nothing here runs unless the address has
   ?chars=1|2|3 (CHAR_STYLE in c_art.js), so the game is unchanged.
   The characters keep their own drawing code (drawCritter, drawFace, drawPaws, drawPuppy, drawPet, dressedChef); while
   one draws, CHAR_ON is set and the shared helpers draw it differently:
     1 Flat soft        flat fills, a thin outline tinted from each fill, one soft highlight, simple dot eyes, light blush
     2 Soft outline     a warm outline (not dark brown), flat fills with one gentle shade, bigger simpler eyes
     3 Rounded sticker  style 1 inside a white sticker border with a soft drop shadow
   ===================================================================== */
let CHAR_STICK = 0;
// The outline of a part: tinted from its fill (style 2 a warm brown mixed in); a fill that isn't a colour keeps a soft brown.
function charStroke(fill, stroke) {
  const hex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c), base = hex(fill) ? fill : fill && hex(fill.__c) ? fill.__c : null;
  if (!base) return iconDark(stroke) || !stroke ? '#a07a68' : stroke;
  const light = hexRGB(base).reduce((a, v) => a + v, 0) > 660;
  return CHAR_STYLE === 2 ? mixHex(shade(base, light ? -0.3 : -0.36), '#c08060', 0.35) : shade(base, light ? -0.26 : -0.2);
}
// The face: simple dark eyes with one shine (bigger in style 2), thin brows and mouth lines, a light flat blush.
function charFace(x, y, s, mood, blink, opt = {}) {
  const ex = (opt.ex || 0.3) * s, ey = y + (opt.ey != null ? opt.ey * s : -s * 0.06), er = s * (opt.er || 0.14), my = y + s * (opt.my || 0.22), lk = opt.look || { x: 0, y: 0 };
  const EYE = '#3a2620', LN = '#5a3a30', big2 = CHAR_STYLE === 2;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = LN;
  for (const sg of [-1, 1]) {
    const cx = x + sg * ex;
    if (opt.sclera) circ(cx, ey, er * 1.65, '#ffffff', CHAR_LW, opt.oc || INK);
    const closed = mood === 'giggle' || (mood === 'silly' && sg < 0);
    if (closed) { ctx.beginPath(); ctx.moveTo(cx - er * 0.9, ey + er * 0.3); ctx.quadraticCurveTo(cx, ey - er * 0.95, cx + er * 0.9, ey + er * 0.3); ctx.lineWidth = s * 0.06; ctx.strokeStyle = LN; ctx.stroke(); }
    else if (blink > 0.5) { ctx.beginPath(); ctx.arc(cx, ey - er * 0.2, er * 0.9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = s * 0.055; ctx.strokeStyle = LN; ctx.stroke(); }
    else {
      const k = (mood === 'wow' ? 1.15 : 1) * (big2 ? 1.18 : opt.sclera ? 0.95 : 0.8), px = cx + lk.x * er * 0.25, py = ey + lk.y * er * 0.2;
      ctx.beginPath(); ctx.ellipse(px, py, er * k, er * 1.15 * k, 0, 0, TAU); ctx.fillStyle = EYE; ctx.fill();
      circ(px + er * 0.3 * k, py - er * 0.38 * k, er * (big2 ? 0.4 : 0.3) * k, '#ffffff', 0);
      if (big2) circ(px - er * 0.32 * k, py + er * 0.4 * k, er * 0.14, '#ffffff', 0);
      if (mood === 'sad') { ctx.save(); ctx.globalAlpha = 0.85; ell(px, py + er * 1.05, er * 0.5, er * 0.22, '#bfe6ff', 0); ctx.restore(); }
    }
    const by = ey - er * (opt.sclera ? 2.1 : 1.75);
    ctx.lineWidth = s * 0.035; ctx.strokeStyle = LN;
    if (mood === 'sad') { ctx.beginPath(); ctx.moveTo(cx - sg * er * 0.85, by - er * 0.45); ctx.quadraticCurveTo(cx, by - er * 0.15, cx + sg * er * 0.8, by + er * 0.1); ctx.stroke(); }
    else if (mood === 'wow') { ctx.beginPath(); ctx.arc(cx, by + er * 0.1, er * 0.7, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  }
  // a light, flat blush
  for (const sg of [-1, 1]) ell(x + sg * (ex + s * 0.2), my - s * 0.03, s * 0.12, s * 0.075, big2 ? 'rgba(255,120,150,.34)' : 'rgba(255,130,160,.26)', 0);
  if (opt.beak) {
    const open = mood === 'giggle' || mood === 'happy' || mood === 'wow' || mood === 'silly' ? s * 0.08 : 0;
    ctx.beginPath(); ctx.moveTo(x - s * 0.13, my - s * 0.04); ctx.quadraticCurveTo(x, my - s * 0.16, x + s * 0.13, my - s * 0.04); ctx.quadraticCurveTo(x, my + s * 0.02, x - s * 0.13, my - s * 0.04); fs('#ffa62a', CHAR_LW);
    ctx.beginPath(); ctx.moveTo(x - s * 0.1, my + open * 0.3); ctx.quadraticCurveTo(x, my + s * 0.08 + open, x + s * 0.1, my + open * 0.3); ctx.closePath(); fs('#ff8a1a', CHAR_LW);
    return;
  }
  if (opt.nose) { ctx.beginPath(); ctx.moveTo(x - s * 0.06, my - s * 0.13); ctx.quadraticCurveTo(x, my - s * 0.17, x + s * 0.06, my - s * 0.13); ctx.quadraticCurveTo(x, my - s * 0.05, x - s * 0.06, my - s * 0.13); fs(opt.nose, 0); }
  ctx.lineWidth = s * 0.04; ctx.strokeStyle = LN;
  const mw = opt.wide ? 1.7 : 1;
  if (mood === 'giggle' || mood === 'happy') { ctx.beginPath(); ctx.moveTo(x - s * 0.13 * mw, my - s * 0.03); ctx.quadraticCurveTo(x, my + s * 0.26, x + s * 0.13 * mw, my - s * 0.03); ctx.closePath(); ctx.fillStyle = '#d8506a'; ctx.fill(); ctx.save(); ctx.clip(); ell(x, my + s * 0.18, s * 0.08 * mw, s * 0.07, '#ff8aa0', 0); ctx.restore(); }
  else if (mood === 'silly') { ctx.beginPath(); ctx.moveTo(x - s * 0.15 * mw, my - s * 0.02); ctx.quadraticCurveTo(x, my + s * 0.12, x + s * 0.15 * mw, my - s * 0.02); ctx.stroke(); ell(x + s * 0.03, my + s * 0.09, s * 0.065, s * 0.085, '#ff8aa0', 0); }
  else if (mood === 'wow') { ell(x, my + s * 0.04, s * 0.065, s * 0.09, '#d8506a', 0); }
  else if (mood === 'sad') { ctx.beginPath(); ctx.arc(x, my + s * 0.13, s * 0.1 * mw, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(x - s * 0.1 * mw, my - s * 0.03); ctx.quadraticCurveTo(x - s * 0.05 * mw, my + s * 0.04, x, my - s * 0.015); ctx.quadraticCurveTo(x + s * 0.05 * mw, my + s * 0.04, x + s * 0.1 * mw, my - s * 0.03); ctx.stroke(); }
}
// Style 3: whatever fn draws inside the box (x0, y0, w, h, in the current units) gets a white sticker border bw wide
// (the drawing's silhouette grown in 16 directions) with a soft shadow under it.
function charSticker(x0, y0, w, h, bw, fn) {
  const m = ctx.getTransform(), k = Math.max(0.5, Math.hypot(m.a, m.b)), pad = bw * 2 + 4;
  const cw = Math.ceil((w + 2 * pad) * k), ch = Math.ceil((h + 2 * pad) * k);
  const c1 = document.createElement('canvas'), c2 = document.createElement('canvas'); c1.width = c2.width = cw; c1.height = c2.height = ch;
  const g1 = c1.getContext('2d'); g1.setTransform(k, 0, 0, k, (pad - x0) * k, (pad - y0) * k);
  withCtx(g1, fn);
  const g2 = c2.getContext('2d');
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g2.drawImage(c1, Math.cos(a) * bw * k, Math.sin(a) * bw * k); }
  g2.globalCompositeOperation = 'source-in'; g2.fillStyle = '#ffffff'; g2.fillRect(0, 0, cw, ch);
  ctx.save(); ctx.shadowColor = 'rgba(80,35,25,.24)'; ctx.shadowBlur = 6 * RS; ctx.shadowOffsetY = 2.5 * RS;
  ctx.drawImage(c2, x0 - pad, y0 - pad, w + 2 * pad, h + 2 * pad); ctx.restore();
  ctx.drawImage(c1, x0 - pad, y0 - pad, w + 2 * pad, h + 2 * pad);
}
if (CHAR_STYLE) {
  // each character function draws with CHAR_ON set; rOf: its size, boxOf: the box a sticker border goes round (style 3)
  const charWrap = (o, rOf, boxOf) => function (...a) {
    const R = rOf(a), saved = [CHAR_ON, CHAR_LW, CHAR_GLOSS];
    if (!CHAR_ON) CHAR_GLOSS = 0;
    CHAR_ON++; CHAR_LW = CHAR_STYLE === 2 ? Math.max(1.6, R * 0.058) : Math.max(1, R * 0.028);
    try {
      if (CHAR_STYLE === 3 && !CHAR_STICK && boxOf) { CHAR_STICK = 1; try { const [x0, y0, w, h] = boxOf(a); charSticker(x0, y0, w, h, Math.max(2.5, R * 0.09), () => o.apply(this, a)); } finally { CHAR_STICK = 0; } }
      else return o.apply(this, a);
    } finally { [CHAR_ON, CHAR_LW, CHAR_GLOSS] = saved; }
  };
  drawCritter = charWrap(drawCritter, a => a[3], ([c, x, y, r]) => [x - 1.7 * r, y - 2.3 * r, 3.4 * r, 3.7 * r]);
  drawPaws = charWrap(drawPaws, a => a[3], ([c, x, y, r]) => [x - 1.1 * r, y + 0.2 * r, 2.2 * r, 1.3 * r]);
  drawPuppy = charWrap(drawPuppy, a => a[2], ([x, y, r]) => [x - 1.9 * r, y - 2.4 * r, 3.9 * r, 3.8 * r]);
  dressedChef = charWrap(dressedChef, a => a[3], ([p, x, y, r]) => [x - 1.7 * r, y - 2.3 * r, 3.4 * r, 3.9 * r]);
  drawPet = charWrap(drawPet, a => a[3], null);
}
