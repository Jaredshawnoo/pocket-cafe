/* =====================================================================
   SNACK TIME (v0.26): a game for the littlest chefs (ages 1-3)
   A hungry critter sits at the table. Tap a snack (or drag it) and it flies
   into their mouth. Nothing can go wrong: every snack is a happy one.
   After 6 snacks the critter is full, dances, waves bye, and a new friend comes.
   It's the first big button on a Kids mode chef's title screen.
   ===================================================================== */
const SNACKS = {
  cupcake: { name: 'cupcake', draw: (x, y, s) => drawCupcake({ frost: 'straw', tf: ['straw', 'vanilla', 'straw'], spr: true, cherry: true, state: 'baked' }, x, y + 12 * s, 0.62 * s) },
  cookie:  { name: 'cookie', draw: (x, y, s) => drawCookie(x, y, 1.05 * s) },
  donut:   { name: 'donut', draw: (x, y, s) => drawSide('donut', x, y, 1.42 * s) },
  pizza:   { name: 'pizza', draw: (x, y, s) => snackDish('pizza', { choice: 'tomato', tops: ['cheese', 'pepperoni'] }, x, y, s) },
  taco:    { name: 'taco', draw: (x, y, s) => snackDish('taco', { choice: 'beef', tops: ['lettuce', 'tcheese'] }, x, y, s) },
  burger:  { name: 'burger', draw: (x, y, s) => snackDish('burger', { choice: 'patty', tops: ['bcheese', 'lettuce'] }, x, y, s) },
  juice:   { name: 'juice', draw: (x, y, s) => drawJuiceIcon(x, y, 1.1 * s) },
  cone:    { name: 'ice cream', draw: (x, y, s) => drawSide('cone', x, y, 1.42 * s) },
  fries:   { name: 'fries', draw: (x, y, s) => drawSide('fries', x, y, 1.42 * s) },
  pasta:   { name: 'spaghetti', draw: (x, y, s) => snackDish('pasta', { choice: 'tomato', tops: ['meatball'] }, x, y, s) }
};
const SNACK_IDS = Object.keys(SNACKS);
function snackDish(shop, o, x, y, s) { const sv = P; P = { g: SHOPS[shop] }; SHOPS[shop].draw({ k: 'g', cooked: true, ...o }, x, y + ({ burger: 45, taco: 31, pasta: 24, pizza: 12 }[shop]) * s, 1.05 * s); P = sv; }

// Distance from the icon centre to its point of contact with the plate.
const SNACK_FOOT = { cupcake: 39, cookie: 34, donut: 40, pizza: 30, taco: 39,
  burger: 45, juice: 37, cone: 40, fries: 40, pasta: 35 };
const SNACK_FULL = 6, SNACK_K = 1.18;
const SN = { buddy: null, x: 500, slots: [], fly: [], drag: null, eaten: 0, phase: 'in', pt: 0, chew: 0, want: null, hop: 0, sq: new Spring(1), idleT: 0, said: 0 };
const snackSlotX = i => 500 + (i - 1.5) * 200, SNACK_Y = 520, BUDDY_Y = 262, BUDDY_R = 104;
const snackMouth = () => ({ x: SN.x, y: BUDDY_Y + BUDDY_R * 0.32 });

function newBuddy() {
  const kd = pick(KINDS), prev = SN.buddy && SN.buddy.kind;
  const k = kd.kind === prev ? KINDS[(KINDS.indexOf(kd) + 1) % KINDS.length] : kd;
  SN.buddy = { kind: k.kind, col: pick(k.cols), acc: pick(['bow', 'none', 'flower', 'beanie', 'chefhat']), mood: 'happy', blink: 0, arr: (Math.random() * 99) | 0 };
  SN.eaten = 0; SN.phase = 'in'; SN.pt = 0; SN.x = VX0 - 140; SN.want = null;
}
function newSlot(i, avoid) {
  const used = SN.slots.filter((s, j) => s && j !== i).map(s => s.id);
  const ids = SNACK_IDS.filter(id => !used.includes(id) && id !== avoid);
  SN.slots[i] = { id: pick(ids), sp: new Spring(0.2), out: false }; SN.slots[i].sp.t = 1;
}
function pickWant() { SN.want = Math.random() < 0.65 ? pick(SN.slots.filter(s => s && !s.out)).id : null; }
const critterName = k => ({ cloud: 'Cloudy', hedgehog: 'Hedgehog' }[k] || k[0].toUpperCase() + k.slice(1));

function feedSnack(i, from) {
  const sl = SN.slots[i]; if (!sl || sl.out || SN.phase !== 'eat') return;
  sl.out = true; const m = snackMouth();
  SN.fly.push({ id: sl.id, i, x0: from.x, y0: from.y, x1: m.x, y1: m.y, t: 0, dur: Math.max(0.28, Math.min(0.6, dist(from.x, from.y, m.x, m.y) / 700)) });
  SN.buddy.mood = 'wow'; sfx.whoosh(); buzz();
}
function snackArrive(f) {
  const m = snackMouth(), wanted = f.id === SN.want;
  SN.chew = 0.9; SN.sq.kick(wanted ? 6 : 4); SN.eaten++; SN.idleT = 0;
  [0, 0.16, 0.32].forEach((d, j) => later(d, () => sfx.munch(j)));
  burst(m.x, m.y + 10, 10, { shape: 'dot', colors: ['#e1a45e', '#ffd56b', '#ff9fc0', '#ffffff'], speed: 220, g: 600, size: 8, life: 0.6 });
  burst(m.x, BUDDY_Y - 40, wanted ? 14 : 6, { shape: wanted ? 'star' : 'heart', colors: ['#ff7aa0', '#ffd23d', '#ff9ab5'], speed: 200, g: -80, size: 13, life: 0.9 });
  const nm = SNACKS[f.id].name;
  later(0.5, () => Voice.say(wanted ? `Yes! The ${nm}! Thank you!` : pick([`Yummy ${nm}!`, `Mmm, ${nm}!`, `Yum yum!`, `Num num num!`])));
  if (wanted) { sfx.star(); SN.want = null; }
  const st = save.stats; st.snacks = (st.snacks || 0) + 1; if (st.snacks >= 1) award('snack_first');
  later(0.55, () => { newSlot(f.i, f.id); if (SN.phase === 'eat' && SN.eaten < SNACK_FULL && !SN.want && Math.random() < 0.6) pickWant(); });
  if (SN.eaten >= SNACK_FULL) later(0.9, snackFull);
}
function snackFull() {
  if (SN.phase !== 'eat') return; SN.phase = 'full'; SN.pt = 0; SN.want = null; SN.buddy.mood = 'giggle';
  sfx.fanfare(); Voice.say(pick(["I'm full! Thank you!", 'So yummy! Thank you!', 'My tummy is happy!']));
  [0, 0.3, 0.6].forEach((t, j) => later(t, () => burst([360, 640, 500][j], 160, 22, { shape: j % 2 ? 'star' : 'heart', colors: CONFETTI, speed: 340, g: 260, size: 13, life: 1.1 })));
  const st = save.stats; st.snackFriends = (st.snackFriends || 0) + 1; if (st.snackFriends >= 10) award('snack_buddy'); persist();
}

screens.snack = {
  enter() { Snd.setMood('calm'); SN.fly = []; SN.drag = null; SN.slots = []; for (let i = 0; i < 4; i++) newSlot(i); newBuddy(); SN.idleT = 0; },
  update(dt) {
    SN.pt += dt; SN.sq.update(dt, 300, 10); SN.slots.forEach(s => s && s.sp.update(dt)); if (SN.hop > 0) SN.hop = Math.max(0, SN.hop - dt);
    const b = SN.buddy, mo = S().reduceMotion;
    b.blink = Math.sin(T * 0.9 + 1) > 0.97 ? 1 : 0;
    if (SN.phase === 'in') { SN.x = lerp(VX0 - 140, 500, easeOutBack(Math.min(1, SN.pt / 1.1))); if (SN.pt >= 1.1) { SN.x = 500; SN.phase = 'eat'; SN.pt = 0; pickWant(); Voice.say(SN.want ? `${critterName(b.kind)} wants the ${SNACKS[SN.want].name}!` : `${critterName(b.kind)} is hungry!`); } }
    else if (SN.phase === 'full' && SN.pt > 2.4) { SN.phase = 'out'; SN.pt = 0; sfx.whoosh(); }
    else if (SN.phase === 'out') { SN.x = 500 + Math.pow(SN.pt / 0.9, 2) * (VX1 + 160 - 500); if (SN.pt >= 0.9) newBuddy(); }
    for (const f of SN.fly) { f.t += dt / f.dur; if (f.t >= 1 && !f.done) { f.done = true; snackArrive(f); } }
    SN.fly = SN.fly.filter(f => !f.done);
    if (SN.chew > 0) { SN.chew -= dt; b.mood = SN.chew > 0 ? (((SN.chew * 8) | 0) % 2 ? 'happy' : 'idle') : 'happy'; }
    else if (SN.phase === 'eat' && !SN.fly.length) b.mood = SN.drag ? 'wow' : 'happy';
    if (SN.phase === 'full') b.mood = 'giggle';
    // little ones get shown what to do after a quiet moment
    SN.idleT += dt;
    if (SN.phase === 'eat' && !SN.fly.length && !SN.drag && T - lastInteract > 5 && SN.idleT > 7) { SN.idleT = 0; this.hint(); }
    if (!mo && Math.random() < dt * 0.6) burst(rnd(VX0, VX1), VY0 - 10, 1, { shape: 'confetti', colors: CONFETTI, speed: 30, g: 40, size: 9, life: 5, drag: 0.99 });
  },
  draw() {
    bgLayer('snack' + (season() || ''), drawSnackRoom);
    const b = SN.buddy, mo = S().reduceMotion, sq = SN.sq.v;
    // the friend sits behind the table
    const walking = SN.phase === 'in' || SN.phase === 'out', bob = mo ? 0 : walking ? Math.abs(Math.sin(T * 12)) * -14 : SN.phase === 'full' ? Math.abs(Math.sin(T * 7)) * -26 : 0;
    const hop = SN.hop > 0 ? Math.sin(SN.hop / 0.45 * Math.PI) * -40 : 0;
    ctx.save(); ctx.translate(SN.x, BUDDY_Y + bob + hop); if (SN.phase === 'full' && !mo) ctx.rotate(Math.sin(T * 7) * 0.12);
    drawCritter(b, 0, 0, BUDDY_R, sq);
    ctx.restore();
    // a bib, so it looks like snack time
    if (!walking) { ctx.save(); ctx.translate(SN.x, BUDDY_Y + BUDDY_R * 0.82 + bob + hop); ctx.beginPath(); ctx.moveTo(-50, -14); ctx.quadraticCurveTo(0, 8, 50, -14); ctx.lineTo(40, 30); ctx.quadraticCurveTo(0, 50, -40, 30); ctx.closePath(); fs('#ffffff', 3.5, '#c9a896'); for (let i = -1; i <= 1; i++) circ(i * 22, 18 - Math.abs(i) * 4, 6, '#ff9ab5', 0); ctx.restore(); }
    drawSnackTable();
    // tummy hearts: how full the friend is
    for (let i = 0; i < SNACK_FULL; i++) heartIcon(500 + (i - (SNACK_FULL - 1) / 2) * 40, 418, 15, i < SN.eaten);
    // the thought bubble shows the snack they'd love most
    if (SN.want && SN.phase === 'eat') { const wob = mo ? 0 : Math.sin(T * 2.4) * 4, bx = SN.x + 190, by = 128 + wob;
      circ(SN.x + 104, 196, 9, '#ffffff', 3, '#c9a896'); circ(SN.x + 128, 170, 14, '#ffffff', 3, '#c9a896');
      ctx.save(); shadowOn(10, 4, 0.2); circ(bx, by, 66, '#ffffff', 4, '#c9a896'); shadowOff(); ctx.restore();
      SNACKS[SN.want].draw(bx, by, 0.72); }
    // snacks on their plates
    SN.slots.forEach((s, i) => {
      if (!s) return; const x = snackSlotX(i); ell(x, SNACK_Y + 46, 88, 22, '#ffffff', 3.5, '#c9a896'); ell(x, SNACK_Y + 44, 62, 14, null, 2, 'rgba(201,168,150,.5)');
      if (s.out || (SN.drag && SN.drag.i === i)) return;
      const k = s.sp.v * (s.id === SN.want && !mo ? 1 + Math.sin(T * 5) * 0.05 : 1);
      ctx.save(); ctx.translate(x, SNACK_Y + 46); ctx.scale(k, k); SNACKS[s.id].draw(0, -SNACK_FOOT[s.id] * SNACK_K, SNACK_K); ctx.restore();
    });
    if (SN.drag) { const s = SN.slots[SN.drag.i]; if (s) { ctx.save(); ctx.translate(SN.drag.x, SN.drag.y); ctx.scale(1.12, 1.12); SNACKS[s.id].draw(0, 0, SNACK_K); ctx.restore(); } }
    for (const f of SN.fly) { const t = clamp(f.t, 0, 1), x = lerp(f.x0, f.x1, t), y = lerp(f.y0, f.y1, t) - Math.sin(t * Math.PI) * 120, k = 1 - t * 0.55;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5); ctx.scale(k, k); SNACKS[f.id].draw(0, 0, SNACK_K); ctx.restore(); }
    drawParts();
  },
  down(p) {
    const s = p.s;
    for (let i = 0; i < 4; i++) { const sl = SN.slots[i]; if (sl && !sl.out && SN.phase === 'eat' && dist(s.x, s.y, snackSlotX(i), SNACK_Y + 6) < 92) { SN.drag = { i, x: s.x, y: s.y, p: p.id }; sl.sp.kick(-3); sfx.pop(1.15); return true; } }
    if (dist(s.x, s.y, SN.x, BUDDY_Y) < BUDDY_R + 10) { SN.hop = 0.45; SN.sq.kick(4); sfx.giggle(1 + Math.random() * 0.3); SN.chew = 0; SN.buddy.mood = 'giggle'; later(0.5, () => { if (SN.buddy.mood === 'giggle' && SN.phase === 'eat') SN.buddy.mood = 'happy'; });
      burst(SN.x, BUDDY_Y - 30, 8, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5'], speed: 200, g: -60, size: 12, life: 0.8 }); return true; }
    burst(s.x, s.y, 10, { shape: pick(['star', 'heart']), colors: CONFETTI, speed: 260, g: 260, size: 13, life: 0.7 }); sfx.tap(rippleN++); return true;
  },
  move(p) { if (SN.drag && SN.drag.p === p.id) { SN.drag.x = p.s.x; SN.drag.y = p.s.y; } },
  up(p) {
    const d = SN.drag; if (!d || d.p !== p.id) return; SN.drag = null;
    const m = snackMouth();
    // a tap, a fling towards the friend, or a drop near the mouth all feed them
    if (p.moved < 24 || dist(d.x, d.y, m.x, m.y) < 170 || d.y < SNACK_Y - 120) feedSnack(d.i, { x: d.x, y: d.y });
    else { const sl = SN.slots[d.i]; if (sl) sl.sp.kick(4); sfx.boing(1.3); }
  },
  hint() {
    if (SN.phase !== 'eat') return; let i = SN.slots.findIndex(s => s && !s.out && s.id === SN.want); if (i < 0) i = SN.slots.findIndex(s => s && !s.out); if (i < 0) return;
    showHint({ type: 'tap', x: snackSlotX(i), y: SNACK_Y });
    Voice.say(SN.want ? `Tap the ${SNACKS[SN.want].name}!` : 'Tap a snack!');
  }
};

function drawSnackRoom() {
  ctx.fillStyle = vgrad(VY0, 440, '#fff1e0', '#ffe0c8'); ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 450 - VY0);
  // polka dots on the wall
  ctx.save(); ctx.globalAlpha = 0.35; for (let y = Math.floor(VY0 / 70) * 70; y < 440; y += 70) for (let x = Math.floor(VX0 / 70) * 70; x < VX1 + 70; x += 70) circ(x + ((y / 70) % 2 ? 35 : 0), y, 7, '#ffc0a8', 0); ctx.restore();
  // a round window with a sunny sky on each side
  for (const wx of [150, 850]) { ctx.save(); circ(wx, 150, 74, vgrad(76, 224, '#8fd6ff', '#e8f8ff'), 7, '#c98b6a'); ctx.clip(); [[-30, -10, 22], [0, -18, 26], [28, -8, 20]].forEach(c => circ(wx + c[0], 150 + c[1] + 30, c[2], '#ffffff', 0)); ctx.restore(); line(wx - 74, 150, wx + 74, 150, 5, '#c98b6a'); line(wx, 76, wx, 224, 5, '#c98b6a'); }
  // the floor
  ctx.fillStyle = vgrad(440, VY1, '#e8b88a', '#d49a6a'); ctx.fillRect(VX0 - 2, 440, VX1 - VX0 + 4, VY1 - 440 + 2);
}
function drawSnackTable() {
  // a long table with a gingham cloth
  ctx.save(); shadowOn(14, 6, 0.22); rr(VX0 - 20, 386, VX1 - VX0 + 40, 70, 0); fs('#ffffff', 0); shadowOff(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(VX0 - 20, 386, VX1 - VX0 + 40, 70); ctx.clip(); ctx.globalAlpha = 0.5;
  for (let x = Math.floor(VX0 / 40) * 40; x < VX1 + 40; x += 40) { ctx.fillStyle = '#ff9ab5'; ctx.fillRect(x, 386, 20, 70); } for (let y = 386; y < 456; y += 40) { ctx.fillStyle = 'rgba(255,154,181,.7)'; ctx.fillRect(VX0 - 20, y, VX1 - VX0 + 40, 20); }
  ctx.restore(); line(VX0 - 20, 386, VX1 + 20, 386, 4, '#c98b6a');
  ctx.fillStyle = vgrad(456, VY1, '#f6d2a8', '#e2b07e'); ctx.fillRect(VX0 - 20, 456, VX1 - VX0 + 40, VY1 - 456 + 4); line(VX0 - 20, 456, VX1 + 20, 456, 4, '#b8805a');
}

/* ---------- getting there ---------- */
// Kids mode title: Snack Time is the first of three giant buttons (see titleButtons in k_kids.js)
function drawSnackButton(b) {
  button(0, 0, b.w, b.h, '#c3a2f2');
  drawCritter({ kind: 'bear', col: '#c98a5a', acc: 'none', mood: 'wow', blink: 0, arr: 3 }, -b.w / 2 + 52, 6, 30); drawCookie(-b.w / 2 + 84, 26, 0.42);
  txt('Snack', 36, -20, 32, '#ffffff', 'center', 700, true, '#6a4aa8'); txt('Time', 36, 16, 32, '#ffffff', 'center', 700, true, '#6a4aa8');
}
{ const tUpd = screens.title.update; screens.title.update = function (dt) { tUpd.call(this, dt); bS('snack').update(dt); }; }
{ const pHud = hudButtons; hudButtons = function () {
    if (screenName === 'snack') { const B = hudB(), m = 14, Lx = safe.l + m, Rx = W - safe.r - m - B, Ty = safe.t + 10;
      return [{ id: 'home', x: Lx, y: Ty, w: B, h: B, tap: () => go('title') }, { id: 'help', x: Rx, y: Ty, w: B, h: B, tap: () => screen().hint() }]; }
    return pHud(); }; }

STICKERS.push(
  { id: 'snack_first', name: 'Snack time', how: 'Feed a friend in Snack Time', bg: '#efe4ff', draw: r => { drawCritter({ kind: 'bear', col: '#c98a5a', acc: 'none', mood: 'wow', blink: 0, arr: 3 }, 0, -r * 0.08, r * 0.5); drawCookie(r * 0.32, r * 0.42, r / 90); } },
  { id: 'snack_buddy', name: 'Snack buddy', how: 'Fill up 10 hungry friends in Snack Time', bg: '#ffe4ef', draw: r => { drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'bow', mood: 'giggle', blink: 0, arr: 5 }, 0, -r * 0.05, r * 0.5); for (let i = 0; i < 3; i++) heartIcon(-r * 0.4 + i * r * 0.4, r * 0.62, r * 0.13, true); } }
);

/* =====================================================================
   BISCUIT THE CAFÉ PUPPY (v0.26)
   Lives on the sidewalk in front of the café. Tap Biscuit for a trick:
   a waggy tail, a spin, a jump, a roll-over or a sit-up-and-beg.
   Biscuit wears the season's hat too.
   ===================================================================== */
const PUP = { x: 100, y: 446, trick: null, t: 0, n: 0, sq: new Spring(1), look: 1 };
const PUP_TRICKS = ['wag', 'spin', 'jump', 'roll', 'beg'];
function pupBark() { tone(520, 0.08, { type: 'square', lp: 1400, slide: -180, vol: 0.12 }); tone(600, 0.1, { type: 'square', lp: 1400, slide: -220, vol: 0.12, delay: 0.14 }); }
function drawPuppy(x, y, r, o = {}) {
  const mo = S().reduceMotion, tr = o.trick, t = o.t || 0, col = '#f2c48a', dark = '#a8642a', oc = '#7a4a22';
  const wagA = mo ? 0.3 : Math.sin(T * (tr === 'wag' ? 26 : 7)) * (tr === 'wag' ? 0.7 : 0.35);
  ctx.save(); ctx.translate(x, y);
  ell(0, r * 0.95, r * 1.1, r * 0.2, 'rgba(0,0,0,.15)', 0);
  let jy = 0, rot = 0, beg = tr === 'beg' ? Math.sin(Math.min(1, t / 0.25) * Math.PI / 2) : 0;
  if (tr === 'jump') jy = -Math.sin(Math.min(1, t / 0.7) * Math.PI) * r * 1.6;
  if (tr === 'spin') rot = Math.min(1, t / 0.7) * TAU;
  if (tr === 'roll') rot = Math.min(1, t / 0.8) * TAU;
  ctx.translate(0, jy);
  if (tr === 'spin') ctx.scale(Math.cos(rot) * (o.look || 1), 1); else { ctx.scale(o.look || 1, 1); if (rot) { ctx.translate(0, r * 0.3); ctx.rotate(rot); ctx.translate(0, -r * 0.3); } }
  if (beg) { ctx.translate(0, r * 0.7); ctx.rotate(-beg * 0.5); ctx.translate(0, -r * 0.7); }
  // tail
  ctx.save(); ctx.translate(-r * 0.95, r * 0.3); ctx.rotate(-0.9 + wagA); rr(-r * 0.12, -r * 0.7, r * 0.24, r * 0.72, r * 0.12); fs(glow(0, -r * 0.4, r * 0.4, col), 3, oc); ctx.restore();
  // back legs, body, front legs
  ell(-r * 0.6, r * 0.75, r * 0.26, r * 0.2, col, 3, oc);
  ell(-r * 0.2, r * 0.38, r * 0.95, r * 0.55, glow(-r * 0.3, r * 0.2, r, col), 3.5, oc);
  ell(-r * 0.35, r * 0.25, r * 0.32, r * 0.24, '#fff2dc', 0);
  if (!beg) { rr(r * 0.12, r * 0.55, r * 0.24, r * 0.42, r * 0.12); fs(col, 3, oc); rr(r * 0.42, r * 0.55, r * 0.24, r * 0.42, r * 0.12); fs(col, 3, oc); }
  else { ell(r * 0.5, r * 0.1, r * 0.16, r * 0.24, col, 3, oc); ell(r * 0.78, r * 0.05, r * 0.16, r * 0.24, col, 3, oc); }
  // collar with a little bone tag
  ctx.save(); ctx.translate(r * 0.42, -r * 0.18); rr(-r * 0.42, -r * 0.08, r * 0.84, r * 0.18, r * 0.08); fs('#ff5a7a', 2.5, '#9a1a3a'); circ(0, r * 0.18, r * 0.12, '#ffd23d', 2, '#9a6a0a'); ctx.restore();
  // head
  ctx.save(); ctx.translate(r * 0.45, -r * 0.62);
  const flop = mo ? 0 : Math.sin(T * 3) * 0.08 + (tr === 'jump' ? -0.4 : 0);
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * r * 0.55, -r * 0.3); ctx.rotate(sg * (0.25 + flop)); ell(0, r * 0.32, r * 0.24, r * 0.46, glow(0, r * 0.2, r * 0.4, dark), 3, oc); ctx.restore(); }
  circ(0, 0, r * 0.72, glow(-r * 0.2, -r * 0.25, r * 0.72, col), 3.5, oc);
  ell(r * 0.28, -r * 0.26, r * 0.2, r * 0.16, '#fff2dc', 0); // a light patch over one eye
  ell(0, r * 0.3, r * 0.36, r * 0.26, '#fff2dc', 0);
  drawFace(0, r * 0.02, r * 1.25, tr ? 'giggle' : o.mood || 'happy', o.blink || 0);
  ell(0, r * 0.12, r * 0.12, r * 0.08, '#4a2a22', 0); gloss(-r * 0.03, r * 0.09, r * 0.04, r * 0.02, 0.8);
  if (tr === 'wag' || tr === 'beg') { ctx.beginPath(); ctx.ellipse(r * 0.02, r * 0.44, r * 0.09, r * 0.13, 0, 0, Math.PI); fs('#ff7a90', 2, '#c8364f'); }
  const acc = seasonAccOf(), hr = r * 0.7;
  if (acc === 'santa') { ctx.save(); ctx.translate(0, -hr * 0.62); ctx.beginPath(); ctx.moveTo(-hr * 0.55, 0); ctx.quadraticCurveTo(-hr * 0.1, -hr * 0.75, hr * 0.45, -hr * 0.62); ctx.quadraticCurveTo(hr * 0.35, -hr * 0.3, hr * 0.55, 0); ctx.closePath(); fs(glow(0, -hr * 0.3, hr * 0.6, '#ff3a4a'), 3, '#8a1428'); rr(-hr * 0.62, -hr * 0.08, hr * 1.24, hr * 0.22, hr * 0.11); fs('#ffffff', 2.5, '#b8c4d0'); circ(hr * 0.5, -hr * 0.62, hr * 0.13, '#ffffff', 2.5, '#b8c4d0'); ctx.restore(); }
  else if (acc) { ctx.save(); ctx.translate(0, r * 0.05); seasonAcc(acc, hr); ctx.restore(); }
  gloss(-r * 0.32, -r * 0.42, r * 0.16, r * 0.08, 0.5);
  ctx.restore();
  ctx.restore();
}
{ const tUpd = screens.title.update, tDraw = screens.title.draw, tDown = screens.title.down;
  screens.title.update = function (dt) {
    tUpd.call(this, dt); PUP.sq.update(dt); PUP.x = isKids() ? Math.min(100, VX0 + 130) : homeEdgeL();
    if (PUP.trick) { PUP.t += dt; if (PUP.t > (PUP.trick === 'beg' || PUP.trick === 'wag' ? 1.2 : 0.95)) PUP.trick = null; }
    // Biscuit turns to look at whoever walks by
    const w = this.walkers[0]; PUP.look = w ? (w.x < PUP.x ? -1 : 1) : 1;
  };
  screens.title.draw = function () {
    tDraw.call(this);
    const sq = PUP.sq.v; ctx.save(); ctx.translate(PUP.x, PUP.y); ctx.scale(1 / sq, sq); drawPuppy(0, 0, 38, { trick: PUP.trick, t: PUP.t, look: PUP.look, blink: Math.sin(T * 0.8 + 2) > 0.97 ? 1 : 0 }); ctx.restore();
  };
  screens.title.down = function (p) {
    if (dist(p.s.x, p.s.y, PUP.x + 8, PUP.y - 6) < 60) {
      PUP.trick = PUP_TRICKS[PUP.n % PUP_TRICKS.length]; PUP.n++; PUP.t = 0; PUP.sq.kick(4); pupBark(); buzz();
      burst(PUP.x + 14, PUP.y - 40, 7, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5', '#ffd23d'], speed: 170, g: -60, size: 11, life: 0.8 });
      if (isKids()) Voice.say(pick(['Woof woof!', 'Good puppy!', 'Biscuit loves you!']));
      const st = save.stats; st.pets = (st.pets || 0) + 1; if (st.pets >= 10) award('pup_pal'); return true;
    }
    return tDown.call(this, p);
  };
}
STICKERS.push({ id: 'pup_pal', name: 'Puppy pal', how: 'Pet Biscuit the café puppy 10 times', bg: '#fff0d6', draw: r => drawPuppy(-r * 0.12, r * 0.02, r * 0.5, { trick: 'beg', t: 1 }) });
