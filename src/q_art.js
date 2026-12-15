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
  const per = list.length <= 2 ? 5 : list.length === 3 ? 4 : 3, n = per * list.length, pts = spreadPts(n);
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
      scatterTops(tops, 0, 0, 30, 15, 5.6, o.cooked, t => t === 'cheese' && o.cooked);
    }
    ctx.restore();
  };
}

/* ---------- taco: a side-view shell, the filling and toppings poke out of the open top ---------- */
{ const dtA = drawTaco;
  drawTaco = function (o, x, base, k = 1) {
    if (!artOK('taco_side', 'fill_beef', 'fill_chicken', 'fill_beans')) return dtA(o, x, base, k);
    ctx.save(); ctx.translate(x, base - 26 * k); ctx.scale(k, k);
    ell(0, 26, 46, 7, 'rgba(0,0,0,.12)', 0);
    const a = ART.taco_side, W = 92, H = W * a.h / a.w * 1.12, top = 26 - H; // the shell stands with its fold at the bottom
    ctx.rotate(-0.1);
    const shell = (dy, im) => { ctx.save(); ctx.translate(0, top + H / 2 + 8 + dy); ctx.scale(1, -1); ctx.drawImage(im, -W / 2, -H / 2, W, H); ctx.restore(); };
    // the back half of the shell, a little darker, peeks up behind the filling
    shell(-12, tintSprite('taco_side', 'rgba(150,90,0,.22)'));
    if (o.choice) [[-28, 10], [-9, 4], [10, 4], [28, 10]].forEach(([u, v]) => pic('fill_' + o.choice, u, top + v, 34));
    const tops = o.tops || [];
    // toppings take turns along the opening so each one shows
    if (tops.length) { const n = Math.max(4, Math.min(6, tops.length * 2)); for (let i = 0; i < n; i++) { const u = -32 + i * 64 / (n - 1), t = tops[i % tops.length]; topBit(t, u, top - 4 + Math.pow(u / 40, 2) * 8 - (i % 2) * 3, 6.2, true); } }
    shell(0, a.im);
    ctx.restore();
  };
}

/* ---------- burger: stacked side-view layers ---------- */
// [picture, width, how much of its height it adds]: enough that every layer shows as its own clear band
const BLAYER = { bcheese: ['ly_bcheese', 90, 0.4], lettuce: ['ly_lettuce', 98, 0.48], btomato: ['ly_btomato', 82, 0.58], pickle: ['ly_pickle', 78, 0.55], onion: ['ly_onion', 78, 0.55] };
const bh = (n, w) => w * ART[n].h / ART[n].w;
{ const dbA = drawBurger;
  drawBurger = function (o, x, base, k = 1) {
    if (!artOK('bun_bot', 'bun_top', 'pat_patty', 'pat_chickp', 'pat_veggie', 'ly_bcheese', 'ly_lettuce', 'ly_btomato', 'ly_pickle', 'ly_onion')) return dbA(o, x, base, k);
    const tops = (o.tops || []).filter(t => BLAYER[t]);
    // tall burgers shrink a little so they still fit in order bubbles and on plates
    let total = bh('bun_bot', 84) * 0.5 + (o.choice ? bh('pat_' + o.choice, 88) * 0.55 : 0) + tops.reduce((a, t) => a + bh(BLAYER[t][0], BLAYER[t][1]) * BLAYER[t][2], 0) + bh('bun_top', 86) - 6;
    const f = Math.min(1, 108 / total); // grows taller with each layer, only shrinking for the very tallest
    ctx.save(); ctx.translate(x, base - 4 * k); ctx.scale(k, k);
    ell(0, 3, 44, 7, 'rgba(0,0,0,.12)', 0);
    ctx.scale(f, f);
    let y = 6; y -= picB('bun_bot', 0, y, 84) * 0.5;
    if (o.choice) y -= picB('pat_' + o.choice, 0, y, 88) * 0.55;
    tops.forEach(t => { const L = BLAYER[t]; y -= picB(L[0], 0, y + 2, L[1]) * L[2]; });
    picB('bun_top', 0, y + 6, 86);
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
    scatterTops(o.tops, 0, cy - 1, 22, 8, 5, true);
    ctx.restore();
  };
}

/* ---------- raw and cooked fillings / patties (grill, flyers) ---------- */
function tintSprite(n, col) { // a paler "raw" copy of a picture
  const a = ART[n];
  return sprite('tint|' + n + '|' + col, a.w / 2, a.h / 2, (cx, cy) => { ctx.drawImage(a.im, cx - a.w / 4, cy - a.h / 4, a.w / 2, a.h / 2); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = col; ctx.fillRect(0, 0, a.w, a.h); ctx.globalCompositeOperation = 'source-over'; });
}
{ const dfA = drawFillPile;
  drawFillPile = function (id, x, y, k, cooked, single) { // single: one big patty (on the grill, one per spot)
    if (PATTY[id]) {
      if (!artOK('pat_' + id, 'pat_raw')) return dfA(id, x, y, k, cooked);
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      const one = (a, b) => { if (id === 'patty') { picB(cooked ? 'pat_patty' : 'pat_raw', a, b + 8, 48); return; }
        if (cooked) { picB('pat_' + id, a, b + 8, 48); return; }
        const c = tintSprite('pat_' + id, 'rgba(255,236,220,.45)'), h = 40 * ART['pat_' + id].h / ART['pat_' + id].w; ctx.drawImage(c, a - 24, b + 8 - h * 1.2, 48, h * 1.2); };
      if (single) { ctx.scale(1.3, 1.3); one(0, -2); } else { one(0, -10); one(-20, 2); one(20, 2); }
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
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picB(n, n === 'dr_l' || n === 'dr_g' ? -6 : 0, 34, n === 'dr_l' || n === 'dr_g' ? 66 : n === 'dr_p' ? 52 : 46); ctx.restore();
  };
}
{ const dsA = drawSide;
  drawSide = function (id, x, y, k = 1) {
    const n = 'sd_' + id; if (!artOK(n)) return dsA(id, x, y, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picFit(n, 0, 30, 64, 62); ctx.restore();
  };
}
const CUP_PIC = { liner: 'cup_liner', raw: 'cup_raw', half: 'cup_half', baked: 'cup_baked', burnt: 'cup_burnt' };
const FROST_PIC = { vanilla: 'fr_vanilla', straw: 'fr_straw', choc: 'fr_choc' };
{ const csA = cupcakeSprite;
  cupcakeSprite = function (o, k = 1) {
    const st = o.state || 'baked';
    if (!artOK(CUP_PIC[st], 'fr_vanilla', 'fr_straw', 'fr_choc', 'sprinkles', 'pc_cherry')) return csA(o, k);
    const key = `cupA|${o.tf ? o.tf.join('') : ''}|${o.frost || '-'}|${o.tiers == null ? 3 : o.tiers}|${o.spr ? 1 : 0}|${o.cherry ? 1 : 0}|${st}`;
    return sprite(key, 110, 150, (cx, cy) => {
      const x = cx, y = cy + 22;
      shadowOn(6, 4, 0.2); picB(CUP_PIC[st], x, y + 46, 92); shadowOff();
      if (!o.frost || st === 'liner') return;
      // each layer is a whole little swirl stacked on the one below (wide and low at the bottom, a small peak on top),
      // so the cupcake grows into a soft tower as you add layers, and mixed flavours read as neat stripes
      const tiers = o.tiers == null ? 3 : o.tiers, R = ART.fr_vanilla.h / ART.fr_vanilla.w;
      const LW = [86, 68, 48], LH = [0.46, 0.52, 0.72], SINK = [0, 0.52, 0.45];
      let bot = y + 3, topY = bot;
      for (let ti = 0; ti < tiers; ti++) {
        const fl = (o.tf && o.tf[ti]) || o.frost, w = LW[ti], h = w * R * LH[ti];
        if (ti) bot = topY + h * SINK[ti];
        ctx.save(); ctx.translate(x, bot); ctx.scale(1, LH[ti]); if (ti) shadowOn(4, 2, 0.16); picB(FROST_PIC[fl], 0, 0, w); shadowOff(); ctx.restore();
        topY = bot - h;
      }
      if (o.spr) pic('sprinkles', x, y + 3 - (y + 3 - topY) * 0.5, tiers === 3 ? 60 : tiers === 2 ? 66 : 70);
      if (o.cherry) pic('pc_cherry', x + 2, topY - 1, 25);
    });
  };
}
{ const dcA = drawCookie;
  drawCookie = function (x, y, k = 1) {
    if (xmas() || !artOK('cookie')) return dcA(x, y, k);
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
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picFit(n, 0, 34, 96, n === 'pasta_box' ? 96 : 80); ctx.restore();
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
    if (g.cooker === 'grill' && artOK('ap_grill')) return sprite('cookerA|grill', 220, 250, (cx, cy) => { shadowOn(14, 8, 0.25); const a = ART.ap_grill, w = 204, h = w * a.h / a.w; ctx.drawImage(a.im, cx - w / 2, cy - 64, w, h); shadowOff(); });
    if (g.cooker === 'pot' && artOK('ap_stove')) return sprite('cookerA|pot', 220, 250, (cx, cy) => { // the stove body only: the game draws its own pots on top
      shadowOn(14, 8, 0.25); const a = ART.ap_stove, sy = a.h * 0.3, w = 200, h = w * (a.h - sy) / a.w; ctx.drawImage(a.im, 0, sy, a.w, a.h - sy, cx - w / 2, cy - 18, w, h); shadowOff(); });
    if (g.cooker === 'oven' && artOK('ap_pizza')) return sprite('cookerA|oven', 220, 250, (cx, cy) => { // the sticker brick oven: pizzas bake on its hearth
      shadowOn(14, 8, 0.25); const a = ART.ap_pizza, w = 214, h = w * a.h / a.w, top = cy - 112; ctx.drawImage(a.im, cx - w / 2, top, w, h); shadowOff();
      const gl = ctx.createRadialGradient(cx, top + h * 0.6, 4, cx, top + h * 0.6, 48); gl.addColorStop(0, 'rgba(255,170,60,.85)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, top + h * 0.6, 40, 34, 0, Math.PI, 0); ctx.lineTo(cx + 40, top + h * 0.69); ctx.lineTo(cx - 40, top + h * 0.69); ctx.closePath(); ctx.clip(); ctx.fillStyle = gl; ctx.fillRect(cx - 50, top, 100, h); ctx.restore(); });
    return ckA(g);
  };
}

/* ---------- v0.34: juicer and stove pots in sticker style ---------- */
{ const djA = drawJuicer;
  drawJuicer = function (x, y, j) {
    const I = INK, f = FRUIT();
    // body: a rounded tower behind the glass, on a little base
    ell(x, y + 54, 50, 9, 'rgba(0,0,0,.12)', 0);
    rr(x - 46, y + 40, 92, 16, 8); fs(vgrad(y + 40, y + 56, '#ffffff', '#e8dcd2'), 3.5, I);
    rr(x - 38, y - 64, 76, 108, 22); fs(vgrad(y - 64, y + 44, '#ffffff', '#f2e6dc'), 3.5, I); gloss(x - 22, y - 50, 8, 14, 0.6);
    // press dots: how many squeezes are left
    if (j.orange) for (let k = 0; k < PRESSES(); k++) circ(x - (PRESSES() - 1) * 9 + k * 18, y - 18, 5.5, k < j.press ? f.c : '#ffffff', 2, I);
    // spout, then the glass under it
    rr(x - 7, y - 14, 14, 12, 4); fs('#d6dee6', 2.5, I);
    if (j.fill > 0 && j.fill < 1 && j.squeeze > 0.05) line(x, y - 2, x, y + 20, 3, f.drink ? f.drink[1] : '#ffb347');
    drawGlass(x, y + 22, j.fill, 0.82);
    // the bowl and reamer cone on top
    const sq = j.squeeze, cy = y - 64;
    ctx.beginPath(); ctx.ellipse(x, cy, 44, 14, 0, 0, Math.PI); ctx.closePath(); fs(vgrad(cy, cy + 14, '#f4f8fb', '#c8d4de'), 3.5, I);
    ell(x, cy, 44, 9, '#e2eaf0', 3.5, I);
    ctx.beginPath(); ctx.moveTo(x - 22, cy); ctx.quadraticCurveTo(x - 6, cy - 30, x, cy - 34); ctx.quadraticCurveTo(x + 6, cy - 30, x + 22, cy); ctx.closePath(); fs(glow(x - 4, cy - 20, 24, '#fff2b0'), 3, I);
    for (let k = -2; k <= 2; k++) line(x + k * 7, cy - 1, x + k * 1.5, cy - 30, 1.6, 'rgba(168,128,10,.55)');
    gloss(x - 8, cy - 18, 3, 6, 0.7);
    if (j.orange) {
      ctx.save(); ctx.translate(x, cy - 26 + sq * 10); ctx.scale(1 + sq * 0.15, 1 - sq * 0.25);
      ctx.beginPath(); ctx.arc(0, 0, 25, Math.PI, 0); ctx.closePath(); fs(glow(-6, -12, 25, f.c), 3.5, I);
      ell(0, 0, 25, 6, shade(f.c, 0.45), 3, I); gloss(-10, -14, 5, 3, 0.7); ctx.restore();
    }
  };
}
