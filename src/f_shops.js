/* =====================================================================
   9. MORE SHOPS - Pizza Place, Taco Town and Pasta Palace.
      They share one "assembly kitchen" engine:
        base  -> a fresh item on a tray (pizza dough, a tortilla) or, for pasta, a pot of pasta
        choice-> one of 3 (pizza sauce, taco filling cooked on the grill, pasta sauce)
        tops  -> up to 5 toppings, any mix
        cooker-> brick oven (whole pizza), grill (taco filling), stove pot (pasta)
        drink -> lemonade, limeade or grape soda on the juicer
      Customers, hints, dragging, coins, stars and stickers all work the same
      as in the bakery.
   ===================================================================== */
const ORANGE_FRUIT = { key: 'o', c: '#ff9a2a', oc: '#a8500a', drink: ['#ffc24d', '#ff8a2a'], name: 'Orange juice' };
let fruitFor = null; // the upgrade shop sets this to draw another shop's drink
const FRUIT = () => (fruitFor || (typeof P !== 'undefined' && P && P.g ? P.g.fruit : ORANGE_FRUIT));

/* ---------- small food pieces ---------- */
function topBit(id, x, y, s, cooked) {
  switch (id) {
    case 'cheese': ctx.beginPath(); ctx.ellipse(x, y, s * 1.3, s * 0.8, 0.4, 0, TAU); fs(cooked ? '#ffd86b' : '#fff3c4', s * 0.18, cooked ? '#e0a020' : '#e8d8a0'); break;
    case 'pepperoni': circ(x, y, s, glow(x, y, s, '#d8402f'), s * 0.18, '#8a1a10'); circ(x - s * 0.3, y - s * 0.2, s * 0.18, '#f08070', 0); break;
    case 'mushroom': ctx.beginPath(); ctx.arc(x, y, s, Math.PI, 0); ctx.closePath(); fs('#e8d2b0', s * 0.18, '#8a6a4a'); rr(x - s * 0.3, y, s * 0.6, s * 0.7, s * 0.2); fs('#f6ead6', s * 0.15, '#8a6a4a'); break;
    case 'olive': circ(x, y, s * 0.8, '#2a2a30', 0); circ(x, y, s * 0.32, '#c8a060', 0); break;
    case 'pepper': ctx.beginPath(); ctx.arc(x, y, s, 0.2, Math.PI - 0.2); ctx.lineWidth = s * 0.55; ctx.strokeStyle = '#3fa84a'; ctx.lineCap = 'round'; ctx.stroke(); break;
    case 'lettuce': ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx.lineTo(x - s * 1.4 + i * s * 0.47, y + (i % 2 ? -s * 0.6 : 0)); ctx.lineTo(x + s * 1.4, y + s * 0.5); ctx.lineTo(x - s * 1.4, y + s * 0.5); ctx.closePath(); fs('#7ccf5a', s * 0.15, '#3f8a2a'); break;
    case 'tcheese': for (let i = -1; i <= 1; i++) { rr(x + i * s * 0.7 - s * 0.15, y - s * 0.6 + Math.abs(i) * s * 0.2, s * 0.3, s * 1.1, s * 0.15); fs('#ffd24d', s * 0.1, '#c89a10'); } break;
    case 'salsa': circ(x, y, s * 0.55, '#e8432f', 0); circ(x + s * 0.8, y - s * 0.3, s * 0.45, '#e8432f', 0); circ(x - s * 0.7, y - s * 0.2, s * 0.4, '#ffffff', 0); circ(x + s * 0.2, y + s * 0.5, s * 0.35, '#7ccf5a', 0); break;
    case 'guac': ctx.beginPath(); ctx.ellipse(x, y, s * 1.2, s * 0.75, 0, 0, TAU); fs(glow(x, y, s, '#a6d860'), s * 0.15, '#5a8a2a'); break;
    case 'meatball': circ(x, y, s, glow(x, y, s, '#8a4a2a'), s * 0.15, '#4a2214'); circ(x - s * 0.3, y - s * 0.3, s * 0.2, 'rgba(255,255,255,.4)', 0); break;
    case 'parmesan': for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(x + (i - 1.5) * s * 0.55, y + (i % 2) * s * 0.4); ctx.rotate(i); rr(-s * 0.3, -s * 0.12, s * 0.6, s * 0.24, s * 0.08); fs('#fffbe8', s * 0.06, '#d8c890'); ctx.restore(); } break;
    case 'basil': leafPath(x, y, s * 1.1, 0.6); fs('#3fae4a', s * 0.12, '#1f6a2a'); line(x - s * 0.5, y + s * 0.5, x + s * 0.4, y - s * 0.4, s * 0.1, '#1f6a2a'); break;
    case 'corn': for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x + (i - 1) * s * 0.62, y + (i % 2) * s * 0.3, s * 0.36, s * 0.42, 0, 0, TAU); fs(glow(x, y, s, '#ffd84a'), s * 0.1, '#c89a10'); } break;
    case 'peas': for (let i = 0; i < 3; i++) circ(x + (i - 1) * s * 0.6, y + (i === 1 ? -s * 0.3 : s * 0.15), s * 0.38, glow(x, y - s * 0.2, s, '#7fd05a'), s * 0.1, '#3a7a1a'); break;
    case 'bcheese': rr(x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.2); fs('#ffd23d', s * 0.12, '#c89a10'); break;
    case 'btomato': circ(x, y, s * 0.9, glow(x, y, s, '#ff5a4a'), s * 0.12, '#9a1a10'); circ(x, y, s * 0.5, '#ff8a7a', 0); break;
    case 'pickle': circ(x, y, s * 0.75, glow(x, y, s, '#9ac85a'), s * 0.12, '#4a7a1a'); circ(x - s * 0.2, y, s * 0.12, '#e8f4c8', 0); circ(x + s * 0.25, y + s * 0.1, s * 0.12, '#e8f4c8', 0); break;
    case 'onion': circ(x, y, s * 0.85, null, s * 0.24, '#d8a0d8'); circ(x, y, s * 0.85, null, s * 0.08, '#9a5a9a'); circ(x, y, s * 0.42, null, s * 0.16, '#b070b0'); break;
    case 'pmushroom': ctx.beginPath(); ctx.arc(x, y, s, Math.PI, 0); ctx.closePath(); fs('#d8c0a0', s * 0.15, '#7a5a3a'); rr(x - s * 0.28, y, s * 0.56, s * 0.6, s * 0.2); fs('#efe2cc', s * 0.12, '#7a5a3a'); break;
  }
}
const SPOTS = [[-0.5, -0.1], [0.45, -0.2], [0, 0.25], [-0.15, -0.45], [0.35, 0.35], [-0.42, 0.38], [0.6, 0.1]];

/* ---------- the three dishes: drawn sitting on a spot (x, base) at scale k ---------- */
// sauces differ by texture as well as colour (colourblind-friendly): pesto has leaf flecks, white/cream sauce has pepper dots, tomato is smooth and glossy
function sauceTex(id, rx, ry, cy) {
  const pts = [[-0.55, -0.2], [-0.2, 0.35], [0.15, -0.45], [0.5, 0.15], [-0.35, -0.55], [0.3, 0.5], [0.62, -0.3], [-0.65, 0.3], [0, 0.05]];
  if (id === 'pesto') pts.forEach(([a, b], i) => { ctx.save(); ctx.translate(a * rx, cy + b * ry); ctx.rotate(i * 1.3); ell(0, 0, Math.max(2, rx * 0.07), Math.max(1.2, rx * 0.035), '#2f6a22', 0); ctx.restore(); });
  else if (id === 'white' || id === 'cream') pts.forEach(([a, b]) => circ(a * rx, cy + b * ry, Math.max(1, rx * 0.03), '#5a4a3a', 0));
  else if (id === 'tomato') { ell(-rx * 0.3, cy - ry * 0.3, rx * 0.18, ry * 0.12, 'rgba(255,255,255,.35)', 0); ell(rx * 0.35, cy + ry * 0.2, rx * 0.1, ry * 0.08, 'rgba(255,255,255,.25)', 0); }
}
function drawPizza(o, x, base, k = 1) {
  ctx.save(); ctx.translate(x, base - 14 * k); ctx.scale(k, k);
  const burnt = o.burnt, cooked = o.cooked;
  ell(0, 4, 50, 28, 'rgba(0,0,0,.12)', 0);
  ctx.beginPath(); ctx.ellipse(0, 0, 48, 27, 0, 0, TAU); ctx.fillStyle = glow(0, -4, 48, burnt ? '#4a2c24' : cooked ? '#e6a24e' : '#f6dfb2'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = burnt ? '#1a0a08' : cooked ? '#9a5a1a' : '#c8a070'; ctx.stroke();
  if (cooked && !burnt) [[-30, -8], [26, 10], [10, -18], [-14, 16]].forEach(p => ell(p[0], p[1], 4, 2.5, 'rgba(140,70,20,.35)', 0));
  if (o.choice && !burnt) { const sc = { tomato: '#e8432f', pesto: '#5ea84a', white: '#fff3dc' }[o.choice]; ctx.beginPath(); ctx.ellipse(0, -1, 39, 21, 0, 0, TAU); fs(glow(0, -4, 39, sc), 2, shade(sc, -0.3)); sauceTex(o.choice, 34, 17, -1); }
  if (!burnt) (o.tops || []).forEach((t, ti) => { const n = t === 'cheese' ? 7 : 5; for (let i = 0; i < n; i++) { const sp = SPOTS[(i + ti * 2) % SPOTS.length]; topBit(t, sp[0] * 34 + (t === 'cheese' ? 0 : ti * 3), sp[1] * 18 - (t === 'cheese' ? 0 : 2), t === 'cheese' ? 6 : 5, cooked); } });
  gloss(-18, -12, 10, 4, 0.35);
  ctx.restore();
}
function drawTaco(o, x, base, k = 1) {
  ctx.save(); ctx.translate(x, base - 26 * k); ctx.scale(k, k);
  ell(0, 26, 48, 8, 'rgba(0,0,0,.12)', 0);
  const shell = '#f4cf6a', so = '#b8861a';
  // back of the shell
  ctx.beginPath(); ctx.moveTo(-46, -6); ctx.quadraticCurveTo(0, -30, 46, -6); ctx.lineTo(40, 4); ctx.quadraticCurveTo(0, -18, -40, 4); ctx.closePath(); fs(shade(shell, -0.08), 2.5, so);
  // filling and toppings poke out of the top
  if (o.choice) { const fc = { beef: '#7a4428', chicken: '#e2a868', beans: '#7a2f2a' }[o.choice]; for (let i = 0; i < 7; i++) fillBit(o.choice, -30 + i * 10, -10 + (i % 2) * 4, 8, fc, i); }
  (o.tops || []).forEach((t, ti) => { for (let i = 0; i < 3; i++) topBit(t, -22 + i * 22 + ti * 3, -16 - ti * 3, 6, true); });
  // front of the shell (a U shape)
  ctx.beginPath(); ctx.moveTo(-48, -6); ctx.quadraticCurveTo(-50, 26, 0, 26); ctx.quadraticCurveTo(50, 26, 48, -6); ctx.quadraticCurveTo(0, 8, -48, -6); fs(glow(0, 10, 50, shell), 3, so);
  [[-26, 8], [-6, 14], [16, 12], [30, 4]].forEach(p => ell(p[0], p[1], 2.5, 1.6, 'rgba(160,100,20,.45)', 0));
  gloss(-26, 4, 8, 3, 0.4);
  ctx.restore();
}
const PATTY = { patty: ['#d87a6a', '#6a3a22'], chickp: ['#f4d0b0', '#e0a050'], veggie: ['#a8c070', '#7a9a3a'] };
function drawBurger(o, x, base, k = 1) {
  ctx.save(); ctx.translate(x, base - 4 * k); ctx.scale(k, k);
  ell(0, 2, 46, 7, 'rgba(0,0,0,.12)', 0);
  rr(-40, -14, 80, 16, 8); fs(glow(-10, -10, 44, '#eaa858'), 2.5, '#8a5a20');
  let y = -14;
  if (o.choice) { const pc = PATTY[o.choice][1]; rr(-43, y - 12, 86, 14, 7); fs(glow(-10, y - 8, 46, pc), 2.5, shade(pc, -0.45)); if (o.choice === 'chickp') for (let i = -34; i <= 34; i += 9) circ(i, y - 6, 2, '#fff0c0', 0); else if (o.choice === 'veggie') for (let i = -32; i <= 32; i += 11) { ell(i, y - 6 + (i % 2), 3, 1.6, '#e8f0a0', 0); circ(i + 5, y - 3, 1.4, '#3a5a1a', 0); } else line(-30, y - 5, 30, y - 5, 2, 'rgba(0,0,0,.18)'); y -= 12; }
  (o.tops || []).forEach(t => {
    if (t === 'bcheese') { ctx.beginPath(); ctx.moveTo(-42, y - 4); ctx.lineTo(42, y - 4); ctx.lineTo(42, y + 1); [30, 12, -8, -26].forEach(d => { ctx.lineTo(d + 5, y + 1); ctx.lineTo(d, y + 9); ctx.lineTo(d - 5, y + 1); }); ctx.lineTo(-42, y + 1); ctx.closePath(); fs('#ffd23d', 2, '#c89a10'); y -= 5; }
    else if (t === 'lettuce') { // a ruffly leaf that hangs over the sides, with pale veins
      ctx.beginPath(); ctx.moveTo(-50, y - 4); for (let i = 0; i <= 10; i++) { const x0 = -50 + i * 10; ctx.quadraticCurveTo(x0 + 5, y + 9, x0 + 10, y + 1); } ctx.lineTo(50, y - 6); for (let i = 0; i <= 8; i++) ctx.lineTo(50 - i * 12.5, y - (i % 2 ? 11 : 6)); ctx.closePath(); fs(glow(0, y - 4, 46, '#86dc5e'), 2, '#2f7a22');
      ctx.strokeStyle = 'rgba(235,255,210,.85)'; ctx.lineWidth = 1.4; for (const d of [-34, -14, 8, 30]) { ctx.beginPath(); ctx.moveTo(d - 5, y - 6); ctx.lineTo(d + 3, y + 3); ctx.stroke(); } y -= 8; }
    else if (t === 'btomato') { [-24, 0, 24].forEach(d => { ell(d, y - 3, 15, 5, glow(d, y - 4, 15, '#ff4a3a'), 2, '#9a1a10'); ell(d, y - 3.5, 10, 3, '#ff8a6a', 0); [-5, 0, 5].forEach(s => circ(d + s, y - 3.5, 1.1, '#ffe28a', 0)); }); y -= 7; }
    else if (t === 'pickle') { [-30, -10, 10, 30].forEach((d, i) => { ctx.save(); ctx.translate(d, y - 2); ctx.rotate((i - 1.5) * 0.08); ctx.beginPath(); for (let k = 0; k <= 16; k++) { const a = k / 16 * TAU, r = k % 2 ? 1 : 0.86; ctx.lineTo(Math.cos(a) * 11 * r, Math.sin(a) * 4.4 * r); } ctx.closePath(); fs('#4f8a26', 1.6, '#2a5a10'); ell(0, 0, 8, 2.8, '#c8e07a', 0); [-4, 0, 4].forEach(s => circ(s, 0, 0.9, '#f4f8d8', 0)); ctx.restore(); }); y -= 6; }
    else if (t === 'onion') { [-24, 0, 24].forEach(d => { ell(d, y - 2, 13, 4, null, 3.5, '#b85ab8'); ell(d, y - 2, 13, 4, null, 1, '#7a2a7a'); ell(d, y - 2, 8, 2.4, null, 1.6, '#e8c0e8'); }); y -= 6; }
  });
  ctx.beginPath(); ctx.moveTo(-41, y); ctx.quadraticCurveTo(-42, y - 34, 0, y - 36); ctx.quadraticCurveTo(42, y - 34, 41, y); ctx.closePath(); fs(glow(-12, y - 24, 46, '#f2b462'), 2.5, '#8a5a20');
  [[-22, -14], [-6, -24], [10, -18], [24, -10], [-12, -8], [4, -9], [28, -22]].forEach(([a, b]) => { ctx.save(); ctx.translate(a, y + b); ctx.rotate(a * 0.05); ell(0, 0, 3, 1.6, '#fff6dc', 0); ctx.restore(); });
  gloss(-16, y - 24, 10, 4, 0.45);
  ctx.restore();
}
function drawPasta(o, x, base, k = 1) {
  ctx.save(); ctx.translate(x, base - 16 * k); ctx.scale(k, k);
  // the bowl
  ctx.beginPath(); ctx.moveTo(-50, -6); ctx.quadraticCurveTo(-46, 22, 0, 24); ctx.quadraticCurveTo(46, 22, 50, -6); ctx.closePath(); fs(vgrad(-6, 24, '#ffffff', '#dfe8f0'), 3, '#6f8fa8');
  ell(0, -6, 50, 11, '#f4f8fb', 3, '#6f8fa8');
  // a nest of spaghetti
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -8, 44, 14, 0, Math.PI, 0); ctx.lineTo(44, -2); ctx.ellipse(0, -4, 44, 9, 0, 0, Math.PI); ctx.clip();
  ctx.lineWidth = 3; ctx.strokeStyle = '#f2cf6a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(-20 + (i % 5) * 10, -12 + ((i / 5) | 0) * 6, 16, 6, i * 0.7, 0, TAU); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -10, 40, 12, 0, Math.PI, 0); ctx.lineWidth = 2; ctx.strokeStyle = '#d8a840'; ctx.stroke();
  if (o.choice) { const sc = { tomato: '#e0402c', cream: '#fff4dc', pesto: '#5ea84a' }[o.choice]; ctx.beginPath(); ctx.ellipse(0, -14, 26, 9, 0, 0, TAU); fs(glow(0, -16, 26, sc), 2, shade(sc, -0.3)); sauceTex(o.choice, 22, 7, -14); }
  (o.tops || []).forEach((t, ti) => { for (let i = 0; i < 3; i++) topBit(t, -16 + i * 16 + ti * 2, -16 - (i % 2) * 5 - ti * 2, t === 'meatball' ? 7 : 6, true); });
  gloss(-30, 6, 6, 3, 0.5);
  ctx.restore();
}

/* ---------- shop definitions ---------- */
const SHOPS = {
  pizza: {
    id: 'pizza', name: 'Pizza Place', main: 'Pizza', mode: 'whole', cooker: 'oven', price: 10,
    choices: [{ id: 'tomato', name: 'Tomato sauce', c: '#e8432f' }, { id: 'pesto', name: 'Pesto sauce', c: '#5ea84a' }, { id: 'white', name: 'White sauce', c: '#fff3dc' }],
    tops: [{ id: 'cheese', name: 'Cheese' }, { id: 'pepperoni', name: 'Pepperoni' }, { id: 'mushroom', name: 'Mushrooms' }, { id: 'olive', name: 'Olives' }, { id: 'pepper', name: 'Green peppers' }],
    fruit: { key: 'l', c: '#ffe14d', oc: '#a8800a', drink: ['#fff59a', '#ffd84d'], name: 'Lemonade' },
    pal: { wall: ['#fff1e0', '#ffe2c4'], wains: ['#e8a07a', '#c97a58'], counter: ['#fff8f0', '#ead8c4'], trim: '#c9805a', awn: ['#e8432f', '#ffffff'], awnEdge: '#8a1a10', bar: '#3fae4a', body: ['#ffe8c8', '#f4c89a'], edge: '#8a4a2a', door: ['#3fae4a', '#2f8a3a'], doorEdge: '#1f5a2a' },
    draw: drawPizza, baseName: 'Pizza dough'
  },
  taco: {
    id: 'taco', name: 'Taco Town', main: 'Taco', mode: 'fill', cooker: 'grill', price: 9,
    choices: [{ id: 'beef', name: 'Beef', c: '#7a4428' }, { id: 'chicken', name: 'Chicken', c: '#e2a868' }, { id: 'beans', name: 'Beans', c: '#7a2f2a' }],
    tops: [{ id: 'lettuce', name: 'Lettuce' }, { id: 'tcheese', name: 'Cheese' }, { id: 'salsa', name: 'Salsa' }, { id: 'guac', name: 'Guacamole' }, { id: 'corn', name: 'Sweet corn' }],
    fruit: { key: 'g', c: '#8fd44f', oc: '#3f8a1a', drink: ['#d8f7a0', '#8fd44f'], name: 'Limeade' },
    pal: { wall: ['#fff4cc', '#ffe08a'], wains: ['#3fb8a8', '#2a9a8a'], counter: ['#fffaf0', '#f0dcc0'], trim: '#e8763a', awn: ['#ff8a3a', '#ffe066'], awnEdge: '#8a3a0a', bar: '#e8432f', body: ['#ffd98a', '#f4b84a'], edge: '#8a5a1a', door: ['#3fb8a8', '#2a9a8a'], doorEdge: '#1a5a52' },
    draw: drawTaco, baseName: 'Tortillas'
  },
  pasta: {
    id: 'pasta', name: 'Pasta Palace', main: 'Pasta', mode: 'base', cooker: 'pot', price: 10,
    choices: [{ id: 'tomato', name: 'Tomato sauce', c: '#e0402c' }, { id: 'cream', name: 'Creamy sauce', c: '#fff4dc' }, { id: 'pesto', name: 'Pesto sauce', c: '#5ea84a' }],
    tops: [{ id: 'parmesan', name: 'Parmesan' }, { id: 'meatball', name: 'Meatballs' }, { id: 'basil', name: 'Basil' }, { id: 'pmushroom', name: 'Mushrooms' }, { id: 'peas', name: 'Peas' }],
    fruit: { key: 'p', c: '#a85ad8', oc: '#5a2a8a', drink: ['#e2b8f4', '#a85ad8'], name: 'Grape soda', grape: true },
    pal: { wall: ['#f0f6ff', '#dce8fa'], wains: ['#5a8ad8', '#3f6ab8'], counter: ['#ffffff', '#e2e8f0'], trim: '#3f6ab8', awn: ['#3fae4a', '#ffffff'], awnEdge: '#1f6a2a', bar: '#e8432f', body: ['#f6efe4', '#e8d8c0'], edge: '#7a5a3a', door: ['#e8432f', '#b8301f'], doorEdge: '#6a1a10' },
    draw: drawPasta, baseName: 'Spaghetti'
  },
  burger: {
    id: 'burger', name: 'Burger Bar', main: 'Burger', mode: 'fill', cooker: 'grill', price: 11,
    choices: [{ id: 'patty', name: 'Beef patty', c: '#6a3a22' }, { id: 'chickp', name: 'Crispy chicken', c: '#e0a050' }, { id: 'veggie', name: 'Veggie patty', c: '#7a9a3a' }],
    tops: [{ id: 'bcheese', name: 'Cheese' }, { id: 'lettuce', name: 'Lettuce' }, { id: 'btomato', name: 'Tomato' }, { id: 'pickle', name: 'Pickles' }, { id: 'onion', name: 'Onion' }],
    fruit: { key: 's', c: '#ff5a6a', oc: '#9a1a2a', drink: ['#ffd0dc', '#ff8aa0'], name: 'Strawberry shake' },
    pal: { wall: ['#eaf8ff', '#cdeefa'], wains: ['#e8432f', '#b8301f'], counter: ['#ffffff', '#e4eef4'], trim: '#e8432f', awn: ['#3fb8e8', '#ffffff'], awnEdge: '#1a6a9a', bar: '#ffd23d', body: ['#fff2f2', '#f8d4d4'], edge: '#8a2a2a', door: ['#3fb8e8', '#2a90c0'], doorEdge: '#1a5a7a' },
    draw: drawBurger, baseName: 'Burger buns'
  }
};
const SHOP_LIST = ['bakery', 'pizza', 'taco', 'pasta', 'burger'];
// makeovers for the new shops (the bakery has its own CAFE list): each step brings one more customer a day
const MK_NAMES = { pizza: ['Corner Pizzeria', 'Trattoria', 'Pizzeria Bella', 'Grand Pizzeria'], taco: ['Taco Stand', 'Taco Cantina', 'Fiesta Taqueria', 'Grand Taco Town'],
  pasta: ['Noodle Nook', 'Pasta House', 'Pasta Palazzo', 'Grand Pasta Palace'], burger: ['Burger Shack', 'Burger Diner', 'Neon Diner', 'Grand Burger Bar'] };
const mkId = id => (id === 'bakery' ? 'cafe' : 'mk_' + id);
const tierOf = id => (id === 'bakery' ? cafeTier() : clamp(save.up['mk_' + id] || 0, 0, 3));
const tierName = (id, t) => (id === 'bakery' ? CAFE[t].name : MK_NAMES[id][t]);
const SHOP_COST = { pizza: 250, taco: 500, pasta: 800, burger: 1200 };
const SHOP_NAME = id => (id === 'bakery' ? 'Pocket Café' : SHOPS[id].name);
const levelsOf = id => (id === 'bakery' ? save.levels : (save.lv[id] = save.lv[id] || {}));
const shopStars = id => Object.values(levelsOf(id)).reduce((a, b) => a + (b || 0), 0);
// new things unlock one per level: [first choice + first topping], drink, topping 2, choice 2, topping 3, choice 3, topping 4, topping 5, side (level 9), dessert (level 12)
function unlockList(g) {
  // After the first pair, toppings and choices take turns (topping first), six entries in all.
  const c = g.choices.slice(1), t = g.tops.slice(1), rest = [];
  while (c.length || t.length) { if (t.length) rest.push([t.shift().id]); if (c.length) rest.push([c.shift().id]); }
  while (rest.length < 6) rest.push([]);
  return [[g.choices[0].id, g.tops[0].id], ['drink'], ...rest.slice(0, 6), [SIDE_OF[g.id][0]], g.district ? [SIDE_OF[g.id][1]] : [], [], [SIDE_OF[g.id][1]]];
}
function levelSpecG(shop, i) {
  const g = SHOPS[shop], ul = unlockList(g), have = [].concat(...ul.slice(0, Math.min(ul.length, i + 1)));
  const fresh = i < ul.length ? ul[i][ul[i].length - 1] : null;
  return { i, shop, have, newItem: fresh ? shop + ':' + fresh : null,
    n: NCUST[i] + tierOf(shop) + (relaxed() ? 0 : D().more), maxItems: clamp(itemsOf(i) + (relaxed() ? 0 : D().items), 1, 4),
    patience: patienceOf(i) * D().pat, gap: gapOf(i) * (1 - 0.05 * tierOf(shop)) * (relaxed() ? 1 : D().gap) };
}
function newInfo(ni) {
  if (!ni.includes(':')) return NEW_INFO[ni];
  const [shop, id] = ni.split(':'), g = SHOPS[shop];
  if (id === 'drink') return g.fruit.name;
  if (typeof SIDES !== 'undefined' && SIDES[id]) return SIDES[id].name;
  const it = g.choices.find(c => c.id === id) || g.tops.find(t => t.id === id); return it ? it.name : id;
}
function genCustomersG(sp) {
  const g = SHOPS[sp.shop], r = orderRng(9100 + sp.i * 613 + sp.shop.length * 77 + (g.index || 0) * 353), pk = a => a[(r() * a.length) | 0];
  const ch = g.choices.filter(c => sp.have.includes(c.id)).map(c => c.id), tp = g.tops.filter(t => sp.have.includes(t.id)).map(t => t.id), list = [];
  for (let k = 0; k < sp.n; k++) {
    const kd = pk(KINDS), nItems = Math.max(1, 1 + ((r() * sp.maxItems) | 0) - (r() < 0.3 && sp.maxItems > 1 ? 1 : 0)), items = [];
    for (let j = 0; j < nItems; j++) {
      let t = sp.have.includes('drink') && r() < 0.25 ? 'juice' : 'main';
      const sides = SIDE_OF[sp.shop].filter(id => sp.have.includes(id)), nwS = sp.newItem && sp.newItem.split(':')[1];
      if (t === 'main' && sides.length && r() < 0.24) t = pk(sides);
      if (sp.newItem === sp.shop + ':drink' && k % 2 === 1 && j === 0) t = 'juice';
      if (SIDES[nwS] && k % 2 === 1 && j === 0) t = nwS;
      if (t !== 'main') { items.push({ t }); continue; }
      let choice = pk(ch); const nw = sp.newItem && sp.newItem.split(':')[1];
      if (ch.includes(nw) && k % 2 === 1) choice = nw;
      const tops = [];
      tp.forEach(id => { const want = ((sp.shop === 'pizza' && id === 'cheese') ? 0.75 : 0.35) + (relaxed() ? 0 : D().tops); if (r() < want || (id === nw && k % 2 === 1)) tops.push(id); });
      while (tops.length > (relaxed() ? 3 : D().maxTops)) tops.splice((r() * tops.length) | 0, 1);
      items.push({ t: 'main', choice, tops: tops.sort() });
    }
    list.push({ kind: kd.kind, col: kd.cols[(r() * 2) | 0], acc: pk(ACCS), items: fitOrder(items, g) });
  }
  if (sp.i >= 2) list[1 + ((r() * (list.length - 1)) | 0)].vip = true;
  specialGuests(list, sp);
  return list;
}
function startLevelG(shop, i) {
  const sp = levelSpecG(shop, i), q = genCustomersG(sp), u = save.up;
  const potential = q.reduce((a, c) => a + c.items.reduce((b, it) => b + (it.t === 'main' ? SHOPS[shop].price + 2 * it.tops.length : itemPrice(it)), 0), 0) * 1.45 * starK(); // star goals count orders at the star value (P.score)
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  P = { shop, g: SHOPS[shop], lvl: i, sp, queue: q, spawned: 0, t: 0, nextSpawn: 0.6, arrN: 0, slots: [null, null, null],
    oven: Array(2 + upLv('ovenSlot', shop)).fill(null), trays: Array(trayCount(i)).fill(null), sel: -1,
    juicer: { orange: false, press: 0, fill: 0, squeeze: 0 }, shelf: null, bowl: { add: {}, whisk: 0, kind: null, serv: 0, spin: 0 },
    coins: 0, served: 0, lost: 0, combo: 0, lastPay: -99, flyers: [], drag: null, ended: false, paused: false, intro: true, result: null,
    goals: [r5(potential * 0.4), r5(potential * 0.6), r5(potential * 0.78)], idle: 0, stS: {}, bakeTime: [4.0, 3.2, 2.5, 1.9][upLv('ovenSpeed', shop)] * (shop === 'taco' ? 0.8 : 1), introT: 0 };
  hint = null; parts.length = 0; popups.length = 0; bgCache.clear();
}
function startAny(shop, i) {
  if (P && P.kit && !KIT_BOOT) P = null; // a finished clash kitchen's upgrades never leak into the next level
  if (shop === 'bakery') { P = null; bgCache.clear(); startLevel(i); P.shop = 'bakery'; } else startLevelG(shop, i);
  if (KIT_BOOT) P.kit = KIT_BOOT;
  if (BEAT) P.beat = BEAT;
  P.own = !chalBoot && !KIT_BOOT && !teamBoot; // the chef's own shift: play-style upgrades work here
  if (playUp('prepTray') && P.trays.length < TRAY_MAX) P.trays.push(null);
}

/* ---------- layout: base, 3 choices, up to 5 toppings, fruit, juicer, trays; cooker on the left ---------- */
// Eight bins after the base: five along the top row, three below. Choices take the first ones and
// toppings the rest, so a menu of 3 choices + 5 toppings or 5 + 3 keeps the same counter.
function binSlots(lx, r1, r2) {
  const n = P.g?.choices?.length || 3, nb = P.g?.noBase && n === 3; // (no base board: the three choices take columns 0-2, on the bakery grid)
  const slots = [...(nb ? [[0, 0], [1, 0], [2, 0]] : [[1, 0], [2, 0], [3, 0]]), [4, 0], [5, 0], [4, 1], [5, 1], [6, 1]].map(([c, row]) => ({ x: lx(COL(c)), y: row ? r2 - 6 : r1, row }));
  return { choice: slots.slice(0, n), tops: slots.slice(n) };
}
function CLG() {
  const KX = KXf(), DY = DYf(), r1 = ROW1 + DY, r2 = ROW2 + DY, lx = x => (S().leftHand ? SW - (500 + (x - 500) * KX) : 500 + (x - 500) * KX);
  return { KX, KS: kitchenScale(KX), g: true, hold: holdSpot(lx), spots: [300, 500, 700].map(x => ({ x: lx(x), y: 254 })), oven: { x: lx(112), y: 480 + DY }, trays: trayCols(P.trays.length).map(c => ({ x: lx(COL(c)), y: trayY(r2, KX) })), TK: trayScale(P.trays.length),
    base: { x: lx(COL(0)), y: r1 }, ...binSlots(lx, r1, r2),
    oranges: { x: lx(COL(6)), y: r1 + 14 }, juicer: { x: lx(COL(6)), y: r1 + 14 }, shelf: { x: lx(814), y: 286 }, trash: { x: lx(920), y: 284 }, sides: [{ x: lx(72), y: 288 }, { x: lx(178), y: 288 }] };
}
function cookerSlot(L, i, n) {
  if (P.g.district) return districtSlot(L, i, n);
  const oven = P.g.cooker === 'oven', grill = P.g.cooker === 'grill';
  const width = oven ? (n === 3 ? 42 : 56) : grill ? (n === 3 ? 52 : 68) : (n === 3 ? 60 : 78);
  const k = oven ? (n === 3 ? 0.36 : 0.46) : grill ? (n === 3 ? 0.47 : 0.55) : (n === 3 ? 0.85 : 1);
  return { x: L.oven.x + (i - (n - 1) / 2) * width,
    y: L.oven.y + (oven ? 59 - 22 * k : grill ? -41 : -58), width, k };
}

/* ---------- the shop's own rules ---------- */
const gDone = p => p && p.k === 'g' && !!p.choice && (P.g.mode !== 'whole' || p.cooked);
function gNeeds() { const out = []; waiting().forEach(c => c.items.forEach(it => { if (!it.done && !it.pending && it.t === 'main') out.push(it); })); return out; }
const fits = (p, n) => (!p.choice || p.choice === n.choice) && p.tops.every(t => n.tops.includes(t));
function tapBaseG() {
  const g = P.g, L = CLG();
  if (g.noBase) return; // (Donut Dock: the dough board starts the dish)
  if (g.mode === 'base') { // pasta: into a pot
    const e = P.oven.findIndex(o => !o); if (e < 0) { wiggle('gbase'); stS('oven').kick(-3); return; }
    loadCooker(e, { what: 'base' }, { x: L.base.x, y: L.base.y - 22 }, L.KS);
    stS('gbase').kick(-5); return;
  }
  const i = trayTarget(p => !p); if (i < 0) { wiggle('gbase'); P.trays.forEach((_, k) => stS('tray' + k).kick(-3)); return; }
  P.trays[i] = { k: 'g', choice: null, tops: [], cooked: g.mode !== 'whole' }; P.sel = i;
  stS('gbase').kick(-5); stS('tray' + i).kick(4); sfx.paper(); buzz(6);
}
function tapChoiceG(ci) {
  const g = P.g, ch = g.choices[ci], L = CLG();
  if (!has(ch.id)) { wiggle('gch' + ci, false); sfx.tap(); return; }
  if (g.mode === 'fill') { // taco: the filling cooks on the grill first
    const e = P.oven.findIndex(o => !o); if (e < 0) { wiggle('gch' + ci); stS('oven').kick(-3); return; }
    loadCooker(e, { what: 'fill', id: ch.id }, { x: L.choice[ci].x, y: L.choice[ci].y + 4 }, 0.68 * L.KS);
    stS('gch' + ci).kick(-5); return;
  }
  let i = trayTarget(p => p && p.k === 'g' && !p.arriving && !p.choice && !(g.mode === 'whole' && p.cooked));
  if (i < 0 && g.noBase) { i = trayTarget(p => !p); if (i >= 0) P.trays[i] = { k: 'g', choice: null, tops: [], cooked: false }; } // straight onto a free plate
  if (i < 0) { wiggle('gch' + ci); if (g.noBase) P.trays.forEach((_, k) => stS('tray' + k).kick(-3)); return; }
  const p = P.trays[i], pl = L.trays[i]; p.choice = ch.id; P.sel = i;
  stS('gch' + ci).kick(-5); stS('tray' + i).kick(3); sfx.squish(); buzz(8);
  P.flyers.push({ ...(g.district ? { kind:'item', draw:(x,y)=>districtPiece(ch.art,x,y,.6) } : {kind:'pourline'}), x0: L.choice[ci].x, y0: L.choice[ci].y + 20, x1: pl.x, y1: pl.y - 16, col: ch.c, t: 0, dur: 0.22 });
  burst(pl.x, pl.y - 16, 8, { color: ch.c, speed: 160, g: 400, size: 8, life: 0.4 });
}
function tapTopG(ti) {
  const g = P.g, tp = g.tops[ti], L = CLG();
  if (!has(tp.id)) { wiggle('gtop' + ti, false); sfx.tap(); return; }
  const ok = p => p && p.k === 'g' && !p.arriving && p.choice && !p.tops.includes(tp.id) && !(g.mode === 'whole' && p.cooked);
  let i = -1;
  // In Free Kitchen the selected dish owns the topping, even on a repeat tap.
  if (FREE() && P.trays[P.sel] && !ok(P.trays[P.sel])) { wiggle('gtop' + ti); return; }
  if (P.sel >= 0 && ok(P.trays[P.sel])) i = P.sel;
  if (i < 0) i = P.trays.findIndex(p => ok(p) && gNeeds().some(n => n.choice === p.choice && n.tops.includes(tp.id) && fits(p, n)));
  if (i < 0) i = P.trays.findIndex(ok);
  if (i < 0) { wiggle('gtop' + ti); return; }
  const p = P.trays[i], pl = L.trays[i]; rememberEdit(i); p.tops.push(tp.id); p.tops.sort(); P.sel = i;
  stS('gtop' + ti).kick(-5); stS('tray' + i).kick(3); sfx.sprinkle(); buzz(8);
  if (g.id === 'taco') {
    const [u, v, w, h, angle] = TACO_PIECES[tp.id][0], k = plateScale(L);
    P.flyers.push({ kind: 'item', taco: p, topping: tp.id, x0: L.tops[ti].x, y0: L.tops[ti].y - 10,
      x1: pl.x + (u - 50) * k, y1: pl.y + TRAY_BASE + (v + 2 - tacoHeight(p.choice)) * k, t: 0, dur: 0.22,
      draw: (x, y, e) => {
        if (P.trays[i] === p && P.drag?.i !== i) tacoPiece(tp.id, x, y, lerp(18, w * k, e), lerp(18 * h / w, h * k, e), angle * e);
      }
    });
    return;
  }
  P.flyers.push({ kind: 'item', topped:p, topping:tp.id, draw: (x, y) => g.district ? districtPiece(tp.art,x,y,.5) : topBit(tp.id, x, y, 7, false), x0: L.tops[ti].x, y0: L.tops[ti].y - 10, x1: pl.x, y1: pl.y - 14, t: 0, dur: 0.25 });
}
function tapTrayG(i) {
  const g = P.g, p = P.trays[i], L = CLG(), pl = L.trays[i];
  if (!p) { if (P.oven.some(o => o && o.st === 'done')) { P.sel = i; tapOven(); return; } P.sel = P.sel === i ? -1 : i; stS('tray' + i).kick(3); sfx.tap(i + 2); return; }
  if (p.arriving) return;
  if (FREE() && P.sel !== i) {
    P.sel = i; stS('tray' + i).kick(3); sfx.tap(i + 2); return;
  }
  if (g.mode === 'whole' && p.choice && !p.cooked) { bakeTray(i); return; }
  if (gDone(p)) { const it = trayItem(p), r = findCustomer(it); if (r) { const dr = trayDraw(p); P.trays[i] = null; if (P.sel === i) P.sel = -1; serveTo(r, pl.x, pl.y - 28, dr, it); return; } }
  P.sel = P.sel === i ? -1 : i; stS('tray' + i).kick(3); sfx.tap(i + 2);
}
function trayNextG(p) {
  if (!p || p.arriving || p.k !== 'g') return null;
  const g = P.g;
  if (!p.choice) return g.mode === 'fill' ? 'oven' : 'blob:' + g.choices[0].c;
  if (g.mode === 'whole' && !p.cooked) return 'oven';
  return gDone(p) && findCustomer(trayItem(p)) ? 'serve' : null;
}

/* ---------- hints for the new shops ---------- */
// A plate nobody can use any more (another plate already filled that order). Safe to throw away.
function staleTrayG() {
  if (!P || !P.g) return -1; const needs = gNeeds();
  return P.trays.findIndex(p => p && p.k === 'g' && !p.arriving && (p.choice || p.tops.length) &&
    (gDone(p) && findCustomer(trayItem(p)) ? false : (P.g.mode === 'whole' && p.cooked) ? true : !needs.some(n => fits(p, n))));
}
// Free Kitchen hints: finish what's on the plates, then start something new
function freeSuggestG() {
  const g = P.g, L = CLG(), ring = (o, r) => ({ x: o.x, y: o.y, r }), T3 = P.trays.map(p => (p && !p.arriving ? p : null));
  if (!waiting().length) return null;
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (gDone(p) && p.tops.length >= 1) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 70); }
  if (P.oven.some(o => o && o.st === 'done') && (freeTray() >= 0 || T3.some(p => p && p.k === 'g' && !p.choice))) return ring(L.oven, 112);
  { const sr = sideSuggest(L, 'ready'); if (sr) return sr; }
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (!p || p.k !== 'g') continue;
    if (!p.choice) { if (g.mode !== 'fill' || P.oven.some(o => !o)) return ring(L.choice[i % L.choice.length], 52); continue; }
    if (p.tops.length < 2 && !(g.mode === 'whole' && p.cooked)) {
      if (P.sel !== i) return ring(L.trays[i], 55);
      const next = g.tops.findIndex(t => !p.tops.includes(t.id));
      return ring(L.tops[next], 52);
    }
    if (g.mode === 'whole' && !p.cooked && P.oven.some(o => !o)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 64); }
  if (freeTray() >= 0 && (g.mode !== 'base' || P.oven.some(o => !o))) return ring(g.noBase ? L.choice[0] : L.base, 52);
  return null;
}
function suggestG() {
  if (FREE()) return freeSuggestG();
  const g = P.g, L = CLG(), W8 = waiting(); if (!W8.length) return null;
  const ring = (o, r) => ({ x: o.x, y: o.y, r }), T3 = P.trays.map(p => (p && !p.arriving ? p : null));
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (gDone(p) && findCustomer(trayItem(p))) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 70); }
  { const sr = sideSuggest(L, 'ready'); if (sr) return sr; }
  if (P.shelf && findCustomer({ t: 'juice' })) return ring(L.shelf, 56);
  if (P.juicer.fill >= 1 && findCustomer({ t: 'juice' })) return ring({ x: L.juicer.x, y: L.juicer.y - 20 }, 80);
  if (P.oven.some(o => o && o.st === 'burnt')) return ring(L.trash, 54);
  const doneO = P.oven.find(o => o && o.st === 'done');
  if (doneO) { const can = doneO.what === 'fill' ? (T3.some(p => p && p.k === 'g' && !p.choice) || freeTray() >= 0) : (freeTray() >= 0 || (doneO.what === 'g' && T3.some(p => p && p.choice && !p.cooked))); if (can) return ring(L.oven, 112); }
  const needs = gNeeds(), used = new Set();
  // Reserve each order once while its pizza is baking or travelling back to the plate.
  if (g.mode === 'whole') {
    const reserve = item => {
      const j = needs.findIndex((n,k) => !used.has(k) && matchItem(n,{...item,t:'main'}));
      if (j >= 0) used.add(j);
    };
    for (const o of P.oven) if (o?.item && o.st !== 'burnt') reserve(o.item);
    for (const p of P.trays) if (p?.arriving) reserve(p);
  }
  // finish what's already on the trays
  for (let i = 0; i < T3.length; i++) {
    const p = T3[i]; if (!p || p.k !== 'g' || (g.mode === 'whole' && p.cooked)) continue;
    const ni = needs.findIndex((n, k) => !used.has(k) && fits(p, n)); if (ni < 0) continue; used.add(ni); const n = needs[ni];
    if (!p.choice) { if (g.mode === 'fill') { if (!P.oven.some(o => o && o.what === 'fill' && o.id === n.choice)) { const ci = g.choices.findIndex(c => c.id === n.choice); if (P.oven.some(o => !o)) return ring(L.choice[ci], 52); } continue; } return ring(L.choice[g.choices.findIndex(c => c.id === n.choice)], 52); }
    const miss = n.tops.find(t => !p.tops.includes(t)); if (miss && !(g.mode === 'whole' && p.cooked)) return ring(L.tops[g.tops.findIndex(t => t.id === miss)], 52);
    if (g.mode === 'whole' && !p.cooked && P.oven.some(o => !o)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 64);
  }
  const juiceNeeds = W8.reduce((a, c) => a + c.items.filter(it => !it.done && !it.pending && it.t === 'juice').length, 0), juiceReady = (P.juicer.fill >= 1 ? 1 : 0) + (P.shelf ? 1 : 0);
  if (has('drink') && juiceNeeds > juiceReady) { if (P.juicer.orange) return ring({ x: L.juicer.x, y: L.juicer.y - 30 }, 74); if (P.juicer.fill < 1) return ring(L.oranges, 56); }
  { const se = sideSuggest(L, 'empty'); if (se) return se; }
  if (staleTrayG() >= 0) return ring(L.trash, 54);
  // start something new
  const making = P.trays.filter(Boolean).length + P.oven.filter(o => o && o.st !== 'burnt').length;
  if (needs.length > making) {
    if (g.mode === 'base') { if (P.oven.some(o => !o)) return ring(L.base, 52); }
    else if (freeTray() >= 0 && g.noBase) { const n = needs.find((_, k) => !used.has(k)) || needs[0], ci = Math.max(0, g.choices.findIndex(c => c.id === n.choice)); return ring(L.choice[ci], 52); }
    else if (freeTray() >= 0) return ring(L.base, 52);
  }
  return null;
}

/* ---------- drawing the new kitchens ---------- */
function drawGIcon(kind, x, y, k) {
  const g = P.g; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (kind === 'base') {
    if (g.id === 'pizza') { rr(-40, 10, 80, 16, 6); fs('#d9a070', 3, '#8a5a3a'); ell(0, 2, 32, 16, glow(0, -2, 32, '#f6dfb2'), 3, '#c8a070'); gloss(-10, -4, 9, 4, 0.5); }
    else if (g.id === 'taco') { ctx.beginPath(); ctx.moveTo(-40, -4); ctx.lineTo(40, -4); ctx.lineTo(32, 24); ctx.lineTo(-32, 24); ctx.closePath(); fs('#e8432f', 3, '#8a1a10'); for (let i = 0; i < 4; i++) ell(0, -4 - i * 5, 36, 8, i % 2 ? '#f4cf6a' : '#f8dc8a', 2, '#b8861a'); line(-32, 10, 32, 10, 3, '#ffd24d'); }
    else if (g.id === 'burger') { rr(-40, 2, 80, 24, 8); fs('#e8432f', 3, '#8a1a10'); for (let i = 0; i < 3; i++) { const bx = -24 + i * 24; ctx.beginPath(); ctx.moveTo(bx - 16, 2); ctx.quadraticCurveTo(bx - 16, -22, bx, -22); ctx.quadraticCurveTo(bx + 16, -22, bx + 16, 2); ctx.closePath(); fs(glow(bx - 4, -14, 18, '#f2b462'), 2.5, '#8a5a20'); ell(bx - 4, -12, 2, 1, '#fff6dc', 0); ell(bx + 5, -16, 2, 1, '#fff6dc', 0); } line(-36, 14, 36, 14, 3, '#ffd24d'); }
    else { rr(-30, -26, 60, 52, 8); fs('#3f6ab8', 3, '#1f3a7a'); rr(-20, -16, 40, 22, 4); fs('#fff6d8', 2, '#1f3a7a'); for (let i = 0; i < 6; i++) line(-16 + i * 6, -14, -16 + i * 6, 4, 2, '#e8b040'); rr(-24, 12, 48, 8, 3); fs('#e8432f', 0); }
  }
  ctx.restore();
}
// taco fillings differ by shape too: beef crumbles, chicken strips, beans
function fillBit(id, x, y, s, fc, i) {
  if (id === 'chicken') { ctx.save(); ctx.translate(x, y); ctx.rotate((i % 3 - 1) * 0.5); rr(-s * 1.1, -s * 0.45, s * 2.2, s * 0.9, s * 0.4); fs(glow(0, -2, s, fc), 1.5, shade(fc, -0.4)); ctx.restore(); }
  else if (id === 'beans') { ctx.save(); ctx.translate(x, y); ctx.rotate(i * 0.9); ell(0, 0, s * 0.95, s * 0.6, glow(0, -2, s, fc), 1.5, shade(fc, -0.45)); ell(-s * 0.25, -s * 0.2, s * 0.25, s * 0.12, 'rgba(255,255,255,.4)', 0); ctx.restore(); }
  else { ctx.beginPath(); for (let a = 0; a < 7; a++) { const r = s * (a % 2 ? 0.7 : 1); ctx.lineTo(x + Math.cos(a * 0.9 + i) * r, y + Math.sin(a * 0.9 + i) * r); } ctx.closePath(); fs(glow(x, y - 2, s, fc), 1.5, shade(fc, -0.4)); }
}
function drawFillPile(id, x, y, k, cooked) {
  if (PATTY[id]) { const pc = PATTY[id][cooked ? 1 : 0]; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); [[-16, 2], [16, 2], [0, -8]].forEach(([a, b]) => { ell(a, b, 18, 7, glow(a, b - 2, 18, pc), 2, shade(pc, -0.45)); if (cooked) line(a - 10, b, a + 10, b, 1.5, 'rgba(0,0,0,.25)'); }); ctx.restore(); return; }
  const fc = cooked ? { beef: '#7a4428', chicken: '#e2a868', beans: '#7a2f2a' }[id] : { beef: '#c8605a', chicken: '#f4cfb0', beans: '#8a3a30' }[id];
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (let i = 0; i < 8; i++) fillBit(id, -20 + (i % 4) * 13, -4 - ((i / 4) | 0) * 9, 9, fc, i); ctx.restore();
}
function choiceBinSprite(g, ci) {
  const ch = g.choices[ci];
  return sprite('gch|' + g.id + '|' + ci, 110, 120, (cx, cy) => {
    shadowOn(8, 5, 0.22);
    if (g.mode === 'fill') { rr(cx - 42, cy - 6, 84, 44, 10); fs(vgrad(cy - 6, cy + 38, '#e2e8ee', '#b8c4d0'), 3.5, '#5a6a7a'); shadowOff(); ctx.save(); ctx.translate(cx, cy + 12); drawFillPile(ch.id, 0, 0, 1, false); ctx.restore(); }
    else { ctx.beginPath(); ctx.moveTo(cx - 34, cy - 20); ctx.lineTo(cx + 34, cy - 20); ctx.lineTo(cx + 28, cy + 40); ctx.quadraticCurveTo(cx, cy + 46, cx - 28, cy + 40); ctx.closePath(); fs(vgrad(cy - 20, cy + 44, '#ffffff', '#e8eef4'), 3.5, '#6f8fa8'); shadowOff();
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 32, cy - 6); ctx.lineTo(cx + 32, cy - 6); ctx.lineTo(cx + 28, cy + 40); ctx.quadraticCurveTo(cx, cy + 46, cx - 28, cy + 40); ctx.closePath(); ctx.fillStyle = glow(cx, cy + 14, 36, ch.c); ctx.fill(); ctx.restore();
      ell(cx, cy - 20, 34, 8, ch.c, 3, '#6f8fa8'); ctx.save(); ctx.translate(cx, 0); sauceTex(ch.id, 28, 6, cy - 20); ctx.restore(); line(cx + 8, cy - 18, cx + 30, cy - 52, 6, '#b8c4d0'); circ(cx + 6, cy - 14, 8, '#d6dee6', 2.5, '#6a7a8a'); gloss(cx - 20, cy + 8, 5, 12, 0.5); }
  });
}
function topBinSprite(g, ti) {
  const tp = g.tops[ti];
  return sprite('gtop|' + g.id + '|' + ti, 110, 110, (cx, cy) => {
    shadowOn(8, 5, 0.22); ctx.beginPath(); ctx.moveTo(cx - 44, cy - 4); ctx.quadraticCurveTo(cx - 40, cy + 34, cx, cy + 34); ctx.quadraticCurveTo(cx + 40, cy + 34, cx + 44, cy - 4); ctx.closePath(); fs(vgrad(cy - 4, cy + 34, '#ffffff', '#e2eef8'), 3.5, '#6f8fa8'); shadowOff();
    [[-22, -6], [0, -12], [22, -6], [-11, 2], [11, 2], [0, -2]].forEach(p => topBit(tp.id, cx + p[0], cy + p[1], 9, true));
    ell(cx, cy - 4, 44, 8, null, 3.5, '#6f8fa8');
  });
}
function cookerSprite(g) {
  return sprite('cooker|' + g.id, 220, 250, (cx, cy) => {
    if (g.cooker === 'oven') { // a brick pizza oven
      shadowOn(14, 8, 0.28); rr(cx - 95, cy - 10, 190, 120, 18); fs(vgrad(cy - 10, cy + 110, '#c9c2cf', '#9a90a4'), 4, '#5a5064'); shadowOff();
      ctx.beginPath(); ctx.moveTo(cx - 95, cy + 2); ctx.quadraticCurveTo(cx - 95, cy - 110, cx, cy - 112); ctx.quadraticCurveTo(cx + 95, cy - 110, cx + 95, cy + 2); ctx.closePath(); fs(vgrad(cy - 112, cy, '#e0784a', '#b8502a'), 4, '#6a2a10');
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const bx = cx - 80 + c * 30 + (r % 2) * 15, by = cy - 90 + r * 20; if (Math.abs(bx - cx) < 90 - r * 0 && by > cy - 100 + Math.abs(bx - cx) * 0.5) { rr(bx - 13, by - 8, 26, 16, 3); fs(null, 2, 'rgba(106,42,16,.35)'); } }
      rr(cx + 30, cy - 115, 26, 33, 5); fs(vgrad(cy - 115, cy - 82, '#a99e99', '#746461'), 3, INK);
      rr(cx + 25, cy - 119, 36, 11, 5); fs('#d7b79d', 3, INK);
      gloss(cx - 46, cy - 79, 12, 5, 0.5);
      ctx.beginPath(); ctx.moveTo(cx - 72, cy + 70); ctx.lineTo(cx - 72, cy + 10); ctx.quadraticCurveTo(cx, cy - 56, cx + 72, cy + 10); ctx.lineTo(cx + 72, cy + 70); ctx.closePath(); fs(vgrad(cy - 40, cy + 70, '#3a2420', '#1a0a08'), 4, '#6a2a10');
      ctx.save(); ctx.clip(); const fg = ctx.createRadialGradient(cx, cy + 60, 5, cx, cy + 50, 80); fg.addColorStop(0, 'rgba(255,170,60,.55)'); fg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = fg; ctx.fillRect(cx - 80, cy - 40, 160, 120); ctx.restore();
      rr(cx - 80, cy + 64, 160, 12, 5); fs('#d8d0dc', 3, '#5a5064');
    } else if (g.cooker === 'grill') { // a flat-top grill on a steel cabinet
      shadowOn(14, 8, 0.28); rr(cx - 95, cy - 40, 190, 150, 16); fs(vgrad(cy - 40, cy + 110, '#d6dee6', '#9aa8b4'), 4, '#4a5a6a'); shadowOff();
      rr(cx - 100, cy - 60, 200, 26, 8); fs(vgrad(cy - 60, cy - 34, '#5a5a64', '#2a2a30'), 4, '#1a1a20');
      for (let i = 0; i < 6; i++) line(cx - 86 + i * 34, cy - 54, cx - 72 + i * 34, cy - 40, 2, 'rgba(255,255,255,.15)');
      for (let i = 0; i < 3; i++) { circ(cx - 50 + i * 50, cy - 6, 11, glow(cx - 50 + i * 50, cy - 6, 11, '#ffd56b'), 3, '#8a6416'); }
      rr(cx - 70, cy + 22, 140, 70, 10); fs('rgba(255,255,255,.35)', 3, '#4a5a6a'); rr(cx - 20, cy + 50, 40, 8, 4); fs('#8a9aaa', 0);
    } else { // a stove with pots
      shadowOn(14, 8, 0.28); rr(cx - 95, cy - 40, 190, 150, 16); fs(vgrad(cy - 40, cy + 110, '#fff8f0', '#e2d6c8'), 4, '#7a5a4a'); shadowOff();
      rr(cx - 100, cy - 52, 200, 18, 6); fs('#3a3a42', 3, '#1a1a20');
      for (let i = 0; i < 3; i++) { circ(cx - 50 + i * 50, cy - 6, 11, glow(cx - 50 + i * 50, cy - 6, 11, '#ff8a6a'), 3, '#8a3a2a'); }
      rr(cx - 70, cy + 22, 140, 70, 10); fs('#2f2a3a', 4, '#7a5a4a'); rr(cx - 50, cy + 80, 100, 8, 4); fs('#d8d0c8', 0);
    }
  });
}
function crateSprite() {
  const f = FRUIT();
  return sprite('crate|' + f.key, 120, 110, (cx, cy) => {
    [[-26, -10], [0, -16], [26, -10], [-13, -2], [13, -2]].forEach(p => drawFruit(cx + p[0], cy + p[1], 1));
    shadowOn(8, 5, 0.22); rr(cx - 50, cy + 2, 100, 40, 8); fs(vgrad(cy + 2, cy + 42, '#e0b07a', '#c08a54'), 3.5, '#7a4a2a'); shadowOff();
    line(cx - 46, cy + 22, cx + 46, cy + 22, 2.5, 'rgba(122,74,42,.5)'); rr(cx - 22, cy + 12, 44, 20, 5); fs('#fff6e8', 2, '#7a4a2a'); drawFruit(cx, cy + 22, 0.4);
  });
}
function drawFruit(x, y, k) {
  const f = FRUIT();
  if (f.grape) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); [[-7, -8], [7, -8], [0, -2], [-10, 2], [10, 2], [-4, 8], [4, 8], [0, 14]].forEach(p => circ(p[0], p[1], 6.5, glow(p[0], p[1], 6.5, f.c), 2, f.oc)); leafPath(4, -16, 6, 0.8); fs('#5fbf5a', 2, '#2f7a2a'); ctx.restore(); return; }
  if (f.key === 's') { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-20, 6, -18, -14, 0, -12); ctx.bezierCurveTo(18, -14, 20, 6, 0, 18); ctx.closePath(); fs(glow(-4, -2, 18, f.c), 3, f.oc); [[-7, -2], [6, -4], [0, 5], [-4, 10], [5, 9], [-9, 4], [9, 2]].forEach(p => ell(p[0], p[1], 1.4, 2, '#ffe680', 0)); leafPath(0, -15, 7, 1.57); fs('#5fbf5a', 2, '#2f7a2a'); ctx.restore(); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(0, 0, f.key === 'l' ? 19 : 17, f.key === 'l' ? 15 : 17, 0, 0, TAU); fs(glow(0, 0, 18, f.c), 3, f.oc); leafPath(6, -16, 7, 0.8); fs('#5fbf5a', 2, '#2f7a2a'); gloss(-6, -6, 5, 3, 0.6); ctx.restore();
}
function cookingDetails(sp, pot, time) {
  const still = S().reduceMotion;
  ctx.save(); ctx.translate(sp.x, sp.y);
  for (let i = 0; i < 4; i++) {
    const t = still ? 0.4 : (time * 1.65 + i * 0.37) % 1;
    const x = (i - 1.5) * 10 + 2 * Math.sin(t * TAU), y = -10 - t * 16;
    ctx.globalAlpha = 0.88 * Math.sin(t * Math.PI);
    if (pot) {
      circ(x, y, 2 + t * 2, '#bcf2ff', 1.5, '#478fb1');
      circ(x - 1, y - 1, 1.2, '#ffffff', 0);
    } else {
      const dx = i < 2 ? -8 : 8;
      line(x + dx, y, x + dx * 1.25, y - 5, 2.8, '#ffec9d');
      circ(x + dx * 1.25, y - 10, 1.6, '#fff7df', 0);
    }
  }
  ctx.restore();
}
function drawStreetCooker(L,g,n) {
  blit(cookerSprite(g), L.oven.x, L.oven.y, 220, 250, OVEN_K * (P.oven.some(Boolean) || g.cooker === 'pot' ? 1 : 1 + (stS('oven').v - 1) * 0.5));
  if (g.cooker === 'oven' && P.oven.some(o => o && o.st === 'bake')) ovenLight(L.oven, true);
  P.oven.forEach((o, i) => {
    const sp = cookerSlot(L, i, n);
    if (g.cooker === 'grill' && o && o.st !== 'fly') {
      ell(sp.x, sp.y + 3, 23, 6, o.st==='bake' ? '#ff9b4588' : '#42190555', 0);
    }
    if (g.cooker === 'pot') {
      const r = n === 3 ? 24 : 29;
      ctx.save(); ctx.translate(sp.x, sp.y);
      ell(0, 21, r + 5, 5, '#342a2d', 0);
      if (o && o.st === 'bake') ell(0, 20, r + 3, 4, '#ffb431', 0);
      line(-r - 3, -2, r + 3, -2, 5, INK);
      rr(-r, -10, r * 2, 29, 10); fs(glow(-6,-3,r*1.35,'#e5e8eb'), 3, INK);
      gloss(-r + 8, 4, 3, 8, 0.85);
      ell(0, -10, r, 7, o && o.st !== 'fly' ? (o.st === 'burnt' ? '#6a5a40' : '#cfe6f4') : '#5a6a7a', 3, INK);
      ctx.restore();
    }
    if (!o || o.st === 'fly') return;
    if (o.what === 'g') ell(sp.x, L.oven.y + 58, 51 * sp.k, 4, 'rgba(70,24,12,.35)', 0);
    drawCookingStage(o,sp);
    if (o.st === 'bake' && g.cooker !== 'oven') cookingDetails(sp, g.cooker === 'pot', o.t + i * 0.2);
    drawCookTimer(o, sp.x, sp.y - (g.cooker === 'oven' ? 50 : 45));
  });
}
function drawStationsG(L, dim) {
  const g = P.g, n = P.oven.length;
  if (upLv('drinkSlot')) { ctx.save(); ctx.translate(L.shelf.x, L.shelf.y); ctx.scale(L.KS * stS('shelf').v, L.KS * stS('shelf').v); drawShelf(0, 0, !!P.shelf && !(P.drag && P.drag.src === 'shelf')); ctx.restore(); }
  blit(trashSprite(), L.trash.x, L.trash.y, 100, 120, 0.8 * L.KS * stS('trash').v);
  if(g.district) drawDistrictCooker(L);
  else drawStreetCooker(L,g,n);
  if (!g.noBase) counterItem(L.base, L.KS, stS('gbase').v, 0.94, 32, 45, () => drawGIcon('base', 0, 0, 1));
  g.choices.forEach((ch, i) => {
    const q = L.choice[i], on = has(ch.id);
    dim(on, () => counterItem(q, L.KS, stS('gch' + i).v, 0.81, 48, 44,
      () => blit(choiceBinSprite(g, i), 0, 0, 120, 120)));
    if (!on) lockIcon(q.x, q.y, 0.8);
  });
  g.tops.forEach((tp, i) => {
    const q = L.tops[i], on = has(tp.id);
    dim(on, () => counterItem(q, L.KS, stS('gtop' + i).v, 0.8, 48, 43,
      () => blit(topBinSprite(g, i), 0, 0, 120, 120)));
    if (!on) lockIcon(q.x, q.y, 0.8);
  });
  drawPress(L, dim);
  P.trays.forEach((p, i) => {
    const pl = L.trays[i], k = stS('tray' + i).v, dragging = P.drag && P.drag.src === 'tray' && P.drag.i === i;
    if (P.sel === i) selMark(pl.x, pl.y, k * L.KS * L.TK); blit(trayGlowSprite(P.sel === i), pl.x, pl.y, 140, 70, k * L.KS * L.TK);
    if (p && !p.arriving && !dragging) {
      // Count taps immediately for serving. Only show landed toppings on the plate.
      let dish = p;
      if (g.district) {
        dish = {...p,tops:p.tops.filter(id=>!P.flyers.some(f=>f.topped===p && f.topping===id))};
      } else if (g.id === 'taco' && P.flyers.some(f => f.taco === p)) {
        dish = { ...p, tops: p.tops.filter(id => !P.flyers.some(f => f.taco === p && f.topping === id)) };
      }
      g.draw(dish, pl.x, pl.y + TRAY_BASE, plateScale(L) * k, true);
    }
    if (P.hintT > 0 && !dragging) drawTrayHint(p, pl, L);
  });
}
function targetsG() {
  const L = CLG(), t = [], X = L.KX, g = P.g, add = (id, q, w, h, tap, dy = 0) => t.push({ id, x: q.x, y: q.y + dy, w: w * X, h, tap });
  addPlateTargets(L, add, tapTrayG);
  if (!g.noBase) add('gbase', L.base, 96, 104, tapBaseG, -2);
  g.choices.forEach((_, ci) => add('gch' + ci, L.choice[ci], 90, L.choice[ci].row ? 110 : 104, () => tapChoiceG(ci), L.choice[ci].row ? 0 : -2));
  g.tops.forEach((_, ti) => add('gtop' + ti, L.tops[ti], 90, L.tops[ti].row ? 110 : 104, () => tapTopG(ti), L.tops[ti].row ? 0 : -2));
  add('juicer', L.juicer, 100, 112, tapJuicer, -16);
  if (P.cs && P.cs.length) P.cs.forEach((c, k) => add('side' + k, L.sides[k], 100, 104, () => tapSide(k), -4));
  add('oven', L.oven, 192, 224, tapOven);
  if (upLv('drinkSlot')) add('shelf', L.shelf, 92, 110, tapShelf, -4);
  if (holdOn()) { add('hold', L.hold, HOLD_W, HOLD_H, tapHold); t[t.length - 1].top = L.hold.y - HOLD_H / 2; }
  add('trash', L.trash, 92, 112, tapTrash, 0);
  return growTargets(t);
}
// level-1 picture strip for each new shop
function drawRecipeStripG(g, cx, y) {
  const steps = g.mode === 'whole' ? (g.noBase ? ['choice', 'top', 'cook', 'serve'] : ['base', 'choice', 'top', 'cook', 'serve']) : g.mode === 'fill' ? ['base', 'cook', 'top', 'serve'] : ['cook', 'choice', 'top', 'serve'];
  const gap = 96, x0 = cx - ((steps.length - 1) * gap) / 2;
  steps.forEach((st, i) => {
    const x = x0 + i * gap; if (i > 0) txt('›', x - gap / 2, y, 30, '#c9a896', 'center', 700);
    circ(x, y, 30, '#ffffff', 3, '#e8d4c6');
    if (st === 'base') drawGIcon('base', x, y + 2, 0.6);
    else if (g.district && (st === 'choice' || st === 'top')) districtPiece((st==='choice'?g.choices:g.tops)[0].art,x,y,.82);
    else if (st === 'choice') { ctx.beginPath(); ctx.ellipse(x, y, 18, 11, 0, 0, TAU); fs(g.choices[0].c, 2.5, shade(g.choices[0].c, -0.4)); }
    else if (st === 'top') topBit(g.tops[0].id, x, y, 9, true);
    else if (st === 'cook') blit(cookerSprite(g), x, y + 4, 220, 250, 0.22);
    else { heartPath(x, y + 2, 15); fs(glow(x, y, 15, '#ff5a7a'), 2.5, '#9a1a3a'); }
    txt(String(i + 1), x + 22, y + 24, 16, '#ffffff', 'center', 700, true, '#c97a5a');
  });
  txt(g.district ? g.baseName+', filling, toppings, '+stalls[g.index].verb.toLowerCase()+', serve!' : g.mode === 'whole' ? 'Dough, sauce, toppings, bake, serve!' : g.mode === 'fill' ? 'Tortilla, grill the filling, toppings, serve!' : 'Boil the pasta, add sauce and toppings, serve!', cx, y + 54, 20, '#8a5a4a', 'center', 600);
}
// a little storefront for each shop (Food Street and stickers)
function drawShopFront(id, t = tierOf(id)) {
  if (id === 'bakery') { drawStorefront(t, t === cafeTier() ? frontLook() : null); return; }
  const g = SHOPS[id], c = g.pal;
  shadowOn(20, 10, 0.3); rr(180, 150, 640, 340, 20); fs(vgrad(150, 490, c.body[0], c.body[1]), 5, c.edge); shadowOff();
  rr(228, 286, 290, 194, 18); fs(vgrad(286, 480, '#fff3d6', '#ffd9a0'), 5, c.edge);
  ctx.save(); rr(228, 286, 290, 194, 18); ctx.clip(); displayWindow(c);
  const saved = P; P = { g };
  [289, 373, 457].forEach((x, i) => { const o = { k: 'g', choice: g.choices[i % 3].id, tops: g.tops.slice(0, 2).map(t => t.id), cooked: true }; g.draw(o, x, id === 'pizza' ? 433 : id === 'pasta' ? 434 : 442, 0.74); });
  P = saved; ctx.restore(); rr(228, 286, 290, 194, 18); fs(null, 5, c.edge);
  rr(592, 286, 180, 202, 16); fs(vgrad(286, 488, c.door[0], c.door[1]), 5, c.doorEdge); rr(622, 306, 120, 90, 14); fs('#f2fffb', 4, c.doorEdge); circ(748, 420, 9, '#ffd56b', 3, '#8a6416');
  rr(612,418,118,40,9); fs(null,3,'rgba(0,0,0,.16)'); shopTrim(c);
  for (let i = 0; i < 12; i++) { const x = 158 + i * 57; ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x + 57, 196); ctx.lineTo(x + 57, 230); ctx.arc(x + 28.5, 230, 28.5, 0, Math.PI); ctx.closePath(); const color = c.awn[i%2]; fs(vgrad(196,258,shade(color,-0.14),color),4,c.awnEdge);
    line(x+8,211,x+8,231,4,'rgba(255,255,255,.38)'); }
  rr(150, 182, 700, 22, 10); fs(c.bar, 4, c.awnEdge);
  // makeovers: flower boxes and plants, then string lights, then gold trim and balloons
  if (t >= 1) { rr(220, 470, 306, 26, 8); fs(vgrad(470, 496, '#b8784a', '#8a5a2a'), 4, '#5a3a1a'); for (let x = 236; x <= 510; x += 22) { circ(x, 462, 9, x % 44 ? '#ff7aa0' : '#ffd23d', 2.5, '#8a3a2e'); leafPath(x + 8, 470, 7, 0.6); fs('#5fbf5a', 2, '#2f7a2a'); }
    for (const px of [560, 800]) { rr(px - 20, 446, 40, 44, 8); fs('#d9805a', 4, '#7a3a1a'); for (let a = -2; a <= 2; a++) { leafPath(px + a * 9, 420 - Math.abs(a) * 4, 13, a * 0.4); fs('#5fbf5a', 2.5, '#2f7a2a'); } } }
  if (t >= 2) { ctx.beginPath(); ctx.moveTo(160, 264); for (let x = 160; x <= 840; x += 4) ctx.lineTo(x, 264 + Math.sin((x - 160) / 680 * Math.PI * 4) * 10 + 6); ctx.lineWidth = 3; ctx.strokeStyle = '#5a4a3a'; ctx.stroke();
    for (let x = 180, n = 0; x <= 830; x += 34, n++) { const y = 264 + Math.sin((x - 160) / 680 * Math.PI * 4) * 10 + 14; circ(x, y, 8, glow(x, y, 8, CONFETTI[n % 6]), 2.5, shade(CONFETTI[n % 6], -0.45)); }
    rr(222, 280, 302, 206, 22); fs(null, 6, shade(c.bar, 0.2)); }
  if (t >= 3) { rr(180, 150, 640, 340, 20); fs(null, 7, '#ffcf3d'); rr(186, 156, 628, 328, 16); fs(null, 2.5, '#9a6a0a');
    for (const [bx, by] of [[150, 120], [850, 120]]) [[-22, 0, '#ff7aa0'], [0, -20, '#7fd6c2'], [22, 0, '#ffd23d']].forEach(([dx, dy, col]) => { line(bx + dx, by + dy + 30, bx, by + 90, 2, '#8a7a74'); ell(bx + dx, by + dy, 22, 28, glow(bx + dx, by + dy, 24, col), 3, shade(col, -0.45)); gloss(bx + dx - 7, by + dy - 10, 5, 8, 0.6); }); }
}
function shopMini(id, t = tierOf(id)) {
  return sprite('shopMini|' + id + t + (goldShop(id)?'gold':'') + (id === 'bakery' && t === cafeTier() ? '|' + frontSig() : ''), 300, 230, (cx, cy) => {
    ctx.save(); ctx.translate(cx, cy + 10); ctx.scale(0.4, 0.4); ctx.translate(-500, -320);
    rr(40, 30, 920, 520, 40); fs(vgrad(30, 486, '#bfe8ff', '#eef9ff'), 0); ctx.save(); rr(40, 30, 920, 520, 40); ctx.clip(); ctx.fillStyle = '#c9c2cf'; ctx.fillRect(40, 486, 920, 80); drawShopFront(id, t);
    if(goldShop(id)){rr(174,142,652,355,22);fs(null,18,'#ffc42b');starIcon(782,195,56,true);}
    ctx.restore();
    rr(40, 30, 920, 520, 40); fs(null, 8, '#c98b6a');
    // the shop's sign
    rr(250, 52, 500, 110, 40); fs('#fff8ee', 6, id === 'bakery' ? '#8a3a2e' : SHOPS[id].pal.edge);
    ctx.font = `700 70px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = id === 'bakery' ? '#8a3a2e' : SHOPS[id].pal.edge; ctx.strokeText(SHOP_NAME(id), 500, 110, 457); ctx.fillStyle = id === 'bakery' ? '#ff7aa0' : SHOPS[id].pal.awn[0]; ctx.fillText(SHOP_NAME(id), 500, 108, 457);
    ctx.restore();
  });
}
