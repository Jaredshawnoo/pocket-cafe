/* =====================================================================
   PREMIUM DECOR (v0.90; Jared, Dec 18: "make the decor collections look a little bit nicer. A more premium look.
   Something that makes you want to grind to get them")
   The 29 everyday sets, and the three Mythic ones under their sheen, are drawn by one set of pieces in each set's
   own colours. Before, those pieces stamped the set's little badge on almost everything (wallpaper, booths, flags,
   counter), so the sets read as the same stickers in different colours. Now they're furniture: glazed pots with
   blossoms, glass globe lights, enamel lamps, tufted booths, glazed tiles, a panelled counter, and a quiet
   wallpaper pattern (stripes, trellis or damask). The badge is one small medallion where it belongs.
   A ladder, so the sets further along look richer (DECOR_RANK, from the price tier):
     Common (tier 1-2, sets 1-8): neat and clean.
     Rare   (tier 3-5, sets 9-20): brass trim, brass buttons and caps, blossoms.
     Epic   (tier 7-15, sets 21-29): all of that, plus tassels, beads, gloss and the brass medallions.
   Premium, Legendary and Mythic keep their own art (zm_luxe.js) or sheen, so Solid Gold stays the only gold.
   Every piece keeps its old size and place, so stations, guests and bubbles sit exactly where they did and
   nothing new reaches into the food (my-cafe.mjs and kitchen-style.mjs check).
   ===================================================================== */
const DECOR_RANKS = ['Common', 'Rare', 'Epic'];
const decorRank = c => c.tier >= 7 ? 2 : c.tier >= 3 ? 1 : 0;
// warm brass, softer than Solid Gold's polish
function dpBrass(y0, y1, x0 = 0, x1 = 0) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of [[0, '#fff3cf'], [0.35, '#e9c06a'], [0.7, '#b9853a'], [1, '#8a5c22']]) g.addColorStop(t, col);
  return g;
}
const DP_INK = '#6a4318';
function dpTassel(x, y, k, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  circ(0, 0, 3.2, dpBrass(-3, 3), 1, DP_INK);
  ctx.beginPath(); ctx.moveTo(-2.5, 2); ctx.lineTo(-5, 14); ctx.quadraticCurveTo(0, 16.5, 5, 14); ctx.lineTo(2.5, 2); ctx.closePath(); fs(vgrad(2, 15, shade(col, 0.25), col), 1, shade(col, -0.45));
  for (const u of [-2, 0, 2]) line(u, 6, u * 1.4, 13.5, 0.8, 'rgba(0,0,0,.18)');
  ctx.restore();
}
// the set's badge in a little ring: brass from Rare up, the set's own colour on Common
function dpMedal(c, x, y, r, L) {
  circ(x, y, r + 2.5, L ? dpBrass(y - r - 3, y + r + 3) : c.b, 1.4, L ? DP_INK : c.edge);
  circ(x, y, r, c.pale, 1.2, c.edge); emblem(c, x, y, r * 0.78);
}
function dpGloss(x, y, w, h, a = 0.45) { ctx.save(); ctx.globalAlpha *= a; ell(x, y, w, h, '#ffffff', 0); ctx.restore(); }

const DECOR_PLUS = {
  // Flags: a pennant in the set's fabric, trimmed, on a bar; every third carries the badge
  0(c, v, L) {
    const { a, b, edge: e, id } = c, shape = id % 4, fab = v === 1 ? a : v === 2 ? b : c.pale;
    ctx.beginPath(); ctx.moveTo(-19, -2); ctx.lineTo(19, -2);
    if (shape === 0) ctx.arc(0, 10, 19, 0, Math.PI); else { ctx.lineTo(17, shape === 1 ? 28 : 18); ctx.lineTo(0, shape === 1 ? 20 : 32); ctx.lineTo(-17, shape === 1 ? 28 : 18); }
    ctx.closePath(); fs(vgrad(-2, 32, shade(fab, 0.28), fab), 2, e);
    ctx.save(); ctx.clip(); line(-30, 5, 30, 5, 2.5, v ? 'rgba(255,255,255,.5)' : b); if (L) { ctx.globalAlpha = 0.5; line(-12, -2, -3, 30, 5, '#ffffff'); } ctx.restore();
    rr(-21, -5, 42, 5, 2.5); fs(L ? dpBrass(-5, 0) : shade(a, -0.15), 1.2, L ? DP_INK : e);
    if (!v) { if (L === 2) dpMedal(c, 0, 13, 7, L); else emblem(c, 0, 13, 8.5); }
    else if (L === 2) dpTassel(0, shape === 0 ? 27 : shape === 1 ? 18 : 30, 0.7, v === 1 ? b : a);
    else { starPath(0, 13, 5, 4, 0.45); fs('rgba(255,250,225,.9)', 0); }
  },
  // Planters: a glazed pot with a rim, a full plant and blossoms in the set's colours
  1(c, v, L) {
    const { a, b, edge: e, id } = c;
    for (let i = -3; i <= 3; i++) { leafPath(i * 5, -30 + Math.abs(i) * 3, 14 - Math.abs(i), i * 0.42); fs(i % 2 ? '#79c27a' : '#459468', 1.5, '#357857'); }
    if (L) for (const [x, y, r] of [[-10, -38, 4.5], [9, -41, 5], [0, -46, 4]]) { for (let k = 0; k < 5; k++) { const t = k * 1.2566; ell(x + Math.cos(t) * r * 0.6, y + Math.sin(t) * r * 0.6, r * 0.55, r * 0.55, k % 2 ? c.pale : shade(b, 0.35), 0.8, shade(b, -0.3)); } circ(x, y, r * 0.35, '#ffd86a', 0); }
    ctx.beginPath(); ctx.moveTo(-15, -22); ctx.lineTo(15, -22); ctx.lineTo(12 - (id % 3), 0); ctx.lineTo(-12 + (id % 3), 0); ctx.closePath(); fs(vgrad(-22, 0, shade(a, 0.35), a), 2, e);
    dpGloss(-8, -12, 2.5, 7, 0.5);
    rr(-18, -26, 36, 6, 3); fs(L ? dpBrass(-26, -20) : b, 1.4, L ? DP_INK : e);
    if (L === 2) dpMedal(c, 0, -11, 6.5, L); else emblem(c, 0, -11, 7.5);
  },
  // Lights: glass globes with caps (the badge rides on every third, as before)
  2(c, v, L) {
    const { a, b, edge: e } = c, tint = v === 1 ? b : v === 2 ? '#ffd470' : a;
    line(0, 0, 0, 3, 2, e);
    circ(0, 13, 14, 'rgba(255,226,150,.38)', 0);                                   // warm glow
    circ(0, 13, 9, glow(-2, 11, 10, '#fff8e0'), 1.4, shade(tint, -0.35));          // clear glass
    ctx.save(); ctx.globalAlpha *= 0.45; circ(0, 13, 9, tint, 0); ctx.restore();    // tinted by the set
    ell(0, 15, 2.6, 3.4, '#ffe08a', 0.8, '#e0a030');                               // the filament's glow
    dpGloss(-3.5, 9.5, 2, 3, 0.9);
    rr(-4, 1, 8, 5, 1.5); fs(L ? dpBrass(1, 6) : shade(a, -0.2), 1, L ? DP_INK : e);
  },
  // Curtains (the shop's picture of them): draped panels with folds, tiebacks and a scalloped valance
  3(c, v, L) {
    const { a, b, edge: e } = c, p = c.pale;
    rr(-29, -30, 58, 60, 4); fs(vgrad(-30, 30, '#ffffff', p), 2, e);
    for (const j of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(j * 29, -26); ctx.lineTo(j * 8, -26); ctx.quadraticCurveTo(j * 16, 4, j * 12, 10); ctx.quadraticCurveTo(j * 14, 22, j * 20, 30); ctx.lineTo(j * 29, 30); ctx.closePath();
      fs(vgrad(-26, 30, shade(a, 0.25), a), 2, e);
      for (const u of [14, 21]) line(j * u, -24, j * (u + 2), 28, 1.4, 'rgba(0,0,0,.14)');
      rr(j * 15 - 6, 6, 12, 5, 2.5); fs(L ? dpBrass(6, 11) : b, 1.2, L ? DP_INK : e);
      if (L === 2) dpTassel(j * 15, 10, 0.6, b);
    }
    ctx.beginPath(); ctx.moveTo(-33, -32); ctx.lineTo(33, -32); ctx.lineTo(33, -22);
    for (let q = 0; q < 6; q++) ctx.quadraticCurveTo(33 - q * 11 - 5.5, -13, 33 - (q + 1) * 11, -22); // six scallops
    ctx.lineTo(-33, -32); ctx.closePath(); fs(vgrad(-32, -16, shade(b, 0.2), b), 2, e);
    if (L) line(-33, -29, 33, -29, 2, '#f3d48a');
    if (L === 2) dpMedal(c, 0, -24, 6, L); else emblem(c, 0, -25, 6.5);
  },
  // Lamps: an enamel shade with a gloss streak, a cap, a rim band and the bulb's glow
  4(c, v, L) {
    const { a, b, edge: e, id } = c, shape = id % 4;
    line(0, -13, 0, 1, 4, e);
    rr(-8, -4, 16, 7, 3); fs(L ? dpBrass(-4, 3) : b, 1.6, L ? DP_INK : e);
    ctx.beginPath(); ctx.moveTo(-33, 31);
    if (shape === 0) ctx.arc(0, 31, 33, Math.PI, TAU); else { ctx.lineTo(-9 - shape * 5, 1); ctx.lineTo(9 + shape * 5, 1); ctx.lineTo(33, 31); }
    ctx.closePath(); fs(vgrad(0, 32, shade(a, 0.5), a), 3, e);
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(-20, 31); ctx.quadraticCurveTo(-16, 10, -6, 4); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
    rr(-34, 28, 68, 6, 3); fs(L ? dpBrass(28, 34) : b, 1.6, L ? DP_INK : e);
    ell(0, 35, 10, 5, '#fffef3', 1.5, '#efb851');
    if (L === 2) for (let k = -3; k <= 3; k++) { line(k * 9, 34, k * 9, 39 - Math.abs(k), 1, 'rgba(110,70,20,.55)'); circ(k * 9, 41 - Math.abs(k), 2.4, b, 1, shade(b, -0.4)); }
    if (L) dpMedal(c, 0, 17, 7.5, L); else emblem(c, 0, 17, 9);
  },
  // Wallpaper (the shop's swatch): the same pattern as the wall, framed
  5(c, v, L) {
    rr(-32, -29, 64, 58, 8); fs(vgrad(-29, 29, shade(c.a, 0.62), shade(c.a, 0.45)), 2, c.edge);
    ctx.save(); rr(-32, -29, 64, 58, 8); ctx.clip(); dpWallPattern(c, -32, -29, 64, 58, 0.62, L, true); ctx.restore();
    rr(-32, -29, 64, 58, 8); fs(null, 2.5, c.edge);
    if (L) line(-30, 21, 30, 21, 3, '#e9c06a');
  },
  // Booths: tufted upholstery with buttons, piping on top, and a medallion in the middle
  6(c, v, L) {
    const { a, b, edge: e } = c, dark = shade(a, -0.35);
    rr(-101, -5, 202, 10, 5); fs(L ? dpBrass(-5, 5) : vgrad(-5, 5, shade(b, 0.25), b), 1.5, L ? DP_INK : e);
    rr(-97, 2, 194, 60, 12); fs(vgrad(2, 62, shade(a, 0.38), a), 2.5, e);
    ctx.save(); rr(-97, 2, 194, 60, 12); ctx.clip();
    for (let x = -112; x <= 112; x += 28) { line(x, 2, x + 30, 62, 1.3, dark + '55'); line(x + 30, 2, x, 62, 1.3, dark + '55'); }
    const btn = (x, y) => circ(x, y, 2.6, L ? '#f0cf7a' : b, 1, L ? DP_INK : e);
    for (let x = -84; x <= 84; x += 28) for (const y of [17, 47]) if (Math.abs(x) > 24 || L === 0) btn(x, y);
    for (let x = -98; x <= 98; x += 28) if (Math.abs(x) > 24) btn(x, 32);
    ctx.globalAlpha = 0.16; ell(-40, 11, 52, 6, '#ffffff', 0); ctx.restore();
    if (L) for (const j of [-1, 1]) { rr(j * 99 - 4, -6, 8, 70, 4); fs(dpBrass(-6, 64, j * 99 - 4, j * 99 + 4), 1.5, DP_INK); }
    dpMedal(c, 0, 32, 15, L);
  },
  // Tile trim: glazed tiles with a shine, brass studs at the joins from Rare up
  7(c, v, L) {
    const { a, b, edge: e } = c;
    for (let i = 0; i < 4; i++) { const x = -40 + i * 20; rr(x, -9, 20, 18, 2); fs(vgrad(-9, 9, i % 2 ? shade(a, 0.55) : c.pale, i % 2 ? shade(a, 0.25) : shade(c.pale, -0.06)), 1, e); line(x + 3, -6, x + 17, -6, 1.5, 'rgba(255,255,255,.7)'); }
    for (const j of [-1, 1]) { ctx.save(); ctx.translate(j * 20, 0); ctx.rotate(Math.PI / 4); rr(-4.5, -4.5, 9, 9, 1.5); fs(L ? dpBrass(-4.5, 4.5) : b, 1, L ? DP_INK : e); ctx.restore(); }
    if (!v) { if (L === 2) dpMedal(c, 0, 0, 6, L); else emblem(c, 0, 0, 7.5); }
    else { ctx.save(); ctx.rotate(Math.PI / 4); rr(-4.5, -4.5, 9, 9, 1.5); fs(L ? dpBrass(-4.5, 4.5) : b, 1, L ? DP_INK : e); ctx.restore(); }
  },
  // Counter (the shop's picture): a panelled front with a rail on top
  8(c, v, L) {
    const { a, b, edge: e } = c;
    rr(-36, -23, 72, 46, 5); fs(vgrad(-23, 23, shade(a, 0.3), a), 2, e);
    for (const j of [-1, 1]) { rr(j * 17 - 13, -11, 26, 28, 4); fs(vgrad(-11, 17, shade(a, 0.45), shade(a, 0.1)), 1.4, shade(a, -0.3)); }
    rr(-37, -26, 74, 7, 3.5); fs(L ? dpBrass(-26, -19) : b, 1.4, L ? DP_INK : e);
    if (L) line(-34, 20, 34, 20, 2.5, '#e9c06a');
    dpMedal(c, 0, 3, 7, L);
  },
  // Clock: a brass bezel from Rare up, the hours marked, the badge under the hands
  10(c, v, L) {
    const { a, b, edge: e } = c;
    circ(0, 0, 30, L ? dpBrass(-30, 30, -20, 20) : vgrad(-30, 30, shade(b, 0.2), b), 3, L ? DP_INK : '#985626');
    circ(0, 0, 24, vgrad(-24, 24, '#fffdf6', c.pale), 2.5, e);
    for (let j = 0; j < 12; j++) { ctx.save(); ctx.rotate(j * Math.PI / 6); line(0, -21, 0, j % 3 ? -18.5 : -16, j % 3 ? 1.4 : 2.6, e); ctx.restore(); }
    emblem(c, 0, 10, 6.5);
    line(0, 0, -9, -6, 3, e); line(0, 0, 11, -11, 2.2, e); circ(0, 0, 3, L ? '#f0cf7a' : a, 1, e);
    if (L === 2) dpGloss(-10, -12, 7, 3.5, 0.6);
  }
};

// The wall's pattern, one of three by set (stripes, trellis, damask), in quiet white so food stays clear.
function dpWallPattern(c, x0, y0, w, h, k, L, swatch = false) {
  const kind = c.id % 3, step = 72 * k;
  ctx.save();
  // the shop's swatch is small, so its pattern is drawn stronger
  const W = a => swatch ? Math.min(1, a * 2.2) : a;
  if (kind === 0) {
    for (let x = Math.floor(x0 / step) * step; x < x0 + w + step; x += step) {
      ctx.fillStyle = `rgba(255,255,255,${W(.26)})`; ctx.fillRect(x, y0, step * 0.42, h);
      line(x + step * 0.6, y0, x + step * 0.6, y0 + h, 1.6 * k + 0.4, L ? 'rgba(214,168,80,.55)' : shade(c.a, 0.2) + '55');
      line(x + step * 0.68, y0, x + step * 0.68, y0 + h, 1 * k + 0.3, 'rgba(255,255,255,.45)');
    }
  } else if (kind === 1) {
    // a trellis: two families of diagonals s apart; they cross every s/2, where a little dot sits
    const s = 48 * k, dot = L ? 'rgba(220,175,90,.6)' : shade(c.a, 0.25) + '88';
    ctx.lineWidth = 2 * k + 0.3; ctx.strokeStyle = `rgba(255,255,255,${W(.42)})`;
    for (let n = Math.floor((x0 - h) / s); n * s < x0 + w; n++) { ctx.beginPath(); ctx.moveTo(n * s, y0); ctx.lineTo(n * s + h, y0 + h); ctx.stroke(); }
    for (let m = Math.floor(x0 / s); m * s < x0 + w + h; m++) { ctx.beginPath(); ctx.moveTo(m * s, y0); ctx.lineTo(m * s - h, y0 + h); ctx.stroke(); }
    for (let p = Math.floor(2 * x0 / s) - 1; p * s / 2 < x0 + w + s; p++) for (let q = 0; q * s / 2 < h + s; q++) if ((p + q) % 2 === 0) circ(p * s / 2, y0 + q * s / 2, 2.6 * k + 0.6, dot, 0);
  } else {
    const sy = 66 * k;
    for (let j = 0, y = y0 + sy * 0.45; y < y0 + h + sy; j++, y += sy) for (let x = Math.floor(x0 / step) * step + (j % 2) * step / 2; x < x0 + w + step; x += step)
      lxDamask(x, y, 0.85 * k, `rgba(255,255,255,${W(.4)})`);
  }
  ctx.restore();
}

/* ---------- swapping the old pieces for these ---------- */
{ const pa = pieceArt;
  pieceArt = function (c, slot, x, y, k = 1, variant = 0) {
    const f = c && !luxeOf(c) && DECOR_PLUS[slot];
    if (!f) return pa.apply(this, arguments);
    if (c.sheen && !GOLD_SHEEN) { withGold(true, () => pieceArt(c, slot, x, y, k, variant), c.sheen); return; }
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    f(c, variant, c.prestige ? 2 : decorRank(c));
    if (c.sheen) { // the Mythic sets' sparkles, as before
      GOLD_SHEEN = null;
      const [fc, e2] = { diamond: ['#ffffff', '#3f8fc0'], platinum: ['#ffffff', '#5d6f88'], crystal: ['#fff6ff', '#a45cc0'] }[c.sheen] || ['#fffbe0', '#c98a00'];
      for (const [u, v, q] of goldStars(slot)) { starPath(u, v, q, 4, 0.35); fs(fc, 1.2, e2); }
    }
    ctx.restore();
  };
}
// The kitchen wall: the pattern across it, with no badges (the pieces carry them)
{ const bw = boutiqueWall;
  boutiqueWall = function (c) {
    if (!c || luxeOf(c)) return bw(c);
    const L = c.prestige ? 2 : decorRank(c);
    dpWallPattern(c, VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 257 - VY0, 1, L);
  };
}
// The service counter: panels with a thin frame and a rail; a medallion every third panel
{ const bc = boutiqueCounter;
  boutiqueCounter = function (c) {
    if (!c || luxeOf(c) || c.gold) return bc(c);
    const L = c.prestige ? 2 : decorRank(c);
    ctx.save();
    for (let i = Math.floor(VX0 / 96); i < VX1 / 96; i++) {
      const x = i * 96 + 48;
      rr(x - 42, 323, 84, 25, 5); fs('rgba(255,255,255,.16)', 1.5, 'rgba(255,255,255,.45)');
      if (i % 3 === 1) dpMedal(c, x, 335, 8, L);
    }
    if (L) { line(VX0, 320.5, VX1, 320.5, 2.5, 'rgba(233,192,106,.9)'); }
    // the worktop keeps a faint pattern, as before
    ctx.globalAlpha = 0.1;
    for (let i = Math.floor(VX0 / 96); i < VX1 / 96; i++) { const x = i * 96 + 48; for (let y = 393; y < VY1; y += 64) { rr(x - 46, y - 30, 92, 60, 9); fs(c.pale, 2, c.edge); } }
    ctx.restore();
  };
}

/* ---------- the collection book: each everyday set's grade on its card (Common, Rare, Epic) ---------- */
// c.rank stays for the top sets only (it means "draws its own pieces" elsewhere); the grade is just the label.
const GRADE_COL = [['#9cc9a8', '#5e9a72', '#2f6a45'], ['#8cc4f2', '#4a8fd6', '#1f4f8a'], ['#f4a0cf', '#cf5aa0', '#7a1f5e']];
// the tag's drawn width at scale k (the set page lines its count up beside it)
function gradeTagW(c, k = 1) { const f = Math.max(18, TY.min / k); ctx.font = `700 ${f}px ${FONT}`; return k * Math.max(96, ctx.measureText(DECOR_RANKS[decorRank(c)]).width + 24); }
function gradeTag(c, x, y, k = 1) {
  const g = decorRank(c), [t, m, e] = GRADE_COL[g], label = DECOR_RANKS[g];
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const f = Math.max(18, TY.min / k); ctx.font = `700 ${f}px ${FONT}`; const w = Math.max(96, ctx.measureText(label).width + 24), h = f + 10;
  rr(-w / 2, -h / 2, w, h, h / 2); fs(vgrad(-h / 2, h / 2, t, m), 2.5, e);
  rr(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.38, h * 0.19); fs('rgba(255,255,255,.35)', 0);
  txt(label, 0, -1, f, '#ffffff', 'center', 700, true, e);
  ctx.restore();
}

/* ---------- finishing an everyday set: its own card, and a sticker for each grade (Dec 18) ---------- */
// The Premium, Legendary and Mythic sets already get a card (zm_luxe.js); now every set does, in its grade's
// colours, saying how many more sets of that grade are left for the grade's sticker.
const GRADE_STICKER = ['grade_common', 'grade_rare', 'grade_epic'];
const gradeSets = g => collections.filter(c => !c.rank && decorRank(c) === g);
const gradeDone = g => gradeSets(g).filter(c => setCount(c) === 10).length;
// a cut gem in the grade's colours with a little star: the grade stickers and nothing else
function gradeGem(g, x, y, r) {
  const [t, m, e] = GRADE_COL[g];
  ctx.save(); ctx.translate(x, y);
  const top = [[-0.62, -0.38], [-0.3, -0.72], [0.3, -0.72], [0.62, -0.38]], tip = [0, 0.82];
  ctx.beginPath(); ctx.moveTo(-0.62 * r, -0.38 * r); for (const [u, v] of top) ctx.lineTo(u * r, v * r); ctx.lineTo(tip[0] * r, tip[1] * r); ctx.closePath();
  fs(vgrad(-0.72 * r, 0.82 * r, t, m), Math.max(1.5, r * 0.07), e);
  line(-0.62 * r, -0.38 * r, 0.62 * r, -0.38 * r, Math.max(1, r * 0.04), 'rgba(255,255,255,.7)');
  for (const u of [-0.3, 0.3]) line(u * r, -0.72 * r, u * 0.5 * r, -0.38 * r, Math.max(1, r * 0.03), 'rgba(255,255,255,.5)');
  for (const u of [-0.62, -0.15, 0.15, 0.62]) line(u * 0.5 * r, -0.38 * r, 0, 0.82 * r, Math.max(1, r * 0.03), 'rgba(0,0,0,.12)');
  ctx.save(); ctx.translate(0, -0.08 * r); starPath(0, 0, r * 0.26, 5, 0.5); fs('#ffffff', 0); ctx.restore();
  ctx.restore();
}
STICKERS.push(
  { id: 'grade_common', name: 'Common collector', how: 'Finish every Common decor set', bg: '#dcf2e2', draw: r => gradeGem(0, 0, r * 0.08, r * 0.95) },
  { id: 'grade_rare', name: 'Rare collector', how: 'Finish every Rare decor set', bg: '#dcebfb', draw: r => gradeGem(1, 0, r * 0.08, r * 0.95) },
  { id: 'grade_epic', name: 'Epic collector', how: 'Finish every Epic decor set', bg: '#fbe0f0', draw: r => gradeGem(2, 0, r * 0.08, r * 0.95) });
for (const id of GRADE_STICKER) DIAMOND_SKIP.add(id); // so the Diamond set's goal doesn't move for chefs close to it
// also for chefs who finished a grade before these stickers existed: checked when the decor shop opens
function gradeCheck() { for (let g = 0; g < 3; g++) if (gradeSets(g).every(c => setCount(c) === 10)) award(GRADE_STICKER[g]); }
{ const en = screens.boutique.enter; screens.boutique.enter = function (...a) { const r = en?.apply(this, a); gradeCheck(); return r; }; }
{ const dc = decorCommit;
  decorCommit = function (action) {
    const c = collections[decorStore.set], had = c ? setCount(c) : 0, ok = dc(action);
    if (ok && (action === 'buy' && had === 9 || action === 'buyall') && c && !c.rank && setCount(c) === 10) {
      gradeCheck();
      if (screenName === 'boutique') {
        const shop = decorStore.id, g = decorRank(c);
        navBought = { party: c, grade: g, done: gradeDone(g), all: gradeSets(g).length, shop, t: T, equipped: () => fittedPieces(shop).every((n, i) => i > 9 || n === c.id) };
        if (!S().reduceMotion) burst(500, 200, 50, { shape: 'star', colors: [...GRADE_COL[g].slice(0, 2), '#ffe6a0', '#ffffff'], speed: 480, g: 380, size: 12, life: 1.6 });
      }
    }
    return ok;
  };
}
{ const db = drawBought;
  drawBought = function () {
    const b = navBought;
    if (!b?.party || b.party.rank) return db();
    const c = b.party, g = b.grade, [, m, e] = GRADE_COL[g], k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, (T - b.t) * 2.5));
    dim(); ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
    // the frame: brass from Rare up, the grade's colour on Common; the set's own wallpaper across the top
    rr(150, 52, 700, 530, 34); fs(g ? dpBrass(52, 582, 150, 850) : vgrad(52, 582, GRADE_COL[0][0], m), 5, g ? DP_INK : e);
    rr(164, 66, 672, 502, 26); fs('#fffaf0', 2, g ? '#d9a74a' : m);
    ctx.save(); rr(164, 66, 672, 502, 26); ctx.clip();
    ctx.fillStyle = vgrad(66, 92, shade(c.a, 0.5), shade(c.a, 0.3)); ctx.fillRect(164, 66, 672, 26); dpWallPattern(c, 164, 66, 672, 26, 0.7, g, true);
    line(164, 92, 836, 92, 2.5, g ? '#e2b55a' : shade(c.a, -0.1)); ctx.restore();
    goldSweep(150, 52, 700, 530, 34);
    gradeTag(c, 500, 66, 1.2);
    fittedLabel(c.name + ' café!', 500, 122, 600, 44, shade(c.edge, -0.15), 700);
    const left = b.all - b.done;
    fittedLabel(left ? 'Set complete! ' + left + ' more ' + DECOR_RANKS[g] + ' set' + (left > 1 ? 's' : '') + ' for the ' + DECOR_RANKS[g] + ' sticker' : 'Every ' + DECOR_RANKS[g] + ' set is yours! New sticker', 500, 160, 640, 22, left ? '#8a5a4a' : e, 700);
    const room = shopRoom(b.shop); room.splice(5, 11, ...pieces.map(() => c.id));
    roomPreview(b.shop, room, 216, 182, 568);
    if (g === 2) goldTwinkle([[230, 196, 8], [770, 196, 8], [500, 420, 7]]);
    fittedLabel(b.equipped() ? 'It\'s up in ' + SHOP_NAME(b.shop) + ' now' : 'Every piece is yours, plus the bonus clock', 500, 458, 600, 22, '#207355', 700);
    navBoughtTargets().forEach(navBtn);
    ctx.restore();
  };
}
