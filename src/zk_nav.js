/* =====================================================================
   EASIER TO FIND YOUR WAY AROUND
   The title has four places to go (Play, My Café, Shop, Online), a Save & Sync button and a Settings card
   with Family Settings behind the parent gate. Play holds Food Street, Free Kitchen and 2 Players.
   My Café is for using what you own; the Shop is for getting new things. The end-of-shift card shows
   one next goal. Every new menu lists its taps as boxes in stage units (targets()), which
   tools/test/navigation.mjs checks for size, overlap and reach on phones and iPads.
   ===================================================================== */
// (fn gets the tap's stage point, for a target that cares where in it the tap landed: My Café's colour tiles)
const navTap = (list, s) => { for (const t of list) if (inBox(s, t.x, t.y, t.w, t.h)) { if (t.press) bS(t.press).kick(-5); t.fn(s); return true; } return false; };
// A plain menu button from a target: the glossy pill with its label.
const navBtn = t => cafeButton(t.x, t.y, t.w, t.label, t.col, t.h);

/* ---------- the four places on the title ---------- */
const NAV_MAIN = [
  { id: 'mPlay', label: 'Play', col: '#4fcf7a' },
  { id: 'mCafe', label: 'My Café', col: '#ff8fb3' },
  { id: 'mShop', label: 'Shop', col: '#ffc23d' },
  { id: 'mOnline', label: 'Online', col: '#8fc3ff' }];
let navCard = null, navAfterGate = null; // the small card open on the title: 'settings', 'sync' or 'online'
const syncLabel = () => (typeof syncStatus === 'function' && syncStatus()) || 'On this device';
function navMain(id) {
  if (id === 'mPlay') go('playhub');
  else if (id === 'mCafe') go('mycafe');
  else if (id === 'mShop') { backTo = 'title'; go('shop'); }
  else if (onlineOK()) go('online');
  else { navCard = 'online'; sfx.pop(1.1); }
}
{ const tb = titleButtons;
  titleButtons = function () { return isKids() ? tb() : NAV_MAIN.map((b, i) => ({ ...b, x: 500 + (i - 1.5) * (230 + SP.m), w: 222, h: 100 })); }; } // tap areas 230 wide, SP.m apart
function wifiIcon(x, y, k = 1, col = '#ffffff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round';
  for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(0, 14, r * 11, -Math.PI * 0.78, -Math.PI * 0.22); inkStroke(10, 5, col); }
  circ(0, 14, 6, col, 3, INK); ctx.restore();
}
{ const dt = drawTitleButtons;
  drawTitleButtons = function () {
    if (isKids()) return dt();
    titleButtons().forEach((b, i) => {
      const k = bS(b.id).v * (i === 0 && !S().reduceMotion ? 1 + Math.sin(T * 3) * 0.03 : 1), oc = shade(b.col, -0.5);
      ctx.save(); ctx.translate(b.x, 556); ctx.scale(k, k); BTN_DOWN = bS(b.id).v < 0.97; button(0, 0, b.w, b.h, b.col); BTN_DOWN = false;
      const ix = -b.w / 2 + 44;
      glyph({ mPlay: 'play', mCafe: 'home', mShop: 'shop', mOnline: 'wifi' }[b.id], ix, -4, TITLE_GLYPH, b.col);
      if (b.id === 'mOnline' && !onlineOK()) { ctx.save(); ctx.translate(ix + 20, 16); soft(() => lockIcon(0, 0, 0.55), b.col); ctx.restore(); }
      fittedLabel(b.label, 30, -4, b.w - 108, 36, '#ffffff', 700, oc);
      ctx.restore();
    });
  };
}
// The four main buttons win over the puppy and the walkers that stroll past them.
function navTitleTargets() {
  if (navCard) return navCardTargets();
  if (isKids() || wnShow) return [];
  return titleButtons().map(b => ({ id: b.id, x: b.x, y: 556, w: b.w + 8, h: b.h + 12, fn: () => { pressBtn(b.id); later(0.15, () => navMain(b.id)); } }));
}
{ const tUpd = screens.title.update, tDraw = screens.title.draw, tDown = screens.title.down, tHint = screens.title.hint;
  screens.title.update = function (dt) { tUpd.call(this, dt); NAV_MAIN.forEach(b => bS(b.id).update(dt)); };
  screens.title.draw = function () { tDraw.call(this); if (navCard && !wnShow) drawNavCard(); };
  screens.title.down = function (p) {
    if (navCard && !wnShow) { if (!navTap(navCardTargets(), p.s) && !inBox(p.s, 500, 320, navCardW() + 20, 470)) navCard = null; return true; }
    if (navTap(navTitleTargets(), p.s)) return true;
    return tDown.call(this, p);
  };
  screens.title.hint = function () { if (!navCard) tHint.call(this); };
  screens.title.targets = navTitleTargets;
}

/* ---------- the small cards on the title: Settings, Saved on this device, Online is off ---------- */
function navToggle(id) {
  const s = S();
  if (id === 'music') { if (s.music > 0) { s.musicWas = s.music; s.music = 0; } else s.music = s.musicWas || 0.35; }
  else if (id === 'sfx') { if (s.sfx > 0) { s.sfxWas = s.sfx; s.sfx = 0; } else s.sfx = s.sfxWas || 0.85; }
  else { s.leftHand = !s.leftHand; spriteCache.clear(); bgCache.clear(); }
  Snd.setVolumes(); persist(); sfx.pop(1.1); buzz();
}
const navToggles = () => [['music', 'Music', S().music > 0], ['sfx', 'Sounds', S().sfx > 0], ['left', 'Left hand', !!S().leftHand]];
function navCardTargets() {
  const close = () => { navCard = null; sfx.pop(0.9); };
  // (STYLE-GUIDE 4.1) every card's buttons: 88 tall, SP.m apart, one centred row SP.xl above the card's bottom
  if (navCard === 'settings') return [
    ...centreRow(navToggles().map(([id, label, on], i) => ({ id: 't' + id, y: 248, w: 196, h: 104, label, on, fn: () => navToggle(id) }))),
    // How to play (Grandma's lesson, zz_tutorial.js) beside Family Settings
    ...centreRow([{ id: 'howto', y: 364, w: isKids() ? 280 : 296, h: 96, fn: () => { navCard = null; sfx.pop(1.1); startTutorial({ kind: 'title' }); } },
      { id: 'family', y: 364, w: isKids() ? 280 : 296, h: 96, fn: () => { navCard = null; sfx.pop(1.1); openGate(); } }]),
    { id: 'done', x: 500, y: cardBtnY(460), w: 240, h: 88, label: 'Done', col: '#4fcf7a', fn: close }];
  if (navCard === 'sync') return [{ id: 'done', x: 500, y: cardBtnY(460), w: 240, h: 88, label: 'OK', col: '#4fcf7a', fn: close }];
  if (navCard === 'online') return centreRow([
    { id: 'ask', y: cardBtnY(460), w: 260, h: 88, label: 'Ask a grown-up', col: '#9a6ad8', fn: () => { navCard = null; navAfterGate = 'online'; sfx.pop(1.1); openGate(); } },
    { id: 'notnow', y: cardBtnY(460), w: 260, h: 88, label: 'Not now', col: '#c3a2f2', fn: close }]);
  return [];
}
const navCardW = () => (navCard === 'settings' && !isKids() ? 680 : 640); // the Settings toggles need a little more room than 640 (Kids mode's card is left as it is)
function drawNavCard() {
  dim(); drawCard(navCardW(), 460);
  const T0 = navCardTargets();
  if (navCard === 'settings') {
    txt('Settings', 500, 142, 42, '#ff5a7a', 'center', 700, true, '#8a3a2e');
    T0.forEach(t => {
      if (t.id === 'done') return navBtn(t);
      ctx.save(); ctx.translate(t.x, t.y);
      if (t.id === 'howto') {
        button(0, 0, t.w, t.h, '#ff9a6a'); drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'glasses', mood: 'happy', blink: 0, arr: 3 }, -t.w / 2 + 46, 10, 24);
        fittedLabel('How to play', 24, -14, t.w - 120, 30, '#ffffff', 700, '#9a3a1a');
        fittedLabel('With Grandma', 24, 20, t.w - 120, TY.min, '#fff0e6', 700);
      } else if (t.id === 'family') {
        button(0, 0, t.w, t.h, '#9a6ad8'); soft(() => lockIcon(-t.w / 2 + 46, 4, 0.9), '#9a6ad8');
        fittedLabel('Family Settings', 24, -14, t.w - 120, 30, '#ffffff', 700, '#4a2a8a');
        fittedLabel('For grown-ups', 24, 20, t.w - 120, TY.min, '#f3e8ff', 700);
      } else {
        button(0, 0, t.w, t.h, t.on ? '#4fcf7a' : '#cdbfb8');
        const ix = -t.w / 2 + 40;
        glyph({ tmusic: 'music', tsfx: 'sound' }[t.id] || 'hand', ix + 2, 0, 38, t.on ? '#4fcf7a' : '#cdbfb8');
        fittedLabel(t.label, 22, -14, t.w - 80, 24, '#ffffff', 700, t.on ? '#1f7a3e' : '#6a5a54');
        fittedLabel(t.on ? 'On' : 'Off', 22, 18, t.w - 80, 22, '#ffffff', 700, t.on ? '#1f7a3e' : '#6a5a54');
      }
      ctx.restore();
    });
  } else if (navCard === 'sync') {
    ctx.save(); ctx.translate(500, 170); navCloud(0, 0, 1.3); ctx.restore();
    txt('Saved on this device', 500, 250, 38, '#ff5a7a', 'center', 700, true, '#8a3a2e');
    fittedLabel('Your stars, coins and stickers are saved here.', 500, 304, 560, TY.body);
    fittedLabel('For now your progress stays on this device.', 500, 340, 560, TY.body);
    fittedLabel('A grown-up can make a backup code in Family Settings.', 500, 376, 576, TY.min, '#8a5a4a', 600);
    T0.forEach(navBtn);
  } else if (navCard === 'online') {
    [-1, 1].forEach(sg => { ctx.save(); ctx.translate(500 + sg * 80, 164); rr(-30, -46, 60, 92, 12); fs('#2f2a3a', 4, '#5a4a5a'); rr(-24, -38, 48, 74, 7); fs(vgrad(-38, 36, '#ffe8dc', '#ffd0bc'), 0); ctx.restore(); });
    // (layout audit) everything 12 higher, so the last note keeps about SP.l from the buttons (it was 3 px on 568x320)
    wifiIcon(500, 140, 0.9, '#9fd6ff'); lockIcon(500, 184, 0.8);
    txt('Online play is off', 500, 238, 38, '#3fa0d8', 'center', 700, true, '#1f4a7a');
    fittedLabel('A grown-up has to switch it on first.', 500, 282, 560, TY.body);
    // the two notes wrap rather than shrink (TY.min)
    wrapLabel('Ask a grown-up to open Family Settings and turn on Online play.', 500, 328, 560, TY.min, '#8a5a4a', 600, 2, 25);
    wrapLabel('2 Players on this device works without the internet: it\'s in Play.', 500, 386, 560, TY.min, '#8a5a4a', 600, 2, 25);
    T0.forEach(navBtn);
  }
}
// a little cloud with a green tick: progress is saved
function navCloud(x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(-16, 4, 15, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(0, -8, 19, Math.PI, 0); ctx.arc(18, 2, 14, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); fs('#ffffff', 3.5, '#5a7a9a');
  circ(14, 14, 11, '#4fcf7a', 3, '#1f7a3e'); line(9, 14, 13, 18, 3, '#fff'); line(13, 18, 19, 10, 3, '#fff');
  ctx.restore();
}
function openSync() { if (screens.sync) go('sync'); else { navCard = 'sync'; sfx.pop(1.1); } }
// After a grown-up switches on online play from the "Online play is off" card, go straight to it.
document.getElementById('doneBtn').addEventListener('click', () => { const a = navAfterGate; navAfterGate = null; if (a === 'online' && onlineOK() && screenName === 'title') go('online'); });
document.getElementById('gclose').addEventListener('click', () => { navAfterGate = null; });

/* ---------- top buttons: Save & Sync beside the chef, Settings on the gear, Back on the new screens ---------- */
{ const hud = hudButtons;
  hudButtons = function () {
    if (screenName === 'title' && navCard) return [];
    if ((navBought || buyAsk) && (screenName === 'shop' || screenName === 'boutique')) return [];
    const list = hud(), B = hudB(), m = 14, back = tap => ({ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap });
    if (screenName === 'playhub') return [back(() => go('title'))];
    if (screenName === 'mycafe') return [back(() => { const r = myCafe.from; myCafe.from = null; go(r && screens[r] ? r : 'title'); })]; // back to the Shop when opened from it
    if (screenName === 'title' && list.length) {
      const gear = list.find(b => b.id === 'gear'), ch = list.find(b => b.id === 'chefs');
      if (gear) gear.tap = () => { navCard = 'settings'; sfx.pop(1.1); };
      // The label under the cloud is wider than the cloud, so the button moves right until the label clears
      // the chef by as much as the cloud does, never past the sign's left edge (stage x 228).
      const room = ch && gear ? OX + 228 * SC - 10 - (ch.x + ch.w + 12 + gear.w * 1.32) : 0, shift = clamp(room, 0, gear.w * 0.32 + 8);
      if (ch && gear && !isKids()) { const sx = ch.x + ch.w + 12 + shift; list.push({ id: 'sync', x: sx, y: gear.y, w: gear.w, h: gear.h, tap: openSync, draw: () => {
        circ(0, 0, 45, glow(0, 0, 45, '#eef8ff'), 4, '#5a8ab0'); navCloud(0, 0, 1.25);
        // Two lines, each 24 units (about TY.min on a small phone): "Save & Sync" and the status on one line. The label
        // is as wide as the status and sits under the chef's row, so it clears the chef; it never passes the safe edge.
        ctx.font = `600 24px ${FONT}`; const st = syncLabel(), lw = Math.max(164, ctx.measureText(st).width + 2 * SP.m), k = gear.w / 100;
        // (layout audit) and it keeps SP.s clear of the sign's left edge (it ran 15-20 px under it on 568x320 and iPads):
        // it slides left as far as that takes, but never past HUD_M inside the safe area
        const cx = sx + gear.w / 2, sign = OX + 228 * SC - SP.s, minDx = (safe.l + HUD_M - (cx - lw / 2 * k)) / k;
        const dx = Math.max(minDx, Math.min(Math.max(0, minDx), (sign - (cx + lw / 2 * k)) / k)), top = 50 * ch.h / gear.w + 6;
        rr(dx - lw / 2, top, lw, 58, 18); fs('#fff8ee', 3, '#ac6f51');
        fittedLabel('Save & Sync', dx, top + 16, lw - 2 * SP.s, 24); fittedLabel(st, dx, top + 41, lw - 2 * SP.s, 24, '#8a5a4a', 600); } }); }
    }
    if (screenName === 'online') { const b = list.find(q => q.id === 'back'); if (b) b.tap = () => { if (ONLINE.st === 'join') { ONLINE.st = 'menu'; ONLINE.err = ''; } else { onlineClose(); ONLINE.st = 'menu'; go('title'); } }; }
    // 2 Players lives inside Play now, so its Back goes there (Kids mode has no Play screen).
    if (screenName === 'duo' && !isKids()) { const b = list.find(q => q.id === 'back'); if (b) b.tap = () => { if (duoPick) duoPick = null; else go('playhub'); }; }
    return list;
  };
}
// Online play has its own button on the title; 2 Players is only for players on this device.
{ const dm = duoModes;
  duoModes = function () {
    const list = dm().filter(c => c.id !== 'dOnline'), n = list.length, xs = n === 4 ? [134, 378, 622, 866] : n === 3 ? [180, 500, 820] : [290, 710], k = n === 4 ? 0.66 : n === 3 ? 0.84 : 1;
    list.forEach((c, i) => { c.x = xs[i]; c.k = k; }); return list;
  };
}
// A new chef starts in the standard game; a grown-up switches Kids mode on in Family Settings.
{ const ac = addChef; addChef = function (kind, col) { const ok = ac(kind, col); if (ok) { const pr = PROF.list[PROF.cur]; if (pr.kids === undefined) { pr.kids = false; saveProfiles(); } } return ok; }; }

/* ---------- Play: Food Street, Free Kitchen and 2 Players ---------- */
// The three cards are centred in the room between the header and the note at the bottom.
const PLAY_Y = 320;
let PLAY_NOTE_Y = 560; // the note under the cards (zz_tutorial.js moves it down to make room for How to play)
function navCardFrame(id, x, k, title, sub, bg, art) {
  const s = bS(id).v * k, four = k < 0.8; ctx.save(); ctx.translate(x, PLAY_Y); ctx.scale(s, s);
  softShadow(-180, -170, 360, 340, 32, 14, 6, 0.25, 5); rr(-180, -170, 360, 340, 32); fs('#fff8f0', 5, '#c98b6a');
  stitch(-171, -161, 342, 322, 25);
  // Four cards (Story, Dec 19): the cards are smaller, so the window is shorter and the words keep TY.min on screen
  // (TY.min / scale); the line under the title wraps onto two lines.
  if (four) { const f = TY.min / k; playWindow(300, 150, -150, bg); ctx.save(); ctx.translate(0, -24); ctx.scale(0.86, 0.86); art(); ctx.restore();
    txt(title, 0, 38, Math.max(36, f + 4), INK, 'center', 700); wrapLabel(sub, 0, 112, 320, f, '#77432d', 600, 2, f * 1.08); }
  else { playWindow(300, 190, -144, bg); art();
    // the line under the title wraps rather than shrinks, so it stays TY.min or more on screen (27 x 0.84 = 22.7)
    txt(title, 0, 78, 36, INK, 'center', 700); wrapLabel(sub, 0, 127, 300, 27, '#77432d', 600, 2, 29); }
  ctx.restore();
}
const PLAY_CARDS = [
  { id: 'pStreet', x: 180, title: 'Food Street', sub: 'Levels, stars and new shops', bg: '#ffe2cc', go: () => { townFree = false; go('town'); } },
  { id: 'pFree', x: 500, title: 'Free Kitchen', sub: 'Cook anything. No timer.', bg: '#ffe4ee', go: () => { townFree = true; go('town'); } },
  { id: 'pDuo', x: 820, title: '2 Players', sub: 'On this device. No internet.', bg: '#dcefff', go: () => { duoPick = null; go('duo'); } }];
// Three cards at 0.84 (centred 320 apart), or four at 0.62 (centred 239 apart, the tap areas SP.m apart).
const playK = () => (PLAY_CARDS.length > 3 ? 0.62 : 0.84);
const playX = i => { const n = PLAY_CARDS.length, step = n > 3 ? 239 : 320; return 500 + (i - (n - 1) / 2) * step; };
screens.playhub = {
  enter() { Snd.setMood('menu'); },
  update(dt) { PLAY_CARDS.forEach(c => bS(c.id).update(dt)); },
  targets() { const k = playK(); return PLAY_CARDS.map((c, i) => ({ id: c.id, x: playX(i), y: PLAY_Y, w: 360 * k - 4, h: 340 * k, fn: () => { pressBtn(c.id); later(0.15, c.go); } })); },
  draw() {
    drawMapBg(false);
    menuTitle('Play');
    const [c1, c2] = duoChefs();
    PLAY_CARDS.forEach((c, i) => navCardFrame(c.id, playX(i), playK(), c.title, c.sub, c.bg, () => {
      if (c.id === 'pStreet') { blit(storeMini(cafeTier(), frontLook()), -62, -54, 300, 200, 0.4); blit(shopMini('pizza'), 66, -54, 300, 230, 0.36); }
      else if (c.id === 'pFree') { ell(0, 16, 40, 5, 'rgba(100,54,27,.24)', 0); drawCupcake({ frost: 'straw', tf: ['vanilla', 'straw', 'choc'], spr: true, cherry: true, state: 'baked' }, -54, 0, 0.42); drawCupcake({ frost: 'choc', spr: true, cherry: true, state: 'baked' }, 54, 0, 0.42); }
      else if (c.id === 'pStory') { ell(-40, 22, 50, 6, 'rgba(100,54,27,.2)', 0); drawCritter({ ...GRAN, mood: 'happy', blink: 0, arr: 4 }, -50, -30, 48); storyBook(62, -18, 0.95, true); }
      else { drawCritter({ ...c1, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 1 }, -60, -36, 44); drawCritter({ ...c2, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 2 }, 60, -36, 44); heartIcon(0, -86, 18, true); }
    }));
    fittedLabel('Online play with a friend far away is on the title, under Online.', 500, PLAY_NOTE_Y, 800, TY.min, '#8a5a4a', 600);
    drawParts();
  },
  down(p) { return navTap(this.targets(), p.s); },
  hint() { showHint({ type: 'tap', x: playX(0), y: PLAY_Y + 70 }); }
};

/* ---------- My Café: pick a café, then Decor, Equipment or Inventory ----------
   Built as a shell: each tab is one entry in MYCAFE_TABS with its own draw(shop) and targets(shop),
   so later work (live previews, themed decor sets) can add or swap a tab without touching the rest. */
const myCafe = { shop: 'bakery', tab: 'decor', page: 0 };
// Rows (STYLE-GUIDE 4.1): the café picker under the header, the tabs, then the panel, SP.m apart.
const MY_ROW = HDR.row2 + 46, MY_TABY = MY_ROW + 46 + SP.m + 44, MY_TOP = MY_TABY + 44 + SP.xs, MY_BOT = 606; // (the tabs are drawn 72 tall, so they still end about SP.s above the panel)
const MY_IN = MY_TOP + 12; // the first tap row's top: its button (drawn 80 in an 86 tap) starts 15 inside the panel (it was 11)
const MY_STEP = 86 + SP.m; // row to row in the panel: the taps SP.m apart (8 CSS px on the smallest phone); the last row's button ends 11 above the panel's foot (it was 5; Dec 18 audit)
const MY_PL = 18, MY_PR = 982; // the panel's left and right edges (the café row and tabs line up with them); 18 keeps it 16 px inside the screen on a 4:3 iPad, where the stage fills the width
const MY_EQ_N = 6; // Equipment tiles a page
const myCafeShops = () => streetIds().filter(id => id === 'bakery' || isOpen(id));
const myEquip = shop => UPS.filter(u => u.shop === shop && u.tab !== 1 && u.tab !== 2 && upNow(u) > 0);
let navShopPick = null; // which shop the Shop should show when it opens
function navOpenShop(shop, tab, focus) {
  shopTab = tab; if (focus) shopFocus = { id: focus, until: T + 5 };
  if (SHOPS[shop]?.district && focus) { townNext = shop; go('shop'); return; } // a kitchen's own page, as from its card
  navShopPick = shop; backTo = screenName === 'play' ? 'map' : screenName; go('shop');
}
{ const se = screens.shop.enter; screens.shop.enter = function () { se.call(this); if (navShopPick) { mkShop = navShopPick; navShopPick = null; } }; }
function myTile(x, y, w, h, icon, big, small) {
  rr(x - w / 2, y - h / 2, w, h, 20); fs('#ffffff', 3, '#e0c0b0'); icon(x - w / 2 + 40, y);
  fittedLabel(String(big), x + 26, y - 12, w - 96, 26); fittedLabel(small, x + 26, y + 18, w - 96, 18, '#8a5a4a', 600);
}
const MYCAFE_TABS = [
  { id: 'decor', label: 'Decor', col: '#ff8fb3',
    targets: shop => [
      { id: 'dPreview', x: 281, y: 432, w: 430, h: 184, fn: () => { mkShop = shop; navReturn = 'mycafe'; go('boutique'); } },
      { id: 'dSets', x: 742, y: 428, w: 380, h: 88, label: 'Pick decor', col: '#9855ad', fn: () => { mkShop = shop; navReturn = 'mycafe'; go('boutique'); } }], // (zl_mycafe.js replaces this tab)
    draw(shop, T0) {
      roomPreview(shop, shopRoom(shop), 66, 340, 430);
      const used = fittedPieces(shop).filter(Boolean).length, ups = DECOR_UPS.filter(k => upLv(k, shop)).length;
      fittedLabel(`${used} of ${pieces.length} decor spots used`, 281, 553, 420, 22);
      fittedLabel(ups ? `${ups} decor upgrade${ups > 1 ? 's' : ''} up too` : 'Tap the picture to pick decor', 281, 583, 420, 19, '#8a5a4a', 600);
      fittedLabel('Use what you own', 742, 366, 380, 26);
      T0.filter(t => t.label).forEach(navBtn);
    } },
  { id: 'equipment', label: 'Equipment', col: '#ffc23d',
    targets(shop) {
      // (STYLE-GUIDE 4.1) tiles 300 wide so every name fits on one line at TY.min with SP.m inside: three a row, six a page
      const all = myEquip(shop), pages = Math.max(1, Math.ceil(all.length / MY_EQ_N)); myCafe.page = Math.min(myCafe.page, pages - 1);
      // a single row of tiles and its Shop button sit together in the middle of the panel
      const R = MY_IN + 43, one = pages === 1 && all.length > 0 && all.length <= 3, rowY = one ? [R + 50] : [R, R + MY_STEP], shopY = one ? R + 50 + 87 + SP.m : R + 2 * MY_STEP; // one row and its button: centred as a group
      const list = all.slice(myCafe.page * MY_EQ_N, myCafe.page * MY_EQ_N + MY_EQ_N).map((u, i, a) => ({ id: 'e' + i, u, x: 500 + ((i % 3) - (Math.min(3, a.length - ((i / 3) | 0) * 3) - 1) / 2) * (300 + SP.m), y: rowY[(i / 3) | 0], w: 300, h: 86, fn: () => { bS('e' + u.id).kick(5); sfx.pop(1.2); } }));
      if (pages > 1) list.push({ id: 'ePrev', x: 106, y: shopY, w: 88, h: 86, label: '<', col: '#9760ad', fn: () => { myCafe.page = (myCafe.page + pages - 1) % pages; sfx.pop(); } },
        { id: 'eNext', x: 290, y: shopY, w: 88, h: 86, label: '>', col: '#9760ad', fn: () => { myCafe.page = (myCafe.page + 1) % pages; sfx.pop(); } });
      list.push({ id: 'eShop', x: pages > 1 ? 742 : 500, y: shopY, w: 380, h: 86, label: 'Get more in the Shop', col: '#e0a020', fn: () => navOpenShop(shop, 0) });
      return list;
    },
    draw(shop, T0) {
      const pages = Math.max(1, Math.ceil(myEquip(shop).length / MY_EQ_N));
      if (!myEquip(shop).length) { fittedLabel('Nothing here yet', 500, MY_IN + 50, 600, 30); wrapLabel('Kitchen upgrades you buy in the Shop show up here, already switched on.', 500, MY_IN + 100, 820, TY.min, '#8a5a4a', 600); }
      T0.forEach(t => {
        if (!t.u) return navBtn(t);
        const u = t.u, lv = upNow(u), k = bS('e' + u.id).v; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
        rr(-t.w / 2, -t.h / 2 + 3, t.w, t.h - 6, 18); fs('#ffffff', 3, '#e0c0b0'); // drawn 80 tall in its 86 tap, like the buttons
        // the picture in a 56-wide space on the left, the name and its level on one line each, SP.m from the right edge
        // ("Speedy glazing rack", the longest, is 199 wide)
        ctx.save(); ctx.translate(-t.w / 2 + SP.m + 28, 2); ctx.scale(0.5, 0.5); upIcon(u.id, 0, 0); ctx.restore();
        const tx = -t.w / 2 + SP.m + 56 + SP.s, tw = t.w / 2 - SP.m - tx;
        fittedLabel(u.name || tierName(shop, lv), tx + tw / 2, -13, tw, TY.min);
        fittedLabel(lv >= u.max ? 'Equipped' : `Level ${lv} of ${u.max}`, tx + tw / 2, 14, tw, TY.min, '#257449', 700);
        ctx.restore();
      });
      if (pages > 1) fittedLabel(`${myCafe.page + 1} / ${pages}`, 198, T0.find(t => t.id === 'ePrev').y, 80, TY.body);
    } },
  { id: 'inventory', label: 'Inventory', col: '#7fd6c2',
    targets: shop => [
      { id: 'iBook', x: anyAlbum() ? 300 : 500, y: 562, w: 320, h: 86, label: 'Sticker book', col: '#9969b9', fn: () => { backTo = 'mycafe'; go('book'); } },
      ...(anyAlbum() ? [{ id: 'iAlbum', x: 700, y: 562, w: 320, h: 86, label: 'Photo albums', col: '#e0794c', fn: () => go('albums') }] : [])],
    draw(shop, T0) {
      const got = STICKERS.filter(st => save.stickers[st.id]).length;
      [[c => coinIcon(c.x, c.y, 20), save.coins, 'Coins'], [c => starIcon(c.x, c.y, 22, true), totalStars(), 'Stars'],
        [c => starIcon(c.x, c.y, 20, false), `${got} of ${STICKERS.length}`, 'Stickers'], [c => { ctx.save(); ctx.translate(c.x, c.y); homeIcon(0, 0, '#ff8fb3', 0.6); ctx.restore(); }, tierName(shop, tierOf(shop)), 'Café look'],
        [c => lockIcon(c.x, c.y + 4, 0.7), `${collectionSize()} of ${collections.length * 10}`, 'Decor pieces'], [c => { ctx.save(); ctx.translate(c.x, c.y); albumIcon(0, 0, 0.7); ctx.restore(); }, albumCount(shop), 'Photos here']]
        .forEach(([icon, big, small], i) => myTile(200 + (i % 3) * 300, [372, 466][(i / 3) | 0], 280, 84, (x, y) => icon({ x, y }), big, small));
      T0.forEach(navBtn);
    } }];
// the tabs on show (a tab can hide itself with off())
const myTabs = () => MYCAFE_TABS.filter(t => !t.off?.());
const myTab = () => myTabs().find(t => t.id === myCafe.tab) || myTabs()[0];
screens.mycafe = {
  enter() { Snd.setMood('menu'); const L = myCafeShops(); if (!L.includes(myCafe.shop)) myCafe.shop = L.includes(curShop) ? curShop : 'bakery'; },
  update(dt) { ['myPrev', 'myNext', 'myShop', ...MYCAFE_TABS.map(t => 'tab_' + t.id)].forEach(id => bS(id).update(dt)); UPS.forEach(u => bS('e' + u.id).update(dt)); },
  targets() {
    const L = myCafeShops(), i = Math.max(0, L.indexOf(myCafe.shop)), turn = d => { myCafe.shop = L[(i + d + L.length) % L.length]; myCafe.page = 0; if (L.length > 1) sfx.pop(); else { sfx.no(); buzz(8); } };
    // The café row (STYLE-GUIDE 4.1): the café card alone, centred on the panel; with more than one café, an arrow
    // each side, SP.m apart. The whole row slides right only if it has to clear the Back button. The look is changed in
    // one place, the Decor tab (the Shop studio's colours live there now), so there's no Customize button.
    const many = L.length > 1, rw = many ? 90 + 440 + 90 + 2 * SP.m : 440, x0 = rowLeft(rw, MY_ROW - 46), cardX = x0 + (many ? 90 + SP.m : 0) + 220;
    // the tabs fill the panel's width exactly: the same left and right edges as the panel (MY_PL to MY_PR)
    const tabs = myTabs(), tw = (MY_PR - MY_PL - (tabs.length - 1) * SP.m) / tabs.length;
    return [
      ...(many ? [{ id: 'myPrev', press: 'myPrev', x: x0 + 45, y: MY_ROW, w: 90, h: 92, fn: () => turn(-1) }, { id: 'myNext', press: 'myNext', x: cardX + 220 + SP.m + 45, y: MY_ROW, w: 90, h: 92, fn: () => turn(1) }] : []),
      { id: 'myShop', press: 'myShop', x: cardX, y: MY_ROW, w: 440, h: 92, fn: () => turn(1) },
      ...tabs.map((t, j) => ({ id: 'tab_' + t.id, press: 'tab_' + t.id, x: MY_PL + tw / 2 + j * (tw + SP.m), y: MY_TABY, w: tw, h: 88, fn: () => { myCafe.tab = t.id; myCafe.page = 0; sfx.pop(1.1); } })),
      ...myTab().targets(myCafe.shop)];
  },
  draw() {
    drawMapBg(false); menuTitle('My Café', '#b64a48'); menuCoins();
    const L = myCafeShops(), id = myCafe.shop, i = L.indexOf(id), T0 = this.targets(), at = q => T0.find(t => t.id === q);
    // the café selector: every open shop, Food Street kitchens included
    if (L.length > 1) [['myPrev', -1], ['myNext', 1]].forEach(([q, d]) => { const t = at(q), k = bS(q).v; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); circ(0, 0, 40, glow(0, 0, 40, '#c3a2f2'), 4, '#6a4aa8'); ctx.beginPath(); ctx.moveTo(-9 * d, -15); ctx.lineTo(11 * d, 0); ctx.lineTo(-9 * d, 15); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); });
    { const t = at('myShop'), k = bS('myShop').v; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
      rr(-t.w / 2, -t.h / 2, t.w, t.h, 26); fs('#fff1a8', 4, '#ffb020');
      ctx.save(); rr(-t.w / 2 + 10, -36, 108, 72, 16); ctx.clip(); blit(id === 'bakery' ? storeMini(cafeTier(), frontLook()) : shopMini(id), -t.w / 2 + 64, 0, 300, id === 'bakery' ? 200 : 230, 0.36); ctx.restore();
      fittedLabel(SHOP_NAME(id), 56, -14, t.w - 160, 28); fittedLabel(`Café ${i + 1} of ${L.length}`, 56, 20, t.w - 160, TY.min, '#8a5a4a', 600);
      { const lx = luxeCafe(id); if (lx) { if (lx.gold) { rr(-t.w / 2, -t.h / 2, t.w, t.h, 26); fs(null, 4, lxGold(-t.h / 2, t.h / 2)); } rankTag(lx, t.w / 2 - 74, -t.h / 2 + 2, 0.75); } }
      ctx.restore(); }
    myTabs().forEach(t => { const b = at('tab_' + t.id), on = t.id === myTab().id, k = bS(b.id).v; ctx.save(); ctx.translate(b.x, b.y); ctx.scale(k, k);
      if (on) button(0, 0, b.w - 8, b.h - 6, t.col); else pill(-(b.w - 8) / 2, -(b.h - 14) / 2, b.w - 8, b.h - 14, '#ffffff', '#e0c0b0');
      fittedLabel(t.label, 0, -3, b.w - 40, 28, on ? '#ffffff' : '#885344', 700, on ? shade(t.col, -0.5) : null); ctx.restore(); });
    boardPanel(MY_PL, MY_TOP, MY_PR - MY_PL, MY_BOT - MY_TOP); // one panel width on every tab, lined up with the tabs
    myTab().draw(id, myTab().targets(id));
    drawParts();
  },
  down(p) { return navTap(this.targets(), p.s); },
  hint() { const t = this.targets().find(q => q.id === 'tab_decor'); showHint({ type: 'tap', x: t.x, y: t.y }); }
};
// The studio and decor screens go back to where they were opened from (My Café or the Shop).
{ const sb = studioBack; studioBack = function () { const r = navReturn; navReturn = null; if (r) return go(r); sb(); }; }
{ const db = decorBack; decorBack = function () { const d = decorStore; if (!d.zoom && !d.confirm && !d.book && navReturn) { const r = navReturn; navReturn = null; return go(r); } db(); }; }

/* ---------- before buying: "Are you sure?" ----------
   Jared, Dec 19: no card after buying that asks to stay or leave, just an "are you sure" before. Every coin purchase
   asks first: the decor and shop front pages have their own cards (decorConfirm, frontConfirm); the Shop's Kitchen,
   Guests and Decor cards, the Makeovers buy and the Chef tab's Buy use this one, drawn like those. Nothing is spent
   until Buy is tapped; Cancel or a tap outside closes it (the corner buttons hide while it's open). The only card after buying is the party for a finished
   decor set (zm_luxe.js, zw_decor.js), and it stays on this page. */
let buyAsk = null; // { name, cost, line, sub, pic(x, y), box, yes(), t }
function askBuy(o) { buyAsk = { ...o, t: T }; sfx.pop(); }
function drawBuyAsk() {
  const b = buyAsk, k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, (T - b.t) * 4)), left = save.coins - b.cost;
  fillView('rgba(64,29,33,.56)'); ctx.save(); ctx.translate(500, 307); ctx.scale(k, k); ctx.translate(-500, -307);
  boardPanel(213, 84, 574, 446);
  fittedLabel('Buy ' + b.name + '?', 500, 134, 519, 32, INK);
  if (!b.box) circ(500, 218, 59, '#fff1dc', 3, '#e0b792'); b.pic(500, 218); // (box: the picture brings its own frame)
  fittedLabel(b.line, 500, 310, 527, 24, '#85513d');
  if (b.sub) fittedLabel(b.sub, 500, 348, 516, TY.min);
  fittedLabel(save.coins + ' coins  -  ' + b.cost + '  =  ' + left + ' left', 500, 388, 514, 23, '#207355');
  cafeButton(361, 466, 218, 'Cancel', '#9462b8', 62);
  cafeButton(631, 466, 240, 'Buy for ' + b.cost, '#218265', 62);
  ctx.restore();
}
function buyAskDown(s) {
  if (T - buyAsk.t < 0.3) return true; // a quick second tap from the one that opened it doesn't buy
  const b = buyAsk, [no, yes] = buyAskTargets();
  if (inBox(s, yes.x, yes.y, yes.w, yes.h)) { buyAsk = null; if (save.coins >= b.cost) b.yes(); else sfx.no(); return true; }
  if (inBox(s, no.x, no.y, no.w, no.h) || !inBox(s, 500, 307, 574, 446)) { buyAsk = null; sfx.pop(0.9); }
  return true;
}
// the card's two tap areas, a little wider than the buttons and 88 tall (44 px on the smallest phone)
function buyAskTargets() { return [{ id: 'askNo', x: 361, y: 466, w: 228, h: 88 }, { id: 'askYes', x: 631, y: 466, w: 250, h: 88 }]; }
// what a Shop card asks: its name, what it does, and which level it is
function askBuyUp(u, lv, yes) {
  const info = u.info || UP_INFO[u.base || u.id] || (u.tab === 1 ? 'It goes up in your café' : 'It works in your kitchen');
  askBuy({ name: u.name || tierName(u.shop || mkShop, lv + 1), cost: u.cost[lv], line: info, sub: u.max > 1 ? 'Level ' + (lv + 1) + ' of ' + u.max : '',
    pic: (x, y) => { ctx.save(); ctx.translate(x, y + 2); ctx.scale(0.9, 0.9); upIcon(u.id, 0, 0); ctx.restore(); },
    yes: () => { if (upNow(u) === lv && canBuy(u)) yes(); } });
}
// the party card for a finished decor set (zm_luxe.js, zw_decor.js draw it; nothing else opens a card after buying)
let navBought = null;
function navBoughtTargets() { return []; }
function drawBought() {}
function boughtDown() { navBought = null; return true; }
for (const name of ['shop', 'boutique']) {
  const sc = screens[name], d0 = sc.draw, dn = sc.down;
  sc.draw = function () { d0.call(this); if (navBought) drawBought(); if (buyAsk) drawBuyAsk(); };
  sc.down = function (p) { if (buyAsk) return buyAskDown(p.s); if (navBought) return boughtDown(p.s); return dn.call(this, p); };
}
{ const sh = screens.shop.hint; screens.shop.hint = function () { if (!navBought && !buyAsk) sh.call(this); }; }
{ const en = screens.shop.enter; screens.shop.enter = function (...a) { buyAsk = null; return en?.apply(this, a); }; }

/* ---------- end of a shift: one next goal, and "Try it" / "Get it" for what just opened ---------- */
// The cheapest thing still to buy for this shop (a pinned decor piece comes first), or else the next shop to open.
function nextGoal(shop) {
  const w = pinnedPiece();
  if (w) { const c = collections[w.set], left = pieceCost(c, w.slot) - save.coins; return { kind: 'decor', name: c.name + ' ' + pieces[w.slot], left, ready: left <= 0, w }; }
  const ups = UPS.filter(u => u.shop === shop && !upLocked(u) && upNow(u) < u.max).sort((a, b) => a.cost[upNow(a)] - b.cost[upNow(b)]);
  if (ups.length) { const u = ups[0], left = u.cost[upNow(u)] - save.coins; return { kind: 'up', u, name: u.name || tierName(shop, upNow(u) + 1), left, ready: left <= 0 }; }
  const next = streetOrder().find(id => !isOpen(id) && (!isKids() || SHOP_LIST.includes(id)));
  if (!next) return null;
  const g = starGate(next); if (!g.prevOpen) return null;
  return g.need ? { kind: 'stars', name: SHOP_NAME(next), need: g.need } : { kind: 'open', name: SHOP_NAME(next), left: shopCost(next) - save.coins, ready: false };
}
const goalText = g => !g ? '' : g.kind === 'stars' ? `${g.need} more stars to open ${g.name}` : g.ready ? `You can get the ${g.name}!` : `${g.left} coins until ${g.kind === 'open' ? '' : 'the '}${g.name}`;
{ const fin = finishLevel;
  finishLevel = function (...a) {
    const out = fin.apply(this, a), r = P?.result;
    if (r && !r.chal && !r.team && !r.beat && !r.practice && !P.online && !P.free && !BATTLE.on) {
      const shop = P.shop || 'bakery';
      r.goal = nextGoal(shop);
      // what just opened: a new shop, the Chef Challenge or the Expert row can be tried straight away
      const opened = openableNow()[0];
      r.navTry = !r.unlock ? null : opened && r.unlock === `You can open ${SHOP_NAME(opened)}!` ? { kind: 'shop', id: opened } : /^Chef Challenge/.test(r.unlock) ? { kind: 'chal', id: shop } : /^Expert/.test(r.unlock) ? { kind: 'expert', id: shop } : null;
    }
    return out;
  };
}
{ const rb = resultButtons;
  resultButtons = function () {
    const a = rb(), r = P?.result;
    if (!r || r.chal || r.team || r.beat) return a;
    const act = r.navTry ? 'try' : r.goal?.ready ? 'get' : null; if (!act) return a;
    const nb = { id: act, c: act === 'try' ? '#b48be8' : '#ff9ab5' }, i = a.findIndex(b => b.id === 'shop');
    if (i >= 0) a[i] = nb; else a.splice(1, 0, nb);
    a.forEach((b, j) => { b.x = 500 + (j - (a.length - 1) / 2) * CARD_SQ_STEP; b.y = RESULT_BY; });
    return a;
  };
}
function navResultGo(id, r) {
  if (id === 'get') { const g = r.goal;
    if (g.kind === 'decor') { mkShop = g.w.id; navReturn = null; go('boutique'); }
    else navOpenShop(g.u.shop || (P.shop || 'bakery'), g.u.tab, g.u.id);
    return; }
  const t = r.navTry;
  if (t.kind === 'expert') { startAny(t.id, MAIN_N); return; }
  townFree = false; streetShow(t.id); go('town');
}
{ const rd = resultDown;
  resultDown = function (p) {
    const r = P.result;
    if (r && !r.chosen && r.t >= 0.5 && !r.details && !r.code && !P.practice)
      for (const b of resultButtons()) if ((b.id === 'try' || b.id === 'get') && inBox(p.s, b.x, b.y, 128, RESULT_TAP_H)) { // the same tap area as the other card buttons
        stS('b-1').kick(-5); sfx.pop(1.1); buzz(); r.chosen = true;
        later(0.15, () => { if (P?.result !== r || trans) return; navResultGo(b.id, r); });
        return true;
      }
    return rd(p);
  };
}
{ const ci = cardIcon;
  cardIcon = function (id, x, y, col, label) {
    if (id === 'try') { starIcon(x, y - 13, 22, true); return fittedLabel('Try it', x, y + 25, 98, 18, '#ffffff', 700, shade(col, -0.5)); }
    if (id === 'get') { glyph('shop', x, y - 13, CARD_GLYPH, col); return fittedLabel('Get it', x, y + 25, 112, TY.min, '#ffffff', 700, shade(col, -0.5)); }
    return ci(id, x, y, col, id === 'next' && label === 'Next' ? 'Next shift' : label);
  };
}
{ const dr = drawResult;
  drawResult = function () {
    dr.apply(this, arguments);
    const r = P.result;
    if (!r || P.practice || r.details || r.code || r.chal || r.team || r.beat || r.unlock || !r.goal || r.t < 1.2) return;
    const k = easeOutBack(Math.min(1, r.t * 3)), gk = S().reduceMotion ? 1 : easeOutBack(Math.min(1, (r.t - 1.2) * 3)), t = goalText(r.goal);
    ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(0, 82); ctx.scale(gk, gk);
    ctx.font = `700 ${TY.min}px ${FONT}`; const w = Math.min(540, ctx.measureText(t).width + 70); // TY.min: 11 CSS px on a 568x320 phone
    rr(-w / 2, -20, w, 40, 20); fs(r.goal.ready ? '#fff1a8' : '#fff8ee', 3, r.goal.ready ? '#c88a10' : '#c98b6a');
    if (r.goal.kind === 'stars') starIcon(-w / 2 + 24, 0, 12, true); else coinIcon(-w / 2 + 24, 0, 12);
    fittedLabel(t, 14, 1, w - 66, TY.min, r.goal.ready ? '#7a4a00' : INK);
    ctx.restore();
  };
}
