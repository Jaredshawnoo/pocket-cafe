
/* =====================================================================
   5. ART - soft, glossy cartoon style. Static pieces are drawn once into
      cached sprites (with soft shadows) so the game stays at 60 fps.
   ===================================================================== */
const INK = '#4a2a22';
const FONT_NAME = 'Fredoka';
const FONT = FONT_NAME + ', ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif';
const spriteCache = new Map(), bgCache = new Map();
function withCtx(g, fn) { const prev = ctx; ctx = g; try { fn(); } finally { ctx = prev; } }
// A cached drawing w x h stage units; draw(cx, cy) paints it centred.
// Older iPads give a page only so much canvas memory, so the caches keep the most recently used drawings
// within a budget (about 48 MB of small drawings and four full-screen backgrounds) and redraw the rest when needed.
// 3x phones draw everything 2.25 times bigger in pixels, so their budget grows to match (they're newer, with more memory).
const SPRITE_PX = 12e6, BG_KEEP = 4;
const spriteBudget = () => SPRITE_PX * Math.max(1, DPR * DPR / 4);
function keepRecent(cache, key, c) { cache.delete(key); cache.set(key, c); }
function trimSprites() {
  let px = 0; for (const c of spriteCache.values()) px += c.width * c.height;
  for (const [k, c] of spriteCache) { if (px <= spriteBudget()) break; px -= c.width * c.height; spriteCache.delete(k); }
}
function sprite(key, w, h, draw) {
  let c = spriteCache.get(key);
  if (c) keepRecent(spriteCache, key, c);
  else {
    const density = /^(shopMini|storeMini|cupA|station)/.test(key) ? Math.max(1.5, RS) : RS;
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * density)); c.height = Math.max(1, Math.ceil(h * density));
    const g = c.getContext('2d'); g.scale(density, density); withCtx(g, () => draw(w / 2, h / 2)); spriteCache.set(key, c); trimSprites();
  }
  return c;
}
function blit(c, x, y, w, h, k = 1) { ctx.drawImage(c, x - (w * k) / 2, y - (h * k) / 2, w * k, h * k); }
function shadowOn(blur = 10, oy = 5, a = 0.25) { ctx.shadowColor = `rgba(80,35,25,${a})`; ctx.shadowBlur = blur * RS; ctx.shadowOffsetY = oy * RS; ctx.shadowOffsetX = 0; }
function shadowOff() { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// While a Solid Gold piece is drawn (v_boutique.js), every solid fill gets a metal sheen on top: bright streaks and a warm shadow band.
let GOLD_SHEEN = null;
/* ICONS (STYLE-GUIDE 3): while ICON_ON, an icon's strokes are one weight (ICON_LW) and tinted from their fill (or the button
   behind it, ICON_TINT) instead of near-black INK, glow() fills turn into a soft top-to-bottom tint and gloss() is one small
   highlight. iconic() in zp_icons.js turns it on around every UI icon; food, dish and kitchen art never use it. */
let ICON_ON = 0, ICON_TINT = null;
// CHARACTER MOCKUPS (docs/review/characters, zr_chars.js): while CHAR_ON, a character's fills are flat and its outlines
// thin and warm (CHAR_LW, charStroke). Only with ?chars=a|b|c; otherwise CHAR_STYLE is 0 and nothing changes.
// ?chars=a|b|c (round 2), a1|a2|c1|c2 (round 3: A or C with one or two levels of added detail, CH_DETAIL)
// and p1|p2 (round 4: A++ heads or C++ chibis painted like the kitchen props, with paws and hands, CH_PAINT)
// and b3 (round 4b: little full bodies after the Figma concept sheets, CH_BODY)
// and pic (round 5: the Figma pictures themselves, src/art/characters, CH_PICS)
const CHAR_Q = (() => { try { const m = /[?&]chars=([abc][12]?|p[12]|b3|pic)(&|$)/.exec(location.search); return m ? m[1] : ''; } catch (e) { return ''; } })();
const CH_BODY = CHAR_Q[0] === 'b' ? +CHAR_Q[1] : 0, CH_PAINT = CHAR_Q[0] === 'p' ? +CHAR_Q[1] : CH_BODY ? 3 : 0;
const CH_PICS = CHAR_Q === 'pic';
const CHAR_STYLE = CH_PICS ? 'a' : CH_PAINT ? (CH_PAINT === 1 ? 'a' : 'c') : CHAR_Q ? CHAR_Q[0] : 0, CH_DETAIL = CH_PICS || CH_PAINT ? 2 : CHAR_Q ? +(CHAR_Q[1] || 0) : 0;
let CHAR_ON = 0, CHAR_LW = 2, CHAR_GLOSS = 0;
const ICON_LW = 2.25;
const iconDark = c => c === INK || (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) && hexRGB(c).reduce((a, v, i) => a + v * [0.299, 0.587, 0.114][i], 0) < 70);
function iconInk(fill) {
  const ok = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) && hexRGB(c).reduce((a, v) => a + v, 0) < 690;
  const base = ok(fill) ? fill : fill && ok(fill.__c) ? fill.__c : ok(ICON_TINT) ? ICON_TINT : '#c98b6a';
  return shade(base, -0.45);
}
function fs(fill, lw = 4, stroke = INK) { if (CHAR_ON && lw) { lw = Math.min(lw, CHAR_LW); stroke = charStroke(fill, stroke); } else if (ICON_ON && lw) { lw = Math.min(lw, ICON_LW); if (iconDark(stroke)) stroke = iconInk(fill); } if (fill) { ctx.fillStyle = fill; ctx.fill(); if (GOLD_SHEEN && !(typeof fill === 'string' && (fill.length === 9 || fill.startsWith('rgba')))) { ctx.fillStyle = GOLD_SHEEN; ctx.fill(); } } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); } }
function circ(x, y, r, fill, lw = 4, stroke = INK) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); fs(fill, lw, stroke); }
function ell(x, y, rx, ry, fill, lw = 4, stroke = INK) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); fs(fill, lw, stroke); }
function starPath(x, y, r, n = 5, inner = 0.5, rot = -Math.PI / 2) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const rad = i % 2 ? r * inner : r, a = rot + (i * Math.PI) / n; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); }
function heartPath(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s * 0.45); ctx.bezierCurveTo(x - s * 1.2, y - s * 0.3, x - s * 0.5, y - s * 1.1, x, y - s * 0.4); ctx.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.2, y - s * 0.3, x, y + s * 0.45); ctx.closePath(); }
function leafPath(x, y, s, rot = 0) { const c = Math.cos(rot), si = Math.sin(rot); const P = (px, py) => [x + px * c - py * si, y + px * si + py * c]; ctx.beginPath(); let a = P(0, -s); ctx.moveTo(a[0], a[1]); let b = P(s * 0.8, 0), e = P(0, s); ctx.quadraticCurveTo(b[0], b[1], e[0], e[1]); b = P(-s * 0.8, 0); a = P(0, -s); ctx.quadraticCurveTo(b[0], b[1], a[0], a[1]); ctx.closePath(); }
function line(x1, y1, x2, y2, w = 4, c = INK) { if (CHAR_ON) { w = Math.min(w, CHAR_LW * 1.2); if (iconDark(c)) c = '#8a5a4a'; } else if (ICON_ON && iconDark(c)) { w = Math.min(w, ICON_LW); c = iconInk(null); } ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke(); }
// Soft 3D fill: a radial gradient lit from the top left.
function glow(cx, cy, r, c) {
  if (CHAR_ON && !CH_PAINT) { const g = vgrad(cy - r, cy + r, c, c); g.__c = c; return g; } // characters: flat fills (round 4 keeps the soft 3D fill)
  if (ICON_ON) { const g = vgrad(cy - r, cy + r, c, c); g.__c = c; return g; } // icons are flat (STYLE-GUIDE 3)
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.08, cx, cy, r * 1.15); g.addColorStop(0, shade(c, 0.4)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, -0.14)); if (CHAR_ON) g.__c = c; return g; }
function vgrad(y0, y1, a, b) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function gloss(x, y, rx, ry, a = 0.55) { if (CHAR_ON && !CH_PAINT) { if (CHAR_GLOSS++) return; a = 0.4; } else if (ICON_ON) return; /* no shine on icons */ ctx.save(); ctx.globalAlpha *= a; ell(x, y, rx, ry, '#ffffff', 0); ctx.restore(); }
function txt(s, x, y, size, color = '#ffffff', align = 'center', weight = 700, outline = false, oc = INK) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  // a white label with a coloured outline is a button label (STYLE-GUIDE 3): bold white with a soft shadow, no thick outline
  if (outline && oc !== INK && BTN_LBL && /^#fff(fff)?$/i.test(color)) return btnLabel(s, x, y, size, color, oc);
  if (outline) { ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.22; ctx.strokeStyle = oc; ctx.strokeText(s, x, y + size * 0.06); ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

/* ---------- food ---------- */
const FROST = { straw: { c: '#ff8fb3', name: 'Strawberry' }, choc: { c: '#8a5236', name: 'Chocolate' }, vanilla: { c: '#fff0c4', name: 'Vanilla' } };
const SPR_NORMAL = ['#ff5a7a', '#ffd34d', '#5fd0b8', '#6fb4ff', '#b48be8', '#ffffff'], SPR_XMAS = ['#ff3a4a', '#ffffff', '#3fb85a', '#ff3a4a', '#ffffff', '#3fb85a'];
let SPR_COLS = SPR_NORMAL; // candy-cane colours at Christmas (set each frame)
// Each tap adds one complete ribbon of icing. Adjacent bands overlap at the
// edges so mixed flavours have a rounded seam even at the smallest order size.
function drawIcing(x, y, o, growth = 1) {
  const count = o.tiers ?? 3;
  if (!o.frost || !count) return;
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const rows = [[46, -14], [37, -31], [25, -46]];
  for (let i = 0; i < count; i++) {
    const [w, cy] = rows[i], col = FROST[o.tf?.[i] || o.frost].c;
    const outline = shade(col, -0.63);
    ctx.save(); ctx.translate(0, cy);
    if (growth < 1 && i >= o.previousTiers) {
      // Pipe the new layer from its base while keeping previous flavours still.
      const t = clamp(growth * (count - o.previousTiers) - (i - o.previousTiers), 0, 1);
      if (t === 0) { ctx.restore(); continue; }
      ctx.translate(0, 13 * (1 - t)); ctx.scale(Math.sqrt(t), t);
    }
    ctx.beginPath(); ctx.moveTo(-w, 0);
    if (i === 2) {
      ctx.bezierCurveTo(-w, -12, 4, -12, 6, -26);
      ctx.bezierCurveTo(8, -17, w, -14, w, 0);
    } else {
      ctx.bezierCurveTo(-w, -20, w - 4, -34, w, -4);
    }
    ctx.bezierCurveTo(w + 4, 9, -w + 2, 31, -w, 0);
    const cream = vgrad(-16, 15, shade(col, 0.42), shade(col, -0.18));
    cream.addColorStop(0.57, col);
    fs(cream, 3.2, outline);
    ctx.beginPath(); ctx.moveTo(-w * 0.76, -2);
    ctx.quadraticCurveTo(-w * 0.55, -8, -w * 0.26, -9);
    ctx.strokeStyle = 'rgba(255,255,255,.64)'; ctx.lineWidth = 3.6; ctx.stroke();
    if (o.spr) {
      const n = 5 - i;
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n * 2 - 1;
        ctx.save(); ctx.translate(u * w * 0.93, (j % 2 ? -2 : 5) - u * 3);
        ctx.rotate((j * 1.7 + i) % Math.PI);
        rr(-5, -2.4, 10, 4.8, 2.4); fs(SPR_COLS[(i * 3 + j) % 6], 1, 'rgba(83,34,24,.45)');
        ctx.restore();
      }
    }
    ctx.restore();
  }
  if (o.cherry && growth === 1) {
    const top = [-38, -55, -71][count - 1];
    ctx.beginPath(); ctx.moveTo(2, top); ctx.quadraticCurveTo(4, top - 17, 16, top - 21);
    ctx.strokeStyle = '#436029'; ctx.lineWidth = 4; ctx.stroke();
    circ(0, top, 12, glow(-4, top - 4, 16, '#f33251'), 3, '#8d1c36');
    gloss(-4, top - 5, 4, 3, 0.9);
  }
  ctx.restore();
}
function drawCupcakeArt(x, y, o) {
  const state = o.state || 'baked';
  // liner
  ctx.beginPath(); ctx.moveTo(x - 42, y - 6); ctx.lineTo(x + 42, y - 6); ctx.lineTo(x + 30, y + 40); ctx.quadraticCurveTo(x, y + 46, x - 30, y + 40); ctx.closePath();
  const lg = ctx.createLinearGradient(x - 42, 0, x + 42, 0); lg.addColorStop(0, '#5aa8e6'); lg.addColorStop(0.45, '#9fd6ff'); lg.addColorStop(1, '#4f98d6');
  fs(lg, 3.5, '#2f5f8f');
  for (let i = -3; i <= 3; i++) line(x + i * 12, y - 2, x + i * 8.6, y + 38, 2, 'rgba(47,95,143,.45)');
  if (state === 'liner') { ell(x, y - 6, 42, 9, '#cfe9ff', 3, '#2f5f8f'); return; }
  // cake dome
  const cake = state === 'raw' ? '#ffe9b0' : state === 'half' ? '#f6c97c' : state === 'burnt' ? '#4a2c24' : '#e4a052';
  const h = state === 'raw' ? 8 : state === 'half' ? 18 : 26;
  ctx.beginPath(); ctx.ellipse(x, y - 6, 44, h, 0, Math.PI, 0); ctx.closePath(); fs(glow(x, y - 12, 44, cake), 3.5, shade(cake, -0.5));
  if (state === 'baked' && !o.frost) gloss(x - 14, y - 20, 12, 5, 0.4);
  drawIcing(x, y, o);
}
function cupcakeSprite(o, k = 1) {
  const key = `cup|${o.tf ? o.tf.join('') : ''}|${SPR_COLS === SPR_XMAS ? 'x' : ''}|${o.frost || '-'}|${o.tiers == null ? 3 : o.tiers}|${o.spr ? 1 : 0}|${o.cherry ? 1 : 0}|${o.state || 'baked'}`;
  return sprite(key, 110, 150, (cx, cy) => { shadowOn(6, 4, 0.22); drawCupcakeArt(cx, cy + 22, o); shadowOff(); });
}
function drawCupcake(o, x, y, k = 1) { blit(cupcakeSprite(o), x, y - 22 * k, 110, 150, k); }
const cookieName = () => (xmas() ? 'Gingerbread cookie' : 'Chocolate chip cookie'); // gingerbread in the Christmas look (zh_advent.js)
function drawCookie(x, y, k = 1) {
  blit(sprite('cookie', 90, 90, (cx, cy) => { shadowOn(6, 4, 0.22); circ(cx, cy, 34, glow(cx, cy, 34, '#e1a45e'), 3.5, '#8a5428'); shadowOff();
    [[-14, -10], [10, -16], [16, 8], [-6, 12], [-18, 10], [4, -2]].forEach(p => ell(cx + p[0], cy + p[1], 5, 4, '#5b3322', 0)); gloss(cx - 12, cy - 16, 10, 5, 0.4); }), x, y, 90, 90, k);
}
function drawGlass(x, y, fill, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (fill > 0) { ctx.save(); rr(-20, -32, 40, 64, 8); ctx.clip(); const h = 60 * fill; const dc = FRUIT().drink, g = vgrad(30 - h, 30, dc[0], dc[1]); ctx.fillStyle = g; ctx.fillRect(-22, 32 - h, 44, h); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-22, 32 - h, 44, 4); ctx.restore(); }
  if (fill >= 1) { line(8, -30, 18, -52, 6, '#ff5a7a'); line(8, -30, 18, -52, 2, '#ffffff'); }
  rr(-20, -32, 40, 64, 8); fs('rgba(230,245,255,.25)', 3, '#6f9fb8'); gloss(-11, -10, 3, 16, 0.6);
  ctx.restore();
}
function drawJuiceIcon(x, y, k = 1) { drawGlass(x, y, 1, k); }

/* ---------- stations ---------- */
function ovenSprite() {
  return sprite('oven', 220, 250, (cx, cy) => {
    const x = cx - 95, y = cy - 100;
    shadowOn(14, 8, 0.28); rr(x, y, 190, 210, 26); fs(vgrad(y, y + 210, '#8fe3cf', '#4fb9a2'), 4, '#2c6f62'); shadowOff();
    rr(x + 10, y + 8, 170, 26, 12); fs('#e6fff8', 0); gloss(cx - 50, y + 16, 40, 5, 0.5);
    for (let i = 0; i < 3; i++) { circ(x + 40 + i * 55, y + 64, 11, glow(x + 40 + i * 55, y + 64, 11, '#ffd56b'), 3, '#8a6416'); line(x + 40 + i * 55, y + 64, x + 40 + i * 55 + 6, y + 58, 3, '#8a6416'); }
    rr(x + 18, y + 88, 154, 92, 16); fs('#2f2a3a', 4, '#2c6f62');
    rr(x + 30, y + 98, 130, 10, 5); fs('rgba(255,255,255,.12)', 0);
    rr(x + 40, y + 192, 110, 12, 6); fs(vgrad(y + 192, y + 204, '#fff', '#d6e6e2'), 3, '#2c6f62');
  });
}
function dispenserSprite(f) {
  return sprite('disp|' + f, 120, 130, (cx, cy) => {
    const c = FROST[f].c, oc = shade(c, f === 'vanilla' ? -0.45 : -0.5);
    shadowOn(10, 6, 0.25);
    rr(cx - 40, cy + 30, 80, 26, 10); fs(vgrad(cy + 30, cy + 56, '#ffffff', '#e8dcd2'), 3.5, '#8a6a5e');
    shadowOff();
    rr(cx - 34, cy - 30, 68, 64, 18); fs('rgba(255,255,255,.65)', 3.5, '#8a6a5e');
    ctx.save(); rr(cx - 34, cy - 30, 68, 64, 18); ctx.clip(); ctx.beginPath(); ctx.moveTo(cx - 40, cy - 6); for (let i = 0; i <= 8; i++) ctx.lineTo(cx - 40 + i * 10, cy - 6 + Math.sin(i * 1.4) * 5); ctx.lineTo(cx + 40, cy + 40); ctx.lineTo(cx - 40, cy + 40); ctx.closePath(); fs(glow(cx, cy + 6, 40, c), 0); ctx.restore();
    rr(cx - 34, cy - 30, 68, 64, 18); fs(null, 3.5, '#8a6a5e'); gloss(cx - 20, cy - 14, 6, 16, 0.6);
    rr(cx - 26, cy - 46, 52, 16, 8); fs(vgrad(cy - 46, cy - 30, '#fff', '#e8dcd2'), 3.5, '#8a6a5e');
    rr(cx - 5, cy - 62, 10, 18, 4); fs('#e8dcd2', 3, '#8a6a5e'); rr(cx - 18, cy - 66, 36, 10, 5); fs('#ffffff', 3, '#8a6a5e');
    ctx.beginPath(); ctx.moveTo(cx - 9, cy + 34); ctx.lineTo(cx + 9, cy + 34); ctx.lineTo(cx, cy + 50); ctx.closePath(); fs('#d9cdc4', 3, '#8a6a5e');
    circ(cx + 22, cy - 18, 14, '#ffffff', 3, oc);
    if (f === 'straw') { heartPath(cx + 22, cy - 16, 9); fs('#ff5a7a', 2, '#8a1428'); circ(cx + 20, cy - 19, 1.2, '#fff', 0); circ(cx + 25, cy - 16, 1.2, '#fff', 0); }
    else if (f === 'choc') { ell(cx + 22, cy - 18, 6, 9, '#6b3a24', 2, '#3a1e12'); line(cx + 22, cy - 25, cx + 22, cy - 11, 1.5, '#a06a4a'); }
    else { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; ell(cx + 22 + Math.cos(a) * 5, cy - 18 + Math.sin(a) * 5, 4, 4, '#fff6d8', 1.5, '#b08a3a'); } circ(cx + 22, cy - 18, 2.5, '#ffcf4d', 0); }
  });
}
function sprinkleJarSprite() {
  return sprite('sprJar' + (SPR_COLS === SPR_XMAS ? 'x' : ''), 110, 120, (cx, cy) => {
    shadowOn(10, 6, 0.25); rr(cx - 34, cy - 30, 68, 78, 20); fs('rgba(255,255,255,.7)', 3.5, '#8a6a5e'); shadowOff();
    ctx.save(); rr(cx - 34, cy - 30, 68, 78, 20); ctx.clip(); for (let i = 0; i < 70; i++) { const px = cx - 30 + ((i * 37) % 60), py = cy - 6 + ((i * 53) % 52); ctx.save(); ctx.translate(px, py); ctx.rotate(i); rr(-4, -1.5, 8, 3, 1.5); fs(SPR_COLS[i % 6], 0); ctx.restore(); } ctx.restore();
    rr(cx - 34, cy - 30, 68, 78, 20); fs(null, 3.5, '#8a6a5e'); gloss(cx - 20, cy - 6, 5, 16, 0.6);
    rr(cx - 38, cy - 46, 76, 20, 9); fs(vgrad(cy - 46, cy - 26, '#c3a2f2', '#9a74d6'), 3.5, '#5a3e8a');
    for (let i = 0; i < 5; i++) circ(cx - 20 + i * 10, cy - 36, 2, '#5a3e8a', 0);
  });
}
function cherryBowlSprite() {
  return sprite('cherryBowl', 120, 100, (cx, cy) => {
    shadowOn(10, 6, 0.25);
    ctx.beginPath(); ctx.moveTo(cx - 48, cy - 4); ctx.quadraticCurveTo(cx - 44, cy + 36, cx, cy + 36); ctx.quadraticCurveTo(cx + 44, cy + 36, cx + 48, cy - 4); ctx.closePath(); fs(vgrad(cy - 4, cy + 36, '#ffffff', '#e2eef8'), 3.5, '#6f8fa8'); shadowOff();
    [[-24, -10], [0, -16], [22, -10], [-10, -2], [12, -2]].forEach((p, i) => { ctx.beginPath(); ctx.moveTo(cx + p[0], cy + p[1] - 8); ctx.quadraticCurveTo(cx + p[0] + 6, cy + p[1] - 24, cx + p[0] + 14, cy + p[1] - 26); ctx.lineWidth = 2.5; ctx.strokeStyle = '#3f8f3a'; ctx.stroke(); circ(cx + p[0], cy + p[1], 11, glow(cx + p[0], cy + p[1], 11, '#e8324e'), 2.5, '#8a1428'); gloss(cx + p[0] - 4, cy + p[1] - 4, 3.5, 2.5, 0.8); });
    ell(cx, cy - 4, 48, 8, null, 3.5, '#6f8fa8');
  });
}
function drinkMachineSprite() {
  return sprite('drinkMachine', 250, 270, (cx, cy) => {
    const x = cx - 110, y = cy - 120;
    shadowOn(14, 8, 0.28); rr(x, y + 110, 220, 120, 22); fs(vgrad(y + 110, y + 230, '#ffb8a0', '#f0806a'), 4, '#8a3a2e'); shadowOff();
    rr(x + 30, y, 160, 110, 26); fs('rgba(255,255,255,.55)', 4, '#8a3a2e');
    ctx.save(); rr(x + 30, y, 160, 110, 26); ctx.clip(); ctx.fillStyle = vgrad(y + 24, y + 110, '#ffcf5a', '#ff8a2a'); ctx.fillRect(x + 30, y + 26, 160, 90);
    for (let i = 0; i < 9; i++) circ(x + 50 + (i * 47) % 130, y + 50 + (i * 29) % 50, 3 + (i % 3), 'rgba(255,255,255,.45)', 0);
    for (let i = 0; i < 4; i++) { const sx = x + 50 + i * 38; ctx.beginPath(); ctx.arc(sx, y + 70, 16, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); }
    ctx.restore(); rr(x + 30, y, 160, 110, 26); fs(null, 4, '#8a3a2e'); gloss(x + 60, y + 30, 8, 26, 0.55);
    circ(cx, y + 64, 22, '#ffffff', 3.5, '#8a3a2e'); circ(cx, y + 64, 15, glow(cx, y + 64, 15, '#ff9a2a'), 2.5, '#b85a10'); leafPath(cx + 6, y + 46, 7, 0.8); fs('#5fbf5a', 2, '#2f7a2a');
    rr(x + 8, y + 196, 204, 22, 10); fs(vgrad(y + 196, y + 218, '#e8e8f0', '#b8b8c8'), 3.5, '#5a5a6a');
    for (let i = 0; i < 3; i++) { rr(x + 46 + i * 64, y + 110, 14, 20, 5); fs('#d6d6e2', 3, '#5a5a6a'); }
  });
}
function cookieJarSprite() {
  return sprite('cookieJar', 120, 130, (cx, cy) => {
    shadowOn(10, 6, 0.25); rr(cx - 42, cy - 34, 84, 84, 26); fs('rgba(255,255,255,.6)', 3.5, '#7a8fa0'); shadowOff();
    ctx.save(); rr(cx - 42, cy - 34, 84, 84, 26); ctx.clip();
    [[-20, 30], [14, 32], [-4, 12], [24, 8], [-26, 6]].forEach(p => { circ(cx + p[0], cy + p[1], 18, glow(cx + p[0], cy + p[1], 18, '#e1a45e'), 2.5, '#8a5428'); ell(cx + p[0] - 5, cy + p[1] - 3, 3, 2.5, '#5b3322', 0); ell(cx + p[0] + 5, cy + p[1] + 4, 3, 2.5, '#5b3322', 0); });
    ctx.restore(); rr(cx - 42, cy - 34, 84, 84, 26); fs(null, 3.5, '#7a8fa0'); gloss(cx - 26, cy - 10, 6, 18, 0.6);
    rr(cx - 46, cy - 50, 92, 20, 10); fs(vgrad(cy - 50, cy - 30, '#ffb3c6', '#ff7aa0'), 3.5, '#9a3a5a'); circ(cx, cy - 54, 9, '#ff9ab5', 3, '#9a3a5a');
  });
}
function trashSprite() {
  return sprite('trash', 100, 120, (cx, cy) => {
    shadowOn(10, 6, 0.25); ctx.beginPath(); ctx.moveTo(cx - 32, cy - 24); ctx.lineTo(cx + 32, cy - 24); ctx.lineTo(cx + 26, cy + 44); ctx.lineTo(cx - 26, cy + 44); ctx.closePath(); fs(vgrad(cy - 24, cy + 44, '#b9c6d2', '#8a9bab'), 3.5, '#4a5a6a'); shadowOff();
    for (let i = -1; i <= 1; i++) line(cx + i * 14, cy - 14, cx + i * 12, cy + 36, 3, 'rgba(74,90,106,.5)');
    rr(cx - 38, cy - 38, 76, 16, 8); fs(vgrad(cy - 38, cy - 22, '#d4dee8', '#a8b6c4'), 3.5, '#4a5a6a'); rr(cx - 10, cy - 46, 20, 10, 5); fs('#a8b6c4', 3, '#4a5a6a');
  });
}
function plateSprite(sel) {
  return sprite('plate|' + (sel ? 1 : 0), 140, 70, (cx, cy) => {
    shadowOn(8, 5, 0.22); ell(cx, cy, 58, 22, sel ? '#fff3c4' : '#ffffff', 3.5, sel ? '#e0a020' : '#9aa8b4'); shadowOff();
    ell(cx, cy - 2, 40, 13, null, 2, sel ? 'rgba(224,160,32,.5)' : 'rgba(154,168,180,.5)');
  });
}

/* ---------- critters (customers) ---------- */
const KINDS = [
  { kind: 'bunny', cols: ['#fff3f6', '#e9dccf'] }, { kind: 'bear', cols: ['#c8915f', '#9a7058'] }, { kind: 'chick', cols: ['#ffd84d', '#ffe58a'] },
  { kind: 'frog', cols: ['#8ad47a', '#6fc6a8'] }, { kind: 'cloud', cols: ['#f6f3ff', '#e6f3ff'] }, { kind: 'hedgehog', cols: ['#c99a6b', '#b48a6a'] },
  { kind: 'cat', cols: ['#ffb36b', '#cfcfd8'] }, { kind: 'panda', cols: ['#ffffff', '#f6f2ee'] }, { kind: 'fox', cols: ['#ff9a4a', '#f08a5a'] }, { kind: 'penguin', cols: ['#4a5a7a', '#5a6a8a'] }];
const ACCS = ['none', 'bow', 'glasses', 'beanie', 'flower', 'none', 'chefhat', 'shades', 'scarf', 'phones'];
// where the last tap was (critters' eyes follow it a little)
// Each critter's own giggle: the chick is squeaky, the bear is low.
const critterPitch = k => ({ chick: 1.45, bunny: 1.25, hedgehog: 1.2, cloud: 1.15, cat: 1.1, fox: 1, frog: 0.9, penguin: 0.85, panda: 0.8, bear: 0.7 })[k] || 1;
let LOOK = { x: 500, y: 420 };
// kawaii face: big shiny eyes, eyebrows that show feelings, rosy cheeks
function drawFace(x, y, s, mood, blink, opt = {}) {
  if (CHAR_ON) return charFace(x, y, s, mood, blink, opt);
  const ex = (opt.ex || 0.3) * s, ey = y + (opt.ey != null ? opt.ey * s : -s * 0.06), er = s * (opt.er || 0.14), my = y + s * (opt.my || 0.22), lk = opt.look || { x: 0, y: 0 };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK;
  for (const sg of [-1, 1]) {
    const cx = x + sg * ex;
    if (opt.sclera) circ(cx, ey, er * 1.65, '#ffffff', s * 0.045, opt.oc || INK);
    const closed = mood === 'giggle' || (mood === 'silly' && sg < 0);
    if (closed) { ctx.beginPath(); ctx.moveTo(cx - er * 0.95, ey + er * 0.35); ctx.quadraticCurveTo(cx, ey - er * 1.1, cx + er * 0.95, ey + er * 0.35); ctx.lineWidth = s * 0.075; ctx.stroke(); }
    else if (blink > 0.5) { ctx.beginPath(); ctx.arc(cx, ey - er * 0.2, er * 0.95, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = s * 0.065; ctx.stroke(); }
    else {
      const big = mood === 'wow' ? 1.18 : 1, px = cx + lk.x * er * 0.28, py = ey + lk.y * er * 0.22;
      const g = ctx.createLinearGradient(0, py - er * 1.2, 0, py + er * 1.2); g.addColorStop(0, '#2a1814'); g.addColorStop(0.65, '#3d2620'); g.addColorStop(1, '#7a4a3a');
      ctx.beginPath(); ctx.ellipse(px, py, er * big, er * 1.22 * big, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
      circ(px + er * 0.32, py - er * 0.45, er * 0.42 * big, '#ffffff', 0); circ(px - er * 0.38, py + er * 0.42, er * 0.17, '#ffffff', 0);
      if (mood === 'sad') { ctx.save(); ctx.globalAlpha = 0.85; ell(px, py + er * 0.95, er * 0.7, er * 0.28, '#bfe6ff', 0); ctx.restore(); }
    }
    // eyebrows show the feeling
    const by = ey - er * (opt.sclera ? 2.1 : 1.75);
    ctx.lineWidth = s * 0.045;
    if (mood === 'sad') { ctx.beginPath(); ctx.moveTo(cx - sg * er * 0.9, by - er * 0.5); ctx.quadraticCurveTo(cx, by - er * 0.15, cx + sg * er * 0.85, by + er * 0.1); ctx.stroke(); }
    else if (mood === 'wow') { ctx.beginPath(); ctx.arc(cx, by + er * 0.1, er * 0.75, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  }
  // rosy cheeks
  const bl = /^#[0-9a-f]{6}$/i.test(opt.blush || '') ? [1, 3, 5].map(i => parseInt(opt.blush.slice(i, i + 2), 16)).join(',') : '255,120,150'; // the chef's blush colour (zs_wardrobe.js)
  for (const sg of [-1, 1]) { const chx = x + sg * (ex + s * 0.2), chy = my - s * 0.03, cg = ctx.createRadialGradient(chx, chy, 0, chx, chy, s * 0.15); cg.addColorStop(0, `rgba(${bl},.6)`); cg.addColorStop(1, `rgba(${bl},0)`); ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(chx, chy, s * 0.15, s * 0.1, 0, 0, TAU); ctx.fill(); }
  if (opt.beak) { // chick: a beak that opens when happy or surprised
    const open = mood === 'giggle' || mood === 'happy' || mood === 'wow' || mood === 'silly' ? s * 0.08 : 0;
    ctx.beginPath(); ctx.moveTo(x - s * 0.13, my - s * 0.04); ctx.quadraticCurveTo(x, my - s * 0.16, x + s * 0.13, my - s * 0.04); ctx.quadraticCurveTo(x, my + s * 0.02, x - s * 0.13, my - s * 0.04); fs('#ffa62a', s * 0.04, '#a8500a');
    ctx.beginPath(); ctx.moveTo(x - s * 0.1, my + open * 0.3); ctx.quadraticCurveTo(x, my + s * 0.08 + open, x + s * 0.1, my + open * 0.3); ctx.closePath(); fs('#ff8a1a', s * 0.04, '#a8500a');
    if (mood === 'silly') ell(x + s * 0.02, my + s * 0.1 + open, s * 0.05, s * 0.06, '#ff7a90', s * 0.03);
    return;
  }
  if (opt.nose) { ctx.beginPath(); ctx.moveTo(x - s * 0.06, my - s * 0.13); ctx.quadraticCurveTo(x, my - s * 0.17, x + s * 0.06, my - s * 0.13); ctx.quadraticCurveTo(x, my - s * 0.05, x - s * 0.06, my - s * 0.13); fs(opt.nose, s * 0.03, shade(opt.nose, -0.5)); circ(x - s * 0.015, my - s * 0.135, s * 0.015, '#ffffff', 0); }
  ctx.lineWidth = s * 0.05; ctx.strokeStyle = INK;
  const mw = opt.wide ? 1.7 : 1;
  if (mood === 'giggle' || mood === 'happy') { ctx.beginPath(); ctx.moveTo(x - s * 0.15 * mw, my - s * 0.03); ctx.quadraticCurveTo(x, my + s * 0.3, x + s * 0.15 * mw, my - s * 0.03); ctx.closePath(); fs('#c8364f', s * 0.045); ctx.save(); ctx.clip(); ell(x, my + s * 0.2, s * 0.09 * mw, s * 0.08, '#ff7a90', 0); ctx.restore(); }
  else if (mood === 'silly') { ctx.beginPath(); ctx.moveTo(x - s * 0.17 * mw, my - s * 0.02); ctx.quadraticCurveTo(x, my + s * 0.14, x + s * 0.17 * mw, my - s * 0.02); ctx.stroke(); ell(x + s * 0.03, my + s * 0.1, s * 0.075, s * 0.095, '#ff7a90', s * 0.035); }
  else if (mood === 'wow') { ell(x, my + s * 0.04, s * 0.075, s * 0.1, '#c8364f', s * 0.045); }
  else if (mood === 'sad') { ctx.beginPath(); ctx.arc(x, my + s * 0.13, s * 0.11 * mw, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(x - s * 0.12 * mw, my - s * 0.04); ctx.quadraticCurveTo(x - s * 0.06 * mw, my + s * 0.05, x, my - s * 0.02); ctx.quadraticCurveTo(x + s * 0.06 * mw, my + s * 0.05, x + s * 0.12 * mw, my - s * 0.04); ctx.stroke(); }
}
function drawCritter(c, x, y, r, sq = 1) {
  const col = c.col, oc = CHAR_ON ? charStroke(col) : shade(col, -0.52), lt = shade(col, 0.4), lw = CHAR_ON ? CHAR_LW : Math.max(2.5, r * 0.06), seed = c.arr || 0, mo = S().reduceMotion;
  const breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + seed) * 0.018, wig = mo ? 0 : Math.sin(T * 2.6 + seed * 1.7) * 0.06;
  const dx = LOOK.x - x, dy = LOOK.y - y, dl = Math.max(1, Math.hypot(dx, dy)), look = { x: dx / dl, y: dy / dl };
  ctx.save(); ctx.translate(x, y + r); const sv = clamp(sq, 0.7, 1.4); ctx.scale(sv / breathe, breathe / sv); ctx.translate(0, -r);
  const body = (bx, by, br, ry) => { ctx.beginPath(); ctx.ellipse(bx, by, br, ry || br, 0, 0, TAU); ctx.fillStyle = glow(bx, by, br, col); ctx.fill(); if (!CHAR_ON || CHAR_STYLE === 2) { ctx.save(); ctx.clip(); ctx.globalAlpha = CHAR_ON ? 0.13 : 0.18; ell(bx, by + br * 0.95, br * 1.1, br * 0.55, shade(col, -0.45), 0); ctx.restore(); } ctx.beginPath(); ctx.ellipse(bx, by, br, ry || br, 0, 0, TAU); ctx.lineWidth = lw; ctx.strokeStyle = oc; ctx.stroke(); };
  let face = {};
  switch (c.kind) {
    case 'bunny': {
      // one straight ear and one floppy ear, both with a pink inside
      [[-1, -0.1 + wig * 0.5, 1], [1, 0.42 + wig, 0.92]].forEach(([sg, rot, len]) => { ctx.save(); ctx.translate(sg * r * 0.36, -r * 0.72); ctx.rotate(sg * 0.12 + (sg > 0 ? rot : rot * -1)); ctx.beginPath(); ctx.ellipse(0, -r * 0.48 * len, r * 0.23, r * 0.6 * len, 0, 0, TAU); ctx.fillStyle = glow(0, -r * 0.5, r * 0.45, col); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = oc; ctx.stroke(); const pg = ctx.createLinearGradient(0, -r, 0, 0); pg.addColorStop(0, '#ffc4d4'); pg.addColorStop(1, '#ff9ab5'); ctx.beginPath(); ctx.ellipse(0, -r * 0.45 * len, r * 0.11, r * 0.42 * len, 0, 0, TAU); ctx.fillStyle = pg; ctx.fill(); ctx.restore(); });
      body(0, 0, r);
      [[-0.12, -0.98], [0.02, -1.04], [0.14, -0.97]].forEach(p => circ(p[0] * r, p[1] * r, r * 0.13, glow(p[0] * r, p[1] * r, r * 0.13, col), 0));
      face = { nose: '#ff8fab' }; break; }
    case 'bear': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * r * 0.68, -r * 0.7); ctx.rotate(sg * wig * 0.6); circ(0, 0, r * 0.3, glow(0, 0, r * 0.3, col), lw, oc); circ(0, r * 0.03, r * 0.16, shade(col, 0.38), 0); ctx.restore(); }
      body(0, 0, r);
      ell(0, r * 0.24, r * 0.34, r * 0.25, glow(0, r * 0.2, r * 0.3, shade(col, 0.5)), lw * 0.6, shade(col, -0.2));
      ctx.beginPath(); ctx.moveTo(-r * 0.1, r * 0.1); ctx.quadraticCurveTo(0, r * 0.05, r * 0.1, r * 0.1); ctx.quadraticCurveTo(r * 0.06, r * 0.2, 0, r * 0.2); ctx.quadraticCurveTo(-r * 0.06, r * 0.2, -r * 0.1, r * 0.1); fs('#3a2218', 0); ell(-r * 0.03, r * 0.1, r * 0.03, r * 0.018, 'rgba(255,255,255,.7)', 0);
      face = { my: 0.32 }; break; }
    case 'chick': {
      ctx.save(); ctx.translate(0, -r * 0.95); ctx.rotate(wig * 0.8);
      [[-0.25, -0.4], [0, -0.55], [0.25, -0.38]].forEach(([fx, fy], i) => { ctx.beginPath(); ctx.moveTo(fx * r * 0.3, 0); ctx.quadraticCurveTo(fx * r, fy * r * 0.7, fx * r * 0.9 + (i - 1) * r * 0.05, fy * r * 0.55); ctx.lineWidth = r * 0.09; ctx.strokeStyle = oc; ctx.stroke(); ctx.lineWidth = r * 0.05; ctx.strokeStyle = shade(col, -0.05); ctx.stroke(); });
      ctx.restore();
      body(0, 0, r);
      face = { beak: true, my: 0.24 }; break; }
    case 'frog': {
      for (const sg of [-1, 1]) circ(sg * r * 0.45, -r * 0.76, r * 0.33, glow(sg * r * 0.45, -r * 0.76, r * 0.33, col), lw, oc);
      body(0, 0, r * 1.08, r * 0.92);
      for (const sg of [-1, 1]) circ(sg * r * 0.45, -r * 0.76, r * 0.28, glow(sg * r * 0.45, -r * 0.76, r * 0.3, col), 0);
      ell(0, r * 0.42, r * 0.62, r * 0.3, 'rgba(255,255,255,.28)', 0);
      [[-0.62, 0.05], [0.7, 0.18], [0.5, -0.32]].forEach(p => circ(p[0] * r, p[1] * r, r * 0.06, shade(col, -0.18), 0));
      face = { ex: 0.45, ey: -0.76, er: 0.13, sclera: true, oc, my: 0.18, wide: true }; break; }
    case 'cloud': {
      const P = [[0, 0.05, 0.85], [-0.62, 0.2, 0.55], [0.62, 0.2, 0.55], [-0.35, -0.52, 0.55], [0.36, -0.55, 0.6]];
      ctx.lineWidth = lw * 2; ctx.strokeStyle = oc; for (const p of P) { ctx.beginPath(); ctx.arc(p[0] * r, p[1] * r, p[2] * r, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = glow(0, -r * 0.1, r * 1.1, col); for (const p of P) { ctx.beginPath(); ctx.arc(p[0] * r, p[1] * r, p[2] * r, 0, TAU); ctx.fill(); }
      ctx.save(); ctx.globalAlpha = 0.25; ell(0, r * 0.6, r * 0.9, r * 0.22, '#9fc4ef', 0); ctx.restore();
      if (!mo) { const tw = 0.5 + 0.5 * Math.sin(T * 3 + seed); ctx.save(); ctx.globalAlpha = tw; starPath(r * 0.72, -r * 0.62, r * 0.1, 4, 0.4); fs('#ffe066', 0); ctx.restore(); }
      face = {}; break; }
    case 'hedgehog': {
      for (let layer = 0; layer < 2; layer++) {
        ctx.beginPath(); const n = 15, R1 = layer ? 1.18 : 1.32; for (let i = 0; i <= n * 2; i++) { const a = Math.PI * (0.88 + (i / (n * 2)) * 1.24), rad = i % 2 ? r * 0.96 : r * R1; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath();
        fs(layer ? shade(col, -0.18) : shade(col, -0.42), lw, oc);
      }
      for (const sg of [-1, 1]) circ(sg * r * 0.55, -r * 0.62, r * 0.14, shade(col, 0.3), lw * 0.8, oc);
      body(0, 0, r);
      ell(0, r * 0.12, r * 0.74, r * 0.64, glow(0, r * 0.05, r * 0.7, shade(col, 0.55)), 0);
      face = { my: 0.26 };
      circ(0, r * 0.1, r * 0.075, '#2a1814', 0); circ(-r * 0.02, r * 0.08, r * 0.022, '#ffffff', 0); break; }
    case 'cat': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.rotate(sg * wig * 0.4); ctx.beginPath(); ctx.moveTo(sg * r * 0.18, -r * 0.88); ctx.quadraticCurveTo(sg * r * 0.62, -r * 1.3, sg * r * 0.8, -r * 1.06); ctx.lineTo(sg * r * 0.86, -r * 0.42); ctx.closePath(); fs(glow(sg * r * 0.5, -r * 0.9, r * 0.4, col), lw, oc);
        ctx.beginPath(); ctx.moveTo(sg * r * 0.32, -r * 0.84); ctx.quadraticCurveTo(sg * r * 0.6, -r * 1.12, sg * r * 0.72, -r * 0.98); ctx.lineTo(sg * r * 0.74, -r * 0.58); ctx.closePath(); fs('#ffb0c4', 0); ctx.restore(); }
      body(0, 0, r);
      if (col === '#ffb36b') for (const sg of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(sg * r * 0.22 - r * 0.06, -r * 0.98); ctx.quadraticCurveTo(sg * r * 0.22, -r * 0.78, sg * r * 0.22 + r * 0.04, -r * 0.66); ctx.lineWidth = r * 0.07; ctx.strokeStyle = shade(col, -0.25); ctx.lineCap = 'round'; ctx.stroke(); }
      for (const sg of [-1, 1]) for (const k of [-1, 1]) line(sg * r * 0.36, r * (0.16 + k * 0.05), sg * r * 0.78, r * (0.1 + k * 0.12), lw * 0.55, 'rgba(70,40,30,.45)');
      face = { nose: '#ff8fab', my: 0.27 }; break; }
    case 'panda': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * r * 0.66, -r * 0.72); ctx.rotate(sg * wig * 0.6); circ(0, 0, r * 0.28, glow(0, 0, r * 0.28, '#4a4a58'), lw, '#22222a'); ctx.restore(); }
      body(0, 0, r);
      for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * r * 0.3, -r * 0.1); ctx.rotate(sg * 0.5); ell(0, 0, r * 0.25, r * 0.31, '#4a4a58', 0); ctx.restore(); }
      ell(0, r * 0.14, r * 0.09, r * 0.06, '#2a2a33', 0);
      face = { sclera: true, oc: '#22222a', er: 0.1, my: 0.3 }; break; }
    case 'fox': {
      for (const sg of [-1, 1]) { ctx.save(); ctx.rotate(sg * wig * 0.4); ctx.beginPath(); ctx.moveTo(sg * r * 0.16, -r * 0.86); ctx.lineTo(sg * r * 0.66, -r * 1.36); ctx.lineTo(sg * r * 0.9, -r * 0.46); ctx.closePath(); fs(glow(sg * r * 0.5, -r * 0.9, r * 0.4, col), lw, oc);
        ctx.beginPath(); ctx.moveTo(sg * r * 0.52, -r * 1.18); ctx.lineTo(sg * r * 0.66, -r * 1.36); ctx.lineTo(sg * r * 0.74, -r * 1.12); ctx.closePath(); fs('#4a2a22', 0); ctx.restore(); }
      body(0, 0, r);
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, r, 0, 0, TAU); ctx.clip();
      ctx.beginPath(); ctx.moveTo(-r, r * 0.05); ctx.quadraticCurveTo(-r * 0.4, -r * 0.05, 0, r * 0.18); ctx.quadraticCurveTo(r * 0.4, -r * 0.05, r, r * 0.05); ctx.lineTo(r, r); ctx.lineTo(-r, r); ctx.closePath(); fs('#fff4e8', 0); ctx.restore();
      face = { nose: '#3a2218', my: 0.3 }; break; }
    case 'penguin': {
      body(0, 0, r);
      ctx.beginPath(); ctx.moveTo(0, -r * 0.62); ctx.bezierCurveTo(r * 0.5, -r * 0.82, r * 0.82, -r * 0.2, r * 0.66, r * 0.3); ctx.quadraticCurveTo(r * 0.4, r * 0.86, 0, r * 0.9); ctx.quadraticCurveTo(-r * 0.4, r * 0.86, -r * 0.66, r * 0.3); ctx.bezierCurveTo(-r * 0.82, -r * 0.2, -r * 0.5, -r * 0.82, 0, -r * 0.62); ctx.closePath(); fs(glow(0, 0, r * 0.8, '#ffffff'), 0);
      ell(0, -r * 0.62, r * 0.12, r * 0.06, shade(col, 0.25), 0);
      face = { beak: true, my: 0.24 }; break; }
  }
  gloss(-r * 0.4, -r * 0.5, r * 0.24, r * 0.12, 0.5);
  drawFace(0, -r * 0.08, r, c.mood, c.blink, { ...face, look, blush: c.blush });
  critterAcc(c, r);
  ctx.restore();
}

// A critter's accessory, its critic beret and its VIP crown (r: its size), drawn at its centre.
function critterAcc(c, r) {
  // accessories make every visitor a little different
  // Special guests already wear a crown or beret. Frogs have raised eyes,
  // so their small accessories sit on the side of the face instead.
  const frog = c.kind === 'frog';
  const acc = c.critic || c.vip || (frog && !['bow', 'flower', 'scarf'].includes(c.acc)) ? 'none' : c.acc;
  if (acc === 'bow') { ctx.save(); ctx.translate(frog ? r * 0.81 : r * 0.55, frog ? -r * 0.34 : -r * 0.62);
    const size = r / (frog ? 88 : 64); ctx.scale(size, size); ctx.rotate(0.3); ell(-12, 0, 13, 9, '#ff5a8a', 3, '#9a1a4a'); ell(12, 0, 13, 9, '#ff5a8a', 3, '#9a1a4a'); circ(0, 0, 6, '#ff8fb0', 3, '#9a1a4a'); ctx.restore(); }
  else if (acc === 'glasses') { for (const sg of [-1, 1]) circ(sg * r * 0.3, -r * 0.14, r * 0.2, 'rgba(255,255,255,.15)', 3.5, '#3a3a5a'); line(-r * 0.1, -r * 0.16, r * 0.1, -r * 0.16, 3.5, '#3a3a5a'); }
  else if (acc === 'beanie') { ctx.beginPath(); ctx.arc(0, -r * 0.58, r * 0.62, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); fs(glow(0, -r * 0.8, r * 0.6, '#6fb4ff'), 4, '#2a5a9a'); rr(-r * 0.62, -r * 0.66, r * 1.24, r * 0.18, r * 0.09); fs('#4f94e0', 3.5, '#2a5a9a'); circ(0, -r * 1.22, r * 0.12, '#ffffff', 3, '#2a5a9a'); }
  else if (acc === 'chefhat') { ctx.save(); ctx.translate(r * 0.08, -r * 0.82); ctx.rotate(0.12); [[-0.22, -0.2, 0.2], [0, -0.3, 0.24], [0.22, -0.2, 0.2]].forEach(([a, b, q]) => circ(a * r, b * r, q * r, '#ffffff', 3, '#b8a49a')); rr(-r * 0.32, -r * 0.18, r * 0.64, r * 0.26, 6); fs('#ffffff', 3, '#b8a49a'); ctx.restore(); }
  else if (acc === 'shades') { for (const sg of [-1, 1]) { rr(sg * r * 0.3 - r * 0.2, -r * 0.26, r * 0.4, r * 0.24, r * 0.1); fs('#2a2a3a', 3, '#1a1a24'); gloss(sg * r * 0.3 - r * 0.08, -r * 0.2, r * 0.07, r * 0.03, 0.6); } line(-r * 0.1, -r * 0.18, r * 0.1, -r * 0.18, 3.5, '#1a1a24'); }
  else if (acc === 'scarf') { ctx.save(); ctx.beginPath(); ctx.ellipse(0, r * 0.66, r * 0.66, r * 0.17, 0, 0, TAU); fs(glow(0, r * 0.62, r * 0.6, '#ff6a6a'), 3, '#9a1a2a'); for (let i = -2; i <= 2; i++) line(i * r * 0.22, r * 0.52, i * r * 0.22, r * 0.8, 3, 'rgba(255,255,255,.55)'); rr(r * 0.28, r * 0.66, r * 0.2, r * 0.36, 5); fs('#ff6a6a', 3, '#9a1a2a'); ctx.restore(); }
  else if (acc === 'phones') { ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.86, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = r * 0.1; ctx.strokeStyle = '#5a6ad8'; ctx.lineCap = 'round'; ctx.stroke(); for (const sg of [-1, 1]) { rr(sg * r * 0.86 - r * 0.13, -r * 0.42, r * 0.26, r * 0.38, r * 0.1); fs(glow(sg * r * 0.86, -r * 0.3, r * 0.2, '#7a8af0'), 3, '#2a3a9a'); } }
  else if (acc === 'flower') { ctx.save(); ctx.translate(frog ? -r * 0.87 : -r * 0.6, frog ? -r * 0.34 : -r * 0.62);
    ctx.scale(r / 64, r / 64); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(Math.cos(a) * 8, Math.sin(a) * 8, 7, '#ffd34d', 2.5, '#a8800a'); } circ(0, 0, 5, '#ff7a3a', 2, '#a84a0a'); ctx.restore(); }
  else if (acc === 'santa') { ctx.save(); ctx.translate(0, -r * 0.7); ctx.beginPath(); ctx.moveTo(-r * 0.55, 0); ctx.quadraticCurveTo(-r * 0.1, -r * 0.75, r * 0.45, -r * 0.62); ctx.quadraticCurveTo(r * 0.35, -r * 0.3, r * 0.55, 0); ctx.closePath(); fs(glow(0, -r * 0.3, r * 0.6, '#ff3a4a'), 3.5, '#8a1428'); rr(-r * 0.62, -r * 0.08, r * 1.24, r * 0.22, r * 0.11); fs('#ffffff', 3, '#b8c4d0'); circ(r * 0.5, -r * 0.62, r * 0.13, '#ffffff', 3, '#b8c4d0'); ctx.restore(); }
  else if (acc && acc !== 'none') seasonAcc(acc, r);
  // a food critic wears a beret and a monocle
  if (c.critic) { const fr = frog; ctx.save(); ctx.translate(-r * 0.1, fr ? -r * 1.17 : -r * 0.8); if (fr) ctx.scale(0.82, 0.68); ctx.rotate(-0.25); ell(0, 0, r * 0.58, r * 0.2, glow(0, -4, r * 0.5, '#7a3a8a'), 3, '#3a1a4a'); circ(0, -r * 0.18, r * 0.06, '#7a3a8a', 2.5, '#3a1a4a'); ctx.restore();
    if (!fr) circ(r * 0.3, -r * 0.12, r * 0.2, 'rgba(255,255,255,.18)', 3.5, '#c8a040'); if (!fr) { ctx.beginPath(); ctx.moveTo(r * 0.48, -r * 0.04); ctx.quadraticCurveTo(r * 0.62, r * 0.3, r * 0.46, r * 0.5); ctx.lineWidth = 2; ctx.strokeStyle = '#c8a040'; ctx.stroke(); } }
  // a star guest wears a little gold crown
  if (c.vip && !c.critic) { ctx.save(); ctx.translate(0, -r * 0.92); if (frog) ctx.scale(0.56, 0.85); ctx.beginPath(); ctx.moveTo(-r * 0.34, 0); ctx.lineTo(-r * 0.38, -r * 0.34); ctx.lineTo(-r * 0.17, -r * 0.16); ctx.lineTo(0, -r * 0.42); ctx.lineTo(r * 0.17, -r * 0.16); ctx.lineTo(r * 0.38, -r * 0.34); ctx.lineTo(r * 0.34, 0); ctx.closePath(); fs(glow(0, -r * 0.2, r * 0.4, '#ffd23d'), 3.5, '#9a6a0a'); circ(0, -r * 0.08, r * 0.06, '#ff5a7a', 2, '#9a1a3a'); ctx.restore(); }
}
// little paws resting on the counter (lift = 0..1 brings them up to the mouth while eating)
function drawPaws(c, x, y, r, lift = 0) {
  const col = c.col, oc = shade(col, -0.52), lw = Math.max(2, r * 0.05), base = y + r + 2;
  for (const sg of [-1, 1]) {
    const px = x + sg * lerp(r * 0.52, r * 0.24, lift), py = lerp(base, y + r * 0.5, lift);
    ctx.save(); ctx.translate(px, py); ctx.rotate(sg * lift * -0.5);
    if (c.kind === 'chick') { ctx.beginPath(); ctx.moveTo(sg * r * 0.2, -r * 0.08); ctx.quadraticCurveTo(-sg * r * 0.05, -r * 0.16, -sg * r * 0.22, r * 0.02); ctx.quadraticCurveTo(-sg * r * 0.02, r * 0.1, sg * r * 0.2, r * 0.06); ctx.closePath(); fs(glow(0, 0, r * 0.2, shade(col, -0.05)), lw, oc); line(-sg * r * 0.02, -r * 0.04, -sg * r * 0.14, r * 0.02, lw * 0.6, 'rgba(0,0,0,.18)'); }
    else if (c.kind === 'frog') { ell(0, 0, r * 0.17, r * 0.1, glow(0, 0, r * 0.18, col), lw, oc); [-0.12, 0, 0.12].forEach(fx => circ(fx * r, -r * 0.08, r * 0.055, shade(col, 0.15), lw * 0.7, oc)); }
    else if (c.kind === 'cloud') { [-0.09, 0.09].forEach(fx => circ(fx * r, 0, r * 0.11, glow(fx * r, 0, r * 0.12, col), lw, oc)); }
    else { ell(0, 0, r * 0.19, r * 0.12, glow(0, -r * 0.03, r * 0.2, col), lw, oc); line(-r * 0.05, -r * 0.03, -r * 0.05, r * 0.06, lw * 0.6, 'rgba(0,0,0,.25)'); line(r * 0.05, -r * 0.03, r * 0.05, r * 0.06, lw * 0.6, 'rgba(0,0,0,.25)'); if (c.kind === 'bear') ell(0, r * 0.02, r * 0.07, r * 0.04, '#ff9ab5', 0); }
    ctx.restore();
  }
}
/* ---------- happiness face: a smiley inside a ring that empties as patience runs out ---------- */
function drawMoodFace(x, y, f, r = 15) {
  const tier = f > 0.6 ? 2 : f > 0.3 ? 1 : 0, col = ['#ff6a5a', '#ffc23d', '#4fcf7a'][tier], oc = ['#9a2a1a', '#9a6a0a', '#1f7a3e'][tier];
  circ(x, y, r + 6, '#ffffff', 3, '#c9a896');
  ctx.beginPath(); ctx.arc(x, y, r + 3, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f, 0, 1)); ctx.lineWidth = 4.5; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
  circ(x, y, r - 1, glow(x, y, r, col), 2.5, oc);
  circ(x - r * 0.33, y - r * 0.18, r * 0.12, INK, 0); circ(x + r * 0.33, y - r * 0.18, r * 0.12, INK, 0);
  ctx.beginPath(); if (tier === 2) ctx.arc(x, y + r * 0.08, r * 0.42, 0.15 * Math.PI, 0.85 * Math.PI); else if (tier === 1) { ctx.moveTo(x - r * 0.34, y + r * 0.32); ctx.lineTo(x + r * 0.34, y + r * 0.32); } else ctx.arc(x, y + r * 0.62, r * 0.38, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  if (tier === 0) { ctx.beginPath(); ctx.moveTo(x + r * 0.72, y - r * 0.6); ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.1, x + r * 0.72, y - r * 0.05); ctx.quadraticCurveTo(x + r * 0.5, y - r * 0.1, x + r * 0.72, y - r * 0.6); fs('#9fd6ff', 1.5, '#2f5f8f'); }
}
/* ---------- icons ---------- */
function coinIcon(x, y, r = 16) { circ(x, y, r, glow(x, y, r, '#ffcf3d'), 3, '#a8740a'); circ(x, y, r * 0.62, null, 2, 'rgba(168,116,10,.6)'); starPath(x, y, r * 0.42); fs('#fff1a8', 0); }
function starIcon(x, y, r, on) { starPath(x, y, r, 5, 0.5); fs(on ? glow(x, y, r, '#ffd23d') : '#efe4dc', Math.max(2.5, r * 0.14), on ? '#a8740a' : '#cdbdb2'); if (on) gloss(x - r * 0.25, y - r * 0.3, r * 0.22, r * 0.12, 0.7); }
function lockIcon(x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, -10, 11, Math.PI, 0); ctx.lineWidth = 6; ctx.strokeStyle = '#8a7a74'; ctx.stroke(); rr(-16, -10, 32, 26, 7); fs('#c9b9b2', 3.5, '#6a5a54'); circ(0, 2, 4, '#6a5a54', 0); ctx.restore(); }
function heartIcon(x, y, s, full) { heartPath(x, y, s); fs(full ? glow(x, y, s, '#ff5a7a') : 'rgba(255,255,255,.7)', 2.5, full ? '#9a1a3a' : '#d8b8c0'); }
/* ---------- buttons (STYLE-GUIDE 3): one soft look for every kind ----------
   A flat colour with a gentle top-to-bottom tint, a thin rim one shade darker, a slim 4-unit press base and a small soft
   shadow; no gloss. Labels are bold white with a soft shadow (btnLabel). Every face keeps the tap area and centre it had;
   the coloured face sits 2 units above the centre, so labels drawn at y - 4 sit on it. BTN_DOWN (set while a button is
   squashed) presses the face down onto its base. */
let BTN_DOWN = false, BTN_LBL = true; // BTN_LBL: false while a kitchen scene draws, so its own outlined text and icons keep their look
// A rounded face w x h centred at (cx, cy). r: corner radius.
function btnFace(cx, cy, w, h, r, color, down = false) {
  const X = cx - w / 2, Y = cy - h / 2, b = down ? 1.5 : 4;
  shadowOn(down ? 4 : 8, down ? 1.5 : 3, 0.2); rr(X, Y + 4 - b, w, h - 4 + b, r); fs(shade(color, -0.22), 0); shadowOff();
  rr(X, Y + 4 - b, w, h - 4, r); fs(vgrad(Y, Y + h - 4, shade(color, 0.16), shade(color, -0.03)), 2, shade(color, -0.2));
}
// the button: a rounded face from a sprite cached per size, colour and press
function button(x, y, w, h, color, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const down = BTN_DOWN, key = `btn2|${w}|${h}|${color}${down ? '|d' : ''}`;
  blit(sprite(key, w + 30, h + 30, (cx, cy) => btnFace(cx, cy, w, h, h / 2.4, color, down)), 0, 0, w + 30, h + 30);
  ctx.restore();
}
// The round corner buttons (radius r, centred at 0, 0): coloured ones, and the light ones (Settings, Leaderboard, Photo albums).
/* Shadow cache (smooth.mjs): a piece with a soft shadow (shadowBlur) is drawn once into a canvas lined up with the screen's
   pixels (the same scale and the same part-pixel offset as the screen) and copied after that, so a steady frame paints no
   soft shadow and looks the same. The key holds the transform, so a new size, density (DPR) or screen size makes a new
   copy. While a piece is new or keeps changing place or size (it slides, pulses or bounces), its last copy is stretched into
   place instead, and a new exact copy waits until it has stayed put for three frames, so an animation makes no canvases.
   A second piece with the same look in one frame, not seen last frame, gets its own copy at once, so still pictures stay
   exact. (x0, y0, w, h): the piece and its shadow, in the current units. Exact copies live in spriteCache, within its
   memory budget. */
const shadowLast = new Map(), shadowAny = new Map(), shadowFrame = { now: 0, prev: 0 };
function shadowCached(key, x0, y0, w, h, draw) {
  const m = ctx.getTransform();
  if (m.b || m.c || m.a <= 0 || m.d <= 0 || GOLD_SHEEN) return draw();
  const ax = m.a * x0 + m.e, ay = m.d * y0 + m.f, ix = Math.floor(ax), iy = Math.floor(ay), fx = ax - ix, fy = ay - iy;
  const exact = `sh|${key}|${m.a.toFixed(4)}|${m.d.toFixed(4)}|${fx.toFixed(2)}|${fy.toFixed(2)}`;
  if (shadowFrame.now !== last) { shadowFrame.prev = shadowFrame.now; shadowFrame.now = last; }
  let c = spriteCache.get(exact);
  const seen = shadowAny.get(key), again = !!seen && seen.t === last; // again: a second piece with this look in this frame
  if (seen && !again) { seen.p = seen.t; seen.t = last; }
  const lastFrame = !!seen && seen.p === shadowFrame.prev; // a piece with this look was drawn last frame too
  if (c) keepRecent(spriteCache, exact, c);
  else {
    const prev = shadowLast.get(exact), any = seen, run = !prev ? 1 : prev.t === last ? prev.n : prev.t === shadowFrame.prev ? prev.n + 1 : 1;
    if (shadowLast.size > 400) shadowLast.clear();
    shadowLast.set(exact, { t: last, n: run });
    if (any && run < 3 && (lastFrame || !again)) { // moving, sliding, bouncing or just appearing: stretch the last copy into place
      ctx.drawImage(any.c, x0 - any.x0 - any.ox / any.a, y0 - any.y0 - any.oy / any.d, any.c.width / any.a, any.c.height / any.d); return; }
    const font = ctx.font, align = ctx.textAlign, base = ctx.textBaseline, ox = m.e - ix, oy = m.f - iy;
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * m.a + fx) + 1); c.height = Math.max(1, Math.ceil(h * m.d + fy) + 1);
    const g = c.getContext('2d'); g.setTransform(m.a, 0, 0, m.d, m.e - ix, m.f - iy); g.font = font; g.textAlign = align; g.textBaseline = base; withCtx(g, draw);
    spriteCache.set(exact, c); trimSprites();
    if (shadowAny.size > 300) shadowAny.clear();
    shadowAny.set(key, { c, k: exact, a: m.a, d: m.d, ox, oy, x0, y0, t: last, p: seen && seen.p });
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, ix, iy); ctx.restore();
}
function roundBtn(r, col) { const p = r * 0.5 + 8; shadowCached(`rb|${r}|${col}`, -r - p, -r - p, 2 * r + 2 * p, 2 * r + 2 * p + 3, () => roundBtn0(r, col)); }
function roundLight(r) { const p = r * 0.5 + 8; shadowCached(`rl|${r}`, -r - p, -r - p, 2 * r + 2 * p, 2 * r + 2 * p + 3, () => roundLight0(r)); }
function offPill(x, y, w, h, r) { const p = 14; shadowCached(`op|${x}|${y}|${w}|${h}|${r}`, x - p, y - p, w + 2 * p, h + 2 * p + 2, () => offPill0(x, y, w, h, r)); }
function roundBtn0(r, col) { shadowOn(7, 3, 0.2); circ(0, 3, r, shade(col, -0.22), 0); shadowOff(); circ(0, 0, r, vgrad(-r, r, shade(col, 0.16), shade(col, -0.03)), 2, shade(col, -0.2)); }
function roundLight0(r) { shadowOn(7, 3, 0.16); circ(0, 0, r, vgrad(-r, r, '#ffffff', '#fff1e2'), 2, '#e2bfa6'); shadowOff(); }
// A plain white pill drawn in place (an unpicked difficulty), and the grey plate on a locked card.
function offPill0(x, y, w, h, r) { shadowOn(6, 2, 0.14); rr(x, y, w, h, r); fs('#ffffff', 1.5, '#e6cbb9'); shadowOff(); }
function lockPlate(x, y, w, h, r) { rr(x, y, w, h, r); fs('#f2e8e0', 1.5, '#e2d2c6'); }
// A white button label (white text that used to have a thick outline in the button's dark shade oc): a soft shadow in oc.
function btnLabel(s, x, y, size, color, oc) {
  const tw = ctx.measureText(s).width, a = ctx.textAlign, p = size * 0.5, lx = a === 'center' ? x - tw / 2 : a === 'right' || a === 'end' ? x - tw : x;
  // only the soft shadow is cached (text drawn on a spare canvas is smoothed differently); the letters are drawn on the screen
  shadowCached(`lb|${s}|${ctx.font}|${oc}|${a}|${ctx.textBaseline}`, lx - p, y - size * 0.9 - p * 0.4, tw + 2 * p, size * 1.8 + p * 1.2, () => {
    const k = ctx.getTransform().a, off = 4096; // the letters far off to the left, their shadow thrown back into place
    ctx.save(); ctx.shadowColor = hexA(oc, 0.6); ctx.shadowBlur = size * 0.12 * RS; ctx.shadowOffsetY = size * 0.07 * RS; ctx.shadowOffsetX = off; ctx.fillStyle = '#000'; ctx.fillText(s, x - off / k, y); ctx.restore();
  });
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
const hexA = (c, a) => { if (c[0] !== '#') return c; const n = c.length === 4 ? c.slice(1).split('').map(v => v + v).join('') : c.slice(1, 7); return `rgba(${parseInt(n.slice(0, 2), 16)},${parseInt(n.slice(2, 4), 16)},${parseInt(n.slice(4, 6), 16)},${a})`; };
// An INK outline under a coloured stroke (the icons' white lines). In an icon of a/b/c the outline is ICON_LW wide each side, tinted.
function inkStroke(wo, wi, col = '#ffffff') {
  ctx.lineWidth = ICON_ON ? wi + 2 * ICON_LW : wo; ctx.strokeStyle = ICON_ON ? iconInk(null) : INK; ctx.stroke();
  ctx.lineWidth = wi; ctx.strokeStyle = col; ctx.stroke();
}
function playIcon(x, y, s, c = '#ffffff') { ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.55); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x - s * 0.4, y + s * 0.55); ctx.closePath(); fs(c, 4); }
function retryIcon(x, y, s) { ctx.beginPath(); ctx.arc(x, y, s * 0.5, -0.4, Math.PI * 1.5); ctx.lineCap = 'round'; inkStroke(s * 0.3, s * 0.16, '#fff'); ctx.beginPath(); ctx.moveTo(x + s * 0.2, y - s * 0.72); ctx.lineTo(x + s * 0.55, y - s * 0.45); ctx.lineTo(x + s * 0.15, y - s * 0.22); ctx.closePath(); fs('#ffffff', 3); }
function mapIcon(x, y, s) {
  // a folded paper map with a red pin
  const k = s / 44; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-27, -16); ctx.lineTo(-9, -22); ctx.lineTo(9, -16); ctx.lineTo(27, -22); ctx.lineTo(27, 18); ctx.lineTo(9, 24); ctx.lineTo(-9, 18); ctx.lineTo(-27, 24); ctx.closePath(); fs('#ffffff', 3.5);
  ctx.beginPath(); ctx.moveTo(-9, -22); ctx.lineTo(-9, 18); ctx.moveTo(9, -16); ctx.lineTo(9, 24); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(74,42,34,.35)'; ctx.stroke();
  ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(-20, 12); ctx.quadraticCurveTo(-4, -8, 14, 2); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ff8a6a'; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(14, 6); ctx.quadraticCurveTo(6, -6, 14, -14); ctx.quadraticCurveTo(22, -6, 14, 6); fs('#ff5a6a', 2.5, '#8a1a2a'); circ(14, -7, 2.5, '#ffffff', 0);
  ctx.restore();
}

/* ---------- café backgrounds (cached once per screen size) ---------- */
let BGC = null; // a battle kitchen brings its own background cache (it draws into its own half-screen canvas)
function bgLayer(key, draw) {
  if (previewRoom) return draw();
  const cache = BGC || bgCache, cw = ctx.canvas.width, ch = ctx.canvas.height;
  let c = cache.get(key);
  if (!c || c.width !== cw || c.height !== ch) { c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); g.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY); withCtx(g, draw); if (key.includes('|ph')) for (const k of [...cache.keys()]) if (k.includes('|ph')) cache.delete(k); cache.set(key, c);
    for (const k of cache.keys()) { if (cache.size <= BG_KEEP) break; cache.delete(k); } }
  else keepRecent(cache, key, c);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
}
// A still piece of the scene that sits between live layers (worktops, lamp glows, booths): painted once into a
// small canvas lined up with the screen's own pixels, then copied 1:1, so it looks the same as drawing it each
// frame but costs one copy (soft shadows and big gradients are slow to paint, on iPhones most of all).
// x0..y1 is a generous box in stage units around everything draw() paints. Falls back to drawing directly
// while rotated or see-through, and in My Café's live preview.
function paintOnce(key, x0, y0, x1, y1, draw) {
  const t = ctx.getTransform();
  if (previewRoom || t.b || t.c || t.a <= 0 || t.d <= 0 || ctx.globalAlpha !== 1 || ctx.globalCompositeOperation !== 'source-over') return draw();
  const fx = t.e - Math.floor(t.e), fy = t.f - Math.floor(t.f);
  const px0 = Math.floor(t.a * x0 + fx), py0 = Math.floor(t.d * y0 + fy), pw = Math.ceil(t.a * x1 + fx) - px0, ph = Math.ceil(t.d * y1 + fy) - py0;
  if (pw <= 0 || ph <= 0) return;
  const k = 'once|' + key + '|' + t.a.toFixed(4) + ',' + t.d.toFixed(4) + ',' + fx.toFixed(3) + ',' + fy.toFixed(3) + '|' + x0 + ',' + y0 + ',' + x1 + ',' + y1;
  let c = spriteCache.get(k);
  if (c) keepRecent(spriteCache, k, c);
  else {
    c = document.createElement('canvas'); c.width = pw; c.height = ph;
    const g = c.getContext('2d'); g.setTransform(t.a, 0, 0, t.d, fx - px0, fy - py0);
    withCtx(g, draw); spriteCache.set(k, c); trimSprites();
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, Math.floor(t.e) + px0, Math.floor(t.f) + py0); ctx.restore();
}
function fillView(c) { ctx.fillStyle = c; ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, VY1 - VY0 + 4); }
// Painted once into the wall layer. Muted outlines separate decor from tap targets.
// hold: the holding shelf upgrade takes the jar's half of this shelf (zk_playups.js draws it live)
function drawPantryShelf(x, shop, left, stall, hold = false) {
  const id = shop ? shop.id : 'bakery', edge = '#87553d';
  ctx.save(); ctx.translate(x, 183); ctx.globalAlpha = 0.8;
  for (const dx of [-56, 56]) {
    rr(dx - 7, 5, 14, 20, 5); fs('#bc7f52', 2.5, edge);
    circ(dx, 17, 2, '#ffdfa8', 0);
  }
  shadowOn(6,5,0.24); rr(-79, 0, 158, 12, 6); fs(vgrad(0, 12, '#ffda99', '#bb7445'), 3, edge);
  shadowOff(); line(-72, 3, 72, 3, 2, '#fff1c9');
  // A framed house special, with a different recipe on each wall.
  const sign = left ? 30 : -30;
  // A café's neon sign (zl_mycafe.js) stands in for the right-hand frame while it's up.
  if (!left && stall == null && typeof myExtraShop === 'function' && myExtraShop(1)) { /* the sign is drawn by zl_mycafe.js */ } else {
  rr(sign - 37, -62, 74, 62, 8); fs('#d5945b', 3, edge);
  rr(sign - 32, -57, 64, 52, 5); fs('#fff5da', 2, edge);
  const own=stall==null&&(shop?left:true)&&typeof wallPhoto==='function'?wallPhoto(shop?P.shop:'bakery'):null;
  if(own){
    // The chef's newest album photo hangs here, with a little gold star.
    const f=Math.min(58/own.w,46/own.h,0.7),w=own.w*f,h=own.h*f;
    ctx.drawImage(own.c,sign-w/2,-8-h,w,h);
    starPath(sign+31,-58,8,5,0.45); fs('#ffd23d',2,'#c48a1c');
  }
  else if(stall!=null){
    // Leave a margin inside the frame for the cherry and smoothie straw.
    const [y,k]=stall===1?[-24,.22]:stall===3?[-27,.27]:[-30,stall===6 ? .29 : .30];
    stallDish(stall,stalls[stall].sample,sign,y,k);
  }
  else if (shop) {
    const choice = shop.choices[left ? 0 : 2].id;
    const tall=shop.index===1||shop.index===3;
    const base=id==='pizza' ? -30 : id==='burger'||shop.index===6||tall ? -11 : -16;
    const size=id==='burger'||tall ? .42 : shop.index===6 ? .48 : .52;
    shop.draw({ k: 'g', cooked: true, choice, tops: shop.tops.slice(left ? 0 : 2, left ? 2 : 4).map(t => t.id) },
      sign,base,size);
  } else drawCupcake({ state: 'baked', frost: 'straw', cherry: true, spr: true }, sign, -22, 0.32);
  }
  if (hold) { ctx.restore(); return; }
  ctx.translate(-sign * 1.4, 0);
  if (id === 'burger') {
    for (const dx of [-12, 12]) {
      const h = dx < 0 ? -39 : -33;
      line(dx, h, dx, h - 14, 6, edge);
      rr(dx - 10, h, 20, -h, 7); fs(dx < 0 ? '#ed5840' : '#ffc343', 2.5, edge);
      rr(dx - 9, -24, 18, 12, 4); fs('#fff3d4', 0);
      line(dx - 4, h + 5, dx - 4, h + 9, 3, '#fff6cd');
    }
  } else {
    if (id === 'taco') {
      for (const [dx, h] of [[-14, -36], [13, -43], [0, -54]]) {
        rr(dx - 7, h, 14, -h - 12, 7); fs('#6fb878', 2.5, '#446e46');
        line(dx - 2, h + 6, dx - 2, h + 14, 2, '#cce391');
      }
      circ(2, -55, 5, '#ff8b86', 2, edge);
    } else if (id === 'pasta') {
      for (let i = -4; i <= 4; i++) line(i * 3, -15, i * 5, -56 + (i % 2) * 3, 4, i % 2 ? '#dc9230' : '#ffd367');
    } else if (id === 'bakery') {
      for (const dx of [-12, 10]) {
        line(dx / 3, -14, dx, -46, 5, edge);
        ell(dx, -48, 8, 11, dx < 0 ? '#ee9777' : '#ffcf80', 2.5, edge);
      }
    } else {
      for (let i = -2; i <= 2; i++) {
        ctx.save(); ctx.translate(0, -19); ctx.rotate(i * 0.58);
        ell(0, -14, 8, 17, i % 2 ? '#75ad54' : '#97c865', 2, '#477043');
        line(0, 0, 0, -21, 1.5, '#477043'); ctx.restore();
      }
    }
    const h = id === 'pasta' ? 32 : 23;
    rr(-18, -h, 36, h, 7); fs(id === 'pasta' ? '#74abd2' : '#d97f59', 2.5, edge);
    rr(-21, -h - 2, 42, 8, 4); fs('#fff1c7', 2, edge);
    for (const dx of [-9, 0, 9]) circ(dx, -h / 2 + 2, 2, '#fff1c7', 0);
  }
  ctx.restore();
}

function contactShadow(p, offset, width, scale = 1) {
  ctx.save(); ctx.translate(p.x, p.y + offset * scale); ctx.scale(width * scale, 10 * scale);
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  fade.addColorStop(0, 'rgba(78,35,18,.34)'); fade.addColorStop(1, 'rgba(78,35,18,0)');
  ctx.fillStyle = fade; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
}

function ovenLight(p, pizza = false) {
  ctx.save(); ctx.translate(p.x, p.y + (pizza ? 31 : 30));
  rr(-61, -31, 122, 62, pizza ? 26 : 8); ctx.clip();
  ctx.globalAlpha = S().reduceMotion ? 0.74 : 0.74 + 0.06 * Math.sin(P.t * 5);
  const light = ctx.createRadialGradient(0, 28, 4, 0, 28, 80);
  light.addColorStop(0, '#ffde85'); light.addColorStop(0.6, '#ff8d35'); light.addColorStop(1, 'rgba(255,89,18,0)');
  ctx.fillStyle = light; ctx.fillRect(-62, -32, 124, 64); ctx.restore();
}

// Keep contrast low behind customers. Patterns are painted once per kitchen.
function cafeWall(id, wall) {
  fillView(vgrad(VY0, 260, shade(wall[0], 0.28), wall[1]));
  const first = Math.floor(VX0 / 60) * 60 - 60;
  for (let x = first; x <= VX1; x += 60) {
    if (id === 'pizza') {
      for (let j = 0; j < 9; j++) {
        const u = x + (j % 2) * 30;
        rr(u, j * 30, 58, 28, 4); fs('rgba(255,252,234,.38)', 1.5, 'rgba(165,82,49,.13)');
      }
    } else if (id === 'taco') {
      for (let j=0;j<5;j++) {
        ctx.save(); ctx.translate(x+30, j*60+30); ctx.rotate(Math.PI/4);
        rr(-16,-16,32,32,6); fs(null,2,'rgba(197,105,36,.14)');
        for(const a of [-7,7]) for(const b of [-7,7]) circ(a,b,5,'rgba(225,127,32,.13)',0);
        ctx.restore();
      }
    } else if (id === 'burger') {
      for (let j=0;j<9;j++) {
        rr(x+(j%2)*30, j*30, 30,30,2); fs('rgba(255,255,255,.4)',0);
      }
    } else {
      line(x, VY0, x,255,2,'rgba(136,84,37,.12)');
      line(x+3,VY0,x+3,255,2,'rgba(255,255,255,.5)');
      if (id === 'bakery') for(let j=0;j<5;j++) {
        heartPath(x+30,30+j*55,5); fs('rgba(213,110,116,.14)',0);
      }
    }
  }
  ctx.fillStyle = vgrad(175,255,'rgba(255,255,255,0)','rgba(138,69,30,.09)');
  ctx.fillRect(VX0,175,VX1-VX0,80);
}
function drawWallBg(stall) {
  const room=roomStyle(), wall=pieceAt(5), curtain=pieceAt(3), paint=wall?.pale || wallPaint[room[0]], mint=!paint && roomDecor().wallpaper, cl=CAFE[room[4]];
  const xm = xmas();
  const gp = typeof P !== 'undefined' && P && P.g && (screenName === 'play' || previewRoom) ? P.g.pal : null;
  // the window shows the time of day: morning (levels 1-5), afternoon, sunset, then a starry night for the Expert row
  // The Free Kitchen follows the real clock instead, so an evening cook sees the moon.
  const hr = new Date().getHours(), clockTod = hr >= 6 && hr < 11 ? 0 : hr >= 11 && hr < 16 ? 1 : hr >= 16 && hr < 19 ? 2 : 3;
  const tod = stall!=null?1:typeof P !== 'undefined' && P && !P.free && P.lvl != null ? (P.lvl < 5 ? 0 : P.lvl < 10 ? 1 : P.lvl < 15 ? 2 : 3) : typeof P !== 'undefined' && P && P.free && screenName === 'play' ? clockTod : 1;
  const shot = stall==null ? (typeof wallPhotoKey==='function' ? wallPhotoKey(gp ? P.shop : 'bakery') : '') + (typeof myWallKey==='function' ? myWallKey() : '') : ''; // the album photo and the neon sign (zl_mycafe.js)
  bgLayer('wall' + (stall==null?'':'stall'+stall+'|') + room.join('-') + (xm ? 'x' : season() === 'newyear' ? 'ny' : '') + (gp ? P.g.id : '') + 't' + tod + shot + (stall == null && !previewRoom && holdOn() ? 'h' : ''), () => {
    cafeWall(stall!=null?['pizza','burger','taco','pasta'][stall%4]:gp ? P.g.pattern || P.g.id : 'bakery', paint ? [shade(paint,0.45),paint] : mint ? ['#e6f7f0','#cdeee2'] : gp ? gp.wall : ['#fde6d6','#f9d8c4']);
    if(wall) boutiqueWall(wall);
    const trim = curtain?.a || fabrics[room[1]] || (gp ? gp.awn[0] : cl.awn[0]);
    shadowOn(9, 5, 0.2); rr(382,50,236,170,23); fs('#ad7051',3,'#945438'); shadowOff();
    // window with the street outside
    const SKY = [['#ffd8c0', '#eaf7ff'], ['#9fdcff', '#e6f7ff'], ['#ff9a72', '#ffdca8'], ['#26345e', '#4a5a8e']][tod];
    rr(392, 60, 216, 150, 18); fs(vgrad(60, 210, SKY[0], SKY[1]), 0);
    ctx.save(); rr(392, 60, 216, 150, 18); ctx.clip();
    if (tod === 0) { circ(420, 118, 22, 'rgba(255,240,170,.55)', 0); circ(420, 118, 14, '#fff3b0', 0); }
    if (tod === 2) { circ(470, 178, 30, 'rgba(255,220,120,.5)', 0); circ(470, 178, 20, '#ffe27a', 0); }
    if (tod === 3) { [[410, 80], [452, 70], [590, 84], [560, 100], [430, 120], [600, 128], [500, 92], [540, 72]].forEach(([x, y], k) => { starPath(x, y, k % 3 ? 2.5 : 4, 4, 0.4); fs('#fff6c8', 0); }); circ(440, 104, 15, '#fff3c4', 0); circ(447, 99, 13, SKY[0], 0); }
    if (xm) {
      ctx.fillStyle = vgrad(60, 210, tod === 3 ? '#33467a' : tod === 2 ? '#f2b8a0' : '#c4dcef', tod === 3 ? '#6a7aa8' : '#eef6fc'); ctx.fillRect(392, 60, 216, 150);
      if (tod === 3) { [[410, 80], [452, 70], [590, 84], [560, 100], [500, 92]].forEach(([x, y]) => { starPath(x, y, 3, 4, 0.4); fs('#fff6c8', 0); }); }
      ell(440, 205, 95, 42, '#ffffff', 0); ell(585, 210, 105, 46, '#f2f8ff', 0);
      for (const tx of [560, 590]) { const ty = tx === 560 ? 108 : 128; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(tx - 22 + k * 4, ty + 22 + k * 16); ctx.lineTo(tx, ty + k * 16); ctx.lineTo(tx + 22 - k * 4, ty + 22 + k * 16); ctx.closePath(); fs('#3f9a5a', 0); ell(tx, ty + 6 + k * 16, 8 - k, 3, '#ffffff', 0); } }
      circ(440, 172, 16, '#ffffff', 2, '#c4d4e4'); circ(440, 146, 11, '#ffffff', 2, '#c4d4e4'); circ(436, 144, 1.5, INK, 0); circ(444, 144, 1.5, INK, 0); ctx.beginPath(); ctx.moveTo(440, 147); ctx.lineTo(450, 149); ctx.lineTo(440, 150); fs('#ff9a2a', 0); rr(430, 155, 20, 4, 2); fs('#ff3a4a', 0);
    } else {
    const G = [['#a8dc88', '#94d076', '#88cc68', '#96d878'], ['#9ad67d', '#86cc6a', '#7cc85e', '#8ad46c'], ['#a8b86a', '#94a85c', '#8aa052', '#9cb060'], ['#3a5a4a', '#2f4e40', '#2a4a3a', '#34564a']][tod];
    ell(440, 200, 90, 40, G[0], 0); ell(580, 205, 100, 46, G[1], 0); circ(560, 120, 34, G[2], 0); circ(530, 140, 26, G[3], 0); rr(552, 140, 12, 60, 4); fs(tod === 3 ? '#5a4030' : '#a86b45', 0);
    if (tod < 3) { ctx.globalAlpha = tod === 2 ? 0.8 : 1; circ(440, 100, 14, '#ffffff', 0); circ(460, 94, 18, '#ffffff', 0); circ(482, 102, 12, '#ffffff', 0); ctx.globalAlpha = 1; }
    }
    if(pieceAt(9)) pieceArt(pieceAt(9),9,500,135);
    ctx.restore();
    rr(392, 60, 216, 150, 18); fs(null, 10, '#ffffff'); rr(392, 60, 216, 150, 18); fs(null, 3.5, '#c98b6a'); line(500, 64, 500, 206, 8, '#ffffff'); line(396, 135, 604, 135, 8, '#ffffff');
    rr(380, 205, 240, 16, 7); fs(vgrad(205, 221, '#ffffff', '#f0d8c8'), 3, '#c98b6a');
    luxeLayer('frame', pieceAt(9));
    if (!luxeLayer('drapes', curtain)) {
    for (const sx of [368, 632]) { ctx.beginPath(); ctx.moveTo(sx - 18, 50); ctx.lineTo(sx + 18, 50); ctx.quadraticCurveTo(sx + 8, 140, sx + 16, 220); ctx.lineTo(sx - 16, 220); ctx.quadraticCurveTo(sx - 8, 140, sx - 18, 50); ctx.closePath(); fs(vgrad(50, 220, shade(trim,0.28), trim), 3, shade(trim,-0.33));
      for(const dx of [-7,5]) line(sx+dx,60,sx+dx,214,3,'rgba(255,255,255,.26)');
      if(curtain) {
        for(const y of [93,116,178,193])line(sx-10,y,sx+10,y,3,curtain.pale);
        emblem(curtain,sx,75,11);
      }
      rr(sx-14,148,28,10,4); fs('#ffda88',2,'#995837'); }
    rr(340, 42, 320, 14, 7); fs('#c98b6a', 0);
    if(curtain) for(let j=-4;j<=4;j++) {
      ell(500+j*34,55,18,11,j%2?curtain.a:curtain.b,2,curtain.edge);
    }
    }
    if (stall == null && partyUp()) partyWindow(); // the party garland (zh_newyear.js, My Café)
    if(pieceAt(10)) pieceArt(pieceAt(10),10,303,151);
    // Keep the bakery's working shelf clear for the microwave and cocoa.
    for (const sx of gp||stall!=null ? [120, 880] : [880]) {
      drawPantryShelf(500 + (lx(sx) - 500) * (previewRoom ? 1 : KXf()), gp ? P.g : null, sx === 120,stall, sx === 880 && stall == null && !previewRoom && holdOn());
    }
    // wainscot
    rr(VX0 - 10, 255, VX1 - VX0 + 20, 80, 0); fs(paint ? vgrad(255,335,paint,shade(paint,-0.18)) : mint ? vgrad(255, 335, '#9fdcc8', '#7fc8b0') : gp ? vgrad(255, 335, gp.wains[0], gp.wains[1]) : vgrad(255, 335, cl.wains[0], cl.wains[1]), 0);
    for (let x = Math.floor(VX0 / 80) * 80; x < VX1; x += 80) { rr(x + 10, 268, 60, 58, 8); fs(null, 3, mint ? 'rgba(40,110,90,.3)' : 'rgba(160,80,60,.35)'); }
    line(VX0, 255, VX1, 255, 5, '#fff2ea');
    luxeLayer('wainscot', wall); // the top decor sets bring their own (zm_luxe.js)
    if (xm) { // garland along the top of the wall panels
      const n = Math.ceil((VX1 - VX0) / 90) + 1;
      for (let i = 0; i < n; i++) { const x0 = VX0 + i * 90 - 20; ctx.beginPath(); ctx.moveTo(x0, 258); ctx.quadraticCurveTo(x0 + 45, 286, x0 + 90, 258); ctx.lineWidth = 11; ctx.strokeStyle = '#2f8a4a'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#5fbf6a'; ctx.stroke(); circ(x0 + 45, 278, 7, glow(x0 + 45, 278, 7, i % 2 ? '#ffd23d' : '#ff3a4a'), 2, 'rgba(0,0,0,.3)'); }
    } else if (season() === 'newyear') nyGarland(); // New Year: light party bunting in the garland's place (zh_newyear.js)
  });
}
function drawFrontBg() {
  const room=roomStyle(), wood=pieceAt(8)?.a || tops[room[2]], gp=P?.g?.pal;
  const cl=wood?{counter:[shade(wood,0.6),wood],trim:shade(wood,-0.33)}:gp || CAFE[room[4]];
  bgLayer('front' + room.join('-') + (gp ? P.g.id : ''), () => {
    // the service counter the customers lean on (its colours follow the café makeover, or the shop)
    ctx.fillStyle = vgrad(318, 352, cl.counter[0], cl.counter[1]); ctx.fillRect(VX0 - 2, 318, VX1 - VX0 + 4, 34);
    for (let i = 0; i < 14; i++) { const x = VX0 + ((i * 173) % (VX1 - VX0)); line(x, 324 + (i % 3) * 6, x + 60, 330 + (i % 2) * 8, 1.5, 'rgba(190,160,150,.35)'); }
    line(VX0, 318, VX1, 318, 4, cl.trim); line(VX0, 352, VX1, 352, 4, '#a87a62'); if (room[4] >= 3) line(VX0, 323, VX1, 323, 2.5, '#ffd23d');
    // the kitchen worktop (our side)
    ctx.fillStyle = wood ? vgrad(352,VY1,shade(wood,0.3),wood) : vgrad(352, VY1, '#e8b886', '#d49a66'); ctx.fillRect(VX0 - 2, 352, VX1 - VX0 + 4, VY1 - 352 + 2);
    for (let y = 400; y < VY1; y += 56) line(VX0, y, VX1, y, 2.5, 'rgba(150,90,50,.28)');
    for (let i = 0; i < 40; i++) { const x = VX0 + ((i * 97) % (VX1 - VX0)), y = 360 + ((i * 61) % Math.max(10, VY1 - 370)); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y + 4, x + 70, y); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(150,90,50,.18)'; ctx.stroke(); }
    if(pieceAt(8)) boutiqueCounter(pieceAt(8));
    ctx.fillStyle = 'rgba(80,35,20,.18)'; ctx.fillRect(VX0 - 2, 352, VX1 - VX0 + 4, 10);
  });
}
function drawLamps() {
  const lamp=pieceAt(4);
  for (const x of (lamp && P?.online?[135,865]:[250,750])) {
    const sw = S().reduceMotion ? 0 : Math.sin(T * 1.2 + x) * 0.03 + (typeof lampSway === 'function' ? lampSway(x) : 0);
    ctx.save(); ctx.translate(x, VY0); ctx.rotate(sw);
    const y = 12 - VY0;
    line(0, 0, 0, y, 3, '#8a5a4a');
    if(lamp){pieceArt(lamp,4,0,y);ctx.restore();continue;}
    const accent = fabrics[roomStyle()[1]] || P?.g?.pal.awn[0];
    const lc = accent ? [shade(accent,0.42),accent,shade(accent,-0.45)] : CAFE[roomStyle()[4]].lamp;
    ctx.beginPath(); ctx.moveTo(-34, y + 34); ctx.quadraticCurveTo(-30, y, 0, y); ctx.quadraticCurveTo(30, y, 34, y + 34); ctx.closePath(); fs(vgrad(y, y + 34, lc[0], lc[1]), 3.5, lc[2]);
    rr(-8,y-4,16,7,3); fs('#d5964f',2,'#86512c');
    gloss(-13,y+12,6,3);
    ell(0, y + 34, 34, 7, '#fff6c8', 3, lc[2]);
    ell(0,y+36,10,6,'#fffef5',1.6,'#efb851');
    if (roomStyle()[4] >= 3) for (let k = -2; k <= 2; k++) { line(k * 13, y + 38, k * 13, y + 50 - Math.abs(k) * 3, 1.5, 'rgba(154,106,10,.6)'); circ(k * 13, y + 52 - Math.abs(k) * 3, 3.5, '#ffffff', 1.5, '#9fd6ff'); }
    ctx.restore();
    paintOnce('lampglow' + x, x - 180, 60, x + 180, 320, () => { const g = ctx.createRadialGradient(x, 80, 5, x, 140, 170); g.addColorStop(0, 'rgba(255,230,150,.35)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - 180, 60, 360, 260); });
  }
}

