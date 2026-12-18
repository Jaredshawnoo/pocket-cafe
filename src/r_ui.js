/* =====================================================================
   UI POLISH (v0.31): shared pieces for menus, so every screen matches
   ===================================================================== */
// (Dec 18, speed) A panel's soft shadow, painted once and reused. Blurring a big shadow live is the slowest thing a menu
// frame did (Goals' panel alone cost 25 ms a frame on a 3x phone; Safari's canvas blurs on the CPU), so menus call this
// in place of shadowOn() ... shadowOff() around an opaque rr(): the same shadow (shadowOn's colour, blur and drop, the
// fill's and the outline's), drawn under the panel from a cached picture. Not for see-through fills, whose live
// shadow is fainter.
function softShadow(x, y, w, h, r, blur = 10, oy = 5, a = 0.25, lw = 0, fa = 1) {
  // fa: the panel fill's own opacity (a see-through fill casts a lighter shadow, as it does live; the edge stays full)
  // A live shadow keeps its size on screen whatever the drawing's scale (a card drawn at 0.8 keeps a full-size shadow),
  // so the cached one is made for the scale it's drawn at (in steps of 0.05, so a bouncing button reuses a few pictures).
  const q = Math.round(RS / Math.max(0.01, Math.hypot(ctx.getTransform().a, ctx.getTransform().b)) * 20) / 20, bl = blur * q, dy = oy * q;
  const pad = Math.ceil(bl * 1.5 + Math.abs(dy) + lw), W = w + 2 * pad, H = h + 2 * pad;
  const c = sprite(`ssh|${w.toFixed(1)}|${h.toFixed(1)}|${r}|${bl}|${dy}|${a}|${lw}|${fa}`, W, H, (cx, cy) => {
    const OFF = 4000, d = ctx.getTransform().a; // the sprite's own density: shadows ignore the transform
    ctx.save(); ctx.shadowColor = `rgba(80,35,25,${a})`; ctx.shadowBlur = bl * d; ctx.shadowOffsetX = OFF * d; ctx.shadowOffsetY = dy * d;
    // the fill and the outline each cast a shadow, as they do live (so it's a little darker under the edge)
    rr(cx - w / 2 - OFF, cy - h / 2, w, h, r); ctx.fillStyle = fa < 1 ? `rgba(0,0,0,${fa})` : '#000'; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.stroke(); } ctx.restore();
  });
  ctx.drawImage(c, x - pad, y - pad, W, H);
}
// (STYLE-GUIDE 3) a soft fill with a hairline edge and a small soft shadow, like the buttons
function pill(x, y, w, h, fill = '#ffffff', edge = '#c98b6a') {
  blit(sprite('pill2|' + w + '|' + h + '|' + fill + '|' + edge, w + 30, h + 34, (cx, cy) => {
    const X = cx - w / 2, Y = cy - h / 2 - 2, r = h / 2;
    shadowOn(7, 3, 0.15); rr(X, Y, w, h, r); fs(vgrad(Y, Y + h, shade(fill, 0.6), shade(fill, -0.025)), 1.5, mixHex(edge, '#ffffff', 0.4)); shadowOff();
  }), x + w / 2, y + h / 2 + 2, w + 30, h + 34);
}
// the coins pill at the top of the menus (x0 is its left edge, same box as before)
function coinPill(x0, y = 66, w = 170, h = 58) {
  pill(x0, y, w, h);
  const cx = x0 + 36, cy = y + h / 2; circ(cx, cy, Math.min(25, h / 2 - 2), 'rgba(255,207,61,.28)', 0); coinIcon(cx, cy, Math.min(19, h / 2 - 5));
  fittedLabel(String(save.coins), x0 + (w + 46) / 2, y + h / 2 + 1, w - 76, 32);
}
// a banner with folded tails (shop names, headings)
function ribbon(x, y, w, h, col, edge = '#8a3a2e') {
  const t = h * 0.7, dy = h * 0.22, d = shade(col, -0.22);
  [-1, 1].forEach(s => {
    const x0 = x + s * (w / 2 - 12), x1 = x + s * (w / 2 + t);
    ctx.beginPath(); ctx.moveTo(x0, y - h / 2 + dy); ctx.lineTo(x1, y - h / 2 + dy); ctx.lineTo(x1 - s * t * 0.45, y + dy * 0.6); ctx.lineTo(x1, y + h / 2 + dy); ctx.lineTo(x0, y + h / 2 + dy); ctx.closePath(); fs(d, 3.5, edge);
    ctx.beginPath(); ctx.moveTo(x + s * (w / 2 - 12), y + h / 2); ctx.lineTo(x + s * (w / 2 - 12), y + h / 2 + dy); ctx.lineTo(x + s * (w / 2 - 2), y + h / 2); ctx.closePath(); fs(shade(col, -0.45), 0);
  });
  rr(x - w / 2, y - h / 2, w, h, h / 2); fs(vgrad(y - h / 2, y + h / 2, shade(col, 0.22), col), 4, edge);
  rr(x - w / 2 + 12, y - h / 2 + 5, w - 24, h * 0.26, h * 0.13); fs('rgba(255,255,255,.4)', 0);
}
// menu backgrounds: soft checks, a gentle light in the middle and a few faint sprinkles
function menuBg(c1, c2) {
  fillView(c1);
  for (let y = Math.floor(VY0 / 50) * 50; y < VY1; y += 50) for (let x = Math.floor(VX0 / 50) * 50; x < VX1; x += 50) if (((x + y) / 50) % 2 === 0) { rr(x + 3, y + 3, 44, 44, 12); ctx.fillStyle = c2; ctx.fill(); }
  const g = ctx.createRadialGradient(500, 330, 80, 500, 330, 720); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, VY1 - VY0 + 4);
  const R = mulberry32(11), cols = ['#ff8fb3', '#ffd56b', '#7fd6c2', '#9fd6ff', '#c3a2f2'], n = Math.round((VX1 - VX0) * (VY1 - VY0) / 9000);
  ctx.save(); ctx.globalAlpha = 0.3;
  for (let i = 0; i < n; i++) {
    const x = VX0 + R() * (VX1 - VX0), y = VY0 + R() * (VY1 - VY0), c = cols[i % cols.length], k = i % 4, a = R() * TAU;
    if (k === 0) { heartPath(x, y, 7); fs(c, 0); } else if (k === 1) { starPath(x, y, 7, 5, 0.5, a); fs(c, 0); } else if (k === 2) circ(x, y, 3.5, c, 0);
    else { ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(-7, -2.5, 14, 5, 2.5); ctx.fillStyle = c; ctx.fill(); ctx.restore(); }
  }
  ctx.restore();
  // a soft warm edge so the middle stands out
  const v = ctx.createRadialGradient(500, 312, 420, 500, 312, 900); v.addColorStop(0, 'rgba(201,120,90,0)'); v.addColorStop(1, 'rgba(201,120,90,.16)'); ctx.fillStyle = v; ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, VY1 - VY0 + 4);
}
// a stitched line just inside a rounded box (cards and panels)
function stitch(x, y, w, h, r, col = 'rgba(201,139,106,.4)', lw = 2.5) { ctx.setLineDash([7, 7]); rr(x, y, w, h, r); fs(null, lw, col); ctx.setLineDash([]); }
// The multiplayer choices share a miniature café window and a counter.
function playWindow(w,h,top,color) {
  const left = -w/2, bottom = top+h;
  ctx.save(); rr(left,top,w,h,22); ctx.clip();
  ctx.fillStyle = vgrad(top,bottom,shade(color,-0.06),shade(color,0.68));
  ctx.fillRect(left,top,w,h);
  for (let i=0; i<10; i++) {
    const dx=left + i*w/10;
    rr(dx,top-14,w/10,34,12); fs(i%2 ? '#fffaf2' : shade(color,-0.18),1.7,'rgba(113,60,30,.27)');
  }
  for (const sign of [-1,1]) {
    starPath(sign*(w/2-19),top+48,7,4,0.38); fs('#fff',0);
    circ(sign*(w/2-31),top+60,3,'#fff',0);
  }
  ctx.fillStyle=vgrad(bottom-24,bottom,'#ffd493','#d48553'); ctx.fillRect(left,bottom-24,w,24);
  line(left,bottom-24,-left,bottom-24,3,'#ae6847');
  line(left,bottom-12,-left,bottom-12,2,'#fff0bb');
  ctx.restore(); rr(left,top,w,h,22); fs(null,3,'#bb805d');
}
// HUD button size: a little bigger on iPads so it matches the bigger game
// (The map and a kitchen's level page used 92 here; they share the menus' size now, so the corner buttons match.)
const hudB = () => Math.min(H * 0.2, 96, SC * 110);

// Keep fixed-size corner controls outside the central header, even on short screens.
const headerY = HDR.y, sectionY = 134; // headerY is HDR.y (the header row; the corner buttons centre on it, zo_layout.js)
function selectionMark(x, y) {
  circ(x, y, 13, '#25855a', 2.5, '#fff');
  line(x - 6, y, x - 1, y + 5, 3.5, '#fff');
  line(x - 1, y + 5, x + 7, y - 5, 3.5, '#fff');
}
function fittedLabel(label, x, y, width, size, color = INK, weight = 700, outline = null) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  txt(label, x, y, Math.min(size, size * width / Math.max(1, ctx.measureText(label).width)), color, 'center', weight, !!outline, outline || INK);
}

/* ---------- MENU LAYOUT SYSTEM (STYLE-GUIDE.md 4.1) ----------
   Every menu builds its spacing from SP, its text from TY and its header from menuTitle() / menuCoins().
   Stage units: on a 568x320 phone 1 unit is 0.512 CSS px, so TY.min 22 is 11.3 CSS px on screen. */
// SP, TY, HDR and HUD_M live in b_core.js (next to the stage size), so every file can use them.
// The coin pill's left edge (stage x): SP.m right of the round Back/Home button, the same on every menu of a device.
// The round Back button's box in stage units: r and b are its tap area's right and bottom edges (rows keep clear of
// them); face is its drawn right edge, which the coin pill sits SP.m from. On menus with a header row the button is
// centred on that row (hdrFit in zo_layout.js), and can be drawn smaller than its tap area.
const backBox = () => { const B = hudB(), f = typeof hdrFit === 'function' && screenName !== 'title' ? hdrFit() : null, r = (safe.l + HUD_M + B - OX) / SC;
  if (!f) return { r, b: (safe.t + HUD_M + B - OY) / SC, face: r };
  return { r, b: (Math.max(safe.t, f.cy - B / 2) + B - OY) / SC, face: (safe.l + HUD_M + B / 2 + f.v / 2 - OX) / SC }; };
const hdrCoinX = () => Math.round(backBox().face) + SP.m;
// The right edge of the header row (stage x): where the round top-right buttons end, HUD_M inside the safe area.
// A screen's own top-right button (Recipe book, Break tie) ends here too.
const hdrRight = () => Math.round((W - safe.r - HUD_M - OX) / SC);
// The left edge of a row w wide whose taps start at stage y top: centred at 500, slid right only as far as it takes
// to keep SP.m clear of the round Back button (on phones the Back button reaches below the header row).
const rowLeft = (w, top) => { const k = backBox(); return Math.round(top < k.b + SP.m ? Math.max(500 - w / 2, k.r + SP.m) : 500 - w / 2); };
// A row of n cells, gap apart, w wide where it fits, centred at 500 (layout audit, Dec 17). Where its taps start at
// stage y top and that reaches the Back button's height on a phone, the row narrows instead of sliding right: the
// cells shrink (the gaps stay), so it keeps SP.m clear of the Back button and stays centred over the panels under it.
// Cells never get narrower than minC (their text would shrink): past that the row slides right only as far as it must.
const rowFit = (n, w, gap, top, minC = 0) => { const k = backBox(), lim = top < k.b + SP.m ? k.r + SP.m : -1e9, x0 = Math.max(500 - w / 2, lim);
  const c = Math.max(Math.min(minC, (w - (n - 1) * gap) / n), (2 * (500 - x0) - (n - 1) * gap) / n), W2 = n * c + (n - 1) * gap, x1 = Math.max(500 - W2 / 2, lim);
  return { c, x: i => x1 + c / 2 + i * (c + gap) }; };
function menuCoins() { coinPill(hdrCoinX(), HDR.top, HDR.coinW, HDR.h); }
// The title pill, centred at x 500. Its width fits the label (between 256 and HDR.titleMax).
// icon(x, y) draws a small picture left of the label; extra = [text, width] adds a second label on the right.
function menuTitle(label, col = '#ff5a7a', icon = null, extra = null) {
  ctx.font = `700 ${TY.head}px ${FONT}`;
  const iw = icon ? 46 : 0, ew = extra ? extra[1] + SP.m : 0, tw = Math.min(ctx.measureText(label).width, HDR.titleMax - 2 * SP.xl - iw - ew);
  const w = clamp(Math.ceil(tw + iw + ew + 2 * SP.xl), 256, HDR.titleMax), x0 = 500 - (tw + iw + ew) / 2;
  pill(500 - w / 2, HDR.top, w, HDR.h, '#fff8ee');
  if (icon) icon(x0 + 18, HDR.y);
  fittedLabel(label, x0 + iw + tw / 2, HDR.y, tw, TY.head, col);
  if (extra) fittedLabel(extra[0], x0 + iw + tw + SP.m + extra[1] / 2, HDR.y, extra[1], TY.body, INK);
  return w;
}
// Text that keeps its size (never below TY.min on screen) and wraps onto up to `max` lines instead of shrinking.
// Lines are centred on (x, y) as a block, lh apart. Returns the number of lines drawn.
function wrapLines(s, w, size, weight = 700, max = 2) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const words = String(s).split(' '), m = t => ctx.measureText(t).width;
  if (m(s) <= w || words.length < 2) return [String(s)];
  if (max === 2) { // two balanced lines, breaking after a full stop or comma when that fits
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), cost = Math.max(m(a), m(b)) - (/[.]$/.test(a) ? w * 0.25 : 0) + (Math.max(m(a), m(b)) > w ? 1e6 : 0);
      if (!best || cost < best[0]) best = [cost, a, b];
    }
    return [best[1], best[2]];
  }
  const out = []; let cur = '';
  for (const word of words) { const t = cur ? cur + ' ' + word : word; if (cur && m(t) > w) { out.push(cur); cur = word; } else cur = t; }
  if (cur) out.push(cur);
  while (out.length > max) out.splice(max - 1, 2, out[max - 1] + ' ' + out[max]);
  return out;
}
function wrapLabel(s, x, y, w, size, color = INK, weight = 700, max = 2, lh = size * 1.15) {
  const L = wrapLines(s, w, size, weight, max);
  L.forEach((l, i) => fittedLabel(l, x, y + (i - (L.length - 1) / 2) * lh, w, size, color, weight));
  return L.length;
}
// Cards and overlays (STYLE-GUIDE 4.1): drawCard(w, h) is centred at (500, 320). Its buttons are 88 tall, SP.m apart,
// in one row centred at x 500, SP.xl above the card's bottom edge.
const cardBtnY = h => 320 + h / 2 - SP.xl - 44;
function centreRow(list, gap = SP.m) { const w = list.reduce((a, t) => a + t.w, 0) + gap * (list.length - 1); let x = 500 - w / 2; list.forEach(t => { t.x = x + t.w / 2; x += t.w + gap; }); return list; }
