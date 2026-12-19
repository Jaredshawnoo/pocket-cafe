/* =====================================================================
   6. GAME RULES - levels, customers, step-by-step cooking and serving
      Cupcake: flour + egg + sugar + milk in the bowl -> whisk -> pour into a paper case -> oven
               -> take out -> 3 frosting swirls -> toppings -> serve
      Cookie:  flour + egg + sugar + choc chips in the bowl -> whisk -> scoop -> oven -> take out -> serve
      Juice:   orange on the juicer -> press it -> serve
   ===================================================================== */
const PRICE = { cup: 8, juice: 5, cookie: 4 };
const UNLOCKS = ['straw', 'juice', 'choc', 'spr', 'cookie', 'vanilla', 'cherry', null, 'donut', null, null, 'cocoa']; // null = no new item that level
const NEW_INFO = { straw: 'Strawberry cupcakes', juice: 'Fresh orange juice', choc: 'Chocolate frosting', spr: 'Rainbow sprinkles', cookie: 'Chocolate chip cookies', vanilla: 'Vanilla frosting', cherry: 'Cherry on top' };
const LEVEL_N = 20, MAIN_N = 15; // 15 main levels + an Expert row (16-20) that opens after level 15
// expert levels: bigger orders, less patience, customers closer together
const patienceOf = i => (i < MAIN_N ? Math.max(42, 62 - i * 1.5) : 40 - (i - MAIN_N) * 1.5);
const gapOf = i => (i < MAIN_N ? Math.max(7, 13 - i * 0.4) : 6.4 - (i - MAIN_N) * 0.25);
const itemsOf = i => (i < 2 ? 1 : i < 6 ? 2 : 3) + (i >= MAIN_N ? 1 : 0);
const NCUST = [4, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 12, 13, 13, 14, 15, 16, 17];
function levelSpec(i) {
  const have = UNLOCKS.slice(0, Math.min(UNLOCKS.length, i + 1)).filter(Boolean);
  return { i, have, newItem: i < UNLOCKS.length ? UNLOCKS[i] : null,
    // a prettier café (shop makeovers) brings more customers each day
    n: NCUST[i] + CAFE[cafeTier()].more + (relaxed() ? 0 : D().more),
    maxItems: clamp(itemsOf(i) + (relaxed() ? 0 : D().items), 1, 4),
    patience: patienceOf(i) * D().pat, gap: gapOf(i) * (1 - 0.05 * cafeTier()) * (relaxed() ? 1 : D().gap) };
}
const itemPrice = it => (it.t === 'main' ? (P && P.g ? P.g.price : 10) + 2 * it.tops.length : it.t === 'cup' ? PRICE.cup + (it.spr ? 2 : 0) + (it.cherry ? 2 : 0) : PRICE[it.t]);
// Orders (Dec 19, Jared's wife: "each order should be random as when she starts the level it's always the same thing"):
// an ordinary level draws fresh guests and orders every time it starts (and Chef Challenge and Team Cook every time they
// top up). The level still decides how many guests, how big the orders get and which new food to show off, and the star
// goals are worked out from the orders actually drawn, so every try is as fair as the last. Games played side by side
// keep the level's own fixed orders, so every player gets the same guests: Kitchen Clash, Online Clash and Knockout.
// (ordersFixed: the old-stars fix in zj_stars.js rebuilds a level's star goals from its fixed orders, as they were when
// those stars were won.)
let ordersFixed = 0;
const sharedOrders = () => ordersFixed > 0 || (typeof BATTLE !== 'undefined' && BATTLE.on) || (typeof KO !== 'undefined' && KO.on);
const orderRng = seed => mulberry32(sharedOrders() ? seed : (Math.random() * 4294967296) >>> 0);
function genCustomers(sp) {
  const r = orderRng(4242 + sp.i * 977), pk = a => a[(r() * a.length) | 0];
  const frosts = sp.have.filter(h => FROST[h]), list = [];
  for (let k = 0; k < sp.n; k++) {
    const kd = pk(KINDS), nItems = Math.max(1, 1 + ((r() * sp.maxItems) | 0) - (r() < 0.3 && sp.maxItems > 1 ? 1 : 0)), items = [];
    for (let j = 0; j < nItems; j++) {
      const pool = ['cup', 'cup', 'cup'];
      if (sp.have.includes('juice')) pool.push('juice');
      if (sp.have.includes('cookie')) pool.push('cookie');
      SIDE_OF.bakery.forEach(id => { if (sp.have.includes(id)) pool.push(id); });
      let t = pk(pool);
      if (sp.newItem === 'juice' && k % 2 === 1 && j === 0) t = 'juice';
      if (sp.newItem === 'cookie' && k % 2 === 1 && j === 0) t = 'cookie';
      if (SIDES[sp.newItem] && k % 2 === 1 && j === 0) t = sp.newItem;
      if (t === 'cup') {
        let frost = pk(frosts); if (FROST[sp.newItem] && k % 2 === 1) frost = sp.newItem;
        const spr = sp.have.includes('spr') && (r() < 0.4 + (relaxed() ? 0 : D().tops) || (sp.newItem === 'spr' && k % 2 === 1));
        const cherry = sp.have.includes('cherry') && (r() < 0.35 + (relaxed() ? 0 : D().tops) || (sp.newItem === 'cherry' && k % 2 === 1));
        items.push({ t, frost, spr, cherry });
      } else items.push({ t });
    }
    list.push({ kind: kd.kind, col: kd.cols[(r() * 2) | 0], acc: pk(ACCS), items: fitOrder(items, null) });
  }
  if (sp.i >= 2) list[1 + ((r() * (list.length - 1)) | 0)].vip = true;
  specialGuests(list, sp);
  return list;
}
let P = null;
// Cooker and drink upgrades belong to each shop (pizza_ovenSpeed...). The bakery keeps the old keys,
// and a shop that never bought its own starts from the old shared level, so no save loses anything.
const SHOP_UPS = ['ovenSpeed', 'ovenSlot', 'drinkSpeed', 'drinkSlot'];
// Music, the tip jar and decor belong to each shop too (Jared, Dec 16 2026). They used to be shared, so
// moveUpgrades (z_district.js) gives every shop a copy of what was bought before; after that a shop
// has only what was bought for it. The bakery keeps the plain keys.
const DECOR_UPS = ['bunting', 'plants', 'lights', 'wallpaper', 'booth', 'inlay'];
const GUEST_UPS = ['warmer', 'snack', 'bell', 'lucky'];
// Upgrades that change how you play (Dec 17 2026): an extra plate, a holding shelf and a ticket rail
// (zk_playups.js). Each shop buys its own, and they only work in the chef's own shifts.
const PLAY_UPS = ['prepTray', 'holdShelf', 'ticketRail'];
const OWN_UPS = ['patience', 'tips', ...GUEST_UPS, ...DECOR_UPS, ...PLAY_UPS];
// helpers bought per shop; off in practice, Chef Challenge and battles so those stay fair
const perk = key => (P && !P.chal && !P.practice ? upLv(key) : 0);
const comboWindow = () => 8 + 2 * perk('bell');
const upKey = (key, shop) => ((SHOP_UPS.includes(key) || OWN_UPS.includes(key)) && typeof SHOPS !== 'undefined' && SHOPS[shop] ? shop + '_' + key : key);
// Kitchen Clash cooks in a "clash kitchen": its own capped set of machine upgrades (l_battle.js).
// KIT_BOOT holds it while the level starts; after that the kitchen's P.kit does.
let KIT_BOOT = null;
const KIT_KEYS = ['ovenSpeed', 'ovenSlot', 'drinkSpeed', 'drinkSlot', 'patience', 'tips', 'mixer', 'bigBowl', 'piping'];
const kitNow = () => KIT_BOOT || (P && P.kit) || null;
const kitUp = k => { const kit = kitNow(); return kit ? kit[k] || 0 : save.up[k] || 0; };
function upLv(key, shop = P && P.shop) {
  const kit = kitNow(); if (kit && KIT_KEYS.includes(key)) return kit[key] || 0;
  return upOf(save.up, key, shop);
}
function upOf(up, key, shop) {
  const v = up[upKey(key, shop)];
  if (OWN_UPS.includes(key)) return v || 0;
  return v === undefined ? (SHOPS[shop]?.district && SHOP_UPS.includes(key) ? 0 : up[key] || 0) : v;
}
const PRESSES = () => [3, 2, 1][upLv('drinkSpeed')] || 1;
const whisks = () => 3 - kitUp('mixer'), bowlServ = () => 3 + kitUp('bigBowl'), frostStep = () => 1 + kitUp('piping');
const ING = ['flour', 'egg', 'sugar', 'milk', 'chips'];
function startLevel(i) {
  const sp = levelSpec(i), q = genCustomers(sp), u = save.up;
  const potential = q.reduce((a, c) => a + c.items.reduce((b, it) => b + itemPrice(it), 0), 0) * 1.45 * starK(); // star goals count orders at the star value (P.score)
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  P = { lvl: i, sp, queue: q, spawned: 0, t: 0, nextSpawn: 0.6, arrN: 0, slots: [null, null, null],
    oven: Array(2 + upLv('ovenSlot', 'bakery')).fill(null), trays: Array(trayCount(i)).fill(null), sel: -1,
    juicer: { orange: false, press: 0, fill: 0, squeeze: 0 }, shelf: null, bowl: { add: {}, whisk: 0, kind: null, serv: 0, spin: 0 },
    coins: 0, served: 0, lost: 0, combo: 0, lastPay: -99, flyers: [], drag: null, ended: false, paused: false, intro: true, result: null,
    goals: [r5(potential * 0.4), r5(potential * 0.6), r5(potential * 0.78)], idle: 0, stS: {}, bakeTime: [4.0, 3.2, 2.5, 1.9][upLv('ovenSpeed', 'bakery')], introT: 0 };
  hint = null; parts.length = 0; popups.length = 0;
}
const stS = id => P.stS[id] || (P.stS[id] = new Spring(1));
/* ---------- layout (mirrored for the left-hand option) ----------
   counter: sprinkles + cherry (left), juice shelf + bin (right)
   row 1:   flour, eggs, sugar, milk, choc chips, mixing bowl, oranges
   row 2:   oven (both rows, far left), 3 trays, 3 frostings, juicer       */
const OVEN_K = 0.92, ROW1 = 412, ROW2 = 556;
// wide phones show more than the 1000-wide stage: spread the kitchen out to use it (bigger gaps, bigger tap zones)
const KXf = () => clamp((VX1 - VX0 - 30) / 1000, 1, 1.28);
// 7 even columns to the right of the oven; row 1 sits straight above row 2
const COL = i => 222 + (766 / 7) * (i + 0.5);
// more plates as the levels go up: 3, then 4 from level 5, then 5 from level 10 (all within columns 0-3)
const trayCount = lvl => (lvl >= 9 ? 5 : lvl >= 4 ? 4 : 3);
const trayInset = n => n >= 5 ? 0 : 0.075;
const trayCols = n => {
  const inset = trayInset(n);
  return Array.from({ length: n }, (_, i) => n > 1 ? inset + i * (3 - 2 * inset) / (n - 1) : 1.5);
};
// Adjacent plates share the space between their centres. Cap the two outside
// edges at the tray rim so three-plate layouts cannot steal oven or topping taps.
function addPlateTargets(L, add, tap) {
  const step = L.trays.length > 1 ? (L.trays[1].x - L.trays[0].x) / L.KX : 0;
  const half = step ? Math.abs(step) / 2 : 50 * L.TK;
  const rim = Math.min(half, 52 * L.TK);
  L.trays.forEach((p, i) => {
    const before = i === 0 ? rim : half, after = i === L.trays.length - 1 ? rim : half;
    const x = p.x + Math.sign(step) * (after - before) * L.KX / 2;
    add('tray' + i, { x, y:p.y }, before + after, 118, () => tap(i), -26);
  });
}
const trayScale = n => (n >= 5 ? 0.78 : 0.96);
// A 32-unit tray rim and the 55-unit wooden shelf meet at the same lower edge.
const kitchenScale = stretch => 1 + (stretch - 1) * 0.45;
const trayY = (row, stretch) => row - 6 + 23 * kitchenScale(stretch);
// tall screens (iPad) show more worktop below the stage: move the kitchen down to sit in the middle of it
const DYf = () => clamp((VY1 - SH) * 0.5, 0, 60);
/* ---------- shared kitchen spacing (see STYLE-GUIDE.md section 4b) ----------
   GAP is the spacing scale in stage units. TAP_GOAL is the touch size we aim for in on-screen CSS px. */
const GAP = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
const TAP_GOAL = 75;
// Grow every tap zone toward TAP_GOAL into the empty counter around it, without moving anything. Zones never touch
// (GAP.s apart, GAP.l around the bin so it is hard to hit by mistake), never pass 1.4x what is drawn, stay inside the
// safe area, and grow up by at most GAP.m so the counter edge and customers stay free. vx/vy/vw/vh keep the drawn box.
function growTargets(t) {
  const goal = TAP_GOAL / SC, pad = q => (q.id === 'trash' ? GAP.l : GAP.s) / 2;
  const X0 = VX0 + safe.l / SC, X1 = VX1 - safe.r / SC, Y1 = VY1 - safe.b / SC;
  t.forEach(q => { q.vx = q.x; q.vy = q.y; q.vw = q.w; q.vh = q.h; q.e = [q.x - q.w / 2, q.x + q.w / 2, q.y - q.h / 2, q.y + q.h / 2]; });
  // the gap between two boxes (negative when they overlap); a step is fine if it keeps the padding or makes no gap smaller
  const gap = (e, b) => Math.max(b[0] - e[1], e[0] - b[1], b[2] - e[3], e[2] - b[3]);
  const clear = (a, e) => t.every(b => { if (b === a) return true; const g = gap(e, b.e); return g >= pad(a) + pad(b) || g >= gap(a.e, b.e); });
  const top = q => q.top ?? q.vy - q.vh / 2 - GAP.m; // q.top: a zone that must not grow up (the holding shelf under the HUD)
  for (let k = 0; k < 40; k++) {
    let grew = false;
    t.forEach(q => {
      const e = q.e, mw = Math.min(goal, q.vw * 1.4), mh = Math.min(goal, q.vh * 1.4);
      const tries = [];
      if (e[1] - e[0] < mw) tries.push([0, -1, X0, 1], [1, 1, X1, -1]);
      if (e[3] - e[2] < mh) tries.push([3, 1, Y1, -1], [2, -1, top(q), 1]);
      tries.forEach(([i, d, lim, sg]) => { const n = e.slice(); n[i] += d; if ((n[i] - lim) * sg >= 0 && clear(q, n)) { q.e = n; grew = true; } });
    });
    if (!grew) break;
  }
  t.forEach(q => { const e = q.e; q.x = (e[0] + e[1]) / 2; q.y = (e[2] + e[3]) / 2; q.w = e[1] - e[0]; q.h = e[3] - e[2]; delete q.e; });
  return t;
}
function CL() {
  if (P && P.g) return CLG();
  const KX = KXf(), DY = DYf(), r1 = ROW1 + DY, r2 = ROW2 + DY, lx = x => (S().leftHand ? SW - (500 + (x - 500) * KX) : 500 + (x - 500) * KX);
  return { KX, KS: kitchenScale(KX), hold: holdSpot(lx), spots: [300, 500, 700].map(x => ({ x: lx(x), y: 254 })), oven: { x: lx(112), y: 480 + DY }, trays: trayCols(P ? P.trays.length : 3).map(c => ({ x: lx(COL(c)), y: trayY(r2, KX) })), TK: trayScale(P ? P.trays.length : 3),
    ing: { flour: { x: lx(COL(0)), y: r1 }, egg: { x: lx(COL(1)), y: r1 }, sugar: { x: lx(COL(2)), y: r1 }, milk: { x: lx(COL(3)), y: r1 }, chips: { x: lx(COL(4)), y: r1 } },
    bowl: { x: lx(COL(5)), y: r1 + 4 }, oranges: { x: lx(COL(6)), y: r1 + 14 },
    disp: { straw: { x: lx(COL(4)), y: r2 - 6 }, choc: { x: lx(COL(5)), y: r2 - 6 }, vanilla: { x: lx(COL(6)), y: r2 - 6 } },
    juicer: { x: lx(COL(6)), y: r1 + 14 }, spr: { x: lx(80), y: 282 }, cherry: { x: lx(186), y: 292 }, shelf: { x: lx(814), y: 286 }, trash: { x: lx(920), y: 284 }, sides: [{ x: lx(58), y: 178 }, { x: lx(156), y: 178 }] };
}
// the spot on the oven rack where each item sits (its base, centred in the oven window)
function ovenSlotPos(L, i, n) {
  if (P.g) return cookerSlot(L, i, n);
  const width = n === 3 ? 42 : 58;
  return { x: L.oven.x + (i - (n - 1) / 2) * width, y: L.oven.y + 64, width, k: ovenK(n) };
}
const ovenK = n => (n === 3 ? 0.44 : 0.5);
const decorCount = (shop = P && P.shop) => ['bunting', 'plants', 'lights', 'wallpaper'].filter(k => upLv(k, shop)).length;
const has = id => FREE() || P.sp.have.includes(id) || (id === 'juice' && !!P.g && P.sp.have.includes('drink'));
// first come, first served; a guest pinned on the ticket rail goes first (hints and taps serve them first)
const waiting = () => P.slots.filter(c => c && c.state === 'wait').sort((a, b) => (a === P.pin ? -1e9 : a.arr) - (b === P.pin ? -1e9 : b.arr));
function matchItem(a, b) { if (a.t !== b.t) return false; if (a.t === 'main') return a.choice === b.choice && a.tops.join() === b.tops.join(); if (a.t !== 'cup') return true; return a.frost === b.frost && !!a.spr === !!b.spr && !!a.cherry === !!b.cherry; }
function findCustomer(it, only) {
  // Taps, drag previews and drops all require the final swirl.
  if (it.t === 'cup' && !(it.tiers >= 3)) return null;
  if (FREE()) { const list = only ? [only] : waiting(); if (!list.length) return null; const c = only || list[(P.rr++) % list.length]; return c.state === 'wait' ? { c, j: -1, free: true } : null; }
  const list = only ? [only] : waiting();
  for (const c of list) { if (c.state !== 'wait') continue; const j = c.items.findIndex(x => !x.done && !x.pending && matchItem(x, it)); if (j >= 0) return { c, j }; }
  if (!P.practice && relaxed() && ((it.t === 'cup' && it.frost) || it.t === 'main')) for (const c of list) { if (c.state !== 'wait') continue; const j = c.items.findIndex(x => !x.done && !x.pending && x.t === 'cup'); if (j >= 0) return { c, j, close: true }; }
  return null;
}
// The toppings of a dish as little round labels, one piece on each (like the labels on the pasta
// sauce pots), in a row under the dish in its order bubble so small screens can see them.
// Pieces are sticker pictures in the same style as the dishes; the drawn piece is the fallback.
function orderParts(it, g = P?.g) {
  if (it.t === 'main' && g) {
    const parts = [];
    // Taco fillings are hard to tell apart in the small taco picture, so the filling gets a label too (first).
    const fill = !g.district && CHOICE_PIC[it.choice];
    // A side-on patty is flat, so it fills the label's width.
    if (fill) parts.push(r => partPic(fill, r, g.id === 'burger' ? 1.08 : 0.8) || (g.id === 'taco' ? drawFillPile(it.choice, 0, 0, r / 40, false) : circ(0, 0, r * 0.55, g.choices.find(c => c.id === it.choice)?.c || '#9a5a3a', 1.5, INK)));
    // A blended smoothie hides its milk, yogurt or orange juice, a dumpling wrapper hides its filling,
    // and a sushi roll's filling and the noodle bar's choice are too small to see on a phone, so these
    // get a label too (first).
    const base = g.district && [0, 3, 4, 6].includes(g.index) && g.choices.find(c => c.id === it.choice);
    if (base) parts.push(r => {
      // Each one has its own tint behind it, and the bottles are drawn tall enough to read.
      circ(0, 0, r, { 18: '#dcefff', 110: '#fbe6f0', 111: '#ffe0b0', 37: '#e6f6d2', 38: '#ffe2d6', 41: '#f3e8da', 2: '#ffd9cc', 3: '#e3f4cc', 4: '#fff0d6', 27: '#e3f4cc', 28: '#f6f1e6', 43: '#fbe4c8' }[base.art] || '#fff8f0', 0);
      districtPiece(base.art, 0, base.art === 110 ? 2 : 0, r * (base.art === 110 ? 0.034 : g.index === 3 ? 0.038 : 0.031));
    });
    g.tops.forEach(t => {
      if (!it.tops?.includes(t.id)) return;
      if (g.district) { parts.push(r => districtPiece(t.art, 0, 0, r * 0.031)); return; }
      const n = LABEL_PIC[t.id] || PIECE[t.id], plain = r => plainTopBit(t.id, 0, 0, r * (PART_S[t.id] || 0.7), true);
      parts.push(n?.startsWith('pc_') ? r => partPic(n, r) || plain(r) : plain);
    });
    return parts;
  }
  if (it.t === 'cup' && FROST[it.frost]) {
    const parts = [];
    if (it.spr) parts.push(r => partPic('sprinkles', r) || [[-0.34, -0.22, 0.7], [0.32, -0.28, -0.5], [0, 0.34, 0.15]].forEach(([u, v, a], i) => {
      ctx.save(); ctx.translate(u * r, v * r); ctx.rotate(a); rr(-r * 0.36, -r * 0.14, r * 0.72, r * 0.28, r * 0.14); fs(SPR_COLS[i * 2 % 6], 1, 'rgba(83,34,24,.45)'); ctx.restore();
    }));
    if (it.cherry) parts.push(r => partPic('pc_cherry', r) || (() => {
      const k = r / 22; ctx.save(); ctx.scale(k, k);
      ctx.beginPath(); ctx.moveTo(2, -8); ctx.quadraticCurveTo(4, -22, 14, -24); ctx.strokeStyle = '#436029'; ctx.lineWidth = 3.5; ctx.stroke();
      circ(0, 4, 11, glow(-4, 0, 15, '#f33251'), 2.5, '#8d1c36'); gloss(-4, -1, 4, 3, 0.9); ctx.restore();
    })());
    return parts;
  }
  return [];
}
// The burger's dish pictures for these are side-on layers, so their labels use single slices drawn for them.
// Burger patties hide under the lettuce and tomato on a phone, so they get one too.
const CHOICE_PIC = { beef: 'rawf_beef', chicken: 'rawf_chicken', beans: 'rawf_beans', patty: 'pat_patty', chickp: 'pat_chickp', veggie: 'pat_veggie' }; // taco: raw, as on the counter; burger: one patty, as in the burger
const LABEL_PIC = { btomato: 'pc_btomato', pickle: 'pc_pickle', onion: 'pc_onion' };
// one sticker picture, centred and fitted inside a label of radius r (false if it isn't loaded)
function partPic(n, r, fit = 0.8) {
  if (!artOK(n)) return false;
  const a = ART[n], k = (2 * r * fit) / Math.max(a.w, a.h);
  ctx.drawImage(a.im, -a.w * k / 2, -a.h * k / 2, a.w * k, a.h * k); return true;
}
// how big each drawn piece sits in its label (as a share of the label's radius)
const PART_S = { cheese: 0.6, pepperoni: 0.72, mushroom: 0.66, pmushroom: 0.66, olive: 0.82, pepper: 0.72, lettuce: 0.72, tcheese: 0.85, salsa: 0.85, guac: 0.68, corn: 1.05,
  meatball: 0.7, basil: 0.78, peas: 0.95, parmesan: 0.9, bcheese: 0.72, btomato: 0.78, pickle: 0.92, onion: 0.92 };
const PART = 33; // one ingredient label, in game units
// Food Street labels are a little bigger: their small pieces are hard to tell apart on phones.
const partSize = (g = P?.g) => g?.district ? 39 : PART;
// Order size rule (Jared, Dec 16): a customer asks for at most 3 things, and the whole order has to fit
// its bubble at 80% size or more on the narrowest screen (166 game units at full size), so the food and
// its labels stay big enough to read. An extra item that doesn't fit is left off; the first always stays.
const ORDER_MAX = 3, ORDER_ROOM = 166 / 0.8;
const orderWidth = (it, g) => Math.max(it.t === 'main' ? 84 : it.t === 'cup' ? 72 : 58, orderParts(it, g).length * partSize(g) + 6);
const orderFits = (items, g) => items.length <= ORDER_MAX && items.reduce((a, it) => a + orderWidth(it, g), 0) <= ORDER_ROOM;
function fitOrder(items, g) {
  const out = items.slice(0, 1);
  for (const it of items.slice(1)) if (orderFits([...out, it], g)) out.push(it);
  return out;
}
// One ingredient label: a cream sticker with a soft shadow and a warm double rim, one piece on it.
function drawPart(q, x, y, r) {
  shadowOn(3, 1.5, 0.22); circ(x, y, r, '#fff8f0', 0); shadowOff();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 1, 0, TAU); ctx.clip(); ctx.translate(x, y); q(r); ctx.restore();
  circ(x, y, r, null, 2.2, '#c98d6a'); circ(x, y, r - 2.6, null, 1, 'rgba(201,141,106,.35)');
}
// Food Street dishes get a wider slot so they can be drawn bigger (easier to see which filling and toppings)
function bubbleLayout(c) {
  // Give each seat its own column. Serving animations use these same icon centers.
  const widths = c.items.map(it => orderWidth(it, P.g));
  const total = widths.reduce((a, b) => a + b, 0);
  const gap = 200 * KXf();
  const w = Math.min(total + 28, gap - 14);
  const scale = Math.min(1, (w - 20) / Math.max(1, total));
  const bx = c.x, by = P.online ? 138 : 118;
  // The bubble's top stays put; a row of ingredient symbols makes it taller at the bottom.
  const parts = c.items.some(it => orderParts(it).length), h = parts ? 84 + (partSize() + 1) * Math.max(0.75, scale) : 84, top = by - 42;
  return { bx, by, w, h, top, cy: top + h / 2, partY: top + 84 + (h - 84) / 2 - 4, scale, icon(i) {
    let x = bx - total * scale / 2;
    for (let j = 0; j < i; j++) x += widths[j] * scale;
    return { x: x + widths[i] * scale / 2, y: by, width: widths[i] * scale };
  } };
}

/* ---------- customers ---------- */
function spawnCustomer() {
  const free = P.slots.map((s, i) => (s ? -1 : i)).filter(i => i >= 0); if (!free.length) return false;
  const slot = pick(free), L = CL(), spec = P.queue[P.spawned++], fromLeft = L.spots[slot].x < 500;
  const c = { ...spec, items: spec.items.map(it => ({ ...it, done: false, pending: false })), slot, arr: P.arrN++, x: fromLeft ? -160 : 1160, y: L.spots[slot].y,
    state: 'enter', t: 0, patMax: P.sp.patience * (1 + 0.25 * upLv('patience') + (kitNow() ? 0 : 0.05 * decorCount())), mood: 'idle', blink: 0, blinkT: rnd(1, 3), sq: new Spring(1), hop: 1, r: 64, sx: fromLeft ? -160 : 1160 };
  welcomeGuest(c);
  if (c.regular || c.golden) later(0.92, () => popup(c.x, c.y + 24, c.golden ? 'Golden guest!' : c.name+' is back!', '#ffd23d', 26));
  { const sa = seasonAccOf(); if (sa && !c.vip && !c.regular && (c.arr % 3 !== 2)) c.acc = sa; }
  if (c.critic) c.patMax *= 0.85;
  c.pat = c.patMax; P.slots[slot] = c; sfx.bell(); if (c.critic) later(0.5, () => { sfx.star(); popup(c.x, c.y + 24, 'Food critic!', '#c3a2f2', 30); }); else if (c.twin) later(0.5, () => popup(c.x, c.y + 24, 'Twins!', '#7fd6c2', 30)); if (c.vip) { later(0.5, () => { sfx.star(); popup(c.x, c.y + 24, 'Star guest!', '#ffd23d', 30); }); } return true;
}
function updateCustomers(dt) {
  const L = CL();
  for (let i = 0; i < 3; i++) {
    const c = P.slots[i]; if (!c) continue;
    c.sq.update(dt); c.t += dt;
    c.blinkT -= dt; if (c.blinkT < 0) { c.blink = 1; if (c.blinkT < -0.12) { c.blink = 0; c.blinkT = rnd(2, 5); } }
    if (c.hop < 1) c.hop = Math.min(1, c.hop + dt * 3);
    if (c.state === 'enter') { const k = Math.min(1, c.t / 0.9); c.x = lerp(c.sx, L.spots[i].x, easeOut(k)); if (k >= 1) { c.state = 'wait'; c.t = 0; c.sq.kick(5); } }
    else if (c.state === 'wait') {
      if (!relaxed() && !c.snacked && c.pat < c.patMax * 0.25 && perk('snack')) snackTime(c);
      if (!relaxed()) { c.pat -= dt * (c === P.pin ? RAIL_SLOW : 1); if (c.pat <= 0) { c.state = 'leave'; c.t = 0; c.mood = 'sad'; P.lost++; if (P.report) P.report.run=0; P.combo = 0; sfx.aww(); } }
      const f = c.pat / c.patMax;
      if (c.moodT > 0) c.moodT -= dt; else c.mood = relaxed() || f > 0.55 ? 'idle' : f > 0.25 ? 'wow' : 'sad';
    } else if (c.state === 'eat') {
      if (c.t > 1.2) { if (c.free && (c.fed || 0) < 3) { c.state = 'wait'; c.t = 1; c.eatItem = null; c.mood = 'idle'; } else { c.state = 'leave'; c.t = 0; } }
      else if (((c.t * 4) | 0) !== c.bite) { c.bite = (c.t * 4) | 0; if (c.bite < 4) { sfx.munch(c.bite); c.sq.kick(2); burst(c.x, c.y + c.r * 0.4, 4, { colors: crumbColors(c), speed: 120, g: 500, size: 6, life: 0.45 }); } }
    } else if (c.state === 'leave') {
      const k = Math.min(1, c.t / 0.9), out = c.x < 500 ? -180 : 1180; if (c.lx0 == null) c.lx0 = c.x;
      c.x = lerp(c.lx0, out, easeOut(k)); if (k >= 1) P.slots[i] = null;
    }
  }
}
// Crumbs take the colours of what's being eaten: frosting and cake, or the sauce and toppings.
function crumbColors(c) {
  const it = c.eatItem || (c.items || []).find(x => x.t === 'main' || x.t === 'cup') || {}, g = P.g;
  if (it.t === 'cup' && FROST[it.frost]) return [FROST[it.frost].c, '#e4a052'];
  if (it.t === 'main' && g) {
    const all = [...(g.choices || []), ...(g.tops || [])], col = id => (all.find(a => a.id === id) || {}).c;
    const cols = [col(it.choice), ...(it.tops || []).map(col)].filter(Boolean);
    cols.push(g.district && g.menu[0].c ? g.menu[0].c : '#e4a052');
    if (cols.length) return cols;
  }
  return ['#e4a052'];
}
function payCustomer(c) {
  if(P.practice) {
    P.served=1; c.state='eat'; c.t=0; c.bite=-1; c.mood='giggle'; sfx.star();
    scheduleFinish(0.9); return;
  }
  const base = Math.round(c.items.reduce((a, it) => a + itemPrice(it), 0) * starK() * (P.chal ? 0.5 : 1)), frac = relaxed() ? 1 : clamp(c.pat / c.patMax, 0, 1);
  const tip = Math.round(base * 0.5 * (relaxed() ? 1 : frac) * (1 + 0.25 * upLv('tips')) * (c.close ? 0.6 : 1) * (c.vip ? 2 : c.critic ? 3 : 1));
  let bonus = 0;
  if (!relaxed()) { P.combo = P.t - P.lastPay < comboWindow() ? P.combo + 1 : 0; P.lastPay = P.t; if (P.combo > 0) { bonus = P.combo * 3; later(0.25, () => { popup(500, 200, `Combo ×${P.combo + 1}!`, '#ffd23d', 44); sfx.combo(P.combo); }); } }
  let total = base + tip + bonus + serviceBonus(c);
  if (Math.random() < [0, 0.08, 0.15][perk('lucky')]) { total *= 2; later(0.55, () => { popup(c.x, c.y - 164, 'Lucky cat ×2!', '#ffd23d', 32); sfx.star(); }); }
  // total is in star points (P.score, for the star goals); the shift's coins are its points × payK(), rounded once,
  // so the coins shown always match the points and nothing is lost to rounding customer by customer.
  const pts = total; P.score = (P.score || 0) + pts; { const was = P.coins; P.coins = Math.round(P.score * payK()); total = P.coins - was; }
  P.served++; { const st = save.stats; st.dish = st.dish || {}; const sk = P.shop || 'bakery'; st.dish[sk] = (st.dish[sk] || 0) + c.items.length; } if (P.chal) chalServed(); stickerCustomer(c); if (c.critic) award('critic'); if (c.twin) award('twins'); if (P.combo >= 2) award('combo'); if (P.combo >= 4) award('combo5');
  c.state = 'eat'; c.t = 0; c.bite = -1; c.mood = 'giggle'; c.moodT = 9; c.sq.kick(4); later(1.0, () => sfx.giggle(critterPitch(c.kind) * (1 + (c.arr % 3) * 0.05)));
  popup(c.x, c.y - 60, `+${total}`, '#ffd23d', 42);
  const word = c.golden ? 'Golden tip +8!' : c.regular && !c.close ? c.thanks : c.perfect ? 'Perfect serve +2!' : c.close ? 'Thanks!' : c.critic ? 'Five stars!' : c.twin ? pick(['Yum yum!', 'Double yum!']) : c.vip ? 'Star tip!' : relaxed() ? pick(['Yum!', 'Yummy!', 'Thank you!']) : frac > 0.6 ? 'Perfect!' : frac > 0.3 ? 'Thanks!' : 'Phew!';
  later(0.35, () => popup(c.x, c.y - 112, word, c.vip ? '#ffd23d' : frac > 0.6 || relaxed() ? '#4fcf7a' : '#ffffff', 30));
  burst(c.x, c.y - 30, 10, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5', '#ffd23d'], speed: 260, g: -40, size: 13, life: 1 });
  for (let k = 0; k < Math.min(8, 2 + (pts / 6) | 0); k++) P.flyers.push({ kind: 'coin', x0: c.x + rnd(-30, 30), y0: c.y - 30, x1: 352, y1: 31, t: -k * 0.06, dur: 0.6, done: () => { stS('coins').kick(2); sfx.coin(k % 4); } });
}
function serveTo(r, fx, fy, drawFn, it) {
  if (r.free) { freeServe(r.c, fx, fy, drawFn, it || { t: 'cup' }); return; }
  const { c, j } = r, item = c.items[j]; item.pending = true; if (r.close) c.close = true;
  const ic = bubbleLayout(c).icon(j);
  P.flyers.push({ kind: 'item', serving: true, draw: drawFn, x0: fx, y0: fy, x1: ic.x, y1: ic.y, t: 0, dur: 0.38, done: () => {
    item.done = true; item.pending = false; item.servedAt = P.t; c.hop = 0; c.sq.kick(2.5); sfx.check(); buzz(10); if (!P.practice) { P.lastFed = c; stickerServed(item); }
    burst(ic.x, ic.y, 8, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#7fd6c2'], speed: 220, g: 200, size: 10, life: 0.6 });
    if (c.state === 'wait' && c.items.every(x => x.done)) payCustomer(c);
  } });
  sfx.whoosh();
}

/* ---------- trays: the 3 work spots where food is made ----------
   tray states: {k:'batter', fill:2} (batter in a paper case) {k:'dough'} {k:'cup', frost, tiers, spr, cherry} {k:'cookie'} */
const freeTray = () => trayTarget(p => !p);
function wiggle(id, snd = true) { stS(id).kick(-4); if (snd) sfx.no(); }
function trayTarget(pred) {
  if (P.sel >= 0 && P.trays[P.sel] !== undefined && pred(P.trays[P.sel], P.sel)) return P.sel;
  return P.trays.findIndex((p, i) => pred(p, i));
}
const cupDone = p => p && p.k === 'cup' && p.tiers >= 3;
const cupOK = p => (FREE() ? p && p.k === 'cup' && !p.arriving && p.tiers >= 1 : cupDone(p));
const readyToBake = p => p && ((p.k === 'batter' && p.fill >= 2) || p.k === 'dough');
function trayItem(p) { if (p.k === 'g') return gDone(p) ? { t: 'main', choice: p.choice, tops: [...p.tops].sort() } : { t: 'raw' }; return p.k === 'cookie' ? { t: 'cookie' } : p.k === 'batter' || p.k === 'dough' ? { t: 'raw' } : { t: 'cup', frost: p.frost, tf: p.tf, tiers: p.tiers, spr: p.spr, cherry: p.cherry }; }
function trayDraw(p, k = 0.62) { const o = { ...p }; return (x, y) => drawTrayFood(o, x, y + 30, k); }
/* ---------- the mixing bowl ---------- */
const bowlNeeds = kind => ['flour', 'egg', 'sugar', kind === 'cookie' ? 'chips' : 'milk'];
const bowlKindAdded = () => (P.bowl.add.chips ? 'cookie' : P.bowl.add.milk ? 'cup' : null);
// Free Kitchen: any ingredient makes a bowl (chips make cookie dough)
const bowlFull = () => { if (FREE()) return Object.values(P.bowl.add).some(v => v === true); const k = bowlKindAdded(); return !!k && bowlNeeds(k).every(i => P.bowl.add[i]); };
const ingOn = id => id !== 'chips' || has('cookie');
function tapIngredient(id) {
  const b = P.bowl;
  if (!ingOn(id)) { wiggle('ing' + id, false); sfx.tap(); return; }
  if (b.serv > 0 || b.add[id] || (!FREE() && ((id === 'milk' && b.add.chips) || (id === 'chips' && b.add.milk)))) { wiggle('ing' + id); stS('bowl').kick(-3); return; }
  const L = CL(), from = L.ing[id], to = L.bowl;
  b.add[id] = 'fly'; stS('ing' + id).kick(-5); sfx.pop(0.9 + ING.indexOf(id) * 0.08); buzz(6);
  P.flyers.push({ kind: 'item', draw: (x, y) => drawIngIcon(id, x, y, 0.8), x0: from.x, y0: from.y - 20, x1: to.x, y1: to.y - 14, t: 0, dur: 0.32, done: () => {
    b.add[id] = true; stS('bowl').kick(3); sfx.plop();
    burst(to.x, to.y - 16, 7, { color: id === 'egg' ? '#ffd34d' : id === 'chips' ? '#6b3a24' : id === 'milk' ? '#ffffff' : '#fff6e8', speed: 150, g: 400, size: 8, life: 0.45 });
  } });
}
function tapBowl() {
  const b = P.bowl, L = CL();
  if (b.serv > 0) {
    const i = trayTarget(p => !p); if (i < 0) { wiggle('bowl'); P.trays.forEach((_, k) => stS('tray' + k).kick(-3)); return; }
    const kind = b.kind, pl = L.trays[i];
    P.trays[i] = kind === 'cookie' ? { k: 'dough' } : { k: 'batter', fill: 2 }; P.sel = i;
    b.serv--; if (b.serv === 0) { b.add = {}; b.whisk = 0; b.kind = null; }
    stS('bowl').kick(-4); stS('tray' + i).kick(4); sfx.plop(); buzz(6);
    if (kind === 'cookie') P.flyers.push({ preparing: P.trays[i], kind: 'item', draw: (x, y, e) => drawDough(x, y, lerp(0.5, trayFoodScale(L), e)), x0: L.bowl.x, y0: L.bowl.y - 20, x1: pl.x, y1: pl.y + TRAY_BASE - 14 * trayFoodScale(L), t: 0, dur: 0.28 });
    else P.flyers.push({ preparing: P.trays[i], kind: 'pourline', x0: L.bowl.x - 30, y0: L.bowl.y - 10, x1: pl.x, y1: pl.y - 12, col: '#ffe1a0', t: 0, dur: 0.28 });
    return;
  }
  if (bowlFull() && !Object.values(b.add).includes('fly')) {
    b.whisk++; b.spin = 1; stS('bowl').kick(-4); sfx.squish(); buzz(8);
    burst(L.bowl.x, L.bowl.y - 20, 6, { color: '#ffe1a0', speed: 160, g: 400, size: 7, life: 0.4 });
    if (b.whisk >= whisks()) { b.kind = FREE() ? (b.add.chips ? 'cookie' : 'cup') : bowlKindAdded(); b.serv = b.max = bowlServ(); sfx.check(); burst(L.bowl.x, L.bowl.y - 40, 8, { shape: 'star', color: '#ffffff', speed: 160, g: 100, size: 9, life: 0.55 }); }
    return;
  }
  // not ready yet: wiggle the ingredients that are still missing
  wiggle('bowl'); const k = bowlKindAdded() || 'cup';
  bowlNeeds(k).forEach(id => { if (!b.add[id]) stS('ing' + id).kick(4); });
}
function emptyBowl() {
  const b = P.bowl, L = CL(); if (!b.serv && !Object.keys(b.add).length) return false;
  b.add = {}; b.whisk = 0; b.kind = null; b.serv = 0;
  P.flyers.push({ kind: 'item', draw: (x, y) => drawDough(x, y, 0.45), x0: L.bowl.x, y0: L.bowl.y - 20, x1: L.trash.x, y1: L.trash.y - 20, t: 0, dur: 0.45, done: () => { stS('trash').kick(4); sfx.trash(); } });
  stS('bowl').kick(-3); return true;
}
// The moving portion and the food resting in the cooker use the same anchor.
const plateScale = L => P.g ? 0.72 * L.KS * L.TK : trayFoodScale(L);
const canLoadTray = p => p && !p.arriving && (P.g
  ? P.g.mode === 'whole' && p.k === 'g' && p.choice && !p.cooked
  : readyToBake(p));

const trayPortion = p => P.g ? { what: 'g', item: p } : { what: p.k === 'dough' ? 'cookie' : 'cup' };
function cookerPreview(slot) {
  const sp = ovenSlotPos(CL(), slot, P.oven.length);
  return { x: sp.x, y: sp.y - 6, k: sp.k * 1.08 };
}

function loadCooker(slot, portion, from, scale, swap = false) {
  const sp = ovenSlotPos(CL(), slot, P.oven.length);
  const o = { ...portion, st: 'fly', t: 0 };
  P.oven[slot] = o;
  P.flyers.push({ kind: 'item', x0: from.x, y0: from.y, x1: sp.x, y1: sp.y,
    t: 0, dur: 0.3, lift: swap ? -24 : undefined,
    draw: (x, y, e) => drawPortion(o, x, y, lerp(scale, sp.k, e), e),
    done: () => {
      if (P.oven[slot] !== o) return;
      o.st = 'bake';
      stS('oven').kick(3);
      if (o.what === 'fill') sfx.sizzle();
      else if (o.what === 'base') sfx.plop();
      else sfx.oven();
    }
  });
  sfx.whoosh();
}

function bakeTray(i, slot = P.oven.findIndex(o => !o), drop = null, swap = false) {
  const p = P.trays[i];
  if (!canLoadTray(p)) return false;
  if (slot < 0 || P.oven[slot]) { wiggle('oven'); return false; }
  const L = CL(), pl = L.trays[i];
  const portion = trayPortion(p);
  // A quick second tap can send dough to the oven before the bowl animation ends.
  P.flyers = P.flyers.filter(f => f.preparing !== p);
  P.trays[i] = null;
  if (P.sel === i) P.sel = -1;
  const from = drop ?? { x: pl.x, y: pl.y + TRAY_BASE };
  loadCooker(slot, portion, from, drop?.k ?? plateScale(L), swap);
  return true;
}

function collectCooked(slot) {
  const o = P.oven[slot], L = CL(), sp = ovenSlotPos(L, slot, P.oven.length);
  let i = -1;
  if (o.what === 'fill' && !(P.sel >= 0 && !P.trays[P.sel])) {
    i = trayTarget(p => p?.k === 'g' && !p.choice && !p.arriving);
  }
  if (i < 0) i = freeTray();
  if (i < 0) i = trayTarget(canLoadTray);
  if (i < 0) { wiggle('oven'); P.trays.forEach((_, j) => stS('tray' + j).kick(-3)); return; }

  const previous = P.trays[i], swap = !!canLoadTray(previous), pl = L.trays[i];
  P.oven[slot] = null;
  if (swap) bakeTray(i, slot, null, true);
  let food;
  if (o.what === 'cup') food = { k: 'cup', frost: null, tiers: 0, spr: false, cherry: false };
  else if (o.what === 'cookie') food = { k: 'cookie' };
  else if (o.what === 'g') food = { ...o.item, cooked: true };
  else food = { k: 'g', choice: o.id || null, tops: [], cooked: true };
  const plate = { ...food, arriving: true };
  P.sel = i; P.trays[i] = plate;
  P.flyers.push({ kind: 'item', x0: sp.x, y0: sp.y, x1: pl.x, y1: pl.y + TRAY_BASE,
    t: 0, dur: 0.32, lift: swap ? 54 : undefined,
    draw: (x, y, e) => {
      const k = lerp(sp.k, plateScale(L), e);
      if (o.what === 'fill' || o.what === 'base') {
        // Keep the bun or shell on its plate. Only the filling leaves the grill.
        const settle = clamp((e - 0.78) / 0.22, 0, 1);
        const alpha = ctx.globalAlpha;
        if (previous) {
          ctx.globalAlpha = alpha * (1 - settle);
          drawTrayFood(previous, pl.x, pl.y + TRAY_BASE, plateScale(L));
        }
        ctx.globalAlpha = alpha * (1 - settle);
        drawPortion(o, x, y - e * 24, k, 1);
        ctx.globalAlpha = alpha * settle;
        drawTrayFood(food, pl.x, pl.y + TRAY_BASE, plateScale(L));
        ctx.globalAlpha = alpha;
      } else if (o.what === 'cookie') drawCookie(x, y - lerp(31, 17, e) * k, k);
      else drawTrayFood(food, x, y, k);
    },
    done: () => {
      if (P.trays[i] !== plate) return;
      plate.hotAt = P.t; plate.arriving = false; stS('tray' + i).kick(4); sfx.plop();
    }
  });
  stS('oven').kick(2); if (!swap) sfx.whoosh();
}

function dropSlot(point) {
  const L = CL();
  // Forgive a near miss on a drag without widening the tap targets beside the cooker.
  const dx = Math.max(0, Math.abs(point.x - L.oven.x) - 96 * L.KX);
  const dy = Math.max(0, Math.abs(point.y - L.oven.y) - 112);
  if (Math.hypot(dx, dy) > Math.min(26, 14 / SC) || overBin(point)) return -1;
  if ((dx || dy) && L.trays.some(t => Math.abs(t.x - point.x) < 46 && Math.abs(t.y - point.y) < 44)) return -1;
  const slot = hitCookerSlot(point);
  if (slot >= 0 && !P.oven[slot]) return slot;
  let best = -1, distance = Infinity;
  P.oven.forEach((o, i) => {
    if (o) return;
    const d = Math.abs(ovenSlotPos(L, i, P.oven.length).x - point.x);
    if (d < distance) { distance = d; best = i; }
  });
  return best;
}
// The whole cooker is split into equal columns, one per slot (left column = slot 1), so each slot's tap area is
// as wide as the cooker allows rather than just the food drawn in it.
function hitCookerSlot(point) {
  const L = CL(), n = P.oven.length, w = 192 * L.KX;
  if (!inBox(point, L.oven.x, L.oven.y, w, 224)) return -1;
  return clamp(Math.floor((point.x - (L.oven.x - w / 2)) / (w / n)), 0, n - 1);
}
// the ready (or burnt) portion nearest to a tapped slot, so a tap on food that's still cooking still collects
function nearestReady(slot, doneOnly = false) {
  let best = -1, bd = 1e9;
  P.oven.forEach((o, i) => { if (o && (o.st === 'done' || (!doneOnly && o.st === 'burnt'))) { const d = Math.abs(i - slot) + (o.st === 'burnt' ? 0.5 : 0); if (d < bd) { bd = d; best = i; } } });
  return best;
}
function tapOven(slot = -1) {
  if (slot >= 0 && P.oven[slot]) {
    const o = P.oven[slot];
    if (o.st === 'done') collectCooked(slot);
    else if (o.st === 'burnt') discardBurnt(slot);
    else { let r = nearestReady(slot, true); if (r < 0) r = nearestReady(slot); if (r >= 0) tapOven(r); else stS('oven').kick(-2); }
    return;
  }
  if (slot >= 0 && canLoadTray(P.trays[P.sel])) { bakeTray(P.sel, slot); return; }
  const d = slot >= 0 ? nearestReady(slot, true) : P.oven.findIndex(o => o?.st === 'done');
  if (d >= 0) { collectCooked(d); return; }
  if (discardBurnt()) return;
  const i = trayTarget(canLoadTray);
  if (i >= 0) { bakeTray(i, slot >= 0 ? slot : undefined); return; }
  wiggle('oven');
}
function updateCooking(dt) {
  const L = CL(), n = P.oven.length;
  if (!P.g?.cold && P.oven.some(o => o && o.st === 'bake')) { P.ambT = (P.ambT || 0) - dt; if (P.ambT <= 0) { const ck = P.g?.index===6 ? 'pot' : P.g ? P.g.cooker : 'oven'; P.ambT = ck === 'pot' ? rnd(0.18, 0.4) : ck === 'grill' ? rnd(0.3, 0.5) : rnd(0.25, 0.7); (ck === 'grill' ? sfx.sizzle : ck === 'pot' ? sfx.bubble : sfx.crackle)(); } }
  P.oven.forEach((o, i) => {
    if (!o || o.st === 'fly') return; o.t += dt;
    if (o.st === 'bake' && o.t >= P.bakeTime) { o.st = 'done'; o.t = 0; sfx.ding(); const sp = ovenSlotPos(L, i, n); burst(sp.x, sp.y - 34, 8, { shape: 'star', color: '#fff3a8', speed: 160, g: 100, size: 9, life: 0.6 }); }
    else if (o.st === 'done' && !relaxed() && !P.g?.cold && o.t >= BURN()) { o.st = 'burnt'; o.t = 0; P.burnt = (P.burnt || 0) + 1; sfx.burn(); } // P.burnt: a crown needs none (zv_mastery.js)
    if (o.st === 'burnt' && !S().reduceMotion && Math.random() < dt * 4) { const sp = ovenSlotPos(L, i, n); burst(sp.x, sp.y - 44, 1, { shape: 'smoke', color: '#6a6a6a', speed: 30, g: -80, size: 18, life: 1.2, angle: -Math.PI / 2, spread: 0.6 }); }
  });
  if (P.bowl.spin > 0) P.bowl.spin = Math.max(0, P.bowl.spin - dt * 2.5);
  const j = P.juicer; if (j.squeeze > 0) j.squeeze = Math.max(0, j.squeeze - dt * 4);
  // a finished glass slides onto the juice shelf when there is one
  if (upLv('drinkSlot') && j.fill >= 1 && !P.shelf) { P.shelf = { t: 0 }; j.fill = 0; j.orange = false; j.press = 0; stS('shelf').kick(4); }
}
function tapFrost(f) {
  if (!has(f)) { wiggle('disp' + f, false); sfx.tap(); return; }
  const i = trayTarget(p => p && p.k === 'cup' && !p.arriving && p.tiers < 3 && (FREE() || !p.frost || p.frost === f));
  if (i < 0) { wiggle('disp' + f); return; }
  const p = P.trays[i], L = CL(), pl = L.trays[i];
  rememberEdit(i);
  const was = p.tiers; P.sel = i; p.frost = p.frost || f; p.tiers = Math.min(3, p.tiers + frostStep());
  if (FREE() || p.tf) { p.tf = p.tf || []; for (let k = was; k < p.tiers; k++) p.tf[k] = f; } // Free Kitchen: each swirl can be a different flavour
  if (!S().reduceMotion) {
    stS('disp' + f).kick(-5);
    p.icingStart = P.t;
    p.previousTiers = was;
  }
  sfx.squish(); buzz(8);
  if (p.tiers === 3 && !S().reduceMotion) burst(pl.x, cupTop(pl, L, 3), 5, { shape: 'star', color: '#ffffff', speed: 140, g: 100, size: 8, life: 0.5 });
}
function tapTopping(kind) {
  if (!has(kind === 'spr' ? 'spr' : 'cherry')) { wiggle(kind, false); sfx.tap(); return; }
  let i = -1;
  const selected = P.trays[P.sel];
  if (selected?.k === 'cup') {
    if (!cupOK(selected) || selected[kind]) { wiggle(kind); return; }
    i = P.sel;
  }
  if (i < 0) i = P.trays.findIndex(p => cupDone(p) && !p[kind] && waiting().some(c => c.items.some(it => !it.done && it.t === 'cup' && it.frost === p.frost && it[kind])));
  if (i < 0) i = P.trays.findIndex(p => cupOK(p) && !p[kind]);
  if (i < 0) { wiggle(kind); return; }
  const L = CL(), pl = L.trays[i];
  rememberEdit(i);
  P.trays[i][kind] = true; P.sel = i; stS(kind).kick(-5); stS('tray' + i).kick(3); buzz(8);
  if (kind === 'spr') { sfx.sprinkle(); burst(pl.x, cupTop(pl, L, P.trays[i].tiers) + 12, 12, { shape: 'confetti', colors: SPR_COLS, speed: 160, g: 600, size: 7, life: 0.5 }); }
  else { sfx.pop(1.2); burst(pl.x, cupTop(pl, L, P.trays[i].tiers) - 4, 6, { color: '#ff5a7a', speed: 150, g: 300, size: 8, life: 0.4 }); }
}
function tapTray(i) {
  if (P.g) { tapTrayG(i); return; }
  const p = P.trays[i], L = CL(), pl = L.trays[i];
  if (!p) { if (P.oven.some(o => o && o.st === 'done')) { P.sel = i; tapOven(); return; } P.sel = P.sel === i ? -1 : i; stS('tray' + i).kick(3); sfx.tap(i + 2); return; }
  if (p.arriving) return;
  if (readyToBake(p)) { bakeTray(i); return; }
  if ((cupDone(p) && (!FREE() || P.sel === i)) || p.k === 'cookie') { const it = trayItem(p), r = findCustomer(it); if (r) { const dr = trayDraw(p); P.trays[i] = null; if (P.sel === i) P.sel = -1; serveTo(r, pl.x, pl.y - 28, dr, it); return; } }
  P.sel = P.sel === i && !(FREE() && p.k === 'cup') ? -1 : i;
  stS('tray' + i).kick(3); sfx.tap(i + 2);
}
function tapOranges() {
  if (!has('juice')) { wiggle('oranges', false); sfx.tap(); return; }
  const j = P.juicer; if (j.orange || j.fill >= 1) { wiggle('oranges'); return; }
  const L = CL(); j.orange = true; j.press = 0; stS('oranges').kick(-5); sfx.pop(0.8);
  P.flyers.push({ kind: 'item', draw: (x, y) => drawFruit(x, y, 0.8), x0: L.juicer.x + (S().leftHand ? -32 : 32), y0: L.juicer.y - 75, x1: L.juicer.x, y1: L.juicer.y - 14 - 5 * L.KS, t: 0, dur: 0.3, done: () => { stS('juicer').kick(3); sfx.plop(); } });
}
function tapJuicer() {
  if (!has('juice')) { wiggle('juicer', false); sfx.tap(); return; }
  const j = P.juicer, L = CL();
  if (j.fill >= 1) { const r = findCustomer({ t: 'juice' }); if (r) { j.fill = 0; j.orange = false; j.press = 0; serveTo(r, L.juicer.x, L.juicer.y + 10, (x, y) => drawGlass(x, y, 1, 0.75), { t: 'juice' }); } else wiggle('juicer'); return; }
  if (!j.orange) { tapOranges(); return; }
  j.press++; j.squeeze = 1; j.fill = Math.min(1, j.press / PRESSES()); stS('juicer').kick(-4); sfx.pour(); buzz(10);
  burst(L.juicer.x, L.juicer.y - 50, 8, { color: '#ffb020', speed: 200, g: 500, size: 8, life: 0.45 });
  if (j.fill >= 1) { j.orange = false; sfx.check(); burst(L.juicer.x, L.juicer.y - 10, 6, { shape: 'star', color: '#ffffff', speed: 140, g: 100, size: 8, life: 0.5 }); }
}
function tapShelf() {
  if (!P.shelf) { wiggle('shelf', false); sfx.tap(); return; }
  const r = findCustomer({ t: 'juice' }); if (!r) { wiggle('shelf'); return; }
  const L = CL(); P.shelf = null; serveTo(r, L.shelf.x, L.shelf.y - 20, (x, y) => drawGlass(x, y, 1, 0.75), { t: 'juice' });
}
// The cooker prioritizes ready food. The bin must only take the burnt slot.
function discardBurnt(i = P.oven.findIndex(o => o?.st === 'burnt')) {
  if (i < 0) return false;
  const L = CL(), n = P.oven.length, sp = ovenSlotPos(L, i, n), o = P.oven[i];
  P.oven[i] = null;
  const draw = (x, y) => drawPortion(o, x, y, sp.k, 1);
  P.flyers.push({ kind: 'item', draw, x0: sp.x, y0: sp.y, x1: L.trash.x, y1: L.trash.y - 20,
    t: 0, dur: 0.45, done: () => { stS('trash').kick(4); sfx.trash(); } });
  return true;
}
function tapTrash() {
  if (discardBurnt()) return;
  if (P.sel >= 0 && P.trays[P.sel]) { if (!P.trays[P.sel].arriving) discardTray(P.sel); return; }
  const st = staleTrayG(); if (st >= 0) { discardTray(st); return; }
  if (bowlStuck() && emptyBowl()) return;
  wiggle('trash', false); sfx.tap();
}
function discardTray(i) {
  const L = CL(), pl = L.trays[i], dr = trayDraw(P.trays[i], 0.55);
  P.trays[i] = null; if (P.sel === i) P.sel = -1;
  P.flyers.push({ kind: 'item', draw: dr, x0: pl.x, y0: pl.y - 20, x1: L.trash.x, y1: L.trash.y - 20, t: 0, dur: 0.4, done: () => { stS('trash').kick(4); sfx.trash(); } });
}
// height of the frosting on a cupcake sitting on a tray (tier 1-3)
// Keep a fully decorated cupcake below the ingredient shelf.
const trayFoodScale = L => Math.min(0.61, 0.72 * L.KS * L.TK);
const TRAY_BASE = 2, cupTop = (pl, L, tier) => { const k = trayFoodScale(L); return pl.y + TRAY_BASE - 40 * k + [0, -25, -47, -69][tier] * k; };
// a full bowl of something nobody wants any more (tap the bin to empty it)
function bowlStuck() {
  const bw = P.bowl; if (!bw.serv) return false;
  const W8 = waiting(); if (!W8.length) return false;
  const T3 = P.trays, need = t => W8.reduce((a, c) => a + c.items.filter(it => !it.done && !it.pending && it.t === t).length, 0);
  const t = bw.kind, making = T3.filter(p => p && (t === 'cup' ? p.k === 'cup' || p.k === 'batter' : p.k === 'cookie' || p.k === 'dough')).length + P.oven.filter(o => o && o.what === t && o.st !== 'burnt').length;
  return need(t) <= making && (need(t === 'cup' ? 'cookie' : 'cup') > 0);
}
// the little picture above each tray that says what to do next
function trayNext(p) {
  if (P.g) return trayNextG(p);
  if (!p || p.arriving) return null;
  if (readyToBake(p)) return 'oven';
  if (p.k === 'cup' && p.tiers < 3) return 'frost:' + (p.frost || '');
  if (FREE()) return p.k === 'cup' || p.k === 'cookie' ? 'serve' : null;
  if (cupDone(p) || p.k === 'cookie') return findCustomer(trayItem(p)) ? 'serve' : null;
  return null;
}

/* ---------- what should happen next? (drives the glow hints, the Help button and the tests) ---------- */
function suggest() {
  if (P.g) return suggestG();
  if (FREE()) return freeSuggest();
  const L = CL(), W8 = waiting(); if (!W8.length) return null;
  const T3 = P.trays.map(p => (p && !p.arriving ? p : null));
  const ring = (o, r) => ({ x: o.x, y: o.y, r });
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if ((cupDone(p) || (p && p.k === 'cookie')) && findCustomer(trayItem(p))) return ring({ x: L.trays[i].x, y: L.trays[i].y - 40 }, 70); }
  { const sr = sideSuggest(L, 'ready'); if (sr) return sr; }
  if (P.shelf && findCustomer({ t: 'juice' })) return ring(L.shelf, 56);
  if (P.juicer.fill >= 1 && findCustomer({ t: 'juice' })) return ring({ x: L.juicer.x, y: L.juicer.y - 20 }, 80);
  if (P.oven.some(o => o && o.st === 'burnt')) return ring(L.trash, 54);
  if (P.oven.some(o => o && o.st === 'done') && (freeTray() >= 0 || P.trays.some(q => readyToBake(q)))) return ring(L.oven, 112);
  // what do customers still need?
  const needs = []; W8.forEach(c => c.items.forEach(it => { if (!it.done && !it.pending) needs.push(it); }));
  const cupNeeds = needs.filter(n => n.t === 'cup'), cookieNeeds = needs.filter(n => n.t === 'cookie').length, juiceNeeds = needs.filter(n => n.t === 'juice').length;
  // The dispenser fills the selected cup first. Reserve one order for each frosted cup.
  const unclaimed = cupNeeds.slice();
  const unfinished = [];
  for (const cup of T3) if (cup?.k === 'cup' && cup.frost) {
    const j = unclaimed.findIndex(n => n.frost === cup.frost && (!cup.spr || n.spr) && (!cup.cherry || n.cherry));
    if (j >= 0) {
      unclaimed.splice(j, 1);
      if (cup.tiers < 3) unfinished.push(cup);
    }
  }
  const blank = T3.some(p => p?.k === 'cup' && !p.frost);
  if (blank && unclaimed.length && !T3[P.sel]?.frost) return ring(L.disp[unclaimed[0].frost], 60);
  if (unfinished.length) return ring(L.disp[unfinished[0].frost], 60);
  if (blank && unclaimed.length) return ring(L.disp[unclaimed[0].frost], 60);
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (!cupDone(p)) continue; const n = cupNeeds.find(x => x.frost === p.frost && ((x.spr && !p.spr) || (x.cherry && !p.cherry)) && (!p.spr || x.spr) && (!p.cherry || x.cherry)); if (n) {
    if (P.sel !== i && T3[P.sel]?.k === 'cup') return ring(L.trays[i], 55);
    const k = n.spr && !p.spr ? 'spr' : 'cherry'; return ring(L[k], 58); } }
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (readyToBake(p) && P.oven.some(o => !o)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 64); }
  const juiceReady = (P.juicer.fill >= 1 ? 1 : 0) + (P.shelf ? 1 : 0);
  if (has('juice') && juiceNeeds > juiceReady) { if (P.juicer.orange) return ring({ x: L.juicer.x, y: L.juicer.y - 30 }, 74); if (P.juicer.fill < 1) return ring(L.oranges, 56); }
  { const se = sideSuggest(L, 'empty'); if (se) return se; }
  const bw = P.bowl, bowlCups = bw.kind === 'cup' ? bw.serv : 0, bowlCookies = bw.kind === 'cookie' ? bw.serv : 0;
  const cupsMaking = P.trays.filter(p => p && (p.k === 'cup' || p.k === 'batter')).length + P.oven.filter(o => o && o.what === 'cup' && o.st !== 'burnt').length;
  const cookiesMaking = P.trays.filter(p => p && (p.k === 'cookie' || p.k === 'dough')).length + P.oven.filter(o => o && o.what === 'cookie' && o.st !== 'burnt').length;
  const wantCup = cupNeeds.length > cupsMaking, wantCookie = has('cookie') && cookieNeeds > cookiesMaking;
  if (bw.serv > 0) {
    if (((bw.kind === 'cup' && wantCup) || (bw.kind === 'cookie' && wantCookie)) && freeTray() >= 0) return ring(L.bowl, 66);
    if (bowlStuck()) return ring(L.trash, 54);
    return null;
  }
  if (!wantCup && !wantCookie) return null;
  if (Object.values(bw.add).includes('fly')) return null;
  if (bowlFull()) return ring(L.bowl, 66);
  const kind = bowlKindAdded() || (wantCookie && cookieNeeds >= cupNeeds.length - cupsMaking ? 'cookie' : wantCup ? 'cup' : 'cookie');
  const miss = bowlNeeds(kind).find(id => !bw.add[id]);
  if (miss) return ring(L.ing[miss], 52);
  return null;
}

/* =====================================================================
   FREE KITCHEN - the toddler sandbox. Everything is unlocked, nothing
   burns, there are no orders, timers or coins. Make anything (rainbow
   frosting, raw batter...) and feed it to a critter to see their face.
   ===================================================================== */
// Free Kitchen works in every shop (all of them, even ones not bought yet: it's the toddlers' sandbox)
function startFree(shop = 'bakery') {
  if (shop === 'bakery') startLevel(0); else startLevelG(shop, 14);
  P.free = true; P.shop = shop; P.intro = false; P.rr = 0; P.fedTotal = 0; P.respawn = [0.3, 0.6, 0.9];
  const g = P.g, have = g ? [...g.choices.map(c => c.id), ...g.tops.map(t => t.id), 'drink'] : UNLOCKS.filter(Boolean);
  P.sp = { ...P.sp, have: have.concat(SIDE_OF[shop]), newItem: null, n: 0, patience: 999 };
  P.queue = []; P.slots = [null, null, null]; P.trays = [null, null, null, null]; P.cs = undefined;
}
function spawnFreeCritter(slot) {
  const L = CL(), kd = pick(KINDS), fromLeft = L.spots[slot].x < 500;
  const c = { kind: kd.kind, col: pick(kd.cols), acc: pick(ACCS), items: [], free: true, fed: 0, slot, arr: P.arrN++, x: fromLeft ? -160 : 1160, y: L.spots[slot].y,
    state: 'enter', t: 0, patMax: 999, pat: 999, mood: 'idle', blink: 0, blinkT: rnd(1, 3), sq: new Spring(1), hop: 1, r: 64, sx: fromLeft ? -160 : 1160 };
  { const sa = seasonAccOf(); if (sa && Math.random() < 0.6) c.acc = sa; }
  P.slots[slot] = c; sfx.bell();
}
function updateFree(dt) {
  for (let i = 0; i < 3; i++) if (!P.slots[i]) { P.respawn[i] -= dt; if (P.respawn[i] <= 0) { spawnFreeCritter(i); P.respawn[i] = rnd(1.2, 2.2); } }
}
// what a critter thinks of the treat: raw batter is silly, a fancy treat gets hearts
function freeServe(c, fx, fy, drawFn, it) {
  c.state = 'served'; c.t = 0;
  P.flyers.push({ kind: 'item', serving: true, draw: drawFn, x0: fx, y0: fy, x1: c.x, y1: c.y + 10, t: 0, dur: 0.38, done: () => {
    c.fed = (c.fed || 0) + 1; P.fedTotal++; c.eatItem = it; c.state = 'eat'; c.t = 0; c.bite = -1; c.sq.kick(4);
    const fancy = it.t === 'cup' && ((it.tiers || 0) >= 3) && (it.spr || it.cherry || (it.tf && new Set(it.tf).size > 1));
    if (it.t === 'raw') { c.mood = 'silly'; c.moodT = 2; popup(c.x, c.y - 100, pick(['Silly!', 'Bleh!', 'Hee hee!']), '#ffffff', 34); sfx.boing(1.3); burst(c.x, c.y - 20, 10, { shape: 'star', colors: ['#ffd23d', '#c3a2f2', '#7fd6c2'], speed: 240, g: 200, size: 11, life: 0.8 }); }
    else { c.mood = 'giggle'; c.moodT = 2; popup(c.x, c.y - 100, fancy ? pick(['Wow!', 'So pretty!', 'Amazing!']) : pick(['Yum!', 'Yummy!', 'Mmm!']), fancy ? '#ffd23d' : '#4fcf7a', 34);
      later(0.9, () => sfx.giggle(critterPitch(c.kind) * (1 + (c.arr % 3) * 0.05))); burst(c.x, c.y - 30, fancy ? 18 : 9, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5', '#ffd23d'], speed: 260, g: -40, size: 13, life: 1 }); }
    if (typeof onFed === 'function') onFed(c, it, fancy);
  } });
  sfx.whoosh();
}
function freeSuggest() {
  const L = CL(), T3 = P.trays.map(p => (p && !p.arriving ? p : null)), ring = (o, r) => ({ x: o.x, y: o.y, r });
  if (!waiting().length) return null;
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (p && (p.k === 'cookie' || (p.k === 'cup' && p.tiers >= 3))) return ring({ x: L.trays[i].x, y: L.trays[i].y - 40 }, 70); }
  if (P.oven.some(o => o && o.st === 'done') && (freeTray() >= 0 || P.trays.some(q => readyToBake(q)))) return ring(L.oven, 112);
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (p && p.k === 'cup' && p.tiers < 3) return ring(L.disp[pick(['straw', 'choc', 'vanilla'])], 60); }
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (readyToBake(p) && P.oven.some(o => !o)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 64); }
  const b = P.bowl;
  if (b.serv > 0 && freeTray() >= 0) return ring(L.bowl, 66);
  if (b.serv === 0 && bowlFull() && !Object.values(b.add).includes('fly')) return ring(L.bowl, 66);
  if (b.serv === 0) { const miss = ['flour', 'egg', 'sugar', 'milk'].find(id => !b.add[id]); if (miss) return ring(L.ing[miss], 52); }
  return null;
}

/* ---------- dragging: serve by dropping on a customer, throw out by dropping on the bin ---------- */
function dragItem(d) {
  if (d.src === 'ingredient') return { t: 'raw' };
  if (d.src === 'tray') { const q = P.trays[d.i]; return q && !q.arriving ? trayItem(q) : null; }
  if (d.src === 'juicer') return P.juicer.fill >= 1 ? { t: 'juice' } : null;
  if (d.src === 'shelf') return P.shelf ? { t: 'juice' } : null;
  if (d.src === 'hold') return P.hold && !P.hold.arriving ? trayItem(P.hold) : null;
  return null;
}
const overBin = s => { const L = CL(); return dist(s.x, s.y, L.trash.x, L.trash.y) < 95; };
function dropCustomer(s) {
  let best = null, bd = 1e9;
  for (const c of P.slots) { if (!c || c.state !== 'wait') continue; const dd = Math.abs(s.x - c.x); if (dd < 115 && s.y < 345 && dd < bd) { bd = dd; best = c; } }
  return best;
}
// like findCustomer, but only looks (Free Kitchen's round-robin is not advanced)
function findCustomerPeek(it, c) { return (FREE() || it.t !== 'raw') && !!findCustomer(it, c); }
function dropInBin(d) {
  const L = CL();
  if (d.src === 'tray') { discardTray(d.i); return; }
  if (d.src === 'hold') { binHold(); return; }
  const from = d.src === 'juicer' ? { x: L.juicer.x, y: L.juicer.y } : L.shelf;
  if (d.src === 'juicer') { const j = P.juicer; j.fill = 0; j.orange = false; j.press = 0; } else P.shelf = null;
  P.flyers.push({ kind: 'item', draw: (x, y) => drawGlass(x, y, 1, 0.6), x0: from.x, y0: from.y, x1: L.trash.x, y1: L.trash.y - 20, t: 0, dur: 0.35, done: () => { stS('trash').kick(4); sfx.trash(); } });
}
function serveDragged(d, r, s, item) {
  if (d.src === 'tray') { const q = P.trays[d.i], dr = trayDraw(q); P.trays[d.i] = null; if (P.sel === d.i) P.sel = -1; serveTo(r, s.x, s.y - 30, dr, item); return; }
  if (d.src === 'hold') { const dr = trayDraw(P.hold); P.hold = null; serveTo(r, s.x, s.y - 30, dr, item); return; }
  if (d.src === 'juicer') { const j = P.juicer; j.fill = 0; j.orange = false; j.press = 0; } else P.shelf = null;
  serveTo(r, s.x, s.y, (x, y) => drawGlass(x, y, 1, 0.75), item);
}
// the hint ring, centred exactly on the thing to tap (snapped to its tap zone)
function hintRing() {
  const sg = holdSuggest() || suggest(); if (!sg) return null;
  let best = null, bd = 1e9;
  // rings follow the drawn box (vx/vy/vw/vh), not the grown tap area
  for (const t of screens.play.targets()) { const dd = dist(sg.x, sg.y, t.vx ?? t.x, t.vy ?? t.y); if (dd < bd) { bd = dd; best = t; } }
  if (!best || bd > 120) return sg;
  const bw = best.vw ?? best.w, bh = best.vh ?? best.h, w = Math.min(bw, best.id === 'oven' ? 202 : 110);
  return { x: best.vx ?? best.x, y: best.vy ?? best.y, w, h: bh, r: Math.min(w, bh) / 2, id: best.id };
}

// Snack bowl: a guest about to give up nibbles a snack and waits a while longer (once each)
function snackTime(c) {
  c.snacked = true; c.pat = Math.min(c.patMax, c.pat + c.patMax * 0.4); c.mood = 'giggle'; c.moodT = 1.2; c.sq.kick(4);
  popup(c.x, c.y - 120, 'Snack time!', '#ffb36b', 30); sfx.pop(1.2);
  burst(c.x, c.y - 40, 8, { shape: 'heart', colors: ['#ffb36b', '#ffd23d'], speed: 200, g: -40, size: 11, life: 0.9 });
}
