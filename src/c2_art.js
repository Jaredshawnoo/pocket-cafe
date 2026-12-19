/* ---------- step-by-step stations ---------- */
/* ---------- ingredients ---------- */
function drawEgg(x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(0, 0, 13, 17, 0, 0, TAU); fs(glow(0, -2, 17, '#fff8ec'), 2.5, '#b8946a'); gloss(-5, -7, 3.5, 5, 0.7); ctx.restore(); }
function drawIngIcon(id, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (id === 'flour') { rr(-15, -14, 30, 32, 8); fs('#fff6e8', 2.5, '#a8885a'); ctx.beginPath(); ctx.moveTo(-15, -12); ctx.quadraticCurveTo(0, -24, 15, -12); fs('#ffffff', 2.5, '#a8885a'); line(0, -4, 0, 12, 2.5, '#e0a040'); for (let i = 0; i < 3; i++) { ell(-4, -2 + i * 5, 3.5, 2, '#f0b850', 0); ell(4, -2 + i * 5, 3.5, 2, '#f0b850', 0); } }
  else if (id === 'egg') drawEgg(0, 0, 1);
  else if (id === 'sugar') { rr(-13, -12, 26, 28, 7); fs('rgba(255,255,255,.85)', 2.5, '#8a9bab'); for (let i = 0; i < 4; i++) { rr(-9 + (i % 2) * 9, -2 + ((i / 2) | 0) * 8, 8, 7, 2); fs('#ffffff', 1.5, '#b8c4d0'); } rr(-15, -18, 30, 9, 4); fs('#ff9ab5', 2.5, '#9a3a5a'); }
  else if (id === 'milk') { ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(-6, -16); ctx.lineTo(6, -16); ctx.lineTo(11, -8); ctx.lineTo(11, 18); ctx.quadraticCurveTo(0, 22, -11, 18); ctx.closePath(); fs('#ffffff', 2.5, '#6f8fa8'); rr(-6, -22, 12, 8, 3); fs('#6fb4ff', 2, '#2f5f8f'); ell(-3, 4, 4, 3, '#4a3a3a', 0); ell(5, 10, 3, 2.5, '#4a3a3a', 0); }
  else if (id === 'chips') { [[-8, 4], [6, 6], [0, -6], [-4, 14], [9, -4]].forEach(p => { ctx.beginPath(); ctx.moveTo(p[0] - 7, p[1] + 4); ctx.quadraticCurveTo(p[0], p[1] - 12, p[0] + 7, p[1] + 4); ctx.closePath(); fs(glow(p[0], p[1], 8, '#7a4428'), 2, '#3a1e12'); }); }
  ctx.restore();
}
function ingredientSprite(id) {
  return sprite('ing|' + id, 100, 118, (cx, cy) => {
    shadowOn(8, 5, 0.22);
    if (id === 'flour') {
      ctx.beginPath(); ctx.moveTo(cx - 32, cy - 26); ctx.quadraticCurveTo(cx - 40, cy + 20, cx - 34, cy + 44); ctx.lineTo(cx + 34, cy + 44); ctx.quadraticCurveTo(cx + 40, cy + 20, cx + 32, cy - 26); ctx.closePath(); fs(vgrad(cy - 26, cy + 44, '#fffaf0', '#ecdcc0'), 3.5, '#a8885a'); shadowOff();
      ctx.beginPath(); ctx.moveTo(cx - 32, cy - 26); for (let i = 0; i <= 8; i++) ctx.lineTo(cx - 32 + i * 8, cy - 26 - (i % 2 ? 10 : 2)); ctx.lineTo(cx + 32, cy - 26); fs('#f4e6cc', 3, '#a8885a');
      ell(cx, cy - 40, 20, 9, '#ffffff', 0); circ(cx - 12, cy - 44, 7, '#ffffff', 0); circ(cx + 10, cy - 46, 6, '#ffffff', 0);
      circ(cx, cy + 10, 20, '#ffffff', 2.5, '#d8b880'); line(cx, cy + 0, cx, cy + 24, 3, '#c98a2a'); for (let i = 0; i < 3; i++) { ell(cx - 5, cy + 3 + i * 6, 4.5, 2.5, '#f0b850', 1, '#c98a2a'); ell(cx + 5, cy + 3 + i * 6, 4.5, 2.5, '#f0b850', 1, '#c98a2a'); }
    } else if (id === 'egg') {
      rr(cx - 42, cy + 4, 84, 36, 10); fs(vgrad(cy + 4, cy + 40, '#d9c0a0', '#bfa07a'), 3.5, '#7a5a3a'); shadowOff();
      [-24, 0, 24].forEach((dx, i) => drawEgg(cx + dx, cy - 6 - (i === 1 ? 6 : 0), 1.15));
      rr(cx - 42, cy + 4, 84, 14, 7); fs('#cdb08a', 3, '#7a5a3a'); for (let i = -1; i <= 1; i++) line(cx + i * 24 - 10, cy + 26, cx + i * 24 + 10, cy + 26, 2.5, 'rgba(122,90,58,.5)');
    } else if (id === 'sugar') {
      rr(cx - 32, cy - 24, 64, 68, 16); fs('rgba(255,255,255,.75)', 3.5, '#8a9bab'); shadowOff();
      ctx.save(); rr(cx - 32, cy - 24, 64, 68, 16); ctx.clip(); for (let i = 0; i < 14; i++) { rr(cx - 28 + (i % 4) * 14 + ((i / 4) | 0) % 2 * 5, cy + 30 - ((i / 4) | 0) * 13, 12, 11, 3); fs('#ffffff', 1.5, '#c4ced8'); } ctx.restore();
      rr(cx - 32, cy - 24, 64, 68, 16); fs(null, 3.5, '#8a9bab'); gloss(cx - 20, cy - 4, 5, 14, 0.6);
      rr(cx - 36, cy - 40, 72, 20, 9); fs(vgrad(cy - 40, cy - 20, '#ffb3c6', '#ff7aa0'), 3.5, '#9a3a5a'); circ(cx, cy - 44, 7, '#ff9ab5', 3, '#9a3a5a');
    } else if (id === 'milk') {
      ctx.beginPath(); ctx.moveTo(cx - 26, cy - 14); ctx.lineTo(cx - 14, cy - 32); ctx.lineTo(cx + 14, cy - 32); ctx.lineTo(cx + 26, cy - 14); ctx.lineTo(cx + 26, cy + 40); ctx.quadraticCurveTo(cx, cy + 48, cx - 26, cy + 40); ctx.closePath(); fs(vgrad(cy - 32, cy + 44, '#ffffff', '#e4eef6'), 3.5, '#6f8fa8'); shadowOff();
      rr(cx - 15, cy - 46, 30, 16, 6); fs(vgrad(cy - 46, cy - 30, '#9fd6ff', '#5aa8e6'), 3, '#2f5f8f');
      rr(cx - 22, cy, 44, 28, 8); fs('#6fb4ff', 2.5, '#2f5f8f'); ell(cx - 8, cy + 10, 6, 4, '#ffffff', 0); ell(cx + 8, cy + 18, 5, 3.5, '#ffffff', 0); gloss(cx - 16, cy - 16, 4, 10, 0.7);
    } else if (id === 'chips') {
      ctx.beginPath(); ctx.moveTo(cx - 30, cy - 30); ctx.lineTo(cx + 30, cy - 30); ctx.lineTo(cx + 36, cy + 44); ctx.lineTo(cx - 36, cy + 44); ctx.closePath(); fs(vgrad(cy - 30, cy + 44, '#a0623e', '#7a4428'), 3.5, '#3a1e12'); shadowOff();
      rr(cx - 32, cy - 38, 64, 12, 4); fs('#c07a4e', 3, '#3a1e12');
      ell(cx, cy + 8, 24, 20, '#fff2dc', 2.5, '#3a1e12'); drawIngIcon('chips', cx, cy + 6, 0.9);
    }
  });
}
// the big mixing bowl, showing what has gone in
function drawBowl(x, y, b, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  // the bowl's shell (with its soft shadow) is drawn once and cached: a live shadow every frame was slow
  blit(sprite('bowlShell', 150, 100, (cx, cy) => { ctx.translate(cx, cy - 14); shadowOn(10, 6, 0.24); ctx.beginPath(); ctx.moveTo(-60, -14); ctx.quadraticCurveTo(-56, 40, 0, 42); ctx.quadraticCurveTo(56, 40, 60, -14); ctx.closePath(); fs(vgrad(-14, 42, '#e8fff5', '#63c4b2'), 4, INK); shadowOff(); }), 0, 14, 150, 100);
  // contents: the batter level drops as it's poured out
  const got = ING.filter(i => b.add[i] === true), live = typeof P !== 'undefined' && P && P.bowl === b;
  const stirring = !b.serv && live && bowlFull() && !Object.values(b.add).includes('fly'), need = live ? whisks() : 3, mix = stirring ? b.whisk / need : 0;
  if (b.serv > 0) {
    const f = 0.55 + 0.45 * b.serv / (b.max || b.serv), dy = (1 - f) * 22;
    ell(0, -14, 56, 14, '#f4ece0', 3.5, '#5a7a94');
    ell(0, -14 + dy, 54 * f, 13 * f, glow(0, -14 + dy, 54 * f, b.kind === 'cookie' ? '#f0c98a' : '#ffe1a0'), 2.5, '#c8a060');
    ctx.beginPath(); for (let a = 0; a < 7; a += 0.2) { const r = (4 + a * 5) * f; ctx.lineTo(Math.cos(a) * r, -14 + dy + Math.sin(a) * r * 0.24); } ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(200,150,80,.45)'; ctx.stroke();
    if (b.kind === 'cookie') [[-30, -14], [-8, -18], [14, -12], [32, -16], [0, -10]].forEach(p => ell(p[0] * f, p[1] + dy, 3.5, 2.6, '#5b3322', 0));
  } else {
    ell(0, -14, 56, 14, got.length ? '#fff4dc' : '#eef4f8', 3.5, '#5a7a94');
    // each stir blends the heap into batter, so you can see it getting there
    if (mix > 0) { ctx.globalAlpha = mix; ell(0, -14, 54, 13, glow(0, -14, 54, '#ffe1a0'), 0); ctx.globalAlpha = 1; }
    ctx.globalAlpha = 1 - mix * 0.85;
    if (b.add.flour === true) { ell(-18, -18, 18, 8, '#ffffff', 2, '#e0d4c0'); }
    if (b.add.milk === true) { ell(14, -12, 22, 6, '#f8fbff', 0); }
    if (b.add.sugar === true) for (let i = 0; i < 5; i++) { rr(4 + i * 6, -22 + (i % 2) * 4, 6, 5, 1.5); fs('#ffffff', 1, '#c4ced8'); }
    if (b.add.egg === true) { ell(18, -16, 11, 6, '#fff8ec', 2, '#e0c8a0'); circ(18, -17, 5, '#ffc93d', 0); }
    ctx.globalAlpha = 1;
    if (b.add.chips === true) [[-30, -12], [-4, -10], [30, -14]].forEach(p => ell(p[0], p[1], 4, 3, '#5b3322', 0));
    if (b.whisk > 0) { ctx.beginPath(); ctx.ellipse(0, -14, 30, 7, b.whisk, 0, TAU * 0.8); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(200,150,80,.5)'; ctx.stroke(); }
  }
  const mo = S().reduceMotion;
  // the whisk only comes out once everything's in: that's the cue to stir
  if (b.serv > 0 || stirring || !live) {
    const sp = b.spin, beg = stirring && !mo && sp <= 0 ? Math.sin(T * 5) * 0.18 : 0, wa = sp > 0 ? Math.sin(sp * 14) * 0.6 : beg;
    ctx.save(); ctx.translate(26 + Math.cos(sp * 18) * 10 * sp, -16); ctx.rotate(-0.55 + wa);
    line(0, -8, 0, -56, 6, '#c98b5a'); line(0, -8, 0, -56, 2, '#e0b080');
    for (let w = -1; w <= 1; w++) { ctx.beginPath(); ctx.ellipse(w * 4, 4, 6 - Math.abs(w), 14, 0, 0, TAU); ctx.lineWidth = 2.2; ctx.strokeStyle = '#8a9bab'; ctx.stroke(); }
    ctx.restore();
  }
  if (!live || b.serv > 0) { ctx.restore(); return; }
  if (stirring) {
    // a round arrow circling the rim says "stir", and one swirl per stir fills in above the bowl
    const a0 = mo ? 0 : T * 3;
    ctx.save(); ctx.translate(0, -14); ctx.scale(1, 0.3);
    ctx.beginPath(); ctx.arc(0, 0, 70, a0, a0 + TAU * 0.7); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 70, a0, a0 + TAU * 0.7); ctx.lineWidth = 3.5; ctx.strokeStyle = '#ff9a1a'; ctx.stroke();
    const ex = Math.cos(a0 + TAU * 0.7) * 70, ey = Math.sin(a0 + TAU * 0.7) * 70, ta = a0 + TAU * 0.7 + Math.PI / 2;
    ctx.translate(ex, ey); ctx.rotate(ta); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -11); ctx.lineTo(-6, 11); ctx.closePath(); fs('#ff9a1a', 2, '#ffffff');
    ctx.restore();
    for (let i = 0; i < need; i++) {
      const px = (i - (need - 1) / 2) * 40, done = i < b.whisk, next = i === b.whisk, py = -70 + (next && !mo ? Math.sin(T * 6) * 3 : 0), r = next ? 17 : 15;
      circ(px, py, r, done ? '#ffe1a0' : '#ffffff', 3, done ? '#c8a060' : next ? '#ff9a1a' : '#c9b8a8');
      ctx.beginPath(); for (let a = 0; a < 5.6; a += 0.25) { const q = (1.5 + a * 1.55) * r / 14; ctx.lineTo(px + Math.cos(a) * q, py + Math.sin(a) * q); }
      ctx.lineWidth = 3; ctx.strokeStyle = done ? '#a8743a' : next ? '#ff9a1a' : '#c9b8a8'; ctx.stroke();
    }
  } else {
    // what still needs to go in floats above the bowl, and drops in when you add it
    const kind = bowlKindAdded(), alt = !kind && has('cookie') && Math.sin(T * 2) > 0;
    const left = bowlNeeds(kind || (alt ? 'cookie' : 'cup')).filter(id => !b.add[id]);
    left.forEach((id, i) => {
      const px = (i - (left.length - 1) / 2) * 40, py = -70 + (mo ? 0 : Math.sin(T * 3 + i * 1.4) * 3);
      circ(px, py + 2, 19, 'rgba(255,255,255,.7)', 0);
      blit(ingredientSprite(id), px, py, 100, 118, 0.34);
    });
  }
  ctx.restore();
}
function drawOrange(x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circ(0, 0, 18, glow(0, 0, 18, '#ff9a2a'), 3, '#a8500a'); leafPath(6, -18, 7, 0.8); fs('#5fbf5a', 2, '#2f7a2a'); gloss(-6, -7, 5, 3, 0.6); ctx.restore(); }
function orangeCrateSprite() {
  return sprite('crate', 120, 110, (cx, cy) => {
    [[-26, -10], [0, -16], [26, -10], [-13, -2], [13, -2]].forEach(p => { circ(cx + p[0], cy + p[1], 17, glow(cx + p[0], cy + p[1], 17, '#ff9a2a'), 3, '#a8500a'); gloss(cx + p[0] - 5, cy + p[1] - 6, 4, 3, 0.6); });
    shadowOn(8, 5, 0.22); rr(cx - 50, cy + 2, 100, 40, 8); fs(vgrad(cy + 2, cy + 42, '#e0b07a', '#c08a54'), 3.5, '#7a4a2a'); shadowOff();
    line(cx - 46, cy + 22, cx + 46, cy + 22, 2.5, 'rgba(122,74,42,.5)'); rr(cx - 22, cy + 12, 44, 20, 5); fs('#fff6e8', 2, '#7a4a2a'); drawOrange(cx, cy + 22, 0.4);
  });
}
function drawJuicer(x, y, j) {
  // A solid back and matching foot keep the press connected around the live glass.
  shadowOn(6, 4, 0.2);
  rr(x - 42, y - 43, 84, 112, 18); fs(vgrad(y - 43, y + 69, '#ffe3ab', '#d78041'), 3.5, INK);
  shadowOff();
  rr(x - 31, y - 30, 62, 91, 12); fs(vgrad(y - 30, y + 61, '#9f5841', '#ffdcab'), 3, '#83422c');
  rr(x - 49, y + 58, 98, 14, 7); fs(vgrad(y + 58, y + 72, '#ffe695', '#f29a32'), 3, INK);
  drawGlass(x, y + 28, j.fill, 0.88);
  rr(x - 52, y - 58, 104, 30, 12); fs(vgrad(y - 58, y - 28, '#fff3a8', '#ffae43'), 3.5, INK);
  rr(x - 8, y - 30, 16, 14, 4); fs('#d6dee6', 3, '#6a7a8a');
  const sq = j.squeeze, cone = y - 58;
  ctx.beginPath(); ctx.moveTo(x - 30, cone); ctx.lineTo(x + 30, cone); ctx.lineTo(x, cone - 32); ctx.closePath(); fs(vgrad(cone - 32, cone, '#fff6c8', '#ffd56b'), 3, '#a8800a');
  for (let k = -2; k <= 2; k++) line(x + k * 5, cone - 2, x, cone - 30, 1.5, 'rgba(168,128,10,.5)');
  if (j.orange) {
    ctx.save(); ctx.translate(x, cone - 20 + sq * 10); ctx.scale(1 + sq * 0.15, 1 - sq * 0.25);
    ctx.beginPath(); ctx.arc(0, 0, 24, Math.PI, 0); ctx.closePath(); fs(glow(0, -10, 24, FRUIT().c), 3, FRUIT().oc);
    ell(0, 0, 24, 6, '#ffd08a', 2.5, '#a8500a'); ctx.restore();
  }
  if (j.orange) for (let k = 0; k < PRESSES(); k++) circ(x - (PRESSES() - 1) * 10 + k * 20, y - 43, 6, k < j.press ? '#ff9a2a' : '#ffffff', 2, '#a8500a');
}
function drawShelf(x, y, glass) {
  rr(x - 40, y + 30, 80, 12, 5); fs(vgrad(y + 30, y + 42, '#d9a07a', '#b8805a'), 3, '#8a5a3a');
  if (glass) drawGlass(x, y + 3, 1, 0.85);
  else {
    rr(x - 18, y + 22, 36, 10, 5); fs('#e2b488', 2, '#a16d4d');
    ctx.save(); ctx.globalAlpha = 0.68; drawGlass(x, y - 2, 0, 0.8); ctx.restore();
  }
}
function drawDough(x, y, k = 1) {
  // three soft scoops of raw cookie dough
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  [[-14, 6, 15], [14, 6, 15], [0, -8, 16]].forEach(p => { circ(p[0], p[1], p[2], glow(p[0], p[1], p[2], '#f7dca8'), 2.5, '#b8885a'); gloss(p[0] - 5, p[1] - 6, 4, 3, 0.5); });
  [[-18, 4], [-10, 10], [12, 2], [18, 10], [-3, -12], [5, -4]].forEach(p => ell(p[0], p[1], 3, 2.4, '#5b3322', 0));
  ctx.restore();
}
// food drawn sitting on a spot: (x, base) is where its bottom rests (tray centre or oven rack)
function drawTrayFood(o, x, base, k = 0.8) {
  if (o.k === 'g') { P.g.draw(o, x, base, k); return; }
  if (o.k === 'batter') drawCupcake({ state: 'raw' }, x, base - 40 * k, k);
  else if (o.k === 'dough') drawDough(x, base - 14 * k, k);
  else if (o.k === 'cookie') drawCookie(x, base - 17 * k, k);
  else if (o.icingStart != null && P.t - o.icingStart < 0.18 && !S().reduceMotion) {
    // Draw only the brief piping animation live, then reuse the cached cupcake.
    const y = base - 40 * k;
    drawCupcake({ state: 'baked' }, x, y, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    drawIcing(0, 0, o, easeOut(clamp((P.t - o.icingStart) / 0.18, 0, 1)));
    ctx.restore();
  } else drawCupcake({ ...o, state: 'baked' }, x, base - 40 * k, k);
}
// Use the same food for the last frame of loading and the first frame of cooking.
function drawPortion(o, x, y, k, progress) {
  const burnt = o.st === 'burnt', cooked = o.st === 'done' || (o.st === 'bake' && o.t > P.bakeTime * 0.55);
  if (o.what === 'g') {
    P.g.draw({ ...o.item, cooked, burnt }, x, y, k);
  } else if (o.what === 'fill') {
    if (!burnt) drawFillPile(o.id, x, y, k, cooked);
    else {
      ell(x, y - 3, 42 * k, 17 * k, '#4e3429', 3, '#321e18');
      for (let dx = -9; dx <= 9; dx += 9) line(x + dx - 2, y - 6, x + dx + 2, y, 2, '#201511');
    }
  } else if (o.what === 'base') {
    // Loose strands fold down into the water. The box stays in the pantry.
    ctx.save(); ctx.translate(x, y - 11); ctx.scale(k, k);
    const fold = clamp((progress - 0.42) / 0.58, 0, 1);
    for (let j = 0; j < 8; j++) {
      const dx = (j - 3.5) * 4;
      ctx.beginPath(); ctx.moveTo(dx, 3);
      ctx.bezierCurveTo(dx - 12 * fold, 0, dx - 6 * fold, -6, dx + 4 * fold, -4);
      ctx.quadraticCurveTo(dx + 10 * fold, -5, dx * (1.2 - 0.6 * fold), lerp(-31, 3, fold));
      ctx.strokeStyle = burnt ? '#78511f' : j % 2 ? '#ffe391' : '#e6a431';
      ctx.lineWidth = 2.7; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  } else if (o.what === 'cookie' && o.st === 'fly') {
    drawDough(x, y - lerp(14, 20, progress) * k, k * lerp(1, 0.96, progress));
  } else {
    const state = burnt ? 'burnt' : o.st === 'done' ? 'baked' : cooked ? 'half' : 'raw';
    drawOvenFood(o.what, state, x, y, k);
  }
}
function drawOvenFood(what, state, x, base, k) {
  if (what === 'cup') { drawCupcake({ state }, x, base - 40 * k, k); return; }
  if (state === 'burnt') { ctx.save(); ctx.translate(x, base - 14 * k); ctx.scale(k, k); ell(0, 0, 32, 20, '#3a2420', 3, '#1a0a08'); ctx.restore(); return; }
  if (state === 'baked') { drawCookie(x, base - 31 * k, k); return; }
  drawDough(x, base - 20 * k, k * (state === 'half' ? 1.04 : 0.96));
}
// "what next?" badge shown beside each tray
function drawTrayHint(p, pl, L) {
  const next = trayNext(p);
  if (!next) return;
  ctx.save();
  ctx.translate(pl.x + (S().leftHand ? -1 : 1) * 39 * L.KS * L.TK, pl.y - 59);
  ctx.scale(0.8 * L.TK, 0.8 * L.TK);
  drawNextBadge(next, 0, 0);
  ctx.restore();
}
function drawNextBadge(kind, x, y) {
  const bob = S().reduceMotion ? 0 : Math.sin(T * 4) * 3;
  ctx.save(); ctx.translate(x, y + bob);
  circ(0, 0, 19, '#ffffff', 3, '#c9a896'); ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(-12, 26); ctx.lineTo(2, 18); ctx.closePath(); fs('#ffffff', 0);
  if (kind === 'batter') { ctx.beginPath(); ctx.moveTo(-12, -2); ctx.quadraticCurveTo(0, 16, 12, -2); ctx.closePath(); fs('#6fb4ff', 2, '#2f5f8f'); ell(0, -2, 12, 4, '#ffe1a0', 1.5, '#2f5f8f'); }
  else if (kind === 'oven' && P.g?.district) blit(cookerSprite(P.g), 0, 3, 220, 250, 0.15);
  else if (kind === 'oven') { rr(-12, -11, 24, 22, 5); fs('#7fd6c2', 2, '#2c6f62'); rr(-8, -3, 16, 10, 3); fs('#ffb347', 0); }
  else if (kind === 'serve') { heartPath(0, 2, 11); fs('#ff5a7a', 2, '#9a1a3a'); }
  else if (kind.startsWith('blob:')) { const c = kind.slice(5); ctx.beginPath(); ctx.ellipse(0, 0, 12, 8, 0, 0, TAU); fs(c, 2, shade(c, -0.45)); }
  else { const f = kind.split(':')[1]; ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(10, -10); ctx.lineTo(2, 12); ctx.lineTo(-2, 12); ctx.closePath(); fs(f ? FROST[f].c : '#ffffff', 2, f ? shade(FROST[f].c, -0.5) : '#c9a896'); if (!f) { ctx.globalAlpha = 0.9; line(-4, -4, 4, -4, 2, '#ff8fb3'); line(-3, 0, 3, 0, 2, '#8a5236'); ctx.globalAlpha = 1; } }
  ctx.restore();
}
// the plate you're working on: a pulsing gold rim
function selMark(x, y, k) {
  const mo = S().reduceMotion, pu = mo ? 0 : Math.sin(T * 7), a = 0.6 + pu * 0.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.globalAlpha = a; ell(0, 2, 56 + pu * 2, 28 + pu * 2, 'rgba(255,200,40,.55)', 0); ctx.globalAlpha = 1;
  ell(0, 0, 50, 24, null, 6, '#ff9a1a'); ell(0, 0, 50, 24, null, 2, '#fff3a0');
  ctx.restore();
}
function trayGlowSprite(sel) {
  return sprite('tray|' + (sel ? 1 : 0), 140, 70, (cx, cy) => {
    shadowOn(8, 5, 0.22); ell(cx, cy, 46, 20, sel ? '#fff3c4' : '#ffffff', sel ? 5 : 3.5, sel ? '#ff9a1a' : '#9aa8b4'); shadowOff();
    ell(cx, cy - 2, 36, 12, null, 2, sel ? 'rgba(224,160,32,.5)' : 'rgba(154,168,180,.5)');
  });
}

/* ---------- café decor (bought in the shop's Decor tab) ---------- */
function drawDecor() {
  const u = roomDecor();
  const flag=pieceAt(0), pot=pieceAt(1), lights=pieceAt(2);
  // the pots and a set's string of lights never move: painted once (paintOnce() in c_art.js)
  if(pot) paintOnce('pots|'+pot,340,100,660,260,()=>{for(const x of [426,574]) pieceArt(pot,1,x,205);});
  else if (u.plants) paintOnce('plants',380,150,620,225,()=>{for (const px of [418, 582]) { rr(px - 15, 186, 30, 22, 6); fs('#e98a5f', 3, '#7a3a1a'); for (let k = 0; k < 5; k++) { leafPath(px - 12 + k * 6, 176 - (k % 2) * 9, 11, (k - 2) * 0.45); fs('#6fc25c', 2.5, '#2f7a2a'); } }});
  if (flag && luxeLayer('flags', flag)) { /* drawn by zm_luxe.js */ } else if (flag || u.bunting) for (const side of [0, 1]) {
    const x0 = side ? 650 : VX0 - 10, x1 = side ? VX1 + 10 : 350, n = Math.max(4, Math.round((x1 - x0) / 46));
    ctx.beginPath(); ctx.moveTo(x0, 62); ctx.quadraticCurveTo((x0 + x1) / 2, 94, x1, 62); ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a4a'; ctx.stroke();
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, fx = lerp(x0, x1, t), fy = 62 + 32 * 2 * t * (1 - t), sw = S().reduceMotion ? 0 : Math.sin(T * 2 + i) * 2;
      if(flag){pieceArt(flag,0,fx+sw,fy,0.82,i%3);continue;}
      ctx.beginPath(); ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy); ctx.lineTo(fx + sw, fy + 22); ctx.closePath(); fs(['#ff8fb3', '#ffd56b', '#7fd6c2', '#9fd6ff', '#c3a2f2'][i % 5], 2.5, '#8a5a4a'); }
  }
  if (lights) { const x0 = VX0 - 10, x1 = VX1 + 10; paintOnce('lights|' + lights + '|' + x0 + ',' + x1, x0 - 40, 180, x1 + 40, 300, () => stringLights(lights, u)); }
  else if (u.lights) stringLights(lights, u);
}
function stringLights(lights, u) {
  {
    const x0 = VX0 - 10, x1 = VX1 + 10, n = Math.round((x1 - x0) / 40);
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; ctx.lineTo(lerp(x0, x1, t), 226 + Math.sin(t * Math.PI * 6) * 3); } ctx.lineWidth = 2.5; ctx.strokeStyle = '#5a6a4a'; ctx.stroke();
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, bx = lerp(x0, x1, t), by = 226 + Math.sin(t * Math.PI * 6) * 3 + 8, c = ['#ffd56b', '#ff8fb3', '#9fd6ff', '#b5f0a0'][i % 4], tw = S().reduceMotion ? 1 : 0.65 + 0.35 * Math.sin(T * 3 + i * 1.7);
      if(lights){pieceArt(lights,2,bx,by-8,0.85,i%3);continue;}
      ctx.globalAlpha = tw * 0.35; circ(bx, by, 13, c, 0); ctx.globalAlpha = 1; circ(bx, by, 6, c, 2, 'rgba(0,0,0,.3)'); }
  }
}
/* ---------- kitchen furniture that groups the stations ---------- */
// All seven columns share one worktop. Anchor the artwork at its feet, including
// during tap animations. The same slot centres are used for drawing and input.
function prepBoard(first, last, y, k, accent) {
  const x = Math.min(first, last) - 51 * k, w = Math.abs(first - last) + 102 * k;
  ctx.save();
  shadowOn(5, 4, 0.18);
  rr(x, y - 16 * k, w, 30 * k, 12 * k);
  fs(vgrad(y, y + 14 * k, '#e0a56d', '#b8794e'), 3, '#895031');
  shadowOff();
  rr(x, y - 25 * k, w, 31 * k, 12 * k);
  fs(vgrad(y - 25 * k, y + 6 * k, '#ffe5b7', '#ffd197'), 2.5, '#a4633d');
  line(x + 13, y + 2, x + w - 13, y + 2, 2, '#fff0cc');
  if (accent != null) line(accent, y - 21 * k, accent, y + k, 2, '#d69961');
  ctx.restore();
}
// Keep the timer and ready indicator inside one cooking slot, including three-slot ovens.
function drawCookTimer(o, x, y) {
  if (o.st === 'burnt') {
    circ(x, y, 13, '#5c3b37', 2.5, '#fff6da');
    txt('!', x, y, 19, '#ffffff'); return;
  }
  const ready = o.st === 'done';
  if (ready) {
    const f = relaxed() || P.g?.cold ? 0 : clamp(o.t / BURN(), 0, 1);
    const urgent = f >= 0.65;
    const pop = S().reduceMotion ? 1 : 1 + 0.12 * Math.sin(Math.PI * Math.min(1, o.t * 4));
    ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
    circ(0, 0, 16, '#fff8ed', 2, INK);
    if (f > 0) {
      ctx.beginPath(); ctx.arc(0, 0, 14, -Math.PI / 2, TAU * f - Math.PI / 2);
      ctx.strokeStyle = urgent ? '#ef5030' : '#ffad16'; ctx.lineWidth = 4; ctx.stroke();
    }
    circ(0, 0, 11, urgent ? '#c64029' : '#208057', 0);
    if (urgent) txt('!', 0, 0, 18, '#fff', 'center', 700);
    else { line(-6, 0, -2, 4, 3.5, '#fff'); line(-2, 4, 6, -5, 3.5, '#fff'); }
    ctx.restore();
    return;
  }
  const f = clamp(o.t / P.bakeTime, 0, 1);
  circ(x, y, 13, '#ffffff', 3, '#2c6f62');
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.closePath();
  fs('#4fcf7a', 0);
}
function drawKitchenZones(L) {
  const bins = P.g ? [...L.choice, ...L.tops] : [];
  const k = L.KS, items = P.g ? [L.base, ...bins.filter(q => !q.row)] : [...ING.map(i => L.ing[i]), L.bowl];
  const lower = P.g ? bins.filter(q => q.row) : Object.values(L.disp);
  const b1 = [items[0].x, L.juicer.x, items[0].y + 41 * k, k, (items[5].x + L.juicer.x) / 2], b2 = [lower[0].x, lower[2].x, lower[0].y + 41 * k, k];
  // Leave a rim around the outer plates, even with all five slots unlocked.
  const xs = L.trays.map(t => t.x), ty = L.trays[0].y;
  const half = 51 * k + (COL(trayInset(xs.length)) - COL(0)) * L.KX;
  const tx = Math.min(...xs) - half;
  const tw = Math.max(...xs) - Math.min(...xs) + 2 * half, th = 32 * k;
  // The worktops and the plate tray never move, so their soft shadows are painted once each (paintOnce() in c_art.js).
  const board = b => paintOnce('board|' + b.join(), Math.min(b[0], b[1]) - 51 * k - 20, b[2] - 25 * k - 20, Math.max(b[0], b[1]) + 51 * k + 20, b[2] + 14 * k + 30, () => prepBoard(...b));
  board(b1); board(b2);
  paintOnce('plates|' + [tx, ty, tw, th].join(), tx - 25, ty - th - 25, tx + tw + 25, ty + th + 30, () => {
    shadowOn(7, 5, 0.2); rr(tx, ty - th, tw, th * 2, 19);
    fs(vgrad(ty - th, ty + th, '#ecf3f8', '#afbdca'), 3, '#748798'); shadowOff();
    rr(tx + 5, ty - th + 5, tw - 10, th * 2 - 10, 15); fs(null, 2, '#f7fbff');
  });
}
function counterItem(p, k, pulse, scale, foot, width, draw) {
  const y = p.y + 41 * k;
  const bounce=S().reduceMotion ? 1 : clamp(pulse,0.90,1.08);
  const size=k*scale;
  contactShadow({ x: p.x, y }, 0, width, k);
  ctx.save(); ctx.translate(p.x, y); ctx.rotate((bounce-1)*0.6); ctx.scale(size*(2-bounce), size*bounce); ctx.translate(0, -foot);
  draw(); ctx.restore();
}
function drawPress(L, dim) {
  const q = L.juicer, on = has('juice');
  // Expanding the tall handle with the wide-screen grid would hit the bin.
  // Keep the base anchored to the board, including during a squeeze.
  const scale = 0.59 / L.KS;
  dim(on, () => counterItem({ x: q.x, y: q.y - 14 }, L.KS, stS('juicer').v, scale, 72, 41,
    () => drawJuicer(0, 0, P.drag?.src === 'juicer' ? { ...P.juicer, fill: 0 } : P.juicer)));
  if (!on) lockIcon(q.x, q.y - 14, 0.8);
}

/* ---------- café makeovers: each look is prettier and brings more customers each day ---------- */
const CAFE = [
  { name: 'Cozy Café', more: 0, wall: ['#ffb8a6', '#f2927e'], edge: '#8a3a2e', awn: ['#ff6f8f', '#ffffff'], awnEdge: '#9a2a4a', bar: '#e0506f', door: ['#7fd6c2', '#4fb9a2'], doorEdge: '#2c6f62', sign: ['#ff9ab5', '#ff5a7a'], signEdge: '#8a3a2e', counter: ['#fffaf4', '#efdccd'], trim: '#c9a896', wains: ['#f7b9a2', '#e99a82'], lamp: ['#ffd56b', '#f0b030', '#8a5a1a'] },
  { name: 'Sweet Shop', more: 1, wall: ['#c8f2e4', '#94dcc6'], edge: '#2c6f62', awn: ['#5fc8b0', '#ffffff'], awnEdge: '#2c6f62', bar: '#3fa890', door: ['#ff9ab5', '#ff7aa0'], doorEdge: '#9a3a5a', sign: ['#7fe0c8', '#3fb898'], signEdge: '#2c6f62', counter: ['#f4fffb', '#cfeee4'], trim: '#7fc8b0', wains: ['#a8e6d4', '#84d0ba'], lamp: ['#9fe8d4', '#5fc8b0', '#2c6f62'] },
  { name: 'Fancy Café', more: 2, wall: ['#e2d4fa', '#bba4ea'], edge: '#5a3e8a', awn: ['#a984e8', '#fff6d8'], awnEdge: '#5a3e8a', bar: '#8a64d0', door: ['#ffd56b', '#f0b030'], doorEdge: '#8a5a1a', sign: ['#c9a8ff', '#8a5ae0'], signEdge: '#4a2e7a', counter: ['#fbf8ff', '#e2d6f6'], trim: '#b9a0e8', wains: ['#cdb8f2', '#b09ae0'], lamp: ['#e2d0ff', '#b49af0', '#5a3e8a'] },
  { name: 'Grand Bakery', more: 3, wall: ['#ffeab0', '#f5c766'], edge: '#8a5a1a', awn: ['#ff4f62', '#ffffff'], awnEdge: '#8a1a2a', bar: '#d83a4a', door: ['#a86a46', '#7a4428'], doorEdge: '#3a1e12', sign: ['#ffe066', '#ffb020'], signEdge: '#8a5a1a', counter: ['#ffffff', '#f2e6cc'], trim: '#e0b040', wains: ['#ffd27a', '#f0b850'], lamp: ['#fff2b0', '#ffd23d', '#9a6a0a'] }];
const cafeTier = () => clamp(save.up.cafe || 0, 0, 3);
const cafeLook = () => CAFE[cafeTier()];
// A shared lit display behind each shop's own plated specials.
function displayWindow(c) {
  const brass = '#97572f';
  ctx.fillStyle = vgrad(286,440,'#a35c39','#ffdc90'); ctx.fillRect(228,286,290,154);
  for (const x of [283,373,463]) {
    const halo=ctx.createRadialGradient(x,325,3,x,339,72);
    halo.addColorStop(0,'#fffbb6'); halo.addColorStop(1,'rgba(255,210,100,0)');
    ctx.fillStyle=halo; ctx.fillRect(x-74,290,148,124);
    line(x,286,x,309,4,brass);
    ctx.beginPath(); ctx.arc(x,318,15,Math.PI,TAU); ctx.closePath(); fs(c.awn[0],3,brass);
    ell(x,319,15,4,'#fff6bb',2,brass);
  }
  for (const x of [328,418]) line(x,286,x,430,4,'rgba(111,54,32,.34)');
  for (const x of [247,262]) line(x,352,x+36,298,6,'rgba(255,255,255,.27)');
  rr(228,430,290,50,0); fs(vgrad(430,480,'#f2bb7b','#b97647'),0);
  line(228,430,518,430,4,brass); line(228,455,518,455,5,'#96562d');
  line(228,459,518,459,3,'#ffe69f');
}
function shopTrim(c) {
  ctx.fillStyle=vgrad(230,284,'rgba(92,40,17,.3)','rgba(92,40,17,0)');
  ctx.fillRect(183,230,634,54);
  for (const x of [641,656]) line(x,355,x+26,317,6,'#c7ebe8');
  rr(607,468,150,9,4); fs(shade(c.door[1],-0.25),0);
  for (const x of [555,791]) {
    rr(x-9,310,18,37,7); fs('#fff2ad',4,c.edge);
    rr(x-13,305,26,10,4); fs('#db913b',3,c.edge);
    line(x-9,347,x+9,347,5,c.edge);
  }
}
/* The café on the title (Jared, Dec 19 2026: "match the new theme ... the chairs and umbrella look outdated and the store
   could be slightly better looking"). Each piece is its own function so the shop fronts (zy_fronts.js) draw the café's own
   piece in any spot without a bought one: drawStorefront(t, P) asks P(slot) first (slot numbers as FRONT_PIECES) and
   draws the café's piece when P says no. Same storefront units as before: walls 180..820 x 150..490, window 228,286
   290 x 194, door 592,286 180 x 202 (its glass 622,306 120 x 90), the pavement from 488. */
const SF_IRON = '#5a3a2e';
function sfGround() { // where the café meets the pavement
  ctx.fillStyle = vgrad(486, 506, 'rgba(70,45,70,.24)', 'rgba(70,45,70,0)'); ctx.fillRect(168, 488, 664, 18);
}
function sfCarpet() {
  ctx.beginPath(); ctx.moveTo(600, 484); ctx.lineTo(764, 484); ctx.lineTo(780, 502); ctx.lineTo(584, 502); ctx.closePath(); fs(vgrad(484, 502, '#ff5a6a', '#c8303f'), 3, '#8a1a2a');
  line(606, 488, 758, 488, 2, 'rgba(255,214,120,.8)');
}
function sfWalls(c) {
  shadowOn(20, 10, 0.3); rr(180, 150, 640, 340, 20); fs(vgrad(150, 490, c.wall[0], c.wall[1]), 5, c.edge); shadowOff();
  ctx.save(); rr(180, 150, 640, 340, 20); ctx.clip();
  for (let x = 200; x < 820; x += 40) { line(x, 262, x, 452, 2, 'rgba(0,0,0,.07)'); line(x + 2, 262, x + 2, 452, 1.5, 'rgba(255,255,255,.18)'); } // boards, each with a lit edge
  ctx.fillStyle = vgrad(452, 490, c.wains[0], c.wains[1]); ctx.fillRect(180, 452, 640, 38); // a deeper skirting band
  line(180, 452, 820, 452, 4, shade(c.wains[1], -0.18)); line(180, 456, 820, 456, 2, 'rgba(255,255,255,.4)');
  const lit = ctx.createRadialGradient(330, 300, 20, 330, 300, 420); lit.addColorStop(0, 'rgba(255,255,255,.16)'); lit.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = lit; ctx.fillRect(180, 150, 640, 340); // soft light from the upper left
  ctx.restore();
  for (const x of [182, 788]) { // corner columns
    rr(x, 236, 30, 252, 8); fs(vgrad(236, 488, shade(c.wall[0], 0.18), c.wall[1]), 4, c.edge);
    line(x + 8, 252, x + 8, 474, 3, 'rgba(255,255,255,.35)'); line(x + 23, 252, x + 23, 474, 3, 'rgba(0,0,0,.08)');
    rr(x - 4, 236, 38, 13, 5); fs(vgrad(236, 249, shade(c.wains[0], 0.3), c.wains[1]), 3.5, c.edge);
    rr(x - 4, 474, 38, 14, 5); fs(vgrad(474, 488, shade(c.wains[1], 0.1), shade(c.wains[1], -0.12)), 3.5, c.edge);
  }
  rr(166, 138, 668, 20, 9); fs(vgrad(138, 158, shade(c.wains[0], 0.3), shade(c.wains[1], -0.06)), 4, c.edge); // the roof ledge
  line(176, 143, 824, 143, 2.5, 'rgba(255,255,255,.5)');
}
function sfGoldBand() { rr(180, 262, 640, 10, 4); fs('#ffd23d', 3, '#9a6a0a'); line(186, 265, 814, 265, 1.5, 'rgba(255,255,255,.6)'); }
function sfWindow(c, t) {
  rr(220, 278, 306, 208, 22); fs(vgrad(278, 486, shade(c.wains[0], 0.2), c.wains[1]), 4, c.edge); // the window's frame
  rr(228, 286, 290, 194, 18); fs(vgrad(286, 480, '#ffe9b8', '#ffc98a'), 5, c.edge);
  ctx.save(); rr(228, 286, 290, 194, 18); ctx.clip();
  displayWindow(c);
  const cups = t >= 2 ? [['straw', 274, 1], ['choc', 340, 0], ['vanilla', 406, 1], ['straw', 472, 0]] : [['straw', 293, 1], ['choc', 373, 1], ['vanilla', 453, 1]];
  const size = t >= 2 ? 0.64 : 0.78;
  for (const [frost, x, cherry] of cups) { ell(x, 442, 42 * size, 6, 'rgba(92,40,20,.19)', 0); drawCupcake({ frost, spr: true, cherry: t >= 1 && cherry, state: 'baked' }, x, 442 - 43 * size, size); }
  ctx.restore(); rr(228, 286, 290, 194, 18); fs(null, 5, c.edge);
}
function sfSill(c) { rr(214, 474, 318, 13, 6); fs(vgrad(474, 487, shade(c.wains[0], 0.4), shade(c.wains[1], -0.08)), 3.5, c.edge); line(222, 477, 524, 477, 2, 'rgba(255,255,255,.55)'); }
function sfFlowerBox() {
  for (let i = 0; i < 11; i++) { const fx = 236 + i * 27.5; leafPath(fx + 9, 472, 8, 0.7); fs('#5fbf5a', 2, '#2f7a2a'); leafPath(fx - 8, 474, 7, -0.7); fs('#6fcb62', 2, '#2f7a2a'); }
  for (let i = 0; i < 11; i++) { const fx = 236 + i * 27.5, fy = 468 - (i % 2) * 6, col = ['#ff8fb3', '#ffd56b', '#ffffff', '#c3a2f2'][i % 4];
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2; circ(fx + Math.cos(a) * 5.5, fy + Math.sin(a) * 5.5, 4.6, col, 1.6, 'rgba(90,40,40,.55)'); }
    circ(fx, fy, 3.2, '#ff9a2a', 1.2, '#a8541a'); }
  rr(220, 474, 306, 22, 8); fs(vgrad(474, 496, '#d0915e', '#9a6438'), 3.5, '#6a3a1a');
  line(226, 478, 520, 478, 2.5, 'rgba(255,230,190,.55)'); for (const x of [298, 373, 448]) line(x, 480, x, 492, 2, 'rgba(90,50,20,.3)');
}
function sfDoor(c, t) {
  rr(582, 276, 200, 214, 20); fs(vgrad(276, 490, shade(c.wains[0], 0.2), c.wains[1]), 4, c.edge); // the door's frame
  rr(592, 286, 180, 202, 16); fs(vgrad(286, 488, c.door[0], c.door[1]), 5, c.doorEdge);
  ctx.save(); rr(592, 286, 180, 202, 16); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(596, 286, 16, 202); ctx.restore(); // a lit edge
  rr(622, 306, 120, 90, 14); fs(vgrad(306, 396, '#f7fffd', '#dff4ef'), 4, c.doorEdge);
  for (const x of [641, 656]) line(x, 355, x + 26, 317, 6, 'rgba(199,235,232,.9)');
  for (const x of [612, 688]) { rr(x, 414, 64, 56, 10); fs(vgrad(414, 470, shade(c.door[1], -0.06), shade(c.door[1], 0.06)), 3, shade(c.doorEdge, 0.25)); line(x + 8, 418, x + 56, 418, 2, 'rgba(255,255,255,.35)'); }
  rr(598, 474, 168, 10, 4); fs(t >= 3 ? vgrad(474, 484, '#ffe58a', '#d9a62a') : shade(c.door[1], -0.25), t >= 3 ? 2 : 0, '#8a6416');
  circ(756, 404, 9, glow(753, 401, 9, '#ffd56b'), 3, '#8a6416'); gloss(753, 401, 3, 2, 0.8);
}
function sfAwningShadow() { ctx.fillStyle = vgrad(230, 284, 'rgba(92,40,17,.3)', 'rgba(92,40,17,0)'); ctx.fillRect(183, 230, 634, 54); }
function sfLamps(c) {
  for (const x of [555, 791]) {
    const halo = ctx.createRadialGradient(x, 328, 4, x, 328, 34); halo.addColorStop(0, 'rgba(255,240,170,.55)'); halo.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = halo; ctx.fillRect(x - 34, 294, 68, 68);
    rr(x - 5, 296, 10, 10, 3); fs(c.lamp[2], 0);
    rr(x - 9, 310, 18, 37, 7); fs(glow(x - 2, 322, 18, '#fff6c8'), 4, c.edge); line(x - 3, 316, x - 3, 340, 2, 'rgba(255,255,255,.7)');
    rr(x - 13, 305, 26, 10, 4); fs(vgrad(305, 315, '#f0aa50', '#c97c2a'), 3, c.edge);
    line(x - 9, 347, x + 9, 347, 5, c.edge);
  }
}
function sfAwning(c) {
  for (let i = 0; i < 12; i++) {
    const x = 158 + i * 57, color = c.awn[i % 2];
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x + 57, 196); ctx.lineTo(x + 57, 230); ctx.arc(x + 28.5, 230, 28.5, 0, Math.PI); ctx.closePath();
    fs(vgrad(196, 258, shade(color, -0.14), color), 4, c.awnEdge);
    line(x + 8, 211, x + 8, 231, 4, 'rgba(255,255,255,.38)');
    ctx.beginPath(); ctx.arc(x + 28.5, 230, 23, 0.25, Math.PI - 0.25); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(); // piping along the scallop
  }
  rr(150, 182, 700, 22, 10); fs(vgrad(182, 204, shade(c.bar, 0.22), shade(c.bar, -0.08)), 4, c.awnEdge);
  line(160, 187, 840, 187, 2.5, 'rgba(255,255,255,.45)');
}
function sfLights() { // string lights on a drooping wire
  const Y = x => 276 + Math.sin(((x - 170) / 100) * Math.PI) ** 2 * 8;
  ctx.beginPath(); ctx.moveTo(166, Y(166)); for (let x = 170; x <= 834; x += 6) ctx.lineTo(x, Y(x)); ctx.lineWidth = 2; ctx.strokeStyle = '#6a4a3a'; ctx.stroke();
  for (let i = 0; i < 14; i++) { const bx = 170 + i * 50, by = Y(bx) + 8, col = ['#ffd56b', '#ff8fb3', '#9fd6ff', '#b5f0a0'][i % 4];
    rr(bx - 3, by - 9, 6, 5, 1.5); fs('#8a6a5a', 0); circ(bx, by, 6, glow(bx - 2, by - 2, 7, col), 2, shade(col, -0.45)); gloss(bx - 2, by - 2.5, 1.8, 1.4, 0.8); }
}
function sfPlanter(px) {
  ell(px, 490, 32, 6, 'rgba(60,30,20,.16)', 0);
  for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.36; leafPath(px + (k - 3) * 7, 420 - Math.cos(a * 1.6) * 16, 20, a); fs(glow(px, 410, 30, k % 2 ? '#74c860' : '#5fb552'), 2.5, '#2f7a2a'); }
  for (const [u, w, col] of [[-12, 402, '#ff8fb3'], [10, 396, '#ffd56b'], [1, 384, '#ffffff']]) { for (let q = 0; q < 5; q++) { const a = q * TAU / 5; circ(px + u + Math.cos(a) * 4, w + Math.sin(a) * 4, 3.6, col, 1.2, 'rgba(90,40,40,.5)'); } circ(px + u, w, 2.4, '#ff9a2a', 0); }
  ctx.beginPath(); ctx.moveTo(px - 25, 450); ctx.lineTo(px + 25, 450); ctx.lineTo(px + 19, 490); ctx.lineTo(px - 19, 490); ctx.closePath(); fs(vgrad(450, 490, '#ec9467', '#c2643c'), 3.5, '#7a3a1a');
  line(px - 16, 456, px - 12, 484, 3, 'rgba(255,220,190,.45)');
  rr(px - 30, 440, 60, 13, 5); fs(vgrad(440, 453, '#f2a77c', '#cf6f45'), 3.5, '#7a3a1a'); line(px - 24, 443, px + 22, 443, 2, 'rgba(255,230,210,.6)');
}
function sfBistro(ux, c) { // a market umbrella over a round café table and two chairs
  ell(ux, 490, 82, 9, 'rgba(60,30,20,.17)', 0);
  // pole, behind the table top
  line(ux, 330, ux, 452, 6, '#7a5236'); line(ux - 1.5, 334, ux - 1.5, 450, 1.5, 'rgba(255,220,180,.6)');
  // chairs (one each side, facing the table): curved back with a heart, cushioned seat, slim legs
  for (const j of [-1, 1]) {
    const cx = ux + j * 50, bx = cx + j * 9;
    line(cx - 9, 458, cx - 11, 486, 3, shade(SF_IRON, 0.25)); line(cx + 9, 458, cx + 11, 486, 3, shade(SF_IRON, 0.25)); // back legs
    ctx.beginPath(); ctx.moveTo(bx - 13, 452); ctx.lineTo(bx - 13, 424); ctx.quadraticCurveTo(bx - 13, 408, bx, 408); ctx.quadraticCurveTo(bx + 13, 408, bx + 13, 424); ctx.lineTo(bx + 13, 452);
    ctx.lineWidth = 9; ctx.strokeStyle = SF_IRON; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = shade(SF_IRON, 0.35); ctx.stroke(); ctx.lineCap = 'butt';
    heartPath(bx, 430, 7); fs(c.awn[0], 2, SF_IRON);
    rr(cx - 18, 452, 36, 8, 4); fs(shade(SF_IRON, 0.1), 2, SF_IRON); // the seat's edge
    ell(cx, 451, 18, 6, glow(cx - 5, 449, 18, shade(c.awn[0], 0.15)), 2.5, shade(c.awn[0], -0.5)); gloss(cx - 6, 449, 6, 1.8, 0.6);
    line(cx - 13, 460, cx - 16, 488, 3.5, SF_IRON); line(cx + 13, 460, cx + 16, 488, 3.5, SF_IRON); // front legs
  }
  // table: pedestal and marble top, with a coffee and a mini cupcake
  ell(ux, 487, 18, 4.5, SF_IRON, 0); line(ux, 456, ux, 486, 6, SF_IRON); line(ux - 1.5, 458, ux - 1.5, 484, 1.5, 'rgba(255,255,255,.3)');
  rr(ux - 36, 446, 72, 9, 4.5); fs(vgrad(446, 455, '#e6ddd8', '#c9bbb4'), 2.5, '#8a6a5a');
  ell(ux, 446, 36, 8, vgrad(438, 454, '#ffffff', '#f1ebe8'), 2.5, '#8a6a5a'); gloss(ux - 14, 444, 10, 2, 0.8);
  ell(ux - 12, 444, 9, 2.6, '#ffffff', 1.5, '#9a8a84'); rr(ux - 18, 432, 12, 11, 3); fs(vgrad(432, 443, '#ffffff', '#efe6e2'), 1.5, '#9a8a84');
  ctx.beginPath(); ctx.arc(ux - 5, 437, 3.5, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = 1.5; ctx.strokeStyle = '#9a8a84'; ctx.stroke(); ell(ux - 12, 433, 5, 1.4, '#8a5a3a', 0);
  drawCupcake({ frost: 'straw', spr: true, cherry: true, state: 'baked' }, ux + 13, 444 - 43 * 0.2, 0.2);
  // canopy: striped panels under a dome, a frilled edge and a knob on top
  const L = ux - 76, R = ux + 76, B = 374, top = 322;
  const dome = () => { ctx.beginPath(); ctx.moveTo(L, B); ctx.quadraticCurveTo(L + 8, top + 14, ux, top); ctx.quadraticCurveTo(R - 8, top + 14, R, B); ctx.closePath(); };
  dome(); ctx.save(); ctx.clip();
  for (let k = 0; k < 6; k++) { const x0 = L + k * (R - L) / 6, x1 = L + (k + 1) * (R - L) / 6; ctx.beginPath(); ctx.moveTo(ux, top - 4); ctx.lineTo(x0, B + 2); ctx.lineTo(x1, B + 2); ctx.closePath(); fs(c.awn[k % 2], 0); }
  ctx.fillStyle = vgrad(top, B, 'rgba(255,255,255,.22)', 'rgba(60,20,30,.18)'); ctx.fillRect(L, top - 4, R - L, B - top + 6);
  ctx.restore(); dome(); fs(null, 4, c.awnEdge);
  for (let k = 0; k < 6; k++) { const x = L + (k + 0.5) * (R - L) / 6; ctx.beginPath(); ctx.moveTo(x - 12.6, B); ctx.arc(x, B, 12.6, 0, Math.PI); ctx.closePath(); fs(vgrad(B, B + 12, shade(c.awn[k % 2], -0.12), c.awn[k % 2]), 3, c.awnEdge); }
  for (let k = 1; k < 6; k++) line(ux, top + 2, L + k * (R - L) / 6, B, 1.5, 'rgba(0,0,0,.12)');
  ctx.beginPath(); ctx.moveTo(ux - 40, 350); ctx.quadraticCurveTo(ux - 30, 330, ux - 6, 328); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
  circ(ux, top - 3, 6, glow(ux - 2, top - 5, 6, '#ffd56b'), 2.5, '#8a6416');
}
function sfSidewalk(c, t) { if (t >= 2) { sfBistro(110, c); sfBistro(890, c); } else { sfPlanter(150); sfPlanter(850); } }
function sfBalloons() { [[836, 226, '#ff8fb3'], [860, 196, '#ffd56b'], [882, 232, '#9fd6ff']].forEach(b => { line(b[0], b[1] + 25, 846, 300, 2, '#8a6a5a'); ell(b[0], b[1], 20, 25, glow(b[0], b[1], 22, b[2]), 3, shade(b[2], -0.5)); gloss(b[0] - 7, b[1] - 9, 4, 7, 0.7); }); }
function drawStorefront(t, P) {
  const c = CAFE[t], own = slot => !(P && P(slot));
  sfGround();
  if (own(9) && t >= 3) sfCarpet();
  if (own(1)) sfWalls(c);
  if (t >= 3) sfGoldBand();
  if (own(3)) sfWindow(c, t);
  if (own(5)) { if (t >= 1) sfFlowerBox(); else sfSill(c); }
  if (own(2)) sfDoor(c, t);
  sfAwningShadow();
  if (own(6)) sfLamps(c);
  if (own(0)) sfAwning(c);
  if (own(8) && t >= 2) sfLights();
  if (own(7)) sfSidewalk(c, t);
  if (t >= 3) sfBalloons();
  if (P) P(10);
}
function signSprite(t) {
  const c = CAFE[t];
  return sprite('sign' + t, 600, 170, (cx, cy) => {
    shadowOn(16, 8, 0.3); rr(cx - 270, cy - 62, 540, 124, 40); fs(vgrad(cy - 62, cy + 62, '#fff8ee', t >= 3 ? '#ffeab0' : '#ffe3cf'), 6, c.signEdge); shadowOff();
    if (t >= 3) { rr(cx - 260, cy - 52, 520, 104, 32); fs(null, 3, '#e0b040'); }
    ctx.font = `700 86px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = c.signEdge; ctx.strokeText('Pocket Café', cx, cy + 6);
    const g = ctx.createLinearGradient(0, cy - 40, 0, cy + 40); g.addColorStop(0, c.sign[0]); g.addColorStop(1, c.sign[1]); ctx.fillStyle = g; ctx.fillText('Pocket Café', cx, cy + 4);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillText('Pocket Café', cx - 2, cy); ctx.fillStyle = g; ctx.fillText('Pocket Café', cx, cy + 5);
    for (let i = 0; i < t; i++) starIcon(cx - (t - 1) * 22 + i * 44, cy - 64, 16, true);
  });
}
// a small picture of the café (used in the shop's Café tab)
function storeMini(t) {
  return sprite('storeMini' + t, 300, 200, (cx, cy) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(0.4, 0.4); ctx.translate(-500, -310);
    rr(40, 30, 920, 520, 40); fs(vgrad(30, 486, '#bfe8ff', '#eef9ff'), 0); ctx.save(); rr(40, 30, 920, 520, 40); ctx.clip(); ctx.fillStyle = '#c9c2cf'; ctx.fillRect(40, 486, 920, 80); drawStorefront(t); ctx.restore();
    rr(40, 30, 920, 520, 40); fs(null, 8, '#c98b6a');
    const sg = signSprite(t); ctx.drawImage(sg, 200, 34, 600, 170);
    ctx.restore();
  });
}

/* ---------- Christmas extras ---------- */
// falling snow inside a rectangle (drawn each frame; positions come from the clock, so nothing is stored)
function drawSnow(x0, y0, w, h, n, size = 3) {
  if (S().reduceMotion) n = Math.round(n / 3);
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < n; i++) { const sp = 18 + (i % 5) * 7, x = x0 + (((i * 137.3) + Math.sin(T * 0.8 + i) * 14) % w + w) % w, y = y0 + ((i * 89.7 + T * sp) % h); ctx.beginPath(); ctx.arc(x, y, size * (0.6 + (i % 3) * 0.3), 0, TAU); ctx.fill(); }
}
function drawStorefrontSnow() {
  // snow on the shop roof and awning, a wreath on the door, snow on the sidewalk edge
  for (let x = 184; x < 820; x += 34) { ell(x + 17, 150, 22, 10, '#ffffff', 0); }
  rr(176, 143, 648, 12, 6); fs('#ffffff', 2.5, '#c4d4e4');
  for (let x = 150; x < 850; x += 30) ell(x + 15, 182, 19, 8, '#ffffff', 0);
  rr(146, 176, 708, 10, 5); fs('#ffffff', 2.5, '#c4d4e4');
  ctx.save(); ctx.translate(682, 445); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; circ(Math.cos(a) * 18, Math.sin(a) * 18, 8, i % 2 ? '#3f9a5a' : '#2f8a4a', 0); } circ(0, 0, 10, null, 0);
  [[-12, -12], [14, -8], [-4, 16], [16, 12]].forEach(b => circ(b[0], b[1], 3.5, '#ff3a4a', 1.5, '#8a1428'));
  ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(-10, 32); ctx.lineTo(0, 26); ctx.lineTo(10, 32); ctx.closePath(); fs('#ff3a4a', 2, '#8a1428'); circ(0, 20, 4, '#ff3a4a', 2, '#8a1428'); ctx.restore();
}

/* =====================================================================
   STICKER BOOK - 24 stickers earned by playing. Saved on the device only.
   Each new sticker also gives 10 coins.
   ===================================================================== */
const critStk = kind => r => { const kd = KINDS.find(k => k.kind === kind); drawCritter({ kind, col: kd.cols[0], acc: 'none', mood: 'happy', blink: 0 }, 0, 6, r * 0.52); };
const STICKERS = [
  { id: 'first_cup', name: 'First cupcake', how: 'Serve a cupcake', bg: '#ffd6e2', draw: r => drawCupcake({ frost: 'straw', state: 'baked' }, 0, 10, r / 70) },
  { id: 'first_cookie', name: 'Cookie time', how: 'Serve a cookie', bg: '#ffe7c4', draw: r => drawCookie(0, 2, r / 52) },
  { id: 'first_juice', name: 'Fresh juice', how: 'Serve orange juice', bg: '#ffe9b0', draw: r => drawGlass(0, 2, 1, r / 44) },
  { id: 'sprinkles', name: 'Sprinkle party', how: 'Serve a cupcake with sprinkles', bg: '#e2d6ff', draw: r => drawCupcake({ frost: 'vanilla', spr: true, state: 'baked' }, 0, 10, r / 70) },
  { id: 'cherry', name: 'Cherry on top', how: 'Serve a cupcake with a cherry', bg: '#ffd0d6', draw: r => drawCupcake({ frost: 'choc', cherry: true, state: 'baked' }, 0, 14, r / 74) },
  { id: 'flavours', name: 'Three flavours', how: 'Serve strawberry, chocolate and vanilla', bg: '#fff0d6', draw: r => { ['straw', 'choc', 'vanilla'].forEach((f, i) => drawCupcake({ frost: f, state: 'baked' }, (i - 1) * r * 0.5, 8 + (i === 1 ? -6 : 4), r / 120)); } },
  { id: 'meet_bunny', name: 'Bunny friend', how: 'Serve a bunny', bg: '#ffe0ea', draw: critStk('bunny') },
  { id: 'meet_bear', name: 'Bear friend', how: 'Serve a bear', bg: '#f2dcc4', draw: critStk('bear') },
  { id: 'meet_chick', name: 'Chick friend', how: 'Serve a chick', bg: '#fff3b8', draw: critStk('chick') },
  { id: 'meet_frog', name: 'Frog friend', how: 'Serve a frog', bg: '#d6f4cc', draw: critStk('frog') },
  { id: 'meet_cloud', name: 'Cloud friend', how: 'Serve a cloud', bg: '#d8ecff', draw: critStk('cloud') },
  { id: 'meet_hedgehog', name: 'Hedgehog friend', how: 'Serve a hedgehog', bg: '#efdccb', draw: critStk('hedgehog') },
  { id: 'star_guest', name: 'Star guest', how: 'Serve a guest with a crown', bg: '#fff1a8', draw: r => { const c = { kind: 'bunny', col: '#fff3f6', acc: 'none', mood: 'happy', blink: 0, vip: true }; drawCritter(c, 0, 10, r * 0.46); } },
  { id: 'combo', name: 'Combo!', how: 'Get a ×3 combo in Rush', bg: '#ffe0b0', draw: r => { starPath(0, 0, r * 0.62, 8, 0.6); fs(glow(0, 0, r * 0.6, '#ffb020'), 3, '#9a5a0a'); txt('×3', 0, 2, r * 0.42, '#ffffff', 'center', 700, true, '#9a5a0a'); } },
  { id: 'perfect', name: 'Perfect day', how: 'Get 3 stars in Rush', bg: '#fff6c8', draw: r => { [-1, 0, 1].forEach(i => starIcon(i * r * 0.42, i === 0 ? -r * 0.12 : r * 0.06, r * (i === 0 ? 0.3 : 0.24), true)); } },
  { id: 'smiles', name: '50 happy customers', how: 'Serve 50 customers', bg: '#d6f4e2', draw: r => drawMoodFace(0, 0, 1, r * 0.48) },
  { id: 'all_levels', name: 'Café champion', how: 'Finish all 15 levels', bg: '#ffeab0', draw: r => { ctx.save(); ctx.scale(r / 50, r / 50); rr(-12, 18, 24, 8, 3); fs('#c98a2a', 2.5, '#7a4a0a'); rr(-5, 8, 10, 12, 2); fs('#ffd23d', 2.5, '#9a6a0a'); ctx.beginPath(); ctx.moveTo(-22, -24); ctx.lineTo(22, -24); ctx.quadraticCurveTo(20, 8, 0, 10); ctx.quadraticCurveTo(-20, 8, -22, -24); fs(glow(0, -10, 22, '#ffd23d'), 3, '#9a6a0a'); starPath(0, -9, 8); fs('#fff6c8', 0); ctx.restore(); } },
  { id: 'upgrade', name: 'Kitchen upgrade', how: 'Buy a kitchen upgrade', bg: '#d4f2ea', draw: r => blit(ovenSprite(), 0, 6, 220, 250, r / 110) },
  { id: 'makeover', name: 'New look', how: 'Buy a café makeover', bg: '#c8f2e4', draw: r => blit(storeMini(1), 0, 4, 300, 200, r / 150) },
  { id: 'grand', name: 'Grand Bakery', how: 'Reach the Grand Bakery', bg: '#ffeab0', draw: r => blit(storeMini(3), 0, 4, 300, 200, r / 150) },
  { id: 'decorator', name: 'Decorator', how: 'Buy all 4 decorations for one shop', bg: '#ffe0ea', draw: r => { ctx.save(); ctx.scale(r / 40, r / 40); upIcon('bunting', 0, 6); ctx.restore(); } },
  { id: 'rainbow', name: 'Rainbow cupcake', how: 'In Free Kitchen, frost with 3 flavours', bg: '#e6dcff', draw: r => drawCupcake({ frost: 'straw', tf: ['straw', 'vanilla', 'choc'], spr: true, state: 'baked' }, 0, 10, r / 70) },
  { id: 'silly', name: 'Silly face', how: 'In Free Kitchen, feed raw batter', bg: '#fff3b8', draw: r => drawCritter({ kind: 'frog', col: '#8ad47a', acc: 'none', mood: 'silly', blink: 0 }, 0, 6, r * 0.5) },
  { id: 'open_pizza', name: 'Pizza Place', how: 'Open the Pizza Place', bg: '#ffe2c4', draw: r => blit(shopMini('pizza'), 0, 4, 300, 230, r / 150) },
  { id: 'first_pizza', name: 'First pizza', how: 'Serve a pizza', bg: '#ffd9c8', draw: r => { const sv = P; P = { g: SHOPS.pizza }; drawPizza({ choice: 'tomato', tops: ['cheese', 'pepperoni'], cooked: true }, 0, 18, r / 62); P = sv; } },
  { id: 'open_taco', name: 'Taco Town', how: 'Open Taco Town', bg: '#fff0b0', draw: r => blit(shopMini('taco'), 0, 4, 300, 230, r / 150) },
  { id: 'first_taco', name: 'First taco', how: 'Serve a taco', bg: '#d4f2c4', draw: r => { const sv = P; P = { g: SHOPS.taco }; drawTaco({ choice: 'beef', tops: ['lettuce', 'tcheese'] }, 0, 24, r / 62); P = sv; } },
  { id: 'open_pasta', name: 'Pasta Palace', how: 'Open Pasta Palace', bg: '#dce8fa', draw: r => blit(shopMini('pasta'), 0, 4, 300, 230, r / 150) },
  { id: 'first_pasta', name: 'First pasta', how: 'Serve a pasta', bg: '#fff0d6', draw: r => { const sv = P; P = { g: SHOPS.pasta }; drawPasta({ choice: 'tomato', tops: ['meatball', 'basil'] }, 0, 20, r / 62); P = sv; } },
  { id: 'snow', name: 'Snow day', how: 'Play in the Christmas café', bg: '#dcecff', draw: r => { ctx.save(); ctx.scale(r / 46, r / 46); circ(0, 14, 18, '#ffffff', 2.5, '#a8bccf'); circ(0, -12, 13, '#ffffff', 2.5, '#a8bccf'); circ(-4, -14, 1.8, INK, 0); circ(4, -14, 1.8, INK, 0); ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(10, -8); ctx.lineTo(0, -7); fs('#ff9a2a', 0); rr(-13, -4, 26, 5, 2.5); fs('#ff3a4a', 1.5, '#8a1428'); ctx.beginPath(); ctx.moveTo(-14, -24); ctx.quadraticCurveTo(0, -40, 12, -34); ctx.quadraticCurveTo(10, -28, 14, -22); ctx.closePath(); fs('#ff3a4a', 2, '#8a1428'); circ(12, -35, 4, '#ffffff', 1.5, '#a8bccf'); ctx.restore(); } }];
function stickerSprite(st, on) {
  return sprite('stk|' + st.id + '|' + (on ? 1 : 0), 120, 120, (cx, cy) => {
    ctx.save(); ctx.translate(cx, cy);
    if (on) { shadowOn(8, 4, 0.25); circ(0, 0, 50, '#ffffff', 0); shadowOff(); circ(0, 0, 44, glow(0, 0, 44, st.bg), 2, 'rgba(0,0,0,.12)'); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.clip(); st.draw(44); ctx.restore(); gloss(-18, -26, 14, 6, 0.5); }
    else { circ(0, 0, 46, 'rgba(255,255,255,.55)', 0); ctx.setLineDash([8, 7]); circ(0, 0, 44, null, 3.5, '#d8c0b4'); ctx.setLineDash([]); ctx.globalAlpha = 0.18; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.clip(); st.draw(44); ctx.restore(); ctx.globalAlpha = 1; txt('?', 0, 2, 40, '#c9a896', 'center', 700); }
    ctx.restore();
  });
}
let stickerToasts = [];
function award(id) {
  if(screenName==='play' && (P?.practice || (P?.beat && id!=='beat_friend'))) return; // a friend's Beat run changes no progress or coins (zf_beat.js)
  if (save.stickers[id]) return;
  const st = STICKERS.find(q => q.id === id); if (!st) return;
  save.stickers[id] = 1; save.newSticker = true; save.coins += 10; persist();
  stickerToasts.push({ st, t: 0 }); later(0.2, () => sfx.star());
}
function drawStickerToast(dt) {
  if (['rival','board','studio','boutique','plaza'].includes(screenName)) return;
  if(screenName==='town' && opening && T-opening.start<2.4) return;
  const q = stickerToasts[0]; if (!q) return;
  // during a level, new stickers wait for the end-of-level card so they never cover the orders
  if (screenName === 'battle' || (screenName === 'play' && P && !P.free && !P.result && !P.team)) return;
  if (screenName === 'play' && P && P.result && P.result.t < 1.2) return;
  q.t += dt; if (q.t > 2.6) { stickerToasts.shift(); return; }
  const k = q.t < 0.35 ? easeOutBack(q.t / 0.35) : q.t > 2.2 ? 1 - (q.t - 2.2) / 0.4 : 1, onCard = screenName === 'play' && P && P.result, y = (onCard ? 50 : 92) + (1 - Math.min(1, k)) * -140;
  ctx.save(); ctx.globalAlpha = clamp(k, 0, 1); ctx.translate(500, y); if (onCard) ctx.scale(0.78, 0.78); // smaller on the results card, so it clears the title
  blit(sprite('toastCard', 420, 130, (cx, cy) => { shadowOn(14, 6, 0.3); rr(cx - 190, cy - 46, 380, 92, 46); fs('#fff8f0', 5, '#c98b6a'); shadowOff(); }), 0, 0, 420, 130);
  const sk = 0.7 + (S().reduceMotion ? 0 : Math.sin(q.t * 6) * 0.03); ctx.save(); ctx.translate(-138, 0); ctx.rotate(-0.12); blit(stickerSprite(q.st, true), 0, 0, 120, 120, sk); ctx.restore();
  txt('New sticker!', 30, -16, 26, '#ff5a7a', 'center', 700); txt(q.st.name, 30, 16, 22, INK, 'center', 600); coinIcon(146, 12, 12); txt('+10', 146, -16, 18, '#9a6a0a', 'center', 700);
  ctx.restore();
}
// the moments that earn stickers
function stickerServed(it) {
  if (!it) return;
  if (it.t === 'main' && P && P.shop) { award('first_' + P.shop); if (it.tops && it.tops.length >= 4) award('loaded'); }
  if (typeof SIDES !== 'undefined' && SIDES[it.t]) award('first_' + it.t);
  if (it.t === 'cup') { award('first_cup'); if (it.spr) award('sprinkles'); if (it.cherry) award('cherry'); if (it.frost) { save.stats.fl[it.frost] = 1; if (['straw', 'choc', 'vanilla'].every(f => save.stats.fl[f])) award('flavours'); } }
  else if (it.t === 'cookie') award('first_cookie'); else if (it.t === 'juice') award('first_juice');
}
function stickerCustomer(c) {
  award('meet_' + c.kind); if (c.vip) award('star_guest');
  save.stats.served = (save.stats.served || 0) + 1; if (save.stats.served >= 50) award('smiles'); if (save.stats.served >= 250) award('smiles_250'); persist();
}
function onFed(c, it, fancy) {
  P.lastFed = c; stickerServed(it); award('meet_' + c.kind); if (typeof stickersFreeFed === 'function') stickersFreeFed();
  if (it.t === 'raw') award('silly');
  if (it.t === 'cup' && it.tf && new Set(it.tf).size >= 3) award('rainbow');
  seasonSticker();
}

// a little chili pepper (difficulty badges). s = size scale, col = body colour
function drawChili(x, y, s = 1, col = '#ff4a3a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.35);
  ctx.beginPath(); ctx.moveTo(-6, -12); ctx.bezierCurveTo(10, -12, 12, 4, 4, 14); ctx.bezierCurveTo(1, 18, -4, 20, -6, 16); ctx.bezierCurveTo(-2, 8, -14, -4, -6, -12); ctx.closePath();
  fs(glow(-2, -4, 16, col), 2.5, shade(col, -0.5));
  ctx.beginPath(); ctx.ellipse(-3, -11, 6, 3.5, 0.2, 0, TAU); fs('#4fae4a', 2, '#1f5a2a');
  line(-3, -13, 1, -20, 3, '#3f8f3a'); gloss(-5, -5, 3, 5, 0.55);
  ctx.restore();
}
const DIFF_UI = [['relaxed', 'Relaxed', '#7fd6c2', 0], ['easy', 'Easy', '#7fcf6a', 1], ['normal', 'Normal', '#ffb03a', 2], ['hard', 'Hard', '#ff5a4a', 3]];
// The four settings sit in the header row (STYLE-GUIDE 4.1): tap areas 140 and 96 wide (49 CSS px or more on a
// 568x320 phone), SP.m apart, as one group centred at 500. It slides right only as far as it takes to stay SP.m
// clear of the coin pill beside the Back button, and never closer than SP.m to the Sticker book button.
const DIFF_TW = { relaxed: 140, easy: 96, normal: 96, hard: 96 }, DIFF_GW = 140 + 3 * 96 + 3 * SP.m; // 96: "Normal" fits inside the pill's stitching
const diffLeft = () => { const B = hudB(), book = (W - safe.r - HUD_M - 2 * B - 12 - OX) / SC, lo = hdrCoinX() + HDR.coinW + SP.m, hi = book - SP.m - DIFF_GW;
  return Math.round(Math.max(lo, Math.min(500 - DIFF_GW / 2, hi))); };
const diffShift = () => diffLeft() - (500 - DIFF_GW / 2);
const diffBtnX = id => { let x = diffLeft(); for (const [d] of DIFF_UI) { if (d === id) return x + DIFF_TW[d] / 2; x += DIFF_TW[d] + SP.m; } return x; };
function drawDiffButtons(y) {
  DIFF_UI.forEach(([id, label, col, n]) => {
    const on = save.mode === id, k = bS(id).v, w = DIFF_TW[id] - 8;
    ctx.save(); ctx.translate(diffBtnX(id), y); ctx.scale(k, k);
    // an unpicked setting is a plain white pill (no stitched line, which the chilis and label would cross at 48 tall)
    if (on) button(0, 0, w, HDR.h, col); else offPill(-w / 2, -HDR.h / 2, w, HDR.h, HDR.h / 2);
    if (id === 'relaxed') { leafPath(-46, -4, 13, 0.7); fs(on ? '#ffffff' : col, 3); fittedLabel(label, 12, -4, 92, TY.min, on ? '#ffffff' : '#b08070', 700, on ? shade(col, -0.5) : null); }
    else { for (let c = 0; c < n; c++) drawChili((c - (n - 1) / 2) * 15, -13, 0.5, on ? '#ff4a3a' : '#f0a090');
      fittedLabel(label, 0, 6, w - 6, TY.min, on ? '#ffffff' : '#b08070', 700, on ? shade(col, -0.5) : null); }
    if (on && n) diffTag(id, 0, 38); // under the label, clear of it
    ctx.restore();
  });
}
// Coin bonus for each setting, as shown to the chef: "+50%".
const diffPct = id => Math.round((DIFFS[id]?.bonus || 0) * 100);
// A small gold tag on the chosen difficulty: how much extra the harder settings pay.
function diffTag(id, x, y) {
  const t = '+' + diffPct(id) + '%'; ctx.font = `700 ${TY.min}px ${FONT}`; const w = ctx.measureText(t).width + 36;
  rr(x - w / 2, y - 14, w, 28, 14); fs('#fff6c8', 2.5, '#b98a1a'); coinIcon(x - w / 2 + 14, y, 9); txt(t, x + 9, y + 1, TY.min, '#7a5208', 'center', 700);
}
// Level card: the setting's chilies and its bonus, opposite the Expert badge.
function diffBadge(x, y, id) {
  const n = DIFF_UI.find(d => d[0] === id)?.[3] || 0, t = '+' + diffPct(id) + '% coins';
  ctx.font = `700 ${TY.min}px ${FONT}`; const w = ctx.measureText(t).width + 28 + n * 15;
  rr(x - w / 2, y - 18, w, 36, 18); fs('#fff1e8', 3, '#c0503a');
  for (let c = 0; c < n; c++) drawChili(x - w / 2 + 18 + c * 15, y - 1, 0.5, '#ff4a3a');
  txt(t, x - w / 2 + 14 + n * 15, y + 1, TY.min, '#a8341f', 'left', 700);
}
// Results card: "Hard bonus +80", in the setting's colour.
const diffBonusText = r => (DIFF_UI.find(d => d[0] === r.mode)?.[1] || 'Bonus') + ' bonus +' + r.bonus;
function diffBonusPillW(r) { ctx.font = `700 22px ${FONT}`; return ctx.measureText(diffBonusText(r)).width + 34; }
function diffBonusPill(r, x, y) {
  const w = diffBonusPillW(r), col = DIFF_UI.find(d => d[0] === r.mode)?.[2] || '#ffb03a';
  shadowOn(6, 3, 0.2); rr(x, y - 19, w, 38, 19); fs(glow(x + w / 2, y - 8, w / 2, col), 3, shade(col, -0.45)); shadowOff();
  txt(diffBonusText(r), x + w / 2, y + 1, 22, '#ffffff', 'center', 700, true, shade(col, -0.5));
}
function diffDown(p, y) {
  for (const [id] of DIFF_UI) if (inBox(p.s, diffBtnX(id), y, DIFF_TW[id], 88)) {
    pressBtn(id); if (save.mode !== id) { save.mode = id; persist(); sfx.star(); } return true; }
  return false;
}
