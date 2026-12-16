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
const artOK = (...ns) => ns.every(n => { const a = ART[n]; return a && (a.sizes || (a.im.complete && a.im.naturalWidth > 0)); });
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
// Fixed positions keep each ingredient in place as the player adds the others.
// Each cut is [x, y, width, height, rotation] relative to the sauce.
const PIZZA_CUTS = {
  pepperoni: [[-25,-8,15,11,0],[0,-14,15,10,0],[25,-8,15,11,0],
    [-10,0,16,11,0],[12,1,15,11,0],[-20,11,15,10,0],[6,13,16,11,0]],
  mushroom: [[-14,-12,12,10,-0.6],[5,-5,11,9,0.35],[-6,13,12,9,0.3],
    [29,2,12,10,0.85],[-31,2,12,10,-0.45]],
  olive: [[-20,0,8,6,0.1],[12,-13,8,6,-0.25],[18,10,9,6,-0.1],[-13,7,8,6,0.2],[0,2,8,6,-0.1]],
  pepper: [[-23,6,10,5,-0.42],[-5,-7,11,6,0.18],[26,9,11,5,2.45],[19,-3,11,6,1.3],[3,7,12,5,2.8]]
};
const PASTA_CUTS = {
  meatball: [[0,-9,22,21,0.25],[-18,0,20,20,-0.18],[15,3,21,20,0.08]],
  pmushroom: [[-21,-9,16,13,-0.4],[21,-8,17,13,0.6],[-5,7,15,12,0.2],[29,6,13,11,-0.55]],
  basil: [[-9,-11,13,17,-0.85],[2,-14,10,15,0.65],[6,7,11,15,0.96],[-25,5,10,14,-0.65]],
  peas: [[-29,-3,7,7,0],[-18,9,7,7,0],[-12,11,6,6,0],[0,1,7,7,0],
    [11,-7,7,7,0],[24,1,6,6,0],[19,10,7,7,0],[26,8,6,6,0]]
};
function dishCuts(layout, tops, cy = 0) {
  for (const id in layout) {
    if (!tops.includes(id)) continue;
    for (const [x, y, w, h, angle] of layout[id]) {
      ctx.save(); ctx.translate(x, cy + y); ctx.rotate(angle);
      ell(0, h * 0.32, w * 0.48, h * 0.24, 'rgba(76,30,6,.21)', 0);
      if (id === 'pepper') {
        ctx.scale(w / 14, h / 7);
        ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-5, -4, 0, -2);
        ctx.quadraticCurveTo(4, -3, 6, 1); ctx.lineCap = 'round';
        for (const [width, color] of [[4.6,'#384a13'],[3,'#69ab1a'],[1,'#b0e24a']]) {
          ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
        }
      } else if (id === 'peas') {
        circ(0, 0, w * 0.46, glow(-1, -1, w * 0.7, '#82ca22'), 0.95, '#39530b');
        gloss(-1, -1, 1.2, 0.8);
      } else if (!pic('pc_' + id, 0, 0, w, h)) topBit(id, 0, 0, w / 2.5, true);
      ctx.restore();
    }
  }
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
      if (tops.includes('cheese')) {
        if (o.cooked) {
          ctx.save(); ctx.globalAlpha *= 0.94;
          pic('cheese_melt', 0, -1, 76); ctx.restore();
        } else {
          for (const [u, v] of PIZZA_CUTS.pepperoni) pic('pc_mozz', u, v, 17, 11);
        }
      }
      dishCuts(PIZZA_CUTS, tops);
    }
    ctx.restore();
  };
}

/* ---------- upright tacos ---------- */
// Positions in the 100-wide sticker, measured from its top left. Each group
// starts at the landing point for the animation. Keep the filling visible
// between pieces even when every topping is present. [x, y, width, height, tilt]
const TACO_PIECES = {
  lettuce: [[54,3,23,14,0.25],[27,7,19,12,-0.5],[40,2,21,15,-0.1],
    [67,9,22,14,0.55],[79,18,19,14,1.05],[88,29,20,13,0.89],[92,41,15,10,1.35]],
  guac: [[66,11,24,14,0.49],[39,5,23,15,-0.22],[88,36,19,13,1.11]],
  tcheese: [[53,9,17,5,0.3],[28,7,15,6,-0.6],[39,10,17,5,0.17],[46,5,15,5,-0.56],
    [62,6,17,5,0.18],[67,17,15,5,0.63],[77,20,21,6,0.58],[83,28,15,5,1.5],
    [86,36,15,5,1.04],[35,9,13,5,-0.12],[57,4,14,5,-0.36]],
  salsa: [[53,5,12,10,0.3],[25,9,9,8,-0.24],[31,5,8,7,0.19],[60,9,8,7,-0.41],
    [79,20,11,10,0.58],[84,26,8,8,-0.18],[91,43,7,7,0.38]],
  corn: [[64,13,8,7,-0.22],[34,9,7,7,0.42],[40,7,6,6,-0.44],[72,15,7,6,0.82],
    [84,32,7,7,0.65],[90,30,6,7,-0.35],[48,3,6,6,0.2]]
};
function tacoHeight(choice) {
  const a = ART['tc_' + (choice || 'empty')];
  return 100 * a.h / a.w;
}
// Cache the individual cuts, not the assembled dish. The same art travels from the bowl.
function cachedFoodArt(key, w, h, draw) {
  if (spriteCache.has(key)) return spriteCache.get(key);
  const cut = document.createElement('canvas');
  cut.width = w * 4; cut.height = h * 4;
  withCtx(cut.getContext('2d', { willReadFrequently: true }), () => {
    ctx.translate(cut.width / 2, cut.height / 2); ctx.scale(4, 4);
    draw();
  });
  spriteCache.set(key, cut);
  return cut;
}
function tacoCut(id) {
  return cachedFoodArt('tacoCut:' + id, 24, 16, () => {
    ctx.lineJoin = ctx.lineCap = 'round';
    const shape = (d, color, edge, width = 1) => {
      const path = new Path2D(d);
      ctx.fillStyle = color; ctx.fill(path);
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.stroke(path); }
    };
    if (id === 'lettuce') {
      shape('M-10 2 Q-9 -5 -4 -3 Q0 -8 3 -4 Q9 -5 10 1 L6 5 Q2 2 -5 6 Z', '#64ae29', '#345a16');
      shape('M-9 -3 Q-6 -6 -4 -5 Q-1 1 4 0 L9 -3 L8 2 Q-1 6 -5 0 L-8 1 Z', '#b5e543', '#54851d', 0.8);
      shape('M-7 4 Q-4 -2 2 -2 L6 -5 L7 -2 Q1 0 -4 5 Z', '#dcf681', '#77ac25', 0.65);
    } else if (id === 'tcheese') {
      shape('M-10 -3 Q-4 -6 1 -3 L10 -5 L9 3 L1 6 L-9 4 Z', '#ff9612', '#a94b08', 1.25);
      shape('M-9 -2 L-4 -3 L2 -1 L9 -3 L8 0 L2 2 L-9 1 Z', '#ffdf64');
    } else if (id === 'guac') {
      shape('M-10 3 Q-10 -1 -6 -2 Q-4 -7 2 -5 Q7 -4 8 0 Q12 3 8 5 Q1 7 -8 5 Z', '#7db91e', '#3b6113');
      shape('M-8 2 Q-4 -5 1 -4 Q5 -4 6 0 Q0 -1 -1 2 Z', '#b6df3a');
      shape('M-5 0 Q-2 -4 2 -3 Q-1 -2 -3 0 Z', '#edffab');
      ell(4, 2, 1.7, 0.9, '#548a1b', 0); ell(-3, 3, 1.2, 0.75, '#609626', 0);
    } else if (id === 'salsa') {
      shape('M-9 -3 L-3 -6 L8 -4 Q11 -1 8 4 L1 6 L-9 4 Z', '#dc2f1c', '#842413', 1.4);
      shape('M-9 -3 L-3 -5 L8 -3 L2 1 L-7 0 Z', '#ff6e47');
      shape('M-6 -3 L-2 -4 L2 -3 L-4 -2 Z', '#ffe0ad');
      shape('M3 2 L8 -2 L7 3 L3 5 Z', '#ad2111');
    } else if (id === 'corn') {
      shape('M-9 -1 Q-9 -7 3 -6 Q11 -6 9 1 L5 5 Q0 7 -6 5 Z', '#ffbd14', '#9a5107', 1.55);
      ell(-1, -1, 7, 3.7, '#ffe74a', 0); ell(-3, -2, 3.5, 1.4, '#fffbc4', 0);
    }
  });
}
function tacoPiece(id, x, y, w, h, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  blit(tacoCut(id), 0, 0, w * 1.2, h * 4 / 3);
  ctx.restore();
}
{ const fallback = drawTaco;
  drawTaco = function (o, x, base, k = 1) {
    const n = 'tc_' + (o.choice || 'empty');
    if (!artOK(n)) return fallback(o, x, base, k);
    ctx.save(); ctx.translate(x, base); ctx.scale(k, k);
    ell(0, -1, 44, 6, 'rgba(0,0,0,.13)', 0);
    const h = tacoHeight(o.choice);
    ctx.translate(-50, 2 - h);
    ctx.drawImage(ART[n].im, 0, 0, 100, h);
    if (o.tops?.length) {
      // Mask the front lip so food sits behind the tortilla.
      ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(12, 20);
      ctx.bezierCurveTo(27, 2, 72, 9, 92, 63);
      ctx.lineTo(100, 63); ctx.lineTo(100, -16); ctx.closePath(); ctx.clip();
      for (const id in TACO_PIECES) {
        if (o.tops.includes(id)) for (const piece of TACO_PIECES[id]) tacoPiece(id, ...piece);
      }
    }
    ctx.restore();
  };
}

/* ---------- burger: stacked side-view layers ---------- */
// Each step is the exposed front edge of a layer. The rest overlaps the food below.
// Keep assembly order independent of the alphabetic order used to match tickets.
const BURGER_LAYERS = [['bcheese', 6], ['btomato', 10], ['pickle', 7], ['onion', 4]];
function burgerLayer(id, y) {
  ctx.save(); ctx.translate(0, y);
  if (id === 'bcheese') {
    // Two cheddar corners hang over the patty.
    ctx.beginPath(); ctx.moveTo(-44, -6);
    ctx.quadraticCurveTo(-42, -20, 0, -20); ctx.quadraticCurveTo(42, -19, 44, -6);
    ctx.lineTo(36, 8); ctx.quadraticCurveTo(34, 13, 29, 8);
    ctx.bezierCurveTo(13, -3, -8, -4, -26, 10);
    ctx.quadraticCurveTo(-31, 15, -34, 10); ctx.closePath();
    const cheddar = ctx.createLinearGradient(0, -8, 0, 11);
    cheddar.addColorStop(0, '#ff9b0a'); cheddar.addColorStop(0.46, '#ffdf40'); cheddar.addColorStop(1, '#ffad0b');
    fs(cheddar, 2, '#743909');
    gloss(-29, 3, 3, 1.3, 0.75); gloss(27, 2, 4, 1.1, 0.7);
  } else if (id === 'btomato') {
    for (const x of [-19, 18]) {
      ell(x, -8, 23, 10, '#c82c12', 1.8, '#78240f');
      ell(x, -11, 23, 8, glow(x, -8, 20, '#ff4626'), 1.3, '#96220f');
      gloss(x - 6, -5, 5, 1);
    }
  } else if (id === 'pickle') {
    for (const x of [-27, 26, 1]) {
      ctx.save(); ctx.translate(x, -6); ctx.rotate(x * 0.005);
      ell(0, 0, 16, 6, '#59931d', 1.6, '#364612');
      ell(0, -3, 16, 5.5, glow(0, -3, 14, '#9cce39'), 1.4, '#4f6813');
      for (const u of [-9, -4, 2, 7]) ell(u, -1.5, 1.6, 0.8, '#eef8a0', 0);
      for (let i = -10; i <= 10; i += 5) line(i, 2, i, 4, 1, '#38560f');
      ctx.restore();
    }
  } else {
    // The back halves tuck beneath the bun.
    ell(0, -8, 39, 6, '#8a3263', 1.4, '#54213f');
    for (const x of [-14, 14]) {
      ell(x, -9, 25, 6, null, 6.5, '#612454');
      ell(x, -9, 25, 6, null, 4.5, '#c958a5');
      ell(x, -10, 25, 6, null, 2.4, '#ffcfec');
    }
  }
  ctx.restore();
}
{ const fallback = drawBurger;
  drawBurger = function (o, x, base, k = 1) {
    const layers = BURGER_LAYERS.filter(([id]) => o.tops?.includes(id));
    const greens = o.tops?.includes('lettuce') ? 9 : 0;
    if (!artOK('bun_bot', 'bun_top', 'ly_lettuce') || (o.choice && !artOK('pat_' + o.choice))) return fallback(o, x, base, k);
    const depth = layers.reduce((sum, layer) => sum + layer[1], 0);
    const bunY = (o.choice ? -33 : -14) - greens;
    const h = depth - bunY + 86 * ART.bun_top.h / ART.bun_top.w;
    const fit = Math.min(1, 100 / h);
    ctx.save(); ctx.translate(x, base); ctx.scale(k * Math.sqrt(fit), k * fit);
    ell(0, 0, 44, 6, 'rgba(72,34,13,.16)', 0);
    picB('bun_bot', 0, 2, 84);
    if (greens) picB('ly_lettuce', 0, -10, 96);
    if (o.choice) picB('pat_' + o.choice, 0, -13 - greens, 88);
    let y = bunY;
    for (const [id, step] of layers) { burgerLayer(id, y); y -= step; }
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
    // Expose looping strands around the sauce, inside the lip of the bowl.
    blit(cachedFoodArt('spaghettiStrands', 86, 38, () => {
      ctx.beginPath(); ctx.ellipse(0, 0, 42, 18, 0, 0, TAU); ctx.clip();
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 26, Math.sin(a) * 9, 15, 6, Math.sin(a * 2) * 0.42, 0, TAU);
        ctx.strokeStyle = '#cc7518'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#ffda63'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = '#fff3a3'; ctx.lineWidth = 0.8; ctx.stroke();
      }
    }), 0, cy + 2, 86, 38);
    if (o.choice) pic('sauce_' + (o.choice === 'tomato' ? 'tomato' : o.choice === 'pesto' ? 'pesto' : 'white'), 0, cy - 1, 67, 30);
    const tops = o.tops || [];
    dishCuts(PASTA_CUTS, tops, cy);
    if (tops.includes('parmesan')) blit(cachedFoodArt('parmesanShavings', 62, 32, () => {
      // Fine curls fall over the finished dish, including the tops of meatballs.
      for (let i = 0; i < 68; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 1) / 68);
        const u = 28 * r * Math.cos(a), v = 13 * r * Math.sin(a);
        ctx.save(); ctx.translate(u, v); ctx.rotate(i * 0.78);
        const length = 1 + (i % 5) * 0.57;
        ctx.beginPath(); ctx.moveTo(-length / 2, 0.25); ctx.lineTo(length / 2, -0.7);
        ctx.lineTo(length * 0.38, 0.5); ctx.lineTo(-length * 0.32, 0.9); ctx.closePath();
        fs(i % 3 ? '#fffde6' : '#ffe9a3', 0.24, '#cca259'); ctx.restore();
      }
    }), 0, cy - 3, 62, 32);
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
    if(g.district)return districtBin(g.tops[ti].art);
    const id = g.tops[ti].id, n = id === 'lettuce' ? (g.id === 'burger' ? 'bin_lettuce_b' : 'bin_lettuce_t') : 'bin_' + id;
    if (!artOK(n)) return tbsA(g, ti);
    return sprite('gtopA|' + g.id + '|' + ti, 120, 120, (cx, cy) => { shadowOn(8, 5, 0.2); picFit(n, cx, cy + 48, 111, 105); shadowOff(); });
  };
}
{ const cbsA = choiceBinSprite;
  choiceBinSprite = function (g, ci) {
    if(g.district)return districtBin(g.choices[ci].art);
    const ch = g.choices[ci], fill = g.mode === 'fill';
    const n = fill ? 'raw_' + ch.id : 'pot_' + (ch.id === 'tomato' ? 'tomato' : ch.id === 'pesto' ? 'pesto' : 'white');
    if (!artOK(n)) return cbsA(g, ci);
    return sprite('gchA|' + g.id + '|' + ci, 120, 120, (cx, cy) => {
      shadowOn(8, 5, 0.2); picFit(n, cx, cy + 48, 113, fill ? 99 : 104); shadowOff();
    });
  };
}

/* ---------- drinks, sides, cupcakes, cookies ---------- */
// Local coordinates match the centred food art, so details scale on tickets too.
function finishDrink(key) {
  if (key === 's') {
    ctx.translate(-3,-18);
    line(1, -28, 4, -33, 1.5, '#577236');
    circ(0, -26, 4, glow(-1, -27, 5, '#ec3440'), 1, '#8d2927');
    gloss(-1, -27, 1, 0.8);
    return;
  }
  const top = key === 'o' ? -12 : -17;
  for (const [x,dy,r] of [[-7,4,-0.3],[3,6,0.34],[8,1,-0.15]]) {
    ctx.save(); ctx.translate(x, top + dy); ctx.rotate(r);
    rr(-4,-4,8,8,2); fs('rgba(255,255,255,.32)',0.8,'rgba(255,255,255,.68)');
    line(-2,-2,1,-2,1.1,'#fff'); ctx.restore();
  }
  for (const [x,y] of [[-6,9],[7,18],[4,1],[-4,21]]) gloss(x,y,0.95,1.25,0.65);
  if (key === 'l' || key === 'g') {
    for (const a of [-0.6,0.5]) {
      ctx.save(); ctx.translate(-12,-33); ctx.rotate(a);
      leafPath(0,-4,5,0); fs('#70b540',0.9,'#396523');
      line(0,-1,0,-6,0.7,'#d4ed86'); ctx.restore();
    }
  }
}
function finishSide(id) {
  if (id === 'nachos') {
    for (const [x,y,a] of [[-16,-1,-0.4],[-7,-5,0.2],[5,-2,-0.5],[12,6,0.2],[-5,9,0.55],[17,-9,0.3]]) {
      tacoPiece('salsa', x, y, 6, 5, a);
      rr(x+2,y-3,2.5,2.5,0.6); fs('#fffde1',0.35,'#a85b2a');
    }
    tacoPiece('guac',0,2,14,9,-0.2);
  } else if (id === 'fries') {
    ell(0,14,10,8,'#ffefbb',1.3,'#8b3116');
    starPath(0,14,6,5,0.54); fs('#ffa424',0.9,'#ad4209');
    for (const [x,y] of [[-14,-14],[-6,-19],[1,-9],[9,-17],[13,-10],[-10,-7]]) gloss(x,y,0.7,1.3,0.95);
  } else if (id === 'churro' || id === 'gbread' || id === 'bstick') {
    // Diagonal stripes follow the baked ridges.
    ctx.save(); ctx.rotate(id === 'churro' ? -0.78 : -0.65);
    for (let j=0;j<20;j++) {
      const x = (j*11 % 37)-18, y = Math.sin(j*2.1)*10+2;
      if (id === 'churro') circ(x,y,0.65,'#fff5d2',0);
      else line(x,y,x+1.5,y-0.8,1.3,j%3 ? '#52832b' : '#fff6af');
    }
    ctx.restore();
  } else if (id === 'cone' || id === 'sundae' || id === 'gelato') {
    const y = id === 'cone' ? -16 : -9;
    for (let j=0;j<10;j++) {
      const x = j*8 % 23 - 11, dy = y + 6*Math.sin(4*j);
      line(x,dy,x+1.8,dy+(j%2 ? 1 : -1),1.7,id === 'gelato' ? '#673a26' : ['#fc5951','#ffe072','#40b8ae','#894226'][j%4]);
    }
    if (id === 'cone') {
      ctx.beginPath(); ctx.moveTo(-12,-20); ctx.quadraticCurveTo(-8,-30,2,-27);
      ctx.lineWidth=2; ctx.strokeStyle='rgba(255,255,255,.65)'; ctx.stroke();
    }
  } else if (id === 'cocoa') {
    for (let i=0;i<15;i++) circ(9*Math.sin(i*3.6)-5,-11+Math.cos(i*2)*4,0.59,'#985531',0);
    heartPath(-5,12,7); fs('#ff8193',1.2,'#ac435b');
  } else if (id === 'donut') {
    for (let i=0;i<16;i++) {
      const a = i*TAU/16, r = 16 + i%3*2;
      circ(r*Math.cos(a),-2+r*Math.sin(a)*0.84,0.95,'#fffbe6',0);
    }
  }
}
const DRINK_PIC = { o: 'dr_o', l: 'dr_l', g: 'dr_g', p: 'dr_p', s: 'dr_s' };
{ const dgA = drawGlass;
  drawGlass = function (x, y, fill, k = 1) {
    const f = FRUIT(), n = f && DRINK_PIC[f.key];
    if (!(fill >= 1) || !n || !artOK(n)) return dgA(x, y, fill, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picB(n, n === 'dr_l' || n === 'dr_g' ? -6 : 0, 36, n === 'dr_l' || n === 'dr_g' ? 66 : n === 'dr_p' ? 52 : 46); finishDrink(f.key); ctx.restore();
  };
}
{ const dsA = drawSide;
  drawSide = function (id, x, y, k = 1) {
    const n = 'sd_' + id; if (!artOK(n)) return dsA(id, x, y, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picFit(n, 0, 30, 64, 62); finishSide(id); ctx.restore();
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
    if(kind==='base' && P?.g?.district){
      blit(districtBin(P.g.base),x,y+(32-supplyFoot*.84)*k,120,120,k*.84);return;
    }
    const n = kind === 'base' && P && P.g && BASE_PIC[P.g.id];
    if (!n || !artOK(n)) return giA(kind, x, y, k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); picFit(n, 0, 32, n === 'taco_rack' ? 105 : 99, n === 'pasta_box' ? 96 : 86); ctx.restore();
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
// Reflections and trim are baked into the appliance sprite, behind food and timers.
function finishCooker(type, cx, cy) {
  ctx.save(); ctx.translate(cx,cy);
  const shine = 'rgba(255,255,255,.48)', steel = '#5c5152';
  if (type === 'grill') {
    for (let x=-68; x<=68; x+=8) line(x,-65,x,-61,3,steel);
    for (let x=-62; x<63; x+=12) line(x,-54,x-5,-34,1,'rgba(255,230,176,.21)');
    line(-89,-26,86,-26,2,shine);
    for (const s of [-1,1]) {
      for(let j=0;j<3;j++) line(36*s,64+j*6,68*s,64+j*6,2.6,steel);
      line(56*s,30,70*s,45,4,shine);
      line(47*s,30,55*s,39,2,shine);
    }
  } else if (type === 'oven') {
    line(-62,10,62,10,2,shine);
    for (const dx of [-1,1]) {
      for(let i=0;i<4;i++) line(dx*(63+i*5),-53,dx*(63+i*5),-42,2.3,'#376c54');
    }
    line(-62,63,62,63,2.5,'#b4a39a'); line(-62,67,62,67,2,'#302623');
    line(-70,80,70,80,2,'#4a9376'); line(-68,83,68,83,1.8,shine);
  } else if (type === 'pot') {
    line(-85,-40,85,-40,2,shine);
    for (let j=0;j<5;j++) line(-16+j*8,-16,-16+j*8,-7,3,'#ae7552');
    line(-56,21,56,21,2,shine);
    rr(-79,85,158,6,3); fs('#bf8968',0);
    line(-75,89,75,89,2,shine);
  } else {
    // Firebrick arch with radial joints and a dark hearth.
    for(let i=1;i<10;i++) {
      const a=Math.PI*i/10, u=Math.cos(a), v=Math.sin(a);
      line(51*u,51-51*v,64*u,51-64*v,2.4,'#975739');
      line(51*u+1,52-51*v,64*u+1,52-64*v,1,'#ffe0aa');
    }
    line(-48,66,48,66,3,'#78412a');
    for (let x=-34; x<=36; x+=17) ell(x,62,5,1.5,'#ffbe51',0);
  }
  ctx.restore();
}
{ const osA = ovenSprite;
  ovenSprite = function () { if (!artOK('ap_oven')) return osA();
    return sprite('ovenA', 220, 250, (cx, cy) => { shadowOn(14, 8, 0.25); const a = ART.ap_oven, w = 196, h = w * a.h / a.w; ctx.drawImage(a.im, cx - w / 2, cy + 114 - h, w, h); shadowOff(); finishCooker('oven',cx,cy); }); };
}
{ const ckA = cookerSprite;
  cookerSprite = function (g) {
    if(g.district&&g.index===2)return sprite('station|'+g.id,220,250,(x,y)=>{ctx.save();ctx.translate(x,y-20);ctx.scale(1.1/OVEN_K,1.1/OVEN_K);districtMachine(g,3,[null,null,null]);ctx.restore();});
    if(g.district&&g.index!==2&&g.index!==7)return sprite('station|'+g.id,220,250,(x,y)=>marketFit(64+g.index,x,y+68,204,144));
    if (g.cooker === 'grill' && artOK('ap_grill')) return sprite('cookerA|grill', 220, 250, (cx, cy) => { shadowOn(14, 8, 0.25); const a = ART.ap_grill, w = 204, h = w * a.h / a.w; ctx.drawImage(a.im, cx - w / 2, cy - 76, w, h); shadowOff(); finishCooker('grill',cx,cy); });
    if (g.cooker === 'pot' && artOK('ap_stove')) return sprite('cookerA|pot', 220, 250, (cx, cy) => { // the stove body only: the game draws its own pots on top
      const a = ART.ap_stove, sy = Math.ceil(a.h * 0.35);
      shadowOn(12, 6, 0.22);
      ctx.drawImage(a.im, 0, sy, a.w, a.h - sy, cx - 100, cy - 34, 200, 148);
      shadowOff();
      rr(cx - 99, cy - 45, 198, 14, 6); fs(vgrad(cy - 45, cy - 31, '#77717a', '#37333a'), 3, INK); finishCooker('pot',cx,cy);
    });
    if (g.cooker === 'oven' && artOK('ap_pizza')) return sprite('cookerA|oven', 220, 250, (cx, cy) => { // the sticker brick oven: pizzas sit on its hearth
      const a = ART.ap_pizza, w = 226, k = w / a.w, h = a.h * k, top = cy + 68 - 272 * k; // hearth floor is at y 272 in the picture
      shadowOn(14, 8, 0.25); ctx.drawImage(a.im, cx - w / 2, top, w, h); shadowOff();
      const fy = top + 262 * k, gl = ctx.createRadialGradient(cx, fy, 4, cx, fy - 10, 70); gl.addColorStop(0, 'rgba(255,170,60,.7)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, top + 272 * k, 76 * k * 1.0, 92 * k, 0, Math.PI, 0); ctx.closePath(); ctx.clip(); ctx.fillStyle = gl; ctx.fillRect(cx - 80, top, 160, h); ctx.restore(); finishCooker('brick',cx,cy); });
    return ckA(g);
  };
}
// v0.38: the juicer is the sticker lever press; the glass sits on its drip tray and the press comes down as you squeeze
{ const djA = drawJuicer;
  drawJuicer = function (x, y, j) {
    if (!artOK('ap_juicer')) return djA(x, y, j);
    ctx.save(); ctx.translate(x,y);
    if (S().leftHand) ctx.scale(-1,1);
    // Separate the original handle and reamer so there's space for the live glass.
    const a = ART.ap_juicer, sq = j.squeeze || 0;
    rr(-51,42,102,29,12); fs(vgrad(42,71,'#fff9ea','#d6a97a'),4,INK);
    ell(0,45,49,12,'#fff4dc',3,INK);
    ell(0,45,36,8,'#948782',2.5,INK);
    rr(-44,-76,13,118,5); fs(vgrad(-76,42,'#fff8dc','#998983'),3,INK);
    line(-39,-68,-39,32,2.5,'#ffeed4');
    line(-36,-68,0,-68,10,INK); line(-36,-68,0,-68,5,'#e7d6c3');
    line(-36,-32,0,-32,9,INK); line(-36,-32,0,-32,4,'#ecdccc');
    rr(-5,-20,10,12,4); fs('#beaaa3',2.5,INK);
    // Follow the tapered bowl to exclude the old machine foot from the crop.
    ctx.save(); ctx.beginPath(); ctx.moveTo(-36,-58); ctx.lineTo(36,-58);
    ctx.lineTo(36,-42); ctx.lineTo(24,-20); ctx.lineTo(21,-14); ctx.lineTo(-21,-14);
    ctx.lineTo(-24,-20); ctx.lineTo(-36,-42); ctx.closePath(); ctx.clip();
    ctx.drawImage(a.im,23,181,152,112,-36,-58,72,43); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-24,-23); ctx.quadraticCurveTo(-23,-11,0,-15);
    ctx.quadraticCurveTo(23,-11,24,-23); fs('#fdf1e5',2,INK);
    if (j.orange) {
      ctx.save(); ctx.translate(0,-51+sq*4); ctx.scale(1+sq*0.15,1-sq*0.3);
      ctx.beginPath(); ctx.arc(0,0,20,Math.PI,0); ctx.closePath(); fs(glow(0,-8,21,FRUIT().c),3,FRUIT().oc);
      ell(0,0,20,5,'#ffe0a8',2.5,FRUIT().oc); ctx.restore();
    }
    ctx.drawImage(a.im,0,0,a.w,182,-42,-136+sq*10,a.w*0.42,76);
    ctx.restore();
    const size = j.fill >= 1 ? 0.63 : 0.73;
    drawGlass(x,y+45-(j.fill >= 1 ? 36 : 32)*size,j.fill,size);
    if (j.orange) for (let n=0;n<PRESSES();n++) circ(x-(PRESSES()-1)*11+n*22,y+61,6.5,n<j.press?FRUIT().c:'#ffffff',2.5,INK);
  };
}
