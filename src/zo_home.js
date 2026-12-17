/* =====================================================================
   HOME AND MENUS, ONE PLACE PER CAFÉ (menu redesign, direction A)
   - Home (the title outside Kids mode): your café big and alive, seen through its own shop window, with
     ‹ › to switch café and four buttons: My Café, Play (straight to that café's levels), Shop and More.
   - More (screens.playhub): Food Street, Free Kitchen, 2 Players, Online, the Sticker book and the Leaderboard.
   - Settings (screens.settings, the gear): Music, Sounds, Left hand, Save & Sync, Leaderboard, Family Settings.
   - My Café: Decor, Upgrades (every kitchen, guest and decor-bonus upgrade for that café, bought right there,
     plus its makeover), My things and Rewards.
   - One look for menu tabs (menuTab) and café pickers (cafeChip), shared with the Shop, decor and studio
     screens and the leaderboard.
   Kids mode keeps its own title (Snack Time, Free Kitchen, Team Cook). Nothing here changes saves, prices or rules:
   buying goes through the same buyTier() as the Shop.
   ===================================================================== */
const HOME = { shop: null };
const homeCafes = () => streetIds().filter(id => id === 'bakery' || isOpen(id));
function homeShop() { const L = homeCafes(); if (!L.includes(HOME.shop)) HOME.shop = L.includes(curShop) ? curShop : 'bakery'; return HOME.shop; }
const homePal = id => { const p = id === 'bakery' ? null : SHOPS[id]?.pal; return { wall: p?.wall ? [p.wall[0], p.wall[1]] : ['#ffe3d3', '#ffd9c6'], awn: p?.awn?.[0] || '#ff8fb3' }; };
function nextLevelOf(id) { const L = levelsOf(id), n = SHOPS[id]?.district ? 10 : LEVEL_N; for (let i = 0; i < n; i++) if (!L[i]) return i; return n - 1; }
const starsText = id => `${shopStars(id)}/${(SHOPS[id]?.district ? 10 : LEVEL_N) * 3}`;
// Play a café: its level map (a Food Street kitchen opens its own page).
function playCafe(id) {
  if (SHOPS[id]?.district) { if (isOpen(id)) openTownKitchen(SHOPS[id].index, false); else { townFree = false; streetShow(id); go('town'); } return; }
  if (!save.open[id]) { townFree = false; streetShow(id); go('town'); return; }
  curShop = id; save.shop = id; persist(); go('map');
}
function homeTurn(d) {
  const L = homeCafes(), i = Math.max(0, L.indexOf(homeShop()));
  if (L.length < 2) { sfx.no(); buzz(8); return; }
  HOME.shop = L[(i + d + L.length) % L.length]; myCafe.shop = HOME.shop; sfx.pop();
}

/* ---------- shared menu pieces ---------- */
function menuIcon(kind, x, y, k = 1, col = '#ffffff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'play') playIcon(4, 0, 34, col);
  else if (kind === 'home') homeIcon(0, 2, '#ff8fb3', 0.85);
  else if (kind === 'shop') shopIcon(0, -2, '#ffc23d', 0.8);
  else if (kind === 'up') { ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(22, 0); ctx.lineTo(9, 0); ctx.lineTo(9, 24); ctx.lineTo(-9, 24); ctx.lineTo(-9, 0); ctx.lineTo(-22, 0); ctx.closePath(); fs(col, 4); }
  else if (kind === 'paint') { ctx.save(); ctx.rotate(-0.6); rr(-6, -4, 12, 34, 5); fs('#c98b6a', 3.5); rr(-12, -30, 24, 28, 8); fs(col, 3.5); rr(-12, -30, 24, 10, 6); fs('#ff8fb3', 0); ctx.restore(); }
  else if (kind === 'sets') { [[-12, 6, '#ff8fb3'], [12, 6, '#7fd6c2'], [0, -12, '#ffd23d']].forEach(([a, b, c]) => circ(a, b, 13, c, 3.5)); }
  else if (kind === 'box') { rr(-22, -10, 44, 32, 6); fs(col, 3.5); rr(-26, -20, 52, 14, 5); fs('#ffd56b', 3.5); line(-8, 2, 8, 2, 4, INK); }
  else if (kind === 'gift') { rr(-20, -8, 40, 30, 6); fs('#ff8fb3', 3.5); rr(-24, -18, 48, 12, 5); fs('#ff5a7a', 3.5); line(0, -18, 0, 22, 6, '#ffd23d'); }
  else if (kind === 'more') { drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'none', mood: 'happy', blink: 0 }, -14, 4, 15); drawCritter({ kind: 'bear', col: '#c8935f', acc: 'none', mood: 'happy', blink: 0 }, 15, 4, 15); }
  else if (kind === 'cloud') navCloud(0, 0, 1.05);
  else if (kind === 'trophy') trophyIcon(0, 0, 0.75);
  else if (kind === 'lock') lockIcon(0, 4, 0.9);
  else if (kind === 'music') { circ(-6, 12, 9, col, 3); line(2, 12, 2, -18, 4, INK); line(2, -18, 15, -12, 4, INK); }
  else if (kind === 'sound') { rr(-16, -8, 12, 18, 3); fs(col, 3); ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(8, -18); ctx.lineTo(8, 20); ctx.lineTo(-4, 10); ctx.closePath(); fs(col, 3); }
  else if (kind === 'hand') { ctx.save(); ctx.translate(0, -22); ctx.scale(-0.46, 0.46); drawGlove(0, 0, 0); ctx.restore(); }
  ctx.restore();
}
// The menu button: the glossy pill with an icon on the left and a white outlined label (a second line if sub).
function menuBtn(t) {
  const k = bS(t.id).v, col = t.col || '#4fcf7a', light = t.light, dark = shade(col, -0.5);
  ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
  button(0, 0, t.w, t.h, col);
  const ic = !!t.icon, tx = ic ? 30 : 0, iw = t.w - (ic ? 96 : 30), size = t.size || Math.min(32, t.h * 0.34);
  if (ic) menuIcon(t.icon, -t.w / 2 + Math.min(44, t.h * 0.48), -4, Math.min(1, t.h / 92), t.iconCol);
  const lc = light ? INK : '#ffffff', oc = light ? null : dark;
  if (t.sub) { fittedLabel(t.label, tx, -15, iw, size, lc, 700, oc); fittedLabel(t.sub, tx, 17, iw, Math.min(19, size * 0.64), light ? '#8a5a4a' : '#ffffff', 700, oc); }
  else fittedLabel(t.label, tx, -4, iw, size, lc, 700, oc);
  if (t.badge) circ(t.w / 2 - 10, -t.h / 2 + 8, 11, '#ff5a5a', 3, '#ffffff');
  ctx.restore();
}
// A tab: the same pill. The open tab is in its colour with a white label; the others are cream with a brown label,
// a little lower, so the open one stands up (shape as well as colour).
function menuTab(x, y, w, h, label, col, on, icon, id, badge) {
  menuBtn({ id: id || 'tab' + label, x, y: y + (on ? 0 : 3), w, h: on ? h : h - 8, label, col: on ? col : '#fff3e6', light: !on, icon, iconCol: on ? '#ffffff' : '#efe2da', size: Math.min(28, h * 0.34), badge });
}
// A café to pick (Shop, decor and studio): a round pill, yellow with a tick when it's the one showing.
function cafeChip(x, y, w, h, label, on, open = true) {
  ctx.save(); ctx.translate(x, y);
  rr(-w / 2, -h / 2, w, h, h / 2); if (on) fs('#fff1a8', 4, '#ffb020'); else fs(open ? '#ffffff' : 'rgba(255,255,255,.55)', 3, open ? '#e0c0b0' : '#e8d8d0');
  if (on) selectionMark(-w / 2 + h / 2, 0);
  fittedLabel(label, on ? 12 : open ? 0 : 10, 0, w - (on || !open ? 52 : 26), Math.min(22, h * 0.52), open ? INK : '#876e60');
  ctx.restore();
}
function menuCard(x, y, w, h, sel = false, id = null) {
  const k = id ? bS(id).v : 1; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shadowOn(8, 4, 0.18); rr(-w / 2, -h / 2, w, h, 22); fs(vgrad(-h / 2, h / 2, '#fffefb', '#fff1e2'), sel ? 5 : 3.5, sel ? '#ff8f3d' : '#c98b6a'); shadowOff();
  return () => ctx.restore();
}
function roundArrow(x, y, d, id) { const k = id ? bS(id).v : 1; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); button(0, 0, 84, 84, '#b48be8'); ctx.beginPath(); ctx.moveTo(-8 * d, -15); ctx.lineTo(10 * d, -2); ctx.lineTo(-8 * d, 11); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); }

/* ---------- Home: the café seen through its shop window ---------- */
const HOME_TOP = 172, HOME_FLOOR = 486;
// Biscuit the puppy sits at the left end of the sidewalk and the advent present at the right, just inside the safe area.
const homeEdgeL = () => Math.max(VX0, (safe.l - OX) / SC) + 52, homeEdgeR = () => Math.min(VX1, (W - safe.r - OX) / SC) - 52;
const homeRoomW = () => Math.min(690, Math.max(480, Math.min(VX1, (W - safe.r - OX) / SC) - Math.max(VX0, (safe.l - OX) / SC) - 240));
function homeTargets() {
  const rw = homeRoomW(), rh = rw * 0.426, cy = HOME_TOP + rh / 2, id = homeShop(), L = homeCafes();
  return [
    ...(L.length > 1 ? [{ id: 'hPrev', press: 'hPrev', x: 500 - rw / 2 - 86, y: cy, w: 88, h: 88, fn: () => homeTurn(-1) }, { id: 'hNext', press: 'hNext', x: 500 + rw / 2 + 86, y: cy, w: 88, h: 88, fn: () => homeTurn(1) }] : []),
    { id: 'hRoom', press: 'hRoom', x: 500, y: cy, w: rw, h: rh, fn: () => { myCafe.shop = id; myCafe.tab = 'decor'; go('mycafe'); } }];
}
function drawHomeBackdrop() {
  const id = homeShop(), p = homePal(id), rw = homeRoomW(), rh = rw * 0.426, x0 = 500 - rw / 2, y0 = HOME_TOP, fx = x0 - 34, fw = rw + 68;
  bgLayer('home' + (season() || ''), () => {
    ctx.fillStyle = vgrad(VY0, 560, '#8fd6ff', '#e8f8ff'); ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 570 - VY0);
    [[90, 80, 1], [880, 60, 1.2], [760, 150, 0.8], [180, 190, 0.7]].forEach(c => { ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[2]); [[0, 0, 30], [32, -10, 36], [66, 2, 28]].forEach(q => circ(q[0], q[1], q[2], '#ffffff', 0)); ctx.restore(); });
    ctx.fillStyle = vgrad(HOME_FLOOR, VY1, '#c9c2cf', '#a9a0b0'); ctx.fillRect(VX0 - 2, HOME_FLOOR, VX1 - VX0 + 4, VY1 - HOME_FLOOR + 2);
    for (let x = Math.floor(VX0 / 90) * 90; x < VX1; x += 90) line(x, HOME_FLOOR + 8, x - 40, VY1, 2, 'rgba(255,255,255,.35)');
    line(VX0, HOME_FLOOR + 2, VX1, HOME_FLOOR + 2, 4, '#9a90a4');
    if (xmas()) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(VX0 - 2, HOME_FLOOR, VX1 - VX0 + 4, 12); }
  });
  // the shopfront: the café's wall colour, a striped awning in its colour and a step onto the sidewalk
  shadowOn(16, 8, 0.22); rr(fx, 120, fw, HOME_FLOOR - 120, 20); fs(vgrad(120, HOME_FLOOR, shade(p.wall[0], 0.1), shade(p.wall[1], -0.08)), 5, '#8a4a36'); shadowOff();
  const n = Math.round(fw / 58), sw = fw / n;
  for (let i = 0; i < n; i++) { const x = fx + i * sw; ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x + sw, 120); ctx.lineTo(x + sw, 146); ctx.arc(x + sw / 2, 146, sw / 2, 0, Math.PI); ctx.closePath(); fs(i % 2 ? '#ffffff' : p.awn, 3.5, '#8a4a36'); }
  rr(fx - 8, 112, fw + 16, 16, 8); fs(shade(p.awn, -0.15), 3.5, '#8a4a36');
  rr(fx + 16, HOME_FLOOR - 16, fw - 32, 16, 6); fs('#d8c8bc', 3, '#8a6a5a');
  // inside: the café's own room with every piece of decor, two guests and the chef
  rr(x0 - 10, y0 - 10, rw + 20, rh + 20, 30); fs('#fff8f0', 5, '#8a4a36');
  const hr = homeTargets().find(t => t.id === 'hRoom'), k = bS('hRoom').v;
  ctx.save(); ctx.translate(500, y0 + rh / 2); ctx.scale(k, k); ctx.translate(-500, -(y0 + rh / 2));
  roomPreview(id, shopRoom(id), x0, y0, rw);
  const s = rw / 640, bob = i => S().reduceMotion ? 0 : Math.abs(Math.sin(T * 2.4 + i * 1.7)) * -6;
  ctx.save(); ctx.beginPath(); rr(x0, y0, rw, rh, 34); ctx.clip();
  [[x0 + 120 * s, 'bunny', '#fff3f6', 'flower'], [x0 + rw - 120 * s, 'frog', '#9be08a', 'none']].forEach(([x, kind, col, acc], i) => drawCritter({ kind, col, acc, mood: 'happy', blink: 0, arr: i }, x, y0 + rh - 44 * s + bob(i), 34 * s));
  couture(500, y0 + rh - 70 * s + bob(2), 32 * s); ctx.restore();
  rr(x0 + 14, y0 + 14, 150, 38, 19); fs('#fff8ee', 3, '#c98b6a'); starIcon(x0 + 40, y0 + 33, 13, true); fittedLabel(starsText(id), x0 + 98, y0 + 33, 96, 20);
  { const u = fittedPieces(id).filter(Boolean).length; rr(x0 + rw - 184, y0 + 14, 170, 38, 19); fs('#fff8ee', 3, '#c98b6a'); fittedLabel(`${u} of ${pieces.length} decor`, x0 + rw - 99, y0 + 33, 150, 18, '#8a5a4a'); }
  ctx.restore();
  // its name on a ribbon over the awning
  ctx.font = `700 30px ${FONT}`; const nw = Math.min(520, ctx.measureText(SHOP_NAME(id)).width + 110);
  ribbon(500, 96, nw, 54, p.awn); fittedLabel(SHOP_NAME(id), 500, 94, nw - 60, 30, '#ffffff', 700, '#8a3a2e');
  { const lx = luxeCafe(id); if (lx) rankTag(lx, 500 + nw / 2 + 10, 76, 0.8); }
  homeTargets().filter(t => t.id !== 'hRoom').forEach(t => roundArrow(t.x, t.y, t.id === 'hPrev' ? -1 : 1, t.id));
  void hr;
}

/* ---------- Settings: a page of its own, Family Settings behind the parent gate ---------- */
function settingsTargets() {
  const tg = navToggles().map(([id, label, on], i) => ({ id: 'st' + id, x: 252 + i * 248, y: 206, w: 236, h: 100, label, sub: on ? 'On' : 'Off', col: on ? '#4fcf7a' : '#cdbfb8', icon: id === 'music' ? 'music' : id === 'sfx' ? 'sound' : 'hand', fn: () => navToggle(id) }));
  return [...tg,
    { id: 'stSync', x: 376, y: 336, w: 484, h: 100, label: 'Save & Sync', sub: syncLabel(), col: '#6fb7e8', icon: 'cloud', fn: () => { sfx.pop(1.1); openSync(); } },
    { id: 'stBoard', x: 748, y: 336, w: 236, h: 100, label: 'Leaderboard', sub: 'Stars and wins', col: '#e0a020', icon: 'trophy', fn: () => { sfx.pop(1.1); openBoard('settings'); } },
    { id: 'stFamily', x: 500, y: 466, w: 484, h: 100, label: 'Family Settings', sub: 'For grown-ups', col: '#9a6ad8', icon: 'lock', fn: () => { sfx.pop(1.1); openGate(); } }];
}
screens.settings = {
  enter() { Snd.setMood('menu'); },
  update(dt) { settingsTargets().forEach(t => bS(t.id).update(dt)); },
  targets: settingsTargets,
  draw() {
    drawMapBg(false); pill(320, 30, 360, 60, '#fff9ed'); fittedLabel('Settings', 500, 61, 320, 32, '#b64a48');
    settingsTargets().forEach(menuBtn);
    fittedLabel('Backups, online play and Kids mode open with the grown-up number.', 500, 562, 760, 20, '#8a5a4a', 600);
    drawParts();
  },
  down(p) { return navTap(settingsTargets(), p.s); },
  hint() { showHint({ type: 'tap', x: 500, y: 466 }); }
};

/* ---------- My Café > Upgrades: everything that helps this café, bought right here ---------- */
const UP_GROUPS = [[0, 'Kitchen', '#ffc23d'], [3, 'Guests', '#8fa8f0'], [1, 'Decor bonus', '#ff8fb3']];
const cafeUps = (shop, tab) => UPS.filter(u => u.tab === tab && (SHOPS[shop]?.district ? u.shop === shop : !u.town && (!u.shop || u.shop === shop)));
function cafeUpList(shop) {
  const L = UP_GROUPS.flatMap(([tab, g, c]) => cafeUps(shop, tab).map(u => ({ u, g, c })));
  const mk = !SHOPS[shop]?.district && UPS.find(q => q.id === mkId(shop));
  if (mk) L.push({ u: mk, g: 'Makeover', c: '#7fd6c2', mk: true });
  return L;
}
const MY_UP_N = 6;
function upCard(e, x, y, w, h, id) {
  const { u, g, c } = e, lv = upNow(u), maxed = lv >= u.max, cost = maxed ? 0 : u.cost[lv], locked = upLocked(u), can = !maxed && !locked && save.coins >= cost;
  const done = menuCard(x, y, w, h, false, id), s = Math.min(1, h / 110);
  rr(-w / 2 + 8, -h / 2 + 8, h - 16, h - 16, 16); fs(vgrad(-h / 2, h / 2, '#ffdfb0', '#fff5dd'), 0);
  ctx.save(); ctx.translate(-w / 2 + h / 2, 2); ctx.scale(0.66 * s, 0.66 * s);
  if (e.mk) { ctx.scale(1.5, 1.5); const bak = u.shop === 'bakery' || u.id === 'cafe'; blit(bak ? storeMini(Math.min(3, lv + (maxed ? 0 : 1))) : shopMini(u.shop, Math.min(3, lv + (maxed ? 0 : 1))), 0, 0, 300, bak ? 200 : 230, 0.3); } else upIcon(u.id, 0, 0);
  ctx.restore();
  const tx = -w / 2 + h + (w - h) / 2 - 6, tw = w - h - 16, gw = Math.min(tw, 14 + g.length * 9.5);
  rr(tx - tw / 2, -h / 2 + 9, gw, 22, 11); fs(c, 2, shade(c, -0.45)); fittedLabel(g, tx - tw / 2 + gw / 2, -h / 2 + 20, gw - 8, 14, '#ffffff', 700, shade(c, -0.55));
  if (lv > 0 && !maxed && !e.mk) fittedLabel('Yours', tx + tw / 2 - 26, -h / 2 + 20, 50, 15, '#257449');
  fittedLabel(e.mk ? (maxed ? tierName(u.shop, lv) : tierName(u.shop, lv + 1)) : u.name, tx, -h / 2 + 48, tw, 21);
  if (u.max > 1) for (let d = 0; d < u.max; d++) { rr(tx - u.max * 13 + d * 26, -h / 2 + 64, 22, 8, 4); fs(d < lv ? '#52c581' : '#f3e4d8', 1.8, d < lv ? '#257449' : '#c6a28c'); }
  const py = h / 2 - 22;
  rr(tx - 68, py - 16, 136, 32, 16); fs(locked ? '#e2d8d2' : maxed ? '#97dec0' : can ? '#ffd23d' : '#efe4dc', 2.5, locked ? '#a8968c' : maxed ? '#257449' : can ? '#a8740a' : '#c6a28c');
  if (locked) { lockIcon(tx - 44, py + 1, 0.42); fittedLabel('Locked', tx + 12, py, 84, 18, '#6a5a54'); }
  else if (maxed) { selectionMark(tx - 46, py); fittedLabel(e.mk ? 'Best in town' : 'Equipped', tx + 12, py, 88, 18, '#20513d'); }
  else { coinIcon(tx - 44, py, 12); fittedLabel(String(cost), tx + 10, py, 84, 20, can ? '#653603' : '#65493e'); }
  done();
}
// Buy from a card: the same purchase, stickers and sounds as the Shop.
function cafeBuy(e, t) {
  const u = e.u;
  if (e.mk) { if (upNow(u) >= u.max) { bS(t.id).kick(-4); sfx.pop(0.9); return; } leaveMy(() => navOpenShop(myCafe.shop, 2)); return; } // the makeover's before/after page
  if (upLocked(u)) { bS(t.id).kick(-4); sfx.no(); popup(t.x, t.y - 60, 'Locked', '#ffffff', 26); return; }
  if (upNow(u) >= u.max) { bS(t.id).kick(-4); sfx.pop(0.9); popup(t.x, t.y - 60, 'Already yours', '#ffffff', 24); return; }
  if (!canBuy(u)) { bS(t.id).kick(-4); sfx.no(); popup(t.x, t.y - 60, `${u.cost[upNow(u)] - save.coins} more coins`, '#ffffff', 24); return; }
  if (!buyTier(u, upNow(u))) return;
  if (u.tab !== 1) award('upgrade');
  if (u.tab === 1 && ['bunting', 'plants', 'lights', 'wallpaper'].every(k => upLv(k, u.shop))) award('decorator');
  if (u.tab === 1) bgCache.clear();
  bS(t.id).kick(6); sfx.buy(); buzz(20); burst(t.x, t.y, 24, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#4fcf7a'], speed: 360, g: 300, size: 12 });
  popup(t.x, t.y - 64, upNow(u) >= u.max ? 'Switched on!' : 'Level ' + upNow(u) + '!', '#ffffff', 26);
}
