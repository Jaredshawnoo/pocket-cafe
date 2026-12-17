/* =====================================================================
   ICONS (STYLE-GUIDE 3): every UI icon draws with ICON_ON set, so its strokes
   are one weight and tinted instead of near-black, and its fills are flat or softly tinted (see fs/glow in c_art.js).
   Food, dish and kitchen pictures are not icons and are never wrapped. Inside a kitchen scene (BTN_LBL false) nothing changes. tintArg: the argument that carries the button colour behind the icon, if any.
   ===================================================================== */
function iconic(fn, tintArg = -1) {
  return function (...a) {
    if (!BTN_LBL) return fn.apply(this, a);
    const on = ICON_ON, tint = ICON_TINT; ICON_ON = on + 1;
    if (tintArg >= 0 && typeof a[tintArg] === 'string') ICON_TINT = a[tintArg];
    try { return fn.apply(this, a); } finally { ICON_ON = on; ICON_TINT = tint; }
  };
}
coinIcon = iconic(coinIcon); starIcon = iconic(starIcon); lockIcon = iconic(lockIcon); heartIcon = iconic(heartIcon);
playIcon = iconic(playIcon); retryIcon = iconic(retryIcon); mapIcon = iconic(mapIcon); bookIcon = iconic(bookIcon);
homeIcon = iconic(homeIcon, 2); shopIcon = iconic(shopIcon, 2); cardIcon = iconic(cardIcon, 3); trophyIcon = iconic(trophyIcon);
wifiIcon = iconic(wifiIcon); shieldIcon = iconic(shieldIcon); albumIcon = iconic(albumIcon); hangerIcon = iconic(hangerIcon);
showPlayIcon = iconic(showPlayIcon); cloudIcon = iconic(cloudIcon, 3); deviceIcon = iconic(deviceIcon); boostIcon = iconic(boostIcon);
diffTag = iconic(diffTag); diffBadge = iconic(diffBadge); diffBonusPill = iconic(diffBonusPill); navCloud = iconic(navCloud);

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
const GLYPHS = {
  back: () => { ctx.beginPath(); ctx.moveTo(14, -24); ctx.lineTo(-16, 0); ctx.lineTo(14, 24); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; inkStroke(11, 6, '#fff'); },
  home: c => homeIcon(0, 0, c), shop: c => shopIcon(0, 0, c), book: () => bookIcon(0, 0), map: () => mapIcon(0, 0, 44),
  play: () => playIcon(0, 0, 40), retry: () => retryIcon(0, 0, 45), trophy: () => trophyIcon(0, 0, 1), wifi: () => wifiIcon(0, 0, 1),
  street: c => { rr(-26, -10, 52, 36, 6); fs('#ffffff', 3.5); rr(-8, 4, 16, 22, 4); fs(shade(c, -0.25), 3);
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 15, -22); ctx.lineTo(-15 + i * 15, -22); ctx.lineTo(-15 + i * 15, -10); ctx.arc(-22.5 + i * 15, -10, 7.5, 0, Math.PI); ctx.closePath(); fs(i % 2 ? '#ffffff' : '#ffd23d', 3); } },
  pause: () => { rr(-17, -20, 12, 40, 5); fs('#ffffff', 4); rr(5, -20, 12, 40, 5); fs('#ffffff', 4); },
  help: () => { circ(0, -6, 18, '#fff6c8', 4); rr(-9, 10, 18, 12, 4); fs('#ffffff', 4); line(-6, -6, 6, -6, 3, '#e0a020'); },
  gear: () => { starPath(0, 0, 31, 8, 0.74, 0); fs('#bf9079', 3, INK); circ(0, 0, 11, '#fff8ee', 3, INK); },
};
const GLYPH_K = { pause: 0.86, back: 0.86, help: 1, play: 0.9, gear: 0.94, wifi: 0.94 }, GLYPH_NUDGE = { play: [0.06, 0] };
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
