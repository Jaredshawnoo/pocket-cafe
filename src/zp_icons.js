/* =====================================================================
   ICONS (STYLE-GUIDE 3): "Simple glyphs" (Jared's pick, Dec 17 2026: icons v2, direction D).
   Every UI icon is one simple rounded shape in one colour: white on a coloured button, soft brown (ICON_BROWN) anywhere
   else and on the light Settings / Leaderboard buttons. Details (a book's star, a bag's coin, a keyhole, the gear's hole)
   are cut out in the colour behind the icon. Coin, star, heart and trophy keep their own colours (flat, no outline).
   - ICON_GEO: each icon's shape in a 48-unit box centred on (0, 0), a list of parts
     { k: 'main' | 'detail' | 'line', c: colour (used by the coloured ones), p: path, w: line width, cut: a cut-out line }.
   - iconPaint(id) paints one at the current transform; iconAt(id, x, y, box) at a size; glyph() fits button pictures.
   - The old icon functions keep their signatures and draw these (coinIcon, lockIcon, homeIcon...), except inside a
     kitchen scene (BTN_LBL false), where kitchen art keeps its own look.
   - ICON_TINT is the button behind an icon (set by glyph(), soft(col) and drawHud); without it an icon is "off a button".
   - iconic() / soft() still give the remaining small drawings (chips, map circles, tags, medals) the icon treatment:
     one thin tinted stroke and flat fills (fs/glow/gloss in c_art.js).
   Food, dish and kitchen pictures are not icons and are never wrapped.
   ===================================================================== */
function iconic(fn, tintArg = -1) {
  return function (...a) {
    if (!BTN_LBL) return fn.apply(this, a);
    const on = ICON_ON, tint = ICON_TINT; ICON_ON = on + 1;
    if (tintArg >= 0 && typeof a[tintArg] === 'string') ICON_TINT = a[tintArg];
    try { return fn.apply(this, a); } finally { ICON_ON = on; ICON_TINT = tint; }
  };
}
cardIcon = iconic(cardIcon, 3); showPlayIcon = iconic(showPlayIcon); boostIcon = iconic(boostIcon);
diffTag = iconic(diffTag); diffBadge = iconic(diffBadge); diffBonusPill = iconic(diffBonusPill); lvMedal = iconic(lvMedal);

/* ---------- the icon shapes and their one painter ---------- */
const IG = (k, c, p, w, cut = 0) => ({ k, c, p, w, cut }); // cut: a line drawn as a cut-out (a check mark, a plus)
const IGpoly = pts => () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
const IGcirc = (x, y, r) => () => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
const IGrr = (x, y, w, h, r) => () => rr(x, y, w, h, r);
const ICON_GEO = {
  coin: { keep: 1, parts: [IG('main', '#ffc93a', IGcirc(0, 0, 21)), IG('line', '#ffe58a', () => { ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, TAU); }, 2.5), IG('detail', '#fff4c0', () => starPath(0, 0.5, 8, 5, 0.5))] },
  star: { keep: 1, parts: [IG('main', '#ffd23d', () => starPath(0, 2, 23, 5, 0.52))] },
  starOff: { keep: 1, parts: [IG('main', '#e8ddd5', () => starPath(0, 2, 23, 5, 0.52))] },
  lock: { parts: [IG('line', 'T:#8a7a74', () => { ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-10, -9); ctx.arc(0, -9, 10, Math.PI, 0); ctx.lineTo(10, -2); }, 6),
    IG('main', '#c9b9b2', IGrr(-16, -4, 32, 25, 7)), IG('detail', '#6a5a54', () => { ctx.beginPath(); ctx.arc(0, 6, 4.4, 0, TAU); ctx.rect(-2, 7, 4, 7); })] },
  heart: { keep: 1, parts: [IG('main', '#ff5a7a', () => heartPath(0, 7, 19))] },
  heartOff: { keep: 1, parts: [IG('main', '#f1e2e6', () => heartPath(0, 7, 19))] },
  trophy: { keep: 1, parts: [IG('line', '#e8a828', () => { ctx.beginPath(); ctx.arc(-14, -9, 7.5, Math.PI * 0.5, Math.PI * 1.5); ctx.moveTo(14, -16.5); ctx.arc(14, -9, 7.5, -Math.PI * 0.5, Math.PI * 0.5); }, 4),
    IG('main', '#e8a828', IGrr(-4, 6, 8, 10, 2)), IG('main', '#c98a2a', IGrr(-12, 14, 24, 8, 3)),
    IG('main', '#ffd23d', () => { ctx.beginPath(); ctx.moveTo(-15, -19); ctx.lineTo(15, -19); ctx.quadraticCurveTo(15, 8, 0, 9); ctx.quadraticCurveTo(-15, 8, -15, -19); ctx.closePath(); }),
    IG('detail', '#fff4c0', () => starPath(0, -7, 6.5, 5, 0.5))] },
  map: { parts: [IG('main', '#fffaf0', IGpoly([[-22, -14], [-8, -20], [8, -14], [22, -20], [22, 14], [8, 20], [-8, 14], [-22, 20]])),
    IG('detail', '#e2c8b4', () => { ctx.beginPath(); ctx.rect(-9.6, -19, 3.2, 33); ctx.rect(6.4, -14, 3.2, 33); }),
    IG('detail', '#ff5a6a', () => { ctx.beginPath(); ctx.moveTo(14, 8); ctx.quadraticCurveTo(7, -1, 14, -9); ctx.quadraticCurveTo(21, -1, 14, 8); ctx.closePath(); }),
    IG('detail', '#ff9a7a', () => { ctx.beginPath(); [[-16, 9], [-1, 2]].forEach(([x, y]) => { ctx.moveTo(x + 2.8, y); ctx.arc(x, y, 2.8, 0, TAU); }); })] },
  book: { parts: [IG('main', '#ffffff', IGrr(-17, -22, 34, 44, 6)), IG('detail', '#e2d6ff', IGrr(-10.5, -18, 3, 36, 1.5)),
    IG('detail', '#ffd23d', () => starPath(4, -4, 9, 5, 0.5)), IG('detail', '#ff8fb3', IGrr(-3, 11, 15, 4.5, 2.2))] },
  home: { parts: [IG('main', '#ffffff', IGrr(9, -20, 7, 12, 2)), IG('main', '#ffffff', IGpoly([[-16, -3], [0, -18], [16, -3], [16, 20], [-16, 20]])),
    IG('line', 'T:#ff8a6a', () => { ctx.beginPath(); ctx.moveTo(-21, -2); ctx.lineTo(0, -21); ctx.lineTo(21, -2); }, 5.5), IG('detail', 'T:#ff8a6a', IGrr(-5, 6, 10, 14, 4))] },
  shop: { parts: [IG('line', '#ffffff', () => { ctx.beginPath(); ctx.arc(0, -8, 9, Math.PI, 0); }, 4.5), IG('main', '#ffffff', () => { ctx.beginPath(); ctx.moveTo(-17, -8); ctx.lineTo(17, -8); ctx.lineTo(19, 18); ctx.quadraticCurveTo(19, 22, 15, 22); ctx.lineTo(-15, 22); ctx.quadraticCurveTo(-19, 22, -19, 18); ctx.closePath(); }),
    IG('detail', '#ffcf3d', IGcirc(0, 8, 7.5)), IG('detail', '#fff1a8', () => starPath(0, 8.4, 3.6, 5, 0.5))] },
  street: { parts: [IG('main', '#ffffff', IGrr(-19, 1, 38, 20, 4)), IG('detail', 'T:#ff8a6a', IGrr(-5, 8, 10, 13, 3)),
    IG('main', '#ffd23d', () => { ctx.beginPath(); for (let i = 0; i < 4; i++) { const x = -21 + i * 10.5; ctx.moveTo(x, -16); ctx.lineTo(x + 10.5, -16); ctx.lineTo(x + 10.5, -6); ctx.arc(x + 5.25, -6, 5.25, 0, Math.PI); ctx.closePath(); } })] },
  play: { round: 1, parts: [IG('main', '#ffffff', IGpoly([[-12, -18], [18, 0], [-12, 18]]))] },
  // retry: a ring open at the top, its arrowhead at the end pointing round (clockwise) into the gap
  retry: { parts: [IG('line', '#ffffff', () => { ctx.beginPath(); ctx.arc(0, 3, 15, -Math.PI * 0.22, Math.PI * 1.3); }, 6),
    IG('main', '#ffffff', () => { const a = Math.PI * 1.3, px = 15 * Math.cos(a), py = 3 + 15 * Math.sin(a), dx = -Math.sin(a), dy = Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
      IGpoly([[px + dx * 9, py + dy * 9], [px - dx * 2 + nx * 7.5, py - dy * 2 + ny * 7.5], [px - dx * 2 - nx * 7.5, py - dy * 2 - ny * 7.5]])(); })], round: 1 },
  wifi: { parts: [IG('line', 'T:#6fb4ff', () => { ctx.beginPath(); for (const r of [9, 18, 27]) { ctx.moveTo(Math.cos(-Math.PI * 0.78) * r, 14 + Math.sin(-Math.PI * 0.78) * r); ctx.arc(0, 14, r, -Math.PI * 0.78, -Math.PI * 0.22); } }, 5.5), IG('main', 'T:#6fb4ff', IGcirc(0, 14, 4.5))] },
  cloud: { parts: [IG('main', '#8fc3ff', () => { ctx.beginPath(); ctx.arc(-11, 4, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(0, -4, 13, Math.PI, 0); ctx.arc(12, 3, 11, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); }),
    IG('line', '#ffffff', () => { ctx.beginPath(); ctx.moveTo(-6, 3); ctx.lineTo(-1, 8); ctx.lineTo(8, -2); }, 4, 1)] },
  house: { parts: [IG('main', '#fff4e2', IGrr(-14, -3, 28, 22, 3)), IG('main', '#ff8a6a', IGpoly([[-20, -1], [0, -19], [20, -1]])), IG('detail', '#ffc23d', IGrr(-4, 6, 8, 13, 2))] },
  shield: { parts: [IG('main', '#4fcf9a', () => { ctx.beginPath(); ctx.moveTo(0, -21); ctx.quadraticCurveTo(13, -13, 19, -15); ctx.quadraticCurveTo(19, 9, 0, 22); ctx.quadraticCurveTo(-19, 9, -19, -15); ctx.quadraticCurveTo(-13, -13, 0, -21); ctx.closePath(); }),
    IG('detail', '#ffffff', () => starPath(0, 0, 8, 5, 0.5))] },
  album: { parts: [IG('main', '#ffd0dc', () => { ctx.save(); ctx.rotate(-0.16); rr(-20, -18, 28, 34, 4); ctx.restore(); }),
    IG('main', '#ffffff', () => { ctx.save(); ctx.rotate(0.12); rr(-8, -17, 28, 34, 4); ctx.restore(); }),
    IG('detail', '#9fd6ff', () => { ctx.save(); ctx.rotate(0.12); rr(-4, -13, 20, 18, 2); ctx.restore(); }), IG('detail', '#ff8a5a', () => { ctx.save(); ctx.rotate(0.12); ctx.beginPath(); ctx.arc(9, -7, 3.6, 0, TAU); ctx.restore(); })] },
  hanger: { parts: [IG('line', 'T:#9a7a6a', () => { ctx.beginPath(); ctx.moveTo(-21, 14); ctx.lineTo(0, -1); ctx.lineTo(21, 14); ctx.closePath(); ctx.moveTo(0, -1); ctx.lineTo(0, -7); ctx.arc(4, -11, 4.5, Math.PI * 0.75, Math.PI * 2.2); }, 4.5)] },
  pause: { parts: [IG('main', '#ffffff', IGrr(-14, -18, 10, 36, 4.5)), IG('main', '#ffffff', IGrr(4, -18, 10, 36, 4.5))] },
  back: { parts: [IG('line', '#ffffff', () => { ctx.beginPath(); ctx.moveTo(8, -19); ctx.lineTo(-10, 0); ctx.lineTo(8, 19); }, 7.5)] },
  hint: { parts: [IG('main', '#fff6c8', () => { ctx.beginPath(); ctx.arc(0, -5, 14.5, Math.PI * 0.78, Math.PI * 2.22); ctx.lineTo(6, 9); ctx.lineTo(-6, 9); ctx.closePath(); }),
    IG('main', '#ffffff', IGrr(-7, 11, 14, 5, 2.5)), IG('main', '#ffffff', IGrr(-5, 17.5, 10, 4, 2)),
    IG('line', '#f0a020', () => { ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-2.5, -8); ctx.lineTo(2.5, -3); ctx.lineTo(6, -8); }, 3, 1)] },
  gear: { parts: [IG('main', '#c49a84', () => { ctx.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU, t = Math.floor(i / 2) % 2, r = t ? 21.5 : 16; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }),
    IG('detail', '#fff8ee', IGcirc(0, 0, 7))] },
  plus: { parts: [IG('main', '#ffffff', IGcirc(0, 0, 21)), IG('line', '#ffb020', () => { ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9); }, 5.5, 1)] },
  // the Settings toggles
  music: { parts: [IG('main', '#ffffff', () => { ctx.beginPath(); ctx.ellipse(-6, 13, 8.5, 6.5, -0.35, 0, TAU); }), IG('main', '#ffffff', IGrr(0.5, -19, 5, 32, 2.5)),
    IG('main', '#ffffff', () => { ctx.beginPath(); ctx.moveTo(3, -19); ctx.bezierCurveTo(16, -14, 18, -6, 12, 2); ctx.quadraticCurveTo(12, -7, 3, -9); ctx.closePath(); })] },
  sound: { parts: [IG('main', '#ffffff', IGpoly([[-19, -6], [-10, -6], [0, -16], [0, 16], [-10, 6], [-19, 6]])),
    IG('line', '#ffffff', () => { ctx.beginPath(); ctx.arc(2, 0, 8, -Math.PI * 0.3, Math.PI * 0.3); ctx.moveTo(2 + 15 * Math.cos(-Math.PI * 0.3), 15 * Math.sin(-Math.PI * 0.3)); ctx.arc(2, 0, 15, -Math.PI * 0.3, Math.PI * 0.3); }, 4)], round: 1 },
  hand: { parts: [IG('main', '#ffffff', IGrr(-12, -3, 22, 24, 8)), IG('main', '#ffffff', IGrr(-12, -15, 5.5, 18, 2.75)), IG('main', '#ffffff', IGrr(-5.5, -20, 5.5, 22, 2.75)),
    IG('main', '#ffffff', IGrr(1, -19, 5.5, 21, 2.75)), IG('main', '#ffffff', () => { ctx.save(); ctx.translate(10, 6); ctx.rotate(0.7); rr(-2.75, -12, 5.5, 14, 2.75); ctx.restore(); })] },
};
const ICON_BROWN = '#8a5a4a', ICON_CREAM = '#fff3e8';
const ICON_LIGHT = '#c98b6a'; // the tint the light round buttons (Settings, Leaderboard) pass: their icons are drawn as off a button
/* B · Bold cartoon (?icons=b, for comparison): the same shapes with thick dark INK outlines, chunky stronger colours,
   dark lines on the details and one shine. A colour 'T' (or 'T:#hex') is the button behind, a shade darker. */
const ICON_SHINE = { coin: [-8, -10], star: [-5, -6], heart: [-8, -6], trophy: [-7, -13], shield: [-7, -12], cloud: [-5, -8], hint: [-6, -11], book: [-1, -16], lock: [-8, 1], gear: [-8, -9], plus: [-8, -10] };
function iconCol(c, onBtn) {
  if (typeof c !== 'string' || c[0] !== 'T') return c;
  return onBtn && /^#[0-9a-f]{6}$/i.test(ICON_TINT || '') ? shade(ICON_TINT, -0.28) : c.split(':')[1] || ICON_BROWN;
}
function iconPaintBold(id) {
  const ic = ICON_GEO[id], onBtn = !!ICON_TINT && ICON_TINT !== ICON_LIGHT, g = ctx, P = ic.parts;
  const bold = c => /^#[0-9a-f]{6}$/i.test(c) && hexRGB(c).reduce((a, v) => a + v, 0) < 700 ? mixHex(c, shade(c, -0.12), 0.5) : c;
  const path = pt => pt.p(), cap = () => { g.lineCap = 'round'; g.lineJoin = 'round'; };
  const stroke = (pt, col, w) => { path(pt); g.lineWidth = w; g.strokeStyle = col; cap(); g.stroke(); };
  const fill = (pt, col) => { path(pt); g.fillStyle = col; g.fill(); if (ic.round) { g.lineWidth = 5; g.strokeStyle = col; cap(); g.stroke(); } };
  g.save();
  P.forEach(pt => stroke(pt, INK, pt.k === 'line' ? pt.w + 6 : 7)); // the outline under everything
  P.forEach(pt => { const c = bold(iconCol(pt.c, onBtn)); pt.k === 'line' ? stroke(pt, c, pt.w) : fill(pt, c); });
  P.forEach(pt => { if (pt.k === 'detail') stroke(pt, INK, 2.2); });
  const sh = ICON_SHINE[id]; if (sh) { g.globalAlpha *= 0.8; g.beginPath(); g.ellipse(sh[0], sh[1], 4.6, 2.6, -0.5, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); }
  g.restore();
}
// Paint icon id at the current transform (its 48-unit box centred on 0, 0).
function iconPaint(id) {
  const ic = ICON_GEO[id]; if (!ic) return;
  if (ICON_STYLE === 'b') return iconPaintBold(id);
  const onBtn = !!ICON_TINT && ICON_TINT !== ICON_LIGHT, g = ctx;
  const ink = onBtn ? '#ffffff' : ICON_BROWN, hole = onBtn ? ICON_TINT : ICON_CREAM;
  const fill = (pt, col) => { pt.p(); g.fillStyle = col; g.fill(); if (ic.round) { g.lineWidth = 5; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); } };
  const stroke = (pt, col) => { pt.p(); g.lineWidth = pt.w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  g.save();
  for (const pt of ic.parts) {
    // the coloured ones (coin, star, heart, trophy) get a thin rim of their own darker shade, so they still read on a
    // yellow or orange button (prices, Challenge)
    if (ic.keep) { if (pt.k === 'line') stroke(pt, pt.c); else { fill(pt, pt.k === 'detail' ? shade(pt.c, 0.35) : pt.c); if (pt.k === 'main') { pt.p(); g.lineWidth = 2.2; g.strokeStyle = shade(pt.c, -0.3); g.lineJoin = 'round'; g.stroke(); } } }
    else pt.k === 'line' ? stroke(pt, pt.cut ? hole : ink) : fill(pt, pt.k === 'detail' ? hole : ink);
  }
  g.restore();
}
// Draw icon id centred at (x, y) so its 48-unit box is `box` units.
function iconAt(id, x, y, box) { ctx.save(); ctx.translate(x, y); ctx.scale(box / 48, box / 48); iconPaint(id); ctx.restore(); }
// The icon functions keep their signatures (and draw as before inside a kitchen scene).
coinIcon = (o => function (x, y, r = 16) { return BTN_LBL ? iconAt('coin', x, y, r * 2.1) : o.apply(this, arguments); })(coinIcon);
starIcon = (o => function (x, y, r, on) { return BTN_LBL ? iconAt(on ? 'star' : 'starOff', x, y, r * 2.1) : o.apply(this, arguments); })(starIcon);
lockIcon = (o => function (x, y, k = 1) { return BTN_LBL ? iconAt('lock', x, y - 2 * k, 40 * k) : o.apply(this, arguments); })(lockIcon);
heartIcon = (o => function (x, y, s, full) { return BTN_LBL ? iconAt(full ? 'heart' : 'heartOff', x, y - 0.33 * s, 2.4 * s) : o.apply(this, arguments); })(heartIcon);
trophyIcon = (o => function (x, y, k = 1) { return BTN_LBL ? iconAt('trophy', x, y + 3 * k, 50 * k) : o.apply(this, arguments); })(trophyIcon);
mapIcon = (o => function (x, y, s) { return BTN_LBL ? iconAt('map', x, y, s * 1.2) : o.apply(this, arguments); })(mapIcon);
bookIcon = (o => function (x, y) { return BTN_LBL ? iconAt('book', x, y, 52) : o.apply(this, arguments); })(bookIcon);
homeIcon = (o => function (x, y, col, k = 1) { return BTN_LBL ? iconAt('home', x, y, 58 * k) : o.apply(this, arguments); })(homeIcon);
shopIcon = (o => function (x, y, col, k = 1) { return BTN_LBL ? iconAt('shop', x, y + 3 * k, 54 * k) : o.apply(this, arguments); })(shopIcon);
playIcon = (o => function (x, y, s) { return BTN_LBL ? iconAt('play', x + s * 0.05, y, s * 1.15) : o.apply(this, arguments); })(playIcon);
retryIcon = (o => function (x, y, s) { return BTN_LBL ? iconAt('retry', x, y, s * 1.35) : o.apply(this, arguments); })(retryIcon);
wifiIcon = (o => function (x, y, k = 1) { return BTN_LBL ? iconAt('wifi', x, y - 2 * k, 62 * k) : o.apply(this, arguments); })(wifiIcon);
cloudIcon = (o => function (x, y, r, col, mark) { return BTN_LBL && (!mark || mark === 'check') ? iconAt('cloud', x, y, 2.2 * r) : soft(() => o.apply(this, arguments)); })(cloudIcon);
deviceIcon = (o => function (x, y, r) { return BTN_LBL ? iconAt('house', x, y, 1.9 * r) : o.apply(this, arguments); })(deviceIcon);
shieldIcon = (o => function (x, y, k = 1) { return BTN_LBL ? iconAt('shield', x, y, 46 * k) : o.apply(this, arguments); })(shieldIcon);
albumIcon = (o => function (x, y, s) { return BTN_LBL ? iconAt('album', x, y, 52 * s) : o.apply(this, arguments); })(albumIcon);
hangerIcon = (o => function (x, y, s) { return BTN_LBL ? iconAt('hanger', x, y, 40 * s) : o.apply(this, arguments); })(hangerIcon);
navCloud = (o => function (x, y, k = 1) { return BTN_LBL ? iconAt('cloud', x, y, 46 * k) : o.apply(this, arguments); })(navCloud);

// soft(fn, tint): draws fn as an icon (one stroke weight, tinted outlines, soft fills); used for chips, map circles and
// the Settings toggles' little pictures.
function soft(fn, tint = null) {
  if (!BTN_LBL) return fn();
  const on = ICON_ON, t = ICON_TINT; ICON_ON = on + 1; if (tint) ICON_TINT = tint;
  try { return fn(); } finally { ICON_ON = on; ICON_TINT = t; }
}

/* ---------- glyphs: the pictures on buttons, at one visual size ----------
   glyph(id, x, y, box, col) draws a glyph so its ink fits box units (its longer side, times GLYPH_K for shapes that look
   bigger or smaller than their box), centred on (x, y) by its ink, plus GLYPH_NUDGE (a fraction of box) where the eye
   wants it: a play triangle sits a little right of its box. Each glyph's ink box is measured once, offscreen.
   HUD_GLYPH: the corner buttons (100-unit button, so the 48-unit box of STYLE-GUIDE 3 plus 2 for the rim);
   CARD_GLYPH: the pause and results cards' square buttons; TITLE_GLYPH: the title's four big buttons. */
const HUD_GLYPH = 50, CARD_GLYPH = 40, TITLE_GLYPH = 40;
const GLYPHS = {};
for (const [g, id] of [['back', 'back'], ['home', 'home'], ['shop', 'shop'], ['book', 'book'], ['map', 'map'], ['play', 'play'], ['retry', 'retry'], ['trophy', 'trophy'],
  ['wifi', 'wifi'], ['street', 'street'], ['pause', 'pause'], ['help', 'hint'], ['gear', 'gear'], ['music', 'music'], ['sound', 'sound'], ['hand', 'hand'], ['plus', 'plus']])
  GLYPHS[g] = () => iconPaint(id);
const GLYPH_K = { pause: 0.86, back: 0.86, help: 1, play: 0.9, gear: 0.94, wifi: 0.94, map: 1.04 }, GLYPH_NUDGE = { play: [0.06, 0] };
const glyphInk = {};
function glyphBounds(id, col) {
  const k = 4, S0 = 120, c = document.createElement('canvas'); c.width = c.height = S0 * k;
  const g = c.getContext('2d'); g.scale(k, k); g.translate(S0 / 2, S0 / 2);
  withCtx(g, () => soft(() => GLYPHS[id](col), col));
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return { x0: -20, y0: -20, x1: 20, y1: 20 };
  return { x0: x0 / k - S0 / 2, y0: y0 / k - S0 / 2, x1: (x1 + 1) / k - S0 / 2, y1: (y1 + 1) / k - S0 / 2 };
}
function glyph(id, x, y, box, col) {
  if (!BTN_LBL) return; // never inside a kitchen scene
  const b = glyphInk[id] || (glyphInk[id] = glyphBounds(id, col)), s = box * (GLYPH_K[id] || 1) / Math.max(b.x1 - b.x0, b.y1 - b.y0), n = GLYPH_NUDGE[id] || [0, 0];
  ctx.save(); ctx.translate(x + n[0] * box, y + n[1] * box); ctx.scale(s, s); ctx.translate(-(b.x0 + b.x1) / 2, -(b.y0 + b.y1) / 2);
  soft(() => GLYPHS[id](col), col); ctx.restore();
}

// Kitchen scenes keep their own look (bakery reference): the snack stand and a Café Town shift draw with BTN_LBL off,
// like screens.play (whose cards on top, and Kitchen Clash's bar and cards, still follow the button style).
{ const d = screens.snack.draw; screens.snack.draw = function () { BTN_LBL = false; try { d.call(this); } finally { BTN_LBL = true; } }; }
{ const d = drawTownCook; drawTownCook = function () { const p = shiftTown, k = !(p.ended || p.paused); if (k) BTN_LBL = false; try { return d.apply(this, arguments); } finally { BTN_LBL = true; } }; }
