// Menus without fruit for Sundae Bay, Donut Dock and the Smoothie Bar (Jared, Dec 16 2026):
// lots of ice cream flavours with sprinkles and a drizzle, donut flavours with sugars and glazes,
// and smoothies made by picking a drink and blending fruit into it, with nothing on top.
// The new ingredients reuse the bold sticker art, recoloured. Numbers from 100 up are not market slots.

// Recolour the pixels a mask picks to a new colour, keeping their shading. The result is kept in ART.
function hexHSL(hex) {
  const [r, g, b] = hexRGB(hex).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslRGB(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const TINT_MASK = {
  pink: (h, s, l) => (h >= 290 || h <= 18) && s > 0.22 && l > 0.3,
  gold: (h, s, l) => h >= 18 && h <= 52 && s > 0.45 && l > 0.42,
  yellow: (h, s, l) => h >= 38 && h <= 68 && s > 0.45 && l > 0.35,
  white: (h, s, l) => (s < 0.32 || l > 0.9) && l > 0.72,
  colour: (h, s, l) => s > 0.24 && l > 0.22 && l < 0.94,
  tan: (h, s, l) => h >= 20 && h <= 55 && s > 0.2 && l > 0.3
};
// how: { mask, to: hex or (h,s,l)=>hex, contrast, region: (x,y,w,h)=>bool }
function tintArt(key, src, how) {
  if (ART[key]) return ART[key];
  if (!artOK(src)) return null;
  const a = ART[src], im = a.im, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H), p = px.data, mask = TINT_MASK[how.mask] || how.mask, pick = new Uint8Array(W * H);
  let sumL = 0, n = 0;
  for (let i = 0, j = 0; i < p.length; i += 4, j++) {
    if (p[i + 3] < 30) continue;
    const x = j % W, y = (j / W) | 0; if (how.region && !how.region(x / W, y / H)) continue;
    const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2, d = mx - mn;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : (mx === r ? ((gg - b) / d + 6) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4) * 60;
    if (!mask(h, s, l)) continue;
    pick[j] = 1; sumL += l; n++;
    p[i] = h; p[i + 1] = s * 255; p[i + 2] = l * 255; // stash HSL for the second pass
  }
  const refL = n ? sumL / n : 0.5, k = how.contrast ?? 1;
  for (let i = 0, j = 0; i < p.length; i += 4, j++) {
    if (!pick[j]) continue;
    const h0 = p[i], s0 = p[i + 1] / 255, l0 = p[i + 2] / 255;
    const [th, ts, tl] = hexHSL(typeof how.to === 'function' ? how.to(h0, s0, l0) : how.to);
    const rgb = hslRGB(th, ts, clamp(tl + (l0 - refL) * k, 0.04, 0.98));
    p[i] = rgb[0]; p[i + 1] = rgb[1]; p[i + 2] = rgb[2];
  }
  g.putImageData(px, 0, 0);
  return (ART[key] = { im: c, w: a.w, h: a.h, sizes: townSizes(c) });
}
// The rings on the donut board, not the board itself.
const ringsOnBoard = (x, y) => Math.hypot((x - 0.36) / 0.3, (y - 0.32) / 0.3) < 1 || Math.hypot((x - 0.62) / 0.33, (y - 0.5) / 0.33) < 1;
// Three browns for chocolate sprinkles, chosen by each sprinkle's old colour so they still vary.
const chocSprinkle = h => ['#5a2e1c', '#8a4e2c', '#3e2015'][Math.floor(h / 120) % 3];

// New ingredients: name, colour, the shelf supply, the small picture (tickets, plates, album) and its recipe.
const TOWN_EXTRA = {
  100: { name: 'Chocolate', c: '#7b4a32', bin: ['tm_bin100', 'supply8', { mask: 'pink', to: '#7b4a32', contrast: 0.9 }], icon: ['tm_ic100', 'town8', { mask: 'pink', to: '#7b4a32', contrast: 0.9 }] },
  101: { name: 'Bubblegum', c: '#7fc4f4', bin: ['tm_bin101', 'supply8', { mask: 'pink', to: '#86c8f6' }], icon: ['tm_ic101', 'town8', { mask: 'pink', to: '#86c8f6' }] },
  102: { name: 'Chocolate sprinkles', c: '#6a3a22', bin: ['tm_bin102', 'jar_sprinkles', { mask: 'colour', to: chocSprinkle, contrast: 0.4 }], icon: ['tm_ic102', 'town34', { mask: 'colour', to: chocSprinkle, contrast: 0.4 }] },
  103: { name: 'Classic', c: '#edaa52', bin: ['supply30'], icon: ['town55'] },
  104: { name: 'Chocolate', c: '#7a4430', bin: ['tm_bin104', 'supply30', { mask: 'gold', to: '#86503a', contrast: 0.8, region: ringsOnBoard }], icon: ['tm_ic104', 'town55', { mask: 'gold', to: '#86503a', contrast: 0.8 }] },
  105: { name: 'Strawberry', c: '#f490ad', bin: ['tm_bin105', 'supply30', { mask: 'gold', to: '#f59ab4', contrast: 0.8, region: ringsOnBoard }], icon: ['tm_ic105', 'town55', { mask: 'gold', to: '#f59ab4', contrast: 0.8 }] },
  106: { name: 'Icing sugar', c: '#fbfbff', bin: ['ing_sugar'], icon: ['tm_ic106', 'town5', { mask: 'tan', to: '#f6f4ef', contrast: 0.6 }] },
  107: { name: 'Cinnamon sugar', c: '#c98a55', bin: ['tm_bin107', 'ing_sugar', { mask: 'white', to: '#d29a63', contrast: 0.7, region: (x, y) => y > 0.3 }], icon: ['tm_ic107', 'town5', { mask: 'tan', to: '#c88650', contrast: 0.8 }] },
  108: { name: 'Vanilla glaze', c: '#fff4dc', bin: ['tm_bin108', 'supply33', { mask: 'yellow', to: '#fff3da', contrast: 0.5 }], icon: ['tm_ic108', 'town33', { mask: 'yellow', to: '#fff3da', contrast: 0.5 }] },
  109: { name: 'Cup', c: '#e6f5fb', bin: ['tm_bin109', 'town52', { mask: 'pink', to: '#f2fafd', contrast: 0.2 }], icon: ['tm_bin109'] },
  110: { name: 'Yogurt', c: '#fbf6ee', bin: ['tm_bin110', 'supply32', { mask: 'pink', to: '#fbf6ec', contrast: 0.45 }], icon: ['tm_ic110', 'town32', { mask: 'pink', to: '#fbf6ec', contrast: 0.45 }] },
  111: { name: 'Orange juice', c: '#ffa62b', bin: ['tm_bin111', 'ing_milk', { mask: 'white', to: '#ffaa33', contrast: 0.6, region: (x, y) => y > 0.18 }], icon: ['tm_bin111'] }
};
const extraArt = spec => spec.length > 1 ? tintArt(...spec) : spec[0].startsWith('tm_') ? extraArtByKey(spec[0]) : artOK(spec[0]) ? ART[spec[0]] : null;
function extraArtByKey(key) { for (const e of Object.values(TOWN_EXTRA)) for (const s of [e.bin, e.icon]) if (s.length > 1 && s[0] === key) return tintArt(...s); return null; }
const extraIcon = n => extraArt(TOWN_EXTRA[n].icon);
const extraBin = n => extraArt(TOWN_EXTRA[n].bin);
{
  // The market helpers learn the new numbers: small pictures, shelf supplies and pieces.
  const tp = townPicture;
  townPicture = function (n) { return TOWN_EXTRA[n] ? extraIcon(n) : tp(n); };
  const dp = districtPiece;
  districtPiece = function (n, x, y, k) {
    if (!TOWN_EXTRA[n]) return dp(n, x, y, k);
    const a = extraIcon(n);
    if (!a) { circ(x, y, 18 * k, TOWN_EXTRA[n].c, 2.5 * k, INK); return; }
    const s = k * Math.min(52 / a.w, 47 / a.h); drawMarketArt(a, x, y, s * a.w, s * a.h);
  };
  const ms = drawMarketSupply;
  drawMarketSupply = function (n) {
    if (!TOWN_EXTRA[n]) return ms(n);
    const a = extraBin(n);
    if (!a) { ctx.save(); ctx.scale(0.84, 0.84); rr(-40, -10, 80, 50, 14); fs(TOWN_EXTRA[n].c, 3, INK); ctx.restore(); return; }
    const tall = n === 109 || n === 111 || n === 106 || n === 107, scale = Math.min((n === 103 || n === 104 || n === 105 ? 106 : 99) / a.w, (tall ? 96 : 103) / a.h);
    const w = a.w * scale, h = a.h * scale; drawMarketArt(a, 0, marketFoot - h / 2, w, h);
  };
}

// ---------- Dishes ----------
// Scoops: three painted flavours, and chocolate and bubblegum recoloured from the strawberry scoop.
const scoopArt = {
  7: () => dishArt('vanilla'), 8: () => dishArt('berry'), 9: () => dishArt('mint'),
  100: () => tintArt('tm_scoop100', 'td_berry', { mask: 'pink', to: '#83503a', contrast: 0.85 }),
  101: () => tintArt('tm_scoop101', 'td_berry', { mask: 'pink', to: '#8ccbf5', contrast: 0.9 })
};
const CHOC_SPR = ['#5a2e1c', '#8a4e2c', '#3e2015', '#704028'];
// Sprinkles over a scoop's dome. A second kind is mirrored so both show.
function domeSprinkles(x, y, k, cols, mirror) {
  ctx.save(); ctx.translate(x, y); ctx.scale(mirror ? -k : k, k); ctx.lineCap = 'round';
  sprinkleSpots.forEach(([u, v, a], i) => {
    if (mirror && i % 2) return;
    const dx = Math.cos(a) * 3.6, dy = Math.sin(a) * 3.6;
    ctx.beginPath(); ctx.moveTo(u - dx, v - dy + (mirror ? 4 : 0)); ctx.lineTo(u + dx, v + dy + (mirror ? 4 : 0));
    ctx.strokeStyle = 'rgba(70,35,20,.55)'; ctx.lineWidth = 4.2; ctx.stroke();
    ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 2.6; ctx.stroke();
  });
  ctx.restore();
}
// One scoop on a cone: the drizzle runs down the scoop, and sprinkles land on top of it.
function sundaeDish(ids) {
  dishPic('cone', 0, 21, 60);
  const flavour = ids.find(n => scoopArt[n]), top = -38;
  if (flavour === undefined) {
    // An empty cone still shows the toppings waiting at its rim.
    if (ids.includes(10)) dishPic('fudge', 0, -14, 58, .6);
    if (ids.includes(34)) domeSprinkles(0, 2, .7, SPR_COLS, false);
    if (ids.includes(102)) domeSprinkles(0, 2, .7, CHOC_SPR, ids.includes(34));
    return;
  }
  const a = scoopArt[flavour]();
  if (a) drawMarketArt(a, 0, top, 72, 72 * a.h / a.w);
  if (ids.includes(10)) dishPic('fudge', 0, top - 5, 76);
  if (ids.includes(34)) domeSprinkles(0, top, 1, SPR_COLS, false);
  if (ids.includes(102)) domeSprinkles(0, top, 1, CHOC_SPR, ids.includes(34));
}

// Donuts: the plain ring, recoloured for chocolate and strawberry dough.
// A glaze is lifted from the painted glazed donuts (the pixels that differ from the plain ring), so it
// can sit on any dough. Vanilla glaze is the strawberry glaze, made cream.
const doughMask = (h, s, l) => h >= 14 && h <= 56 && s > 0.38 && l > 0.28;
const doughArt = {
  103: () => dishArt('ring'),
  104: () => tintArt('tm_ring104', 'td_ring', { mask: doughMask, to: '#8a5238', contrast: 0.85 }),
  105: () => tintArt('tm_ring105', 'td_ring', { mask: doughMask, to: '#f7a6bd', contrast: 0.75 })
};
function glazeLayer(key, src) {
  if (ART[key]) return ART[key];
  if (!artOK(src, 'td_ring')) return null;
  const a = ART[src], W = a.im.naturalWidth || a.im.width, H = a.im.naturalHeight || a.im.height;
  const read = im => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(im, 0, 0, W, H); return [c, g, g.getImageData(0, 0, W, H)]; };
  const [c, g, px] = read(a.im), ring = read(ART.td_ring.im)[2].data, p = px.data;
  for (let i = 0; i < p.length; i += 4) {
    const d = Math.abs(p[i] - ring[i]) + Math.abs(p[i + 1] - ring[i + 1]) + Math.abs(p[i + 2] - ring[i + 2]);
    p[i + 3] = Math.round(p[i + 3] * clamp((d - 45) / 70, 0, 1));
  }
  g.putImageData(px, 0, 0);
  return (ART[key] = { im: c, w: a.w, h: a.h, sizes: townSizes(c) });
}
const glazeArt = {
  31: () => glazeLayer('tm_glaze31', 'td_cocoa'),
  32: () => glazeLayer('tm_glaze32', 'td_pinkglaze'),
  108: () => glazeArt[32]() && tintArt('tm_glaze108', 'tm_glaze32', { mask: 'pink', to: '#fff3dc', contrast: 0.45 })
};
const glazeColour = { 31: '#5e2d1e', 32: '#ff7aa2', 108: '#fff6e4' };
// The top of the donut, as drawn 144 wide at (0,-12): the ring's face and its hole.
function donutFace() {
  ctx.beginPath(); ctx.ellipse(0, -22, 60, 40, 0, 0, TAU); ctx.ellipse(0, -21, 24, 11, 0, 0, TAU); ctx.clip('evenodd');
}
// A second or third glaze is drizzled across the first in thin zigzags.
function glazeDrizzle(c, j) {
  ctx.save(); donutFace(); ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let s = 0; s <= 8; s++) {
    const x = -62 + s * 15.5 + j * 7, y = s % 2 ? 14 - j * 6 : -60 + j * 6;
    s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = c; ctx.lineWidth = 4.6; ctx.stroke();
  ctx.restore();
}
const sugarSpots = Array.from({ length: 70 }, (_, j) => { const a = j * 2.39996, r = Math.sqrt((j + 0.5) / 70); return [Math.cos(a) * r * 58, -22 + Math.sin(a) * r * 38]; })
  .filter(([x, y]) => Math.hypot(x / 27, (y + 21) / 13) > 1);
function sugarDust(cols, edge, size, shift) {
  ctx.save(); donutFace();
  sugarSpots.forEach(([x, y], j) => {
    if ((j + shift) % 2) return;
    const r = size * (0.8 + 0.4 * ((j * 7) % 5) / 4);
    circ(x + shift * 2, y + shift, r, cols[j % cols.length], 0.8, edge);
  });
  ctx.restore();
}
function donutDish(ids, onPlate) {
  if (!onPlate) dishPic('plate', 0, 16, 198, .8);
  ell(0, 26, 70, 24, '#723e292d', 0);
  const dough = doughArt[ids.find(n => doughArt[n]) ?? 103]();
  if (dough) drawMarketArt(dough, 0, -12, 144, 144 * dough.h / dough.w);
  const glazes = [31, 32, 108].filter(n => ids.includes(n));
  if (glazes.length) {
    const coat = glazeArt[glazes[0]]();
    if (coat) drawMarketArt(coat, 0, -12, 144, 144 * coat.h / coat.w);
    glazes.slice(1).forEach((n, j) => glazeDrizzle(glazeColour[n], j));
  }
  if (ids.includes(106)) sugarDust(['#ffffff', '#f6f7fb'], '#d8d6de', 1.9, 0);
  if (ids.includes(107)) sugarDust(['#d59a62', '#e8c08f', '#b8763f'], '#6e3f22', 2.1, 1);
}
// A cup of milk, yogurt or juice, with fruit added. Blended, it becomes one colour, with nothing on top.
function smoothieDish(ids, cooked) {
  if (cooked) smoothieGlass(ids);
  else openSmoothie(ids, true);
}
// districtDish hands these shops' ingredients here, in the same local units as stallDish.
const MENU_DISH = {
  1: (ids, o, foot) => { ctx.save(); ctx.translate(0, -foot); sundaeDish(ids); ctx.restore(); },
  3: (ids, o, foot) => { ctx.save(); ctx.translate(0, -foot); smoothieDish(ids, o.cooked); ctx.restore(); },
  5: (ids, o, foot) => { ctx.save(); ctx.translate(0, -foot); donutDish(ids, true); ctx.restore(); }
};
