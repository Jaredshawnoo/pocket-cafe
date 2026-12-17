/* ---------- Upgrades that change how you play (Jared, Dec 17 2026) ----------
   Three upgrades each shop buys for itself in the upgrade shop (OWN_UP_LIST in e_screens.js).
   They suit different ways of playing rather than making everything faster, and they only work in
   the chef's own shifts (P.own, set in startAny): never in Kitchen Clash, Knockout, online games,
   Team Cook, Chef Challenge, practice or Free Kitchen, so those stay equal.
   - Extra prep tray: one more plate, up to the five a 568x320 phone can still tap (startAny).
   - Holding shelf: a warm stand on the wall shelf that keeps one finished dish ready. It frees a
     plate, so a chef can make a dish ahead and hand it over when someone asks for it.
   - Ticket rail: tap a guest to pin their order. The pinned guest waits twice as long, and hints
     and taps serve them first (waiting() puts them at the front). One pin at a time.        */
const TRAY_MAX = 5, RAIL_SLOW = 0.5;
const HOLD_W = 96, HOLD_H = 86, HOLD_BASE = 183, HOLD_PLATE = 0.62, HOLD_K = 0.42;
const playUp = key => (P && P.own && !P.chal && !P.practice && !P.free && !P.team && !P.kit && !P.battle ? upLv(key) : 0);
const holdOn = () => screenName === 'play' && playUp('holdShelf') > 0;
// The right wall shelf (x 880, mirrored for left hands) gives its jar half to the holding shelf.
// The shelf's own picture is not mirrored, so the stand always sits 42 to the right of its centre.
// Its tap zone starts just under the phone's round HUD buttons (stage y 129) and never grows up.
const holdSpot = lx => ({ x: lx(880) + 42, y: 175 });

/* ---- holding shelf ---- */
// Only dishes that are ready to hand over can wait on the shelf.
function canHold(p) {
  if (!p || p.arriving || p.k === 'batter' || p.k === 'dough') return false;
  const it = trayItem(p);
  return it.t !== 'raw' && !(it.t === 'cup' && !(it.tiers >= 3));
}
const copyDish = p => { const q = { ...p }; if (p.tops) q.tops = p.tops.slice(); if (p.tf) q.tf = p.tf.slice(); delete q.icingStart; delete q.hotAt; return q; };
function overHold(s) {
  if (!holdOn() || P.hold) return false;
  const L = CL();
  return inBox(s, L.hold.x, L.hold.y, HOLD_W * L.KX * 1.3, HOLD_H * 1.5);
}
function holdFromTray(i, from = null) {
  const p = P.trays[i], L = CL();
  if (P.hold || !canHold(p)) { wiggle('hold'); return false; }
  const q = { ...copyDish(p), arriving: true }, pl = L.trays[i], k0 = from ? 0.78 : plateScale(L);
  P.trays[i] = null; if (P.sel === i) P.sel = -1; P.hold = q;
  P.flyers.push({ kind: 'item', x0: from ? from.x : pl.x, y0: from ? from.y + 34 : pl.y + TRAY_BASE, x1: L.hold.x, y1: HOLD_BASE - 18, t: 0, dur: 0.34,
    draw: (x, y, e) => drawTrayFood(q, x, y, lerp(k0, HOLD_K, e)),
    done: () => { if (P.hold !== q) return; q.arriving = false; stS('hold').kick(4); sfx.plop(); } });
  sfx.whoosh(); stS('tray' + i).kick(3);
  return true;
}
function tapHold() {
  const L = CL();
  if (P.hold) {
    if (P.hold.arriving) return;
    const it = trayItem(P.hold), r = findCustomer(it);
    if (r) { const dr = trayDraw(P.hold); P.hold = null; stS('hold').kick(3); serveTo(r, L.hold.x, HOLD_BASE - 40, dr, it); return; }
    // Nobody wants it yet: back onto a free plate (the picked one first) to keep working on it.
    const i = freeTray();
    if (i < 0) { wiggle('hold'); P.trays.forEach((_, j) => stS('tray' + j).kick(-3)); return; }
    const q = { ...P.hold, arriving: true }, pl = L.trays[i];
    P.hold = null; P.trays[i] = q; P.sel = i;
    P.flyers.push({ kind: 'item', x0: L.hold.x, y0: HOLD_BASE - 18, x1: pl.x, y1: pl.y + TRAY_BASE, t: 0, dur: 0.34,
      draw: (x, y, e) => drawTrayFood(q, x, y, lerp(HOLD_K, plateScale(L), e)),
      done: () => { if (P.trays[i] !== q) return; q.arriving = false; stS('tray' + i).kick(4); sfx.plop(); } });
    sfx.whoosh(); stS('hold').kick(-3);
    return;
  }
  // Park a finished dish: the picked plate first, then one nobody is waiting for, then any.
  let i = canHold(P.trays[P.sel]) ? P.sel : -1;
  if (i < 0) i = P.trays.findIndex(p => canHold(p) && !findCustomer(trayItem(p)));
  if (i < 0) i = P.trays.findIndex(canHold);
  if (i < 0) { wiggle('hold'); return; }
  holdFromTray(i);
}
function binHold() {
  const L = CL(), q = P.hold; P.hold = null;
  P.flyers.push({ kind: 'item', draw: (x, y) => drawTrayFood(q, x, y, HOLD_K), x0: L.hold.x, y0: HOLD_BASE - 18, x1: L.trash.x, y1: L.trash.y - 20, t: 0, dur: 0.35, done: () => { stS('trash').kick(4); sfx.trash(); } });
}
// Hints: hand over the waiting dish first; with every plate busy, park a dish nobody wants yet.
function holdSuggest() {
  if (!holdOn()) return null;
  const L = CL(), ring = { x: L.hold.x, y: L.hold.y, r: 44 };
  if (P.hold) return !P.hold.arriving && findCustomer(trayItem(P.hold)) ? ring : null;
  if (P.trays.every(Boolean) && P.trays.some(p => canHold(p) && !findCustomer(trayItem(p)))) return ring;
  return null;
}
// a little warming stand: a steel plate on two feet, glowing orange underneath
function holdStand(sel) {
  ell(0, -9, 34, 6, 'rgba(255,160,60,.35)', 0);
  for (const dx of [-24, 18]) { rr(dx, -9, 7, 9, 3); fs('#8f9fae', 2, INK); }
  rr(-36, -16, 72, 9, 4.5); fs(vgrad(-16, -7, '#f4f8fb', '#b4c3cf'), 2.5, INK);
  line(-30, -14, 26, -14, 1.5, 'rgba(255,255,255,.8)');
  circ(30, -11.5, 2.6, '#ff8a3a', 1.5, INK);
  blit(trayGlowSprite(sel), 0, -21, 140, 70, HOLD_PLATE);
}
function drawHold(L) {
  if (!holdOn()) return;
  const x = L.hold.x, k = stS('hold').v, p = P.hold, drag = P.drag;
  ctx.save(); ctx.translate(x, HOLD_BASE); ctx.scale(k, k); holdStand(!!p && !p.arriving); ctx.restore();
  if (p && !p.arriving && !(drag && drag.src === 'hold')) {
    drawTrayFood(p, x, HOLD_BASE - 18, HOLD_K * Math.min(1.04, k));
    // soft warm wisps say "kept warm" (cold kitchens twinkle instead, like their plates)
    if (!S().reduceMotion) {
      const cold = P.g?.cold || (P.g?.district && [0, 1, 3].includes(P.g.index));
      ctx.save(); ctx.lineCap = 'round';
      for (let j = -1; j <= 1; j += 2) {
        const f = (T * 0.6 + (j + 1) / 4) % 1, wx = x + 22 * j, wy = HOLD_BASE - 40 - 22 * f;
        ctx.globalAlpha = 0.7 * Math.sin(f * Math.PI);
        if (cold) { starPath(wx, wy, 4 + 2 * Math.sin(f * Math.PI), 4, 0.32); fs('#ffffff', 1.5, '#8fd3ff'); }
        else { ctx.beginPath(); ctx.moveTo(wx, wy); ctx.bezierCurveTo(wx - 6, wy - 6, wx + 6, wy - 11, wx, wy - 17); ctx.lineWidth = 3; ctx.strokeStyle = '#fff8dc'; ctx.stroke(); }
      }
      ctx.restore();
    }
  }
  // dragging a finished dish: the empty stand lights up as a place to put it
  if (drag && drag.src === 'tray' && !p && canHold(P.trays[drag.i])) {
    const over = overHold(drag), pul = S().reduceMotion ? 0 : Math.sin(T * 8) * 3;
    ctx.save(); ctx.setLineDash([12, 9]); ctx.lineDashOffset = -T * 40; ctx.lineWidth = 6;
    ctx.strokeStyle = over ? '#4fcf7a' : 'rgba(79,207,122,.7)';
    rr(x - 48 - pul, HOLD_BASE - 62 - pul, 96 + 2 * pul, 70 + 2 * pul, 22); ctx.stroke(); ctx.restore();
  }
}

/* ---- ticket rail ---- */
function tapPin(c) {
  if (!playUp('ticketRail') || relaxed() || c.state !== 'wait') return false;
  if (P.pin === c) { P.pin = null; c.sq.kick(-2); sfx.tap(); return true; }
  P.pin = c; c.hop = 0; c.sq.kick(3); sfx.pop(1.3); buzz(10);
  popup(c.x, c.y - 150, 'Pinned!', '#ff8a3a', 28);
  return true;
}
function updatePin() {
  if (P.pin && (P.pin.state !== 'wait' || !P.slots.includes(P.pin))) P.pin = null;
  // a short tip the first few shifts after buying it, so the rail is found
  if (P.railTip || P.free || relaxed() || !playUp('ticketRail') || !waiting().length) return;
  P.railTip = true; const st = save.stats;
  if ((st.railTip || 0) < 3) { st.railTip = (st.railTip || 0) + 1; // wait for other popups (like "Pip is back!") to clear first, so the two never sit on each other
    const tip = (n = 0) => { if (screenName !== 'play') return; if (popups.length && n < 12) return later(0.4, () => tip(n + 1)); popup(500, 300, 'Tap a guest to pin their order', '#ffffff', 26); };
    later(1.2, tip); }
}
// the pinned order: a red pushpin and a paper ticket edge on the bubble's top-left corner
function drawPin(c) {
  const b = bubbleLayout(c), x = b.bx - b.w / 2 + 6, y = b.top + 2, wob = S().reduceMotion ? 0 : Math.sin(T * 3) * 0.06;
  ctx.save(); rr(b.bx - b.w / 2 - 3, b.top - 3, b.w + 6, b.h + 6, 29); ctx.setLineDash([10, 7]); ctx.lineWidth = 3.5; ctx.strokeStyle = '#ff8a3a'; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35 + wob);
  line(0, 0, 0, 16, 3, '#8a8f96');
  circ(0, -4, 10, glow(-3, -7, 10, '#ff6a5a'), 2.5, INK); gloss(-3, -8, 3, 2, 0.8);
  ctx.restore();
}

/* ---- shop icons: each one shows what the upgrade does ---- */
function playUpIcon(id, shop) {
  const still = S().reduceMotion;
  if (id === 'prepTray') {
    // the plate sheet with one more plate sliding on, and a green +1
    rr(-46, 6, 92, 26, 12); fs(vgrad(6, 32, '#eef5fb', '#c8d6e2'), 3, INK);
    for (const px of [-30, -10, 10]) { ell(px, 18, 9, 5, '#ffffff', 2, '#9aa8b4'); }
    const s = still ? 1 : 0.9 + 0.1 * Math.sin(T * 4);
    ctx.save(); ctx.translate(30, 18); ctx.scale(s, s); ell(0, 0, 10, 5.5, '#eafff1', 2.5, '#2f9a5a'); ctx.restore();
    circ(26, -16, 14, '#4fcf7a', 3, '#1f7a3e'); txt('+1', 26, -16, 15, '#ffffff', 'center', 700);
    return;
  }
  if (id === 'holdShelf') {
    // a dish kept warm on its stand on the wall shelf
    rr(-44, 18, 88, 9, 4.5); fs(vgrad(18, 27, '#ffda99', '#bb7445'), 2.5, '#87553d');
    ctx.save(); ctx.translate(0, 18); ctx.scale(1.05, 1.05); holdStand(true); ctx.restore();
    const g = shop && SHOPS[shop];
    if (g) g.draw({ k: 'g', cooked: true, choice: g.choices[0].id, tops: g.tops.slice(0, 2).map(t => t.id) }, 0, -2, 0.36);
    else drawCupcake({ state: 'baked', frost: 'straw', tiers: 3, cherry: true }, 0, -22, 0.34);
    if (!still) for (const j of [-1, 1]) { const f = (T * 0.6 + (j + 1) / 4) % 1, wx = 22 * j, wy = -28 - 16 * f; ctx.globalAlpha = 0.8 * Math.sin(f * Math.PI); ctx.beginPath(); ctx.moveTo(wx, wy); ctx.bezierCurveTo(wx - 5, wy - 5, wx + 5, wy - 9, wx, wy - 14); ctx.lineWidth = 3; ctx.strokeStyle = '#ff9a3a'; ctx.stroke(); ctx.globalAlpha = 1; }
    return;
  }
  if (id === 'ticketRail') {
    // a pinned ticket on a brass rail; its wait ring empties at half the speed of the plain one
    rr(-46, -40, 92, 8, 4); fs(vgrad(-40, -32, '#ffe58a', '#d9a02a'), 2.5, INK);
    ctx.save(); ctx.translate(-14, -32); ctx.rotate(-0.06);
    rr(-18, 0, 36, 44, 5); fs('#fffdf6', 2.5, INK);
    for (const y of [12, 20, 28]) line(-11, y, 11, y, 2, '#d8c8bc');
    ctx.restore();
    circ(-14, -36, 7, glow(-16, -38, 7, '#ff6a5a'), 2.5, INK);
    const f = still ? 0.3 : (T / 6) % 1, ring = (x, y, used, pin) => {
      circ(x, y, 12, '#ffffff', 2.5, INK);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 9, -Math.PI / 2 + TAU * used, -Math.PI / 2 + TAU); ctx.closePath(); fs(pin ? '#ff8a3a' : '#9ad3a8', 0);
    };
    ring(26, -14, f, false); ring(26, 20, f / 2, true);
    txt('×2', 28, 42, TY.min, INK, 'center', 700, true, '#ffffff'); // TY.min: it reads on a small phone
  }
}
