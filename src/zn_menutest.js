/* =====================================================================
   MENU REDESIGN MOCKUPS (test only, never shown to players)
   Three ways to organise the menus, drawn with the game's own pieces so they look like the real thing.
   They only switch on with localStorage['pocketcafe.menutest'] = 'A', 'B' or 'C' (tools/test/menu-shots.mjs).
   With the flag off nothing here is hooked in: no screen, HUD or tap changes.
     A  Café hub: home is your café, big and alive, with one big Play button. One "My Café" place per café
        holds Look (sets, decor pieces, paint, makeover), Upgrades (kitchen, guests, decor bonus) and Rewards.
     B  Tab bar: a fixed row of four big tabs (Play, My Café, Shop, Me) at the bottom of every menu screen.
     C  Food Street home: home is the street of cafés; each café has Play, Decorate and Upgrade buttons under it.
   Kids mode keeps its own three-button title in every direction (no shop, decor or upgrades there).
   Nothing here buys anything or writes the save: buy buttons open the real Shop or decor screen at that item,
   and tapping a piece in C's decorate screen only previews it.
   Every tap area is a box in stage units (MT targets), checked by MT.audit() for size, overlap and reach.
   ===================================================================== */
const MT = { on: null, view: 'home', shop: 'bakery', tab: 'look', page: 0, sub: 'ups', spot: 3, pick: null, street: 0, card: false };
try { const v = localStorage.getItem('pocketcafe.menutest'); if (['A', 'B', 'C'].includes(v)) MT.on = v; } catch (e) { /* storage blocked: mockups stay off */ }
const mtOn = () => !!MT.on && !isKids();
// Stage edges inside the screen's safe area (the notch and the home bar).
const mtL = () => Math.max(VX0, (safe.l - OX) / SC), mtR = () => Math.min(VX1, (W - safe.r - OX) / SC);
const mtT = () => Math.max(VY0, (safe.t - OY) / SC), mtB = () => Math.min(VY1, (H - safe.b - OY) / SC);
const mtCafes = () => streetIds().filter(id => id === 'bakery' || isOpen(id));
const mtPal = id => { const p = id === 'bakery' ? null : SHOPS[id]?.pal; return { wall: p?.wall ? [p.wall[0], p.wall[1]] : ['#ffe3d3', '#ffd9c6'], awn: p?.awn?.[0] || '#ff8fb3' }; };
function mtNextLevel(id) { const L = levelsOf(id), n = SHOPS[id]?.district ? 10 : LEVEL_N; for (let i = 0; i < n; i++) if (!L[i]) return i; return n - 1; }
const mtStars = id => `${shopStars(id)}/${(SHOPS[id]?.district ? 10 : LEVEL_N) * 3}`;
function mtPlay(id) {
  if (SHOPS[id]?.district) { if (isOpen(id)) openTownKitchen(SHOPS[id].index, false); else { townFree = false; streetShow(id); go('town'); } return; }
  if (!save.open[id]) { townFree = false; streetShow(id); go('town'); return; }
  curShop = id; save.shop = id; go('map');
}
// Go to a mockup view ('home' is the title).
function mtGo(view, o = {}) {
  Object.assign(MT, o);
  if (view === 'home') { MT.card = false; if (screenName !== 'title') go('title'); return; }
  MT.view = view; MT.page = o.page ?? 0;
  if (screenName === 'mt') sfx.pop(1.1); else go('mt');
}
const mtTurnCafe = d => { const L = mtCafes(), i = Math.max(0, L.indexOf(MT.shop)); if (L.length < 2) { sfx.no(); buzz(8); return; } MT.shop = L[(i + d + L.length) % L.length]; MT.page = 0; MT.pick = null; sfx.pop(); };
const mtOpenReal = (name, shop) => { mkShop = shop; navReturn = 'mt'; go(name); };
const mtOpenBook = () => { backTo = 'mt'; go('book'); };

/* ---------- one look for everything: glossy buttons, cream cards ---------- */
function mtIcon(kind, x, y, k = 1, col = '#ffffff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'play') playIcon(4, 0, 34, col);
  else if (kind === 'home') homeIcon(0, 2, '#ff8fb3', 0.85);
  else if (kind === 'shop') shopIcon(0, -2, '#ffc23d', 0.8);
  else if (kind === 'up') { ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(22, 0); ctx.lineTo(9, 0); ctx.lineTo(9, 24); ctx.lineTo(-9, 24); ctx.lineTo(-9, 0); ctx.lineTo(-22, 0); ctx.closePath(); fs(col, 4); }
  else if (kind === 'paint') { ctx.save(); ctx.rotate(-0.6); rr(-6, -4, 12, 34, 5); fs('#c98b6a', 3.5); rr(-12, -30, 24, 28, 8); fs(col, 3.5); rr(-12, -30, 24, 10, 6); fs('#ff8fb3', 0); ctx.restore(); }
  else if (kind === 'sets') { [[-12, 6, '#ff8fb3'], [12, 6, '#7fd6c2'], [0, -12, '#ffd23d']].forEach(([a, b, c]) => circ(a, b, 13, c, 3.5)); }
  else if (kind === 'star') starIcon(0, 0, 24, true);
  else if (kind === 'gear') { for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); rr(-6, -27, 12, 14, 3); fs(col, 3.5); ctx.restore(); } circ(0, 0, 19, col, 3.5); circ(0, 0, 7, '#c9b9b2', 3); }
  else if (kind === 'duo') { drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'none', mood: 'happy', blink: 0 }, -14, 2, 15); drawCritter({ kind: 'bear', col: '#c8935f', acc: 'none', mood: 'happy', blink: 0 }, 15, 2, 15); }
  else if (kind === 'wifi') wifiIcon(0, -6, 0.7, col);
  else if (kind === 'cloud') navCloud(0, 0, 1.05);
  else if (kind === 'trophy') trophyIcon(0, 0, 0.75);
  else if (kind === 'book') bookIcon(0, 0);
  else if (kind === 'lock') lockIcon(0, 4, 0.9);
  else if (kind === 'gift') { rr(-20, -8, 40, 30, 6); fs('#ff8fb3', 3.5); rr(-24, -18, 48, 12, 5); fs('#ff5a7a', 3.5); line(0, -18, 0, 22, 6, '#ffd23d'); }
  else if (kind === 'cup') drawCupcake({ frost: 'straw', spr: true, cherry: true, state: 'baked' }, 0, 14, 0.3);
  else if (kind === 'music') { circ(-6, 12, 9, col, 3); line(2, 12, 2, -18, 4, INK); line(2, -18, 15, -12, 4, INK); }
  else if (kind === 'sound') { rr(-16, -8, 12, 18, 3); fs(col, 3); ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(8, -18); ctx.lineTo(8, 20); ctx.lineTo(-4, 10); ctx.closePath(); fs(col, 3); }
  else if (kind === 'hand') { ctx.save(); ctx.translate(0, -22); ctx.scale(-0.46, 0.46); drawGlove(0, 0, 0); ctx.restore(); }
  else if (kind === 'chef') couture(0, 6, 20);
  ctx.restore();
}
// THE button. Every tap in the mockups is this glossy pill (or a cream card); an icon sits on the left.
function mtBtn(t) {
  const k = bS(t.id).v, col = t.col || '#4fcf7a', dark = t.dark || shade(col, -0.5), light = t.light;
  ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
  button(0, 0, t.w, t.h, col);
  const ic = t.icon && t.w >= 120, tx = ic ? Math.min(34, t.w * 0.12) : 0, iw = t.w - (ic ? 100 : 30);
  if (ic) mtIcon(t.icon, -t.w / 2 + Math.min(44, t.h * 0.48), -4, Math.min(1, t.h / 92), t.iconCol);
  else if (t.icon) mtIcon(t.icon, 0, t.label ? -14 : -4, Math.min(1, t.h / 100), t.iconCol);
  const size = t.size || Math.min(32, t.h * 0.34);
  if (t.label) {
    if (!ic && t.icon) fittedLabel(t.label, 0, 24, t.w - 18, Math.min(20, size), light ? INK : '#ffffff', 700, light ? null : dark);
    else if (t.sub) { fittedLabel(t.label, tx, -16, iw, size, light ? INK : '#ffffff', 700, light ? null : dark); fittedLabel(t.sub, tx, 16, iw, Math.min(19, size * 0.66), light ? '#8a5a4a' : '#ffffff', 700, light ? null : dark); }
    else fittedLabel(t.label, tx, -4, iw, size, light ? INK : '#ffffff', 700, light ? null : dark);
  }
  if (t.badge) { circ(t.w / 2 - 10, -t.h / 2 + 8, 11, '#ff5a5a', 3, '#ffffff'); }
  ctx.restore();
}
// A tab is the same button: the open one is coloured and a bit taller, the others cream with a brown label.
const mtTabBtn = (t, on) => mtBtn({ ...t, h: on ? t.h : t.h - 10, col: on ? t.col : '#fff3e6', light: !on, iconCol: on ? '#ffffff' : '#e8d6cc' });
// A cream card (cafés, list rows, upgrade cards). Tapping anywhere on it counts.
function mtCard(x, y, w, h, sel = false, id = null) {
  const k = id ? bS(id).v : 1; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shadowOn(8, 4, 0.18); rr(-w / 2, -h / 2, w, h, 22); fs(vgrad(-h / 2, h / 2, '#fffefb', '#fff1e2'), sel ? 5 : 3.5, sel ? '#ff8f3d' : '#c98b6a'); shadowOff();
  return () => ctx.restore();
}
function mtMini(id, x, y, w, clipH) {
  const bak = id === 'bakery', h = clipH || w * 0.67;
  ctx.save(); rr(x - w / 2, y - h / 2, w, h, 16); ctx.clip();
  ctx.fillStyle = '#bfe8ff'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  const k = Math.min(w / 290, h / (bak ? 196 : 222)); blit(bak ? storeMini(cafeTier()) : shopMini(id), x, y + (bak ? 0 : 6) * k, 300, bak ? 200 : 230, k);
  ctx.restore(); rr(x - w / 2, y - h / 2, w, h, 16); fs(null, 3, '#c98b6a');
}
// One café picker for every screen: the café's picture and name, with round arrows either side.
function mtPickerTargets(y, w = 420) {
  return [{ id: 'mtPrev', x: 500 - w / 2 - 58, y, w: 90, h: 90, fn: () => mtTurnCafe(-1) },
    { id: 'mtCafe', x: 500, y, w, h: 90, fn: () => mtTurnCafe(1) },
    { id: 'mtNext', x: 500 + w / 2 + 58, y, w: 90, h: 90, fn: () => mtTurnCafe(1) }];
}
function mtArrow(t, d) { const k = bS(t.id).v; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); button(0, 0, Math.min(t.w, 84), Math.min(t.h, 84), '#b48be8'); ctx.beginPath(); ctx.moveTo(-8 * d, -15); ctx.lineTo(10 * d, -2); ctx.lineTo(-8 * d, 11); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); }
function mtDrawPicker(T0) {
  const at = id => T0.find(t => t.id === id), c = at('mtCafe'), L = mtCafes(), id = MT.shop;
  mtArrow(at('mtPrev'), -1); mtArrow(at('mtNext'), 1);
  const done = mtCard(c.x, c.y, c.w, c.h, false, 'mtCafe'); mtMini(id, -c.w / 2 + 70, 0, 112, 72);
  fittedLabel(SHOP_NAME(id), 58, -14, c.w - 170, 28); fittedLabel(`Café ${L.indexOf(id) + 1} of ${L.length}  ·  ★ ${mtStars(id)}`, 58, 20, c.w - 170, 18, '#8a5a4a', 600);
  done();
}
// The upgrades of one café: kitchen, guests and the decor bonus, in that order (the same lists the Shop shows).
const mtUpsOf = (shop, tab) => UPS.filter(u => u.tab === tab && (SHOPS[shop]?.district ? u.shop === shop : !u.town && (!u.shop || u.shop === shop)));
const MT_GROUPS = [[0, 'Kitchen', '#ffc23d'], [3, 'Guests', '#8fa8f0'], [1, 'Decor bonus', '#ff8fb3']];
const mtAllUps = shop => MT_GROUPS.flatMap(([tab, g, c]) => mtUpsOf(shop, tab).map(u => ({ u, g, c })));
function mtUpCard(e, x, y, w, h, id) {
  const { u, g, c } = e, lv = upNow(u), maxed = lv >= u.max, cost = maxed ? 0 : u.cost[lv], locked = upLocked(u), can = !maxed && !locked && save.coins >= cost;
  const done = mtCard(x, y, w, h, false, id), s = Math.min(1, h / 110);
  rr(-w / 2 + 8, -h / 2 + 8, h - 16, h - 16, 16); fs(vgrad(-h / 2, h / 2, '#ffdfb0', '#fff5dd'), 0);
  ctx.save(); ctx.translate(-w / 2 + h / 2, 2); ctx.scale(0.62 * s, 0.62 * s); upIcon(u.id, 0, 0); ctx.restore();
  const tx = -w / 2 + h + (w - h) / 2 - 6, tw = w - h - 16;
  rr(tx - tw / 2, -h / 2 + 8, Math.min(tw, 12 + g.length * 9.5), 22, 11); fs(c, 2, shade(c, -0.45)); fittedLabel(g, tx - tw / 2 + Math.min(tw, 12 + g.length * 9.5) / 2, -h / 2 + 19, tw, 14, '#ffffff', 700, shade(c, -0.55));
  fittedLabel(u.name, tx, -h / 2 + 46, tw, 21);
  if (u.max > 1) for (let d = 0; d < u.max; d++) { rr(tx - u.max * 13 + d * 26, -h / 2 + 62, 22, 8, 4); fs(d < lv ? '#52c581' : '#f3e4d8', 1.8, d < lv ? '#257449' : '#c6a28c'); }
  const py = h / 2 - 22;
  rr(tx - 66, py - 15, 132, 30, 15); fs(locked ? '#e2d8d2' : maxed ? '#97dec0' : can ? '#ffd23d' : '#efe4dc', 2.5, locked ? '#a8968c' : maxed ? '#257449' : can ? '#a8740a' : '#c6a28c');
  if (locked) { lockIcon(tx - 42, py + 1, 0.42); fittedLabel('Locked', tx + 12, py, 80, 18, '#6a5a54'); }
  else if (maxed) { selectionMark(tx - 44, py); fittedLabel('Equipped', tx + 12, py, 84, 18, '#20513d'); }
  else { coinIcon(tx - 42, py, 11); fittedLabel(String(cost), tx + 10, py, 80, 19, can ? '#653603' : '#65493e'); }
  if (lv > 0 && !maxed) { fittedLabel('Yours', tx + 52, -h / 2 + 19, 50, 14, '#257449'); }
  done();
}
// Real decor numbers for a café.
const mtSpotsUsed = id => fittedPieces(id).filter(Boolean).length;
const mtThemes = id => (typeof MY_THEMES === 'object' && MY_THEMES[id] ? MY_THEMES[id].length : 3);
function mtMakeover(id) { const u = UPS.find(q => q.id === mkId(id)); if (!u) return null; const lv = save.up[u.id] || 0; return { u, lv, now: tierName(id, lv), next: lv < u.max ? tierName(id, lv + 1) : null, cost: lv < u.max ? u.cost[lv] : 0 }; }
// A list row: a card with a round icon, a title, a line under it and (optionally) a price.
function mtRow(t) {
  const done = mtCard(t.x, t.y, t.w, t.h, false, t.id), x0 = -t.w / 2;
  circ(x0 + 46, 0, 32, glow(x0 + 46, 0, 32, t.col), 3.5, shade(t.col, -0.45)); mtIcon(t.icon, x0 + 46, 0, 0.72);
  const right = t.price != null ? 120 : 40, tw = t.w - 100 - right;
  fittedLabel(t.label, x0 + 92 + tw / 2, -14, tw, 24); fittedLabel(t.sub, x0 + 92 + tw / 2, 16, tw, 18, '#8a5a4a', 600);
  if (t.price != null) { const px = t.w / 2 - 68; rr(px - 54, -18, 108, 36, 18); fs(save.coins >= t.price ? '#ffd23d' : '#efe4dc', 2.5, '#a8740a'); coinIcon(px - 32, 0, 11); fittedLabel(String(t.price), px + 12, 0, 64, 20, '#653603'); }
  else { ctx.beginPath(); ctx.moveTo(t.w / 2 - 34, -12); ctx.lineTo(t.w / 2 - 22, 0); ctx.lineTo(t.w / 2 - 34, 12); ctx.lineWidth = 6; ctx.strokeStyle = '#c98b6a'; ctx.stroke(); }
  done();
}
function mtHeading(label, x = 500, y = 56, w = 380) { pill(x - w / 2, y - 31, w, 62, '#fff9ed'); fittedLabel(label, x, y + 1, w - 40, 31, '#b64a48'); }
function mtBg(id) { const p = mtPal(id || 'bakery'); bgLayer('mtbg|' + p.wall.join(), () => menuBg(p.wall[0], p.wall[1])); }
// paging for long lists: n per page
const mtPages = (n, per) => Math.max(1, Math.ceil(n / per));
const mtPageTargets = (pages, y, x1, x2, w = 90, h = 90) => pages < 2 ? [] : [
  { id: 'mtPgL', x: x1, y, w, h, fn: () => { MT.page = (MT.page + pages - 1) % pages; sfx.pop(); } },
  { id: 'mtPgR', x: x2, y, w, h, fn: () => { MT.page = (MT.page + 1) % pages; sfx.pop(); } }];
function mtUpTarget(e, x, y, w, h, i) { return { id: 'mtU' + i, e, x, y, w, h, fn: () => { bS('mtU' + i).kick(-5); later(0.15, () => navOpenShop(e.u.shop || MT.shop, e.u.tab, e.u.id)); } }; }
function mtToggleTargets(x0, y, w, h, gap) {
  return navToggles().map(([id, label, on], i) => ({ id: 'mtT' + id, x: x0 + i * (w + gap), y, w, h, label, sub: on ? 'On' : 'Off', col: on ? '#4fcf7a' : '#cdbfb8', icon: id === 'music' ? 'music' : id === 'sfx' ? 'sound' : 'hand', fn: () => navToggle(id) }));
}
const mtGrown = (x, y, w, h) => ({ id: 'mtFamily', x, y, w, h, label: 'Family Settings', sub: 'For grown-ups', col: '#9a6ad8', icon: 'lock', fn: () => { sfx.pop(1.1); openGate(); } });
const mtSync = (x, y, w, h) => ({ id: 'mtSync', x, y, w, h, label: 'Save & Sync', sub: syncLabel(), col: '#6fb7e8', icon: 'cloud', fn: openSync });
const mtBoard = (x, y, w, h) => ({ id: 'mtBoard', x, y, w, h, label: 'Leaderboard', sub: 'Stars and wins', col: '#e0a020', icon: 'trophy', fn: () => openBoard('mt') });
const mtOnline = (x, y, w, h) => ({ id: 'mtOnline', x, y, w, h, label: 'Online', sub: onlineOK() ? 'Play far away' : 'A grown-up turns it on', col: '#8fc3ff', icon: 'wifi', fn: () => { if (onlineOK()) go('online'); else { navAfterGate = 'online'; sfx.pop(1.1); openGate(); } } });

/* =====================================================================
   A  CAFÉ HUB
   ===================================================================== */
const MTA = {
  btnY() { return Math.min(mtB() - 76, 572); },
  roomW() { return Math.min(mtR() - mtL() - 260, (this.btnY() - 62 - 30 - 120) / 0.426); },
  home() {
    const id = MT.shop, rw = this.roomW(), ry = 120 + rw * 0.213;
    return [
      { id: 'aPrev', x: 500 - rw / 2 - 70, y: ry, w: 90, h: 90, fn: () => mtTurnCafe(-1) },
      { id: 'aNext', x: 500 + rw / 2 + 70, y: ry, w: 90, h: 90, fn: () => mtTurnCafe(1) },
      { id: 'aRoom', x: 500, y: ry, w: rw, h: rw * 0.426, fn: () => mtGo('cafe', { tab: 'look' }) },
      { id: 'aCafe', x: 180, y: this.btnY(), w: 262, h: 108, label: 'My Café', sub: 'Look · Upgrades', col: '#ff8fb3', icon: 'home', fn: () => mtGo('cafe', { tab: 'look' }) },
      { id: 'aPlay', x: 500, y: this.btnY() - 4, w: 340, h: 124, label: 'Play', sub: `${SHOP_NAME(id)} · Level ${mtNextLevel(id) + 1}`, col: '#4fcf7a', icon: 'play', size: 46, fn: () => mtPlay(id) },
      { id: 'aMore', x: 820, y: this.btnY(), w: 262, h: 108, label: 'More games', sub: '2 Players · Online', col: '#8fc3ff', icon: 'duo', fn: () => mtGo('more') }];
  },
  drawHome(T0) {
    const id = MT.shop, at = q => T0.find(t => t.id === q), p = mtPal(id), r = at('aRoom');
    mtBg(id);
    // the café, big: its own room with every piece of decor, guests and the chef
    const w = r.w, h = r.h, x0 = 500 - w / 2, y0 = r.y - h / 2;
    shadowOn(18, 8, 0.25); rr(x0 - 12, y0 - 12, w + 24, h + 24, 40); fs('#fff8f0', 5, '#c98b6a'); shadowOff();
    roomPreview(id, shopRoom(id), x0, y0, w);
    const bob = i => S().reduceMotion ? 0 : Math.abs(Math.sin(T * 2.4 + i * 1.7)) * -6;
    [[x0 + 120, 'bunny', '#fff3f6', 'flower'], [x0 + w - 120, 'frog', '#9be08a', 'none']].forEach(([x, kind, col, acc], i) => drawCritter({ kind, col, acc, mood: 'happy', blink: 0, arr: i }, x, y0 + h - 44 * w / 640 + bob(i), 34 * w / 640));
    ctx.save(); ctx.beginPath(); rr(x0, y0, w, h, 34); ctx.clip(); couture(500, y0 + h - 70 * w / 640 + bob(2), 32 * w / 640); ctx.restore();
    // its name on a ribbon, stars beside it
    ctx.font = `700 30px ${FONT}`; const nw = Math.min(520, ctx.measureText(SHOP_NAME(id)).width + 110);
    ribbon(500, y0 - 14, nw, 54, p.awn); fittedLabel(SHOP_NAME(id), 500, y0 - 16, nw - 60, 30, '#ffffff', 700, '#8a3a2e');
    rr(x0 + 14, y0 + 26, 150, 38, 19); fs('#fff8ee', 3, '#c98b6a'); starIcon(x0 + 40, y0 + 45, 13, true); fittedLabel(mtStars(id), x0 + 98, y0 + 45, 96, 20);
    { const lx = mtSpotsUsed(id); rr(x0 + w - 184, y0 + 26, 170, 38, 19); fs('#fff8ee', 3, '#c98b6a'); fittedLabel(`${lx} of ${pieces.length} decor`, x0 + w - 99, y0 + 45, 150, 18, '#8a5a4a'); }
    coinPill(Math.min(780, mtR() - 290), 8, 168);
    mtArrow(at('aPrev'), -1); mtArrow(at('aNext'), 1);
    T0.filter(t => t.label).forEach(mtBtn);
  },
  cafeTabs() { return [['look', 'Look', '#ff8fb3', 'paint'], ['ups', 'Upgrades', '#ffc23d', 'up'], ['rewards', 'Rewards', '#b48be8', 'gift']].map(([tab, label, col, icon], i) => ({ id: 'aTab' + tab, tab, x: 500 + (i - 1) * 262, y: 162, w: 248, h: 88, label, col, icon, fn: () => { MT.tab = tab; MT.page = 0; sfx.pop(1.1); } })); },
  cafe() {
    const id = MT.shop, list = [...mtPickerTargets(62, 400), ...this.cafeTabs()];
    if (MT.tab === 'look') {
      const mk = mtMakeover(id), used = mtSpotsUsed(id);
      list.push({ id: 'aLookRoom', x: 284, y: 330, w: 430, h: 184, fn: () => { myCafe.shop = id; myCafe.tab = 'decor'; go('mycafe'); } },
        { id: 'aSets', row: 1, x: 724, y: 262, w: 420, h: 86, label: 'Themed sets', sub: `${mtThemes(id)} sets made for ${SHOP_NAME(id)}`, col: '#ff8fb3', icon: 'sets', fn: () => { myCafe.shop = id; myCafe.tab = 'decor'; go('mycafe'); } },
        { id: 'aPieces', row: 1, x: 724, y: 354, w: 420, h: 86, label: 'Decor pieces', sub: `${used} of ${pieces.length} spots · ${collectionSize()} owned`, col: '#9855ad', icon: 'home', fn: () => mtOpenReal('boutique', id) },
        { id: 'aPaint', row: 1, x: 724, y: 446, w: 420, h: 86, label: 'Paint colours', sub: 'Walls, curtains, counter', col: '#268778', icon: 'paint', fn: () => mtOpenReal('studio', id) });
      if (mk) list.push({ id: 'aMk', row: 1, x: 724, y: 538, w: 420, h: 86, label: mk.next ? 'Makeover' : mk.now, sub: mk.next ? `${mk.now} → ${mk.next}` : 'The best in town!', price: mk.next ? mk.cost : null, col: '#7fd6c2', icon: 'star', fn: () => navOpenShop(id, 2) });
    } else if (MT.tab === 'ups') {
      const all = mtAllUps(id), per = 9, pages = mtPages(all.length, per); MT.page = Math.min(MT.page, pages - 1);
      all.slice(MT.page * per, MT.page * per + per).forEach((e, i) => list.push(mtUpTarget(e, 222 + (i % 3) * 278, 268 + ((i / 3) | 0) * 102, 262, 94, i)));
      list.push(...mtPageTargets(pages, 370, 46, 954, 86, 120));
    } else {
      list.push({ id: 'aShow', x: 290, y: 546, w: 300, h: 88, label: 'Show in my café', col: '#ff8fb3', icon: 'home', fn: () => { myCafe.shop = id; myCafe.tab = 'rewards'; go('mycafe'); } },
        { id: 'aPlayR', x: 710, y: 546, w: 300, h: 88, label: 'Play ' + SHOP_NAME(id), col: '#4fcf7a', icon: 'play', fn: () => mtPlay(id) });
    }
    return list;
  },
  drawCafe(T0) {
    const id = MT.shop;
    mtBg(id); mtDrawPicker(T0); coinPill(Math.max(780, Math.min(mtR() - 186, 812)), 31, 160);
    T0.filter(t => t.tab).forEach(t => mtTabBtn(t, t.tab === MT.tab));
    boardPanel(40, 212, 920, 400);
    if (MT.tab === 'look') {
      const r = T0.find(t => t.id === 'aLookRoom');
      roomPreview(id, shopRoom(id), r.x - r.w / 2, r.y - r.h / 2, r.w);
      rr(r.x - r.w / 2 + 10, r.y - r.h / 2 + 10, 160, 32, 16); fs('#52c581', 2.5, '#257449'); fittedLabel('Your café now', r.x - r.w / 2 + 90, r.y - r.h / 2 + 26, 140, 17, '#ffffff');
      fittedLabel('Everything about how it looks, in one place', r.x, 448, 420, 21);
      const ups = DECOR_UPS.filter(k => upLv(k, id)).length, mk = mtMakeover(id);
      fittedLabel(`Café look: ${mk ? mk.now : tierName(id, tierOf(id))}`, r.x, 484, 420, 19, '#8a5a4a', 600);
      fittedLabel(`Decor bonus: ${ups} of ${DECOR_UPS.length} (in Upgrades)`, r.x, 514, 420, 19, '#8a5a4a', 600);
      fittedLabel('Bought once, yours in every café', r.x, 560, 420, 19, '#2f7d58', 700);
      T0.filter(t => t.row).forEach(mtRow);
    } else if (MT.tab === 'ups') {
      T0.filter(t => t.e).forEach(t => mtUpCard(t.e, t.x, t.y, t.w, t.h, t.id));
      const pg = T0.filter(t => t.id.startsWith('mtPgL') || t.id.startsWith('mtPgR'));
      if (pg.length) { mtArrow(pg[0], -1); mtArrow(pg[1], 1); }
      fittedLabel('Kitchen, guests and decor bonus: everything that helps you cook' + (pg.length ? `  ·  page ${MT.page + 1} of ${mtPages(mtAllUps(id).length, 9)}` : ''), 500, 572, 820, 20, '#8a5a4a', 600);
    } else {
      const d = myData(id), all = cafeRecipes(id).length, done = recipesDone(id);
      [[290, 'Neon sign', `${Math.min(d.c, MY_CLEAN_NEED)} of ${MY_CLEAN_NEED} clean rushes`, myHas(id, MY_NEON), Math.min(d.c, MY_CLEAN_NEED) / MY_CLEAN_NEED, 'star'], [710, 'Plate set', `${done} of ${all} recipes served`, myHas(id, MY_PLATES), done / Math.max(1, all), 'cup']].forEach(([x, name, line1, got, f, icon]) => {
        const end = mtCard(x, 372, 380, 248, got); circ(0, -62, 46, got ? '#fff1a8' : '#f3ece6', 3.5, got ? '#a8740a' : '#c9b9b2'); mtIcon(icon, 0, -62, 1);
        fittedLabel(name, 0, 12, 340, 30); fittedLabel(line1, 0, 48, 340, 20, '#8a5a4a', 600);
        rr(-140, 72, 280, 18, 9); fs('#efdecb', 0); if (f > 0) { rr(-140, 72, 280 * Math.min(1, f), 18, 9); fs('#52c581', 0); }
        if (got) { rr(-60, 96, 120, 26, 13); fs('#52c581', 2.5, '#257449'); fittedLabel('Earned!', 0, 109, 100, 17, '#ffffff'); }
        end();
      });
      T0.filter(t => t.id === 'aShow' || t.id === 'aPlayR').forEach(mtBtn);
    }
  },
  more() {
    const xs = [212, 500, 788], cards = [
      ['aStreet', 'Food Street', 'Every café and its levels', '#ffe2cc', () => { townFree = false; go('town'); }],
      ['aFree', 'Free Kitchen', 'Cook anything. No timer.', '#ffe4ee', () => { townFree = true; go('town'); }],
      ['aDuo', '2 Players', 'On this device', '#dcefff', () => { duoPick = null; go('duo'); }],
      ['aOnline', 'Online', onlineOK() ? 'With a friend far away' : 'A grown-up turns it on', '#e4dcff', () => mtOnline(0, 0, 0, 0).fn()],
      ['aBook', 'Sticker book', `${STICKERS.filter(st => save.stickers[st.id]).length} of ${STICKERS.length} stickers`, '#fff1c8', mtOpenBook],
      ['aBoard', 'Leaderboard', 'Stars and wins', '#ffe9c2', () => openBoard('mt')]];
    return cards.map(([id, label, sub, bg, fn], i) => ({ id, card: 1, label, sub, bg, x: xs[i % 3], y: 236 + ((i / 3) | 0) * 196, w: 270, h: 180, fn: () => { bS(id).kick(-5); sfx.pop(1.1); later(0.15, fn); } }));
  },
  drawMore(T0) {
    mtBg('bakery'); mtHeading('More games');
    T0.forEach(t => {
      const end = mtCard(t.x, t.y, t.w, t.h, false, t.id);
      ctx.save(); rr(-t.w / 2 + 12, -t.h / 2 + 12, t.w - 24, 92, 16); ctx.clip(); ctx.fillStyle = vgrad(-t.h / 2, -t.h / 2 + 104, t.bg, '#ffffff'); ctx.fillRect(-t.w / 2, -t.h / 2, t.w, 104); ctx.restore();
      const iy = -t.h / 2 + 58;
      if (t.id === 'aStreet') { blit(storeMini(cafeTier()), -50, iy, 300, 200, 0.28); blit(shopMini('pizza'), 50, iy, 300, 230, 0.26); }
      else if (t.id === 'aFree') { drawCupcake({ frost: 'straw', spr: true, state: 'baked' }, -36, iy + 34, 0.32); drawCupcake({ frost: 'choc', spr: true, cherry: true, state: 'baked' }, 36, iy + 34, 0.32); }
      else if (t.id === 'aDuo') mtIcon('duo', 0, iy + 6, 1.5);
      else if (t.id === 'aOnline') { wifiIcon(0, iy - 8, 0.8, '#9fd6ff'); if (!onlineOK()) lockIcon(26, iy + 22, 0.6); }
      else if (t.id === 'aBook') mtIcon('book', 0, iy, 1.2);
      else mtIcon('trophy', 0, iy, 1.2);
      fittedLabel(t.label, 0, 42, t.w - 30, 27); fittedLabel(t.sub, 0, 70, t.w - 30, 17, '#8a5a4a', 600);
      end();
    });
  },
  settings() {
    return [...mtToggleTargets(250, 204, 236, 100, 14),
      mtSync(330, 340, 400, 100), mtBoard(680, 340, 270, 100),
      mtGrown(500, 476, 480, 100)];
  },
  drawSettings(T0) {
    mtBg('bakery'); mtHeading('Settings');
    T0.forEach(mtBtn);
    fittedLabel('Grown-up things (backups, online play, Kids mode) open with the grown-up number.', 500, 560, 760, 19, '#8a5a4a', 600);
  }
};

/* =====================================================================
   B  TAB BAR
   ===================================================================== */
const MT_BTABS = [['play', 'Play', '#4fcf7a', 'play'], ['cafe', 'My Café', '#ff8fb3', 'home'], ['shop', 'Shop', '#ffc23d', 'shop'], ['me', 'Me', '#8fc3ff', 'chef']];
const mtBarTop = () => mtB() - 104;
const MTB = {
  tab() { return MT.view === 'home' ? 'play' : MT.view; },
  bar() {
    const n = MT_BTABS.length, span = Math.min(980, mtR() - mtL() - 24), tw = Math.min(236, span / n - 12), y = mtBarTop() + 52;
    return MT_BTABS.map(([v, label, col, icon], i) => ({ id: 'bTab' + v, bar: v, x: 500 + (i - (n - 1) / 2) * (tw + 12), y, w: tw, h: 92, label, col, icon, fn: () => { if (this.tab() === v) return; mtGo(v === 'play' ? 'home' : v, { page: 0 }); } }));
  },
  drawBar(T0) {
    const top = mtBarTop();
    ctx.save(); shadowOn(12, -2, 0.18); rr(VX0 - 20, top, VX1 - VX0 + 40, VY1 - top + 30, 30); fs(vgrad(top, top + 60, '#fffaf2', '#ffeedd'), 4, '#c98b6a'); shadowOff(); ctx.restore();
    T0.filter(t => t.bar).forEach(t => { const on = t.bar === this.tab(); mtTabBtn({ ...t, y: t.y + (on ? -4 : 2) }, on); });
  },
  // the space between the header and the bar
  area() { const top = 104, bot = mtBarTop() - 10; return { top, bot, mid: (top + bot) / 2, h: bot - top }; },
  rows(n, top, bot) { const h = Math.min(96, (bot - top) / n - 8); return i => top + (bot - top) / n * (i + 0.5); },
  home() {
    const A = this.area(), id = MT.shop, hx = 290, hy = A.mid, rh = Math.min(330, A.h);
    const cw = 214, ch = Math.min(168, (A.h - 12) / 2), y1 = A.mid - ch / 2 - 7, y2 = A.mid + ch / 2 + 7;
    return [
      { id: 'bHero', hero: 1, x: hx, y: hy, w: 430, h: rh, fn: () => mtPlay(id) },
      ...[['bStreet', 'Food Street', 'All cafés', () => { townFree = false; go('town'); }], ['bFree', 'Free Kitchen', 'No timer', () => { townFree = true; go('town'); }],
        ['bDuo', '2 Players', 'This device', () => { duoPick = null; go('duo'); }], ['bOnline', 'Online', onlineOK() ? 'Far away' : 'Ask a grown-up', () => mtOnline(0, 0, 0, 0).fn()]]
        .map(([q, label, sub, fn], i) => ({ id: q, card: 1, label, sub, x: 656 + (i % 2) * (cw + 14), y: i < 2 ? y1 : y2, w: cw, h: ch, fn: () => { bS(q).kick(-5); sfx.pop(1.1); later(0.15, fn); } })),
      ...this.bar()];
  },
  drawHome(T0) {
    const id = MT.shop, h = T0.find(t => t.id === 'bHero');
    mtBg('bakery'); mtHeading('Play', 500, 52, 300); coinPill(Math.min(790, mtR() - 180), 23, 160);
    { const end = mtCard(h.x, h.y, h.w, h.h, false, 'bHero');
      mtMini(id, 0, -h.h / 2 + 100, 380, 168);
      fittedLabel('Keep cooking', -90, h.h / 2 - 104, 200, 19, '#8a5a4a', 600); fittedLabel(SHOP_NAME(id), -90, h.h / 2 - 76, 210, 26); fittedLabel(`Level ${mtNextLevel(id) + 1}  ·  ★ ${mtStars(id)}`, -90, h.h / 2 - 44, 210, 19, '#8a5a4a', 600);
      end(); }
    T0.filter(t => t.card).forEach(t => {
      const end = mtCard(t.x, t.y, t.w, t.h, false, t.id), iy = -t.h / 2 + 44;
      if (t.id === 'bStreet') { blit(storeMini(cafeTier()), -38, iy, 300, 200, 0.22); blit(shopMini('pizza'), 40, iy, 300, 230, 0.2); }
      else if (t.id === 'bFree') drawCupcake({ frost: 'straw', spr: true, cherry: true, state: 'baked' }, 0, iy + 26, 0.3);
      else if (t.id === 'bDuo') mtIcon('duo', 0, iy, 1.2);
      else { wifiIcon(0, iy - 8, 0.6, '#9fd6ff'); if (!onlineOK()) lockIcon(22, iy + 16, 0.5); }
      fittedLabel(t.label, 0, t.h / 2 - 50, t.w - 24, 23); fittedLabel(t.sub, 0, t.h / 2 - 24, t.w - 24, 16, '#8a5a4a', 600);
      end();
    });
    mtBtn({ id: 'bHero', x: h.x + 100, y: h.y + h.h / 2 - 56, w: 190, h: 84, label: 'Go!', col: '#4fcf7a', icon: 'play', size: 34 });
    this.drawBar(T0);
  },
  cafe() {
    const A = this.area(), id = MT.shop, mk = mtMakeover(id), myUps = mtAllUps(id).filter(e => upNow(e.u) > 0).length;
    const n = 4, rh = Math.min(92, (A.bot - A.top - 30) / n - 8), ry = i => A.top + 30 + (A.bot - A.top - 30) / n * (i + 0.5);
    return [...mtPickerTargets(52, 380),
      { id: 'bRoom', x: 284, y: A.top + 30 + 98, w: 440, h: 188, fn: () => { myCafe.shop = id; myCafe.tab = 'decor'; go('mycafe'); } },
      { id: 'bLook', row: 1, x: 284, y: ry(3), w: 440, h: rh, label: 'Café look', sub: mk ? mk.now + (mk.next ? ' · next in the Shop' : '') : '', col: '#7fd6c2', icon: 'star', fn: () => mtGo('shop', { sub: 'mk' }) },
      { id: 'bDecor', row: 1, x: 742, y: ry(0), w: 420, h: rh, label: 'Decor', sub: `${mtSpotsUsed(id)} of ${pieces.length} spots · sets`, col: '#ff8fb3', icon: 'sets', fn: () => { myCafe.shop = id; myCafe.tab = 'decor'; go('mycafe'); } },
      { id: 'bPaint', row: 1, x: 742, y: ry(1), w: 420, h: rh, label: 'Paint colours', sub: 'Walls, curtains, counter', col: '#268778', icon: 'paint', fn: () => mtOpenReal('studio', id) },
      { id: 'bKit', row: 1, x: 742, y: ry(2), w: 420, h: rh, label: 'Kitchen', sub: `${myUps} upgrade${myUps === 1 ? '' : 's'} switched on`, col: '#ffc23d', icon: 'up', fn: () => mtGo('shop', { sub: 'ups' }) },
      { id: 'bRew', row: 1, x: 742, y: ry(3), w: 420, h: rh, label: 'Rewards', sub: `${[MY_NEON, MY_PLATES].filter(b => myHas(id, b)).length} of 2 earned here`, col: '#b48be8', icon: 'gift', fn: () => { myCafe.shop = id; myCafe.tab = 'rewards'; go('mycafe'); } },
      ...this.bar()];
  },
  drawCafe(T0) {
    const id = MT.shop, r = T0.find(t => t.id === 'bRoom');
    mtBg(id); mtDrawPicker(T0); coinPill(Math.max(800, Math.min(mtR() - 176, 816)), 23, 156);
    fittedLabel('What you own, and what\'s on show', 284, this.area().top + 14, 440, 19, '#8a5a4a', 700);
    roomPreview(id, shopRoom(id), r.x - r.w / 2, r.y - r.h / 2, r.w);
    T0.filter(t => t.row).forEach(mtRow);
    this.drawBar(T0);
  },
  shop() {
    const A = this.area(), id = MT.shop, subs = [['ups', 'Upgrades', '#ffc23d', 'up'], ['decor', 'Decor', '#ff8fb3', 'sets'], ['mk', 'Makeovers', '#7fd6c2', 'star']];
    const list = [...mtPickerTargets(52, 380), ...subs.map(([s, label, col, icon], i) => ({ id: 'bSub' + s, subId: s, x: 500 + (i - 1) * 250, y: A.top + 44, w: 236, h: 88, label, col, icon, fn: () => { MT.sub = s; MT.page = 0; sfx.pop(1.1); } }))];
    const top = A.top + 98, bot = A.bot, gh = bot - top;
    if (MT.sub === 'ups') {
      const all = mtAllUps(id), rows = gh >= 236 ? 2 : 1, per = rows * 3, pages = mtPages(all.length, per), ch = Math.min(112, gh / rows - 10); MT.page = Math.min(MT.page, pages - 1);
      all.slice(MT.page * per, MT.page * per + per).forEach((e, i) => list.push(mtUpTarget(e, 224 + (i % 3) * 276, top + gh / rows * (((i / 3) | 0) + 0.5), 264, ch, i)));
      list.push(...mtPageTargets(pages, top + gh / 2, 45, 955, 86, 110));
    } else if (MT.sub === 'decor') {
      const rows = gh >= 236 ? 2 : 1, per = rows * 4, pages = mtPages(collections.length, per), ch = Math.min(128, gh / rows - 10); MT.page = Math.min(MT.page, pages - 1);
      collections.slice(MT.page * per, MT.page * per + per).forEach((c, i) => list.push({ id: 'bSet' + i, set: c, x: 200 + (i % 4) * 200, y: top + gh / rows * (((i / 4) | 0) + 0.5), w: 188, h: ch, fn: () => { bS('bSet' + i).kick(-5); later(0.15, () => { mkShop = id; navReturn = 'mt'; go('boutique'); later(0.6, () => Object.assign(decorStore, { set: collections.indexOf(c), slot: Math.max(0, pieces.slice(0, 10).findIndex((_, s) => !hasPiece(c, s))) })); }); } }));
      list.push(...mtPageTargets(pages, top + gh / 2, 45, 955, 86, 110));
    } else {
      const mk = mtMakeover(id);
      if (mk?.next) list.push({ id: 'bBuyMk', x: 500, y: bot - 44, w: 300, h: 88, label: String(mk.cost), col: save.coins >= mk.cost ? '#ffc23d' : '#cdbfb8', fn: () => navOpenShop(id, 2) });
    }
    list.push(...this.bar());
    return list;
  },
  drawShop(T0) {
    const id = MT.shop, A = this.area();
    mtBg('bakery'); mtDrawPicker(T0); coinPill(Math.max(790, Math.min(mtR() - 176, 816)), 23, 156);
    T0.filter(t => t.subId).forEach(t => mtTabBtn(t, t.subId === MT.sub));
    const pg = T0.filter(t => t.id === 'mtPgL' || t.id === 'mtPgR'); if (pg.length) { mtArrow(pg[0], -1); mtArrow(pg[1], 1); }
    if (MT.sub === 'ups') T0.filter(t => t.e).forEach(t => mtUpCard(t.e, t.x, t.y, t.w, t.h, t.id));
    else if (MT.sub === 'decor') T0.filter(t => t.set).forEach(t => {
      const c = t.set, n = setCount(c), open = setOpen(c), end = mtCard(t.x, t.y, t.w, t.h, false, t.id), h = t.h, s = Math.min(1, h / 120);
      ctx.save(); if (!open) ctx.globalAlpha = 0.5; circ(0, -h * 0.26, 21 * s, c.pale, 2, c.a); emblem(c, 0, -h * 0.26, 15 * s); ctx.restore();
      rankTag(c, -t.w / 2 + 40, -h / 2 + 8, 0.7);
      fittedLabel(c.name, 0, h * 0.05, t.w - 20, 19, open ? INK : '#8a7060');
      if (!open) { lockIcon(-t.w / 2 + 28, h * 0.32, 0.45); fittedLabel(setNeedText(c), 14, h * 0.32, t.w - 64, 15, '#8a5a3a'); }
      else { const nx = pieces.slice(0, 10).findIndex((_, q) => !hasPiece(c, q));
        rr(-t.w / 2 + 16, h * 0.17, t.w - 32, 8, 4); fs('#efdecb', 0); if (n) { rr(-t.w / 2 + 16, h * 0.17, (t.w - 32) * n / 10, 8, 4); fs('#259769', 0); }
        if (nx >= 0) { coinIcon(-30, h * 0.35, 10); fittedLabel(`${pieceCost(c, nx)}`, 14, h * 0.35, 70, 17, '#653603'); } else { selectionMark(-30, h * 0.35); fittedLabel('All yours', 16, h * 0.35, 80, 16, '#257449'); } }
      end();
    });
    else {
      const mk = mtMakeover(id), top = A.top + 104, bot = A.bot - (mk?.next ? 96 : 0), mw = Math.min(250, (bot - top - 40) * 1.4);
      if (mk) {
        if (mk.next) { [[300, mk.lv, 'Now', mk.now], [700, mk.lv + 1, 'Next', mk.next]].forEach(([x, t, a, b]) => { fittedLabel(a + ': ' + b, x, top + 6, 340, 21, a === 'Next' ? '#ff5a7a' : INK); ctx.save(); rr(x - mw / 2, top + 26, mw, mw * 0.67, 18); ctx.clip(); blit(id === 'bakery' ? storeMini(t) : shopMini(id, t), x, top + 26 + mw * 0.335, 300, id === 'bakery' ? 200 : 230, mw / 290); ctx.restore(); rr(x - mw / 2, top + 26, mw, mw * 0.67, 18); fs(null, 4, '#c98b6a'); });
          ctx.beginPath(); ctx.moveTo(470, top + 70); ctx.lineTo(510, top + 70); ctx.lineTo(510, top + 56); ctx.lineTo(540, top + 88); ctx.lineTo(510, top + 120); ctx.lineTo(510, top + 106); ctx.lineTo(470, top + 106); ctx.closePath(); fs('#ffc23d', 4, '#9a6a0a');
          const b = T0.find(t => t.id === 'bBuyMk'), k = bS(b.id).v; ctx.save(); ctx.translate(b.x, b.y); ctx.scale(k, k); button(0, 0, b.w, b.h, b.col); coinIcon(-62, -3, 18); txt(b.label, 14, -3, 32, '#ffffff', 'center', 700, true, shade(b.col, -0.5)); ctx.restore(); }
        else fittedLabel(mk.now + ': the best in town!', 500, A.mid, 600, 28);
      }
    }
    this.drawBar(T0);
  },
  me() {
    const A = this.area(), n = 4, top = A.top, bot = A.bot, h = Math.min(96, (bot - top) / n - 8), y = i => top + (bot - top) / n * (i + 0.5);
    const tg = mtToggleTargets(0, 0, 0, 0, 0), col = [560, 838], w = 262;
    return [{ id: 'bChef', x: 220, y: A.mid, w: 300, h: Math.min(330, A.h), fn: () => go('chefs') },
      { ...tg[0], x: col[0], y: y(0), w, h }, { ...tg[1], x: col[1], y: y(0), w, h },
      { ...tg[2], x: col[0], y: y(1), w, h }, { id: 'bBook', x: col[1], y: y(1), w, h, label: 'Sticker book', sub: `${STICKERS.filter(st => save.stickers[st.id]).length} of ${STICKERS.length}`, col: '#9969b9', icon: 'book', fn: mtOpenBook },
      mtBoard(col[0], y(2), w, h), mtSync(col[1], y(2), w, h),
      mtGrown(699, y(3), 540, h), ...this.bar()];
  },
  drawMe(T0) {
    const c = T0.find(t => t.id === 'bChef');
    mtBg('bakery'); mtHeading('Me', 500, 52, 260);
    { const end = mtCard(c.x, c.y, c.w, c.h, false, 'bChef'); couture(0, -c.h / 2 + 96, 52);
      fittedLabel(chefLabel(), 0, c.h / 2 - 116, c.w - 30, 28); starIcon(-50, c.h / 2 - 78, 14, true); fittedLabel(String(totalStars()), 0, c.h / 2 - 78, 80, 22);
      rr(-110, c.h / 2 - 54, 220, 40, 20); fs('#b48be8', 3, '#5a3a8a'); fittedLabel('Change chef', 0, c.h / 2 - 34, 190, 19, '#ffffff', 700, '#4a2a7a'); end(); }
    T0.filter(t => t.label && !t.bar).forEach(mtBtn);
    this.drawBar(T0);
  }
};

/* =====================================================================
   C  FOOD STREET HOME
   ===================================================================== */
const MT_CW = 300; // one café on the street
const MTC = {
  // the street: a play park first, then every café in Food Street order
  stops() { return ['park', ...streetIds()]; },
  per() { return 3; },
  home() {
    const S0 = this.stops(), per = this.per(), pages = Math.ceil(S0.length / per); MT.street = clamp(MT.street, 0, pages - 1);
    const list = [], sp = Math.min(330, (mtR() - mtL() - 200) / per), rb = Math.max(44 / SC + 2, Math.min(86, (sp - 40) / 3 - 6)), rg = rb + 6;
    S0.slice(MT.street * per, MT.street * per + per).forEach((id, i) => {
      const x = 500 + (i - (per - 1) / 2) * sp, open = id === 'park' || id === 'bakery' || isOpen(id);
      if (id === 'park') list.push({ id: 'cPark', stop: id, x, y: 476, w: 240, h: 92, label: 'Play together', col: '#8fc3ff', icon: 'duo', fn: () => mtGo('park') });
      else if (!open) list.push({ id: 'cOpen' + i, stop: id, x, y: 476, w: 240, h: 92, label: 'How to open', col: '#cdbfb8', icon: 'lock', fn: () => { townFree = false; streetShow(id); go('town'); } });
      else [['play', '#4fcf7a', () => mtPlay(id)], ['look', '#ff8fb3', () => mtGo('look', { shop: id, pick: null })], ['ups', '#ffc23d', () => mtGo('ups', { shop: id, page: 0 })]].forEach(([k, col, fn], j) =>
        list.push({ id: 'c' + k + i, stop: id, round: k, rg, x: x + (j - 1) * rg, y: 476, w: rb, h: Math.max(rb, 88), col, icon: k === 'play' ? 'play' : k === 'look' ? 'paint' : 'up', fn: () => { bS('c' + k + i).kick(-5); sfx.pop(1.1); later(0.15, fn); } }));
      const hk = Math.min(1.12, (sp - 22) / 300); list.push({ id: 'cHouse' + i, stop: id, house: 1, k: hk, x, y: 300, w: Math.min(250, sp - 16), h: 170, fn: () => { if (id === 'park') return mtGo('park'); if (open) mtPlay(id); else { townFree = false; streetShow(id); go('town'); } } });
    });
    if (pages > 1) list.push({ id: 'cPrev', x: mtL() + 52, y: 300, w: 88, h: 100, fn: () => { MT.street = (MT.street + pages - 1) % pages; sfx.whoosh(); } },
      { id: 'cNext', x: mtR() - 52, y: 300, w: 88, h: 100, fn: () => { MT.street = (MT.street + 1) % pages; sfx.whoosh(); } });
    return list;
  },
  drawStreetBg() {
    bgLayer('mtstreet', () => {
      ctx.fillStyle = vgrad(VY0, 420, '#8fd6ff', '#e8f8ff'); ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 424 - VY0);
      [[140, 70, 1], [860, 60, 1.2], [520, 120, 0.8]].forEach(c => { ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[2]); [[0, 0, 30], [32, -10, 36], [66, 2, 28]].forEach(p => circ(p[0], p[1], p[2], '#ffffff', 0)); ctx.restore(); });
      ctx.fillStyle = vgrad(410, VY1, '#c9c2cf', '#a9a0b0'); ctx.fillRect(VX0 - 2, 410, VX1 - VX0 + 4, VY1 - 410 + 2);
      for (let x = Math.floor(VX0 / 90) * 90; x < VX1; x += 90) line(x, 418, x - 40, VY1, 2, 'rgba(255,255,255,.35)');
      line(VX0, 412, VX1, 412, 4, '#9a90a4');
    });
  },
  drawHome(T0) {
    this.drawStreetBg();
    const pages = Math.ceil(this.stops().length / this.per());
    pill(Math.max(150, mtL() + 130), 22, 180, 58); starIcon(Math.max(150, mtL() + 130) + 36, 51, 17, true); fittedLabel(String(totalStars()), Math.max(150, mtL() + 130) + 108, 52, 100, 28);
    mtHeading('Food Street', 500, 52, 300); coinPill(Math.min(700, mtR() - 300), 23, 160);
    T0.filter(t => t.house).forEach(t => {
      const id = t.stop, open = id === 'park' || id === 'bakery' || isOpen(id), k = bS(t.id).v;
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
      ell(0, 98, 120, 12, 'rgba(70,40,40,.18)', 0);
      if (id === 'park') {
        rr(-110, -40, 220, 136, 20); fs(vgrad(-40, 96, '#dcefff', '#bfe0ff'), 4, '#3f6f9a');
        for (let i = 0; i < 6; i++) { rr(-112 + i * 37.5, -70, 37.5, 42, 14); fs(i % 2 ? '#ffffff' : '#8fc3ff', 3, '#3f6f9a'); }
        drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'chefhat', mood: 'giggle', blink: 0, arr: 1 }, -40, 40, 30); drawCritter({ kind: 'bear', col: '#c8935f', acc: 'chefhat', mood: 'giggle', blink: 0, arr: 2 }, 40, 40, 30); heartIcon(0, 0, 14, true);
        rr(-80, -120, 160, 38, 19); fs('#fff8ee', 3, '#3f6f9a'); fittedLabel('Play Park', 0, -101, 140, 22);
      } else {
        ctx.save(); if (!open) ctx.globalAlpha = 0.55; blit(id === 'bakery' ? storeMini(cafeTier()) : shopMini(id), 0, 106 - 115 * t.k, 300, id === 'bakery' ? 200 : 230, t.k); ctx.restore();
        const ty = 96 - 230 * t.k - 10; rr(-74, ty - 18, 148, 36, 18); fs('#fff8ee', 3, '#c98b6a');
        if (open) { starIcon(-44, ty, 12, true); fittedLabel(mtStars(id), 14, ty, 96, 19); } else { lockIcon(-50, ty + 2, 0.5); const g = starGate(id); fittedLabel(g.need ? `${g.need} more ★` : 'Ready!', 12, ty, 104, 17, '#8a5a4a'); }
      }
      ctx.restore();
    });
    // each café's three buttons sit together on one little mat, so it's clear whose they are
    T0.filter(t => t.round === 'look').forEach(t => { const w = t.rg * 3 + 10; rr(t.x - w / 2, t.y - t.h / 2 - 8, w, t.h + 52, 26); fs('rgba(255,248,240,.55)', 3, 'rgba(122,106,132,.5)'); });
    T0.filter(t => t.round).forEach(t => { mtBtn({ ...t, h: t.w, label: null }); });
    T0.filter(t => t.round).forEach(t => fittedLabel(t.round === 'play' ? 'Play' : t.round === 'look' ? 'Decorate' : 'Upgrade', t.x, t.y + t.w / 2 + 18, t.rg - 10, 19, '#ffffff', 700, '#4a3a4a'));
    T0.filter(t => t.label && !t.round).forEach(mtBtn);
    const p = T0.filter(t => t.id === 'cPrev' || t.id === 'cNext'); if (p.length) { mtArrow(p[0], -1); mtArrow(p[1], 1); }
    if (pages > 1) for (let i = 0; i < pages; i++) circ(500 + (i - (pages - 1) / 2) * 26, mtB() - 18, i === MT.street ? 8 : 6, i === MT.street ? '#ffffff' : 'rgba(255,255,255,.5)', 2.5, '#7a6a84');
    if (MT.card) this.drawSettings();
  },
  // Decorate: tap the thing in your café to change it.
  SPOTS: [[150, 60], [400, 50], [640, 60], [880, 70], [270, 175], [520, 190], [830, 180], [120, 300], [380, 300], [640, 300], [890, 300]],
  look() {
    const id = MT.shop, w = Math.min(860, (mtB() - 120 - 140) / 0.426), x0 = 500 - w / 2, y0 = 100, k = w / 1000;
    const spot = (i, [sx, sy]) => ({ id: 'cSpot' + i, spot: i, x: x0 + sx * k, y: y0 + sy * k, w: 88, h: 88, fn: () => { MT.spot = i; MT.pick = null; sfx.pop(1.1); } });
    // the spots sit on a loose grid so their tap areas never touch; the room order is Flags ... Clock
    const order = [0, 2, 4, 9, 1, 3, 10, 5, 6, 7, 8], list = order.map((p, i) => spot(p, this.SPOTS[i]));
    const ty = mtB() - 64, owned = this.owned(id, MT.spot).slice(0, 4);
    owned.forEach((c, i) => list.push({ id: 'cPick' + i, pick: c, x: 360 + i * 104, y: ty, w: 96, h: 96, fn: () => { MT.pick = c ? c.id : 0; sfx.pop(1.2); } }));
    list.push({ id: 'cMore', x: 836, y: ty, w: 228, h: 92, label: 'Get more', sub: pieces[MT.spot], col: '#9855ad', icon: 'shop', fn: () => { mkShop = id; navReturn = 'mt'; go('boutique'); later(0.6, () => Object.assign(decorStore, { slot: MT.spot })); } });
    list.push({ id: 'cPaint', x: 158, y: ty, w: 196, h: 92, label: 'Paint', col: '#268778', icon: 'paint', fn: () => mtOpenReal('studio', id) });
    return list;
  },
  owned(id, slot) { return [null, ...collections.filter(c => hasPiece(c, slot))]; },
  drawLook(T0) {
    const id = MT.shop, w = Math.min(860, (mtB() - 120 - 140) / 0.426), x0 = 500 - w / 2, y0 = 100, room = shopRoom(id);
    if (MT.pick != null) { if (room.length <= 5) room.push(...pieces.map(() => 0)); room[5 + MT.spot] = MT.pick; }
    mtBg(id); mtHeading('Decorate ' + SHOP_NAME(id), 500, 50, 440);
    shadowOn(14, 6, 0.22); rr(x0 - 10, y0 - 10, w + 20, w * 0.426 + 20, 38); fs('#fff8f0', 5, '#c98b6a'); shadowOff();
    roomPreview(id, room, x0, y0, w);
    if (MT.pick != null) { rr(x0 + 14, y0 + 12, 150, 34, 17); fs('#ff8fb3', 2.5, '#9a2a4a'); fittedLabel('Preview', x0 + 89, y0 + 29, 130, 18, '#ffffff'); }
    const used = fittedPieces(id);
    T0.filter(t => t.spot != null).forEach(t => {
      const on = t.spot === MT.spot, k = bS(t.id).v * (on && !S().reduceMotion ? 1 + Math.sin(T * 4) * 0.05 : 1);
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
      circ(0, 0, on ? 30 : 24, on ? '#ff8fb3' : 'rgba(255,255,255,.92)', 3.5, on ? '#9a2a4a' : '#c98b6a');
      if (used[t.spot]) selectionMark(0, 0); else { line(-9, 0, 9, 0, 4.5, on ? '#ffffff' : '#c98b6a'); line(0, -9, 0, 9, 4.5, on ? '#ffffff' : '#c98b6a'); }
      if (on) { rr(-58, 34, 116, 28, 14); fs('#fff8ee', 2.5, '#9a2a4a'); fittedLabel(pieces[t.spot], 0, 48, 104, 17); }
      ctx.restore();
    });
    // the tray: what you own for this spot
    const ty = mtB() - 64; ctx.save(); shadowOn(10, -2, 0.16); rr(VX0 - 20, ty - 62, VX1 - VX0 + 40, VY1 - ty + 90, 30); fs(vgrad(ty - 62, ty, '#fffaf2', '#ffeedd'), 4, '#c98b6a'); shadowOff(); ctx.restore();
    T0.filter(t => t.pick !== undefined).forEach(t => {
      const c = t.pick, sel = (MT.pick ?? used[MT.spot]) === (c ? c.id : 0), end = mtCard(t.x, t.y, t.w, t.h, sel, t.id);
      if (c) { ctx.save(); ctx.scale(0.8, 0.8); decorThumb(c, MT.spot, 0, 0); ctx.restore(); } else fittedLabel('Plain', 0, 0, 80, 20, '#8a5a4a');
      end();
    });
    if (T0.filter(t => t.pick !== undefined).length <= 1) fittedLabel(`No ${pieces[MT.spot].toLowerCase()} yet`, 540, ty, 220, 20, '#8a5a4a', 700);
    T0.filter(t => t.label).forEach(mtBtn);
  },
  // Upgrade: the café's kitchen shelves, every upgrade standing where it works.
  ups() {
    const id = MT.shop, all = mtAllUps(id), per = 8, pages = mtPages(all.length, per); MT.page = Math.min(MT.page, pages - 1);
    const top = 112, bot = mtB() - 8, rh = (bot - top) / 2;
    const list = all.slice(MT.page * per, MT.page * per + per).map((e, i) => ({ ...mtUpTarget(e, 230 + (i % 4) * 180, top + rh * (((i / 4) | 0) + 0.5), 168, Math.min(214, rh - 12), i), shelf: 1 }));
    list.push(...mtPageTargets(pages, top + rh, Math.max(mtL() + 46, 46), Math.min(mtR() - 46, 954), 88, 120));
    return list;
  },
  drawUps(T0) {
    const id = MT.shop, p = mtPal(id), top = 112, bot = mtB() - 8, rh = (bot - top) / 2;
    bgLayer('mtshelf|' + p.wall.join(), () => { fillView(p.wall[0]); for (let y = Math.floor(VY0 / 40) * 40; y < VY1; y += 40) { ctx.fillStyle = (y / 40) % 2 ? p.wall[1] : p.wall[0]; ctx.fillRect(VX0, y, VX1 - VX0, 40); } });
    mtHeading('Upgrade ' + SHOP_NAME(id), 500, 50, 440); coinPill(Math.max(760, Math.min(mtR() - 176, 816)), 23, 156);
    const rows = [...new Set(T0.filter(t => t.e).map(t => t.y - t.h / 2))];
    rows.forEach(y0 => { const y = y0 + 112; rr(120, y - 10, 760, 20, 8); fs(vgrad(y - 10, y + 10, '#e0a070', '#b06a40'), 3, '#7a4a2a'); [170, 830].forEach(x => { rr(x - 8, y + 8, 16, 20, 4); fs('#9a5a34', 3, '#7a4a2a'); }); });
    T0.filter(t => t.e).forEach(t => {
      const { u, g, c } = t.e, lv = upNow(u), maxed = lv >= u.max, cost = maxed ? 0 : u.cost[lv], can = !maxed && save.coins >= cost, k = bS(t.id).v;
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
      ctx.save(); ctx.translate(0, -t.h / 2 + 62); ctx.scale(0.8, 0.8); upIcon(u.id, 0, 0); ctx.restore();
      rr(-52, -t.h / 2 + 2, 104, 24, 12); fs(c, 2, shade(c, -0.45)); fittedLabel(g, 0, -t.h / 2 + 14, 92, 16, '#ffffff', 700, shade(c, -0.55));
      fittedLabel(u.name, 0, -t.h / 2 + 142, t.w - 6, 21, INK, 700);
      if (u.max > 1) for (let d = 0; d < u.max; d++) { rr(-u.max * 12 + d * 24, -t.h / 2 + 160, 20, 8, 4); fs(d < lv ? '#52c581' : '#f3e4d8', 1.8, d < lv ? '#257449' : '#c6a28c'); }
      rr(-62, t.h / 2 - 28, 124, 28, 14); fs(maxed ? '#97dec0' : can ? '#ffd23d' : '#efe4dc', 2.5, maxed ? '#257449' : '#a8740a');
      if (maxed) fittedLabel('Equipped', 0, t.h / 2 - 14, 104, 17, '#20513d'); else { coinIcon(-36, t.h / 2 - 14, 10); fittedLabel(String(cost), 12, t.h / 2 - 14, 70, 18, '#653603'); }
      ctx.restore();
    });
    const pg = T0.filter(t => t.id === 'mtPgL' || t.id === 'mtPgR'); if (pg.length) { mtArrow(pg[0], -1); mtArrow(pg[1], 1); }
  },
  park() {
    const xs = [200, 500, 800];
    return [['cFree', 'Free Kitchen', 'No timer', '#ff8fb3', 'cup', () => { townFree = true; go('town'); }], ['cDuo', '2 Players', 'This device', '#4fcf7a', 'duo', () => { duoPick = null; go('duo'); }], ['cOnline', 'Online', onlineOK() ? 'Far away' : 'Ask a grown-up', '#8fc3ff', 'wifi', () => mtOnline(0, 0, 0, 0).fn()]]
      .map(([id, label, sub, col, icon, fn], i) => ({ id, x: xs[i], y: 476, w: 284, h: 104, label, sub, col, icon, fn }));
  },
  drawPark(T0) {
    this.drawStreetBg(); mtHeading('Play Park', 500, 52, 300);
    [[-1, 'bunny', '#fff3f6'], [1, 'bear', '#c8935f']].forEach(([s, kind, col]) => drawCritter({ kind, col, acc: 'chefhat', mood: 'giggle', blink: 0, arr: s + 2 }, 500 + s * 90, 290 + (S().reduceMotion ? 0 : Math.sin(T * 3 + s) * 5), 60));
    heartIcon(500, 220, 26, true);
    T0.forEach(mtBtn);
  },
  // Settings is a card over the street, so home stays right there.
  cardTargets() {
    const close = () => { MT.card = false; sfx.pop(0.9); };
    return [...mtToggleTargets(290, 206, 196, 96, 14), mtSync(355, 320, 270, 96), mtBoard(645, 320, 270, 96), mtGrown(405, 438, 300, 96),
      { id: 'cDone', x: 690, y: 438, w: 200, h: 96, label: 'Done', col: '#4fcf7a', fn: close }];
  },
  drawSettings() { dim(); drawCard(680, 470); txt('Settings', 500, 132, 40, '#ff5a7a', 'center', 700, true, '#8a3a2e'); this.cardTargets().forEach(mtBtn); }
};

/* ---------- which view draws what ---------- */
const MT_VIEWS = {
  A: { home: ['home', 'drawHome'], cafe: ['cafe', 'drawCafe'], more: ['more', 'drawMore'], settings: ['settings', 'drawSettings'] },
  B: { home: ['home', 'drawHome'], cafe: ['cafe', 'drawCafe'], shop: ['shop', 'drawShop'], me: ['me', 'drawMe'] },
  C: { home: ['home', 'drawHome'], look: ['look', 'drawLook'], ups: ['ups', 'drawUps'], park: ['park', 'drawPark'] } };
const mtDir = () => ({ A: MTA, B: MTB, C: MTC })[MT.on];
const mtView = () => screenName === 'title' ? 'home' : MT.view;
function mtTargets() {
  const d = mtDir(), v = MT_VIEWS[MT.on][mtView()]; if (!v) return [];
  if (MT.on === 'C' && mtView() === 'home' && MT.card) return MTC.cardTargets();
  return d[v[0]].call(d);
}
function mtDraw() { const d = mtDir(), v = MT_VIEWS[MT.on][mtView()]; if (v) d[v[1]].call(d, mtTargets()); drawParts(); }
function mtDown(p) {
  if (MT.on === 'C' && mtView() === 'home' && MT.card) { if (!navTap(MTC.cardTargets(), p.s) && !inBox(p.s, 500, 320, 680, 470)) { MT.card = false; sfx.pop(0.9); } return true; }
  return navTap(mtTargets().map(t => ({ ...t, press: t.press || t.id })), p.s);
}
const mtAllIds = () => mtTargets().map(t => t.id);
// The corner buttons each direction keeps (screen pixels, like every HUD button).
function mtHud(list) {
  const B = hudB(), m = 14, Lx = safe.l + m, Ty = safe.t + 10, g = Math.max(44, B * 0.82), gear = tap => ({ id: 'gear', x: W - safe.r - g - m, y: Ty + (B - g) / 2, w: g, h: g, tap });
  const back = tap => ({ id: 'back', x: Lx, y: Ty, w: B, h: B, tap }), chefs = list.find(b => b.id === 'chefs');
  if (MT.on === 'B') return [];
  if (screenName === 'title') {
    if (MT.on === 'C' && MT.card) return [];
    return [chefs, gear(() => { if (MT.on === 'A') mtGo('settings'); else { MT.card = true; sfx.pop(1.1); } })].filter(Boolean);
  }
  return [back(() => mtGo('home'))];
}

/* ---------- hooks: only with the test flag on ---------- */
if (MT.on) {
  screens.mt = {
    enter() { Snd.setMood('menu'); if (!mtCafes().includes(MT.shop)) MT.shop = 'bakery'; },
    update(dt) { mtAllIds().forEach(id => bS(id).update(dt)); },
    targets: mtTargets, draw: mtDraw, down: mtDown,
    hint() { const t = mtTargets()[0]; if (t) showHint({ type: 'tap', x: t.x, y: t.y }); }
  };
  const tt = screens.title, tUpd = tt.update, tDraw = tt.draw, tDown = tt.down, tTg = tt.targets, tHint = tt.hint, tEnter = tt.enter;
  tt.enter = function () { tEnter.call(this); if (mtOn()) { const L = mtCafes(); if (!L.includes(MT.shop)) MT.shop = L.includes(curShop) ? curShop : 'bakery'; } };
  tt.update = function (dt) { tUpd.call(this, dt); if (mtOn()) mtAllIds().forEach(id => bS(id).update(dt)); };
  tt.draw = function () { if (mtOn() && !wnShow) mtDraw(); else tDraw.call(this); };
  tt.down = function (p) { if (mtOn() && !wnShow) return mtDown(p); return tDown.call(this, p); };
  tt.targets = function () { return mtOn() && !wnShow ? mtTargets() : tTg.call(this); };
  tt.hint = function () { if (mtOn() && !wnShow) { const t = mtTargets().find(q => q.label) || mtTargets()[0]; if (t) showHint({ type: 'tap', x: t.x, y: t.y }); } else tHint.call(this); };
  const hb = hudButtons;
  hudButtons = function () {
    const list = hb();
    if (!mtOn() || wnShow) return list;
    if (screenName === 'title' || screenName === 'mt') return mtHud(list);
    return list;
  };
  // Leaving the leaderboard, sticker book, decor or studio comes back to the mockup.
  const ob = openBoard; openBoard = function (from) { ob(from); if (from === 'mt') ranks.from = 'mt'; };
}
// Review pictures (tools/test/menu-shots.mjs): [file name, code that shows the screen].
MT.show = (view, o = {}) => {
  Object.assign(MT, { page: 0, pick: null, card: false }, o); trans = null; navCard = null; navBought = null;
  if (view === 'home') { screenName = 'title'; screens.title.enter(); } else { MT.view = view; screenName = 'mt'; screens.mt.enter(); }
};
MT.shots = () => ({
  A: [['home', `MT.show('home', { shop: 'pizza' })`], ['look', `MT.show('cafe', { shop: 'pizza', tab: 'look' })`], ['upgrades', `MT.show('cafe', { shop: 'bakery', tab: 'ups' })`],
    ['rewards', `MT.show('cafe', { shop: 'pizza', tab: 'rewards' })`], ['more', `MT.show('more')`], ['settings', `MT.show('settings')`]],
  B: [['home', `MT.show('home', { shop: 'pizza' })`], ['mycafe', `MT.show('cafe', { shop: 'pizza' })`], ['shop-upgrades', `MT.show('shop', { shop: 'bakery', sub: 'ups' })`],
    ['shop-decor', `MT.show('shop', { shop: 'bakery', sub: 'decor' })`], ['shop-makeovers', `MT.show('shop', { shop: 'pizza', sub: 'mk' })`], ['me', `MT.show('me')`]],
  C: [['home', `MT.show('home', { street: 0 })`], ['home-2', `MT.show('home', { street: 1 })`], ['decorate', `MT.show('look', { shop: 'bakery', spot: 3 })`], ['decorate-preview', `MT.show('look', { shop: 'bakery', spot: 3, pick: collections.find(c => hasPiece(c, 3))?.id ?? 0 })`],
    ['upgrades', `MT.show('ups', { shop: 'bakery' })`], ['settings', `MT.show('home', { street: 0, card: true })`], ['park', `MT.show('park')`]]
})[MT.on] || [];
// Tap areas on this screen: 44 CSS px or more, inside the safe area, no overlaps, clear of the corner buttons.
MT.audit = () => {
  const bad = [], T0 = screen().targets ? screen().targets() : [], hud = hudButtons();
  const px = t => ({ id: t.id, x0: OX + (t.x - t.w / 2) * SC, x1: OX + (t.x + t.w / 2) * SC, y0: OY + (t.y - t.h / 2) * SC, y1: OY + (t.y + t.h / 2) * SC });
  const R = T0.map(px);
  R.forEach((r, i) => {
    if (r.x1 - r.x0 < 44 - 0.01 || r.y1 - r.y0 < 44 - 0.01) bad.push(`${r.id} small ${Math.round(r.x1 - r.x0)}x${Math.round(r.y1 - r.y0)}`);
    if (r.x0 < safe.l - 0.5 || r.x1 > W - safe.r + 0.5 || r.y0 < safe.t - 0.5 || r.y1 > H - safe.b + 0.5) bad.push(`${r.id} off-screen`);
    R.forEach((q, j) => { if (j > i && r.x0 < q.x1 - 0.5 && q.x0 < r.x1 - 0.5 && r.y0 < q.y1 - 0.5 && q.y0 < r.y1 - 0.5) bad.push(`${r.id} overlaps ${q.id}`); });
    hud.forEach(b => { if (r.x0 < b.x + b.w && b.x < r.x1 && r.y0 < b.y + b.h && b.y < r.y1) bad.push(`${r.id} under ${b.id}`); });
  });
  return bad;
};
