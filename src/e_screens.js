/* =====================================================================
   7. SCREENS - title, level map, upgrade shop and the café itself
   ===================================================================== */
const screens = {};
let screenName = 'title', trans = null;
const screen = () => screens[screenName];
let backTo = 'map';
// townUps: the Food Street kitchen the upgrade screen is showing (null for the first five shops)
let townUps = null, townNext = null;
let shopPop = false; // the Shop opened My Café's Colours (its Colours button): coming back keeps the town kitchen
function go(name, cx, cy) {
  if ((name === 'book' || name === 'shop') && (screenName === 'town' || screenName === 'map')) backTo = screenName;
  const next = townNext; townNext = null;
  if (trans || name === screenName) return;
  // the upgrade screen keeps its town kitchen only while you pop into the studio or decor (or My Café's Colours, from its
  // Colours button: shopPop) and back
  const pop = shopPop && (name === 'mycafe' || screenName === 'mycafe'); if (name === 'shop' && screenName === 'mycafe') shopPop = false;
  if (name === 'shop' && screenName !== 'studio' && screenName !== 'boutique' && !pop) townUps = next;
  else if (screenName === 'shop' && name !== 'studio' && name !== 'boutique' && !pop) townUps = null;
  cancelGestures();
  trans = { t: 0, to: name, cx: cx != null ? cx : W / 2, cy: cy != null ? cy : H / 2, switched: false }; sfx.whoosh();
}
// The first frame of a new screen builds its cached drawings (backgrounds, previews: 30-100 ms on a phone). It's drawn at
// the wipe's middle, when the screen is fully covered and the cupcake stands still, and the wipe holds there until a frame
// builds nothing new (at most 8 frames), then opens from the start: the slow frames hide behind a still picture instead
// of making the wipe jump. Room previews (u_studio.js) are dropped here too, not when the wipe starts, so the old
// screen doesn't paint them again on its way out.
function updateTrans(dt) {
  if (!trans) return; const dur = S().reduceMotion ? 0.4 : 0.7;
  if (trans.hold) {
    if (CACHE_BUILDS !== trans.builds && trans.holdN < 8) { trans.builds = CACHE_BUILDS; trans.holdN++; return; }
    trans.hold = false; dt = Math.min(dt, 1 / 60);
  }
  trans.t += dt;
  if (!trans.switched && trans.t >= dur / 2) { trans.t = dur / 2; trans.hold = true; trans.holdN = 0;
    if (trans.to !== screenName) for (const k of [...spriteCache.keys()]) if (k.startsWith('once|rp|')) spriteCache.delete(k);
    trans.switched = true; screenName = trans.to; parts.length = 0; popups.length = 0; hint = null; lastInteract = T; if (screen().enter) screen().enter(); trans.cx = W / 2; trans.cy = H / 2; trans.builds = CACHE_BUILDS; }
  if (trans.t >= dur) trans = null;
}
function drawTrans() {
  if (!trans) return; const dur = S().reduceMotion ? 0.4 : 0.7, p = clamp(trans.t / dur, 0, 1);
  ctx.fillStyle = '#ffe3d3';
  if (S().reduceMotion) { ctx.globalAlpha = 1 - Math.abs(1 - p * 2); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; return; }
  const io = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; // ease in and out, so the wipe glides
  const maxR = Math.hypot(W, H), r = p < 0.5 ? maxR * (1 - io(p * 2)) : maxR * io((p - 0.5) * 2);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(trans.cx, trans.cy, Math.max(0, r), 0, TAU, true); ctx.fill('evenodd');
  // a little cupcake pops in the middle while the screen is covered
  const c = 1 - Math.abs(p - 0.5) * 5; if (c > 0) { ctx.save(); ctx.translate(W / 2, H / 2); const k = Math.min(W, H) / 625 * easeOutBack(Math.min(1, c * 1.4)); ctx.scale(k, k); drawCupcake({ frost: 'straw', spr: true, cherry: true, state: 'baked' }, 0, 40, 0.5); ctx.restore(); }
}
const btnS = {}; const bS = id => btnS[id] || (btnS[id] = new Spring(1));
function pressBtn(id) { bS(id).kick(-5); sfx.pop(1.1); buzz(); }
const inBox = (s, x, y, w, h) => Math.abs(s.x - x) < w / 2 && Math.abs(s.y - y) < h / 2;

/* ---------- title ---------- */
const TITLE_CHEF = { x: 682, feet: 492, r: 58, hopT: 0 }; // the player's chef, standing in front of the café door
const titleChefHop = () => TITLE_CHEF.hopT > 0 ? Math.sin(TITLE_CHEF.hopT / 0.5 * Math.PI) * 30 : 0; // a hop when tapped (k_kids.js titleTap; the rest of the café still opens its shop fronts)
const TITLE_WALK_Y = 495; // where the title's strolling critters stand: on the pavement, clear of the buttons (their tops at 500)
const TITLE_WALK_R = TITLE_CHEF.r; // and their size: the same as your chef by the door (Jared, Dec 19 2026)
const chef = { kind: 'bunny', col: '#fff3f6', acc: 'none', mood: 'happy', blink: 0 };
screens.title = {
  walkers: [],
  enter() { Snd.setMood('menu'); },
  update(dt) {
    // critters stroll along the sidewalk now and then
    if (!S().reduceMotion) { this.walkT = (this.walkT ?? 1.5) - dt; if (this.walkT <= 0 && this.walkers.length < 3) { const kd = pick(KINDS), d = Math.random() < 0.5 ? 1 : -1; this.walkers.push({ kind: kd.kind, col: pick(kd.cols), acc: pick(ACCS), mood: 'happy', blink: 0, arr: (Math.random() * 99) | 0, x: d > 0 ? VX0 - 70 : VX1 + 70, d, sp: rnd(55, 85), hopT: 0 }); /* (hopT: drawn as a whole standing figure, not a head-and-shoulders badge) */ this.walkT = rnd(3, 6); }
      this.walkers.forEach(w => (w.x += w.d * w.sp * dt)); this.walkers = this.walkers.filter(w => w.x > VX0 - 90 && w.x < VX1 + 90); }
    ['play', 'free', 'duo', 'team'].forEach(id => bS(id).update(dt)); this.walkers.forEach(w => { if (w.hopT > 0) w.hopT -= dt; }); if (TITLE_CHEF.hopT > 0) TITLE_CHEF.hopT -= dt; chef.blink = Math.sin(T * 0.9) > 0.97 ? 1 : 0; if (Math.random() < dt * 1.5) burst(rnd(200, 800), VY1 + 15, 1, { shape: 'confetti', colors: CONFETTI, speed: 40, g: -60, size: 10, life: 4, drag: 0.995 }); },
  draw() {
    bgLayer('title' + cafeTier() + (season() || '') + nyKey() + '|' + frontSig(), () => {
      ctx.fillStyle = vgrad(VY0, 560, '#8fd6ff', '#e8f8ff'); ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 570 - VY0);
      [[140, 90, 1], [860, 70, 1.2], [700, 150, 0.8]].forEach(c => { ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[2]); [[0, 0, 30], [32, -10, 36], [66, 2, 28]].forEach(p => circ(p[0], p[1], p[2], '#ffffff', 0)); ctx.restore(); });
      nySky(); // New Year's night sky (zh_newyear.js)
      // sidewalk
      ctx.fillStyle = vgrad(486, VY1, '#c9c2cf', '#a9a0b0'); ctx.fillRect(VX0 - 2, 486, VX1 - VX0 + 4, VY1 - 486 + 2);
      for (let x = Math.floor(VX0 / 90) * 90; x < VX1; x += 90) line(x, 494, x - 40, VY1, 2, 'rgba(255,255,255,.35)');
      line(VX0, 488, VX1, 488, 4, '#9a90a4');
      drawStorefront(cafeTier(), frontLook()); // (with the café's shop front, zy_fronts.js)
      if (xmas()) { drawStorefrontSnow(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(VX0 - 2, 486, VX1 - VX0 + 4, 12); } else drawSeasonFront();
    });
    nyFireworks(); // after dark at New Year, behind the sign (zh_newyear.js)
    // sign
    const bob = S().reduceMotion ? 0 : Math.sin(T * 1.5) * 4;
    ctx.save(); ctx.translate(500, 104 + bob);
    blit(signSprite(cafeTier(), frontLook()), 0, 0, 600, 170);
    ctx.restore();
    nyRibbon(); // "Party at midnight!" on Dec 31, "Happy New Year 2027!" in the New Year look
    // the chef stands outside the café, in front of the door (Jared, Dec 19 2026), feet on the pavement and sized to the
    // door: about 70% of its height (the door is 202 tall, 592..772 by 286..488; the chef measures about 2.45r from the
    // shoes to the top of the toque, so r 58 makes it about 142 tall). Only breathing and a little sway (drawCritter), no hop: standing still on the ground.
    ell(TITLE_CHEF.x, TITLE_CHEF.feet - 1, 46, 9, 'rgba(0,0,0,.16)', 0);
    couture(TITLE_CHEF.x, TITLE_CHEF.feet - 1.45 * TITLE_CHEF.r - titleChefHop(), TITLE_CHEF.r);
    // the critters stroll along the pavement in front of the café, just above the four big buttons (they used to walk at 524,
    // which the buttons now cover, so they passed behind them half hidden)
    this.walkers.forEach(w => { const hop = Math.abs(Math.sin(T * 9 + w.arr)) * 9 + (w.hopT > 0 ? Math.sin(w.hopT / 0.5 * Math.PI) * 30 : 0); ell(w.x, TITLE_WALK_Y - 2, 42, 8, 'rgba(0,0,0,.15)', 0); drawCritter(w, w.x, TITLE_WALK_Y - 1.45 * TITLE_WALK_R - hop, TITLE_WALK_R); }); /* (a standing picture's feet are 1.45r under y: on the shadow) */
    drawSeasonFx(VX0, VY0, VX1 - VX0, VY1 - VY0, 60, 3.2);
    drawTitleButtons();
    drawParts();
  },
  down(p) { return titleTap(p); },
  hint() { const b = titleButtons()[0]; showHint({ type: 'tap', x: b.x, y: 556 }); }
};

/* ---------- level map ---------- */
const nodePos = i => { const row = (i / 5) | 0, col = i % 5, x = [150, 325, 500, 675, 850][row % 2 ? 4 - col : col]; return { x, y: [222, 330, 438, 546][row] }; };
const NODE_K = 0.75; // 4 rows of level nodes
let curShop = save.shop && save.open[save.shop] ? save.shop : 'bakery';
// Each timed difficulty is its own run: on Easy, Normal and Hard a level opens once the one before it is won on that
// same setting (modeStarsAt, so old stars whose setting can't be told still count everywhere). Relaxed and Kids mode
// keep the old rule, best stars from any setting, so the littlest chefs never lose a level. Nothing in the save changes.
const modeLocks = () => save.mode !== 'relaxed' && !isKids();
const unlocked = (i, shop = curShop) => i === 0 || (modeLocks() ? modeStarsAt(shop, i - 1, levelsOf(shop)[i - 1] || 0) : levelsOf(shop)[i - 1] || 0) > 0;
// Shop-wide things (the Chef Challenge's kitchen) still go by best stars from any setting.
const unlockedAny = (i, shop = curShop) => i === 0 || (levelsOf(shop)[i - 1] || 0) > 0;
function levelMapBackground(curShop, count = LEVEL_N, height = 472) {
  // each shop's map takes the colours of that shop's walls
  const mc = curShop === 'bakery' ? ['#ffe3d3', '#ffd9c6'] : [SHOPS[curShop].pal.wall[0], SHOPS[curShop].pal.wall[1]];
  bgLayer('map|' + curShop, () => {
    menuBg(mc[0], mc[1]);
    softShadow(60, 148, 880, height, 40, 18, 8, 0.25, 5); rr(60, 148, 880, height, 40); fs(vgrad(148, 148 + height, '#fffdf8', '#fff1e4'), 5, '#c98b6a'); stitch(72, 160, 856, height - 24, 30);
    ctx.beginPath(); for (let i = 0; i < count; i++) { const p = nodePos(i); if (i === 0) ctx.moveTo(p.x, p.y); else { const q = nodePos(i - 1); if (q.y !== p.y) ctx.bezierCurveTo(q.x + (q.x > 500 ? 90 : -90), q.y, p.x + (p.x > 500 ? 90 : -90), p.y, p.x, p.y); else ctx.lineTo(p.x, p.y); } }
    ctx.lineWidth = 26; ctx.strokeStyle = '#f3d3c0'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.setLineDash([2, 22]); ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]);
  });
}
function levelRibbon(curShop) {
  const nm = SHOP_NAME(curShop); ctx.font = `700 24px ${FONT}`; const w = ctx.measureText(nm).width + 104, k = bS('menuR').v; ctx.save(); ctx.translate(500, sectionY); ctx.scale(k, k); ribbon(0, 0, w, 40, curShop === 'bakery' ? '#ff8fb3' : SHOPS[curShop].pal.awn[0]); txt(nm, -20, 0, 24, '#ffffff', 'center', 700, true, '#8a3a2e');
  // Tap the book on the ribbon for this shop's menu.
  const bx = w / 2 - 34; circ(bx, 0, 15, '#ffffff', 3, '#8a3a2e'); rr(bx - 9, -6, 8, 12, 2); fs('#ffd56b', 2, '#8a3a2e'); rr(bx + 1, -6, 8, 12, 2); fs('#ffd56b', 2, '#8a3a2e'); ctx.restore();
  return w;
}
// Stars under a level are for the chosen difficulty, which is what the Easy, Normal and Hard leaderboards count.
// Relaxed shows the best from any difficulty. Hard wins from before v0.55 count one star.
// Stars from before stars were kept per setting, whose setting can't be told (save.oldStars, zj_stars.js), show on every setting.
const modeStarsAt = (shop, i, best) => !modeLocks() ? best
  : Math.min(best, Math.max(save.ms?.[save.mode]?.[shop]?.[i] || 0, save.mode === 'hard' && save.hard[shop + ':' + i] ? 1 : 0, save.oldStars?.[shop]?.[i] || 0));
function drawLevelNode(curShop, i, p, open, st, isNext, ex, quick = false) {
  const available = open && !isNext && !st;
  const k = NODE_K * bS('n' + i).v * (isNext && !S().reduceMotion ? 1 + Math.sin(T * 4) * 0.05 : 1);
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
  blit(sprite('node2|' + (open ? (isNext ? 2 : available ? 3 : 1) : 0) + (ex ? 'x' : ''), 130, 130, (cx, cy) => soft(() => {
    shadowOn(10, 6, 0.28); circ(cx, cy, 48, open ? glow(cx, cy, 48, available ? '#8ecff2' : isNext ? '#ffd23d' : ex ? '#b48be8' : '#ff8fb3') : ex ? '#e4dcf0' : '#e8dcd4', 5, open ? (available ? '#37668f' : isNext ? '#9a6a0a' : ex ? '#4a2a8a' : '#9a2a4a') : ex ? '#a898c0' : '#b8a8a0'); shadowOff();
    circ(cx, cy, 38, null, 3, 'rgba(255,255,255,.55)'); gloss(cx - 16, cy - 22, 14, 7, 0.5);
    if (ex) { ctx.save(); ctx.translate(cx, cy - 50); starPath(0, 0, 13, 5, 0.5); fs(open ? '#c3a2f2' : '#d8cce8', 3, open ? '#4a2a8a' : '#a898c0'); ctx.restore(); }
  })), 0, 0, 130, 130);
  if (open) txt(String(i + 1), 0, 2, 40, '#ffffff', 'center', 700, true, available ? '#37668f' : isNext ? '#9a6a0a' : ex ? '#4a2a8a' : '#9a2a4a'); else lockIcon(0, 2, 1);
  if (quick) {
    if (st) { circ(0, 63, 15, '#41bc7c', 3, '#226f49'); line(-7,63,-2,68,5,'white'); line(-2,68,8,57,5,'white'); }
  } else { const shown = modeStarsAt(curShop, i, st);
    // Stars earned on another difficulty but not this one show faint on open levels, so it's clear what's left to win here.
    // A level locked on this difficulty shows empty stars, as a level not played yet.
    for (let s = 0; s < 3; s++) { const x = -30 + s * 30, y = 65 - (s === 1 ? 2 : 0);
      if (open && s >= shown && s < st) { ctx.globalAlpha = 0.35; starIcon(x, y, 12, true); ctx.globalAlpha = 1; } else starIcon(x, y, 12, s < shown); } }
  if (!quick && save.hard[curShop + ':' + i]) drawChili(34, -36, 0.8);
  if (!quick && typeof hasCrown === 'function' && hasCrown(curShop, i)) drawCrown(-32, -40, 0.42); // a crown day (zv_mastery.js)
  ctx.restore();
}
screens.map = {
  enter() { Snd.setMood('menu'); },
  update(dt) { for (let i = 0; i < LEVEL_N; i++) bS('n' + i).update(dt); DIFF_UI.forEach(d => bS(d[0]).update(dt)); bS('menuR').update(dt); },
  draw() { drawMapBg(true); drawSeasonFx(VX0, VY0, VX1 - VX0, VY1 - VY0, 40, 2.6); this.drawFg(); },
  _bg() {
    levelMapBackground(curShop);
  },
  drawFg() {
    this.ribW = levelRibbon(curShop);
    // coins pill and mode switch
    menuCoins();
    drawDiffButtons(HDR.y);
    for (let i = 0; i < LEVEL_N; i++) {
      const p = nodePos(i), open = unlocked(i), st = levelsOf(curShop)[i] || 0, isNext = open && !modeStarsAt(curShop, i, st), ex = i >= MAIN_N;
      drawLevelNode(curShop, i, p, open, st, isNext, ex);
    }
    drawParts();
  },
  down(p) {
    if (diffDown(p, HDR.y)) return true;
    if (inBox(p.s, 500, sectionY, (this.ribW || 260) + 10, 52)) { bS('menuR').kick(-5); sfx.paper ? sfx.paper() : sfx.pop(); later(0.12, () => go('menu')); return true; }
    for (let i = 0; i < LEVEL_N; i++) { const n = nodePos(i); if (dist(p.s.x, p.s.y, n.x, n.y) < 51) { bS('n' + i).kick(-5); buzz(); if (unlocked(i)) { sfx.pop(1.1); later(0.15, () => { startAny(curShop, i); go('play', p.x, p.y); }); } else sfx.no(); return true; } }
    return false;
  },
  hint() { let i = 0; for (let k = 0; k < LEVEL_N; k++) if (unlocked(k)) i = k; const n = nodePos(i); showHint({ type: 'tap', x: n.x, y: n.y }); }
};

function drawMapBg(path) { if (path) screens.map._bg(); else bgLayer('shopbg', () => menuBg('#ffe3d3', '#ffd9c6')); }
/* ---------- upgrade shop (coins are earned only by playing) ---------- */
// Upgrades each shop buys for itself: music and the tip jar in the kitchen, decor to make it prettier.
const OWN_UP_LIST = [
  { id: 'warmer', tab: 0, name: 'Warming lamp', info: 'Burns slower', max: 2, cost: coinCosts(90, 200) },
  // upgrades that change how you play (zk_playups.js); the Ticket rail is on the Guests tab
  { id: 'prepTray', tab: 0, name: 'Extra prep tray', info: '+1 plate, up to 5', max: 1, cost: coinCosts(120) },
  { id: 'holdShelf', tab: 0, name: 'Holding shelf', info: 'Keeps a dish ready', max: 1, cost: coinCosts(140) },
  { id: 'patience', tab: 3, name: 'Comfy music', info: 'Calmer guests', max: 2, cost: coinCosts(200, 400) }, { id: 'tips', tab: 3, name: 'Tip jar', info: 'Bigger tips', max: 2, cost: coinCosts(180, 360) },
  { id: 'snack', tab: 3, name: 'Snack bowl', info: 'Guests wait longer', max: 1, cost: coinCosts(160) },
  { id: 'bell', tab: 3, name: 'Order bell', info: 'Longer combos', max: 2, cost: coinCosts(100, 220) },
  { id: 'lucky', tab: 3, name: 'Lucky cat', info: 'Double pay, sometimes', max: 2, cost: coinCosts(250, 450) },
  { id: 'ticketRail', tab: 3, name: 'Ticket rail', info: 'Pinned guest waits 2×', max: 1, cost: coinCosts(180) },
  { id: 'bunting', tab: 1, name: 'Party flags', max: 1, cost: coinCosts(60) }, { id: 'plants', tab: 1, name: 'Window plants', max: 1, cost: coinCosts(90) },
  { id: 'lights', tab: 1, name: 'Fairy lights', max: 1, cost: coinCosts(130) }, { id: 'wallpaper', tab: 1, name: 'Mint walls', max: 1, cost: coinCosts(160) },
  { id: 'booth', tab: 1, name: 'Cozy booths', info: 'Tufted seats', max: 1, cost: coinCosts(130) },
  { id: 'inlay', tab: 1, name: 'Tile trim', info: 'Hand-set tiles', max: 1, cost: coinCosts(85) }];
const UPS = [
  // kitchen: make the café faster
  { id: 'ovenSpeed', tab: 0, shop: 'bakery', name: 'Turbo oven', max: 3, cost: coinCosts(60, 140, 260) }, { id: 'ovenSlot', tab: 0, shop: 'bakery', name: 'Bigger oven', max: 1, cost: coinCosts(150) },
  { id: 'mixer', tab: 0, shop: 'bakery', name: 'Stand mixer', max: 2, cost: coinCosts(70, 180) },
  { id: 'bigBowl', tab: 0, shop: 'bakery', name: 'Big bowl', max: 2, cost: coinCosts(80, 200) }, { id: 'piping', tab: 0, shop: 'bakery', name: 'Piping bag', max: 2, cost: coinCosts(90, 220) },
  { id: 'drinkSpeed', tab: 0, shop: 'bakery', name: 'Fast juicer', max: 2, cost: coinCosts(50, 240) }, { id: 'drinkSlot', tab: 0, shop: 'bakery', name: 'Juice shelf', max: 1, cost: coinCosts(120) },
  // each other shop has its own cooker and drink upgrades (see upLv in d_game)
  ...[['pizza', 'Turbo pizza oven', 'Bigger pizza oven', 'Bakes faster', 'Fast lemonade', 'Lemonade shelf'], ['taco', 'Hot grill', 'Bigger grill', 'Cooks faster', 'Fast limeade', 'Limeade shelf'],
    ['pasta', 'Hot stove', 'Bigger stove', 'Cooks faster', 'Fast grape soda', 'Soda shelf'], ['burger', 'Hot grill', 'Bigger grill', 'Cooks faster', 'Fast shakes', 'Shake shelf']]
    .flatMap(([s, sp, sl, si, ds, dl]) => [{ id: s + '_ovenSpeed', base: 'ovenSpeed', tab: 0, shop: s, name: sp, info: si, max: 3, cost: coinCosts(60, 140, 260) }, { id: s + '_ovenSlot', base: 'ovenSlot', tab: 0, shop: s, name: sl, max: 1, cost: coinCosts(150) },
      { id: s + '_drinkSpeed', base: 'drinkSpeed', tab: 0, shop: s, name: ds, max: 2, cost: coinCosts(50, 240) }, { id: s + '_drinkSlot', base: 'drinkSlot', tab: 0, shop: s, name: dl, info: 'Keeps a drink ready', max: 1, cost: coinCosts(120) }]),
  // every shop buys its own music, tip jar and decor (the bakery keeps the plain keys)
  ...SHOP_LIST.flatMap(s => OWN_UP_LIST.map(o => ({ ...o, id: s === 'bakery' ? o.id : s + '_' + o.id, ...(s === 'bakery' ? {} : { base: o.id }), shop: s }))),
  // café makeover: a prettier shop that brings more customers
  { id: 'cafe', tab: 2, name: 'Café makeover', max: 3, cost: coinCosts(200, 450, 900) },
  { id: 'mk_pizza', tab: 2, max: 3, cost: coinCosts(300, 600, 1100) }, { id: 'mk_taco', tab: 2, max: 3, cost: coinCosts(350, 700, 1200) },
  { id: 'mk_pasta', tab: 2, max: 3, cost: coinCosts(400, 800, 1300) }, { id: 'mk_burger', tab: 2, max: 3, cost: coinCosts(450, 900, 1400) }];
UPS.forEach(u => { if (u.id.startsWith('mk_')) u.shop = u.id.slice(3); if (u.id === 'cafe') u.shop = 'bakery'; });
const upNow = u => (u.base ? upLv(u.base, u.shop) : save.up[u.id] || 0);
let makeoverReceipt = null;
let mkShop = 'bakery'; // which shop the Café tab is showing
const mkOpen = () => SHOP_LIST.filter(id => save.open[id]);
const SHOP_TABS = [[0, 362, 'Kitchen', '#ffc23d'], [3, 508, 'Guests', '#8fa8f0'], [1, 654, 'Decor', '#ff8fb3'], [2, 800, 'Makeovers', '#7fd6c2']];
const UP_INFO = { warmer: 'Burns slower', ovenSpeed: 'Bakes faster', ovenSlot: '3 at once', mixer: 'Fewer whisks', bigBowl: 'More per bowl', piping: 'Faster frosting', drinkSpeed: 'Fewer presses', drinkSlot: 'Stores juice', patience: 'Calmer customers', tips: 'Bigger tips', bunting: 'Happier guests', plants: 'Happier guests', lights: 'Happier guests', wallpaper: 'Happier guests' };
let shopTab = 0;
// the Kitchen and Decor tabs show the picked shop's own upgrades
const tabUps = () => UPS.filter(u => u.tab === shopTab && (!u.shop || u.shop === mkShop));
// The Shop's rows (STYLE-GUIDE 4.1): the tabs share the header row, the shop pills come next (SHOP_PILLY),
// then the cards: three across, SP.m apart, as big as the room allows (so their text stays TY.min or more on a
// 568x320 phone). Two rows show at once; a longer list scrolls (Jared, Dec 19: "keep tabs, add scrolling"; it was five
// a page and a More card): drag it up and down or use a mouse wheel, with a scroll bar and a "more below" arrow.
// A short last row is centred. The Decor tab keeps its bottom row for its two buttons; a shop that isn't open
// keeps it for its lock note.
// the Decor tab's bottom row: x (centre), width, label, colour; SP.l apart (so their tap areas stay SP.m apart) and centred
const DECOR_ROW = [[204, 228, 'Colours', '#268778'], [488, 292, 'Decor sets', '#9855ad'], [784, 252, 'Shop fronts', '#d9643f']];
const SHOP_PILLY = HDR.row2 + 20 + 44, SHOP_GRID_TOP = SHOP_PILLY + 44 + SP.m;
const SHOP_SC = { y: 0, v: 0, drag: null, key: '' }; // the card list's scroll (only a list of more than six scrolls)
const shopGridBot = () => (shopTab === 1 || (!townUps && !isOpen(mkShop)) ? 520 - SP.m : 606);
const shopLong = () => tabUps().length > 6;
function shopLayout() {
  const n = tabUps().length;
  const room = shopGridBot() - SHOP_GRID_TOP, wide = streetR() - streetL() - 2 * HUD_M / SC;
  const K = Math.min(1.12, (wide - 2 * SP.m) / (3 * 284), (room - SP.m) / (2 * 112));
  return { n, K, slots: Math.min(6, n) };
}
const shopCardK = () => shopLayout().K;
// a card's place in the list (row by row, three across; a short last row centred), before the scroll
function shopSlot(j, n, K) { const row = (j / 3) | 0, m = Math.min(3, n - row * 3), h = shopCardH() * K; return { x: 500 + ((j % 3) - (m - 1) / 2) * (284 * K + SP.m), y: SHOP_GRID_TOP + h / 2 + row * (h + SP.m), k: K }; }
// the list's window: the cards' rows, with SP.s spare above and below for a pressed card's bounce
const shopView = () => ({ t: SHOP_GRID_TOP - SP.s, b: shopGridBot() + SP.s });
const shopMax = () => { const n = tabUps().length, h = shopCardH() * shopCardK(), rows = Math.ceil(n / 3); return Math.max(0, rows * (h + SP.m) - SP.m - (shopGridBot() - SHOP_GRID_TOP)); };
const shopPos = i => { const L = shopLayout(), c = shopSlot(i, L.n, L.K); c.y -= SHOP_SC.y; return c; };
// is card i wholly (or, with part, at least partly) in the window?
const shopSeen = (i, part) => { const c = shopPos(i), h = shopCardH() * c.k / 2, v = shopView(); return part ? c.y + h > v.t && c.y - h < v.b : c.y - h >= v.t - 1 && c.y + h <= v.b + 1; };
// scroll so card i is in view (the hint, a card the Shop was opened at, and the tests)
function shopShow(i) {
  if (i < 0 || !shopLong()) { SHOP_SC.y = 0; return; }
  const h = shopCardH() * shopCardK(), row = (i / 3) | 0, top = row * (h + SP.m), room = shopGridBot() - SHOP_GRID_TOP;
  if (top < SHOP_SC.y) SHOP_SC.y = top; else if (top + h > SHOP_SC.y + room) SHOP_SC.y = top + h - room;
  SHOP_SC.y = clamp(SHOP_SC.y, 0, shopMax()); SHOP_SC.v = 0;
}
function shopScrollStep(dt) {
  const k = shopTab + '|' + mkShop + '|' + townUps; if (k !== SHOP_SC.key) { SHOP_SC.key = k; SHOP_SC.y = 0; SHOP_SC.v = 0; SHOP_SC.drag = null; if (shopFocus && T < shopFocus.until) shopShow(tabUps().findIndex(u => u.id === shopFocus.id)); }
  if (SHOP_SC.drag) return;
  const max = shopMax();
  if (Math.abs(SHOP_SC.v) > 5) { SHOP_SC.y += SHOP_SC.v * dt; SHOP_SC.v *= Math.exp(-4.5 * dt); } else SHOP_SC.v = 0;
  const out = SHOP_SC.y < 0 ? SHOP_SC.y : SHOP_SC.y > max ? SHOP_SC.y - max : 0; // past an end: spring back
  if (out) { SHOP_SC.y -= out * Math.min(1, dt * 14); SHOP_SC.v *= 0.5; if (Math.abs(out) < 0.5) SHOP_SC.y -= out; }
}
// the scroll bar at the right of the list, and a little bobbing arrow beside it while more is below
function drawShopScroll() {
  const max = shopMax(); if (!max) return;
  const v = shopView(), x = streetR() - HUD_M / SC / 2, H = v.b - v.t, bh = Math.max(44, H * H / (H + max)), y = v.t + (H - bh) * clamp(SHOP_SC.y / max, 0, 1);
  rr(x - 4, v.t, 8, H, 4); fs('rgba(133,83,68,.16)', 0); rr(x - 4, y, 8, bh, 4); fs('rgba(133,83,68,.55)', 0);
  // the arrow sits between the cards and the bar, where there's room for it (not on a 4:3 iPad, where the bar is enough)
  const cx = (500 + 1.5 * 284 * shopCardK() + SP.m + x - 4) / 2;
  if (SHOP_SC.y < max - 4 && x - 4 - (500 + 1.5 * 284 * shopCardK() + SP.m) >= 38) { const b = v.b, bob = S().reduceMotion ? 0 : Math.sin(T * 4) * 3;
    circ(cx, b - 22 + bob, 17, '#ffffff', 3, '#c98b6a'); ctx.beginPath(); ctx.moveTo(cx - 8, b - 25 + bob); ctx.lineTo(cx, b - 17 + bob); ctx.lineTo(cx + 8, b - 25 + bob);
    ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#a0603e'; ctx.stroke(); }
}
// the card's height in card units: as tall as its row allows, so names and notes can take two lines
const shopCardH = () => { const K = shopCardK(); return clamp(Math.floor(((shopGridBot() - SHOP_GRID_TOP - SP.m) / 2) / K), 112, 176); };
function shopCardFrame(h, more = false) {
  blit(sprite('upgradeCard|' + h + (more ? 'm' : ''), 310, h + 38, (cx, cy) => {
    shadowOn(8,5,0.2); rr(cx-140,cy-h/2,280,h,24);
    fs(vgrad(cy-h/2,cy+h/2,more ? '#fbf6ff' : '#fffefb',more ? '#efe4ff' : '#fff1dd'),3.5,more ? '#8a6ac0' : '#b77656'); shadowOff();
    if (more) return;
    rr(cx-132,cy-h/2+8,82,h-16,18); fs(vgrad(cy-h/2+8,cy+h/2-8,'#ffdfb0','#fff5dd'),0);
    ell(cx-91,cy+h/2-25,31,5,'rgba(118,59,23,.12)',0);
  }),0,0,310,h + 38);
}
// The Makeovers tab's rows (see drawCafeTab)
const MK_NAMEY = SHOP_GRID_TOP + 13, MK_PICY = MK_NAMEY + 13 + SP.s + 75, MAKEOVER_BUY_Y = MK_PICY + 75 + SP.m + 24 + SP.s + 24 + SP.m + 33;
// The tabs share the header row with the coins: 146 wide, or narrower so the five (with the Chef tab) end inside hdrRight().
const shopTabW = () => Math.min(146, Math.floor((hdrRight() - (hdrCoinX() + HDR.coinW + SP.m) - (SHOP_TABS.length - 1) * SP.m) / SHOP_TABS.length));
const shopTabX = t => { const n = SHOP_TABS.length, tw = shopTabW(), w = n * tw + (n - 1) * SP.m, x0 = Math.max(500 - w / 2, hdrCoinX() + HDR.coinW + SP.m); return x0 + SHOP_TABS.indexOf(t) * (tw + SP.m) + tw / 2; };
// Where the studio or decor screens go back to (the shop, or My Café).
let navReturn = null;
// Freeze inherited upgrade levels before changing a legacy bakery key.
let lastPurchase = null;
function buyTier(u, lv) {
  if (lastPurchase?.id === u.id && T - lastPurchase.time < 0.35) return false;
  if (SHOP_UPS.includes(u.id)) {
    for (const shop of SHOP_LIST) if (shop !== 'bakery') save.up[upKey(u.id, shop)] ??= lv;
  }
  save.coins -= u.cost[lv];
  save.up[u.id] = lv + 1;
  lastPurchase = { id: u.id, time: T };
  persist();
  return true;
}
const canBuy = u => (!u.shop || !!save.open[u.shop] || !!u.town) && upNow(u) < u.max && save.coins >= u.cost[upNow(u)];
// what the upgrade screen is showing: one Food Street kitchen, or the first five shops
const inScope = u => (townUps ? u.shop === townUps : !u.town);
const shopHasBuy = (id, tab) => UPS.some(u => u.tab === tab && u.shop === id && canBuy(u));
const shopUsable = id => (townUps ? id === townUps : shopChoices().includes(id));
// The card the end-of-shift "Get it" button points at glows for a few seconds.
let shopFocus = null;
const anyAffordable = () => UPS.some(u => !u.town && canBuy(u));
function upIcon(id, x, y) {
  const us = id.indexOf('_') > 0 && !id.startsWith('mk_') ? id.split('_') : null;
  if (us) { fruitFor = SHOPS[us[0]].fruit; id = us[1]; }
  if (id==='booth') return seatBack(x,y-22,84,50,'#db7068');
  if (id==='inlay') { for (let j=-1;j<=1;j++) trim(x,y+16*j,82,'#46ad9f'); return; }
  ctx.save(); ctx.translate(x, y);
  if (id === 'ovenSpeed' || id === 'ovenSlot') { if (us && SHOPS[us[0]].district) { ctx.save(); ctx.translate(0, 8); ctx.scale(0.36, 0.36); districtMachine(SHOPS[us[0]], 2, [null, null]); ctx.restore(); } else blit(us ? cookerSprite(SHOPS[us[0]]) : ovenSprite(), 0, 6, 220, 250, 0.36); if (id === 'ovenSpeed') { ctx.beginPath(); ctx.moveTo(22, -34); ctx.lineTo(8, -6); ctx.lineTo(20, -6); ctx.lineTo(10, 20); ctx.lineTo(34, -12); ctx.lineTo(22, -12); ctx.closePath(); fs('#ffd23d', 3, '#9a6a0a'); } else { circ(30, -28, 14, '#4fcf7a', 3, '#1f7a3e'); line(23, -28, 37, -28, 4, '#fff'); line(30, -35, 30, -21, 4, '#fff'); } }
  else if (id === 'drinkSpeed' && artOK('ap_juicer')) { picFit('ap_juicer', -6, 40, 70, 84); ctx.beginPath(); ctx.moveTo(36, -30); ctx.lineTo(22, -2); ctx.lineTo(34, -2); ctx.lineTo(24, 24); ctx.lineTo(48, -8); ctx.lineTo(36, -8); ctx.closePath(); fs('#ffd23d', 3, INK); }
  else if (id === 'drinkSpeed' || id === 'drinkSlot') { if (id === 'drinkSlot') { rr(-36, 26, 72, 10, 5); fs(vgrad(26, 36, '#e6b48a', '#c08458'), 3, INK); } drawGlass(-8, 0, 1, 0.85); if (id === 'drinkSlot') drawGlass(18, 6, 1, 0.75); else { ctx.beginPath(); ctx.moveTo(32, -30); ctx.lineTo(18, -2); ctx.lineTo(30, -2); ctx.lineTo(20, 24); ctx.lineTo(44, -8); ctx.lineTo(32, -8); ctx.closePath(); fs('#ffd23d', 3, INK); } }
  else if (PLAY_UPS.includes(id)) playUpIcon(id, us && us[0]);
  else if (id === 'patience') { circ(-12, 14, 10, glow(-14, 10, 10, '#d9c2ff'), 3.5, INK); circ(18, 6, 10, glow(16, 2, 10, '#d9c2ff'), 3.5, INK); line(-3, 14, -3, -26, 4.5, INK); line(27, 6, 27, -34, 4.5, INK); line(-3, -26, 27, -34, 8, INK); gloss(-15, 10, 4, 3, 0.7); gloss(15, 2, 4, 3, 0.7); heartIcon(-30, -24, 12, true); }
  else if (id === 'warmer') { // heat lamp over a warm plate
    line(0, -44, 0, -30, 4, INK);
    ctx.beginPath(); ctx.moveTo(-26, -6); ctx.quadraticCurveTo(-24, -32, 0, -32); ctx.quadraticCurveTo(24, -32, 26, -6); ctx.closePath(); fs(vgrad(-32, -6, '#ff9a6a', '#e4583a'), 3.5, INK);
    gloss(-12, -22, 7, 3, 0.6); ell(0, -6, 22, 5, '#ffe58a', 2.5, INK);
    ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(-18, -4); ctx.lineTo(-30, 22); ctx.lineTo(30, 22); ctx.lineTo(18, -4); ctx.closePath(); ctx.fillStyle = '#ffd56b'; ctx.fill(); ctx.globalAlpha = 1;
    for (const x of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(x, 18); ctx.quadraticCurveTo(x - 5, 10, x, 4); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ff9a3a'; ctx.stroke(); }
    ell(0, 30, 34, 9, vgrad(22, 38, '#ffffff', '#dde6ee'), 3.5, INK); ell(0, 27, 20, 5, '#f2c46a', 2, '#a86a2a'); }
  else if (id === 'snack') { // a bowl of crackers
    for (const [x, y, c] of [[-14, -6, '#f2c46a'], [10, -10, '#e8a24a'], [-2, -18, '#f6d88a'], [18, 2, '#f2c46a'], [-22, 4, '#e8a24a']]) { circ(x, y, 10, c, 2.5, '#8a5a2a'); circ(x - 3, y - 2, 1.6, '#8a5a2a', 0); circ(x + 3, y + 2, 1.6, '#8a5a2a', 0); }
    ctx.beginPath(); ctx.moveTo(-36, 2); ctx.quadraticCurveTo(-34, 34, 0, 34); ctx.quadraticCurveTo(34, 34, 36, 2); ctx.closePath(); fs(vgrad(2, 34, '#8fd0ff', '#4a9ad8'), 3.5, INK);
    line(-30, 14, 30, 14, 3, 'rgba(255,255,255,.7)'); gloss(-22, 8, 4, 3, 0.7); heartIcon(28, -28, 11, true); }
  else if (id === 'bell') { // service bell
    rr(-36, 22, 72, 12, 6); fs(vgrad(22, 34, '#d9a06a', '#a8683a'), 3.5, INK);
    ctx.beginPath(); ctx.moveTo(-28, 22); ctx.quadraticCurveTo(-28, -18, 0, -18); ctx.quadraticCurveTo(28, -18, 28, 22); ctx.closePath(); fs(vgrad(-18, 22, '#ffe58a', '#e8b02a'), 3.5, INK);
    circ(0, -24, 6, '#ffd23d', 3, INK); gloss(-14, -4, 5, 9, 0.7);
    for (const d of [-1, 1]) { line(d * 34, -30, d * 42, -38, 3.5, '#ffb000'); line(d * 38, -18, d * 48, -20, 3.5, '#ffb000'); } }
  else if (id === 'lucky') { // waving lucky cat holding a coin
    rr(-26, -6, 52, 42, 18); fs(vgrad(-6, 36, '#ffffff', '#f2e6dc'), 3.5, INK);
    ctx.beginPath(); ctx.moveTo(-24, -24); ctx.lineTo(-20, -44); ctx.lineTo(-6, -32); ctx.moveTo(24, -24); ctx.lineTo(20, -44); ctx.lineTo(6, -32); fs('#ffffff', 3.5, INK);
    circ(0, -20, 24, vgrad(-44, 4, '#ffffff', '#f2e6dc'), 3.5, INK);
    circ(-9, -22, 3, INK, 0); circ(9, -22, 3, INK, 0); circ(0, -15, 2.5, '#ff7aa0', 0);
    ell(-16, -13, 5, 3, 'rgba(255,122,160,.45)', 0); ell(16, -13, 5, 3, 'rgba(255,122,160,.45)', 0);
    rr(-24, 0, 48, 7, 3.5); fs('#e8433a', 2.5, INK); circ(0, 9, 5, '#ffd23d', 2, INK);
    rr(24, -36, 14, 28, 7); fs('#ffffff', 3.5, INK); coinIcon(0, 22, 11); }
  else if (id === 'tips') { rr(-26, -24, 52, 54, 14); fs(vgrad(-24, 30, 'rgba(255,255,255,.85)', 'rgba(220,238,246,.85)'), 3.5, INK); coinIcon(-8, 12, 12); coinIcon(10, 4, 12); coinIcon(0, -10, 12); rr(-30, -34, 60, 14, 7); fs(vgrad(-34, -20, '#a8ecd8', '#5cc0a8'), 3.5, INK); gloss(-16, -14, 4, 9, 0.6); }
  else if (id === 'mixer') { // sticker stand mixer: pink body, steel bowl
    rr(-34, 24, 62, 12, 6); fs(vgrad(24, 36, '#ffb8cc', '#ff8aa8'), 3.5, INK);
    rr(12, -30, 18, 58, 8); fs(vgrad(-30, 28, '#ffb8cc', '#ff7d9e'), 3.5, INK);
    ctx.beginPath(); ctx.moveTo(-30, -2); ctx.quadraticCurveTo(-28, 24, -8, 24); ctx.quadraticCurveTo(12, 24, 14, -2); ctx.closePath(); fs(vgrad(-2, 24, '#f4f8fb', '#b8c6d2'), 3.5, INK);
    line(-8, -18, -8, 8, 3.5, INK); ell(-8, 8, 6, 9, 'rgba(255,255,255,.6)', 2.5, INK);
    rr(-34, -42, 66, 24, 12); fs(vgrad(-42, -18, '#ffc4d4', '#ff8aa8'), 3.5, INK); gloss(-20, -35, 9, 4, 0.7); gloss(-22, 4, 3, 7, 0.6);
    circ(22, -30, 4, '#fff1f5', 2.5, INK); }
  else if (id === 'bigBowl') { ctx.save(); ctx.scale(0.62, 0.62); drawBowl(0, 6, { add: {}, whisk: 0, kind: 'cup', serv: 5, max: 5, spin: 0 }, 1); ctx.restore(); circ(30, -26, 13, '#4fcf7a', 3, '#1f7a3e'); line(23, -26, 37, -26, 4, '#fff'); line(30, -33, 30, -19, 4, '#fff'); }
  else if (id === 'piping') { // sticker piping bag full of pink icing, with a swirl under the nozzle
    ctx.save(); ctx.rotate(-0.5);
    const bag = () => { ctx.beginPath(); ctx.moveTo(-24, -26); ctx.quadraticCurveTo(0, -36, 24, -26); ctx.lineTo(6, 24); ctx.quadraticCurveTo(0, 28, -6, 24); ctx.closePath(); };
    bag(); fs(vgrad(-34, 26, '#ffffff', '#e6eef4'), 0);
    ctx.save(); bag(); ctx.clip(); ctx.fillStyle = vgrad(-14, 26, '#ffc4d4', '#ff7d9e'); ctx.fillRect(-30, -12, 60, 44); ctx.restore();
    bag(); fs(null, 3.5, INK); gloss(-12, -18, 4, 10, 0.7);
    rr(-8, -42, 16, 12, 5); fs(vgrad(-42, -30, '#ffffff', '#dfe8ee'), 3, INK);
    ctx.beginPath(); ctx.moveTo(-6, 22); ctx.lineTo(6, 22); ctx.lineTo(3, 34); ctx.lineTo(-3, 34); ctx.closePath(); fs(vgrad(22, 34, '#eef3f7', '#a8b8c6'), 3, INK);
    ctx.restore();
    ctx.save(); ctx.translate(24, 34); ell(0, 6, 15, 6, glow(-3, 4, 15, '#ff9ab5'), 3, INK); ell(0, -1, 10, 5, glow(-2, -3, 10, '#ffb0c6'), 3, INK); ctx.beginPath(); ctx.moveTo(-4, -5); ctx.quadraticCurveTo(0, -14, 3, -6); fs(null, 3, INK); gloss(-5, 3, 4, 2, 0.7); ctx.restore(); }
  else if (id === 'bunting') { ctx.beginPath(); ctx.moveTo(-40, -24); ctx.quadraticCurveTo(0, -4, 40, -24); ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a4a'; ctx.stroke(); [-28, -9, 10, 29].forEach((fx, i) => { const fy = -24 + 20 * (1 - Math.pow(fx / 40, 2)) * 0.5; ctx.beginPath(); ctx.moveTo(fx - 9, fy); ctx.lineTo(fx + 9, fy); ctx.lineTo(fx, fy + 22); ctx.closePath(); fs(['#ff8fb3', '#ffd56b', '#7fd6c2', '#9fd6ff'][i], 2.5, '#8a5a4a'); }); }
  else if (id === 'plants') { rr(-16, 2, 32, 28, 7); fs('#e98a5f', 3, '#7a3a1a'); for (let k = 0; k < 5; k++) { leafPath(-14 + k * 7, -12 - (k % 2) * 10, 13, (k - 2) * 0.45); fs('#6fc25c', 2.5, '#2f7a2a'); } }
  else if (id === 'lights') { ctx.beginPath(); ctx.moveTo(-40, -20); ctx.quadraticCurveTo(0, 14, 40, -20); ctx.lineWidth = 2.5; ctx.strokeStyle = '#5a6a4a'; ctx.stroke(); [-30, -15, 0, 15, 30].forEach((bx, i) => { const by = -20 + 34 * 0.5 * (1 - Math.pow(bx / 40, 2)); circ(bx, by + 8, 7, ['#ffd56b', '#ff8fb3', '#9fd6ff', '#b5f0a0', '#ffd56b'][i], 2, 'rgba(0,0,0,.35)'); }); }
  else if (id === 'wallpaper') { rr(-30, -32, 60, 64, 8); fs('#e3f6ef', 3, '#5aa890'); ctx.save(); rr(-30, -32, 60, 64, 8); ctx.clip(); for (let k = -30; k < 30; k += 16) { ctx.fillStyle = '#c4ecdd'; ctx.fillRect(k, -32, 8, 64); } ctx.restore(); rr(-30, -32, 60, 64, 8); fs(null, 3, '#5aa890'); }
  ctx.restore();
  fruitFor = null;
}
// One pill per shop: the first five (a locked one shows what it holds and how to open it), then any
// open Food Street kitchens. More than six shops: five to a page, and a "More" pill turns the page.
const MK_PILL = { bakery: 'Bakery', pizza: 'Pizza', taco: 'Taco', pasta: 'Pasta', burger: 'Burger' };
const shopChoices = () => (townUps ? [townUps] : SHOP_LIST.concat(typeof TOWN_IDS !== 'undefined' ? TOWN_IDS.filter(isOpen) : []));
let pillPage = 0;
function pillRow() {
  const all = shopChoices(); if (all.length <= 5) return all;
  const pages = Math.ceil(all.length / 5); pillPage = ((pillPage % pages) + pages) % pages;
  return [...all.slice(pillPage * 5, pillPage * 5 + 5), 'more'];
}
// the shop pills: tap areas 88 tall and SP.m apart, the row centred unless it has to clear the Back button
const pillW = () => (pillRow().length > 5 ? 128 : 136);
const mkPillX = i => { const n = pillRow().length, step = pillW() + 6 + SP.m, x0 = rowLeft(n * step - SP.m, SHOP_PILLY - 44); return x0 + i * step + (pillW() + 6) / 2; };
function mkPillAt(q) { if (townUps) return null; const row = pillRow(); for (let i = 0; i < row.length; i++) if (inBox(q, mkPillX(i), SHOP_PILLY, pillW() + 6, 88)) return row[i]; return null; }
// A shop that isn't open yet: what to do to open it, in plain words.
function lockWhy(id) {
  const g = starGate(id), name = SHOP_NAME(id);
  if (!g.prevOpen) return `Locked: open ${SHOP_NAME(g.prev)} first, then ${name}.`;
  if (g.need) return `Locked: earn ${g.need} more stars in ${SHOP_NAME(g.prev)}, then open ${name} on Food Street.`;
  return `Locked: open ${name} on Food Street for ${shopCost(id)} coins.`;
}
function drawMkPills() {
  if (townUps) { const w = 300; ctx.save(); ctx.translate(500, SHOP_PILLY); rr(-w / 2, -21, w, 42, 21); fs('#fff1a8', 2, '#f0b040'); fittedLabel(SHOP_NAME(townUps), 0, 0, w - 40, TY.min, INK); ctx.restore(); return; }
  const all = shopChoices(), at = all.indexOf(mkShop);
  if (at >= 0 && pillRow().indexOf(mkShop) < 0) pillPage = Math.floor(at / 5);
  const pw = pillW();
  pillRow().forEach((id, i) => {
    const more = id === 'more', open = more || isOpen(id), on = id === mkShop, k = bS('pill' + id).v;
    ctx.save(); ctx.translate(mkPillX(i), SHOP_PILLY); ctx.scale(k, k);
    soft(() => { if (on) { rr(-pw / 2, -21, pw, 42, 21); fs('#fff1a8', 2, '#f0b040'); } else { rr(-pw / 2, -21, pw, 42, 21); fs(more ? '#f3e8ff' : open ? '#ffffff' : 'rgba(255,255,255,.55)', 1.5, more ? '#c8a8f0' : open ? '#e6cbb9' : '#eee0d8'); } });
    if (on) selectionMark(-pw / 2 + 21, 0);
    if (more) fittedLabel('More  \u203a', 0, 0, pw - 30, 22, '#6a4aa8');
    else fittedLabel(MK_PILL[id] || SHOP_NAME(id), on ? 12 : open ? 0 : 10, 0, pw - 42, 22, open ? INK : '#876e60');
    if (!open) lockIcon(-pw / 2 + 28, 2, 0.5); else if (!more && !on && shopHasBuy(id, shopTab)) circ(pw / 2 - 8, -16, 8, '#ff5a5a', 3, '#ffffff');
    ctx.restore();
  });
}
// Owned, Equipped and Locked, the same on every upgrade card.
const upLocked = u => !!u.shop && !u.town && !save.open[u.shop];
function drawLockNote(id, y) {
  const t = lockWhy(id), L = wrapLines(t, 800, TY.min, 700, 2); ctx.font = `700 ${TY.min}px ${FONT}`; const w = Math.min(880, Math.max(...L.map(l => ctx.measureText(l).width)) + 76), h = 24 + L.length * 26;
  rr(500 - w / 2, y - h / 2, w, h, Math.min(24, h / 2)); fs('#fff4e0', 3, '#c98b6a'); lockIcon(500 - w / 2 + 28, y + 2, 0.6);
  L.forEach((l, i) => fittedLabel(l, 512, y + (i - (L.length - 1) / 2) * 26, w - 76, TY.min, '#7a3a20'));
}
screens.shop = {
  enter() { Snd.setMood('menu'); mkShop = townUps || (save.open[curShop] ? curShop : 'bakery'); },
  update(dt) { UPS.forEach(u => bS('u' + u.id).update(dt)); SHOP_TABS.forEach(t => bS('tab' + t[0]).update(dt)); bS('makeover').update(dt); shopScrollStep(dt); bS('mk-1').update(dt); bS('mk1').update(dt); [...shopChoices(), 'more'].forEach(id => bS('pill' + id).update(dt)); },
  draw() {
    drawMapBg(false);
    // the header row (STYLE-GUIDE 4.1): the coins beside Back, and the four tabs centred, as the map's settings are
    menuCoins();
    SHOP_TABS.forEach(t => {
      const on = shopTab === t[0], k = bS('tab' + t[0]).v, w = shopTabW() - 8;
      ctx.save(); ctx.translate(shopTabX(t), HDR.y); ctx.scale(k, k);
      if (on) button(0, 0, w, HDR.h, t[3]); else { pill(-w / 2, -HDR.h / 2, w, HDR.h, '#ffffff', '#e0c0b0'); }
      fittedLabel(t[2], 0, -2, w - 16, t[0] === 2 ? 24 : 26, on ? '#ffffff' : '#885344', 700, on ? shade(t[3], -0.5) : null);
      if (!on && UPS.some(u => u.tab === t[0] && inScope(u) && canBuy(u))) circ(w / 2 - 8, -HDR.h / 2 + 2, 9, '#ff5a5a', 3, '#ffffff');
      ctx.restore();
    });
    if (shopTab === 4) { wardDraw('shop'); drawParts(); return; } // the Chef tab (zs_wardrobe.js): no shop pills
    if (!shopUsable(mkShop)) mkShop = townUps || 'bakery';
    drawMkPills();
    const shut = !townUps && !isOpen(mkShop);
    if (shopTab === 1 && !shut) {
      // Colours opens My Café's Decor, Colours (one place for the look); the two collections open their books
      DECOR_ROW.forEach(([x, w, label, col]) => cafeButton(x, 563, w, label, col, 57));
    }
    if (shopTab === 2) { this.drawCafeTab(); if (shut) drawLockNote(mkShop, MAKEOVER_BUY_Y); drawParts(); return; }
    const K = shopCardK(), CH = shopCardH(), f = TY.min / K, SV = shopView(), clip = shopLong();
    if (clip) { ctx.save(); ctx.beginPath(); ctx.rect(VX0, SV.t, VX1 - VX0, SV.b - SV.t); ctx.clip(); }
    tabUps().forEach((u, i) => {
      if (!shopSeen(i, true)) return;
      const p = shopPos(i), lv = upNow(u), maxed = lv >= u.max, cost = maxed ? 0 : u.cost[lv], locked = upLocked(u), can = !maxed && !locked && save.coins >= cost, k = bS('u' + u.id).v * K;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k,k);
      if (shopFocus && shopFocus.id === u.id && T < shopFocus.until) { const a = 0.55 + 0.45 * Math.sin(T * 6); rr(-150, -CH / 2 - 10, 300, CH + 20, 30); fs(null, 7, `rgba(255,190,40,${a})`); }
      shopCardFrame(CH);
      ctx.save(); ctx.translate(-92,-2); ctx.scale(0.95,0.95); upIcon(u.id,0,0); ctx.restore();
      // the name and what it does wrap onto two lines rather than shrink: every line is TY.min on screen
      const nm = wrapLines(u.name, 178, f, 700, 2), inf = wrapLines(u.info || UP_INFO[u.base || u.id] || '', 178, f, 600, 2), lh = f * 1.08;
      let y = -CH / 2 + 10 + f / 2;
      nm.forEach(l => { fittedLabel(l, 45, y, 178, f); y += lh; });
      inf.forEach(l => { if (l) fittedLabel(l, 45, y, 178, f, '#815244', 600); y += lh; });
      if (u.max > 1) for (let d=0;d<u.max;d++) {
        rr(45-u.max*18+d*36,y-4,32,9,4);
        fs(d<lv ? '#52c581' : '#f3e4d8',1.8,d<lv ? '#257449' : '#c6a28c');
      }
      const py = CH / 2 - 30;
      button(45,py,160,44,locked ? '#e2d8d2' : maxed ? '#97dec0' : can ? '#ffc23d' : '#eaded4');
      if (locked) { lockIcon(-14,py-1,0.55); fittedLabel('Locked',57,py-3,100,f,'#6a5a54'); }
      else if (maxed) { selectionMark(-18,py-3); fittedLabel('Equipped',57,py-3,104,f,'#20513d'); }
      else { coinIcon(13,py-3,14); txt(String(cost),61,py-3,Math.max(23,f),can ? '#653603' : '#65493e','center',700); }
      // a part-way upgrade is already yours and working: say so on the picture
      if (lv > 0 && !maxed && !locked) { ctx.font = `700 ${f}px ${FONT}`; const ow = ctx.measureText('Owned').width + 20; rr(-134,-CH / 2 + 6,ow,f + 8,(f + 8) / 2); fs('#52c581',2.5,'#257449'); txt('Owned',-134 + ow / 2,-CH / 2 + 10 + f / 2,f,'#ffffff','center',700); }
      if (locked) { rr(-140,-CH / 2,280,CH,24); fs('rgba(255,248,240,.45)',0); }
      ctx.restore();
    });
    if (clip) { ctx.restore(); drawShopScroll(); }
    if (shut) drawLockNote(mkShop, 563);
    drawParts();
  },
  // Café tab: what the café looks like now, what the next makeover looks like, and what it brings
  drawCafeTab() {
    if (!shopUsable(mkShop)) mkShop = townUps || 'bakery';
    const id = mkShop, u = UPS.find(q => q.id === mkId(id)), lv = save.up[u.id] || 0, bak = id === 'bakery';
    const mini = (t, x, y, width) => {
      const height = width * 0.67;
      ctx.save(); rr(x - width / 2, y - height / 2, width, height, 22); ctx.clip();
      blit(bak ? storeMini(t, frontLook()) : shopMini(id, t), x, y, 300, bak ? 200 : 230, width / 298); // the café's own shop front pieces on both makeovers (Jared, Dec 19: the upgrades in the previews)
      ctx.restore();
      rr(x - width / 2, y - height / 2, width, height, 22); fs(null, 4, '#c98b6a');
    };
    const more = t => (bak ? CAFE[t].more : t);
    if (!townUps && mkOpen().length > 1) [[-1, 70], [1, 930]].forEach(([d, x]) => { const k = bS('mk' + d).v; ctx.save(); ctx.translate(x, MK_PICY); ctx.scale(k, k); circ(0, 0, 34, glow(0, 0, 34, '#7fd6c2'), 4, '#2c6f62'); ctx.beginPath(); ctx.moveTo(-8 * d, -13); ctx.lineTo(10 * d, 0); ctx.lineTo(-8 * d, 13); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); });
    const receipt = makeoverReceipt && makeoverReceipt.id === id && T < makeoverReceipt.until;
    if (lv >= u.max) {
      mini(lv, 500, 380, 300);
      txt(tierName(id, lv) + (receipt ? '!' : ''), 500, 246, 34, '#ff5a7a', 'center', 700, true, '#8a3a2e');
      txt('The best in town! +' + more(lv) + ' customers every day', 500, 526, 24, INK, 'center', 700);
      return;
    }
    const cost = u.cost[lv], can = save.coins >= cost, k = bS('makeover').v;
    // under the shop pills (STYLE-GUIDE 4.1), SP gaps top to bottom: "Now / Next" and the name on one line above each
    // picture, the pictures (224 wide), what it brings and its guests, the price button, and the stars under it
    const Y = SHOP_GRID_TOP, label = (x, tag, name, col) => { ctx.font = `700 26px ${FONT}`; const nw = ctx.measureText(name).width; ctx.font = `700 ${TY.min}px ${FONT}`; const tw = ctx.measureText(tag).width, x0 = x - (tw + SP.s + nw) / 2;
      txt(tag, x0, MK_NAMEY, TY.min, '#a07a6a', 'left', 700); txt(name, x0 + tw + SP.s, MK_NAMEY, 26, col, 'left', 700); };
    label(290, 'Now', tierName(id, lv), INK); label(710, 'Next', tierName(id, lv + 1), '#ff5a7a');
    mini(lv, 290, MK_PICY, 224);
    mini(lv + 1, 710, MK_PICY, 224);
    // arrow between them
    ctx.save(); ctx.translate(0, MK_PICY - 318); ctx.beginPath(); ctx.moveTo(470, 300); ctx.lineTo(510, 300); ctx.lineTo(510, 286); ctx.lineTo(540, 318); ctx.lineTo(510, 350); ctx.lineTo(510, 336); ctx.lineTo(470, 336); ctx.closePath(); fs('#ffc23d', 4, '#9a6a0a'); ctx.restore();
    // what it brings: more customers each day
    const m = more(lv + 1) - more(lv), total = 3 + more(lv + 1);
    const by = MK_PICY + 75 + SP.m + 12;
    if (receipt) fittedLabel(makeoverReceipt.text, 500, by, 500, 28, '#237049');
    else txt(`Brings ${m} more customer${m > 1 ? 's' : ''} every day`, 500, by, 24, INK, 'center', 700);
    for (let i = 0; i < total; i++) { const kd = KINDS[i % KINDS.length], x = 500 - (total - 1) * 17 + i * 34; drawCritter({ kind: kd.kind, col: kd.cols[0], acc: 'none', mood: 'happy', blink: 0 }, x, by + 32, 12); }
    ctx.save(); ctx.translate(500, MAKEOVER_BUY_Y); ctx.scale(k, k); button(0, 0, 260, 66, can ? '#ffc23d' : '#e0d4cc'); coinIcon(-62, -3, 18); txt(String(cost), 14, -3, 32, '#ffffff', 'center', 700, true, can ? '#9a6a0a' : '#a89890'); ctx.restore();
    for (let d = 0; d < u.max; d++) starIcon(500 - (u.max - 1) * 26 + d * 52, MAKEOVER_BUY_Y + 33 + SP.s + 14, 14, d < lv); // the makeover stars, under the price as before
  },
  down(p) {
    const shut = !townUps && !isOpen(mkShop);
    if (shopTab===1 && !shut && inBox(p.s,DECOR_ROW[1][0],563,DECOR_ROW[1][1] + SP.s,86)) {navReturn='shop';go('boutique');return true;}
    if (shopTab===1 && !shut && inBox(p.s,DECOR_ROW[2][0],563,DECOR_ROW[2][1] + SP.s,86)) {openFronts('shop');return true;}
    if (shopTab===1 && !shut && inBox(p.s,DECOR_ROW[0][0],563,DECOR_ROW[0][1] + SP.s,86)) {if (!myCafeShops().includes(mkShop)) {navReturn='shop';go('studio');return true;} myCafe.shop = mkShop; myCafe.tab = 'decor'; myDeco.sec = 'colours'; myDeco.page = 0; myCafe.from = 'shop'; shopPop = true; go('mycafe');return true;} // a café not open yet (not in My Café) still gets the studio
    for (const t of SHOP_TABS) if (inBox(p.s, shopTabX(t), HDR.y, shopTabW(), 88)) { pressBtn('tab' + t[0]); shopTab = t[0]; return true; }
    if (shopTab === 4) return wardDown(p.s, 'shop', p);
    // A locked shop can be picked too: its cards show Locked and the note says how to open it.
    { const pi = mkPillAt(p.s); if (pi) { if (pi === 'more') { pillPage++; mkShop = pillRow()[0]; bS('pillmore').kick(-5); sfx.pop(); } else { mkShop = pi; bS('pill' + pi).kick(isOpen(pi) ? -5 : -4); if (isOpen(pi)) sfx.pop(); else sfx.no(); } return true; } }
    if (shopTab === 2) {
      if (!townUps && mkOpen().length > 1) for (const [d, x] of [[-1, 70], [1, 930]]) if (dist(p.s.x, p.s.y, x, MK_PICY) < 48) { const L = mkOpen(), i = Math.max(0, L.indexOf(mkShop)); mkShop = L[(i + d + L.length) % L.length]; bS('mk' + d).kick(-5); sfx.pop(); return true; }
      const u = UPS.find(q => q.id === mkId(mkShop)), lv = save.up[u.id] || 0;
      if (lv < u.max && (inBox(p.s, 500, MAKEOVER_BUY_Y, 300, 88) || inBox(p.s, 710, MK_PICY, 260, 174))) {
        if (canBuy(u)) { const id = mkShop; askBuy({ name: tierName(id, lv + 1), cost: u.cost[lv], line: 'Your café gets its new look', sub: 'Makeover ' + (lv + 1) + ' of ' + u.max, box: true, pic: (x, y) => { const w = 168, h = 112, bak = id === 'bakery'; ctx.save(); rr(x - w / 2, y - h / 2, w, h, 16); ctx.clip(); blit(bak ? storeMini(lv + 1, frontLook()) : shopMini(id, lv + 1), x, y, 300, bak ? 200 : 230, w / 298); ctx.restore(); rr(x - w / 2, y - h / 2, w, h, 16); fs(null, 3, '#c98b6a'); },
          yes: () => { if ((save.up[u.id] || 0) !== lv || !canBuy(u) || !buyTier(u, lv)) return; award('makeover'); if (save.up.cafe >= 3) award('grand'); bgCache.clear(); bS('makeover').kick(6); sfx.fanfare(); buzz(30); burst(710, 300, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 420, size: 13, life: 1.6 }); makeoverReceipt = { id, text: tierName(id, lv + 1) + '!', until: T + 1.6 }; } }); }
        else { bS('makeover').kick(-4); sfx.no(); }
        return true;
      }
      return false;
    }
    // a list that scrolls: a press in it starts a drag, and a card is tapped when the finger lifts without moving
    if (shopLong()) { const v = shopView(); if (p.s.y < v.t || p.s.y > v.b) return false; SHOP_SC.drag = { id: p.id, y0: SHOP_SC.y, moved: false, base: 0 }; SHOP_SC.v = 0; return true; }
    return shopCardTap(p.s);
  },
  move(p) {
    const d = SHOP_SC.drag; if (!d || d.id !== p.id) return;
    const dy = p.s.y - p.s0.y;
    if (!d.moved && Math.abs(dy) > 12) { d.moved = true; d.base = dy; }
    if (!d.moved) return;
    const max = shopMax(); let y = d.y0 - (dy - d.base);
    if (y < 0) y *= 0.35; else if (y > max) y = max + (y - max) * 0.35; // a soft stretch past either end
    SHOP_SC.y = y;
  },
  up(p) {
    const d = SHOP_SC.drag; if (!d || d.id !== p.id) return; SHOP_SC.drag = null;
    if (d.moved) SHOP_SC.v = clamp(-(p.vy || 0) / SC, -3000, 3000); else shopCardTap(p.s0 || p.s);
  },
  hint() {
    if (shopTab === 4) return wardHint('shop');
    if (shopTab === 2 && canBuy(UPS.find(q => q.id === mkId(mkShop)))) { showHint({ type: 'tap', x: 500, y: MAKEOVER_BUY_Y }); return; }
    const list = tabUps(), i = list.findIndex(canBuy);
    if (i < 0 && !townUps) { const o = SHOP_LIST.findIndex(id => id !== mkShop && shopHasBuy(id, shopTab)); if (o >= 0) { showHint({ type: 'tap', x: mkPillX(o), y: SHOP_PILLY }); return; } }
    if (i < 0 && UPS.some(u => inScope(u) && canBuy(u))) { const t = SHOP_TABS.find(q => q[0] !== shopTab && UPS.some(u => u.tab === q[0] && inScope(u) && canBuy(u))); showHint({ type: 'tap', x: shopTabX(t), y: HDR.y }); return; }
    if (shopTab === 2) return; shopShow(Math.max(0, i)); const c = shopPos(Math.max(0, i)); showHint({ type: 'tap', x: c.x + 46 * c.k, y: c.y + 38 * c.k });
  }
};
// a tap on a card (on the Kitchen, Guests and Decor tabs): buy its next level, or say why not
function shopCardTap(s) {
    const list = tabUps(), K = shopCardK();
    for (let i = 0; i < list.length; i++) {
      const u = list[i], c = shopPos(i);
      if (shopSeen(i, true) && inBox(s, c.x, c.y, 284 * K, shopCardH() * K)) {
        if (upLocked(u)) { bS('u' + u.id).kick(-4); sfx.no(); popup(c.x, c.y - 60, 'Locked', '#ffffff', 26); return true; }
        const lv = upNow(u);
        if (canBuy(u)) askBuyUp(u, lv, () => { if (!buyTier(u, lv)) return; const c = shopPos(i); if (u.tab !== 1) award('upgrade'); if (u.tab === 1 && ['bunting', 'plants', 'lights', 'wallpaper'].every(k => upLv(k, u.shop))) award('decorator'); if (u.tab === 1) bgCache.clear(); bS('u' + u.id).kick(6); sfx.buy(); buzz(20); burst(c.x, c.y, 24, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#4fcf7a'], speed: 360, g: 300, size: 12 }); });
        else { bS('u' + u.id).kick(-4); sfx.no(); }
        return true;
      }
    }
    return false;
}
addEventListener('wheel', e => { if (screenName !== 'shop' || ![0, 1, 3].includes(shopTab) || !shopLong()) return;
  SHOP_SC.y = clamp(SHOP_SC.y + (e.deltaMode ? e.deltaY * 40 : e.deltaY) / SC, 0, shopMax()); SHOP_SC.v = 0; }, { passive: true });

/* ---------- Food Street: every shop on one strip you swipe through ---------- */
// The five campaign shops come first, then the eight town kitchens. Kids mode and
// Free Kitchen keep just the five, so they never need to scroll.
// 200 apart: the cards' 184-wide tap areas keep 16 units (8 CSS px on a 568x320 phone) between them.
const STREET_STEP = 200;
// Visible stage edges inside the safe area; wide phones fit a sixth card on a page.
const streetL = () => VX0 + safe.l / SC, streetR = () => VX1 - safe.r / SC;
const streetPer = () => Math.max(5, Math.floor((streetR() - streetL() - 40) / STREET_STEP));
// Kids mode keeps the five first shops; Free Kitchen and Food Street show all thirteen.
const streetIds = () => isKids() ? SHOP_LIST.slice() : SHOP_LIST.concat(stalls.map((_, i) => districtId(i)));
const street = { x: 0, to: 0, drag: null };
const streetMax = () => Math.max(0, (streetIds().length - streetPer()) * STREET_STEP);
// Page stops: one per page of cards, and the last stop lines the final card up on the right.
function streetStops() { const m = streetMax(), a = []; for (let x = 0; x < m; x += streetPer() * STREET_STEP) a.push(x); a.push(m); return a; }
const streetPageOf = x => { const s = streetStops(); let k = 0; s.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(s[k] - x)) k = i; }); return k; };
function streetGoPage(k) { const s = streetStops(); street.to = s[clamp(k, 0, s.length - 1)]; }
function streetShow(id) { const i = streetIds().indexOf(id); if (i < 0) return; const s = streetStops(); street.to = street.x = s.find(v => i * STREET_STEP >= v && i * STREET_STEP < v + streetPer() * STREET_STEP) ?? s[s.length - 1]; }
// A page of cards sits centred in the visible width, as Food Street always did.
const townPos = i => ({ x: (streetIds().length > 5 ? streetL() + (streetR() - streetL() - streetPer() * STREET_STEP) / 2 + STREET_STEP / 2 : 500 - 2 * STREET_STEP) + i * STREET_STEP - street.x, y: 300 });
// Free Kitchen's Recipe book button is the header row's top-right button: its right edge lines up with
// where the round corner buttons end (HUD_M inside the safe area).
const freeBookX = () => hdrRight() - 114;
let townFree = false; // Food Street opened from the Free Kitchen button: every shop is open to play in, no coins needed
function streetBackground() {
  bgLayer('town' + (xmas() ? 'x' : ''), () => {
    ctx.fillStyle = vgrad(VY0, 470, '#8fd6ff', '#e8f8ff'); ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 480 - VY0);
    [[120, 70, 0.9], [880, 60, 1.1], [812, 182, 0.6]].forEach(c => { ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[2]); [[0, 0, 30], [32, -10, 36], [66, 2, 28]].forEach(p => circ(p[0], p[1], p[2], '#ffffff', 0)); ctx.restore(); }); // the third cloud sits right of the level pill, not under it
    // rolling hills and round trees behind the shops
    const hill = (y, amp, per, ph, col) => { ctx.beginPath(); ctx.moveTo(VX0 - 2, 450); for (let x = VX0 - 2; x <= VX1 + 2; x += 10) ctx.lineTo(x, y - Math.sin(x / per + ph) * amp - Math.sin(x / (per * 0.43) + ph * 2) * amp * 0.35); ctx.lineTo(VX1 + 2, 450); ctx.closePath(); fs(col, 0); };
    hill(372, 26, 150, 1, '#c8ecb0'); [[90, 352], [360, 338], [640, 346], [930, 336]].forEach(([x, y]) => { rr(x - 5, y, 10, 40, 4); fs('#b98a6a', 0); circ(x, y - 6, 26, glow(x, y - 6, 26, '#8fd67a'), 0); gloss(x - 9, y - 16, 8, 5, 0.35); });
    hill(398, 16, 110, 3, '#a9de8e');
    ctx.fillStyle = vgrad(440, VY1, '#d3ccd8', '#aea5b6'); ctx.fillRect(VX0 - 2, 440, VX1 - VX0 + 4, VY1 - 440 + 2); line(VX0, 442, VX1, 442, 5, '#9a90a4'); line(VX0, 447, VX1, 447, 2, 'rgba(255,255,255,.5)');
    for (let x = Math.floor(VX0 / 90) * 90; x < VX1; x += 90) line(x, 450, x - 40, VY1, 2, 'rgba(255,255,255,.35)');
  });
  drawSeasonFx(VX0, VY0, VX1 - VX0, VY1 - VY0, 40, 2.6);
}
function streetCard(id, open) {
  // each shop sits on its own sticker card
  blit(sprite('townCard' + (open ? 1 : 0), 210, 220, (cx, cy) => { softShadow(cx - 88, cy - 89, 176, 178, 24, 12, 6, 0.25, 4); rr(cx - 88, cy - 89, 176, 178, 24); fs(vgrad(cy - 89, cy + 89, '#ffffff', open ? '#fff1e4' : '#f1e9e4'), 4, open ? '#c98b6a' : '#cdbdb2'); stitch(cx - 81, cy - 82, 162, 164, 19, 'rgba(201,139,106,.35)', 2); }), 0, 15, 210, 220);
  ctx.save(); rr(-78, -64, 156, 118, 16); ctx.clip(); if (!open) ctx.globalAlpha = 0.5; blit(shopMini(id), 0, -4, 300, 230, 0.6); ctx.globalAlpha = 1; ctx.restore();
  rr(-78, -64, 156, 118, 16); fs(null, 3, open ? 'rgba(201,139,106,.7)' : '#d8c8c0');
  if (!open) lockIcon(0, -6, 1.1);
}
// The header standard (STYLE-GUIDE 4.1): the title in the middle of the header row, the coins beside Home,
// and the chef's rank centred on the first row under the header.
function streetHeader() {
  if (!opening || T-opening.start >= 2.4) menuTitle('Food Street');
  menuCoins(); drawRankBadge(HDR.row2);
}
// Town kitchens open with coins straight from their card, like the Food Street shops.
// All 13 shops open in one line down Food Street: the first five, then the eight kitchens after
// Burger Bar. Each takes coins and 9 stars in the shop before it. Whatever is already open stays open.
const OPEN_STARS = 9;
const KITCHEN_COST = [1600, 2000, 2400, 2800, 3200, 3600, 4000, 4400];
const streetOrder = () => SHOP_LIST.concat(TOWN_IDS);
function starGate(id) {
  const n = streetOrder().indexOf(id);
  if (n <= 0) return { prev: null, prevOpen: true, need: 0 };
  const prev = streetOrder()[n - 1];
  return { prev, prevOpen: isOpen(prev), need: Math.max(0, OPEN_STARS - shopStars(prev)) };
}
const shopCost = id => SHOPS[id]?.district ? KITCHEN_COST[SHOPS[id].index] : SHOP_COST[id];
const isOpen = id => SHOPS[id]?.district ? townOpen(SHOPS[id].index + 5) : !!save.open[id];
// the next shop and next kitchen the player can buy right now
const openableNow = () => SHOP_LIST.concat(isKids() ? [] : TOWN_IDS).filter(id => { const g = starGate(id); return !isOpen(id) && g.prevOpen && !g.need && save.coins >= shopCost(id); });
// A locked shop: the opening price, muted, where an open shop shows its stars, and the
// reason on one greyed plate in the button's place (the same look as a locked Challenge).
function lockedCard(id, gate) {
  const cost = String(shopCost(id)); ctx.font = `700 ${TY.min}px ${FONT}`; const cw = ctx.measureText(cost).width;
  ctx.save(); ctx.globalAlpha = 0.55; coinIcon(-cw / 2 - 6, 79, 12); ctx.restore();
  txt(cost, 12, 80, TY.min, '#a89890', 'center', 700);
  // the reason on two lines, TY.min, on a plate as wide as the card's inside: the same size on every locked card
  // ("in Dumpling Den", the longest, is 160 wide)
  lockPlate(-86, 103, 172, 66, 24);
  if (!gate.prevOpen) txt('Unlock after', 0, 123, TY.min, '#826358', 'center', 600);
  else { txt(`Earn ${gate.need} more`, -10, 123, TY.min, '#826358', 'center', 600); ctx.font = `600 ${TY.min}px ${FONT}`; starIcon(ctx.measureText(`Earn ${gate.need} more`).width / 2 + 2, 122, 10, true); }
  fittedLabel((gate.prevOpen ? 'in ' : '') + SHOP_NAME(gate.prev), 0, 149, 164, TY.min, '#826358');
}
function openTownShop(n, q) {
  const cost = shopCost(districtId(n)), gate = starGate(districtId(n));
  if (!gate.prevOpen || gate.need) { sfx.no(); popup(q.x, q.y - 120, gate.prevOpen ? `Earn ${gate.need} more stars in ${SHOP_NAME(gate.prev)}` : `Open ${SHOP_NAME(gate.prev)} first`, '#ffffff', 22); return; }
  if (save.coins < cost) { sfx.no(); popup(q.x, q.y - 120, `Need ${cost - save.coins} more coins`, '#ffffff', 22); return; }
  if (!villageWrite({ ...village(), buildings: { ...village().buildings, [n + 5]: true } }, -cost)) { sfx.no(); return; }
  sfx.fanfare(); spriteCache.clear(); bgCache.clear();
  burst(q.x, q.y, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 420, size: 13, life: 1.6 }); opening = { id: districtId(n), start: T };
}
let townQuick = false;
function openTownKitchen(n, quick) { districtReturn = n; townQuick = quick; go('plaza'); }
// Every open shop and kitchen has a Chef Challenge under its card, once level 5 is beaten.
// the Challenge button sits SP.m below the card's tap area (its own tap area is 88 tall)
const CHAL_DY = 225;
function chalButton(id) {
  const co = chalOpen(id), ck = bS('c' + id).v; ctx.save(); ctx.translate(0, CHAL_DY); ctx.scale(ck, ck);
  if (co) { button(0, 0, 166, 56, '#ff9a4a'); trophyIcon(-58, -2, 0.55); txt('Challenge', 14, -3, 24, '#ffffff', 'center', 700, true, '#9a4a0a'); }
  else { lockPlate(-83, -26, 166, 52, 24); lockIcon(-56, 0, 0.55); txt('Challenge', 14, -2, 24, '#826358', 'center', 700); }
  ctx.restore();
  if (co) { const b = (save.chal || {})[id] || 0; if (b) txt(`Best: ${b}`, 0, CHAL_DY + 48, TY.min, '#9a6a0a', 'center', 700); } else txt('Beat level 5', 0, CHAL_DY + 50, TY.min, INK, 'center', 600);
}
function chalTap(id, q) {
  bS('c' + id).kick(-5); buzz();
  if (chalOpen(id)) { sfx.pop(1.1); if (!SHOPS[id]?.district) curShop = id; later(0.15, () => { startChallenge(id); go('play', q.x, q.y + CHAL_DY); }); }
  else { sfx.no(); popup(q.x, q.y + CHAL_DY - 56, 'Beat level 5 first', '#ffffff', 22); }
  return true;
}
// "★ 45/60" under a card, centred as one group
// (y 80 keeps the line clear of the card's stitching)
function cardStars(st, total) { const t = st + '/' + total; ctx.font = `700 ${TY.min}px ${FONT}`; const w = ctx.measureText(t).width; starIcon(-w / 2 - 6, 79, 12, st > 0); txt(t, 10, 80, TY.min, INK, 'center', 700); }
// a mastered shop (zv_mastery.js): a gold "Master" pill where its stars were
function masterPill() { rr(-62, 66, 124, 28, 14); fs(vgrad(66, 94, '#fff0a0', '#f0b830'), 2.5, '#9a6a0a'); drawCrown(-38, 80, 0.2); txt('Master', 12, 81, TY.min, '#7a4a00', 'center', 700); }
function drawStreetCard(id, i) {
  const p = townPos(i);
  if (p.x < VX0 - 100 || p.x > VX1 + 100) return;
  const k = bS('t' + id).v, d = SHOPS[id]?.district;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
  if (d && !townFree) {
    const n = SHOPS[id].index, open = townOpen(n + 5);
    streetCard(id, open);
    if (open) {
      const st = shopStars(id); if (mastered(id)) masterPill(); else cardStars(st, districtCount * 3);
      button(0, 136, 144, 58, '#4fcf7a'); txt('Go!', 0, 133, 28, '#ffffff', 'center', 700, true, '#1f7a3e');
      chalButton(id);
    } else if (starGate(id).prevOpen && !starGate(id).need) { const cost = shopCost(id), can = save.coins >= cost; txt('Open for', 0, 80, TY.min, '#8a5a4a', 'center', 600); button(0, 136, 144, 58, can ? '#ffc23d' : '#e0d4cc'); coinIcon(-34, 133, 14); txt(String(cost), 16, 133, 26, '#ffffff', 'center', 700, true, can ? '#9a6a0a' : '#a89890'); }
    else lockedCard(id, starGate(id));
    ctx.restore(); return;
  }
  const open = townFree || save.open[id], prevOpen = i === 0 || save.open[SHOP_LIST[i - 1]];
  streetCard(id, open);
  if (townFree) {
    // Show a sample dish in the space used for progress in story mode.
    const g = SHOPS[id];
    line(-60,74,-31,74,2,'#ddb594'); line(31,74,60,74,2,'#ddb594');
    if (id === 'bakery') drawCupcake({state:'baked',frost:'straw',spr:true},0,79,0.27);
    else if (d) { const saved = P; P = { g }; try { g.draw({k:'g',choice:g.choices[0].id,tops:g.tops.slice(0,2).map(t=>t.id),cooked:true},0,92,0.38); } finally { P = saved; } }
    else g.draw({k:'g',choice:g.choices[0].id,tops:g.tops.slice(0,2).map(t=>t.id),cooked:true},0,id==='pizza'?79:id==='pasta'?84:89,id==='pizza'?0.43:0.33);
    button(0, 128, 150, 64, '#ff8fb3'); heartPath(-40, 128, 12); fs('#ffffff', 0); txt('Play!', 12, 125, 28, '#ffffff', 'center', 700, true, '#9a2a4a'); }
  else if (open) { const st = shopStars(id); if (mastered(id)) masterPill(); else cardStars(st, LEVEL_N * 3); button(0, 136, 144, 58, '#4fcf7a'); txt('Go!', 0, 133, 28, '#ffffff', 'center', 700, true, '#1f7a3e');
    chalButton(id); }
  else if (prevOpen && !starGate(id).need) { const can = save.coins >= SHOP_COST[id]; txt('Open for', 0, 80, TY.min, '#8a5a4a', 'center', 600); button(0, 136, 144, 58, can ? '#ffc23d' : '#e0d4cc'); coinIcon(-34, 133, 14); txt(String(SHOP_COST[id]), 16, 133, 26, '#ffffff', 'center', 700, true, can ? '#9a6a0a' : '#a89890'); }
  else lockedCard(id, starGate(id));
  ctx.restore();
}
// A tap lands when the finger lifts without sliding the strip.
function streetTap(s) {
  const ids = streetIds();
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i], q = townPos(i);
    if (q.x < VX0 - 90 || q.x > VX1 + 90) continue;
    if (SHOPS[id]?.district && !townFree) {
      const n = SHOPS[id].index;
      if (townOpen(n + 5) && inBox(s, q.x, q.y + CHAL_DY, 176, 88)) return chalTap(id, q);
      if (inBox(s, q.x, q.y + 40, 184, 250)) { bS('t' + id).kick(-5); buzz();
        if (townOpen(n + 5)) { sfx.pop(1.1); later(0.15, () => openTownKitchen(n, false)); } else openTownShop(n, q);
        return true; }
      continue;
    }
    if (!townFree && save.open[id] && inBox(s, q.x, q.y + CHAL_DY, 176, 88)) return chalTap(id, q);
    if (inBox(s, q.x, q.y + 40, 184, 250)) {
      bS('t' + id).kick(-5); buzz();
      if (townFree) { sfx.pop(1.1); later(0.15, () => { startFree(id); go('play', q.x, q.y); }); return true; }
      if (save.open[id]) { sfx.pop(1.1); curShop = id; save.shop = id; persist(); later(0.15, () => go('map')); return true; }
      const gate = starGate(id), prevOpen = gate.prevOpen;
      if (gate.need) { sfx.no(); popup(q.x, q.y - 120, `Earn ${gate.need} more stars in ${SHOP_NAME(gate.prev)}`, '#ffffff', 22); return true; }
      if (prevOpen && save.coins >= SHOP_COST[id]) {
        save.coins -= SHOP_COST[id]; save.open[id] = true; persist(); sfx.fanfare(); award('open_' + id); if (SHOP_LIST.every(s => save.open[s])) award('street_star');
        burst(q.x, q.y, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 420, size: 13, life: 1.6 }); opening={id,start:T}; if(!S().reduceMotion) for (const x of [122,878]) burst(x,168,26,{shape:'star',colors:CONFETTI,speed:270,g:170,size:14,life:1.4});
      } else { sfx.no(); if (prevOpen) popup(q.x, q.y - 120, `Need ${SHOP_COST[id] - save.coins} more coins`, '#ffffff', 22); }
      return true;
    }
  }
  return false;
}
screens.town = {
  enter() { Snd.setMood('menu'); checkRanks(); street.drag = null; street.x = street.to = clamp(street.to, 0, streetMax()); },
  update(dt) {
    streetIds().forEach(id => { bS('t' + id).update(dt); bS('c' + id).update(dt); });
    if (!street.drag?.moved) street.x += (street.to - street.x) * Math.min(1, dt * (S().reduceMotion ? 30 : 11));
  },
  draw() {
    streetBackground();
    if (townFree) { cafeButton(freeBookX(), HDR.y, 218, 'Recipe book', '#9c6db8', HDR.h + 8); menuTitle('Free Kitchen', '#ff5a7a', (x, y) => { heartPath(x, y + 2, 14); fs('#ff7aa0', 2.5, '#9a1a3a'); }); }
    else streetHeader();
    streetIds().forEach(drawStreetCard);
    openingRibbon(); drawParts();
  },
  down(p) {
    if (townFree && inBox(p.s, freeBookX(), HDR.y, 228, 88)) {openRecipes('town'); return true;}
    street.drag = { id: p.id, x0: street.x, moved: false };
    return true;
  },
  move(p) {
    const d = street.drag; if (!d || d.id !== p.id) return;
    const dx = p.s.x - p.s0.x;
    if (!d.moved && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(p.s.y - p.s0.y)) { d.moved = true; d.base = dx; }
    if (!d.moved) return;
    const m = streetMax(); let x = d.x0 - (dx - d.base);
    if (x < 0) x *= 0.35; else if (x > m) x = m + (x - m) * 0.35; // a soft stretch past either end
    street.x = x;
  },
  up(p) {
    const d = street.drag; if (!d || d.id !== p.id) return; street.drag = null;
    if (!d.moved) { if (!streetTap(p.s0)) tapRipple(p.x, p.y); return; }
    const start = streetPageOf(d.x0), v = p.vx / SC; // stage units per second
    let k = streetPageOf(street.x);
    if (v < -350 && k <= start) k = start + 1; else if (v > 350 && k >= start) k = start - 1;
    streetGoPage(k); if (k !== start) sfx.whoosh();
  },
  hint() { const ids = streetIds(), i = ids.findIndex(id => SHOPS[id]?.district ? !townOpen(SHOPS[id].index + 5) : !save.open[id]); const q = townPos(i < 0 ? 0 : i); if (q.x > VX0 && q.x < VX1) showHint({ type: 'tap', x: q.x, y: q.y + 160 }); }
};

/* ---------- sticker book ---------- */
const stkPos = i => {
  const col = i % 6, count = Math.min(6, STICKERS.length - i + col);
  return { x: 500 + (col - (count - 1) / 2) * 140, y: 184 + Math.floor((i % 30) / 6) * 94 };
};
let stkPage = 0; const stkPages = () => Math.ceil(STICKERS.length / 30) + 2, onPage = i => ((i / 30) | 0) === stkPage; // the last two pages are Chef records
const recordsPage = () => stkPage >= stkPages() - 2;
let stkTip = null;
screens.book = {
  enter() { Snd.setMood('menu'); save.newSticker = false; persist(); stkTip = null; },
  update(dt) { STICKERS.forEach(st => bS('s' + st.id).update(dt)); if (stkTip) { stkTip.t += dt; if (stkTip.t > 2.2) stkTip = null; } },
  draw() {
    drawMapBg(false);
    const got = STICKERS.filter(st => save.stickers[st.id]).length;
    if (recordsPage()) menuTitle('Chef records', '#8a5ae0'); else menuTitle('Sticker Book', '#8a5ae0', null, [`${got}/${STICKERS.length}`, 84]);
    if (recordsPage()) { if (stkPage === stkPages() - 1) drawTownRecords(); else drawRecords(); }
    STICKERS.forEach((st, i) => { if (recordsPage() || !onPage(i)) return; const p = stkPos(i), on = !!save.stickers[st.id], k = bS('s' + st.id).v; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(on ? ((i * 37) % 11 - 5) * 0.025 : 0); ctx.scale(k, k); blit(stickerSprite(st, on), 0, 0, 120, 120, 0.8); ctx.restore(); });
    if (stkPages() > 1) { [[-1, 52], [1, 948]].forEach(([d, x]) => { const can = stkPage + d >= 0 && stkPage + d < stkPages(), k = bS('pg' + d).v; ctx.save(); ctx.translate(x, 372); ctx.scale(k, k);
        roundBtn(34, can ? '#c3a2f2' : '#e8dcd4'); ctx.beginPath(); ctx.moveTo(-8 * d, -13); ctx.lineTo(10 * d, 0); ctx.lineTo(-8 * d, 13); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); });
      for (let i = 0; i < stkPages(); i++) circ(500 + (i - (stkPages() - 1) / 2) * 18, HDR.bot + 14, 6, i === stkPage ? '#8a5ae0' : '#e0d0f0', 2, '#6a4aa8'); }
    if (stkTip) {
      const st = stkTip.st, on = !!save.stickers[st.id], label = on ? st.name : st.how;
      // Use the title area so the description never obscures a sticker.
      ctx.save(); ctx.globalAlpha = Math.min(1, (2.2 - stkTip.t) * 4);
      rr(190, HDR.y - 33, 620, 66, 32); fs(on ? '#ac3a61' : '#765241', 3, '#fff5dc');
      fittedLabel(label, 500, HDR.y, 574, TY.body, '#ffffff'); ctx.restore();
    }
    drawParts();
  },
  down(p) {
    if (stkPages() > 1) for (const [d, x] of [[-1, 52], [1, 948]]) if (dist(p.s.x, p.s.y, x, 372) < 48) { bS('pg' + d).kick(-5); if (stkPage + d >= 0 && stkPage + d < stkPages()) { stkPage += d; stkTip = null; sfx.paper ? sfx.paper() : sfx.pop(); } else sfx.no(); return true; }
    for (let i = 0; i < STICKERS.length; i++) { if (recordsPage() || !onPage(i)) continue; const q = stkPos(i); if (dist(p.s.x, p.s.y, q.x, q.y) < 47) { const st = STICKERS[i]; bS('s' + st.id).kick(save.stickers[st.id] ? 5 : -3); stkTip = { st, i, t: 0 }; if (save.stickers[st.id]) sfx.pop(1.2); else sfx.tap(i); return true; } } return false; },
  hint() { const i = STICKERS.findIndex(st => save.stickers[st.id]); const q = stkPos(Math.max(0, i)); showHint({ type: 'tap', x: q.x, y: q.y }); }
};

/* ---------- the café ---------- */
screens.play = {
  enter() { Snd.setMood(relaxed() ? 'calm' : 'rush'); },
  ids: ['b0', 'b1', 'b2', 'b3', 'oven', 'bowl', 'oranges', 'juicer', 'shelf', 'hold', 'trash', 'spr', 'cherry', 'coins', 'dispstraw', 'dispchoc', 'dispvanilla', 'tray0', 'tray1', 'tray2', 'tray3', 'tray4', 'side0', 'side1', 'gbase', 'gch0', 'gch1', 'gch2', 'gtop0', 'gtop1', 'gtop2', 'gtop3', 'gtop4', 'go', 'ingflour', 'ingegg', 'ingsugar', 'ingmilk', 'ingchips'],
  update(dt) {
    if (!P) return;
    this.ids.forEach(id => stS(id).update(dt));
    if (P.intro) { P.introT += dt; return; }
    if (P.result) { P.result.t += dt; return; }
    if (P.paused) return;
    P.t += dt;
    const focus = P.orderFocus;
    if (focus && (P.t >= focus.until || focus.c.state !== 'wait' || focus.it.done || focus.it.pending)) P.orderFocus = null;
    if (P.free) updateFree(dt);
    else if (!P.ended) {
      const present = P.slots.filter(Boolean).length;
      if (P.spawned < P.sp.n && (P.t >= P.nextSpawn || present === 0) && P.t > 0.6) { if (spawnCustomer()) P.nextSpawn = P.t + P.sp.gap * (relaxed() ? 1.35 : rnd(0.8, 1.2)); }
    }
    updateCustomers(dt); updatePin(); updateCooking(dt); if (!P.cs) initSides(); updateSides(dt);
    // steam from the oven while something bakes
    if (P.oven.some(o => o && o.st === 'bake') && (!P.g || P.g.cooker === 'oven') && !S().reduceMotion && Math.random() < dt * 2.5) { const L = CL(); burst(L.oven.x + rnd(-50, 50), L.oven.y - 92, 1, { shape: 'smoke', color: '#ffffff', speed: 25, g: -60, size: 10, life: 1.1, angle: -Math.PI / 2, spread: 0.5 }); }
    for (let i = P.flyers.length - 1; i >= 0; i--) { const f = P.flyers[i]; f.t += dt; if (f.t >= f.dur) { P.flyers.splice(i, 1); if (f.done) f.done(); } }
    if (P.chal) chalUpdate();
    if (!P.free && !P.ended && P.spawned >= P.sp.n && P.slots.every(s => !s) && !P.flyers.length) { scheduleFinish(0.8); }
    P.idle = T - lastInteract;
    if (P.hintT > 0) P.hintT -= dt;
    if (!S().reduceMotion && P.idle > 12 && Math.floor(P.idle / 4) !== Math.floor((P.idle - dt) / 4)) hudSpring('help').kick(-3);
  },
  draw() {
    if (!P) return;
    BTN_LBL = false; // the kitchen's own outlined text keeps its look; the cards over it follow the button style
    const L = CL();
    drawWallBg(); luxeLive('sky'); if (season()) { ctx.save(); rr(392, 60, 216, 150, 18); ctx.clip(); drawSeasonFx(392, 60, 216, 150, 26, 2.4); ctx.restore(); } drawSeasonSill(); drawDecor(); drawLamps(); furnishings(false); shopPet(); luxeLive('wall');
    for (const c of P.slots) if (c) { const hop = c.hop < 1 ? -Math.sin(c.hop * Math.PI) * 22 : 0, bob = S().reduceMotion ? 0 : Math.sin(T * 2 + c.arr) * 2; drawCritter(c, c.x, c.y + hop + bob, c.r, c.sq.v); guestBadge(c); if (c.twin) drawCritter({ ...c, acc: 'none', vip: false, critic: false, arr: c.arr + 7 }, c.x + (L.spots[c.slot].x > 500 ? -1 : 1) * c.r * 0.8, c.y + c.r * 0.49 + hop * 0.7 - bob, c.r * 0.49, c.sq.v); if (c.state === 'eat') {
        drawEating(c);
        if (c.perfect && c.t<0.85) {
          const rise=S().reduceMotion?0:12*c.t;
          for (const dir of [-1,1]) heartIcon(c.x+dir*57,c.y-34-rise,9,true);
        }
      } }
    drawFrontBg(); furnishings(true); luxeLive('front');
    // happiness faces on the counter (Rush only): smiley -> straight face -> sad, and the ring empties as they wait
    if (!relaxed()) for (const c of P.slots) if (c && c.state === 'wait') { const f = clamp(c.pat / c.patMax, 0, 1), wob = f < 0.3 && !S().reduceMotion ? Math.sin(T * 14) * 2 : 0; drawMoodFace(c.x + wob, 336, f, 16); }
    const dim = (on, fn) => { if (!on) ctx.globalAlpha = 0.35; fn(); ctx.globalAlpha = 1; };
    contactShadow(L.oven, P.g?.cooker === 'grill' ? 95 : 100, 116);
    contactShadow(L.trash, 41, 42, L.KS);
    drawKitchenZones(L);
    if (P.g) drawStationsG(L, dim); else {
    if (has('spr')) contactShadow(L.spr, 41, 38, L.KS);
    if (has('cherry')) contactShadow(L.cherry, 33, 42, L.KS);
    // counter: toppings on the left, juice shelf and bin on the right
    dim(has('spr'), () => blit(sprinkleJarSprite(), L.spr.x, L.spr.y, 110, 120, 0.8 * L.KS * stS('spr').v)); if (!has('spr')) lockIcon(L.spr.x, L.spr.y, 0.8);
    dim(has('cherry'), () => blit(cherryBowlSprite(), L.cherry.x, L.cherry.y, 120, 100, 0.8 * L.KS * stS('cherry').v)); if (!has('cherry')) lockIcon(L.cherry.x, L.cherry.y - 4, 0.8);
    if (upLv('drinkSlot')) { ctx.save(); ctx.translate(L.shelf.x, L.shelf.y); ctx.scale(L.KS * stS('shelf').v, L.KS * stS('shelf').v); drawShelf(0, 0, !!P.shelf && !(P.drag && P.drag.src === 'shelf')); ctx.restore(); }
    blit(trashSprite(), L.trash.x, L.trash.y, 100, 120, 0.8 * L.KS * stS('trash').v);
    // oven
    const n = P.oven.length;
    blit(ovenSprite(), L.oven.x, L.oven.y, 220, 250, OVEN_K * (P.oven.some(Boolean) ? 1 : 1 + (stS('oven').v - 1) * 0.5));
    if (P.oven.some(o => o && o.st === 'bake')) ovenLight(L.oven);
    P.oven.forEach((o, i) => {
      const sp = ovenSlotPos(L, i, n);
      if (i === 0) line(L.oven.x - 62, sp.y + 3, L.oven.x + 62, sp.y + 3, 3, 'rgba(255,255,255,.22)');
      ell(sp.x, sp.y + 1, 22, 5, 'rgba(0,0,0,.28)', 0);
      if (!o || o.st === 'fly') return;
      drawCookingStage(o,sp);
      drawCookTimer(o, sp.x, sp.y - 53);
    });
    for (const id of ING) {
      const q = L.ing[id], on = ingOn(id);
      dim(on, () => counterItem(q, L.KS, stS('ing' + id).v, 0.86, 51, 42,
        () => blit(ingredientSprite(id), 0, 0, 100, 118)));
      if (!on) lockIcon(q.x, q.y, 0.8);
    }
    counterItem(L.bowl, L.KS, stS('bowl').v, 0.8, 47, 48, () => drawBowl(0, 0, P.bowl, 1));
    for (const [f, q] of Object.entries(L.disp)) {
      dim(has(f), () => counterItem(q, L.KS, stS('disp' + f).v, 0.78, 57, 33,
        () => blit(dispenserSprite(f), 0, 0, 120, 130)));
      if (!has(f)) lockIcon(q.x, q.y, 0.8);
    }
    drawPress(L, dim);
    P.trays.forEach((p, i) => {
      const pl = L.trays[i], k = stS('tray' + i).v, dragging = P.drag && P.drag.i === i;
      if (P.sel === i) selMark(pl.x, pl.y, k * L.KS * L.TK); blit(trayGlowSprite(P.sel === i), pl.x, pl.y, 140, 70, k * L.KS * L.TK);
      const preparing = p?.k === 'dough' && P.flyers.some(f => f.preparing === p);
      if (p && !p.arriving && !dragging && !preparing) drawTrayFood(p, pl.x, pl.y + TRAY_BASE, trayFoodScale(L) * Math.min(1.04, k));
      if (P.hintT > 0 && !dragging) drawTrayHint(p, pl, L);
    });
    }
    if (!P.cs) initSides(); drawSides(L, dim);
    drawHold(L);
    // the top bar goes under the order bubbles, so an order is never hidden
    steamOverPlates(L); drawPlayHud(); drawMilestone(); drawUndo();
    for (const c of P.slots) if (c && c.state !== 'enter') { drawBubble(c); if (c === P.pin) drawPin(c); }
    if (P.orderFocus && !P.drag) drawOrderDetails(P.orderFocus.it);
    // glow on the next useful thing
    // hints show only after the light-bulb button is tapped (for a few seconds)
    const sg = P.practice ? practiceStep() : P.hintT > 0 ? hintRing() : null;
    if (sg && !P.intro && !P.result && !P.paused && !P.drag) {
      const w = sg.w || sg.r * 2, h = sg.h || sg.r * 2;
      ctx.save(); rr(sg.x - w / 2, sg.y - h / 2, w, h, Math.min(26, w / 3));
      ctx.setLineDash([14, 9]); ctx.lineDashOffset = S().reduceMotion ? 0 : -T * 40;
      ctx.lineWidth = 7; ctx.strokeStyle = '#955226'; ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffe15b'; ctx.stroke(); ctx.restore();
    }
    if (P.drag) {
      const it = dragItem(P.drag);
      if (it) {
        // light up the bin and every customer who wants this
        const L = CL(), ob = overBin(P.drag), pul = S().reduceMotion ? 0 : Math.sin(T * 8) * 3;
        ctx.save(); ctx.setLineDash([12, 9]); ctx.lineDashOffset = -T * 40; ctx.lineWidth = 6;
        const cooking = P.drag.src === 'ingredient' || (P.drag.src === 'tray' && canLoadTray(P.trays[P.drag.i]));
        const slot = cooking ? dropSlot(P.drag) : -1;
        if (cooking) {
          ctx.strokeStyle = P.oven.every(Boolean) ? '#ff725b' : '#47c886';
          rr(L.oven.x - 96 * L.KX, L.oven.y - 112, 192 * L.KX, 224, 22); ctx.stroke();
          if (slot >= 0) {
            const sp = ovenSlotPos(L, slot, P.oven.length);
            ell(sp.x, sp.y - 6, sp.width * 0.42, 7, 'rgba(85,255,173,.22)', 2, '#79efb6');
          }
        }
        if (P.drag.src !== 'ingredient') {
          ctx.beginPath(); ctx.arc(L.trash.x, L.trash.y, 58 + pul + (ob ? 8 : 0), 0, TAU); ctx.strokeStyle = ob ? '#ff6a5a' : 'rgba(255,106,90,.6)'; ctx.stroke();
        }
        if (!cooking) for (const c of P.slots) if (c && c.state === 'wait' && findCustomerPeek(it, c)) { const over = dropCustomer(P.drag) === c; ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 14 + pul + (over ? 8 : 0), 0, TAU); ctx.strokeStyle = over ? '#4fcf7a' : 'rgba(79,207,122,.7)'; ctx.stroke(); }
        ctx.restore();
        if (slot >= 0) {
          const preview = cookerPreview(slot);
          const portion = P.drag.portion ?? trayPortion(P.trays[P.drag.i]);
          drawPortion({ ...portion, st: 'fly' }, preview.x, preview.y, preview.k, 0);
        } else if (P.drag.src === 'ingredient') drawPortion({ ...P.drag.portion, st: 'fly' }, P.drag.x, P.drag.y, 0.78, 0);
        else if (P.drag.src === 'tray') drawTrayFood(P.trays[P.drag.i], P.drag.x, P.drag.y + 34, 0.78); else if (P.drag.src === 'hold') drawTrayFood(P.hold, P.drag.x, P.drag.y + 34, 0.78); else drawGlass(P.drag.x, P.drag.y, 1, 0.8);
      }
    }
    for (const f of P.flyers) {
      if (f.t < 0) continue;
      if (f.kind === 'pourline') { ctx.globalAlpha = 1 - f.t / f.dur; ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.quadraticCurveTo((f.x0 + f.x1) / 2, Math.min(f.y0, f.y1) - 30, f.x1, f.y1); ctx.lineWidth = 12; ctx.strokeStyle = f.col; ctx.lineCap = 'round'; ctx.stroke(); ctx.globalAlpha = 1; continue; }
      const t = Math.min(1, f.t / f.dur), still = S().reduceMotion;
      const e = still ? 1 : t * t * (3 - 2 * t);
      const lift = f.lift ?? Math.min(68, Math.hypot(f.x1 - f.x0, f.y1 - f.y0) * 0.24);
      const x = lerp(f.x0, f.x1, e), y = lerp(f.y0, f.y1, e) - 4 * e * (1 - e) * lift;
      ctx.save();
      if (still) ctx.globalAlpha *= t;
      if (f.serving) {
        const arc = still ? 0 : Math.sin(Math.PI * t);
        const k = 1 - 0.32 * e + 0.15 * arc;
        if (arc > 0) {
          for (let j = 1; j <= 3; j++) {
            const u = Math.max(0, e - 0.055 * j);
            const sx = lerp(f.x0, f.x1, u), sy = lerp(f.y0, f.y1, u) - 4 * u * (1 - u) * lift;
            starIcon(sx, sy + (j % 2 ? 8 : -8), (10 - j * 2) * arc, true);
          }
        }
        ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
      }
      if (f.kind === 'coin') coinIcon(x, y, 13); else f.draw(x, y, e);
      ctx.restore();
    }
    drawParts(); BTN_LBL = true;
    if (P.intro) drawIntro(); else if (P.result) drawResult(); else if (P.paused) drawPause();
  },
  // every tap target on the play screen, in the order they are checked (also used by the layout test)
  targets() {
    if (P.g) return targetsG();
    const L = CL(), t = [], X = L.KX, add = (id, q, w, h, tap, dy = 0) => t.push({ id, x: q.x, y: q.y + dy, w: w * X, h, tap });
    addPlateTargets(L, add, tapTray);
    ING.forEach(id => add('ing' + id, L.ing[id], 84, 104, () => tapIngredient(id), -2));
    add('bowl', L.bowl, 112, 104, tapBowl, -4);
    ['straw', 'choc', 'vanilla'].forEach(f => add('disp' + f, L.disp[f], 88, 122, () => tapFrost(f)));
    add('juicer', L.juicer, 100, 112, tapJuicer, -16);
  if (P.cs && P.cs.length) P.cs.forEach((c, k) => add('side' + k, L.sides[k], 96, 94, () => tapSide(k), -3));
    add('oven', L.oven, 192, 224, tapOven);
    add('spr', L.spr, 96, 112, () => tapTopping('spr'), 0);
    add('cherry', L.cherry, 104, 108, () => tapTopping('cherry'), -6);
    if (upLv('drinkSlot')) add('shelf', L.shelf, 92, 110, tapShelf, -4);
    if (holdOn()) { add('hold', L.hold, HOLD_W, HOLD_H, tapHold); t[t.length - 1].top = L.hold.y - HOLD_H / 2; }
    add('trash', L.trash, 92, 112, tapTrash, 0);
    return growTargets(t);
  },
  down(p) {
    if (!P) return false;
    if (P.intro) { if (inBox(p.s, 500, 466, 240, 110) || P.introT > 0.3) { stS('go').kick(-5); sfx.pop(1.2); P.intro = false; lastInteract = T; } return true; }
    if (P.result) return resultDown(p);
    if (P.ended) return true;
    if (P.paused) return pauseDown(p);
    const s = p.s;
    if(P.practice) return practiceTap(s);
    if(canUndo() && inBox(s,814,37,114,72)) {undoEdit();return true;}
    const previous = P.orderFocus;
    P.orderFocus = null;
    for (const t of this.targets()) if (inBox(s, t.x, t.y, t.w, t.h)) {
      if (t.id.startsWith('tray')) { const i = +t.id[4], q = P.trays[i]; if (q && !q.arriving) { p.data.drag = { src: 'tray', i }; return true; } }
      if (t.id === 'gbase' && P.g.mode === 'base') {
        p.data.drag = { src: 'ingredient', portion: { what: 'base' }, tap: t.tap }; return true;
      }
      if (t.id.startsWith('gch') && P.g.mode === 'fill') {
        const id = P.g.choices[Number(t.id.slice(3))].id;
        if (has(id)) { p.data.drag = { src: 'ingredient', portion: { what: 'fill', id }, tap: t.tap }; return true; }
      }
      if (t.id === 'juicer' && P.juicer.fill >= 1) { p.data.drag = { src: 'juicer' }; return true; }
      if (t.id === 'shelf' && P.shelf) { p.data.drag = { src: 'shelf' }; return true; }
      if (t.id === 'hold' && P.hold && !P.hold.arriving) { p.data.drag = { src: 'hold' }; return true; }
      if (t.id === 'oven') tapOven(hitCookerSlot(s)); else t.tap();
      return true;
    }
    for (const c of waiting()) {
      const b = bubbleLayout(c);
      if (!c.items.length || !inBox(s, b.bx, b.cy, b.w, b.h)) continue;
      const i = c.items.findIndex((_, j) => { const p = b.icon(j); return s.x <= p.x + p.width / 2; });
      const it = c.items[i < 0 ? c.items.length - 1 : i];
      if (!it.done && !it.pending && previous?.it !== it) {
        P.orderFocus = { c, it, until: P.t + 5 };
        sfx.tap();
      }
      return true;
    }
    if (previous && inBox(s, 500, 252, 530, 128)) return true;
    for (const c of P.slots) if (c && Math.abs(s.x - c.x) < 70 && s.y > 150 && s.y < 318 && tapPin(c)) return true;
    for (const c of P.slots) if (c && Math.abs(s.x - c.x) < 70 && s.y > 150 && s.y < 318) { c.hop = 0; c.sq.kick(2); sfx.giggle(critterPitch(c.kind) * 1.05); if (c.state === 'wait' && !(c.moodT > 0)) { c.mood = 'giggle'; c.moodT = 0.9; burst(c.x, c.y - 40, 4, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5'], speed: 160, g: -60, size: 10, life: 0.7 }); } return true; }
    if (P.sel >= 0) { P.sel = -1; sfx.tap(); return true; }
    return false;
  },
  move(p) {
    if (!P || !p.data.drag || P.intro || P.paused || P.result) return;
    if (P.drag && P.drag.owner !== p.id) return;
    if (!P.drag && p.moved > 14) { P.drag = { owner: p.id, ...p.data.drag, x: p.s.x, y: p.s.y }; sfx.tap(3); }
    if (P.drag) { P.drag.x = p.s.x; P.drag.y = p.s.y; }
  },
  up(p) {
    if (!P || !p.data.drag) return;
    if (P.paused || P.intro || P.ended || P.result) {
      if (P.drag?.owner === p.id) P.drag = null;
      return;
    }
    const d = p.data.drag;
    if (!P.drag || (P.drag.owner != null && P.drag.owner !== p.id)) {
      if (d.src === 'ingredient') d.tap();
      else if (d.src === 'tray') tapTray(d.i); else if (d.src === 'juicer') tapJuicer(); else if (d.src === 'hold') tapHold(); else tapShelf(); return; }
    const L = CL(), s = p.s; P.drag = null;
    const item = dragItem(d); if (!item) return;
    if (d.src === 'ingredient' || (d.src === 'tray' && canLoadTray(P.trays[d.i]))) {
      const slot = dropSlot(s);
      if (slot >= 0) {
        const preview = cookerPreview(slot);
        if (d.src === 'ingredient') loadCooker(slot, d.portion, preview, preview.k);
        else bakeTray(d.i, slot, preview);
        return;
      }
      if (inBox(s, L.oven.x, L.oven.y, 192 * L.KX, 224)) { wiggle('oven'); return; }
      if (d.src === 'ingredient') return;
    }
    if (d.src === 'tray' && overHold(s)) { holdFromTray(d.i, s); return; }
    // dropped on the bin: throw it out
    if (overBin(s)) { dropInBin(d); return; }
    // dropped on a customer: serve it if they want it
    const c = dropCustomer(s);
    if (c) { const r = findCustomer(item, c); if (r) { serveDragged(d, r, s, item); return; } c.sq.kick(-2); popup(c.x, c.y - 90, item.t === 'cup' && item.tiers < 3 ? 'Finish frosting!' : 'Not this one', '#ffffff', 24); }
    sfx.no(); if (d.src === 'tray') stS('tray' + d.i).kick(3); else stS(d.src).kick(3);
  },
  hint() { if (!P) return; if (P.intro) { showHint({ type: 'tap', x: 500, y: 466 }); return; } if (P.result) { const b = resultButtons(); const n = b[b.length - 1]; showHint({ type: 'tap', x: n.x, y: n.y }); return; }
    P.hintT = 4; const sg = hintRing(); if (sg) { showHint({ type: 'tap', x: sg.x, y: sg.y + sg.r * 0.2, dur: 3 }); sayHint(sg); } else { popup(500, 300, 'All good, keep going!', '#ffffff', 30); P.hintT = 0; } }
};
// a served customer munches the first thing they ordered
function drawEating(c) {
  const it = c.eatItem || c.items[0], f = clamp(c.t / 1.0, 0, 1);
  if (!it) return;
  const k = 0.44 * (1 - f * 0.85), x = c.x + (S().reduceMotion ? 0 : Math.sin(c.t * 20) * 2), y = c.y + c.r * 0.5;
  if (k < 0.08) return;
  if (it.t === 'main') P.g.draw({ k: 'g', ...it, cooked: true }, x, y + 14 * k, k * 1.05); else if (it.t === 'raw') drawCupcake({ state: 'raw' }, x, y, k); else if (it.t === 'cup') drawCupcake({ ...it, state: 'baked' }, x, y, k); else if (it.t === 'juice') drawGlass(x, y - 6, 1 - f, k * 1.4); else if (SIDES[it.t]) drawSide(it.t, x, y - 4, k * 1.3); else drawCookie(x, y - 4, k * 1.3);
}
// tiny face used for counts: mood 2 happy, 0 sad, -1 empty slot
function miniFace(x, y, r, mood) {
  if (mood < 0) { circ(x, y, r, 'rgba(255,255,255,.75)', 2, '#d8c0b4'); return; }
  const col = mood ? '#4fcf7a' : '#ff8a7a', oc = mood ? '#1f7a3e' : '#9a2a1a';
  circ(x, y, r, glow(x, y, r, col), 2, oc); circ(x - r * 0.35, y - r * 0.2, r * 0.13, INK, 0); circ(x + r * 0.35, y - r * 0.2, r * 0.13, INK, 0);
  ctx.beginPath(); if (mood) ctx.arc(x, y + r * 0.05, r * 0.45, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(x, y + r * 0.65, r * 0.4, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
}
// Reuse the exact containers on the counter so players can match by shape and colour.
function drawOrderDetails(it) {
  const parts = [], g = P.g;
  if (it.t === 'main') {
    const i = g.choices.findIndex(c => c.id === it.choice);
    parts.push([g.choices[i].name, (x, y) => blit(choiceBinSprite(g, i), x, y, 110, 120, 0.65)]);
    g.tops.forEach((t, j) => {
      if (it.tops.includes(t.id)) parts.push([t.name, (x, y) => blit(topBinSprite(g, j), x, y, 120, 120, 0.65)]);
    });
  } else if (it.t === 'cup') {
    parts.push([FROST[it.frost].name, (x, y) => blit(dispenserSprite(it.frost), x, y, 120, 130, 0.6)]);
    if (it.spr) parts.push(['Sprinkles', (x, y) => blit(sprinkleJarSprite(), x, y, 110, 120, 0.61)]);
    if (it.cherry) parts.push(['Cherry', (x, y) => blit(cherryBowlSprite(), x, y, 120, 100, 0.7)]);
  } else if (SIDES[it.t]) parts.push([SIDES[it.t].name, (x, y) => drawSide(it.t, x, y, 0.92)]);
  else if (it.t === 'juice') parts.push([FRUIT().name, (x, y) => drawGlass(x, y, 1, 0.85)]);
  else parts.push([cookieName(), (x, y) => drawCookie(x, y, 0.85)]);
  const step = Math.min(parts.length === 1 ? 256 : 164, 510 / parts.length);
  const w = step * parts.length + 20, left = 500 - w / 2;
  ctx.save(); shadowOn(10, 5, 0.23);
  rr(left, 191, w, 122, 23); fs('#fff9eb', 4, '#b87b54'); shadowOff();
  parts.forEach(([name, draw], i) => {
    const x = left + 10 + (i + 0.5) * step;
    const split = step < 136 && name.includes(' ');
    const top = split ? 266 : 273;
    rr(x - step / 2 + 3, top, step - 6, 308 - top, 11);
    fs(i ? '#ffebcf' : '#d6f3e8', 0);
    const y = split ? 230 : 233, scale = Math.min(1.18, (step - 6) / 82, split ? 1 : 1.18);
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); draw(0, 0); ctx.restore();
    if (split) {
      const [first, ...rest] = name.split(' ');
      fittedLabel(first, x, 276, step - 12, 20);
      fittedLabel(rest.join(' '), x, 296, step - 12, 20);
    } else fittedLabel(name, x, 290, step - 14, 24);
  });
  ctx.restore();
}
function drawBubble(c) {
  if (!c.items.length) return; // Free Kitchen critters have no orders
  const gone = c.state === 'eat' ? c.t : c.state === 'leave' ? (c.bite != null ? 9 : c.t) : null;
  const b = bubbleLayout(c), n = c.items.length, k = gone != null ? Math.max(0, 1 - gone * 3) : Math.min(1, c.t * 4 + (c.state === 'wait' ? 0 : 1));
  if (k <= 0) return;
  ctx.save(); ctx.translate(b.bx, b.top + b.h + 16); ctx.scale(k, k); ctx.translate(-b.bx, -b.top - b.h - 16);
  blit(sprite('bub|' + b.w + '|' + b.h, b.w + 40, b.h + 60, (cx, cy) => { shadowOn(10, 6, 0.25); rr(cx - b.w / 2, cy - b.h / 2, b.w, b.h, 26); fs('#ffffff', 4, '#c9a896'); ctx.beginPath(); ctx.moveTo(cx - 14, cy + b.h / 2 - 2); ctx.lineTo(cx, cy + b.h / 2 + 18); ctx.lineTo(cx + 14, cy + b.h / 2 - 2); ctx.closePath(); fs('#ffffff', 0); shadowOff(); ctx.beginPath(); ctx.moveTo(cx - 14, cy + b.h / 2); ctx.lineTo(cx, cy + b.h / 2 + 18); ctx.lineTo(cx + 14, cy + b.h / 2); ctx.lineWidth = 4; ctx.strokeStyle = '#c9a896'; ctx.stroke(); }), b.bx, b.cy, b.w + 40, b.h + 60);
  c.items.forEach((it, i) => {
    const p = b.icon(i), start = p.x - p.width / 2;
    if (i) line(start, p.y - 23, start, b.h > 84 ? b.partY + 10 : p.y + 23, 2, '#f2e2d5');
    if (P.orderFocus?.it === it) {
      rr(start + 1, p.y - 36, p.width - 2, 72, 14); fs('#fff0b7', 2, '#ecaa40');
    }
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(b.scale, b.scale); ctx.translate(-p.x, -p.y);
    ctx.globalAlpha = it.done ? 0.35 : 1;
    if (it.t === 'main') {
      const burger = P.g.id === 'burger';
      const base = burger ? 29 : P.g.id === 'pizza' ? 9 : 20;
      if (P.g.district) districtTicket(P.g,it,p);
      else P.g.draw({ k: 'g', ...it, cooked: true }, p.x, p.y + base, burger ? 0.6 : 0.68);
    } else if (it.t === 'cup') drawCupcake({ ...it, state: 'baked' }, p.x, p.y + 11, 0.48); else if (it.t === 'juice') drawGlass(p.x, p.y + 2, 1, 0.62); else if (SIDES[it.t]) drawSide(it.t, p.x, p.y + 2, 0.66); else drawCookie(p.x, p.y + 2, 0.6);
    ctx.restore();
    // the ingredient symbols under the dish, matching the containers on the counter
    const parts = orderParts(it);
    if (parts.length) {
      const step = Math.min(partSize() * b.scale, (p.width - 4) / parts.length), r = step / 2 - 0.5;
      ctx.save(); ctx.globalAlpha = it.done ? 0.35 : 1;
      parts.forEach((q, j) => {
        const u = p.x + (j - (parts.length - 1) / 2) * step;
        drawPart(q, u, b.partY, r);
      });
      ctx.restore();
    }
    if (it.done) {
      ctx.save(); ctx.translate(p.x, p.y + 16);
      const age = P.t - (it.servedAt ?? -1);
      const bounce = S().reduceMotion || age >= 0.3 ? 0 : Math.sin(age * Math.PI / 0.3);
      const size = Math.min(1, p.width / 40) * (1 + 0.24 * bounce);
      ctx.scale(size, size); selectionMark(0, 0); ctx.restore();
    }
  });
  ctx.restore();
}
function drawPlayHud() {
  if (P.practice) return practiceHud();
  if (P.battle) return; if (P.team) return drawTeamHud();
  if (P.chal) return drawChalHud();
  if (P.free) { // Free Kitchen: just a friendly label and a count of treats shared
    pill(358, 10, 284, 54, '#ffffff', '#c9a896'); txt('Free Kitchen', 470, 38, 26, '#ff5a7a', 'center', 700);
    heartIcon(586, 38, 11, true); fittedLabel(String(P.fedTotal), 616, 38, 32, 24); return; }
  // the goal bar across the top
  pill(318, 10, 364, 54, '#ffffff', '#c9a896');
  const ck = stS('coins').v; ctx.save(); ctx.translate(352, 37); ctx.scale(ck, ck); coinIcon(0, 0, 18); ctx.restore();
  fittedLabel(String(P.coins), 401, 38, 50, 28);
  const bx = 432, bw = 228;
  if (P.beat) beatGoalBar(bx, bw); // a friend's run: the bar fills to their score, not to the 3 stars
  else if (relaxed()) {
    const fr = Math.min(8, (bw - 18) / Math.max(1, P.sp.n - 1) / 2.3);
    for (let i = 0; i < P.sp.n; i++) { const x = bx + 9 + (i * (bw - 18)) / Math.max(1, P.sp.n - 1); miniFace(x, 37, fr, i < P.served ? 2 : -1); }
  } else {
    rr(bx, 28, bw, 18, 9); fs('#f3e3d8', 3, '#c9a896');
    const max = P.goals[2] * 1.08, f = clamp(starPoints() / max, 0, 1); // the bar and its stars follow the star points
    if (f > 0) { rr(bx, 28, Math.max(18, bw * f), 18, 9); fs(vgrad(28, 46, '#ffe066', '#ffb020'), 0); }
    P.goals.forEach((g, i) => starIcon(bx + bw * (g / max), 37, 11, starPoints() >= g));
  }
}
function drawCard(w, h) { blit(sprite('cardBig|' + w + '|' + h, w + 60, h + 60, (cx, cy) => { softShadow(cx - w / 2, cy - h / 2, w, h, 40, 20, 10, 0.35, 6); rr(cx - w / 2, cy - h / 2, w, h, 40); fs(vgrad(cy - h / 2, cy + h / 2, '#fffdf8', '#fff0e2'), 6, '#8a3a2e'); stitch(cx - w / 2 + 12, cy - h / 2 + 12, w - 24, h - 24, 30, 'rgba(201,139,106,.45)', 3); rr(cx - w / 2 + 30, cy - h / 2 + 8, w - 60, 14, 7); fs('rgba(255,255,255,.8)', 0); }), 500, 320, w + 60, h + 60); }
function dim() { ctx.fillStyle = 'rgba(70,30,25,.45)'; ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, VY1 - VY0 + 4); }
function drawIntro() {
  dim(); const k = easeOutBack(Math.min(1, P.introT * 3));
  ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(560, 420);
  if (P.chal) { drawChalIntro(); ctx.save(); ctx.translate(500, 466); const gk0 = stS('go').v * (1 + Math.sin(T * 4) * 0.03); ctx.scale(gk0, gk0); button(0, 0, 230, 96, '#4fcf7a'); txt('Go!', 0, -4, 46, '#ffffff', 'center', 700, true, '#1f7a3e'); ctx.restore(); ctx.restore(); return; }
  txt(`Level ${P.lvl + 1}`, 500, 158, 46, P.lvl >= MAIN_N ? '#a070e0' : '#ff5a7a', 'center', 700, true, P.lvl >= MAIN_N ? '#3a1a6a' : '#8a3a2e');
  if (diffBonus() && !P.chal && !P.beat) diffBadge(500, 106, save.mode); // a tab on the card's top edge, clear of the title and the stitching
  if (P.lvl >= MAIN_N) { rr(640, 138, 120, 36, 18); fs('#c3a2f2', 3, '#4a2a8a'); txt('Expert', 700, 157, 20, '#ffffff', 'center', 700, true, '#4a2a8a'); }
  const ni = P.sp.newItem && !save.seenNew[P.sp.newItem] ? P.sp.newItem : null;
  const recipe = P.g ? (P.lvl === 0 ? 'g' : null) : P.lvl === 0 ? 'cup' : ni === 'cookie' ? 'cookie' : ni === 'juice' ? 'juice' : null;
  if (recipe === 'g') { txt(`Welcome to ${P.g.name}!`, 500, 210, 28, INK, 'center', 700); drawRecipeStripG(P.g, 500, 266); }
  else if (P.g && ni) {
    const cx = 400, id = ni.split(':')[1]; starPath(cx, 284, 66, 10, 0.75, T); fs('#fff1a8', 0);
    if (id === 'drink') drawGlass(cx, 284, 1, 1.2); else if (SIDES[id]) drawSide(id, cx, 290, 1.6); else if(P.g.district) districtPiece(P.g.menu.find(m=>m.id===id).art,cx,284,1.72); else { const isCh = P.g.choices.some(c => c.id === id); P.g.draw({ k: 'g', choice: isCh ? id : P.g.choices[0].id, tops: isCh ? [] : [id], cooked: true }, cx, 320, 1.15); }
    txt('New!', 580, 252, 36, '#ff5a7a', 'center', 700); txt(newInfo(ni), 580, 294, 26, INK, 'center', 600);
  }
  else if (recipe) {
    txt(recipe === 'cup' ? 'Make cupcakes, step by step!' : recipe === 'cookie' ? 'New! ' + cookieName() + 's' : 'New! Fresh orange juice', 500, 210, 28, recipe === 'cup' ? INK : '#ff5a7a', 'center', 700);
    drawRecipeStrip(recipe, 500, 263);
  } else if (ni) {
    const t = ni, cx = 400;
    starPath(cx, 284, 66, 10, 0.75, T); fs('#fff1a8', 0);
    if (SIDES[t]) drawSide(t, cx, 290, 1.6); else if (FROST[t]) drawCupcake({ frost: t, state: 'baked' }, cx, 306, 0.95); else drawCupcake({ frost: 'straw', spr: t === 'spr', cherry: t === 'cherry', state: 'baked' }, cx, 314, 0.95);
    txt('New!', 580, 252, 36, '#ff5a7a', 'center', 700); txt(NEW_INFO[t], 580, 294, 26, INK, 'center', 600);
  } else if (P.daily) drawDailyIntro();
  else {
    txt(`${P.sp.n} hungry customers`, 500, 232, 30, INK, 'center', 600);
    for (let i = 0; i < Math.min(5, P.sp.n); i++) { const kd = KINDS[i % KINDS.length]; drawCritter({ kind: kd.kind, col: kd.cols[0], acc: 'none', mood: 'happy', blink: 0 }, 500 - (Math.min(5, P.sp.n) - 1) * 30 + i * 60, 296, 24); }
  }
  const gy = recipe ? 11 : 0;
  // A friend's code run has one goal: more coins than the friend.
  if (P.beat) { ctx.font = `700 28px ${FONT}`; const label = `Beat ${P.beat.target} coins on ${beatModeName(P.beat.mode)}`, tw = ctx.measureText(label).width, x0 = 500 - (40 + tw) / 2; coinIcon(x0 + 16, 376 + gy, 16); txt(label, x0 + 40, 378 + gy, 28, INK, 'left', 700); }
  else if (!relaxed()) P.goals.forEach((g, i) => { const x = 370 + i * 130; for (let s = 0; s <= i; s++) starIcon(x - i * 12 + s * 24, 360 + gy, 12, true); coinIcon(x - 29, 388 + gy, 12); fittedLabel(String(goalCoins(g)), x + 12, 389 + gy, 50, 22); });
  ctx.save(); ctx.translate(500, 466); const gk = stS('go').v * (1 + Math.sin(T * 4) * 0.03); ctx.scale(gk, gk); button(0, 0, 230, 96, '#4fcf7a'); txt('Go!', 0, -4, 46, '#ffffff', 'center', 700, true, '#1f7a3e'); ctx.restore();
  ctx.restore();
}
// a row of pictures showing every step of a recipe (used on the level card)
function drawRecipeStrip(kind, cx, y) {
  const steps = kind === 'cup' ? ['flour', 'egg', 'sugar', 'milk', 'bowl', 'oven', 'frost', 'serve'] : kind === 'cookie' ? ['flour', 'egg', 'sugar', 'chips', 'bowl', 'oven', 'serve'] : ['orange', 'press', 'serve'];
  const gap = kind === 'juice' ? 110 : 65, x0 = cx - ((steps.length - 1) * gap) / 2;
  steps.forEach((st, i) => {
    const x = x0 + i * gap, bob = S().reduceMotion ? 0 : Math.sin(T * 3 - i * 0.6) * 3;
    if (i > 0) { const ing = ING.includes(st); txt(ing ? '+' : '›', x - gap / 2, y, 26, '#c9a896', 'center', 700); }
    circ(x, y + bob, 24, '#ffffff', 3, '#e8d4c6');
    ctx.save(); ctx.translate(0, bob);
    if (ING.includes(st)) blit(ingredientSprite(st), x, y - 1, 100, 118, 0.34);
    else if (st === 'bowl') { ctx.beginPath(); ctx.moveTo(x - 20, y - 4); ctx.quadraticCurveTo(x, y + 26, x + 20, y - 4); ctx.closePath(); fs('#ffffff', 2.5, '#5a7a94'); ell(x, y - 4, 20, 5, kind === 'cookie' ? '#f0c98a' : '#ffe1a0', 2, '#5a7a94'); line(x + 6, y - 6, x + 16, y - 22, 3, '#c98b5a'); }
    else if (st === 'oven') blit(ovenSprite(), x, y - 1, 220, 250, 0.17);
    else if (st === 'frost') drawCupcake({ frost: 'straw', state: 'baked' }, x, y + 6, 0.32);
    else if (st === 'orange') drawOrange(x, y, 1);
    else if (st === 'press') { drawGlass(x, y + 2, 0.6, 0.6); }
    else { heartPath(x, y + 2, 15); fs(glow(x, y, 15, '#ff5a7a'), 2.5, '#9a1a3a'); }
    ctx.restore();
    txt(String(i + 1), x + 20, y + 22, 16, '#ffffff', 'center', 700, true, '#c97a5a');
  });
  txt(kind === 'juice' ? 'Orange on the juicer, then press it!' : kind === 'cookie' ? 'Chocolate chips instead of milk = cookie dough!' : 'Fill the bowl, whisk, bake, frost, serve!', cx, y + 54, 20, '#8a5a4a', 'center', 600);
  if (kind === 'cup') { const bx = cx - 150, by = y + 79; circ(bx, by, 14, glow(bx, by, 14, '#7fd6c2'), 2.5, '#2c6f62'); circ(bx, by - 3, 6, '#fff6c8', 2); rr(bx - 3.5, by + 3, 7, 5, 2); fs('#ffffff', 2); txt('Stuck? Tap the light bulb for a hint', cx + 14, by, 17, '#8a5a4a', 'center', 600); }
}
function scheduleFinish(delay) {
  const shift = P;
  shift.ended = true;
  later(delay, () => {
    if (P === shift && !shift.result && screenName === 'play') finishLevel();
  });
}
// A shift's star points: P.score counts each order at the setting's star value (DIFFS star, the coin values from
// before Dec 17 2026), so coin balance never moves a star. A shift with no orders paid through payCustomer (old saves'
// paths, tests) falls back to its coins.
const starPoints = () => P.score || P.coins;
// A star goal as the coins the chef sees: once its star lights, the shift's coins are at least this.
const goalCoins = g => Math.round(g * payK());
// Replay pay applies to a level this chef has already 3-starred on this same setting (save.ms), on Easy, Normal or Hard,
// and on Relaxed to a level already finished on Relaxed with a guest served (its shift record, save.records, has coins;
// Relaxed has no timers, so a finished shift is its 3 stars). Read before this shift's record and stars are written.
// Levels not yet 3-starred there, and the first 3-star clear, pay in full. Never in Kids mode, Free Kitchen, Team Cook,
// practice, challenges or battles.
const replayPay = () => {
  if (isKids() || P.free || P.online || P.practice || P.coop || P.team || P.chal || (typeof BATTLE !== 'undefined' && BATTLE.on)) return false;
  const shop = P.shop || 'bakery';
  if (save.mode === 'relaxed') return playMode() === 'relaxed' && !FREE() && (+save.records?.[shop + '/relaxed/' + P.lvl]?.coins || 0) > 0;
  return BOARD_MODES.includes(save.mode) && !relaxed() && (+save.ms?.[save.mode]?.[shop]?.[P.lvl] || 0) >= 3;
};
function finishLevel() {
  if (P.practice) { P.result = {t:0,practice:true}; return; }
  if (P.beat) return finishBeat();
  const replay = replayPay(); // read before this shift's record and stars are written
  recordShift();
  if (P.team) return finishTeam();
  if (P.chal) return finishChallenge();
  const rush = !relaxed();
  let stars = 3; if (rush) { const pts = starPoints(); stars = P.goals.filter(g => pts >= g).length; }
  if (!rush && P.served === 0) stars = 0;
  const lv = levelsOf(P.shop || 'bakery'), prev = lv[P.lvl] || 0, prevHere = modeStarsAt(P.shop || 'bakery', P.lvl, prev); lv[P.lvl] = Math.max(prev, stars);
  if (save.mode === 'hard' && stars > 0) save.hard[(P.shop || 'bakery') + ':' + P.lvl] = 1;
  // Best stars on each difficulty, for the Easy, Normal and Hard leaderboards (Relaxed has no timers, so no board).
  if (BOARD_MODES.includes(save.mode) && !P.free && !(typeof BATTLE !== 'undefined' && BATTLE.on)) {
    const byShop = ((save.ms ||= {})[save.mode] ||= {}), lvm = (byShop[P.shop || 'bakery'] ||= {}); lvm[P.lvl] = Math.max(lvm[P.lvl] || 0, stars); }
  stickersAfterLevel(stars);
  // Replay pay: a level already 3-starred on this setting pays REPLAY_PAY of the shift and of its bonus.
  const k = replay ? REPLAY_PAY : 1, coins = Math.round(P.coins * k), bonus = Math.round(Math.round(P.coins * diffBonus()) * k);
  save.coins += coins + bonus; if (P.sp.newItem) save.seenNew[P.sp.newItem] = 1; if(persist()) goalNotice();
  boardSync(); // every setting's total, not only a new best across settings (a Hard win after an Easy one counts)
  if (rush && stars === 3) award('perfect'); if (Object.keys(save.levels).filter(k => k < MAIN_N && save.levels[k] > 0).length >= MAIN_N) award('all_levels'); if (P.served > 0) seasonSticker();
  // tell players when something new opens up
  const nextShop = openableNow()[0], fresh = stars > 0 && !prev;
  const unlock = P.g?.district && fresh && districtCleared(P.g.index, LEVEL_N) ? P.g.name + ' complete!'
    : fresh && P.lvl === CHAL_OPEN_AT ? 'Chef Challenge unlocked on Food Street!'
    : stars > 0 && !prevHere && P.lvl === MAIN_N - 1 ? 'Expert levels unlocked!' // first win of level 15 on this setting
    : nextShop ? `You can open ${SHOP_NAME(nextShop)}!` : null;
  P.result = { t: 0, stars, newBest: stars > prev, snd: [false, false, false], unlock, coins, bonus, replay, mode: save.mode };
  stickersExpert();
  if (stars > 0) { sfx.fanfare(); burst(500, 100, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 }); } else sfx.aww();
  if (stars === 3) celebrate3();
}
function resultButtons() {
  const a = [{ id: 'map', c: '#c3a2f2' }, { id: 'retry', c: '#ffc23d' }];
  if (P.chal || P.team || P.beat) { a.forEach((b, i) => { b.x = 500 + (i - 0.5) * CARD_SQ_STEP; b.y = 476; }); return a; }
  if (P.lvl < LEVEL_N - 1 && (P.g?.district ? districtOpen(P.g.index, P.lvl + 1) : unlocked(P.lvl + 1, P.shop || 'bakery'))) a.push({ id: 'next', c: '#4fcf7a' });
  if (P.g?.district ? !plaza.quick && districtAffordable(P.g.index) : anyAffordable()) a.splice(1, 0, { id: 'shop', c: '#ff9ab5' });
  a.forEach((b, i) => { b.x = 500 + (i - (a.length - 1) / 2) * CARD_SQ_STEP; b.y = RESULT_BY; });
  return a;
}
// The results card: everything sits 12 higher than before, so the Shift report / Challenge a friend tab under the
// card gets an 88-tall tap area SP.m clear of the buttons (and stays out of the home bar).
// (layout audit, Dec 17) The buttons sit SP.m under the unlock pill ("9 more stars to open ...", which overlapped
// them on 568x320) and SP.xl above the card's bottom; their tap areas are 96 tall (the buttons are 92), so the tab
// under the card keeps its 88-tall tap area SP.m clear of them.
const RESULT_BY = 472, RESULT_PILLY = 580, RESULT_TAP_H = 96;
function drawResult() {
  if (P.practice) return practiceEnd();
  if (P.result.details) { dim();drawShiftReport();return; }
  const r = P.result; dim(); const k = easeOutBack(Math.min(1, r.t * 3));
  ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  if (r.code) { ctx.restore(); return drawBeatCode(r); }
  resultPills().forEach(([x, w, label, col]) => cafeButton(x, RESULT_PILLY, w, label, col, 52));
  drawCard(600, 466);
  if (r.chal || r.team || r.beat) { if (r.team) drawTeamResult(); else if (r.beat) drawBeatResult(); else drawChalResult(); resultButtons().forEach(b => { ctx.save(); ctx.translate(b.x, b.y); const bk = stS('b' + ['map', 'retry', 'next', 'shop'].indexOf(b.id)).v; ctx.scale(bk, bk); button(0, 0, CARD_SQ, 92, b.c); cardIcon(b.id, 0, 0, b.c, b.id === 'map' ? (r.team || r.beat ? 'Done' : 'Map') : 'Again'); ctx.restore(); }); ctx.restore(); return; }
  // the title keeps the level card's top padding (48 from the card's edge); what's under it sits 12 higher
  txt(r.stars > 0 ? (r.stars === 3 ? (r.crown ? 'Crown day!' : 'Perfect day!') : 'Day complete!') : 'So close!', 500, 135, 42, r.stars > 0 ? '#ff5a7a' : '#ff9a3a', 'center', 700, true, '#8a3a2e');
  ctx.save(); ctx.translate(0, -12);
  for (let i = 0; i < 3; i++) {
    const on = i < r.stars && r.t > 0.45 + i * 0.35, sk = on ? easeOutBack(Math.min(1, (r.t - 0.45 - i * 0.35) * 4)) : 1;
    if (on && !r.snd[i]) { r.snd[i] = true; sfx.star(); burst(380 + i * 120, 246, 14, { shape: 'star', colors: ['#ffd23d', '#ffffff'], speed: 300, g: 300, size: 10 }); }
    ctx.save(); ctx.translate(380 + i * 120, 240 - (i === 1 ? 12 : 0)); ctx.scale(sk, sk); starIcon(0, 0, i === 1 ? 50 : 42, on); ctx.restore();
  }
  { const got = r.coins ?? P.coins; ctx.font = `700 40px ${FONT}`; const tw = ctx.measureText(`+${got}`).width, bw = r.bonus ? diffBonusPillW(r) + 16 : 0, x0 = 500 - (52 + tw + bw) / 2; coinIcon(x0 + 22, 320, 22); txt(`+${got}`, x0 + 52, 322, 40, INK, 'left', 700);
    // The difficulty bonus pops in beside the coins once the stars have landed.
    if (r.bonus && r.t > 1.3) { const bk = S().reduceMotion ? 1 : easeOutBack(Math.min(1, (r.t - 1.3) * 3)); if (!r.bonusSnd) { r.bonusSnd = true; sfx.cash(); } ctx.save(); ctx.translate(x0 + 52 + tw + 16, 321); ctx.scale(bk, bk); diffBonusPill(r, 0, 0); ctx.restore(); } }
  const best = r.newBest && r.stars > 0, rpw = r.replay ? replayTagW() + 24 : 0;
  const hx = 500 - ((P.lost ? 74 : 0) + (best ? 138 : 0) + rpw + 28) / 2;
  miniFace(hx, 362, 11, 2);
  txt(String(P.served), hx + 28, 363, 22, INK);
  if (P.lost) { miniFace(hx + 74, 362, 11, 0); txt(String(P.lost), hx + 102, 363, 22, INK); }
  if (best) txt('New best!', hx + (P.lost ? 74 : 0) + 112, 363, 22, '#237049');
  if (r.replay) replayTag(hx + (P.lost ? 74 : 0) + (best ? 138 : 0) + 52, 362);
  if (r.unlock && r.t > 1.2) { const uk = easeOutBack(Math.min(1, (r.t - 1.2) * 3)); ctx.save(); ctx.translate(500, 402); ctx.scale(uk, uk); ctx.font = `700 ${TY.min}px ${FONT}`; const w = ctx.measureText(r.unlock).width + 56; softShadow(-w / 2, -20, w, 40, 20, 8, 3, 0.25, 3); rr(-w / 2, -20, w, 40, 20); fs(glow(0, -6, w / 2, '#c3a2f2'), 3, '#4a2a8a'); starPath(-w / 2 + 22, 0, 9, 5, 0.5); fs('#fff1a8', 0); txt(r.unlock, 12, 1, TY.min, '#ffffff', 'center', 700, true, '#4a2a8a'); ctx.restore(); }
  ctx.restore();
  resultButtons().forEach(b => { ctx.save(); ctx.translate(b.x, b.y); const bk = stS('b' + ['map', 'retry', 'next', 'shop'].indexOf(b.id)).v; ctx.scale(bk, bk); button(0, 0, CARD_SQ, 92, b.c); cardIcon(b.id, 0, 0, b.c, { map: 'Map', retry: 'Again', next: 'Next', shop: 'Shop' }[b.id]); ctx.restore(); });
  ctx.restore();
}
// Results card: a soft gold "Replay pay" tag beside the guests served, when a 3-starred level is played again.
const REPLAY_TXT = 'Replay pay';
function replayTagW() { ctx.font = `700 ${TY.min}px ${FONT}`; return ctx.measureText(REPLAY_TXT).width + 44; }
function replayTag(x, y) {
  const w = replayTagW();
  rr(x, y - 16, w, 32, 16); fs('#fff6c8', 2.5, '#b98a1a'); coinIcon(x + 16, y, 9); txt(REPLAY_TXT, x + 30, y + 1, TY.min, '#7a5208', 'left', 700);
}
// The icon and a short label inside a square card button (pause and results cards), label outlined like the menu buttons.
function cardIcon(id, x, y, col, label) {
  glyph(id === 'next' ? 'play' : id, x, y - 13, CARD_GLYPH, col);
  fittedLabel(label, x, y + 25, 112, TY.min, '#ffffff', 700, shade(col, -0.5));
}
// (STYLE-GUIDE 4.1) the pause and results cards' square buttons: 120 wide, tap areas 128 wide and SP.m apart
const CARD_SQ = 120, CARD_SQ_STEP = 128 + SP.m;
function resultDown(p) {
  if (P.result.t < 0.5 || P.result.chosen) return true;
  if (P.practice) return practiceAgain(p.s);
  if (P.result.details) {
    if(inBox(p.s,500,503,288,84)) P.result.details=false;
    return true;
  }
  if (P.result.code) return beatCodeDown(p.s);
  for (const [x, w, , , id] of resultPills()) if (inBox(p.s, x, RESULT_PILLY, w + 14, 88)) { if (id === 'report') { P.result.details = true; sfx.paper(); } else beatOpenCode(); return true; }
  for (const b of resultButtons()) if (inBox(p.s, b.x, b.y, 128, RESULT_TAP_H)) {
    stS('b' + ['map', 'retry', 'next', 'shop'].indexOf(b.id)).kick(-5); sfx.pop(1.1); buzz();
    const result = P.result;
    result.chosen = true;
    later(0.15, () => { if (P?.result !== result || trans) return;
      if (b.id === 'map') { if (P.beat) return go('duo'); if(P.g?.district && !P.chal)return backDistrict(P.g.index); go(P.team ? (isKids() ? 'title' : 'duo') : P.chal ? 'town' : 'map'); } else if (b.id === 'retry' && P.team) { startTeam(P.team.shop, P.team.size); } else if (b.id === 'retry' && P.chal) { startChallenge(P.chal.shop); } else if (b.id === 'shop') { if (P.g?.district) return openTownUps(P.g.index, true); shopTab = [2, 0, 3, 1].find(k => UPS.some(u => !u.town && u.tab === k && canBuy(u))) ?? 0; go('shop'); } else if (b.id === 'retry') { startAny(P.shop || 'bakery', P.lvl); Snd.setMood(relaxed() ? 'calm' : 'rush'); } else { startAny(P.shop || 'bakery', P.lvl + 1); } });
    return true;
  }
  return true;
}
// Keep multiplayer exit decisions separate from solo retry and map controls.
let leaveMatch = null;
function confirmLeave(yes, no) {
  cancelGestures(); leaveMatch = { yes, no };
}
function drawMatchCard(title, detail, options) {
  dim(); drawCard(580, 300);
  fittedLabel(title, 500, 250, 520, 39, '#b83854');
  fittedLabel(detail, 500, 306, 510, 23);
  options.forEach(([x, label, col]) => {
    button(x, 386, 208, 76, col);
    txt(label, x, 381, 26, '#fff', 'center', 700, true, shade(col, -0.52));
  });
}
function drawLeaveMatch() {
  drawMatchCard('Leave this game?', 'This ends the game for both chefs.', [[380, 'Leave', '#d86b60'], [620, 'Stay', '#36ae79']]);
}
function leaveMatchDown(s) {
  for (const x of [380, 620]) if (inBox(s, x, 386, 208, 82)) {
    const action = x === 380 ? leaveMatch.yes : leaveMatch.no;
    leaveMatch = null; action(); return;
  }
}
function leaveTeam() {
  P.paused = true;
  confirmLeave(() => go(isKids() ? 'title' : 'duo'), () => { P.paused = false; });
}
function drawPause() {
  dim(); drawCard(480, 320); txt('Paused', 500, 230, 48, '#ff5a7a', 'center', 700, true, '#8a3a2e');
  [{ id: 'map', x: 500 - CARD_SQ_STEP, c: '#c3a2f2', l: P.team ? 'Leave' : 'Map' }, { id: 'retry', x: 500, c: '#ffc23d', l: 'Again' }, { id: 'play', x: 500 + CARD_SQ_STEP, c: '#4fcf7a', l: 'Keep going' }].forEach(b => { button(b.x, 372, CARD_SQ, 92, b.c); cardIcon(b.id, b.x, 372, b.c, b.l); });
}
function pauseDown(p) {
  const hit = x => inBox(p.s, x, 380, 128, 104), L = 500 - CARD_SQ_STEP, R = 500 + CARD_SQ_STEP;
  if (P.online) return true;
  if (P.team && hit(L)) { leaveTeam(); return true; }
  if (hit(L)) { sfx.pop(); P.paused = false; if(P.g?.district && !P.chal)return backDistrict(P.g.index); go(P.chal ? 'town' : 'map'); }
  else if (hit(500)) { sfx.pop(); if (P.team) startTeam(P.team.shop, P.team.size); else if (P.free) startFree(P.shop || 'bakery'); else if (P.chal) startChallenge(P.chal.shop); else startAny(P.shop || 'bakery', P.lvl); }
  else if (hit(R)) { sfx.pop(); P.paused = false; lastInteract = T; }
  return true;
}

/* =====================================================================
   8. HUD BUTTONS, PARENT GATE, PARENT AREA, MAIN LOOP
   ===================================================================== */
const hudS = {}; const hudSpring = id => hudS[id] || (hudS[id] = new Spring(1));
function hudButtons() {
  const B = hudB(), m = 14, Lx = safe.l + m, Rx = W - safe.r - m - B, Ty = safe.t + 10;
  if (screenName === 'title') { if (wnShow) return []; const g = Math.max(44, B * 0.82); return [{ id: 'chefs', x: Lx, y: Ty, w: B, h: B, tap: () => go('chefs') }, ...(isKids()?[]:[{id:'board',x:W-safe.r-2*g-m-10,y:Ty+(B-g)/2,w:g,h:g,tap:()=>openBoard('title')}]), { id: 'gear', x: W - safe.r - g - m, y: Ty + (B - g) / 2, w: g, h: g, tap: openGate }]; }
  if (screenName === 'menu') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => go('map') }];
  if (screenName === 'board') return [{id:'back',x:Lx,y:Ty,w:B,h:B,tap:()=>go(ranks.from)}];
  if (screenName === 'chefs') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => { chefPick = false; chefPending = false; go('title'); } }];
  if (screenName === 'town' && townFree) return [{ id: 'home', x: Lx, y: Ty, w: B, h: B, tap: () => go('title') }];
  if (screenName === 'town') return [{ id: 'home', x: Lx, y: Ty, w: B, h: B, tap: () => go('title') }, { id: 'book', x: Rx - B - 12, y: Ty, w: B, h: B, tap: () => go('book') }, { id: 'shop', x: Rx, y: Ty, w: B, h: B, tap: () => go('shop') }];
  if (screenName === 'map') return [{ id: 'street', x: Lx, y: Ty, w: B, h: B, tap: () => go('town') }, { id: 'book', x: Rx - B - 12, y: Ty, w: B, h: B, tap: () => go('book') }, { id: 'shop', x: Rx, y: Ty, w: B, h: B, tap: () => go('shop') }];
  if (screenName === 'book') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => go(backTo) }];
  // Every menu screen leaves by the same round Back button, top left.
  if (screenName === 'recipes') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => go(recipeBook.from) }];
  if (screenName === 'boutique') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: decorBack }];
  if (screenName === 'fronts') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: frontBack }];
  if (screenName === 'studio') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: studioBack }];
  if (screenName === 'wardrobe') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => go(WD.from || 'chefs') }];
  if (screenName === 'shop') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => (townUps ? backDistrict(SHOPS[townUps].index) : go(backTo)) }];
  if (screenName === 'online') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => { if (ONLINE.st === 'join') { ONLINE.st = 'menu'; ONLINE.err = ''; } else { onlineClose(); ONLINE.st = 'menu'; go('duo'); } } }];
  if(screenName==='plaza' && !plaza.confirm) {
    const left = (id,tap)=>({id,x:Lx,y:Ty,w:B,h:B,tap});
    const right = (id,x,tap)=>({id,x,y:Ty,w:B,h:B,tap});
    const {page,shop,quick}=plaza;
    if(page==='stalls')return [];
    if(page==='recipes')return [left('back',()=>townPage('levels',{shop,quick}))];
    if(page==='levels')return [
      left('street',()=>{streetShow(districtId(shop));go('town');}),
      right('book',quick?Rx:Rx-B-12,()=>townPage('recipes',{shop,quick})),
      ...(quick?[]:[right('shop',Rx,()=>openTownUps(shop))])
    ];
  }
  if(screenName==='plaza'&&plaza.page==='cook'&&!shiftTown.paused&&!shiftTown.ended)
    return [{id:'pause',x:Lx,y:Ty,w:B,h:B,tap:()=>shiftTown.paused=true},
      {id:'help',x:Rx,y:Ty,w:B,h:B,tap:()=>shiftTown.helpUntil=T+3}];
  if (screenName === 'play' && P?.practice && !P.ended) return [{id:'back',x:Lx,y:Ty,w:B,h:B,tap:()=>go('recipes')},{id:'retryPractice',x:Rx,y:Ty,w:B,h:B,tap:startPractice}];
  if (screenName === 'play' && P?.ended) return [];
  if (screenName === 'play' && P && P.online) return [{ id: 'home', x: Lx, y: Ty, w: B, h: B, tap: requestOnlineExit }];
  if (screenName === 'duo') return [{ id: 'back', x: Lx, y: Ty, w: B, h: B, tap: () => { if (duoPick && !isKids()) duoPick = null; else go('title'); } }];
  // Team Cook's results card has its own Done button, so the corner buttons step aside like they do after a solo shift.
  if (screenName === 'play' && P && (P.free || P.team) && !P.result) return [{ id: 'home', x: Lx, y: Ty, w: B, h: B, tap: () => P.team ? leaveTeam() : go('title') }, { id: 'help', x: Rx, y: Ty, w: B, h: B, tap: () => screen().hint() }];
  if (screenName === 'play' && P && !P.intro && !P.result && !P.paused) return [{ id: 'pause', x: Lx, y: Ty, w: B, h: B, tap: () => { cancelGestures(); P.paused = true; } }, { id: 'help', x: Rx, y: Ty, w: B, h: B, tap: () => screen().hint() }];
  return [];
}
// home: a little house with a door and chimney
// sticker book: a purple book with a star sticker on the cover
function bookIcon(x, y) {
  ctx.save(); ctx.translate(x, y); rr(-22, -26, 44, 52, 7); fs('#ffffff', 3.5); rr(-22, -26, 9, 52, 4); fs('#e2d6ff', 0); line(-13, -24, -13, 24, 2.5, 'rgba(74,42,34,.35)');
  ctx.save(); ctx.translate(5, -2); ctx.rotate(-0.15); circ(0, 0, 13, '#ffffff', 2, '#d8c0b4'); starPath(0, 0, 9); fs('#ffd23d', 2, '#9a6a0a'); ctx.restore();
  rr(-8, 13, 24, 5, 2.5); fs('#ff8fb3', 0); ctx.restore();
}
function homeIcon(x, y, col, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  rr(11, -27, 9, 16, 3); fs('#ffffff', 3.5);
  const roof = () => { ctx.beginPath(); ctx.moveTo(-29, -1); ctx.lineTo(0, -27); ctx.lineTo(29, -1); };
  roof(); inkStroke(13, 6.5);
  rr(-19, -6, 38, 32, 6); fs('#ffffff', 3.5);
  rr(-7, 7, 14, 19, 5); fs(shade(col, -0.25), 3, INK); circ(3, 17, 1.8, '#ffffff', 0);
  ctx.restore();
}
// shop: a shopping bag with a coin on the front
function shopIcon(x, y, col, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, -12, 11, Math.PI, 0); ctx.lineCap = 'round'; inkStroke(9, 4.5);
  ctx.beginPath(); ctx.moveTo(-21, -12); ctx.lineTo(21, -12); ctx.lineTo(25, 26); ctx.quadraticCurveTo(25, 30, 21, 30); ctx.lineTo(-21, 30); ctx.quadraticCurveTo(-25, 30, -25, 26); ctx.closePath(); fs('#ffffff', 3.5);
  rr(-21, -12, 42, 7, 3); fs(shade(col, 0.25), 0);
  coinIcon(0, 11, 11);
  ctx.restore();
}
function drawHud(dt) {
  for (const b of hudButtons()) {
    const sp = hudSpring(b.id); sp.update(dt);
    // b.v: the drawn size when it's smaller than the tap area, centred on the header row (zo_layout.js)
    const vw = b.v || b.w; ctx.save(); ctx.translate(b.x + b.w / 2, b.cyv ?? b.y + b.h / 2);
    const bounce = S().reduceMotion ? 1 : clamp(sp.v, 0.9, 1.1);
    ctx.scale((2 - bounce) * vw / 100, bounce * vw / 100);
    if (b.draw) { b.draw(); ctx.restore(); continue; }
    // (STYLE-GUIDE 3) each corner button: a soft round face and its glyph at one visual size (HUD_GLYPH), optically centred
    if (b.id === 'board' || b.id === 'gear') { roundLight(45); glyph(b.id === 'board' ? 'trophy' : 'gear', 0, 0, HUD_GLYPH, '#c98b6a'); ctx.restore(); continue; }
    const col = { retryPractice: '#ffc23d', street: '#ff8a6a', book: '#c3a2f2', home: '#ff8a6a', shop: '#ffc23d', back: '#c3a2f2', pause: '#c3a2f2', help: '#7fd6c2', chefs: '#ffd56b', trophies: '#ffd56b' }[b.id];
    roundBtn(46, col);
    const badge = r => { const bb = S().reduceMotion ? 0 : Math.abs(Math.sin(T * 4)) * -6; circ(34, -34 + bb, r, '#ff5a5a', 3, '#ffffff'); return bb; };
    if (b.id === 'chefs') { chefHead(PROF.list[PROF.cur], 0, 8, 26); // the chef in their hat, face piece and neck piece (zs_wardrobe.js)
      soft(() => iconAt('plus', 32, 32, 32), '#f0a020'); } // the new-chef badge: a white disc with the plus cut out
    else glyph(b.id === 'retryPractice' ? 'retry' : b.id === 'trophies' ? 'trophy' : b.id, 0, 0, HUD_GLYPH, col);
    if (b.id === 'book' && save.newSticker) badge(14);
    if (b.id === 'shop' && (screenName==='plaza' ? districtAffordable(plaza.shop) : anyAffordable())) { const bb = badge(16); txt('!', 34, -35 + bb, 22, '#ffffff', 'center', 700); }
    ctx.restore();
  }
}
function drawGlove(x, y, press = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1 - press * 0.08, 1 - press * 0.08); ctx.globalAlpha *= 0.95;
  rr(-9, 0, 18, 46, 9); fs('#ffffff', 4); ell(10, 58, 30, 26, '#ffffff', 4); rr(8, 34, 14, 26, 7); fs('#ffffff', 3); rr(20, 38, 14, 24, 7); fs('#ffffff', 3);
  ctx.restore();
}
function drawHint() {
  if (!hint) return; const h = hint, t = h.t, a = Math.max(0, Math.min(1, t * 4, (h.dur - t) * 4));
  ctx.globalAlpha = a; const ph = S().reduceMotion ? 0.25 : (t * 1.6) % 1, press = ph < 0.3 ? ph / 0.3 : 0;
  ctx.beginPath(); ctx.arc(h.x, h.y, 16 + ph * 21, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,255,255,${(1 - ph) * a})`; ctx.stroke();
  ctx.save(); ctx.translate(h.x, h.y);
  const direction = h.y + 100 > VY1 ? -1 : 1;
  ctx.scale(h.x + 44 > VX1 ? -0.85 : 0.85, direction * 0.85);
  drawGlove(0, (1 - press) * 10, press); ctx.restore(); ctx.globalAlpha = 1;
}
function drawRotate() {
  ctx.fillStyle = '#ffe3d3'; ctx.fillRect(0, 0, W, H);
  const s = Math.min(W, H) / 400, a = (Math.sin(T * 2) + 1) / 2 * (Math.PI / 2);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.rotate(-a); rr(-60, -100, 120, 200, 22); fs('#ffffff', 6); circ(0, 82, 8, '#f0e0d8', 3); ctx.restore();
}
// play-time reminder: a gentle nudge on the map, never a lock
let playTime = 0, nudged = false;

/* ---- parent gate ---- */
const gateEl = document.getElementById('gate'), parentEl = document.getElementById('parent');
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
let gateNum = 47, gateIn = '';
const numWords = n => TENS[(n / 10) | 0] + (n % 10 ? '-' + ONES[n % 10] : '');
function newGate() { do { gateNum = 21 + ((Math.random() * 79) | 0); } while (gateNum % 10 === 0); gateIn = ''; document.getElementById('gword').textContent = numWords(gateNum); document.getElementById('gdisp').textContent = '_ _'; }
// then: what opens once the grown-up gets the number right (the parent area unless something else asks, like Save & Sync)
let gateThen = null;
function openGate(then) { gateThen = typeof then === 'function' ? then : null; newGate(); gateEl.classList.remove('hidden'); }
(function buildKeys() {
  const keys = document.getElementById('keys');
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(k => {
    const b = document.createElement('button'); b.textContent = k; b.setAttribute('aria-label', k === '⌫' ? 'delete' : k); if (!k) b.style.visibility = 'hidden';
    b.addEventListener('click', () => {
      if (k === '⌫') gateIn = gateIn.slice(0, -1); else if (gateIn.length < 2) gateIn += k;
      document.getElementById('gdisp').textContent = (gateIn + '__').slice(0, 2).split('').join(' ');
      if (gateIn.length === 2) { if (parseInt(gateIn, 10) === gateNum) { gateEl.classList.add('hidden'); const then = gateThen; gateThen = null; (then || openParent)(); } else { const c = document.getElementById('gateCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); setTimeout(newGate, 350); } }
    });
    keys.appendChild(b);
  });
  document.getElementById('gclose').addEventListener('click', () => { gateThen = null; gateEl.classList.add('hidden'); });
})();
let resetArmed = false;
const chefLabel = () => `Chef ${PROF.cur + 1} (${capName(PROF.list[PROF.cur].kind)})`;
function clearReset() {
  resetArmed = false;
  document.getElementById('resetBtn').textContent = 'Reset ' + chefLabel();
  document.getElementById('resetMsg').textContent = '';
}
function openParent() {
  document.getElementById('optOnline').checked = onlineOn();
  optKids.checked = isKids();
  optBoard.checked = !!boardProfile(); optTie.checked=!!boardChef().ties; boardOptions();
  document.getElementById('optVoice').value = S().voice || 'kids';
  document.getElementById('kidsWho').textContent = chefLabel();
  const s = S(); document.getElementById('musVol').value = s.music; document.getElementById('sfxVol').value = s.sfx;
  document.getElementById('optReduce').checked = s.reduceMotion; document.getElementById('optLeft').checked = s.leftHand; document.getElementById('optSleepy').value = String(s.sleepyMin); document.getElementById('optHoliday').value = s.holiday === 'on' ? 'xmas' : s.holiday || 'auto';
  document.getElementById('backupHeading').textContent = 'Back up ' + chefLabel();
  document.getElementById('resetHeading').textContent = 'Reset ' + chefLabel();
  document.getElementById('loadCode').textContent = 'Restore to ' + chefLabel();
  document.getElementById('characterVol').value = characterVolume();
  clearReset(); restoreCode = null; document.getElementById('saveCode').value = saveCodeOf(); document.getElementById('codeMsg').textContent = ''; parentEl.classList.remove('hidden'); parentEl.querySelector('.wide').scrollTop = 0;
}
document.getElementById('musVol').addEventListener('input', e => { S().music = +e.target.value; Snd.setVolumes(); });
document.getElementById('sfxVol').addEventListener('input', e => { S().character ??= S().sfx; S().sfx = +e.target.value; Snd.setVolumes(); sfx.pop(); });
document.getElementById('characterVol').addEventListener('input', e => {
  S().character = +e.target.value; Voice.stop(); Snd.setVolumes();
});
document.getElementById('characterVol').addEventListener('change', () => sfx.giggle());
// save code: the whole save as text, so a parent can back it up or move it to another device
// Big saves (a chef with full dish albums) are packed with LZW first, as PC2 codes, so the code stays short.
function lzwPack(s) { // s: one byte per character
  let dict = new Map(), next = 256, w = ''; const out = [];
  const code = x => (x.length === 1 ? x.charCodeAt(0) : dict.get(x));
  for (let i = 0; i < s.length; i++) {
    const c = s[i], wc = w + c;
    if (wc.length === 1 || dict.has(wc)) { w = wc; continue; }
    out.push(code(w));
    if (next < 65536) dict.set(wc, next++); else { dict = new Map(); next = 256; }
    w = c;
  }
  if (w) out.push(code(w));
  let b = ''; for (const n of out) b += String.fromCharCode(n >> 8, n & 255);
  return b;
}
function lzwUnpack(b) {
  if (b.length % 2) throw new Error('odd');
  let dict = [], next = 256, prev = null, out = '';
  const get = n => (n < 256 ? String.fromCharCode(n) : dict[n - 256]);
  for (let i = 0; i < b.length; i += 2) {
    const n = (b.charCodeAt(i) << 8) | b.charCodeAt(i + 1);
    let e;
    if (prev !== null && next === 65536) { dict = []; next = 256; e = get(n); if (e == null) throw new Error('bad'); }
    else {
      e = n < next || n < 256 ? get(n) : n === next && prev !== null ? prev + prev[0] : null;
      if (e == null) throw new Error('bad');
      if (prev !== null) { dict.push(prev + e[0]); next++; }
    }
    out += e; prev = e;
  }
  return out;
}
const saveCodeOf = () => {
  const bytes = unescape(encodeURIComponent(JSON.stringify(save))), pc1 = 'PC1:' + btoa(bytes);
  return pc1.length < 6000 ? pc1 : 'PC2:' + btoa(lzwPack(bytes));
};
function readSaveCode(code) {
  try { code = (code || '').replace(/\s+/g, ''); const v = code.slice(0, 4); if (v !== 'PC1:' && v !== 'PC2:') return null;
    const bytes = atob(code.slice(4)), o = JSON.parse(decodeURIComponent(escape(v === 'PC2:' ? lzwUnpack(bytes) : bytes)));
    return o && typeof o === 'object' && typeof o.coins === 'number' && o.levels && typeof o.levels === 'object' ? o : null; } catch (e) { return null; }
}
let restoreCode = null;
const codeInput = document.getElementById('saveCode'), codeMsg = document.getElementById('codeMsg');
function clearRestore() {
  restoreCode = null;
  codeMsg.textContent = '';
}
codeInput.addEventListener('input', () => { clearReset(); clearRestore(); });
document.getElementById('copyCode').addEventListener('click', async () => {
  clearRestore();
  clearReset();
  const code = codeInput.value = saveCodeOf();
  let copied = false;
  try {
    await navigator.clipboard.writeText(code);
    copied = true;
  } catch (e) {
    if (codeInput.value !== code || restoreCode) return;
    codeInput.select();
    try { copied = document.execCommand('copy'); } catch (e) {}
  }
  if (codeInput.value === code && !restoreCode)
    codeMsg.textContent = copied ? 'Copied! Paste it into Notes to keep it safe.' : 'Select the code above and copy it.';
});
document.getElementById('loadCode').addEventListener('click', () => {
  clearReset();
  const code = codeInput.value.trim(), o = readSaveCode(code);
  if (!o) { clearRestore(); codeMsg.textContent = "That code doesn't look right. Paste the whole code, starting with PC1: or PC2:"; return; }
  if (restoreCode !== code) {
    restoreCode = code;
    codeMsg.textContent = `This code has ${o.coins} coins. Tap Restore again to replace progress for ${chefLabel()}. Their current progress is kept as a recovery copy.`;
    return;
  }
  clearRestore();
  const next = kidsSafe(normalizeSave(o));
  next.settings = save.settings;
  // keep this chef's progress as a recovery copy first (Save & Sync > Recovery copies brings it back)
  // If the copy can't be kept (storage full or refused), stop: nothing is replaced.
  let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  if (!keptCopy(SAVE_KEY, raw, 'code', PROF.list[PROF.cur].id)) { codeMsg.textContent = NO_COPY_MSG; return; }
  if (!writeVerified(SAVE_KEY, next)) {
    codeMsg.textContent = "Couldn't verify the save. Keep your code and check device storage.";
    return;
  }
  save = next;
  bgCache.clear(); curShop = 'bakery';
  clearReset();
  codeMsg.textContent = 'Progress restored for ' + chefLabel() + '.';
});
document.getElementById('resetBtn').addEventListener('click', () => {
  clearRestore();
  if (resetArmed !== SAVE_KEY) {
    resetArmed = SAVE_KEY;
    document.getElementById('resetMsg').textContent = 'Tap again to erase coins, stars and upgrades for ' + chefLabel() + '.';
    return;
  }
  clearReset();
  const next = kidsSafe(freshSave());
  next.settings = save.settings;
  const msg = document.getElementById('resetMsg');
  // a mistaken erase can be undone: the progress before it stays as a recovery copy (Save & Sync)
  let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  if (!keptCopy(SAVE_KEY, raw, 'reset', PROF.list[PROF.cur].id)) { msg.textContent = NO_COPY_MSG; return; }
  if (!writeVerified(SAVE_KEY, next)) {
    msg.textContent = 'Could not verify the reset. Check device storage.';
    return;
  }
  save = next; bgCache.clear(); curShop = 'bakery';
  optBoard.checked=false; removeBoard(boardChef()); boardOptions();
  codeInput.value = saveCodeOf();
  msg.textContent = 'Progress erased for ' + chefLabel() + '.';
});
document.getElementById('doneBtn').addEventListener('click', () => {
  const s = S(); s.reduceMotion = document.getElementById('optReduce').checked; s.leftHand = document.getElementById('optLeft').checked; s.sleepyMin = parseInt(document.getElementById('optSleepy').value, 10); s.holiday = document.getElementById('optHoliday').value; spriteCache.clear();
  const pr = PROF.list[PROF.cur], was = !!pr.kids;
  pr.kids = document.getElementById('optKids').checked;
  if (pr.kids && !was) save.mode = 'relaxed'; // Kids mode starts with no timers
  s.voice = document.getElementById('optVoice').value;
  s.online = document.getElementById('optOnline').checked;
  const saved = persist();
  setBoardOption();
  if (!saveProfiles() || !saved) saveNotice(false, 'Settings only apply for now. Check storage.');
  if (pr.kids !== was && screenName !== 'title') go('title');
  Snd.setVolumes(); bgCache.clear(); playTime = 0; nudged = false; parentEl.classList.add('hidden');
});

/* ---- main loop ---- */
let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; T += dt; /* a frame stamped before the page loaded would step the clock back */
  SPR_COLS = xmas() ? SPR_XMAS : SPR_NORMAL;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (portrait()) { if (typeof liveMatch === 'function' && liveMatch() && !link.local) holdLocal(true); drawRotate(); requestAnimationFrame(frame); return; } // an online match pauses for both, as when the app is hidden
  const overlay = !gateEl.classList.contains('hidden') || !parentEl.classList.contains('hidden');
  if (!overlay && !document.hidden) playTime += dt;
  if (!nudged && S().sleepyMin > 0 && playTime > S().sleepyMin * 60 && screenName === 'map') { nudged = true; popup(500, 320, 'Time for a little break?', '#ffffff', 40); }
  updateFx(dt); updateTrans(dt); Snd.musicTick();
  if (screen().update) screen().update(dt);
  if (hint) { hint.t += dt; if (hint.t > hint.dur) hint = null; }
  ctx.save(); ctx.translate(OX, OY); ctx.scale(SC, SC);
  screen().draw(); BTN_LBL = true; drawHint(); drawStickerToast(dt);
  if (leaveMatch) drawLeaveMatch();
  ctx.restore();
  for (const r of rings) { ctx.beginPath(); ctx.arc(r.x, r.y, 10 + r.t * 90, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,255,255,${1 - r.t * 2})`; ctx.stroke(); }
  if (!leaveMatch) drawHud(dt);
  drawTrans();
  requestAnimationFrame(frame);
}
resize();
if (document.fonts && document.fonts.load) Promise.all([500, 600, 700].map(w => document.fonts.load(`${w} 40px ${FONT_NAME}`))).then(() => { spriteCache.clear(); bgCache.clear(); }).catch(() => {});
if (screen().enter) screen().enter();
requestAnimationFrame(frame);

