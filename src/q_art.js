/* =====================================================================
   v0.30 FOOD ART - cute sticker pictures (made in Figma, embedded in
   o_artdata.js so the game stays offline). Every dish is still built
   layer by layer (base, sauce or filling, each topping), so orders and
   plates show exactly what was added. If a picture can't load, the old
   drawn art is used instead.
   ===================================================================== */
const ART = {};
{ let left = 0;
  for (const n in ART_SRC) {
    const [w, h, b] = ART_SRC[n], im = new Image(); left++;
    im.onload = () => { if (--left === 0) { spriteCache.clear(); bgCache.clear(); } };
    im.src = 'data:image/webp;base64,' + b; ART[n] = { im, w, h };
  }
}
const artOK = (...ns) => ns.every(n => { const a = ART[n]; return a && a.im.complete && a.im.naturalWidth > 0; });
// draw a picture centred on (x, y), w wide (height keeps the picture's shape)
function pic(n, x, y, w, h) { if (!artOK(n)) return false; const a = ART[n]; h = h || w * a.h / a.w; ctx.drawImage(a.im, x - w / 2, y - h / 2, w, h); return true; }
// draw a picture whose bottom sits on y; returns its drawn height
function picB(n, x, y, w) { const a = ART[n]; const h = w * a.h / a.w; ctx.drawImage(a.im, x - w / 2, y - h, w, h); return h; }
// fit a picture inside a w x h box, bottom on y
function picFit(n, x, y, w, h) { const a = ART[n], s = Math.min(w / a.w, h / a.h); ctx.drawImage(a.im, x - a.w * s / 2, y - a.h * s, a.w * s, a.h * s); }
const ahash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };

/* ---------- toppings: one picture per piece ---------- */
const PIECE = { pepperoni: 'pc_pepperoni', mushroom: 'pc_mushroom', pmushroom: 'pc_pmushroom', olive: 'pc_olive', pepper: 'pc_pepper', cheese: 'pc_mozz',
  lettuce: 'pc_lettuce', tcheese: 'pc_tcheese', salsa: 'pc_salsa', guac: 'pc_guac', corn: 'pc_corn', meatball: 'pc_meatball', parmesan: 'pc_parmesan',
  basil: 'pc_basil', peas: 'pc_peas', bcheese: 'pc_cheesetri', btomato: 'ly_btomato', pickle: 'ly_pickle', onion: 'ly_onion' };
const PIECE_W = { pepperoni: 2.3, mushroom: 2.5, pmushroom: 2.5, olive: 2.1, pepper: 2.4, cheese: 2.6, lettuce: 2.8, tcheese: 2.8, salsa: 2.6, guac: 2.6, corn: 2.5,
  meatball: 2.3, parmesan: 2.6, basil: 2.6, peas: 2.5, bcheese: 2.4, btomato: 4, pickle: 4, onion: 4 };
{ const tbA = topBit;
  topBit = function (id, x, y, s, cooked) {
    const n = PIECE[id]; if (!n || !artOK(n)) return tbA(id, x, y, s, cooked);
    const r = ahash(x, y) * 0.6, round = id === 'pepperoni' || id === 'olive' || id === 'meatball' || id === 'peas';
    ctx.save(); ctx.translate(x, y); if (!round && PIECE_W[id] < 3) ctx.rotate(r); pic(n, 0, 0, s * PIECE_W[id]); ctx.restore();
  };
}
// spread pieces evenly over a flat oval (pizza, pasta): a sunflower pattern, toppings take turns so pieces never pile up
function spreadPts(n) { const out = []; for (let i = 0; i < n; i++) { const r = Math.sqrt((i + 0.6) / n), a = i * 2.39996 + 0.4; out.push([Math.cos(a) * r, Math.sin(a) * r]); } return out; }
function scatterTops(tops, cx, cy, rx, ry, s, cooked, skip) {
  const list = (tops || []).filter(t => !(skip && skip(t))); if (!list.length) return;
  const per = list.length <= 2 ? 4 : list.length === 3 ? 3 : 2, n = Math.max(per * list.length, 6), pts = spreadPts(n);
  for (let i = 0; i < n; i++) { const t = list[i % list.length], [u, v] = pts[i]; ctx.save(); ctx.translate(cx + u * rx, cy + v * ry); ctx.scale(1, 0.82); topBit(t, 0, 0, t === 'meatball' ? s * 1.05 : s, cooked); ctx.restore(); }
}

/* ---------- pizza: dough or crust, sauce, melted cheese, toppings ---------- */
{ const dpA = drawPizza;
  drawPizza = function (o, x, base, k = 1) {
    if (!artOK('dough_raw', 'crust_cooked', 'crust_burnt', 'sauce_tomato', 'cheese_melt')) return dpA(o, x, base, k);
    ctx.save(); ctx.translate(x, base - 14 * k); ctx.scale(k, k);
    ell(0, 8, 50, 14, 'rgba(0,0,0,.12)', 0);
    pic(o.burnt ? 'crust_burnt' : o.cooked ? 'crust_cooked' : 'dough_raw', 0, 2, 108);
    if (!o.burnt) {
      if (o.choice) pic('sauce_' + (o.choice === 'tomato' ? 'tomato' : o.choice === 'pesto' ? 'pesto' : 'white'), 0, 0, 84);
      const tops = o.tops || [];
      if (tops.includes('cheese') && o.cooked) { ctx.globalAlpha = 0.92; pic('cheese_melt', 0, -1, 76); ctx.globalAlpha = 1; }
      scatterTops(tops, 0, 0, 27, 13, 7.4, o.cooked, t => t === 'cheese' && o.cooked);
    }
    ctx.restore();
  };
}

/* ---------- taco: the sticker taco pictures (tc_*, Figma), toppings along the open edge ---------- */
{ const dtA = drawTaco;
  const TOP_PTS = [[0.27, 0.13], [0.40, 0.05], [0.53, 0.05], [0.66, 0.12], [0.77, 0.24], [0.86, 0.40], [0.92, 0.58]];
  const TACO_TOP_ORDER = ['lettuce', 'tcheese', 'salsa', 'guac', 'corn'];
  // [bowl picture, the part of it that is just the food (x, y, w, h in picture pixels)]
  const TACO_TOP_SRC = { lettuce: ['bin_lettuce_t', [60, 25, 190, 70]], tcheese: ['bin_tcheese', [60, 25, 190, 70]], salsa: ['bin_salsa', [70, 30, 170, 80]],
    guac: ['bin_guac', [62, 34, 128, 52]], corn: ['bin_corn', [52, 20, 200, 90]] };
  drawTaco = function (o, x, base, k = 1) {
    const n = 'tc_' + (o.choice || 'empty');
    if (!artOK(n)) return dtA(o, x, base, k);
    ctx.save(); ctx.translate(x, base); ctx.scale(k, k);
    ell(0, -1, 44, 6, 'rgba(0,0,0,.13)', 0);
    const a = ART[n], W = 100, H = W * a.h / a.w, L = -W / 2, T = -H + 2;
    ctx.drawImage(a.im, L, T, W, H);
    // toppings: a band of each one heaped along the open edge, cut from the same bowl pictures as the counter,
    // lettuce lowest and each next topping heaped a little higher
    const tops = TACO_TOP_ORDER.filter(t => (o.tops || []).includes(t));
    const cx0 = L + 0.47 * W, cy0 = T + 0.82 * H, N = 26;
    const edge = []; for (let i = 0; i <= N; i++) { const f = i / N * (TOP_PTS.length - 1), a = Math.floor(f), b = Math.min(a + 1, TOP_PTS.length - 1), r = f - a; edge.push([L + (TOP_PTS[a][0] * (1 - r) + TOP_PTS[b][0] * r) * W, T + (TOP_PTS[a][1] * (1 - r) + TOP_PTS[b][1] * r) * H]); }
    const off = (p, d) => { const dx = p[0] - cx0, dy = p[1] - cy0, m = Math.hypot(dx, dy) || 1; return [p[0] + dx / m * d, p[1] + dy / m * d]; };
    const fillTex = (t, ti) => { const src = TACO_TOP_SRC[t], a = ART[src[0]], [sx, sy, sw, sh] = src[1], tw = 62, th = tw * sh / sw;
      for (let yy = T - 18; yy < T + H * 0.8; yy += th - 1) for (let xx = L + 8 - ((ti * 13) % 20); xx < L + W + 8; xx += tw - 1) ctx.drawImage(a.im, sx, sy, sw, sh, xx, yy, tw, th); };
    // lettuce and cheese: heaped bands along the edge (lettuce sticks out furthest, cheese on top of it)
    const band = (t, ti, d0, d1, a0 = 0, a1 = N) => {
      const outer = () => { const step = Math.max(2, Math.round((a1 - a0) / 2)), s0 = off(edge[a0], d0 + 2); ctx.moveTo(s0[0], s0[1]);
        for (let i = a0; i < a1; i += step) { const m = Math.min(a1, i + step), c = off(edge[Math.round((i + m) / 2)], d1 + 7), e = off(edge[m], m === a1 ? d0 + 2 : d1); ctx.quadraticCurveTo(c[0], c[1], e[0], e[1]); } };
      ctx.beginPath(); outer(); for (let i = a1; i >= a0; i--) { const q = off(edge[i], d0); ctx.lineTo(q[0], q[1]); } ctx.closePath();
      ctx.save(); ctx.clip(); fillTex(t, ti); ctx.restore();
      ctx.beginPath(); outer(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      const g = off(edge[Math.round(a0 + (a1 - a0) * 0.3)], d1 + 2); gloss(g[0], g[1], 3, 1.6, 0.7);
    };
    // like a real hard-shell taco: shredded lettuce runs the whole length of the opening on top of the filling,
    // then cheese, salsa, corn and guacamole are sprinkled along it in layers, each spread over the whole length
    const piece = (t, ei, d, sz, tilt) => { const [px, py] = off(edge[clamp(ei, 0, N)], d), ang = Math.atan2(py - cy0, px - cx0) + Math.PI / 2;
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang + tilt);
      if (t === 'lettuce') { const c = tintSprite('pc_lettuce', 'rgba(220,255,170,.38)'), h = sz * c.height / c.width; ctx.drawImage(c, -sz / 2, -h / 2, sz, h); }
      else pic('pc_' + t, 0, 0, sz);
      ctx.restore(); };
    if (tops.includes('lettuce') && artOK('pc_lettuce')) for (let e = 2; e <= N - 2; e += 3) piece('lettuce', e, 3 + (e % 2) * 1.5, 19, (e % 3 - 1) * 0.3);
    const rest = ['tcheese', 'salsa', 'corn', 'guac'].filter(t => tops.includes(t) && artOK('pc_' + t)), hl = tops.includes('lettuce') ? 2 : 0;
    rest.forEach((t, i) => { const step = rest.length > 2 ? 6 : 5, sz = { tcheese: 17, salsa: 14, corn: 11, guac: 15 }[t];
      for (let e = 3 + i * 2 + (i % 2); e <= N - 2; e += step) piece(t, e, 3 + hl + (t === 'tcheese' ? 0.5 : 1.5), sz, ((e + i) % 3 - 1) * 0.35); });
    ctx.restore();
  };
}

/* ---------- burger: stacked side-view layers ---------- */
// Each step is the exposed front edge of a layer. The rest overlaps the food below.
// Keep assembly order independent of the alphabetic order used to match tickets.
const BURGER_LAYERS = [
  ['bcheese', 92, 9, 10], ['lettuce', 96, 10, 4], ['btomato', 84, 10, 0],
  ['pickle', 82, 8, 0], ['onion', 82, 9, 0]
];
{ const fallback = drawBurger;
  drawBurger = function (o, x, base, k = 1) {
    const layers = BURGER_LAYERS.filter(([id]) => o.tops?.includes(id));
    if (!artOK('bun_bot', 'bun_top') || (o.choice && !artOK('pat_' + o.choice)) ||
        layers.some(([id]) => !artOK('ly_' + id))) return fallback(o, x, base, k);
    const depth = layers.reduce((sum, layer) => sum + layer[2], 0);
    const bunY = o.choice ? -33 : -14;
    const h = depth - bunY + 86 * ART.bun_top.h / ART.bun_top.w;
    const fit = Math.min(1, 100 / h);
    ctx.save(); ctx.translate(x, base); ctx.scale(k * Math.sqrt(fit), k * fit);
    ell(0, 0, 44, 6, 'rgba(72,34,13,.16)', 0);
    picB('bun_bot', 0, 2, 84);
    if (o.choice) picB('pat_' + o.choice, 0, -13, 88);
    let y = bunY;
    for (const [id, width, step, drape] of layers) {
      picB('ly_' + id, 0, y + drape, width);
      y -= step;
    }
    picB('bun_top', 0, y, 86);
    ctx.restore();
  };
}

/* ---------- pasta: bowl of spaghetti, sauce, toppings ---------- */
{ const dpaA = drawPasta;
  drawPasta = function (o, x, base, k = 1) {
    if (!artOK('pasta_bowl', 'sauce_tomato', 'sauce_pesto', 'sauce_white')) return dpaA(o, x, base, k);
    ctx.save(); ctx.translate(x, base - 16 * k); ctx.scale(k, k);
    ell(0, 24, 44, 7, 'rgba(0,0,0,.12)', 0);
    const W = 104, H = picB('pasta_bowl', 0, 28, W), cy = 28 - H * 0.66;
    if (o.choice) pic('sauce_' + (o.choice === 'tomato' ? 'tomato' : o.choice === 'pesto' ? 'pesto' : 'white'), 0, cy, 62);
    // grated parmesan is a snowy sprinkle cut from its bowl picture, like on the counter
    const tops = o.tops || [];
    if (tops.includes('parmesan') && artOK('bin_parmesan')) { const a = ART.bin_parmesan; ctx.save(); ctx.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * TAU, r = (i % 2 ? 1 : 0.8); ctx.lineTo(Math.cos(t) * 26 * r, cy - 3 + Math.sin(t) * 9 * r); } ctx.closePath(); ctx.clip(); ctx.drawImage(a.im, 50, 20, 150, 60, -30, cy - 14, 60, 22); ctx.restore(); }
    scatterTops(tops, 0, cy - 1, 21, 7, 6.2, true, t => t === 'parmesan');
    ctx.restore();
  };
}

/* ---------- raw and cooked fillings / patties (grill, flyers) ---------- */
function tintSprite(n, col) { // a paler "raw" copy of a picture
  const a = ART[n];
  return sprite('tint|' + n + '|' + col, a.w / 2, a.h / 2, (cx, cy) => { ctx.drawImage(a.im, cx - a.w / 4, cy - a.h / 4, a.w / 2, a.h / 2); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = col; ctx.fillRect(0, 0, a.w, a.h); ctx.globalCompositeOperation = 'source-over'; });
}
{ const dfA = drawFillPile;
  drawFillPile = function (id, x, y, k, cooked) {
    if (PATTY[id]) {
      if (!artOK('pat_' + id, 'pat_raw')) return dfA(id, x, y, k, cooked);
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      // A grill slot cooks one patty, pictured at the same angle as the burger.
      const n = cooked || id !== 'patty' ? 'pat_' + id : 'pat_raw';
      const im = !cooked && id !== 'patty' ? tintSprite(n, 'rgba(255,236,220,.45)') : ART[n].im;
      const h = 84 * ART[n].h / ART[n].w;
      ctx.drawImage(im, -42, 9 - h, 84, h);
      ctx.restore(); return;
    }
    const n = (cooked ? 'fill_' : 'rawf_') + id; if (!artOK(n)) return dfA(id, x, y, k, cooked);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); pic(n, -14, -4, 40); pic(n, 14, -4, 40); pic(n, 0, -12, 42); ctx.restore();
  };
}

/* ---------- containers on the counter ---------- */
{ const tbsA = topBinSprite;
  topBinSprite = function (g, ti) {
    const id = g.tops[ti].id, n = id === 'lettuce' ? (g.id === 'burger' ? 'bin_lettuce_b' : 'bin_lettuce_t') : 'bin_' + id;
    if (!artOK(n)) return tbsA(g, ti);
    return sprite('gtopA|' + g.id + '|' + ti, 120, 120, (cx, cy) => { shadowOn(8, 5, 0.2); picFit(n, cx, cy + 50, 112, 104); shadowOff(); });
  };
}
{ const cbsA = choiceBinSprite;
  choiceBinSprite = function (g, ci) {
    const ch = g.choices[ci], fill = g.mode === 'fill';
    const n = fill ? 'raw_' + ch.id : 'pot_' + (ch.id === 'tomato' ? 'tomato' : ch.id === 'pesto' ? 'pesto' : 'white');
    if (!artOK(n)) return cbsA(g, ci);
    return sprite('gchA|' + g.id + '|' + ci, 120, 120, (cx, cy) => {
      shadowOn(8, 5, 0.2); picFit(n, cx, cy + 50, 114, fill ? 96 : 104); shadowOff();
      if (!fill) sauceLabel(ch.id, cx - 30, cy + 30);
    });
  };
}

/* ---------- drinks, sides, cupcakes, cookies ---------- */
const DRINK_PIC = { o: 'dr_o', l: 'dr_l', g: 'dr_g', p: 'dr_p', s: 'dr_s' };
{ const dgA = drawGlass;
  drawGlass = function (x, y, fill, k = 1) {
    const f = FRUIT(), n = f && DRINK_PIC[f.key];
    if (!(fill >= 1) || !n || !artOK(n)) return dgA(x, y, fill, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picB(n, n === 'dr_l' || n === 'dr_g' ? -6 : 0, 36, n === 'dr_l' || n === 'dr_g' ? 66 : n === 'dr_p' ? 52 : 46); ctx.restore();
  };
}
{ const dsA = drawSide;
  drawSide = function (id, x, y, k = 1) {
    const n = 'sd_' + id; if (!artOK(n)) return dsA(id, x, y, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picFit(n, 0, 30, 64, 62); ctx.restore();
  };
}
const CUP_PIC = { liner: 'cup_liner', raw: 'cup_raw', half: 'cup_half', baked: 'cup_baked', burnt: 'cup_burnt' };
{ const csA = cupcakeSprite;
  cupcakeSprite = function (o, k = 1) {
    const st = o.state || 'baked';
    if (!artOK(CUP_PIC[st])) return csA(o, k);
    const key = `cupA|${SPR_COLS === SPR_XMAS ? 'x' : ''}|${o.tf ? o.tf.join('') : ''}|${o.frost || '-'}|${o.tiers == null ? 3 : o.tiers}|${o.spr ? 1 : 0}|${o.cherry ? 1 : 0}|${st}`;
    return sprite(key, 110, 150, (cx, cy) => {
      const x = cx, y = cy + 22;
      shadowOn(6, 4, 0.2); picB(CUP_PIC[st], x, y + 46, 92); shadowOff();
      if (st === 'baked') drawIcing(x, y, o);
    });
  };
}
{ const dcA = drawCookie;
  drawCookie = function (x, y, k = 1) {
    if (!artOK('cookie')) return dcA(x, y, k);
    blit(sprite('cookieA', 90, 90, (cx, cy) => { shadowOn(6, 4, 0.2); pic('cookie', cx, cy, 74); shadowOff(); }), x, y, 90, 90, k);
  };
}
// the shop list kept the old drawing functions, so point it at the new ones
SHOPS.pizza.draw = drawPizza; SHOPS.taco.draw = drawTaco; SHOPS.pasta.draw = drawPasta; SHOPS.burger.draw = drawBurger;

// the base station for each shop: dough on a floured board, buns in a basket, a taco rack, a box of spaghetti
const BASE_PIC = { pizza: 'dough_board', burger: 'bun_basket', taco: 'taco_rack', pasta: 'pasta_box' };
{ const giA = drawGIcon;
  drawGIcon = function (kind, x, y, k) {
    const n = kind === 'base' && P && P.g && BASE_PIC[P.g.id];
    if (!n || !artOK(n)) return giA(kind, x, y, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picFit(n, 0, 34, n === 'taco_rack' ? 108 : 96, n === 'pasta_box' ? 96 : 80); ctx.restore();
  };
}

/* ---------- v0.33: kitchen stations in the same sticker art ---------- */
const ING_PIC = { flour: 'ing_flour', egg: 'ing_eggs', sugar: 'ing_sugar', milk: 'ing_milk', chips: 'ing_choc' };
{ const isA = ingredientSprite;
  ingredientSprite = function (id) { const n = ING_PIC[id]; if (!n || !artOK(n)) return isA(id);
    return sprite('ingA|' + id, 100, 118, (cx, cy) => { shadowOn(8, 5, 0.2); picFit(n, cx, cy + 54, 92, 104); shadowOff(); }); };
}
// frosting bottles keep a little picture badge, so flavours differ by more than colour
function frostBadge(f, x, y) {
  circ(x, y, 13, '#ffffff', 2.5, '#c9a896');
  if (f === 'straw') { heartPath(x, y + 1, 7); fs('#ff5a7a', 1.5, '#9a1a3a'); }
  else if (f === 'choc') { ell(x, y, 6, 8, '#8a5236', 1.5, '#4a2414'); line(x, y - 6, x, y + 6, 1.5, '#4a2414'); }
  else { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circ(x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 3.2, '#fff6c8', 1.2, '#c8a040'); } circ(x, y, 2.6, '#ffd23d', 0); }
}
{ const dsA = dispenserSprite;
  dispenserSprite = function (f) { const n = 'disp_' + f; if (!artOK(n)) return dsA(f);
    return sprite('dispA|' + f, 120, 130, (cx, cy) => { shadowOn(8, 5, 0.2); picFit(n, cx, cy + 60, 100, 118); shadowOff(); frostBadge(f, cx + 22, cy + 22); }); };
}
{ const sjA = sprinkleJarSprite;
  sprinkleJarSprite = function () { if (!artOK('jar_sprinkles')) return sjA();
    return sprite('sprJarA', 110, 120, (cx, cy) => { shadowOn(8, 5, 0.2); picFit('jar_sprinkles', cx, cy + 56, 96, 110); shadowOff(); }); };
}
{ const cbA = cherryBowlSprite;
  cherryBowlSprite = function () { if (!artOK('bowl_cherries')) return cbA();
    return sprite('cherryBowlA', 120, 100, (cx, cy) => { shadowOn(8, 5, 0.2); picFit('bowl_cherries', cx, cy + 46, 112, 92); shadowOff(); }); };
}
{ const tsA = trashSprite;
  trashSprite = function () { if (!artOK('trash')) return tsA();
    return sprite('trashA', 100, 120, (cx, cy) => { shadowOn(8, 5, 0.2); picFit('trash', cx, cy + 56, 88, 110); shadowOff(); }); };
}
{ const osA = ovenSprite;
  ovenSprite = function () { if (!artOK('ap_oven')) return osA();
    return sprite('ovenA', 220, 250, (cx, cy) => { shadowOn(14, 8, 0.25); const a = ART.ap_oven, w = 196, h = w * a.h / a.w; ctx.drawImage(a.im, cx - w / 2, cy + 114 - h, w, h); shadowOff(); }); };
}
{ const ckA = cookerSprite;
  cookerSprite = function (g) {
    if (g.cooker === 'grill' && artOK('ap_grill')) return sprite('cookerA|grill', 220, 250, (cx, cy) => { shadowOn(14, 8, 0.25); const a = ART.ap_grill, w = 204, h = w * a.h / a.w; ctx.drawImage(a.im, cx - w / 2, cy - 76, w, h); shadowOff(); });
    if (g.cooker === 'pot' && artOK('ap_stove')) return sprite('cookerA|pot', 220, 250, (cx, cy) => { // the stove body only: the game draws its own pots on top
      const a = ART.ap_stove, sy = Math.ceil(a.h * 0.35);
      shadowOn(12, 6, 0.22);
      ctx.drawImage(a.im, 0, sy, a.w, a.h - sy, cx - 100, cy - 34, 200, 148);
      shadowOff();
      rr(cx - 99, cy - 45, 198, 14, 6); fs(vgrad(cy - 45, cy - 31, '#77717a', '#37333a'), 3, INK);
    });
    if (g.cooker === 'oven' && artOK('ap_pizza')) return sprite('cookerA|oven', 220, 250, (cx, cy) => { // the sticker brick oven: pizzas sit on its hearth
      const a = ART.ap_pizza, w = 226, k = w / a.w, h = a.h * k, top = cy + 68 - 272 * k; // hearth floor is at y 272 in the picture
      shadowOn(14, 8, 0.25); ctx.drawImage(a.im, cx - w / 2, top, w, h); shadowOff();
      const fy = top + 262 * k, gl = ctx.createRadialGradient(cx, fy, 4, cx, fy - 10, 70); gl.addColorStop(0, 'rgba(255,170,60,.7)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, top + 272 * k, 76 * k * 1.0, 92 * k, 0, Math.PI, 0); ctx.closePath(); ctx.clip(); ctx.fillStyle = gl; ctx.fillRect(cx - 80, top, 160, h); ctx.restore(); });
    return ckA(g);
  };
}
// v0.38: the juicer is the sticker lever press; the glass sits on its drip tray and the press comes down as you squeeze
{ const djA = drawJuicer;
  drawJuicer = function (x, y, j) {
    if (!artOK('ap_juicer')) return djA(x, y, j);
    const a = ART.ap_juicer, k = 0.55, cx = 100, top = y + 72 - a.h * k, X = v => x + (v - cx) * k, Y = v => top + v * k, sq = j.squeeze || 0;
    ctx.save(); if (S().leftHand) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    const cut = 182; // the lever and the press dome above the reamer
    ctx.drawImage(a.im, 0, cut, a.w, a.h - cut, X(0), Y(cut), a.w * k, (a.h - cut) * k);
    if (j.orange) { // half a fruit on the reamer, squashed by the press
      ctx.save(); ctx.translate(x, Y(196) + sq * 3); ctx.scale(1 + sq * 0.15, 1 - sq * 0.3);
      ctx.beginPath(); ctx.arc(0, 0, 21, Math.PI, 0); ctx.closePath(); fs(glow(0, -8, 21, FRUIT().c), 3, FRUIT().oc); ell(0, 0, 21, 5, '#ffe0a8', 2.5, FRUIT().oc); ctx.restore();
    }
    ctx.drawImage(a.im, 0, 0, a.w, cut, X(0), Y(0) + sq * 10, a.w * k, cut * k);
    ctx.restore();
    drawGlass(x, Y(318) - 30, j.fill, 1);
    if (j.orange) for (let n = 0; n < PRESSES(); n++) circ(x - (PRESSES() - 1) * 11 + n * 22, Y(338), 6.5, n < j.press ? FRUIT().c : '#ffffff', 2.5, INK);
  };
}
