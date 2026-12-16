/* =====================================================================
   DETAILED INGREDIENTS (v0.27)
   Jared found lettuce and pickles hard to see, so every topping is drawn in
   more detail and sits in the kind of container it would in a real kitchen:
   pickles in a jar, tomato and onion slices on a cutting board, shredded cheese
   in a steel pan, guacamole in a stone bowl, basil in its pot, and so on.
   ===================================================================== */

/* ---------- single pieces, drawn around (x, y) at size s ---------- */
const IT = {
  // a ruffled lettuce leaf with a pale rib and veins
  leaf(x, y, s, rot = 0, col = '#7fd05a') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    const n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.05 + i / n * 0.9), r = s * (i % 2 ? 1 : 0.86); ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.9 + s * 0.35); }
    ctx.quadraticCurveTo(s * 0.6, s * 0.5, 0, s * 0.55); ctx.quadraticCurveTo(-s * 0.6, s * 0.5, -s * 1.2, s * 0.3); ctx.closePath();
    fs(glow(0, -s * 0.3, s * 1.3, col), Math.max(1.5, s * 0.1), '#3a8a2a');
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(240,255,220,.9)'; ctx.lineWidth = Math.max(1.2, s * 0.12);
    ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.lineTo(0, -s * 0.6); ctx.stroke();
    ctx.lineWidth = Math.max(0.8, s * 0.06); [-1, 1].forEach(sg => [0.25, -0.1].forEach(v => { ctx.beginPath(); ctx.moveTo(0, s * v); ctx.lineTo(sg * s * 0.6, s * (v - 0.35)); ctx.stroke(); }));
    ctx.restore();
  },
  // a crinkle-cut pickle chip: bumpy edge, darker skin ring and seeds
  pickle(x, y, s) {
    ctx.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU, r = s * (i % 2 ? 1 : 0.9); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath();
    fs('#4f8a26', Math.max(1.2, s * 0.1), '#2a5a10');
    circ(x, y, s * 0.74, glow(x, y, s * 0.74, '#c8e07a'), 0);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; ell(x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36, s * 0.11, s * 0.07, '#f4f8d8', 0); }
    circ(x, y, s * 0.12, '#a8c85a', 0);
  },
  // a tomato slice: red skin, juicy chambers with seeds, a pale centre
  tomato(x, y, s) {
    circ(x, y, s, glow(x, y, s, '#ff4a3a'), Math.max(1.2, s * 0.1), '#9a1a10');
    circ(x, y, s * 0.8, '#ff8a6a', 0);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; ctx.save(); ctx.translate(x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42); ctx.rotate(a); ell(0, 0, s * 0.26, s * 0.17, '#e8322a', 0); circ(-s * 0.06, 0, s * 0.05, '#ffe28a', 0); circ(s * 0.08, 0, s * 0.05, '#ffe28a', 0); ctx.restore(); }
    circ(x, y, s * 0.16, '#ffc8b0', 0);
  },
  // a red onion ring
  onion(x, y, s) { circ(x, y, s, null, s * 0.28, '#b85ab8'); circ(x, y, s, null, Math.max(1, s * 0.08), '#7a2a7a'); circ(x, y, s * 0.62, null, s * 0.16, '#f4e4f4'); circ(x, y, s * 0.62, null, Math.max(0.8, s * 0.06), '#c890c8'); },
  // a square slice of cheese
  cheese(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rr(-s, -s, s * 2, s * 2, s * 0.18); fs(glow(-s * 0.3, -s * 0.3, s * 1.6, '#ffd23d'), Math.max(1.2, s * 0.08), '#c89a10'); gloss(-s * 0.45, -s * 0.5, s * 0.3, s * 0.12, 0.5); ctx.restore(); },
  pepperoni(x, y, s) { circ(x, y, s, glow(x, y, s, '#d8402f'), Math.max(1.2, s * 0.1), '#7a1408'); [[-0.35, -0.25], [0.3, -0.35], [0.1, 0.3], [-0.3, 0.35], [0.45, 0.15]].forEach(([a, b]) => ell(x + a * s, y + b * s, s * 0.13, s * 0.1, '#f8a090', 0)); },
  mushroom(x, y, s) { ctx.beginPath(); ctx.arc(x, y, s, Math.PI, 0); ctx.quadraticCurveTo(x + s, y + s * 0.25, x + s * 0.4, y + s * 0.2); ctx.lineTo(x + s * 0.32, y + s * 0.9); ctx.quadraticCurveTo(x, y + s * 1.02, x - s * 0.32, y + s * 0.9); ctx.lineTo(x - s * 0.4, y + s * 0.2); ctx.quadraticCurveTo(x - s, y + s * 0.25, x - s, y); ctx.closePath(); fs('#f2e4cc', Math.max(1.2, s * 0.1), '#7a5a3a');
    ctx.beginPath(); ctx.arc(x, y, s * 0.92, Math.PI, 0); ctx.lineTo(x + s * 0.92, y + s * 0.05); ctx.lineTo(x - s * 0.92, y + s * 0.05); ctx.closePath(); fs(glow(x, y - s * 0.5, s, '#c8a07a'), 0); for (let i = -2; i <= 2; i++) line(x + i * s * 0.16, y + s * 0.08, x + i * s * 0.12, y + s * 0.22, Math.max(0.7, s * 0.05), '#b89a7a'); },
  olive(x, y, s) { ell(x, y, s, s * 0.82, glow(x - s * 0.3, y - s * 0.3, s, '#3a3a48'), Math.max(1, s * 0.08), '#101018'); ell(x, y, s * 0.36, s * 0.3, '#5a3a3a', 0); gloss(x - s * 0.4, y - s * 0.35, s * 0.2, s * 0.1, 0.7); },
  pepper(x, y, s) { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, r = s * (1 - 0.1 * Math.abs(Math.sin(a * 2))); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9); } ctx.closePath(); ctx.lineWidth = s * 0.3; ctx.strokeStyle = '#3fa84a'; ctx.stroke(); ctx.lineWidth = Math.max(0.8, s * 0.06); ctx.strokeStyle = '#1f6a2a'; ctx.stroke(); circ(x + s * 0.2, y - s * 0.1, s * 0.09, '#fff4c8', 0); circ(x - s * 0.15, y + s * 0.12, s * 0.09, '#fff4c8', 0); },
  basil(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, s); ctx.quadraticCurveTo(-s * 0.85, s * 0.2, 0, -s); ctx.quadraticCurveTo(s * 0.85, s * 0.2, 0, s); fs(glow(0, -s * 0.2, s, '#46b84e'), Math.max(1, s * 0.08), '#1f6a2a'); ctx.strokeStyle = '#a8e8a0'; ctx.lineWidth = Math.max(0.8, s * 0.07); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, s * 0.8); ctx.lineTo(0, -s * 0.7); ctx.stroke(); [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.lineTo(sg * s * 0.38, -s * 0.25); ctx.stroke(); }); ctx.restore(); },
  kernel(x, y, s) { rr(x - s * 0.5, y - s * 0.55, s, s * 1.1, s * 0.35); fs(glow(x - s * 0.2, y - s * 0.3, s, '#ffd84a'), Math.max(0.8, s * 0.1), '#b8860a'); gloss(x - s * 0.18, y - s * 0.25, s * 0.14, s * 0.18, 0.7); },
  pea(x, y, s) { circ(x, y, s, glow(x - s * 0.3, y - s * 0.3, s, '#8fe060'), Math.max(0.8, s * 0.1), '#3a7a1a'); gloss(x - s * 0.35, y - s * 0.35, s * 0.25, s * 0.15, 0.7); },
  meatball(x, y, s) { circ(x, y, s, glow(x - s * 0.3, y - s * 0.3, s, '#9a5a3a'), Math.max(1, s * 0.1), '#4a2214'); [[-0.3, 0.2], [0.35, 0.1], [0, -0.35], [0.1, 0.45]].forEach(([a, b]) => circ(x + a * s, y + b * s, s * 0.09, '#5a2a14', 0)); circ(x + s * 0.2, y - s * 0.1, s * 0.08, '#3fae4a', 0); gloss(x - s * 0.35, y - s * 0.4, s * 0.25, s * 0.14, 0.6); },
  shred(x, y, s, rot, col, edge) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rr(-s, -s * 0.22, s * 2, s * 0.44, s * 0.22); fs(col, Math.max(0.8, s * 0.1), edge); ctx.restore(); },
  chunk(x, y, s, col, edge, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rr(-s / 2, -s / 2, s, s, s * 0.25); fs(col, Math.max(0.8, s * 0.12), edge); ctx.restore(); },
  parmesan(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rr(-s, -s * 0.3, s * 2, s * 0.6, s * 0.2); fs('#fffbe0', Math.max(0.8, s * 0.1), '#c8b070'); ctx.restore(); }
};
// a seeded jitter, so piles look hand-made but never change between frames
const jit = (i, k) => Math.sin(i * 12.9898 + k * 78.233) * 0.5;

/* ---------- containers, drawn around (0, 0) in a 120x120 sprite ---------- */
const CT = {
  // a round bowl: contents are drawn between the back rim and the front
  bowl(rim, body, fill) { ell(0, -2, 48, 12, shade(body, -0.12), 3, rim); fill(); ctx.beginPath(); ctx.moveTo(-48, -2); ctx.quadraticCurveTo(-46, 36, 0, 38); ctx.quadraticCurveTo(46, 36, 48, -2); ctx.quadraticCurveTo(0, 12, -48, -2); fs(vgrad(-2, 38, '#ffffff', body), 3.5, rim); line(-36, 14, 36, 14, 4, shade(rim, 0.35)); gloss(-30, 10, 6, 3, 0.6); },
  // a glass jar with a lid
  jar(tint, lid, fill) { ctx.save(); rr(-34, -30, 68, 72, 16); ctx.fillStyle = tint; ctx.fill(); ctx.clip(); fill(); ctx.restore(); rr(-34, -30, 68, 72, 16); fs('rgba(230,245,255,.18)', 3.5, '#6f9fb8'); gloss(-22, 0, 5, 22, 0.55); rr(-30, -44, 60, 18, 6); fs(glow(0, -40, 34, lid), 3, shade(lid, -0.45)); for (let x = -22; x <= 22; x += 8) line(x, -41, x, -30, 1.5, 'rgba(0,0,0,.18)'); },
  // a wooden cutting board with a handle
  board(fill) { rr(-52, -10, 104, 50, 14); fs(vgrad(-10, 40, '#e8b878', '#c98a50'), 3.5, '#7a4a22'); circ(40, 2, 5, shade('#c98a50', -0.1), 2.5, '#7a4a22'); [[-30, 26], [10, 30], [-6, 8]].forEach(([a, b]) => line(a, b, a + 22, b - 2, 1.5, 'rgba(122,74,34,.35)')); fill(); },
  // a steel hotel pan, the kind on a sandwich line
  pan(fill) { ctx.beginPath(); ctx.moveTo(-50, -6); ctx.lineTo(50, -6); ctx.lineTo(42, 34); ctx.lineTo(-42, 34); ctx.closePath(); fs(vgrad(-6, 34, '#eef2f6', '#a8b4c0'), 3.5, '#5a6a7a'); rr(-52, -10, 104, 8, 4); fs('#dfe6ec', 3, '#5a6a7a'); fill(); },
  // a woven basket
  basket(fill) { fill(); ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(48, 0); ctx.lineTo(38, 36); ctx.quadraticCurveTo(0, 42, -38, 36); ctx.closePath(); fs(vgrad(0, 40, '#e0a85a', '#b87a3a'), 3.5, '#6a3a12');
    ctx.save(); ctx.clip(); for (let y = 6; y < 40; y += 9) for (let x = -50; x < 50; x += 14) ell(x + ((y / 9) % 2 ? 7 : 0), y, 6, 3, null, 1.8, 'rgba(106,58,18,.55)'); ctx.restore(); rr(-50, -4, 100, 9, 4.5); fs('#d0964a', 3, '#6a3a12'); },
  // a stone molcajete on three little feet
  stone(fill) { [-26, 0, 26].forEach(x => rr(x - 7, 30, 14, 12, 4) || fs('#8a8a92', 2.5, '#4a4a52')); ell(0, -2, 46, 12, '#6a6a72', 3, '#3a3a42'); fill(); ctx.beginPath(); ctx.moveTo(-46, -2); ctx.quadraticCurveTo(-44, 36, 0, 36); ctx.quadraticCurveTo(44, 36, 46, -2); ctx.quadraticCurveTo(0, 12, -46, -2); fs(glow(-10, 10, 50, '#9a9aa4'), 3.5, '#3a3a42'); [[-28, 14], [-8, 24], [14, 18], [30, 8], [4, 10]].forEach(([a, b]) => circ(a, b, 2, '#5a5a62', 0)); },
  // a little frying pan
  skillet(fill) { rr(38, -2, 30, 10, 5); fs('#3a3a42', 2.5, '#1a1a22'); ell(0, 6, 46, 26, '#2a2a32', 3.5, '#101018'); ell(0, 2, 40, 20, glow(0, 0, 40, '#4a4a54'), 0); fill(); },
  // a clay flower pot
  pot(fill) { fill(); ctx.beginPath(); ctx.moveTo(-34, 4); ctx.lineTo(34, 4); ctx.lineTo(26, 42); ctx.lineTo(-26, 42); ctx.closePath(); fs(vgrad(4, 42, '#e8865a', '#c0603a'), 3.5, '#7a3a1a'); rr(-38, -4, 76, 14, 5); fs('#e8865a', 3, '#7a3a1a'); }
};

/* ---------- what goes in each topping's container ---------- */
const PILE = {
  // pizza
  cheese: () => CT.pan(() => { ell(0, -6, 42, 12, '#ffe590', 0); for (let i = 0; i < 26; i++) IT.shred(-36 + (i % 9) * 9 + jit(i, 1) * 8, -10 - (i / 9 | 0) * 7 + jit(i, 2) * 4 + Math.abs((i % 9) - 4) * 1.4, 8, jit(i, 3) * 3, i % 3 ? '#fff0b0' : '#ffe07a', '#d8b040'); }),
  pepperoni: () => CT.board(() => { [[-30, 6], [-12, 4], [6, 6], [24, 8], [-20, -6], [0, -8], [18, -4]].forEach(([a, b]) => IT.pepperoni(a, b + 4, 13)); }),
  mushroom: () => CT.basket(() => { [[-24, -16], [24, -16], [0, -22], [-12, -8], [12, -8]].forEach(([a, b], i) => IT.mushroom(a, b, 14 + (i % 2) * 2)); }),
  olive: () => CT.jar('rgba(120,150,90,.35)', '#ffcf3d', () => { for (let i = 0; i < 9; i++) IT.olive(-18 + (i % 3) * 18 + jit(i, 1) * 5, 32 - (i / 3 | 0) * 18 + jit(i, 2) * 4, 9); }),
  pepper: () => CT.board(() => { ctx.save(); ctx.translate(-28, 0); ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-18, -16, 0, -18); ctx.quadraticCurveTo(18, -16, 14, 10); ctx.quadraticCurveTo(0, 18, -14, 10); fs(glow(-4, -8, 20, '#4fc85a'), 3, '#1f6a2a'); rr(-3, -26, 6, 10, 3); fs('#6a9a3a', 2, '#2a5a1a'); gloss(-6, -8, 3, 6, 0.5); ctx.restore(); [[4, 2], [24, -2], [14, 16], [34, 14]].forEach(([a, b]) => IT.pepper(a, b, 11)); }),
  // tacos
  lettuce: g => g && g.id === 'burger'
    ? CT.bowl('#3a8a2a', '#e4f6d8', () => { [[-24, -10, -0.5], [22, -12, 0.5], [0, -18, 0], [-10, -6, -0.2], [12, -4, 0.3]].forEach(([a, b, r], i) => IT.leaf(a, b, 20, r, i % 2 ? '#8fe068' : '#74c850')); })
    : CT.bowl('#3a8a2a', '#e4f6d8', () => { ell(0, -6, 42, 12, '#8ad860', 0); for (let i = 0; i < 24; i++) IT.shred(-32 + (i % 8) * 9 + jit(i, 4) * 6, -6 - (i / 8 | 0) * 8 + jit(i, 5) * 4 + Math.abs((i % 8) - 3.5) * 1.6, 9, jit(i, 6) * 2.4, i % 2 ? '#a8e878' : '#6cc04a', '#3a8a2a'); }),
  tcheese: () => CT.pan(() => { ell(0, -6, 42, 12, '#ffb84a', 0); for (let i = 0; i < 26; i++) IT.shred(-36 + (i % 9) * 9 + jit(i, 7) * 8, -10 - (i / 9 | 0) * 7 + jit(i, 8) * 4 + Math.abs((i % 9) - 4) * 1.4, 8, jit(i, 9) * 3, i % 3 ? '#ffb02a' : '#ffc84a', '#b8700a'); }),
  salsa: () => CT.bowl('#9a3a1a', '#ffe0cc', () => { ell(0, -6, 40, 12, glow(0, -8, 40, '#e8432f'), 0); for (let i = 0; i < 14; i++) { const x = -30 + (i % 7) * 10 + jit(i, 1) * 4, y = -12 + (i / 7 | 0) * 9 + jit(i, 2) * 3; if (i % 4 === 1) IT.chunk(x, y, 6, '#ffffff', '#c8b8a8', i); else if (i % 4 === 3) IT.basil(x, y, 4, i); else IT.chunk(x, y, 7, '#ff5a3a', '#9a1a10', i); } }),
  guac: () => CT.stone(() => { ctx.beginPath(); ctx.ellipse(0, -6, 40, 13, 0, Math.PI, 0); ctx.quadraticCurveTo(20, 2, 0, 2); ctx.quadraticCurveTo(-20, 2, -40, -6); fs(glow(0, -10, 40, '#a6d860'), 2.5, '#5a8a2a'); [[-20, -8], [8, -12], [24, -6], [-4, -4]].forEach(([a, b]) => ell(a, b, 4, 2, '#d8f0a0', 0));
    ctx.save(); ctx.translate(30, -18); ctx.rotate(0.4); ell(0, 0, 14, 18, '#3a6a1a', 2.5, '#1f4a0a'); ell(0, 0, 11, 15, '#e0f0a0', 0); circ(0, 3, 6, glow(-2, 1, 6, '#a86a3a'), 2, '#5a3a1a'); ctx.restore(); }),
  corn: () => CT.bowl('#b8860a', '#fff4d0', () => { for (let i = 0; i < 18; i++) IT.kernel(-30 + (i % 6) * 12 + jit(i, 3) * 3, -8 - (i / 6 | 0) * 7 + Math.abs((i % 6) - 2.5) * 1.6, 8); }),
  // pasta
  parmesan: () => { ctx.save(); ctx.translate(-16, 0); rr(-18, -22, 36, 56, 10); fs('rgba(230,245,255,.5)', 3, '#6f9fb8'); ctx.save(); rr(-18, -2, 36, 36, 10); ctx.clip(); ctx.fillStyle = '#fffbe8'; ctx.fillRect(-18, -2, 36, 36); for (let i = 0; i < 10; i++) circ(-12 + (i % 4) * 8, 4 + (i / 4 | 0) * 9, 1.6, '#e0d098', 0); ctx.restore(); gloss(-10, 6, 3, 12, 0.5); rr(-19, -34, 38, 14, 5); fs(glow(0, -30, 20, '#d8e0e8'), 3, '#5a6a7a'); [-8, 0, 8].forEach(x => circ(x, -27, 1.8, '#5a6a7a', 0)); ctx.restore();
    ctx.save(); ctx.translate(26, 20); ctx.beginPath(); ctx.moveTo(-22, 12); ctx.lineTo(22, 12); ctx.lineTo(10, -14); ctx.closePath(); fs(glow(0, 0, 24, '#fff0b0'), 3, '#c8a040'); line(-22, 12, 10, -14, 4, '#e8c060'); ctx.restore(); },
  meatball: () => CT.skillet(() => { ell(0, 2, 36, 16, 'rgba(200,60,40,.65)', 0); [[-22, 0], [0, -4], [22, 0], [-10, 10], [12, 10]].forEach(([a, b]) => IT.meatball(a, b - 4, 11)); }),
  basil: () => CT.pot(() => { line(0, 4, 0, -30, 3, '#3a7a2a'); [[-16, -24, -0.8], [16, -24, 0.8], [-20, -6, -1.2], [20, -6, 1.2], [0, -36, 0], [-8, -14, -0.4], [9, -14, 0.4]].forEach(([a, b, r]) => IT.basil(a, b, 13, r)); }),
  pmushroom: () => CT.basket(() => { [[-24, -16], [24, -16], [0, -22], [-12, -8], [12, -8]].forEach(([a, b], i) => IT.mushroom(a, b, 14 + (i % 2) * 2)); }),
  peas: () => CT.bowl('#3a7a1a', '#e4f6d8', () => { ctx.save(); ctx.translate(-4, -12); ctx.rotate(-0.15); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(0, 22, 34, 0); ctx.quadraticCurveTo(0, -8, -34, 0); fs(glow(0, 6, 34, '#5ab83a'), 2.5, '#2a6a1a'); for (let i = 0; i < 5; i++) IT.pea(-20 + i * 10, 3 + Math.sin(i / 4 * Math.PI) * 3, 5.5); ctx.restore(); [[-30, -4], [26, -6], [32, -14]].forEach(([a, b]) => IT.pea(a, b, 6)); }),
  // burgers
  bcheese: () => { ell(0, 22, 50, 15, '#ffffff', 3, '#c9a896'); for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(jit(i, 1) * 6, 16 - i * 6); ctx.scale(1, 0.45); ctx.rotate(0.78 + jit(i, 2) * 0.2); IT.cheese(0, 0, 28, 0); ctx.restore(); } },
  btomato: () => CT.board(() => { ctx.save(); ctx.translate(-32, -4); circ(0, 0, 18, glow(-6, -6, 18, '#ff4a3a'), 3, '#9a1a10'); [-0.6, 0, 0.6].forEach(a => { ctx.save(); ctx.rotate(a); ell(0, -18, 3, 6, '#4fae3a', 1.5, '#1f6a1a'); ctx.restore(); }); gloss(-6, -6, 5, 3, 0.6); ctx.restore(); [[0, 6], [26, 2], [14, 20], [-14, 22]].forEach(([a, b]) => IT.tomato(a, b, 13)); }),
  pickle: () => CT.jar('rgba(170,200,90,.45)', '#3fae4a', () => { for (let i = 0; i < 8; i++) IT.pickle(-16 + (i % 3) * 16 + jit(i, 1) * 4, 30 - (i / 3 | 0) * 18 + jit(i, 2) * 3, 10); ctx.save(); ctx.translate(14, -4); ctx.rotate(0.3); rr(-6, -20, 12, 40, 6); fs('#5a9a2a', 2, '#2a5a10'); for (let y = -14; y <= 14; y += 7) circ(0, y, 1.6, '#8ac84a', 0); ctx.restore(); }),
  onion: () => CT.board(() => { ctx.save(); ctx.translate(-30, -2); ell(0, 2, 18, 17, glow(-5, -5, 18, '#b85ab8'), 3, '#5a1a5a'); [0.55, 0.3].forEach(k => ell(0, 2, 18 * k, 17 * k, null, 2, '#e8c0e8')); ctx.restore(); [[2, 6], [28, 4], [14, 22], [-14, 24]].forEach(([a, b]) => IT.onion(a, b, 12)); })
};

// each topping's container sprite (replaces the plain bowls)
topBinSprite = function (g, ti) {
  const tp = g.tops[ti], draw = PILE[tp.id];
  return sprite('gtop2|' + g.id + '|' + ti, 120, 120, (cx, cy) => {
    ctx.save(); ctx.translate(cx, cy + 2); shadowOn(8, 5, 0.22);
    if (draw) { ctx.save(); draw(g); ctx.restore(); } shadowOff(); ctx.restore();
  });
};

// pieces on the finished food get the same detail, so the dish matches the container
{ const tb0 = topBit;
  topBit = function (id, x, y, s, cooked) {
    switch (id) {
      case 'pepperoni': return IT.pepperoni(x, y, s);
      case 'mushroom': case 'pmushroom': return IT.mushroom(x, y - s * 0.3, s * 0.95);
      case 'olive': return IT.olive(x, y, s * 0.85);
      case 'pepper': return IT.pepper(x, y, s * 0.9);
      case 'lettuce': return IT.leaf(x, y, s * 1.15, jit(x, y) * 0.8);
      case 'salsa': IT.chunk(x - s * 0.4, y, s * 0.7, '#ff5a3a', '#9a1a10', 0.3); IT.chunk(x + s * 0.45, y - s * 0.2, s * 0.6, '#ff5a3a', '#9a1a10', 0.8); IT.chunk(x, y + s * 0.4, s * 0.45, '#ffffff', '#c8b8a8', 0.2); return;
      case 'meatball': return IT.meatball(x, y, s);
      case 'basil': return IT.basil(x, y, s, jit(x, y));
      case 'corn': for (let i = 0; i < 3; i++) IT.kernel(x + (i - 1) * s * 0.62, y + (i % 2) * s * 0.3, s * 0.62); return;
      case 'peas': for (let i = 0; i < 3; i++) IT.pea(x + (i - 1) * s * 0.6, y + (i === 1 ? -s * 0.3 : s * 0.15), s * 0.4); return;
      case 'btomato': return IT.tomato(x, y, s * 0.95);
      case 'pickle': return IT.pickle(x, y, s * 0.85);
      case 'onion': return IT.onion(x, y, s * 0.8);
      default: return tb0(id, x, y, s, cooked);
    }
  };
}
// the simple drawn pieces, kept before the sticker art takes over: order bubbles use them as labels
const plainTopBit = topBit;

/* ---------- v0.28: the cooked choices (patties, fillings, sauces) are easier to tell apart ---------- */
const RAW = {
  // raw beef patties: pink with marbling, stacked with paper between
  patty: () => { [[-20, 6], [20, 6], [0, -6]].forEach(([a, b]) => { ell(a, b, 21, 9, glow(a, b - 3, 21, '#e07a70'), 2.5, '#8a3a30'); [[-8, -1], [5, 2], [10, -3], [-2, 3]].forEach(([u, v]) => ell(a + u, b + v, 2.6, 1.3, '#ffd0c8', 0)); }); },
  // breaded chicken fillets: golden and crumbly
  chickp: () => { [[-20, 6], [20, 6], [0, -6]].forEach(([a, b], i) => { ctx.save(); ctx.translate(a, b); ctx.rotate((i - 1) * 0.15); ctx.beginPath(); for (let k = 0; k <= 14; k++) { const t = k / 14 * TAU, r = 1 + (k % 2 ? 0.07 : -0.05); ctx.lineTo(Math.cos(t) * 21 * r, Math.sin(t) * 9.5 * r); } ctx.closePath(); fs(glow(-4, -3, 21, '#f2b45a'), 2.5, '#9a5a10'); for (let k = 0; k < 7; k++) circ(-12 + k * 4 + jit(k, i) * 3, jit(k, i + 3) * 6, 1.3, '#ffe0a0', 0); ctx.restore(); }); },
  // veggie patties: green with peas and corn in them
  veggie: () => { [[-20, 6], [20, 6], [0, -6]].forEach(([a, b], i) => { ell(a, b, 20, 9, glow(a, b - 3, 20, '#9ac060'), 2.5, '#4a6a1a'); [[-9, -1, '#5ec040'], [3, 3, '#ffd84a'], [9, -3, '#5ec040'], [-2, -4, '#e8603a']].forEach(([u, v, c]) => circ(a + u, b + v, 2.2, c, 0)); }); },
  // taco fillings
  beef: () => { for (let i = 0; i < 16; i++) { const x = -30 + (i % 6) * 12 + jit(i, 1) * 5, y = 4 - (i / 6 | 0) * 9 + jit(i, 2) * 3; fillBit('beef', x, y, 8, i % 3 ? '#c8605a' : '#a84840', i); } },
  chicken: () => { for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(-26 + (i % 4) * 17 + jit(i, 1) * 4, 4 - (i / 4 | 0) * 11); ctx.rotate(jit(i, 2) * 0.9); rr(-12, -4.5, 24, 9, 4.5); fs(glow(-2, -2, 12, '#f4d0a8'), 2, '#9a6a3a'); line(-6, -3, -3, 3, 1.4, '#d8a070'); line(3, -3, 6, 3, 1.4, '#d8a070'); ctx.restore(); } },
  beans: () => { for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate(-28 + (i % 5) * 14 + jit(i, 1) * 4, 4 - (i / 5 | 0) * 9 + jit(i, 2) * 2); ctx.rotate(jit(i, 3) * 2); ctx.beginPath(); ctx.ellipse(0, 0, 8, 5, 0, 0, TAU); fs(glow(-2, -2, 8, '#9a3a30'), 1.8, '#4a1210'); ctx.beginPath(); ctx.arc(0, 6, 4, Math.PI * 1.2, Math.PI * 1.8); ctx.lineWidth = 1.4; ctx.strokeStyle = '#4a1210'; ctx.stroke(); ell(-3, -2, 2.4, 1.2, 'rgba(255,255,255,.5)', 0); ctx.restore(); } }
};
// a little round label on each sauce pot, so sauces differ by picture as well as colour
function sauceLabel(id, x, y) {
  circ(x, y, 13, '#ffffff', 2.5, '#6f8fa8');
  if (id === 'tomato') { circ(x, y + 1.5, 7.5, glow(x - 2, y - 1, 8, '#ff4a3a'), 1.8, '#9a1a10'); [-0.6, 0, 0.6].forEach(a => { ctx.save(); ctx.translate(x, y - 5); ctx.rotate(a); ell(0, -2, 1.6, 3, '#4fae3a', 0); ctx.restore(); }); }
  else if (id === 'pesto') IT.basil(x, y, 8, 0.5);
  else { // white / cream sauce: a garlic bulb
    ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.quadraticCurveTo(x + 9, y - 2, x + 6, y + 6); ctx.quadraticCurveTo(x, y + 9, x - 6, y + 6); ctx.quadraticCurveTo(x - 9, y - 2, x, y - 9); fs('#fffaf0', 1.8, '#a89a80'); line(x, y - 6, x, y + 6, 1.2, '#c8bca0'); line(x - 3.5, y - 3, x - 3.5, y + 5, 1, '#d8ccb0'); line(x + 3.5, y - 3, x + 3.5, y + 5, 1, '#d8ccb0'); }
}
{ const cb0 = choiceBinSprite;
  choiceBinSprite = function (g, ci) {
    const ch = g.choices[ci];
    if (g.mode === 'fill' && RAW[ch.id]) return sprite('gch2|' + g.id + '|' + ci, 120, 120, (cx, cy) => {
      ctx.save(); ctx.translate(cx, cy + 8); shadowOn(8, 5, 0.22); CT.pan(() => {}); shadowOff(); RAW[ch.id](); ctx.restore(); });
    const base = cb0(g, ci);
    return sprite('gch2|' + g.id + '|' + ci, 110, 120, (cx, cy) => { ctx.drawImage(base, cx - base.width / RS / 2, cy - base.height / RS / 2, base.width / RS, base.height / RS); sauceLabel(ch.id, cx, cy + 20); });
  };
}

/* ---------- drinks: each shop's drink gets its own fruit on the rim ---------- */
function drinkGarnish(key) {
  ctx.save(); ctx.translate(-10, -32);
  if (key === 'o' || key === 'l' || key === 'g') { const c = { o: ['#ff9a2a', '#ffd8a0', '#a8500a'], l: ['#ffe14d', '#fff8c0', '#b58a1a'], g: ['#7fcf3a', '#e0f8b0', '#3f7a1a'] }[key];
    ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.closePath(); fs(c[0], 2.5, c[2]); ctx.beginPath(); ctx.arc(0, 0, 7, Math.PI, 0); ctx.closePath(); fs(c[1], 0); for (let k = 1; k < 5; k++) { const a = Math.PI + k / 5 * Math.PI; line(0, 0, Math.cos(a) * 6.5, Math.sin(a) * 6.5, 1.2, c[0]); } }
  else if (key === 'p') { [[-5, -2], [5, -2], [0, -9], [0, 4]].forEach(([a, b]) => circ(a, b, 5, glow(a - 1, b - 1, 5, '#b06ae0'), 2, '#4a1a7a')); line(0, -12, 3, -18, 2, '#5a8a2a'); }
  else if (key === 's') { ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(-11, -2, -6, -8); ctx.quadraticCurveTo(0, -11, 6, -8); ctx.quadraticCurveTo(11, -2, 0, 8); fs(glow(-2, -2, 10, '#ff4a5a'), 2.2, '#9a1a2a'); [[-3, -3], [3, -4], [0, 2], [-4, 2], [4, 1]].forEach(([a, b]) => ell(a, b, 0.9, 1.3, '#ffe8a0', 0)); ell(0, -9, 5, 2.4, '#4fae3a', 0); }
  ctx.restore();
}
{ const dg0 = drawGlass;
  drawGlass = function (x, y, fill, k = 1) {
    const f = FRUIT(); if (!(fill >= 1) || !f) return dg0(x, y, fill, k);
    dg0(x, y, fill, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (f.key === 's') { [[-12, -34], [0, -40], [12, -34], [-6, -44], [6, -44]].forEach(([a, b]) => circ(a, b, 8, '#ffffff', 2, '#d8c8c0')); circ(0, -50, 4.5, '#ff3a4a', 1.5, '#9a1a2a'); } // whipped cream and a cherry on the shake
    else drinkGarnish(f.key);
    ctx.restore();
  };
}
