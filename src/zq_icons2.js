/* =====================================================================
   ICONS v2 MOCKUPS (docs/review/icons-v2): four icon directions for Jared to choose from. Review only: nothing here
   runs unless the address has ?icons=a|b|c|d, so the game itself is unchanged.
   Each icon is one geometry in a 48-unit box centred on (0, 0) (ICON2), a list of parts:
     { p: path builder, c: colour, k: 'main' | 'detail' | 'line', w: line width (lines) }
   and each direction paints the same parts its own way (ICON2_PAINT):
     A Sticker   flat bright fills, no outline, a white sticker border with a soft shadow, one small shine
     B Bold      chunky fills in stronger colours with thick dark INK outlines and a shine (a cleaner pre-v0.81 look)
     C Candy     rich top-to-bottom gradients, a strong glossy top shine, a soft rim and a shadow underneath
     D Glyph     one-colour rounded symbols: white on a coloured button, soft brown elsewhere; details are cut-outs
                 in the button colour; coin, star, heart and trophy keep a little colour
   A colour 'T' (or 'T:#hex') is the button behind the icon (ICON_TINT), a shade darker, or the #hex when there is none.
   ===================================================================== */
const ICON2_DIR = (() => { try { const m = /[?&]icons=([abcd])(&|$)/.exec(location.search); return m ? m[1] : null; } catch (e) { return null; } })();
const I2 = (k, c, p, w, cut = 0) => ({ k, c, p, w, cut }); // cut: a line that is a cut-out in D (a check mark, a plus)
const I2poly = pts => () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
const I2circ = (x, y, r) => () => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
const I2rr = (x, y, w, h, r) => () => rr(x, y, w, h, r);
const ICON2 = {
  coin: { keep: 1, parts: [I2('main', '#ffc93a', I2circ(0, 0, 21)), I2('line', '#ffe58a', () => { ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, TAU); }, 2.5), I2('detail', '#fff4c0', () => starPath(0, 0.5, 8, 5, 0.5))] },
  star: { keep: 1, parts: [I2('main', '#ffd23d', () => starPath(0, 2, 23, 5, 0.52))] },
  starOff: { keep: 1, parts: [I2('main', '#e8ddd5', () => starPath(0, 2, 23, 5, 0.52))] },
  lock: { parts: [I2('line', 'T:#8a7a74', () => { ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-10, -9); ctx.arc(0, -9, 10, Math.PI, 0); ctx.lineTo(10, -2); }, 6),
    I2('main', '#c9b9b2', I2rr(-16, -4, 32, 25, 7)), I2('detail', '#6a5a54', () => { ctx.beginPath(); ctx.arc(0, 6, 3.6, 0, TAU); ctx.rect(-1.6, 7, 3.2, 6); })] },
  heart: { keep: 1, parts: [I2('main', '#ff5a7a', () => heartPath(0, 7, 19))] },
  heartOff: { keep: 1, parts: [I2('main', '#f1e2e6', () => heartPath(0, 7, 19))] },
  trophy: { keep: 1, parts: [I2('line', '#e8a828', () => { ctx.beginPath(); ctx.arc(-14, -9, 7.5, Math.PI * 0.5, Math.PI * 1.5); ctx.moveTo(14, -16.5); ctx.arc(14, -9, 7.5, -Math.PI * 0.5, Math.PI * 0.5); }, 4),
    I2('main', '#e8a828', I2rr(-4, 6, 8, 10, 2)), I2('main', '#c98a2a', I2rr(-12, 14, 24, 8, 3)),
    I2('main', '#ffd23d', () => { ctx.beginPath(); ctx.moveTo(-15, -19); ctx.lineTo(15, -19); ctx.quadraticCurveTo(15, 8, 0, 9); ctx.quadraticCurveTo(-15, 8, -15, -19); ctx.closePath(); }),
    I2('detail', '#fff4c0', () => starPath(0, -7, 6.5, 5, 0.5))] },
  map: { parts: [I2('main', '#fffaf0', I2poly([[-22, -14], [-8, -20], [8, -14], [22, -20], [22, 14], [8, 20], [-8, 14], [-22, 20]])),
    I2('detail', '#e2c8b4', () => { ctx.beginPath(); ctx.rect(-9.2, -19, 2.4, 33); ctx.rect(6.8, -14, 2.4, 33); }),
    I2('detail', '#ff5a6a', () => { ctx.beginPath(); ctx.moveTo(14, 8); ctx.quadraticCurveTo(7, -1, 14, -9); ctx.quadraticCurveTo(21, -1, 14, 8); ctx.closePath(); }),
    I2('detail', '#ff9a7a', () => { ctx.beginPath(); [[-17, 10], [-12, 6], [-6, 3], [0, 2]].forEach(([x, y]) => { ctx.moveTo(x + 2, y); ctx.arc(x, y, 2, 0, TAU); }); })] },
  book: { parts: [I2('main', '#ffffff', I2rr(-17, -22, 34, 44, 6)), I2('detail', '#e2d6ff', I2rr(-17, -22, 9, 44, 4)),
    I2('detail', '#ffd23d', () => starPath(4, -4, 9, 5, 0.5)), I2('detail', '#ff8fb3', I2rr(-3, 11, 15, 4.5, 2.2))] },
  home: { parts: [I2('main', '#ffffff', I2rr(9, -20, 7, 12, 2)), I2('main', '#ffffff', I2poly([[-16, -3], [0, -18], [16, -3], [16, 20], [-16, 20]])),
    I2('line', 'T:#ff8a6a', () => { ctx.beginPath(); ctx.moveTo(-21, -2); ctx.lineTo(0, -21); ctx.lineTo(21, -2); }, 5.5), I2('detail', 'T:#ff8a6a', I2rr(-5, 6, 10, 14, 4))] },
  shop: { parts: [I2('line', '#ffffff', () => { ctx.beginPath(); ctx.arc(0, -8, 9, Math.PI, 0); }, 4.5), I2('main', '#ffffff', () => { ctx.beginPath(); ctx.moveTo(-17, -8); ctx.lineTo(17, -8); ctx.lineTo(19, 18); ctx.quadraticCurveTo(19, 22, 15, 22); ctx.lineTo(-15, 22); ctx.quadraticCurveTo(-19, 22, -19, 18); ctx.closePath(); }),
    I2('detail', '#ffcf3d', I2circ(0, 8, 7.5)), I2('detail', '#fff1a8', () => starPath(0, 8.4, 3.6, 5, 0.5))] },
  street: { parts: [I2('main', '#ffffff', I2rr(-19, 1, 38, 20, 4)), I2('detail', 'T:#ff8a6a', I2rr(-5, 8, 10, 13, 3)),
    I2('main', '#ffd23d', () => { ctx.beginPath(); for (let i = 0; i < 4; i++) { const x = -21 + i * 10.5; ctx.moveTo(x, -16); ctx.lineTo(x + 10.5, -16); ctx.lineTo(x + 10.5, -6); ctx.arc(x + 5.25, -6, 5.25, 0, Math.PI); ctx.closePath(); } })] },
  play: { round: 1, parts: [I2('main', '#ffffff', I2poly([[-12, -18], [18, 0], [-12, 18]]))] },
  // retry: a ring open at the top, its arrowhead at the end pointing round (clockwise) into the gap
  retry: { parts: [I2('line', '#ffffff', () => { ctx.beginPath(); ctx.arc(0, 3, 15, -Math.PI * 0.22, Math.PI * 1.3); }, 6),
    I2('main', '#ffffff', () => { const a = Math.PI * 1.3, px = 15 * Math.cos(a), py = 3 + 15 * Math.sin(a), dx = -Math.sin(a), dy = Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
      I2poly([[px + dx * 9, py + dy * 9], [px - dx * 2 + nx * 7.5, py - dy * 2 + ny * 7.5], [px - dx * 2 - nx * 7.5, py - dy * 2 - ny * 7.5]])(); })], round: 1 },
  wifi: { parts: [I2('line', 'T:#6fb4ff', () => { ctx.beginPath(); for (const r of [9, 18, 27]) { ctx.moveTo(Math.cos(-Math.PI * 0.78) * r, 14 + Math.sin(-Math.PI * 0.78) * r); ctx.arc(0, 14, r, -Math.PI * 0.78, -Math.PI * 0.22); } }, 5.5), I2('main', 'T:#6fb4ff', I2circ(0, 14, 4.5))] },
  cloud: { parts: [I2('main', '#8fc3ff', () => { ctx.beginPath(); ctx.arc(-11, 4, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(0, -4, 13, Math.PI, 0); ctx.arc(12, 3, 11, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); }),
    I2('line', '#ffffff', () => { ctx.beginPath(); ctx.moveTo(-6, 3); ctx.lineTo(-1, 8); ctx.lineTo(8, -2); }, 4, 1)] },
  house: { parts: [I2('main', '#fff4e2', I2rr(-14, -3, 28, 22, 3)), I2('main', '#ff8a6a', I2poly([[-20, -1], [0, -19], [20, -1]])), I2('detail', '#ffc23d', I2rr(-4, 6, 8, 13, 2))] },
  shield: { parts: [I2('main', '#4fcf9a', () => { ctx.beginPath(); ctx.moveTo(0, -21); ctx.quadraticCurveTo(13, -13, 19, -15); ctx.quadraticCurveTo(19, 9, 0, 22); ctx.quadraticCurveTo(-19, 9, -19, -15); ctx.quadraticCurveTo(-13, -13, 0, -21); ctx.closePath(); }),
    I2('detail', '#ffffff', () => starPath(0, 0, 8, 5, 0.5))] },
  album: { parts: [I2('main', '#ffd0dc', () => { ctx.save(); ctx.rotate(-0.16); rr(-20, -18, 28, 34, 4); ctx.restore(); }),
    I2('main', '#ffffff', () => { ctx.save(); ctx.rotate(0.12); rr(-8, -17, 28, 34, 4); ctx.restore(); }),
    I2('detail', '#9fd6ff', () => { ctx.save(); ctx.rotate(0.12); rr(-4, -13, 20, 18, 2); ctx.restore(); }), I2('detail', '#ff8a5a', () => { ctx.save(); ctx.rotate(0.12); ctx.beginPath(); ctx.arc(9, -7, 3.6, 0, TAU); ctx.restore(); })] },
  hanger: { parts: [I2('line', 'T:#9a7a6a', () => { ctx.beginPath(); ctx.moveTo(-21, 14); ctx.lineTo(0, -1); ctx.lineTo(21, 14); ctx.closePath(); ctx.moveTo(0, -1); ctx.lineTo(0, -7); ctx.arc(4, -11, 4.5, Math.PI * 0.75, Math.PI * 2.2); }, 4.5)] },
  pause: { parts: [I2('main', '#ffffff', I2rr(-14, -18, 10, 36, 4.5)), I2('main', '#ffffff', I2rr(4, -18, 10, 36, 4.5))] },
  back: { parts: [I2('line', '#ffffff', () => { ctx.beginPath(); ctx.moveTo(8, -19); ctx.lineTo(-10, 0); ctx.lineTo(8, 19); }, 7.5)] },
  hint: { parts: [I2('main', '#fff6c8', () => { ctx.beginPath(); ctx.arc(0, -5, 14.5, Math.PI * 0.78, Math.PI * 2.22); ctx.lineTo(6, 9); ctx.lineTo(-6, 9); ctx.closePath(); }),
    I2('main', '#ffffff', I2rr(-7, 11, 14, 5, 2.5)), I2('main', '#ffffff', I2rr(-5, 17.5, 10, 4, 2)),
    I2('detail', '#f0a020', () => { ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(-2, -8); ctx.lineTo(2, -4); ctx.lineTo(5, -8); ctx.lineTo(5.6, -7.2); ctx.lineTo(2.2, -2.6); ctx.lineTo(-1.8, -6.6); ctx.lineTo(-4.4, -3.2); ctx.closePath(); })] },
  gear: { parts: [I2('main', '#c49a84', () => { ctx.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU, t = Math.floor(i / 2) % 2, r = t ? 21.5 : 16; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }),
    I2('detail', '#fff8ee', I2circ(0, 0, 7))] },
  plus: { parts: [I2('main', '#ffffff', I2circ(0, 0, 21)), I2('line', '#ffb020', () => { ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9); }, 5.5, 1)] },
};
const ICON2_SHINE = { coin: [-8, -10], star: [-5, -6], heart: [-8, -6], trophy: [-7, -13], shield: [-7, -12], cloud: [-5, -8], hint: [-6, -11], book: [-1, -16], lock: [-8, 1], gear: [-8, -9], plus: [-8, -10] };
// The colour of a part, with 'T' resolved against the button behind the icon.
const ICON2_LIGHT = '#c98b6a'; // the tint the light round buttons (Settings, Leaderboard) pass: their icons are drawn as off a button
function icon2Col(c, onBtn) {
  if (typeof c !== 'string' || c[0] !== 'T') return c;
  const d = c.split(':')[1] || '#8a5a4a';
  return onBtn && /^#[0-9a-f]{6}$/i.test(ICON_TINT || '') && ICON_TINT !== ICON2_LIGHT ? shade(ICON_TINT, -0.28) : d;
}
function icon2Path(part) { part.p(); }
// Paint one icon (already translated and scaled to its 48-unit box).
function icon2Paint(id, dir) {
  const ic = ICON2[id]; if (!ic) return;
  const onBtn = !!ICON_TINT && ICON_TINT !== ICON2_LIGHT, P = ic.parts, g = ctx, cap = () => { g.lineCap = 'round'; g.lineJoin = 'round'; };
  const fillPart = (pt, col) => { icon2Path(pt); g.fillStyle = col; g.fill(); if (ic.round) { g.lineWidth = 5; g.strokeStyle = col; cap(); g.stroke(); } };
  const strokePart = (pt, col, w) => { icon2Path(pt); g.lineWidth = w; g.strokeStyle = col; cap(); g.stroke(); };
  const each = fn => P.forEach(pt => fn(pt, icon2Col(pt.c, onBtn)));
  const shine = (a) => { const s = ICON2_SHINE[id]; if (!s) return; g.save(); g.globalAlpha *= a; g.beginPath(); g.ellipse(s[0], s[1], 4.6, 2.6, -0.5, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); g.restore(); };
  g.save();
  if (dir === 'a') {
    // the white sticker border (with a soft shadow) under the whole icon, then flat fills, then one small shine
    g.save(); g.shadowColor = 'rgba(80,35,25,.22)'; g.shadowBlur = 5 * RS; g.shadowOffsetY = 2 * RS;
    each(pt => pt.k === 'line' ? strokePart(pt, '#ffffff', pt.w + 7) : (icon2Path(pt), g.lineWidth = 7, g.strokeStyle = '#ffffff', cap(), g.stroke(), g.fillStyle = '#ffffff', g.fill()));
    g.restore();
    each((pt, c) => pt.k === 'line' ? strokePart(pt, c, pt.w) : fillPart(pt, c));
    shine(0.75);
  } else if (dir === 'b') {
    // thick dark outlines under chunky, stronger colours, then a shine
    const bold = c => /^#[0-9a-f]{6}$/i.test(c) && hexRGB(c).reduce((a, v) => a + v, 0) < 700 ? mixHex(c, shade(c, -0.12), 0.5) : c;
    each(pt => pt.k === 'line' ? strokePart(pt, INK, pt.w + 6) : strokePart(pt, INK, 7));
    each((pt, c) => pt.k === 'line' ? strokePart(pt, bold(c), pt.w) : fillPart(pt, bold(c)));
    each((pt, c) => { if (pt.k === 'detail') strokePart(pt, INK, 2.2); });
    shine(0.8);
  } else if (dir === 'c') {
    // a soft shadow underneath, rich gradients, a soft darker rim and a strong top shine on each main shape
    g.save(); g.filter = `blur(${2.5 * RS}px)`; g.beginPath(); g.ellipse(0, 23, 16, 3.6, 0, 0, TAU); g.fillStyle = 'rgba(80,35,25,.22)'; g.fill(); g.restore();
    each((pt, c) => {
      if (pt.k === 'line') { strokePart(pt, shade(c, -0.18), pt.w + 2); strokePart(pt, c, pt.w); g.save(); g.translate(0, -pt.w * 0.18); strokePart(pt, shade(c, 0.45), pt.w * 0.35); g.restore(); return; }
      fillPart(pt, (() => { const gr = g.createLinearGradient(0, -24, 0, 24); gr.addColorStop(0, shade(c, 0.5)); gr.addColorStop(0.5, c); gr.addColorStop(1, shade(c, -0.16)); return gr; })());
      icon2Path(pt); g.lineWidth = 1.6; g.strokeStyle = shade(c, -0.3); g.stroke();
      if (pt.k === 'main') { g.save(); icon2Path(pt); g.clip(); const gr = g.createLinearGradient(0, -24, 0, 2); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(-2, -16, 22, 12, 0, 0, TAU); g.fill(); g.restore(); }
    });
  } else {
    // one colour: white on a coloured button (soft brown elsewhere); details are cut-outs in the button colour
    const ink = onBtn ? '#ffffff' : '#8a5a4a', hole = onBtn ? ICON_TINT : '#fff3e8';
    if (ic.keep) each((pt, c) => pt.k === 'line' ? strokePart(pt, c, pt.w) : fillPart(pt, pt.k === 'detail' ? shade(c, 0.35) : c));
    else each(pt => pt.k === 'line' ? strokePart(pt, pt.cut ? hole : ink, pt.w) : fillPart(pt, pt.k === 'detail' ? hole : ink));
  }
  g.restore();
}
// Draw icon id centred at (x, y) so its 48-unit box is `box` units.
function icon2(id, x, y, box) { ctx.save(); ctx.translate(x, y); ctx.scale(box / 48, box / 48); icon2Paint(id, ICON2_DIR); ctx.restore(); }
if (ICON2_DIR) {
  // the icon functions keep their signatures (and their old look inside a kitchen scene)
  const tinted = (col, fn) => { const t = ICON_TINT; if (typeof col === 'string' && col[0] === '#') ICON_TINT = col; try { fn(); } finally { ICON_TINT = t; } };
  coinIcon = (o => function (x, y, r = 16) { return BTN_LBL ? icon2('coin', x, y, r * 2.1) : o.apply(this, arguments); })(coinIcon);
  starIcon = (o => function (x, y, r, on) { return BTN_LBL ? icon2(on ? 'star' : 'starOff', x, y, r * 2.1) : o.apply(this, arguments); })(starIcon);
  lockIcon = (o => function (x, y, k = 1) { return BTN_LBL ? icon2('lock', x, y - 2 * k, 40 * k) : o.apply(this, arguments); })(lockIcon);
  heartIcon = (o => function (x, y, s, full) { return BTN_LBL ? icon2(full ? 'heart' : 'heartOff', x, y - 0.33 * s, 2.4 * s) : o.apply(this, arguments); })(heartIcon);
  trophyIcon = (o => function (x, y, k = 1) { return BTN_LBL ? icon2('trophy', x, y + 3 * k, 50 * k) : o.apply(this, arguments); })(trophyIcon);
  mapIcon = (o => function (x, y, s) { return BTN_LBL ? icon2('map', x, y, s * 1.2) : o.apply(this, arguments); })(mapIcon);
  bookIcon = (o => function (x, y) { return BTN_LBL ? icon2('book', x, y, 52) : o.apply(this, arguments); })(bookIcon);
  homeIcon = (o => function (x, y, col, k = 1) { return BTN_LBL ? tinted(col, () => icon2('home', x, y, 58 * k)) : o.apply(this, arguments); })(homeIcon);
  shopIcon = (o => function (x, y, col, k = 1) { return BTN_LBL ? tinted(col, () => icon2('shop', x, y + 3 * k, 54 * k)) : o.apply(this, arguments); })(shopIcon);
  playIcon = (o => function (x, y, s) { return BTN_LBL ? icon2('play', x + s * 0.05, y, s * 1.15) : o.apply(this, arguments); })(playIcon);
  retryIcon = (o => function (x, y, s) { return BTN_LBL ? icon2('retry', x, y, s * 1.35) : o.apply(this, arguments); })(retryIcon);
  wifiIcon = (o => function (x, y, k = 1) { return BTN_LBL ? icon2('wifi', x, y - 2 * k, 62 * k) : o.apply(this, arguments); })(wifiIcon);
  cloudIcon = (o => function (x, y, r, col, mark) { return BTN_LBL && (!mark || mark === 'check') ? icon2('cloud', x, y, 2.2 * r) : o.apply(this, arguments); })(cloudIcon);
  deviceIcon = (o => function (x, y, r) { return BTN_LBL ? icon2('house', x, y, 1.9 * r) : o.apply(this, arguments); })(deviceIcon);
  shieldIcon = (o => function (x, y, k = 1) { return BTN_LBL ? icon2('shield', x, y, 46 * k) : o.apply(this, arguments); })(shieldIcon);
  albumIcon = (o => function (x, y, s) { return BTN_LBL ? icon2('album', x, y, 52 * s) : o.apply(this, arguments); })(albumIcon);
  hangerIcon = (o => function (x, y, s) { return BTN_LBL ? icon2('hanger', x, y, 40 * s) : o.apply(this, arguments); })(hangerIcon);
  navCloud = (o => function (x, y, k = 1) { return BTN_LBL ? icon2('cloud', x, y, 46 * k) : o.apply(this, arguments); })(navCloud);
  // the button pictures (glyph() fits them to one size)
  for (const [g, id] of [['back', 'back'], ['home', 'home'], ['shop', 'shop'], ['book', 'book'], ['map', 'map'], ['play', 'play'], ['retry', 'retry'], ['trophy', 'trophy'], ['wifi', 'wifi'], ['street', 'street'], ['pause', 'pause'], ['help', 'hint'], ['gear', 'gear']])
    GLYPHS[g] = () => icon2Paint(id, ICON2_DIR);
}
