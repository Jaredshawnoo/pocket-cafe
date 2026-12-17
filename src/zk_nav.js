/* =====================================================================
   EASIER TO FIND YOUR WAY AROUND
   Home (the title outside Kids mode) shows your café and four places: My Café, Play (that café's levels), Shop and
   More. The gear opens the Settings page (Save & Sync, Leaderboard, Family Settings behind the parent gate); Kids
   mode keeps the small Settings card. More holds Food Street, Free Kitchen, 2 Players, Online, the Sticker book
   and the Leaderboard. My Café is one place per café: Decor, Upgrades (bought there), My things and Rewards. The end-of-shift card shows
   one next goal. Every new menu lists its taps as boxes in stage units (targets()), which
   tools/test/navigation.mjs checks for size, overlap and reach on phones and iPads.
   ===================================================================== */
const navTap = (list, s) => { for (const t of list) if (inBox(s, t.x, t.y, t.w, t.h)) { if (t.press) bS(t.press).kick(-5); t.fn(); return true; } return false; };
// A plain menu button from a target: the glossy pill with its label.
const navBtn = t => cafeButton(t.x, t.y, t.w, t.label, t.col, t.h);

/* ---------- the four places on the home screen (the café itself is drawn by drawHomeBackdrop, zo_home.js) ----------
   Play is first so the hint points at it. Left to right: My Café, Play, Shop, More. The ends stay clear for
   Biscuit the puppy and the advent present. */
const NAV_MAIN = [
  { id: 'mPlay', label: 'Play', col: '#4fcf7a', icon: 'play', x: 406, w: 216 },
  { id: 'mCafe', label: 'My Café', col: '#ff8fb3', icon: 'home', x: 198, w: 176 },
  { id: 'mShop', label: 'Shop', col: '#ffc23d', icon: 'shop', x: 614, w: 176 },
  { id: 'mMore', label: 'More', col: '#8fc3ff', icon: 'more', x: 802, w: 176 }];
let navCard = null, navAfterGate = null; // the small card open on the title or More: 'settings', 'sync' or 'online'
const syncLabel = () => (typeof syncStatus === 'function' && syncStatus()) || 'On this device';
function navMain(id) {
  const shop = homeShop();
  if (id === 'mPlay') playCafe(shop);
  else if (id === 'mCafe') { myCafe.shop = shop; go('mycafe'); }
  else if (id === 'mShop') { backTo = 'title'; if (!SHOPS[shop]?.district) navShopPick = shop; go('shop'); }
  else if (id === 'mMore') go('playhub');
  else if (onlineOK()) go('online');
  else { navCard = 'online'; sfx.pop(1.1); }
}
const navOnline = () => { if (onlineOK()) go('online'); else { navCard = 'online'; sfx.pop(1.1); } };
{ const tb = titleButtons;
  // on wide phones the four buttons grow (up to a quarter) into the room between the puppy and the present
  titleButtons = function () {
    if (isKids()) return tb();
    const room = Math.min(500 - homeEdgeL() - 48, homeEdgeR() - 48 - 500), k = clamp((2 * room - 36) / 744, 1, 1.25);
    return NAV_MAIN.map(b => ({ ...b, x: 500 + (b.x - 500) * k, w: b.w * k, h: 100 }));
  }; }
function wifiIcon(x, y, k = 1, col = '#ffffff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round';
  for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(0, 14, r * 11, -Math.PI * 0.78, -Math.PI * 0.22); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke(); }
  circ(0, 14, 6, col, 3, INK); ctx.restore();
}
{ const dt = drawTitleButtons;
  drawTitleButtons = function () {
    if (isKids()) return dt();
    const shop = homeShop();
    titleButtons().forEach(b => {
      const play = b.id === 'mPlay', k = play && !S().reduceMotion ? 1 + Math.sin(T * 3) * 0.03 : 1;
      ctx.save(); ctx.translate(b.x, 556); ctx.scale(k, k);
      menuBtn({ ...b, x: 0, y: 0, size: play ? 38 : 30, sub: play ? `${SHOPS[shop]?.district ? 'Kitchen' : 'Level'} ${nextLevelOf(shop) + 1}` : null });
      ctx.restore();
    });
  };
}
// The four main buttons win over the puppy and the walkers that stroll past them.
function navTitleTargets() {
  if (navCard) return navCardTargets();
  if (isKids() || wnShow) return [];
  return [...homeTargets(), ...titleButtons().map(b => ({ id: b.id, x: b.x, y: 556, w: b.w + 8, h: b.h + 12, fn: () => { pressBtn(b.id); later(0.15, () => navMain(b.id)); } }))];
}
{ const tUpd = screens.title.update, tDraw = screens.title.draw, tDown = screens.title.down, tHint = screens.title.hint;
  screens.title.update = function (dt) { tUpd.call(this, dt); [...NAV_MAIN.map(b => b.id), 'hPrev', 'hNext', 'hRoom'].forEach(id => bS(id).update(dt)); };
  screens.title.draw = function () { tDraw.call(this); if (navCard && !wnShow) drawNavCard(); };
  screens.title.down = function (p) {
    if (navCard && !wnShow) { if (!navTap(navCardTargets(), p.s) && !inBox(p.s, 500, 320, 660, 470)) navCard = null; return true; }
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
  if (navCard === 'settings') return [
    ...navToggles().map(([id, label, on], i) => ({ id: 't' + id, x: 290 + i * 210, y: 248, w: 196, h: 104, label, on, fn: () => navToggle(id) })),
    { id: 'family', x: 500, y: 372, w: 440, h: 96, fn: () => { navCard = null; sfx.pop(1.1); openGate(); } },
    { id: 'done', x: 500, y: 484, w: 240, h: 88, label: 'Done', col: '#4fcf7a', fn: close }];
  if (navCard === 'sync') return [{ id: 'done', x: 500, y: 470, w: 240, h: 88, label: 'OK', col: '#4fcf7a', fn: close }];
  if (navCard === 'online') return [
    { id: 'ask', x: 366, y: 476, w: 300, h: 88, label: 'Ask a grown-up', col: '#9a6ad8', fn: () => { navCard = null; navAfterGate = 'online'; sfx.pop(1.1); openGate(); } },
    { id: 'notnow', x: 648, y: 476, w: 220, h: 88, label: 'Not now', col: '#c3a2f2', fn: close }];
  return [];
}
function drawNavCard() {
  dim(); drawCard(640, 460);
  const T0 = navCardTargets();
  if (navCard === 'settings') {
    txt('Settings', 500, 142, 42, '#ff5a7a', 'center', 700, true, '#8a3a2e');
    T0.forEach(t => {
      if (t.id === 'done') return navBtn(t);
      ctx.save(); ctx.translate(t.x, t.y);
      if (t.id === 'family') {
        button(0, 0, t.w, t.h, '#9a6ad8'); lockIcon(-t.w / 2 + 46, 4, 0.9);
        fittedLabel('Family Settings', 24, -14, t.w - 120, 30, '#ffffff', 700, '#4a2a8a');
        fittedLabel('For grown-ups', 24, 20, t.w - 120, 19, '#f3e8ff', 700);
      } else {
        button(0, 0, t.w, t.h, t.on ? '#4fcf7a' : '#cdbfb8');
        const ix = -t.w / 2 + 40;
        if (t.id === 'tmusic') { circ(ix - 6, 12, 10, '#ffffff', 3, INK); line(ix + 3, 12, ix + 3, -18, 4, INK); line(ix + 3, -18, ix + 16, -12, 4, INK); }
        else if (t.id === 'tsfx') { rr(ix - 16, -8, 12, 18, 3); fs('#ffffff', 3); ctx.beginPath(); ctx.moveTo(ix - 4, -8); ctx.lineTo(ix + 8, -18); ctx.lineTo(ix + 8, 20); ctx.lineTo(ix - 4, 10); ctx.closePath(); fs('#ffffff', 3); if (t.on) { ctx.beginPath(); ctx.arc(ix + 10, 1, 14, -0.8, 0.8); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); } }
        else { ctx.save(); ctx.translate(ix, -26); ctx.scale(-0.5, 0.5); drawGlove(0, 0, 0); ctx.restore(); }
        fittedLabel(t.label, 22, -14, t.w - 80, 24, '#ffffff', 700, t.on ? '#1f7a3e' : '#6a5a54');
        fittedLabel(t.on ? 'On' : 'Off', 22, 18, t.w - 80, 22, '#ffffff', 700, t.on ? '#1f7a3e' : '#6a5a54');
      }
      ctx.restore();
    });
  } else if (navCard === 'sync') {
    ctx.save(); ctx.translate(500, 170); navCloud(0, 0, 1.3); ctx.restore();
    txt('Saved on this device', 500, 250, 38, '#ff5a7a', 'center', 700, true, '#8a3a2e');
    fittedLabel('Your stars, coins and stickers are saved here.', 500, 304, 560, 23);
    fittedLabel('For now your progress stays on this device.', 500, 340, 560, 23);
    fittedLabel('A grown-up can make a backup code in Family Settings.', 500, 376, 560, 20, '#8a5a4a', 600);
    T0.forEach(navBtn);
  } else if (navCard === 'online') {
    [-1, 1].forEach(sg => { ctx.save(); ctx.translate(500 + sg * 80, 176); rr(-30, -46, 60, 92, 12); fs('#2f2a3a', 4, '#5a4a5a'); rr(-24, -38, 48, 74, 7); fs(vgrad(-38, 36, '#ffe8dc', '#ffd0bc'), 0); ctx.restore(); });
    wifiIcon(500, 160, 0.9, '#9fd6ff'); lockIcon(500, 204, 0.8);
    txt('Online play is off', 500, 268, 38, '#3fa0d8', 'center', 700, true, '#1f4a7a');
    fittedLabel('A grown-up has to switch it on first.', 500, 318, 560, 24);
    fittedLabel('Ask a grown-up to open Family Settings and turn on Online play.', 500, 354, 570, 20, '#8a5a4a', 600);
    fittedLabel('2 Players on this device works without the internet: it\'s in More.', 500, 388, 570, 19, '#8a5a4a', 600);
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
document.getElementById('doneBtn').addEventListener('click', () => { const a = navAfterGate; navAfterGate = null; if (a === 'online' && onlineOK() && (screenName === 'title' || screenName === 'playhub')) go('online'); });
document.getElementById('gclose').addEventListener('click', () => { navAfterGate = null; });

/* ---------- top buttons: Save & Sync beside the chef, Settings on the gear, Back on the new screens ---------- */
let navBought = null; // the "It's yours!" card after buying something
{ const hud = hudButtons;
  hudButtons = function () {
    if ((screenName === 'title' || screenName === 'playhub') && navCard) return [];
    if (navBought && (screenName === 'shop' || screenName === 'boutique')) return [];
    const list = hud(), B = hudB(), m = 14, back = tap => ({ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap });
    if (screenName === 'playhub' || screenName === 'mycafe' || screenName === 'settings') return [back(() => go('title'))];
    if (screenName === 'title' && list.length) {
      const gear = list.find(b => b.id === 'gear'), ch = list.find(b => b.id === 'chefs');
      // the gear opens Settings (with Save & Sync and Family Settings); in Kids mode it's the small card
      if (gear) gear.tap = () => { if (isKids()) { navCard = 'settings'; sfx.pop(1.1); } else go('settings'); };
      // Food Street, one tap from home, beside the chef: the same storefront button the level map uses to go there
      if (ch && !isKids()) list.push({ id: 'street', x: ch.x + ch.w + 14, y: ch.y, w: ch.w, h: ch.h, label: 'Food Street', tap: () => { townFree = false; go('town'); } });
    }
    if (screenName === 'online') { const b = list.find(q => q.id === 'back'); if (b) b.tap = () => { if (ONLINE.st === 'join') { ONLINE.st = 'menu'; ONLINE.err = ''; } else { onlineClose(); ONLINE.st = 'menu'; go(isKids() ? 'title' : 'playhub'); } }; }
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
function navCardFrame(id, x, k, title, sub, bg, art) {
  const s = bS(id).v * k; ctx.save(); ctx.translate(x, 330); ctx.scale(s, s);
  shadowOn(14, 6, 0.25); rr(-180, -170, 360, 340, 32); fs('#fff8f0', 5, '#c98b6a'); shadowOff();
  stitch(-171, -161, 342, 322, 25); playWindow(300, 190, -144, bg); art();
  txt(title, 0, 87, 36, INK, 'center', 700); fittedLabel(sub, 0, 126, 314, 21, '#77432d', 600);
  ctx.restore();
}
// More: every other way to play, plus the sticker book and the leaderboard. Online stays a card a grown-up switches on.
const PLAY_CARDS = [
  { id: 'pStreet', title: 'Food Street', sub: 'Every café and its levels', bg: '#ffe2cc', go: () => { townFree = false; go('town'); } },
  { id: 'pFree', title: 'Free Kitchen', sub: 'Cook anything. No timer.', bg: '#ffe4ee', go: () => { townFree = true; go('town'); } },
  { id: 'pDuo', title: '2 Players', sub: 'On this device', bg: '#dcefff', go: () => { duoPick = null; go('duo'); } },
  { id: 'pOnline', title: 'Online', sub: () => onlineOK() ? 'With a friend far away' : 'A grown-up turns it on', bg: '#e4dcff', go: navOnline },
  { id: 'pBook', title: 'Sticker book', sub: () => `${STICKERS.filter(st => save.stickers[st.id]).length} of ${STICKERS.length} stickers`, bg: '#fff1c8', go: () => { backTo = 'playhub'; go('book'); } },
  { id: 'pBoard', title: 'Leaderboard', sub: 'Stars and wins', bg: '#ffe9c2', go: () => openBoard('playhub') }];
const playCardPos = i => ({ x: [212, 500, 788][i % 3], y: [232, 434][(i / 3) | 0] });
screens.playhub = {
  enter() { Snd.setMood('menu'); navCard = null; },
  update(dt) { PLAY_CARDS.forEach(c => bS(c.id).update(dt)); },
  targets() {
    if (navCard) return navCardTargets();
    return PLAY_CARDS.map((c, i) => ({ id: c.id, ...playCardPos(i), w: 272, h: 186, fn: () => { pressBtn(c.id); later(0.15, c.go); } }));
  },
  draw() {
    drawMapBg(false);
    pill(330, 30, 340, 60, '#fff9ed'); fittedLabel('More', 500, 61, 300, 32, '#b64a48');
    const [c1, c2] = duoChefs();
    PLAY_CARDS.forEach((c, i) => {
      const p = playCardPos(i), w = 272, h = 186, end = menuCard(p.x, p.y, w, h, false, c.id), iy = -h / 2 + 58;
      ctx.save(); rr(-w / 2 + 12, -h / 2 + 12, w - 24, 94, 16); ctx.clip(); ctx.fillStyle = vgrad(-h / 2, -h / 2 + 106, c.bg, '#ffffff'); ctx.fillRect(-w / 2, -h / 2, w, 106); ctx.restore();
      if (c.id === 'pStreet') { blit(storeMini(cafeTier()), -52, iy, 300, 200, 0.29); blit(shopMini('pizza'), 52, iy, 300, 230, 0.27); }
      else if (c.id === 'pFree') { ell(0, iy + 38, 40, 5, 'rgba(100,54,27,.24)', 0); drawCupcake({ frost: 'straw', tf: ['vanilla', 'straw', 'choc'], spr: true, state: 'baked' }, -38, iy + 36, 0.33); drawCupcake({ frost: 'choc', spr: true, cherry: true, state: 'baked' }, 38, iy + 36, 0.33); }
      else if (c.id === 'pDuo') { drawCritter({ ...c1, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 1 }, -40, iy + 6, 30); drawCritter({ ...c2, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 2 }, 40, iy + 6, 30); heartIcon(0, iy - 26, 13, true); }
      else if (c.id === 'pOnline') { wifiIcon(0, iy - 10, 0.85, '#9fd6ff'); if (!onlineOK()) lockIcon(30, iy + 22, 0.62); }
      else if (c.id === 'pBook') bookIcon(0, iy);
      else trophyIcon(0, iy, 1.05);
      fittedLabel(c.title, 0, 44, w - 30, 28); fittedLabel(typeof c.sub === 'function' ? c.sub() : c.sub, 0, 72, w - 30, 18, '#8a5a4a', 600);
      end();
    });
    drawParts();
    if (navCard) drawNavCard();
  },
  down(p) {
    if (navCard) { if (!navTap(navCardTargets(), p.s) && !inBox(p.s, 500, 320, 660, 470)) navCard = null; return true; }
    return navTap(this.targets(), p.s);
  },
  hint() { if (!navCard) showHint({ type: 'tap', x: 212, y: 280 }); }
};

/* ---------- My Café: pick a café, then Decor, Equipment or Inventory ----------
   Built as a shell: each tab is one entry in MYCAFE_TABS with its own draw(shop) and targets(shop),
   so later work (live previews, themed decor sets) can add or swap a tab without touching the rest. */
const myCafe = { shop: 'bakery', tab: 'decor', page: 0 };
const MY_ROW = 176, MY_TABY = 276, MY_TOP = 324, MY_BOT = 610;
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
      { id: 'dSets', x: 742, y: 428, w: 380, h: 88, label: 'Pick decor', col: '#9855ad', fn: () => { mkShop = shop; navReturn = 'mycafe'; go('boutique'); } },
      { id: 'dPaint', x: 742, y: 534, w: 380, h: 88, label: 'Paint colours', col: '#268778', fn: () => { mkShop = shop; navReturn = 'mycafe'; go('studio'); } }],
    draw(shop, T0) {
      roomPreview(shop, shopRoom(shop), 66, 340, 430);
      const used = fittedPieces(shop).filter(Boolean).length, ups = DECOR_UPS.filter(k => upLv(k, shop)).length;
      fittedLabel(`${used} of ${pieces.length} decor spots used`, 281, 553, 420, 22);
      fittedLabel(ups ? `${ups} decor upgrade${ups > 1 ? 's' : ''} up too` : 'Tap the picture to pick decor', 281, 583, 420, 19, '#8a5a4a', 600);
      fittedLabel('Use what you own', 742, 366, 380, 26);
      T0.filter(t => t.label).forEach(navBtn);
    } },
  // Upgrades: every kitchen, guest and decor-bonus upgrade this café has, and its makeover, six to a page.
  // A card buys the next level right here (the same purchase as the Shop); the makeover opens its before/after page.
  { id: 'equipment', label: 'Upgrades', col: '#ffc23d',
    targets(shop) {
      const all = cafeUpList(shop), pages = Math.max(1, Math.ceil(all.length / MY_UP_N)); myCafe.page = Math.min(myCafe.page, pages - 1);
      const list = all.slice(myCafe.page * MY_UP_N, myCafe.page * MY_UP_N + MY_UP_N).map((e, i) => ({ id: 'mu' + i, press: 'mu' + i, e, x: [304, 696][i % 2], y: [389, 517][(i / 2) | 0], w: 376, h: 120, fn() { cafeBuy(e, this); } }));
      if (pages > 1) list.push({ id: 'ePrev', press: 'ePrev', x: 46, y: 453, w: 86, h: 120, fn: () => { myCafe.page = (myCafe.page + pages - 1) % pages; sfx.pop(); } },
        { id: 'eNext', press: 'eNext', x: 954, y: 453, w: 86, h: 120, fn: () => { myCafe.page = (myCafe.page + 1) % pages; sfx.pop(); } });
      return list;
    },
    draw(shop, T0) {
      const pages = Math.max(1, Math.ceil(cafeUpList(shop).length / MY_UP_N));
      if (!cafeUpList(shop).length) fittedLabel('Nothing here yet', 500, 440, 600, 30);
      T0.forEach(t => { if (t.e) upCard(t.e, t.x, t.y, t.w, t.h, t.id); else roundArrow(t.x, t.y, t.id === 'ePrev' ? -1 : 1, t.id); });
      if (pages > 1) for (let i = 0; i < pages; i++) { const on = i === myCafe.page; circ(500 + (i - (pages - 1) / 2) * 28, 595, on ? 10 : 5, on ? '#ff8f3d' : '#e8d2c4', on ? 3 : 2, on ? '#9a4a10' : '#c98b6a'); }
    } },
  { id: 'inventory', label: 'My things', col: '#7fd6c2',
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
const myTab = () => MYCAFE_TABS.find(t => t.id === myCafe.tab) || MYCAFE_TABS[0];
screens.mycafe = {
  enter() { Snd.setMood('menu'); const L = myCafeShops(); if (!L.includes(myCafe.shop)) myCafe.shop = L.includes(curShop) ? curShop : 'bakery'; },
  update(dt) { ['myPrev', 'myNext', 'myShop', 'myCustom', 'ePrev', 'eNext', ...MYCAFE_TABS.map(t => 'tab_' + t.id), ...Array.from({ length: MY_UP_N }, (_, i) => 'mu' + i)].forEach(id => bS(id).update(dt)); },
  targets() {
    const L = myCafeShops(), i = Math.max(0, L.indexOf(myCafe.shop)), turn = d => { myCafe.shop = HOME.shop = L[(i + d + L.length) % L.length]; myCafe.page = 0; if (L.length > 1) sfx.pop(); else { sfx.no(); buzz(8); } };
    return [
      ...(L.length > 1 ? [{ id: 'myPrev', press: 'myPrev', x: 88, y: MY_ROW, w: 90, h: 90, fn: () => turn(-1) }, { id: 'myNext', press: 'myNext', x: 668, y: MY_ROW, w: 90, h: 90, fn: () => turn(1) }] : []),
      { id: 'myShop', press: 'myShop', x: 378, y: MY_ROW, w: 440, h: 92, fn: () => turn(1) },
      { id: 'myCustom', x: 852, y: MY_ROW, w: 250, h: 92, label: 'Paint', col: '#268778', fn: () => { mkShop = myCafe.shop; navReturn = 'mycafe'; go('studio'); } },
      ...MYCAFE_TABS.map((t, j) => ({ id: 'tab_' + t.id, press: 'tab_' + t.id, x: 500 + (j - (MYCAFE_TABS.length - 1) / 2) * 240, y: MY_TABY, w: 226, h: 88, fn: () => { myCafe.tab = t.id; myCafe.page = 0; sfx.pop(1.1); } })),
      ...myTab().targets(myCafe.shop)];
  },
  draw() {
    drawMapBg(false); decorHeading('My Café');
    const L = myCafeShops(), id = myCafe.shop, i = L.indexOf(id), T0 = this.targets(), at = q => T0.find(t => t.id === q);
    // the café selector: every open shop, Food Street kitchens included
    if (L.length > 1) [['myPrev', -1], ['myNext', 1]].forEach(([q, d]) => { const t = at(q), k = bS(q).v; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); circ(0, 0, 40, glow(0, 0, 40, '#c3a2f2'), 4, '#6a4aa8'); ctx.beginPath(); ctx.moveTo(-9 * d, -15); ctx.lineTo(11 * d, 0); ctx.lineTo(-9 * d, 15); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); });
    { const t = at('myShop'), k = bS('myShop').v; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
      rr(-t.w / 2, -t.h / 2, t.w, t.h, 26); fs('#fff1a8', 4, '#ffb020');
      ctx.save(); rr(-t.w / 2 + 10, -36, 108, 72, 16); ctx.clip(); blit(id === 'bakery' ? storeMini(cafeTier()) : shopMini(id), -t.w / 2 + 64, 0, 300, id === 'bakery' ? 200 : 230, 0.36); ctx.restore();
      fittedLabel(SHOP_NAME(id), 56, -14, t.w - 160, 28); fittedLabel(`Café ${i + 1} of ${L.length}`, 56, 20, t.w - 160, 18, '#8a5a4a', 600);
      { const lx = luxeCafe(id); if (lx) { if (lx.gold) { rr(-t.w / 2, -t.h / 2, t.w, t.h, 26); fs(null, 4, lxGold(-t.h / 2, t.h / 2)); } rankTag(lx, t.w / 2 - 74, -t.h / 2 + 2, 0.75); } }
      ctx.restore(); }
    menuBtn({ ...at('myCustom'), icon: 'paint', size: 30 });
    MYCAFE_TABS.forEach(t => { const b = at('tab_' + t.id); menuTab(b.x, b.y, b.w - 8, b.h - 4, t.label, t.col, t.id === myTab().id, { decor: 'sets', equipment: 'up', inventory: 'box', rewards: 'gift' }[t.id], b.id); });
    boardPanel(40, MY_TOP, 920, MY_BOT - MY_TOP);
    myTab().draw(id, myTab().targets(id));
    drawParts();
  },
  down(p) { return navTap(this.targets(), p.s); },
  hint() { const t = this.targets().find(q => q.id === 'myCustom'); showHint({ type: 'tap', x: t.x, y: t.y }); }
};
// The studio and decor screens go back to where they were opened from (My Café or the Shop).
{ const sb = studioBack; studioBack = function () { const r = navReturn; navReturn = null; if (r) return go(r); sb(); }; }
{ const db = decorBack; decorBack = function () { const d = decorStore; if (!d.zoom && !d.confirm && !d.book && navReturn) { const r = navReturn; navReturn = null; return go(r); } db(); }; }

/* ---------- after buying: it's yours, and where to see it ---------- */
{ const bt = buyTier;
  buyTier = function (u, lv) {
    const ok = bt(u, lv);
    if (ok && screenName === 'shop') navBought = { name: u.name || tierName(u.shop || mkShop, lv + 1), shop: u.shop || mkShop, tab: u.tab === 1 || u.tab === 2 ? 'decor' : 'equipment', icon: u.tab === 2 ? null : u.id, t: T,
      line: u.tab === 1 ? 'It\'s up in your café now.' : u.tab === 2 ? 'Your café has its new look.' : 'It\'s switched on in your kitchen.', equipped: () => true };
    return ok;
  };
}
{ const dc = decorCommit;
  decorCommit = function (action) {
    const { id, set, slot } = decorStore, ok = dc(action);
    if (ok && action === 'buy' && screenName === 'boutique') { const c = collections[set];
      navBought = { name: c.name + ' ' + pieces[slot], shop: id, tab: 'decor', piece: [c, slot], t: T, line: 'Bought once, yours in every shop.',
        equipped: () => fittedPieces(id)[slot] === c.id, equip: () => { Object.assign(decorStore, { id, set, slot }); dc('toggle'); } }; }
    return ok;
  };
}
function navBoughtTargets() {
  const b = navBought, view = { id: 'bView', y: 452, w: 300, h: 88, label: 'View in My Café', col: '#ff8fb3', fn: () => { myCafe.shop = b.shop; myCafe.tab = b.tab; myCafe.page = 0; navBought = null; go('mycafe'); } };
  if (!b.equipped()) return [{ id: 'bEquip', x: 360, y: 452, w: 230, h: 88, label: 'Equip now', col: '#4fcf7a', fn: () => { b.equip(); sfx.pop(1.2); } }, { ...view, x: 640 }];
  return [{ ...view, x: 372 }, { id: 'bKeep', x: 654, y: 452, w: 236, h: 88, label: 'Keep shopping', col: '#4fcf7a', fn: () => { navBought = null; sfx.pop(0.9); } }];
}
function drawBought() {
  const b = navBought, k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, (T - b.t) * 3));
  dim(); ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(620, 400);
  circ(500, 196, 52, '#fff1dc', 3, '#e0b792');
  if (b.icon) { ctx.save(); ctx.translate(500, 198); ctx.scale(0.8, 0.8); upIcon(b.icon, 0, 0); ctx.restore(); }
  else if (b.piece) decorThumb(b.piece[0], b.piece[1], 500, 200);
  else { ctx.save(); ctx.translate(500, 200); homeIcon(0, 0, '#ff8fb3', 1); ctx.restore(); }
  fittedLabel(b.name + ' is yours!', 500, 282, 540, 34, '#ff5a7a', 700, '#ffffff');
  fittedLabel(b.line, 500, 320, 540, 22, '#8a5a4a', 600);
  const on = b.equipped(); rr(410, 340, 180, 36, 18); fs(on ? '#52c581' : '#e2d8d2', 2.5, on ? '#257449' : '#a8968c');
  if (on) selectionMark(432, 358); txt(on ? 'Equipped' : 'Not on show', on ? 512 : 500, 358, 19, on ? '#ffffff' : '#6a5a54', 'center', 700);
  navBoughtTargets().forEach(navBtn);
  ctx.restore();
}
function boughtDown(s) {
  if (T - navBought.t < 0.35) return true; // a quick second tap from the purchase doesn't close it
  if (!navTap(navBoughtTargets(), s) && !inBox(s, 500, 320, 620, 400)) { navBought = null; sfx.pop(0.9); }
  return true;
}
for (const name of ['shop', 'boutique']) {
  const sc = screens[name], d0 = sc.draw, dn = sc.down;
  sc.draw = function () { d0.call(this); if (navBought) drawBought(); };
  sc.down = function (p) { if (navBought) return boughtDown(p.s); return dn.call(this, p); };
}
{ const sh = screens.shop.hint; screens.shop.hint = function () { if (!navBought) sh.call(this); }; }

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
    a.forEach((b, j) => { b.x = 500 + (j - (a.length - 1) / 2) * 140; b.y = 484; });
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
      for (const b of resultButtons()) if ((b.id === 'try' || b.id === 'get') && inBox(p.s, b.x, b.y, 124, 104)) {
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
    if (id === 'get') { shopIcon(x, y - 13, col, 0.72); return fittedLabel('Get it', x, y + 25, 98, 18, '#ffffff', 700, shade(col, -0.5)); }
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
    ctx.font = `700 20px ${FONT}`; const w = Math.min(540, ctx.measureText(t).width + 70);
    rr(-w / 2, -20, w, 40, 20); fs(r.goal.ready ? '#fff1a8' : '#fff8ee', 3, r.goal.ready ? '#c88a10' : '#c98b6a');
    if (r.goal.kind === 'stars') starIcon(-w / 2 + 24, 0, 12, true); else coinIcon(-w / 2 + 24, 0, 12);
    fittedLabel(t, 14, 1, w - 66, 20, r.goal.ready ? '#7a4a00' : INK);
    ctx.restore();
  };
}
