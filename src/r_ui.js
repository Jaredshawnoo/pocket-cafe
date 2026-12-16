/* =====================================================================
   UI POLISH (v0.31): shared pieces for menus, so every screen matches
   ===================================================================== */
// a soft sticker pill: cream gradient, warm outline, a stitched line inside and a little shadow
function pill(x, y, w, h, fill = '#ffffff', edge = '#c98b6a') {
  blit(sprite('pill|' + w + '|' + h + '|' + fill + '|' + edge, w + 30, h + 34, (cx, cy) => {
    const X = cx - w / 2, Y = cy - h / 2 - 2, r = h / 2;
    shadowOn(8, 5, 0.22); rr(X, Y, w, h, r); fs(vgrad(Y, Y + h, shade(fill, 0.5), shade(fill, -0.03)), 4, edge); shadowOff();
    ctx.setLineDash([6, 6]); rr(X + 7, Y + 6, w - 14, h - 12, r - 6); fs(null, 2, 'rgba(201,139,106,.38)'); ctx.setLineDash([]);
  }), x + w / 2, y + h / 2 + 2, w + 30, h + 34);
}
// the coins pill at the top of the menus (x0 is its left edge, same box as before)
function coinPill(x0, y = 66, w = 170) {
  pill(x0, y, w, 58);
  const cx = x0 + 36, cy = y + 29; circ(cx, cy, 25, 'rgba(255,207,61,.28)', 0); coinIcon(cx, cy, 19);
  fittedLabel(String(save.coins), x0 + (w + 46) / 2, y + 30, w - 76, 32);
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
const hudB = () => Math.min(H * 0.2, 96, SC * ((screenName === 'map' || (screenName === 'plaza' && plaza.page === 'levels')) ? 92 : 110));

// Keep fixed-size corner controls outside the central header, even on short screens.
const headerY = 58, sectionY = 134;
function selectionMark(x, y) {
  circ(x, y, 13, '#25855a', 2.5, '#fff');
  line(x - 6, y, x - 1, y + 5, 3.5, '#fff');
  line(x - 1, y + 5, x + 7, y - 5, 3.5, '#fff');
}
function fittedLabel(label, x, y, width, size, color = INK, weight = 700, outline = null) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  txt(label, x, y, Math.min(size, size * width / Math.max(1, ctx.measureText(label).width)), color, 'center', weight, !!outline, outline || INK);
}
