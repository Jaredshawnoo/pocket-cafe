/* =====================================================================
   6. GAME RULES - levels, customers, step-by-step cooking and serving
      Cupcake: flour + egg + sugar + milk in the bowl -> whisk -> pour into a paper case -> oven
               -> take out -> 3 frosting swirls -> toppings -> serve
      Cookie:  flour + egg + sugar + choc chips in the bowl -> whisk -> scoop -> oven -> take out -> serve
      Juice:   orange on the juicer -> press it -> serve
   ===================================================================== */
const PRICE = { cup: 8, juice: 5, cookie: 4 };
const UNLOCKS = ['straw', 'juice', 'choc', 'spr', 'cookie', 'vanilla', 'cherry', null, 'donut', null, null, 'cocoa']; // null = no new item that level
const NEW_INFO = { straw: 'Strawberry cupcakes', juice: 'Fresh orange juice', choc: 'Chocolate frosting', spr: 'Rainbow sprinkles', cookie: 'Choc-chip cookies', vanilla: 'Vanilla frosting', cherry: 'Cherry on top' };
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
function genCustomers(sp) {
  const r = mulberry32(4242 + sp.i * 977), pk = a => a[(r() * a.length) | 0];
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
    list.push({ kind: kd.kind, col: kd.cols[(r() * 2) | 0], acc: pk(ACCS), items });
  }
  if (sp.i >= 2) list[1 + ((r() * (list.length - 1)) | 0)].vip = true;
  specialGuests(list, sp);
  return list;
}
let P = null;
const PRESSES = () => [3, 2, 2, 1][save.up.drinkSpeed] || 1;
const whisks = () => 3 - save.up.mixer, bowlServ = () => 3 + save.up.bigBowl, frostStep = () => 1 + save.up.piping;
const ING = ['flour', 'egg', 'sugar', 'milk', 'chips'];
function startLevel(i) {
  const sp = levelSpec(i), q = genCustomers(sp), u = save.up;
  const potential = q.reduce((a, c) => a + c.items.reduce((b, it) => b + itemPrice(it), 0), 0) * 1.45 * (relaxed() ? 1 : D().coin);
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  P = { lvl: i, sp, queue: q, spawned: 0, t: 0, nextSpawn: 0.6, arrN: 0, slots: [null, null, null],
    oven: Array(2 + u.ovenSlot).fill(null), trays: Array(trayCount(i)).fill(null), sel: -1,
    juicer: { orange: false, press: 0, fill: 0, squeeze: 0 }, shelf: null, bowl: { add: {}, whisk: 0, kind: null, serv: 0, spin: 0 },
    coins: 0, served: 0, lost: 0, combo: 0, lastPay: -99, flyers: [], drag: null, ended: false, paused: false, intro: true, result: null,
    goals: [r5(potential * 0.4), r5(potential * 0.6), r5(potential * 0.78)], idle: 0, stS: {}, bakeTime: [4.0, 3.2, 2.5, 1.9][u.ovenSpeed], introT: 0 };
  hint = null; parts.length = 0; popups.length = 0;
}
const stS = id => P.stS[id] || (P.stS[id] = new Spring(1));
/* ---------- layout (mirrored for the left-hand option) ----------
   counter: sprinkles + cherry (left), juice shelf + bin (right)
   row 1:   flour, eggs, sugar, milk, choc chips, mixing bowl, oranges
   row 2:   oven (both rows, far left), 3 trays, 3 frostings, juicer       */
const OVEN_K = 0.92, ROW1 = 412, ROW2 = 548;
// wide phones show more than the 1000-wide stage: spread the kitchen out to use it (bigger gaps, bigger tap zones)
const KXf = () => clamp((VX1 - VX0 - 30) / 1000, 1, 1.28);
// 7 even columns to the right of the oven; row 1 sits straight above row 2
const COL = i => 222 + (766 / 7) * (i + 0.5);
// more plates as the levels go up: 3, then 4 from level 5, then 5 from level 10 (all within columns 0-3)
const trayCount = lvl => (lvl >= 9 ? 5 : lvl >= 4 ? 4 : 3);
const trayCols = n => { const span = Math.min(3, (n - 1) * (n === 5 ? 0.75 : n === 4 ? 1 : 1.15)), c0 = 1.5 - span / 2; return Array.from({ length: n }, (_, i) => c0 + (n > 1 ? (i * span) / (n - 1) : 0)); };
const trayScale = n => (n >= 5 ? 0.82 : 1);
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
  const top = q => q.vy - q.vh / 2 - GAP.m;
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
// One badge per cooker slot, the same in every shop: a green clock while it cooks, a gold tick when it's ready
// (with a red ring counting down to burning, turning into a red "!" near the end), a grey cross when burnt.
// Symbols as well as colours, and nothing hangs off the side to crowd the next slot.
function cookBadge(x, y, o) {
  const r = 14;
  if (o.st === 'bake') { circ(x, y, r, '#ffffff', 3, '#2c6f62'); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 3.5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.t / P.bakeTime, 0, 1)); ctx.closePath(); fs('#4fcf7a', 0); return; }
  if (o.st === 'burnt') { circ(x, y, r, '#8a8a92', 3, '#3a3a44'); line(x - 5, y - 5, x + 5, y + 5, 3.5, '#ffffff'); line(x + 5, y - 5, x - 5, y + 5, 3.5, '#ffffff'); return; }
  if (o.st !== 'done') return;
  const k = relaxed() ? 0 : clamp(o.t / BURN(), 0, 1), hot = k > 0.6, pulse = hot && !S().reduceMotion ? 1 + Math.sin(T * 12) * 0.08 : 1, R = r * pulse;
  circ(x, y, R, hot ? '#ff5a3a' : '#ffd23d', 3, hot ? '#8a1a1a' : '#9a6a0a');
  if (k > 0) { ctx.beginPath(); ctx.arc(x, y, R + 4, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = hot ? '#ff5a3a' : '#ff9a3a'; ctx.stroke(); }
  if (hot) txt('!', x, y + 1, 19, '#ffffff', 'center', 700);
  else { ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x - 1.5, y + 5); ctx.lineTo(x + 6.5, y - 5); ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
}
function CL() {
  if (P && P.g) return CLG();
  const KX = KXf(), DY = DYf(), r1 = ROW1 + DY, r2 = ROW2 + DY, lx = x => (S().leftHand ? SW - (500 + (x - 500) * KX) : 500 + (x - 500) * KX);
  return { KX, KS: 1 + (KX - 1) * 0.45, spots: [300, 500, 700].map(x => ({ x: lx(x), y: 254 })), oven: { x: lx(112), y: 480 + DY }, trays: trayCols(P ? P.trays.length : 3).map(c => ({ x: lx(COL(c)), y: r2 })), TK: trayScale(P ? P.trays.length : 3),
    ing: { flour: { x: lx(COL(0)), y: r1 }, egg: { x: lx(COL(1)), y: r1 }, sugar: { x: lx(COL(2)), y: r1 }, milk: { x: lx(COL(3)), y: r1 }, chips: { x: lx(COL(4)), y: r1 } },
    bowl: { x: lx(COL(5)), y: r1 + 4 }, oranges: { x: lx(COL(6)), y: r1 + 14 },
    disp: { straw: { x: lx(COL(4)), y: r2 - 6 }, choc: { x: lx(COL(5)), y: r2 - 6 }, vanilla: { x: lx(COL(6)), y: r2 - 6 } },
    juicer: { x: lx(COL(6)), y: r1 + 14 }, spr: { x: lx(80), y: 282 }, cherry: { x: lx(186), y: 292 }, shelf: { x: lx(814), y: 286 }, trash: { x: lx(920), y: 284 }, sides: [{ x: lx(68), y: 178 }, { x: lx(166), y: 178 }] };
}
// the spot on the oven rack where each item sits (its base, centred in the oven window)
const ovenSlotPos = (L, i, n) => (P && P.g ? cookerSlot(L, i, n) : { x: L.oven.x + (n === 3 ? (i - 1) * 44 : (i - 0.5) * 58), y: L.oven.y + 64 });
const ovenK = n => (n === 3 ? 0.44 : 0.5);
const decorCount = () => ['bunting', 'plants', 'lights', 'wallpaper'].filter(k => save.up[k]).length;
const has = id => FREE() || P.sp.have.includes(id) || (id === 'juice' && !!P.g && P.sp.have.includes('drink'));
const waiting = () => P.slots.filter(c => c && c.state === 'wait').sort((a, b) => a.arr - b.arr);
function matchItem(a, b) { if (a.t !== b.t) return false; if (a.t === 'main') return a.choice === b.choice && a.tops.join() === b.tops.join(); if (a.t !== 'cup') return true; return a.frost === b.frost && !!a.spr === !!b.spr && !!a.cherry === !!b.cherry; }
function findCustomer(it, only) {
  if (FREE()) { const list = only ? [only] : waiting(); if (!list.length) return null; const c = only || list[(P.rr++) % list.length]; return c.state === 'wait' ? { c, j: -1, free: true } : null; }
  const list = only ? [only] : waiting();
  for (const c of list) { if (c.state !== 'wait') continue; const j = c.items.findIndex(x => !x.done && !x.pending && matchItem(x, it)); if (j >= 0) return { c, j }; }
  if (relaxed() && ((it.t === 'cup' && it.frost) || it.t === 'main')) for (const c of list) { if (c.state !== 'wait') continue; const j = c.items.findIndex(x => !x.done && !x.pending && x.t === 'cup'); if (j >= 0) return { c, j, close: true }; }
  return null;
}
// Food Street dishes get a wider slot so they can be drawn bigger (easier to see which filling and toppings)
function bubbleBase(c) {
  const big = typeof P !== 'undefined' && P && P.g, ws = c.items.map(it => (big && it.t === 'main' ? 84 : big ? 58 : 66)), tot = ws.reduce((a, b) => a + b, 0);
  return { ws, tot, w: 34 + tot, bx: c.x, by: c.y - 136 };
}
// an order bubble sits over its customer, but slides sideways so it never overlaps a neighbour's bubble or the corner buttons
const BUB_GAP = 12;
function bubbleLayout(c) {
  const B = bubbleBase(c), { ws, tot, w, by } = B; let bx = B.bx;
  if (typeof P !== 'undefined' && P && P.slots && c.slot != null && c.items.length) {
    const others = P.slots.filter(o => o && o !== c && o.items && o.items.length && o.state !== 'enter').map(bubbleBase);
    for (const o of others) {
      if (o.bx > bx && bx + w / 2 + BUB_GAP > o.bx - o.w / 2) { const need = bx + w / 2 + BUB_GAP - (o.bx - o.w / 2); bx -= c.slot === 1 && o.bx - bx < 400 ? need / 2 : need; }
      else if (o.bx < bx && bx - w / 2 - BUB_GAP < o.bx + o.w / 2) { const need = o.bx + o.w / 2 + BUB_GAP - (bx - w / 2); bx += c.slot === 1 && bx - o.bx < 400 ? need / 2 : need; }
    }
    if (c.slot === 1) bx = B.bx; // the middle bubble stays put; its neighbours make room
  }
  if (typeof VX0 !== 'undefined') bx = Math.max(VX0 + 8 + w / 2, Math.min(VX1 - 8 - w / 2, bx));
  if (typeof hudButtons === 'function' && typeof screenName !== 'undefined' && screenName === 'play') for (const hb of hudButtons()) {
    const x0 = (hb.x - OX) / SC - 6, x1 = (hb.x + hb.w - OX) / SC + 6, y1 = (hb.y + hb.h - OY) / SC + 6;
    if (by - 42 > y1) continue;
    if (x1 < 500 && bx - w / 2 < x1) bx = x1 + w / 2; else if (x0 > 500 && bx + w / 2 > x0) bx = x0 - w / 2;
  }
  return { bx, by, w, h: 84, tail: Math.max(-(w / 2 - 30), Math.min(w / 2 - 30, c.x - bx)), icon: i => { let x = bx - tot / 2; for (let j = 0; j < i; j++) x += ws[j]; return { x: x + ws[i] / 2, y: by + 2 }; } };
}

/* ---------- customers ---------- */
function spawnCustomer() {
  const free = P.slots.map((s, i) => (s ? -1 : i)).filter(i => i >= 0); if (!free.length) return false;
  const slot = pick(free), L = CL(), spec = P.queue[P.spawned++], fromLeft = L.spots[slot].x < 500;
  const c = { ...spec, items: spec.items.map(it => ({ ...it, done: false, pending: false })), slot, arr: P.arrN++, x: fromLeft ? -160 : 1160, y: L.spots[slot].y,
    state: 'enter', t: 0, patMax: P.sp.patience * (1 + 0.25 * save.up.patience + 0.05 * decorCount()), mood: 'idle', blink: 0, blinkT: rnd(1, 3), sq: new Spring(1), hop: 1, r: 64, sx: fromLeft ? -160 : 1160 };
  { const sa = seasonAccOf(); if (sa && !c.vip && (c.arr % 3 !== 2)) c.acc = sa; }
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
      if (!relaxed()) { c.pat -= dt; if (c.pat <= 0) { c.state = 'leave'; c.t = 0; c.mood = 'sad'; P.lost++; P.combo = 0; sfx.aww(); } }
      const f = c.pat / c.patMax;
      if (c.moodT > 0) c.moodT -= dt; else c.mood = relaxed() || f > 0.55 ? 'idle' : f > 0.25 ? 'wow' : 'sad';
    } else if (c.state === 'eat') {
      if (c.t > 1.2) { if (c.free && (c.fed || 0) < 3) { c.state = 'wait'; c.t = 1; c.eatItem = null; c.mood = 'idle'; } else { c.state = 'leave'; c.t = 0; } }
      else if (((c.t * 4) | 0) !== c.bite) { c.bite = (c.t * 4) | 0; if (c.bite < 4) { sfx.munch(c.bite); c.sq.kick(2); burst(c.x, c.y + c.r * 0.4, 4, { color: '#e4a052', speed: 120, g: 500, size: 6, life: 0.45 }); } }
    } else if (c.state === 'leave') {
      const k = Math.min(1, c.t / 0.9), out = c.x < 500 ? -180 : 1180; if (c.lx0 == null) c.lx0 = c.x;
      c.x = lerp(c.lx0, out, easeOut(k)); if (k >= 1) P.slots[i] = null;
    }
  }
}
function payCustomer(c) {
  const base = Math.round(c.items.reduce((a, it) => a + itemPrice(it), 0) * (relaxed() ? 1 : D().coin) * (P.chal ? 0.5 : 1)), frac = relaxed() ? 1 : clamp(c.pat / c.patMax, 0, 1);
  const tip = Math.round(base * 0.5 * (relaxed() ? 1 : frac) * (1 + 0.25 * save.up.tips) * (c.close ? 0.6 : 1) * (c.vip ? 2 : c.critic ? 3 : 1));
  let bonus = 0;
  if (!relaxed()) { P.combo = P.t - P.lastPay < 8 ? P.combo + 1 : 0; P.lastPay = P.t; if (P.combo > 0) { bonus = P.combo * 3; later(0.25, () => { popup(500, 200, `Combo ×${P.combo + 1}!`, '#ffd23d', 44); sfx.combo(P.combo); }); } }
  const total = base + tip + bonus; P.coins += total; P.served++; { const st = save.stats; st.dish = st.dish || {}; const sk = P.shop || 'bakery'; st.dish[sk] = (st.dish[sk] || 0) + c.items.length; } if (P.chal) chalServed(); stickerCustomer(c); if (c.critic) award('critic'); if (c.twin) award('twins'); if (P.combo >= 2) award('combo'); if (P.combo >= 4) award('combo5');
  c.state = 'eat'; c.t = 0; c.bite = -1; c.mood = 'giggle'; c.moodT = 9; c.sq.kick(4); later(1.0, () => sfx.giggle(1 + (c.arr % 3) * 0.1));
  popup(c.x, c.y - 60, `+${total}`, '#ffd23d', 42);
  const word = c.critic ? 'Five stars!' : c.twin ? pick(['Yum yum!', 'Double yum!']) : c.vip ? 'Star tip!' : relaxed() ? pick(['Yum!', 'Yummy!', 'Thank you!']) : frac > 0.6 ? 'Perfect!' : frac > 0.3 ? 'Thanks!' : 'Phew!';
  later(0.35, () => popup(c.x, c.y - 112, word, c.vip ? '#ffd23d' : frac > 0.6 || relaxed() ? '#4fcf7a' : '#ffffff', 30));
  burst(c.x, c.y - 30, 10, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5', '#ffd23d'], speed: 260, g: -40, size: 13, life: 1 });
  for (let k = 0; k < Math.min(8, 2 + (total / 6) | 0); k++) P.flyers.push({ kind: 'coin', x0: c.x + rnd(-30, 30), y0: c.y - 30, x1: 352, y1: 31, t: -k * 0.06, dur: 0.6, done: () => { stS('coins').kick(2); sfx.coin(k % 4); } });
}
function serveTo(r, fx, fy, drawFn, it) {
  if (r.free) { freeServe(r.c, fx, fy, drawFn, it || { t: 'cup' }); return; }
  const { c, j } = r, item = c.items[j]; item.pending = true; if (r.close) c.close = true;
  const ic = bubbleLayout(c).icon(j);
  P.flyers.push({ kind: 'item', draw: drawFn, x0: fx, y0: fy, x1: ic.x, y1: ic.y, t: 0, dur: 0.38, done: () => {
    item.done = true; item.pending = false; c.hop = 0; c.sq.kick(2.5); sfx.check(); buzz(10); stickerServed(item);
    burst(ic.x, ic.y, 8, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#7fd6c2'], speed: 220, g: 200, size: 10, life: 0.6 });
    if (c.state === 'wait' && c.items.every(x => x.done)) payCustomer(c);
  } });
  sfx.whoosh();
}

/* ---------- trays: the 3 work spots where food is made ----------
   tray states: {k:'batter', fill:2} (batter in a paper case) {k:'dough'} {k:'cup', frost, tiers, spr, cherry} {k:'cookie'} */
const freeTray = () => P.trays.findIndex(p => !p);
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
    if (kind === 'cookie') P.flyers.push({ kind: 'item', draw: (x, y) => drawDough(x, y, 0.5), x0: L.bowl.x, y0: L.bowl.y - 20, x1: pl.x, y1: pl.y - 8, t: 0, dur: 0.28 });
    else P.flyers.push({ kind: 'pourline', x0: L.bowl.x - 30, y0: L.bowl.y - 10, x1: pl.x, y1: pl.y - 12, col: '#ffe1a0', t: 0, dur: 0.28 });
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
function bakeTray(i) {
  const e = P.oven.findIndex(o => !o); if (e < 0) { wiggle('oven'); return false; }
  const p = P.trays[i], L = CL(), n = P.oven.length, sp = ovenSlotPos(L, e, n), pl = L.trays[i], what = p.k === 'dough' ? 'cookie' : 'cup';
  P.trays[i] = null; if (P.sel === i) P.sel = -1; P.oven[e] = { what, st: 'fly', t: 0 };
  P.flyers.push({ kind: 'item', draw: (x, y) => drawTrayFood(what === 'cookie' ? { k: 'dough' } : { k: 'batter', fill: 2 }, x, y, ovenK(n)), x0: pl.x, y0: pl.y + 2, x1: sp.x, y1: sp.y, t: 0, dur: 0.3,
    done: () => { if (P.oven[e]) { P.oven[e].st = 'bake'; P.oven[e].t = 0; } stS('oven').kick(3); sfx.oven(); } });
  sfx.whoosh(); return true;
}
function tapOven() {
  if (P.g) { tapCookerG(); return; }
  const L = CL(), n = P.oven.length;
  const d = P.oven.findIndex(o => o && o.st === 'done');
  if (d >= 0) {
    let ti = freeTray();
    if (ti < 0) { // every tray is busy: swap a waiting raw tray into the oven as the baked one comes out
      const sw = P.trays.findIndex(q => readyToBake(q) && !q.arriving);
      if (sw < 0) { wiggle('oven'); P.trays.forEach((_, k) => stS('tray' + k).kick(-3)); return; }
      const raw = P.trays[sw]; P.trays[sw] = null; ti = sw;
      const out = P.oven[d]; P.oven[d] = { what: raw.k === 'dough' ? 'cookie' : 'cup', st: 'bake', t: 0 }; sfx.oven();
      const sp = ovenSlotPos(L, d, n), pl = L.trays[ti], food = out.what === 'cookie' ? { k: 'cookie' } : { k: 'cup', frost: null, tiers: 0, spr: false, cherry: false };
      P.trays[ti] = { ...food, arriving: true };
      P.flyers.push({ kind: 'item', draw: (x, y) => drawTrayFood(food, x, y, lerp(ovenK(n), 0.72 * L.KS, clamp((x - sp.x) / ((pl.x - sp.x) || 1), 0, 1))), x0: sp.x, y0: sp.y, x1: pl.x, y1: pl.y + 2, t: 0, dur: 0.32, done: () => { if (P.trays[ti]) P.trays[ti].arriving = false; stS('tray' + ti).kick(4); sfx.plop(); } });
      stS('oven').kick(2); sfx.whoosh(); return;
    }
    const o = P.oven[d], sp = ovenSlotPos(L, d, n), pl = L.trays[ti]; P.oven[d] = null;
    const food = o.what === 'cookie' ? { k: 'cookie' } : { k: 'cup', frost: null, tiers: 0, spr: false, cherry: false };
    P.trays[ti] = { ...food, arriving: true };
    P.flyers.push({ kind: 'item', draw: (x, y) => drawTrayFood(food, x, y, lerp(ovenK(n), 0.72 * L.KS, clamp((x - sp.x) / ((pl.x - sp.x) || 1), 0, 1))), x0: sp.x, y0: sp.y, x1: pl.x, y1: pl.y + 2, t: 0, dur: 0.32, done: () => { if (P.trays[ti]) P.trays[ti].arriving = false; stS('tray' + ti).kick(4); sfx.plop(); } });
    stS('oven').kick(2); sfx.whoosh(); return;
  }
  const b = P.oven.findIndex(o => o && o.st === 'burnt');
  if (b >= 0) { const o = P.oven[b], sp = ovenSlotPos(L, b, n); P.oven[b] = null; P.flyers.push({ kind: 'item', draw: (x, y) => drawOvenFood(o.what, 'burnt', x, y, ovenK(n)), x0: sp.x, y0: sp.y, x1: L.trash.x, y1: L.trash.y - 20, t: 0, dur: 0.45, done: () => { stS('trash').kick(4); sfx.trash(); } }); return; }
  // nothing to take out: put the next ready tray in
  const r = trayTarget(p => readyToBake(p)); if (r >= 0) { bakeTray(r); return; }
  wiggle('oven');
}
function updateCooking(dt) {
  const L = CL(), n = P.oven.length;
  if (P.oven.some(o => o && o.st === 'bake')) { P.ambT = (P.ambT || 0) - dt; if (P.ambT <= 0) { const ck = P.g ? P.g.cooker : 'oven'; P.ambT = ck === 'pot' ? rnd(0.18, 0.4) : ck === 'grill' ? rnd(0.3, 0.5) : rnd(0.25, 0.7); (ck === 'grill' ? sfx.sizzle : ck === 'pot' ? sfx.bubble : sfx.crackle)(); } }
  P.oven.forEach((o, i) => {
    if (!o || o.st === 'fly') return; o.t += dt;
    if (o.st === 'bake' && o.t >= P.bakeTime) { o.st = 'done'; o.t = 0; sfx.ding(); const sp = ovenSlotPos(L, i, n); burst(sp.x, sp.y - 34, 8, { shape: 'star', color: '#fff3a8', speed: 160, g: 100, size: 9, life: 0.6 }); }
    else if (o.st === 'done' && !relaxed() && o.t >= BURN()) { o.st = 'burnt'; o.t = 0; sfx.burn(); }
    if (o.st === 'burnt' && Math.random() < dt * 4) { const sp = ovenSlotPos(L, i, n); burst(sp.x, sp.y - 44, 1, { shape: 'smoke', color: '#6a6a6a', speed: 30, g: -80, size: 18, life: 1.2, angle: -Math.PI / 2, spread: 0.6 }); }
  });
  if (P.bowl.spin > 0) P.bowl.spin = Math.max(0, P.bowl.spin - dt * 2.5);
  const j = P.juicer; if (j.squeeze > 0) j.squeeze = Math.max(0, j.squeeze - dt * 4);
  // a finished glass slides onto the juice shelf when there is one
  if (save.up.drinkSlot && j.fill >= 1 && !P.shelf) { P.shelf = { t: 0 }; j.fill = 0; j.orange = false; j.press = 0; stS('shelf').kick(4); }
}
function tapFrost(f) {
  if (!has(f)) { wiggle('disp' + f, false); sfx.tap(); return; }
  const i = trayTarget(p => p && p.k === 'cup' && !p.arriving && p.tiers < 3 && (FREE() || !p.frost || p.frost === f));
  if (i < 0) { wiggle('disp' + f); return; }
  const p = P.trays[i], L = CL(), d = L.disp[f], pl = L.trays[i];
  const was = p.tiers; P.sel = i; p.frost = p.frost || f; p.tiers = Math.min(3, p.tiers + frostStep());
  if (FREE() || p.tf) { p.tf = p.tf || []; for (let k = was; k < p.tiers; k++) p.tf[k] = f; } // Free Kitchen: each swirl can be a different flavour stS('disp' + f).kick(-5); stS('tray' + i).kick(3); sfx.squish(); buzz(8);
  const top = cupTop(pl, L, p.tiers);
  burst(pl.x, top, 8, { color: FROST[f].c, speed: 180, g: 500, size: 9, life: 0.45 });
  P.flyers.push({ kind: 'pourline', x0: d.x, y0: d.y + 44, x1: pl.x, y1: top, col: FROST[f].c, t: 0, dur: 0.22 });
  if (p.tiers === 3) burst(pl.x, cupTop(pl, L, 3) - 20, 6, { shape: 'star', color: '#ffffff', speed: 140, g: 100, size: 8, life: 0.5 });
}
function tapTopping(kind) {
  if (!has(kind === 'spr' ? 'spr' : 'cherry')) { wiggle(kind, false); sfx.tap(); return; }
  let i = -1;
  if (P.sel >= 0) { const p = P.trays[P.sel]; if (cupOK(p) && !p[kind]) i = P.sel; }
  if (i < 0) i = P.trays.findIndex(p => cupDone(p) && !p[kind] && waiting().some(c => c.items.some(it => !it.done && it.t === 'cup' && it.frost === p.frost && it[kind])));
  if (i < 0) i = P.trays.findIndex(p => cupOK(p) && !p[kind]);
  if (i < 0) { wiggle(kind); return; }
  const L = CL(), pl = L.trays[i];
  P.trays[i][kind] = true; P.sel = i; stS(kind).kick(-5); stS('tray' + i).kick(3); buzz(8);
  if (kind === 'spr') { sfx.sprinkle(); burst(pl.x, cupTop(pl, L, 2), 12, { shape: 'confetti', colors: SPR_COLS, speed: 160, g: 600, size: 7, life: 0.5 }); }
  else { sfx.pop(1.2); burst(pl.x, cupTop(pl, L, 3) - 26, 6, { color: '#ff5a7a', speed: 150, g: 300, size: 8, life: 0.4 }); }
}
function tapTray(i) {
  if (P.g) { tapTrayG(i); return; }
  const p = P.trays[i], L = CL(), pl = L.trays[i];
  if (!p) { if (P.oven.some(o => o && o.st === 'done')) { tapOven(); return; } P.sel = P.sel === i ? -1 : i; stS('tray' + i).kick(3); sfx.tap(i + 2); return; }
  if (p.arriving) return;
  if (readyToBake(p)) { bakeTray(i); return; }
  if (cupDone(p) || p.k === 'cookie' || (FREE() && p.k === 'cup')) { const it = trayItem(p), r = findCustomer(it); if (r) { const dr = trayDraw(p); P.trays[i] = null; if (P.sel === i) P.sel = -1; serveTo(r, pl.x, pl.y - 28, dr, it); return; } }
  P.sel = P.sel === i ? -1 : i; stS('tray' + i).kick(3); sfx.tap(i + 2);
}
function tapOranges() {
  if (!has('juice')) { wiggle('oranges', false); sfx.tap(); return; }
  const j = P.juicer; if (j.orange || j.fill >= 1) { wiggle('oranges'); return; }
  const L = CL(); j.orange = true; j.press = 0; stS('oranges').kick(-5); sfx.pop(0.8);
  P.flyers.push({ kind: 'item', draw: (x, y) => drawFruit(x, y, 0.8), x0: L.juicer.x + 60, y0: L.juicer.y - 90, x1: L.juicer.x, y1: L.juicer.y - 52 * L.KS * 0.75, t: 0, dur: 0.3, done: () => { stS('juicer').kick(3); sfx.plop(); } });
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
function tapTrash() {
  if (P.sel >= 0 && P.trays[P.sel]) { discardTray(P.sel); return; }
  const b = P.oven.findIndex(o => o && o.st === 'burnt'); if (b >= 0) { tapOven(); return; }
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
const TRAY_BASE = 2, cupTop = (pl, L, tier) => { const k = 0.72 * L.KS * (L.TK || 1); return pl.y + TRAY_BASE - 40 * k + [-6, -16, -34, -50][tier] * k; };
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
  if (P.oven.some(o => o && o.st === 'burnt')) return ring(L.oven, 112);
  if (P.oven.some(o => o && o.st === 'done') && (freeTray() >= 0 || P.trays.some(q => readyToBake(q)))) return ring(L.oven, 112);
  // what do customers still need?
  const needs = []; W8.forEach(c => c.items.forEach(it => { if (!it.done && !it.pending) needs.push(it); }));
  const cupNeeds = needs.filter(n => n.t === 'cup'), cookieNeeds = needs.filter(n => n.t === 'cookie').length, juiceNeeds = needs.filter(n => n.t === 'juice').length;
  // finish cupcakes already in progress first
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (p && p.k === 'cup' && p.tiers < 3) { const f = p.frost || (cupNeeds.find(n => !T3.some(q => q && q.k === 'cup' && q.frost === n.frost && q !== p)) || cupNeeds[0] || { frost: 'straw' }).frost; return ring(L.disp[f], 60); } }
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (!cupDone(p)) continue; const n = cupNeeds.find(x => x.frost === p.frost && ((x.spr && !p.spr) || (x.cherry && !p.cherry)) && (!p.spr || x.spr) && (!p.cherry || x.cherry)); if (n) { const k = n.spr && !p.spr ? 'spr' : 'cherry'; return ring(L[k], 58); } }
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (readyToBake(p) && P.oven.some(o => !o)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 64); }
  const juiceReady = (P.juicer.fill >= 1 ? 1 : 0) + (P.shelf ? 1 : 0);
  if (has('juice') && juiceNeeds > juiceReady) { if (P.juicer.orange) return ring({ x: L.juicer.x, y: L.juicer.y - 30 }, 74); if (P.juicer.fill < 1) return ring(L.oranges, 56); }
  { const se = sideSuggest(L, 'empty'); if (se) return se; }
  const bw = P.bowl, bowlCups = bw.kind === 'cup' ? bw.serv : 0, bowlCookies = bw.kind === 'cookie' ? bw.serv : 0;
  const cupsMaking = T3.filter(p => p && (p.k === 'cup' || p.k === 'batter')).length + P.oven.filter(o => o && o.what === 'cup' && o.st !== 'burnt').length;
  const cookiesMaking = T3.filter(p => p && (p.k === 'cookie' || p.k === 'dough')).length + P.oven.filter(o => o && o.what === 'cookie' && o.st !== 'burnt').length;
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
  P.free = true; P.intro = false; P.rr = 0; P.fedTotal = 0; P.respawn = [0.3, 0.6, 0.9];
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
  P.flyers.push({ kind: 'item', draw: drawFn, x0: fx, y0: fy, x1: c.x, y1: c.y + 10, t: 0, dur: 0.38, done: () => {
    c.fed = (c.fed || 0) + 1; P.fedTotal++; c.eatItem = it; c.state = 'eat'; c.t = 0; c.bite = -1; c.sq.kick(4);
    const fancy = it.t === 'cup' && ((it.tiers || 0) >= 3) && (it.spr || it.cherry || (it.tf && new Set(it.tf).size > 1));
    if (it.t === 'raw') { c.mood = 'silly'; c.moodT = 2; popup(c.x, c.y - 100, pick(['Silly!', 'Bleh!', 'Hee hee!']), '#ffffff', 34); sfx.boing(1.3); burst(c.x, c.y - 20, 10, { shape: 'star', colors: ['#ffd23d', '#c3a2f2', '#7fd6c2'], speed: 240, g: 200, size: 11, life: 0.8 }); }
    else { c.mood = 'giggle'; c.moodT = 2; popup(c.x, c.y - 100, fancy ? pick(['Wow!', 'So pretty!', 'Amazing!']) : pick(['Yum!', 'Yummy!', 'Mmm!']), fancy ? '#ffd23d' : '#4fcf7a', 34);
      later(0.9, () => sfx.giggle(1 + (c.arr % 3) * 0.1)); burst(c.x, c.y - 30, fancy ? 18 : 9, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5', '#ffd23d'], speed: 260, g: -40, size: 13, life: 1 }); }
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
  if (d.src === 'tray') { const q = P.trays[d.i]; return q && !q.arriving ? trayItem(q) : null; }
  if (d.src === 'juicer') return P.juicer.fill >= 1 ? { t: 'juice' } : null;
  if (d.src === 'shelf') return P.shelf ? { t: 'juice' } : null;
  return null;
}
const overBin = s => { const L = CL(); return dist(s.x, s.y, L.trash.x, L.trash.y) < 95; };
function dropCustomer(s) {
  let best = null, bd = 1e9;
  for (const c of P.slots) { if (!c || c.state !== 'wait') continue; const dd = Math.abs(s.x - c.x); if (dd < 115 && s.y < 345 && dd < bd) { bd = dd; best = c; } }
  return best;
}
// like findCustomer, but only looks (Free Kitchen's round-robin is not advanced)
function findCustomerPeek(it, c) { if (FREE()) return true; if (it.t === 'raw') return false; return !!findCustomer(it, c); }
function dropInBin(d) {
  const L = CL();
  if (d.src === 'tray') { discardTray(d.i); return; }
  const from = d.src === 'juicer' ? { x: L.juicer.x, y: L.juicer.y } : L.shelf;
  if (d.src === 'juicer') { const j = P.juicer; j.fill = 0; j.orange = false; j.press = 0; } else P.shelf = null;
  P.flyers.push({ kind: 'item', draw: (x, y) => drawGlass(x, y, 1, 0.6), x0: from.x, y0: from.y, x1: L.trash.x, y1: L.trash.y - 20, t: 0, dur: 0.35, done: () => { stS('trash').kick(4); sfx.trash(); } });
}
function serveDragged(d, r, s, item) {
  if (d.src === 'tray') { const q = P.trays[d.i], dr = trayDraw(q); P.trays[d.i] = null; if (P.sel === d.i) P.sel = -1; serveTo(r, s.x, s.y - 30, dr, item); return; }
  if (d.src === 'juicer') { const j = P.juicer; j.fill = 0; j.orange = false; j.press = 0; } else P.shelf = null;
  serveTo(r, s.x, s.y, (x, y) => drawGlass(x, y, 1, 0.75), item);
}
// the hint ring, centred exactly on the thing to tap (snapped to its tap zone)
function hintRing() {
  const sg = suggest(); if (!sg) return null;
  let best = null, bd = 1e9;
  for (const t of screens.play.targets()) { const dd = dist(sg.x, sg.y, t.vx ?? t.x, t.vy ?? t.y); if (dd < bd) { bd = dd; best = t; } }
  if (!best || bd > 120) return sg;
  return { x: best.vx ?? best.x, y: best.vy ?? best.y, r: Math.max(46, Math.min(110, Math.max(best.vw || best.w, best.vh || best.h) * 0.56)), id: best.id };
}
