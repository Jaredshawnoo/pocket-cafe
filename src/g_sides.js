/* ---------- sides & desserts: little counter stations that unlock in later levels ----------
   Every shop gets two: a cooked side (level 9) and a quick dessert (level 12).
   Tap an empty station to make a batch, tap it again to hand one to a customer who ordered it. */
const SIDES = {
  donut:  { name: 'Donuts',          shop: 'bakery', kind: 'cook', cook: 3.6, n: 3, price: 6, col: '#ff9fc0', edge: '#9a3a5a' },
  cocoa:  { name: 'Hot cocoa',       shop: 'bakery', kind: 'prep', cook: 1.5, n: 2, price: 6, col: '#7a4a2a', edge: '#3a1a0a' },
  gbread: { name: 'Garlic bread',    shop: 'pizza',  kind: 'cook', cook: 3.6, n: 3, price: 6, col: '#e8a040', edge: '#7a4a10' },
  cone:   { name: 'Ice cream cones', shop: 'pizza',  kind: 'prep', cook: 1.5, n: 2, price: 6, col: '#ff9fc0', edge: '#9a3a5a' },
  churro: { name: 'Churros',         shop: 'taco',   kind: 'cook', cook: 3.6, n: 3, price: 6, col: '#d98a3a', edge: '#6a3a10' },
  nachos: { name: 'Nachos',          shop: 'taco',   kind: 'prep', cook: 1.5, n: 2, price: 6, col: '#ffb020', edge: '#8a5a00' },
  bstick: { name: 'Breadsticks',     shop: 'pasta',  kind: 'cook', cook: 3.6, n: 3, price: 6, col: '#e8b878', edge: '#7a5020' },
  gelato: { name: 'Gelato',          shop: 'pasta',  kind: 'prep', cook: 1.5, n: 2, price: 6, col: '#8fd89a', edge: '#2a7a3a' },
  fries:  { name: 'Fries',           shop: 'burger', kind: 'cook', cook: 3.6, n: 3, price: 6, col: '#ffd23d', edge: '#8a1a10' },
  sundae: { name: 'Sundaes',         shop: 'burger', kind: 'prep', cook: 1.5, n: 2, price: 6, col: '#ffffff', edge: '#7a4a2a' }
};
const SIDE_OF = { bakery: ['donut', 'cocoa'], pizza: ['gbread', 'cone'], taco: ['churro', 'nachos'], pasta: ['bstick', 'gelato'], burger: ['fries', 'sundae'] };
Object.keys(SIDES).forEach(id => { PRICE[id] = SIDES[id].price; NEW_INFO[id] = SIDES[id].name; });

function initSides() { P.cs = SIDE_OF[P.shop || 'bakery'].map(id => ({ id, st: 'empty', t: 0, n: 0 })); return P.cs; }
const sideCookT = id => SIDES[id].cook * [1, 0.85, 0.7, 0.6][save.up.ovenSpeed || 0];
function updateSides(dt) {
  if (!P || !P.cs) return; const L = CL();
  P.cs.forEach((c, k) => {
    if (c.st !== 'cook') return; c.t += dt;
    if (c.t >= sideCookT(c.id)) { c.st = 'ready'; c.n = SIDES[c.id].n; c.t = 0; sfx.ding(); const p = L.sides[k]; burst(p.x, p.y - 40, 8, { shape: 'star', color: '#fff3a8', speed: 150, g: 100, size: 9, life: 0.55 }); }
  });
}
const sideNeed = id => FREE() ? waiting().length : waiting().reduce((a, c) => a + c.items.filter(it => !it.done && !it.pending && it.t === id).length, 0);
function tapSide(k) {
  const c = P.cs && P.cs[k]; if (!c) return;
  if (!has(c.id)) { wiggle('side' + k, false); sfx.tap(); return; }
  const L = CL(), p = L.sides[k];
  if (c.st === 'empty') { c.st = 'cook'; c.t = 0; stS('side' + k).kick(-5); sfx.plop(); buzz(8); return; }
  if (c.st === 'cook') { wiggle('side' + k); return; }
  const r = findCustomer({ t: c.id });
  if (!r) { wiggle('side' + k); return; }
  c.n--; if (c.n <= 0) { c.st = 'empty'; c.n = 0; }
  stS('side' + k).kick(-4); serveTo(r, p.x, p.y - 40, (x, y) => drawSide(c.id, x, y, 0.62), { t: c.id });
}
// hints: hand over what's ready first, then start a batch someone is waiting for
function sideSuggest(L, want) {
  if (!P.cs) return null;
  for (let k = 0; k < P.cs.length; k++) {
    const c = P.cs[k]; if (!has(c.id) || !sideNeed(c.id)) continue;
    if (want === 'ready' && c.st === 'ready') return { x: L.sides[k].x, y: L.sides[k].y - 10, r: 60 };
    if (want === 'empty' && c.st === 'empty') return { x: L.sides[k].x, y: L.sides[k].y - 10, r: 60 };
  }
  return null;
}

/* ---------- art ---------- */
function drawSide(id, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (id === 'donut') {
    circ(0, 2, 24, glow(-6, -4, 24, '#e8b070'), 3, '#8a5a2a');
    ctx.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, r = 20 + Math.sin(i * 2.7) * 2.2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r - 1); } ctx.closePath(); fs(glow(-6, -8, 22, '#ff8fb3'), 2.5, '#b8406a');
    circ(0, 0, 8, '#c88a50', 2.5, '#8a5a2a');
    [[-12, -8, 0.4], [10, -10, 1.3], [13, 6, 2.2], [-10, 9, 0.9], [0, -15, 2.8], [-15, 1, 1.9]].forEach(([a, b, r], i) => { ctx.save(); ctx.translate(a, b); ctx.rotate(r); rr(-4, -1.5, 8, 3, 1.5); fs(SPR_COLS[i % 6], 0); ctx.restore(); });
    gloss(-9, -10, 6, 3, 0.6);
  } else if (id === 'cocoa') {
    ctx.beginPath(); ctx.arc(17, 2, 9, -1.2, 1.2); ctx.lineWidth = 5; ctx.strokeStyle = '#2f5f9f'; ctx.stroke();
    rr(-18, -14, 36, 34, 8); fs(glow(-6, 0, 26, '#6fa0e8'), 3, '#2f5f9f');
    ell(0, -14, 18, 5, '#7a4a2a', 2.5, '#2f5f9f');
    [[-7, -16], [3, -17], [9, -14]].forEach(([a, b]) => { rr(a - 4, b - 3, 8, 6, 2); fs('#ffffff', 1.5, '#c8b8b0'); });
    heartPath(0, 4, 7); fs('#ffffff', 0); gloss(-10, -4, 3, 7, 0.45);
  } else if (id === 'gbread') {
    ctx.rotate(-0.12); rr(-28, -14, 56, 28, 12); fs(glow(0, -6, 30, '#f2c46a'), 3, '#9a6a2a');
    rr(-22, -9, 44, 17, 8); fs('#fff0b8', 0);
    [[-14, -4], [-4, 2], [6, -5], [14, 1], [-8, 5], [10, 6]].forEach(([a, b]) => circ(a, b, 2.2, '#4f9a3a', 0));
    gloss(-12, -9, 8, 3, 0.5);
  } else if (id === 'cone') {
    ctx.beginPath(); ctx.moveTo(-15, -4); ctx.lineTo(15, -4); ctx.lineTo(0, 30); ctx.closePath(); fs(glow(0, 6, 22, '#f0c070'), 2.5, '#9a6a2a');
    ctx.save(); ctx.clip(); for (let i = -3; i <= 3; i++) { line(i * 8 - 12, -4, i * 8 + 12, 30, 1.5, '#c8904a'); line(i * 8 + 12, -4, i * 8 - 12, 30, 1.5, '#c8904a'); } ctx.restore();
    circ(0, -14, 16, glow(-5, -19, 16, '#ff9fc0'), 3, '#b8406a'); ell(-6, -2, 5, 6, '#ff9fc0', 0); circ(1, -31, 5, '#e8243a', 2, '#8a0a1a');
    gloss(-6, -20, 5, 3, 0.6);
  } else if (id === 'churro') {
    [[-0.5, -4], [0.45, 4]].forEach(([a, dy]) => { ctx.save(); ctx.translate(0, dy); ctx.rotate(a); rr(-30, -6, 60, 12, 6); fs(glow(0, -3, 30, '#e8a050'), 2.5, '#7a4210');
      for (let i = -24; i <= 24; i += 8) line(i, -5, i + 3, 5, 1.5, '#b8702a'); for (let i = -22; i <= 22; i += 11) circ(i, -2, 1.4, '#ffffff', 0); ctx.restore(); });
  } else if (id === 'nachos') {
    [[-14, -10, -0.4], [0, -16, 0.1], [13, -9, 0.5], [-6, -6, 0.9], [7, -6, -0.8]].forEach(([a, b, r]) => { ctx.save(); ctx.translate(a, b); ctx.rotate(r); ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(9, 6); ctx.lineTo(0, -10); ctx.closePath(); fs('#f4c95a', 2, '#b8861a'); ctx.restore(); });
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.quadraticCurveTo(-4, 2, 4, -6); ctx.quadraticCurveTo(10, 0, 16, -4); ctx.lineWidth = 5; ctx.strokeStyle = '#ffb020'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, -2); ctx.lineTo(24, -2); ctx.lineTo(18, 18); ctx.lineTo(-18, 18); ctx.closePath(); fs('#ffffff', 2.5, '#8a1a10');
    for (let i = -16; i <= 16; i += 8) line(i, -1, i * 0.8, 17, 3, '#e8432f');
  } else if (id === 'bstick') {
    [[-0.35, -3], [0.3, 3], [-0.05, 0]].forEach(([a, dy], j) => { ctx.save(); ctx.translate(0, dy); ctx.rotate(a); rr(-30, -5, 60, 10, 5); fs(glow(0, -2, 30, j === 2 ? '#f0c88a' : '#e8b878'), 2.5, '#7a5020');
      for (let i = -24; i <= 24; i += 7) circ(i, -1 + (i % 2), 1.2, '#fff6e0', 0); ctx.restore(); });
  } else if (id === 'fries') {
    [[-14, -0.25], [-6, -0.1], [2, 0.05], [10, 0.2], [-10, 0.12], [6, -0.18], [16, 0.3]].forEach(([a, r]) => { ctx.save(); ctx.translate(a, -8); ctx.rotate(r); rr(-3, -18, 6, 30, 2); fs(glow(0, -8, 12, '#ffd84a'), 1.5, '#b8861a'); ctx.restore(); });
    ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(20, -4); ctx.lineTo(16, 22); ctx.lineTo(-16, 22); ctx.closePath(); fs(glow(0, 6, 22, '#ff5a4a'), 2.5, '#8a1a10'); ell(0, 8, 6, 5, '#ffd23d', 1.5, '#b8861a');
  } else if (id === 'sundae') {
    ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(18, -2); ctx.lineTo(6, 14); ctx.lineTo(6, 20); ctx.lineTo(12, 24); ctx.lineTo(-12, 24); ctx.lineTo(-6, 20); ctx.lineTo(-6, 14); ctx.closePath(); fs('rgba(220,240,255,.9)', 2.5, '#5a8aa8');
    circ(-7, -8, 10, glow(-10, -12, 10, '#fff8ec'), 2, '#c8b8a0'); circ(7, -10, 10, glow(4, -14, 10, '#ffc8d8'), 2, '#c87a9a');
    ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(-8, -20, 0, -14); ctx.quadraticCurveTo(8, -22, 16, -8); ctx.lineWidth = 4; ctx.strokeStyle = '#7a4a2a'; ctx.lineCap = 'round'; ctx.stroke(); circ(0, -24, 5, '#e8243a', 2, '#8a0a1a');
  } else if (id === 'gelato') {
    circ(-8, -12, 12, glow(-12, -16, 12, '#8fd89a'), 2.5, '#2a7a3a'); circ(8, -13, 12, glow(4, -17, 12, '#ff9fc0'), 2.5, '#b8406a');
    ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(20, -4); ctx.lineTo(14, 20); ctx.lineTo(-14, 20); ctx.closePath(); fs('#ffffff', 2.5, '#3f6ab8'); line(-17, 6, 17, 6, 4, '#6fa0e8');
    line(12, -24, 18, -34, 4, '#ff5a7a'); gloss(-11, -16, 4, 2.5, 0.6);
  }
  ctx.restore();
}
function sideStationSprite(id) {
  const sd = SIDES[id];
  return sprite('sidest|' + id, 120, 110, (cx, cy) => {
    shadowOn(8, 5, 0.22);
    if (sd.kind === 'cook') { // a little countertop fryer / toaster oven
      rr(cx - 46, cy - 20, 92, 56, 14); fs(glow(cx - 10, cy - 10, 70, id === 'donut' ? '#ffd0e0' : id === 'churro' ? '#ffd9a8' : '#fff0d0'), 3.5, sd.edge); shadowOff();
      rr(cx - 34, cy - 10, 54, 32, 8); fs('#4a2e28', 2.5, sd.edge); rr(cx - 30, cy - 6, 46, 10, 4); fs('rgba(255,170,80,.35)', 0);
      circ(cx + 32, cy - 2, 6, '#ffffff', 2.5, sd.edge); line(cx + 32, cy - 2, cx + 32, cy - 7, 2, sd.edge); circ(cx + 32, cy + 14, 4, '#ff5a3a', 2, sd.edge);
      rr(cx - 40, cy + 34, 10, 6, 2); fs(sd.edge, 0); rr(cx + 30, cy + 34, 10, 6, 2); fs(sd.edge, 0);
      gloss(cx - 26, cy - 14, 14, 3, 0.55);
    } else { // a tub / basket for quick desserts
      ctx.beginPath(); ctx.moveTo(cx - 44, cy - 14); ctx.lineTo(cx + 44, cy - 14); ctx.lineTo(cx + 36, cy + 38); ctx.lineTo(cx - 36, cy + 38); ctx.closePath();
      fs(glow(cx - 10, cy, 60, id === 'cocoa' ? '#a8c8f8' : id === 'nachos' ? '#ff8a6a' : id === 'sundae' ? '#bfe6ff' : '#ffffff'), 3.5, sd.edge); shadowOff();
      ell(cx, cy - 14, 44, 10, id === 'cocoa' ? '#7a4a2a' : id === 'nachos' ? '#f4c95a' : (id === 'cone' || id === 'sundae') ? '#ffd6e4' : '#c8f0d0', 3, sd.edge);
      for (let i = -2; i <= 2; i++) line(cx + i * 16, cy - 2, cx + i * 13, cy + 34, 2, 'rgba(0,0,0,.08)');
      gloss(cx - 22, cy + 2, 6, 14, 0.4);
    }
  });
}
function drawSides(L, dim) {
  if (!P.cs || !P.cs.length || !L.sides) return;
  // in the bakery they hang on the wall: give them a real shelf to sit on (brackets and all) instead of floating
  if (!P.g) { const a = L.sides[0], b = L.sides[L.sides.length - 1], x0 = Math.min(a.x, b.x) - 62 * L.KS, x1 = Math.max(a.x, b.x) + 62 * L.KS, y = a.y + 40 * L.KS;
    [x0 + 26, x1 - 26].forEach(bx => { ctx.beginPath(); ctx.moveTo(bx - 7, y + 10); ctx.lineTo(bx + 7, y + 10); ctx.lineTo(bx, y + 30); ctx.closePath(); fs('#b07a50', 3, '#7a4a2a'); });
    shadowOn(6, 4, 0.2); rr(x0, y, x1 - x0, 13, 6); fs(vgrad(y, y + 13, '#e2ad80', '#c08a5c'), 3, '#8a5a3a'); shadowOff(); }
  P.cs.forEach((c, k) => {
    const p = L.sides[k], ok = has(c.id), sk = (P.g ? 0.86 : 0.95) * L.KS * stS('side' + k).v;
    dim(ok, () => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sk, sk);
      blit(sideStationSprite(c.id), 0, 0, 120, 110);
      if (c.st === 'empty') { ctx.globalAlpha = ok ? 0.55 : 0.4; drawSide(c.id, 0, -46, 0.75); ctx.globalAlpha = 1; }
      else if (c.st === 'cook') {
        const f = clamp(c.t / sideCookT(c.id), 0, 1);
        if (SIDES[c.id].kind === 'cook') { rr(-30, -6, 46, 10, 4); fs(`rgba(255,${150 + Math.sin(T * 8) * 30 | 0},60,.8)`, 0); }
        if (!S().reduceMotion) for (let i = 0; i < 3; i++) { const s = (T * 0.8 + i / 3) % 1; ctx.globalAlpha = 0.5 * (1 - s); circ(-16 + i * 16, -30 - s * 30, 7 + s * 6, '#ffffff', 0); } ctx.globalAlpha = 1;
        circ(34, -30, 15, '#ffffff', 3, '#c97a5a'); ctx.beginPath(); ctx.moveTo(34, -30); ctx.arc(34, -30, 11, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.closePath(); fs('#4fcf7a', 0);
      } else {
        for (let i = 0; i < c.n; i++) drawSide(c.id, (i - (c.n - 1) / 2) * 32, -48 - (i % 2) * 8, 0.7);
        starIcon(40, -56, 10 + Math.sin(T * 8) * 1.5, true);
      }
      ctx.restore();
    });
    if (!ok) lockIcon(p.x, p.y - 4, 0.8);
  });
}
