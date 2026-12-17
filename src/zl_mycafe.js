/* =====================================================================
   MY CAFÉ, PHASE 3: each café's own look
   - Live preview: every change in My Café shows in the café picture at once. Nothing is kept until Apply.
   - Themed sets: three per café (Cozy, Party and the café's own), made only from the existing decor
     collections and paint swatches. A set puts up the pieces of it the chef owns, in one tap.
   - Mix, Apply, Reset: tap a spot to swap in any piece you own for it, Apply keeps the look, Reset goes back to
     the café's plain look. Pieces always stay owned (save.stock), so nothing is ever lost.
   - Inventory filters: New, Equipped (on show in this café) and All.
   - Mastery rewards, earned only by playing (save.mycafe[shop]):
       Neon sign: 3 clean rushes in this café (a timed shift, not Relaxed or practice, with no guest walking off).
       Plate set: serve every recipe on this café's menu (main dishes, drink, side and dessert).
     Party garland (zh_newyear.js): won once at New Year for every café (save.party), shown café by café (the on bit).
     They are drawn only in the chef's own kitchen (never in clashes, online games or a friend's room):
     the neon sign stands in the right-hand shelf's picture frame (in the bakery that frame shows the newest album
     photo, which stays in the album while the sign is up), the plate set trims the plates. Both keep
     every station, guest, bubble and tap area exactly where it was (tools/test/my-cafe.mjs checks it).
   Every tab is an entry in MYCAFE_TABS (zk_nav.js).
   ===================================================================== */
const MY_EMPTY = () => ({ paint: [0, 0, 0], fit: pieces.map(() => 0), neon: 0, plates: 0, party: 0 });
const MY_NEON = 1, MY_PLATES = 2, MY_PARTY = 4, MY_CLEAN_NEED = 3;
const extraKey = bit => bit === MY_NEON ? 'neon' : bit === MY_PLATES ? 'plates' : 'party';
const extraName = bit => bit === MY_NEON ? 'Neon sign' : bit === MY_PLATES ? 'Plate set' : 'Party garland';
const myDeco = { drafts: {}, page: 0, inv: 'all', invPage: 0, zoom: false, ask: null, msg: null, msgT: 0 };

/* ---------- mastery data: save.mycafe[shop] = { c: clean rushes, r: { recipe: 1 }, got: earned bits, on: shown bits } ---------- */
function myData(shop) {
  const raw = save.mycafe?.[shop], d = raw && typeof raw === 'object' ? raw : {};
  const r = {}; if (d.r && typeof d.r === 'object') for (const k of Object.keys(d.r)) if (d.r[k] === 1) r[k] = 1;
  return { c: boardNumber(d.c, 1e6) ? d.c : 0, r, got: boardNumber(d.got, 3) ? d.got : 0, on: boardNumber(d.on, 7) ? d.on : 0 };
}
function myDataW(shop) { const d = myData(shop); (save.mycafe ||= {})[shop] = d; return d; }
const myHas = (shop, bit) => bit === MY_PARTY ? partyOwned() : !!(myData(shop).got & bit);
const myShown = (shop, bit) => { const d = myData(shop); return !!(d.on & bit) && (bit === MY_PARTY ? partyOwned() : !!(d.got & bit)); };
// The menu each café's plate set asks for: every main dish, the drink, the side and the dessert.
function cafeRecipes(shop) {
  if (shop === 'bakery') return [['straw', 'Strawberry cupcake'], ['choc', 'Chocolate cupcake'], ['vanilla', 'Vanilla cupcake'], ['cookie', cookieName()], ['juice', 'Orange juice'], ['donut', SIDES.donut.name], ['cocoa', SIDES.cocoa.name]];
  const g = SHOPS[shop]; if (!g) return [];
  return [...g.choices.map(c => [c.id, c.name]), ['juice', g.fruit.name], ...(SIDE_OF[shop] || []).map(id => [id, SIDES[id].name])];
}
const recipeKey = it => !it ? null : it.t === 'main' ? it.choice : it.t === 'cup' ? it.frost : it.t;
const recipesDone = shop => { const d = myData(shop); return cafeRecipes(shop).filter(([k]) => d.r[k]).length; };
// Old saves: count only what the save can prove for one café. The bakery's frosting flavours are kept in
// stats.fl, and a side served in just one café has its own first-serve sticker.
// It runs once for each café a save has no record of yet, and only writes down what it found.
function myBackfill() {
  const fl = save.stats?.fl || {}, st = save.stickers || {};
  for (const shop of streetIds()) {
    if (save.mycafe?.[shop]) continue;
    const r = {};
    if (shop === 'bakery') { for (const f of ['straw', 'choc', 'vanilla']) if (fl[f]) r[f] = 1; if (st.first_cookie) r.cookie = 1; }
    for (const [k] of cafeRecipes(shop)) if (SIDES[k] && st['first_' + k] && streetIds().filter(s => (SIDE_OF[s] || []).includes(k)).length === 1) r[k] = 1;
    if (Object.keys(r).length) (save.mycafe ||= {})[shop] = { ...myData(shop), r };
  }
}
function myEarn(shop, bit) {
  const d = myDataW(shop); if (d.got & bit) return false;
  d.got |= bit; if (!isKids()) d.on |= bit; // put up straight away (Kids mode has no My Café to switch it on, so it waits)
  return true;
}
const myRewardName = (shop, bit) => SHOP_NAME(shop) + (bit === MY_NEON ? ' neon sign' : ' plate set');
// Where it counts: the chef's own kitchen, not a clash, online game, Knockout, Team Cook or a Beat-a-friend code.
const myOwnPlay = () => P && !P.practice && !P.beat && !P.battle && !P.online && !P.team && !(typeof BATTLE !== 'undefined' && BATTLE.on);
{ const pc = payCustomer;
  payCustomer = function (c) {
    let won = null;
    if (myOwnPlay() && c && Array.isArray(c.items)) {
      const shop = P.shop || 'bakery', d = myDataW(shop), menu = cafeRecipes(shop).map(r => r[0]);
      for (const it of c.items) { const k = recipeKey(it); if (menu.includes(k)) d.r[k] = 1; }
      if (menu.length && menu.every(k => d.r[k]) && myEarn(shop, MY_PLATES)) won = shop;
    }
    const out = pc.apply(this, arguments); // saves (stickerCustomer persists), with the recipe already counted
    if (won) { later(1.2, () => { if (screenName !== 'play') return; popup(500, 200, 'Plate set earned!', '#ffd23d', 40); sfx.fanfare(); burst(500, 200, 30, { shape: 'star', colors: CONFETTI, speed: 300, g: 300, size: 11 }); }); }
    return out;
  };
}
{ const fin = finishLevel;
  finishLevel = function (...a) {
    let won = null;
    // A clean rush: a timed shift of the chef's own (not Relaxed, practice, Free Kitchen or a Chef Challenge) where nobody walked off.
    if (myOwnPlay() && !P.chal && !P.free && !P.result && !relaxed() && P.served > 0 && P.lost === 0) {
      const shop = P.shop || 'bakery', d = myDataW(shop); d.c++;
      if (d.c >= MY_CLEAN_NEED && myEarn(shop, MY_NEON)) won = shop;
    }
    const out = fin.apply(this, a), r = P?.result;
    if (won && r) {
      const t = myRewardName(won, MY_NEON) + ' earned!';
      if (!r.unlock && !isKids()) r.unlock = t; else saveNotice(true, t);
    }
    return out;
  };
}

/* ---------- what's on show: the saved look, a draft, and the room the preview draws ---------- */
function savedLook(shop) {
  const d = myData(shop);
  return { paint: cleanRoom(save.rooms?.[shop]).slice(0, 3), fit: fittedPieces(shop), neon: d.got & d.on & MY_NEON ? 1 : 0, plates: d.got & d.on & MY_PLATES ? 1 : 0, party: myShown(shop, MY_PARTY) ? 1 : 0 };
}
const sameLook = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const draftOf = shop => myDeco.drafts[shop] ||= savedLook(shop);
const myDirty = shop => !!myDeco.drafts[shop] && !sameLook(myDeco.drafts[shop], savedLook(shop));
const dirtyShops = () => Object.keys(myDeco.drafts).filter(myDirty);
function lookRoom(shop, L) {
  const v = shopRoom(shop).slice(0, 5); v[0] = L.paint[0]; v[1] = L.paint[1]; v[2] = L.paint[2];
  const st = L.fit.slice(); if (goldShop(shop)) for (const i of [0, 3, 4, 7, 8]) if (!st[i]) st[i] = 2;
  if (st.some(Boolean)) v.push(...st);
  return v;
}
// Which café's neon sign or plate set to draw right now (null: none). Previews say what they show with previewExtras.
let previewExtras = null;
function myExtraShop(bit) {
  if (typeof previewRoom !== 'undefined' && previewRoom) { const e = previewExtras; return e && e[extraKey(bit)] ? e.shop : null; }
  if (screenName !== 'play' || !myOwnPlayView()) return null;
  const shop = P.shop || 'bakery'; return myShown(shop, bit) ? shop : null;
}
const myOwnPlayView = () => P && !P.battle && !P.online && !(typeof BATTLE !== 'undefined' && BATTLE.on);
const myWallKey = () => { const s = myExtraShop(MY_NEON); return (s ? '|neon' + s : '') + (myExtraShop(MY_PARTY) ? '|party' : ''); };
function withExtras(shop, L, fn) { const prev = previewExtras; previewExtras = { shop, neon: L.neon, plates: L.plates, party: L.party }; try { fn(); } finally { previewExtras = prev; } }
// The decor and studio previews show the café as it is now, neon sign and plates included.
for (const [name, idOf] of [['boutique', () => decorStore.id], ['studio', () => studio?.id]]) {
  const sc = screens[name], d0 = sc.draw;
  sc.draw = function () { const id = idOf(); if (!id) return d0.call(this); withExtras(id, savedLook(id), () => d0.call(this)); };
}

/* ---------- the neon sign: it stands in the right-hand shelf's picture frame ---------- */
const myAccent = shop => shop === 'bakery' ? '#ff6f9a' : SHOPS[shop]?.pal?.awn?.[0] || '#e98385';
function neonTube(path, col) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(); ctx.lineWidth = 9; ctx.strokeStyle = col + '40'; ctx.stroke();
  path(); ctx.lineWidth = 4.5; ctx.strokeStyle = col; ctx.stroke();
  path(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#fffbea'; ctx.stroke();
  ctx.restore();
}
// One simple glyph for each café's dish, about 44 x 36 around (0, 0).
function neonGlyph(shop) {
  const P0 = () => ctx.beginPath(), C = (x, y, r, a = 0, b = TAU) => ctx.arc(x, y, r, a, b), M = (x, y) => ctx.moveTo(x, y), L = (x, y) => ctx.lineTo(x, y), Q = (a, b, x, y) => ctx.quadraticCurveTo(a, b, x, y);
  const i = shop === 'bakery' ? 'cup' : SHOPS[shop]?.district ? 'd' + SHOPS[shop].index : shop;
  switch (i) {
    case 'cup': return () => { P0(); M(-11, 3); L(-7, 17); L(7, 17); L(11, 3); M(-14, 3); C(-7, 0, 7, Math.PI, Math.PI * 2); C(6, -1, 8, Math.PI, Math.PI * 2); L(14, 3); ctx.closePath(); M(3, -13); C(0, -13, 3); };
    case 'pizza': return () => { P0(); M(-15, -11); L(15, -11); L(0, 17); ctx.closePath(); M(-16, -15); Q(0, -21, 16, -15); M(-1, -3); C(-4, -3, 3); M(7, -5); C(4, -5, 3); M(2, 6); C(0, 6, 2.5); };
    case 'taco': return () => { P0(); M(-17, 10); C(0, 10, 17, Math.PI, 0); ctx.closePath(); M(-12, -2); Q(-7, -10, -2, -4); Q(3, -11, 8, -4); Q(11, -8, 13, -2); };
    case 'pasta': return () => { P0(); M(-17, 2); Q(0, 26, 17, 2); ctx.closePath(); M(-8, 1); Q(-12, -10, -3, -10); Q(6, -10, 1, -2); M(6, 1); Q(4, -8, 11, -12); M(14, -16); L(8, -2); };
    case 'burger': return () => { P0(); M(-16, -3); Q(-15, -18, 0, -18); Q(15, -18, 16, -3); ctx.closePath(); M(-17, 4); Q(0, 9, 17, 4); M(-15, 10); L(15, 10); Q(15, 17, 8, 17); L(-8, 17); Q(-15, 17, -15, 10); };
    case 'd0': return () => { P0(); C(0, 0, 15); M(7, 0); C(0, 0, 7); M(2, 0); C(0, 0, 2); };
    case 'd1': return () => { P0(); M(-10, 2); L(0, 19); L(10, 2); M(10, -5); C(0, -5, 10, 0, TAU); M(-4, -12); L(-2, -9); };
    case 'd2': return () => { P0(); for (const y of [-8, 1, 10]) { M(-15, y); Q(-15, y + 6, 0, y + 6); Q(15, y + 6, 15, y); Q(15, y - 5, 0, y - 5); Q(-15, y - 5, -15, y); } M(-4, -14); L(4, -14); };
    case 'd3': return () => { P0(); M(-11, -8); L(-8, 17); L(8, 17); L(11, -8); ctx.closePath(); M(-13, -8); L(13, -8); M(3, -8); L(10, -21); L(16, -21); };
    case 'd4': return () => { P0(); M(-17, 0); Q(0, 25, 17, 0); ctx.closePath(); M(-6, 0); L(12, -20); M(0, 0); L(17, -16); M(-11, -1); Q(-8, -7, -2, -4); };
    case 'd5': return () => { P0(); C(0, 0, 15); M(5, 0); C(0, 0, 5); for (const [a, b, c, e] of [[-10, -6, -7, -9], [6, -11, 9, -8], [-11, 6, -8, 9]]) { M(a, b); L(c, e); } };
    case 'd6': return () => { P0(); M(-17, 9); Q(0, -24, 17, 9); ctx.closePath(); for (const x of [-6, 0, 6]) { M(x, -6); L(x * 0.8, 0); } };
    case 'd7': return () => { P0(); M(-19, 15); L(19, -15); for (const [x, y, r] of [[-8, 6.3, 5], [1, -0.8, 5], [10, -7.9, 4.5]]) { M(x + r, y); C(x, y, r); } };
  }
  return () => { P0(); C(0, 0, 14); };
}
// The board: a dark rounded sign with a gold tube round the edge and the café's dish in its own colour.
function neonBoard(shop, x, y, w = 74, h = 62) {
  ctx.save(); ctx.translate(x, y);
  shadowOn(6, 4, 0.22); rr(-w / 2, -h / 2, w, h, 10); fs(vgrad(-h / 2, h / 2, '#4a3858', '#2f2340'), 3, '#87553d'); shadowOff();
  rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 7); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.stroke();
  neonTube(() => { ctx.beginPath(); rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 6); }, '#ffd56b');
  const k = Math.min((w - 24) / 46, (h - 22) / 44); ctx.scale(k, k);
  neonTube(neonGlyph(shop), shade(myAccent(shop), 0.25));
  ctx.restore();
}
// It takes the frame's place on the right-hand shelf (that shelf isn't mirrored for the left hand: the frame is always
// at its left end), standing on the shelf, as big as the clear wall allows: clear of the nearest guest's widest order
// bubble, the Holding shelf's tap area and the corner button (which only limits its height when it hangs above it).
function myNeonBox() {
  const K = previewRoom ? 1 : KXf(), S0 = 500 + (lx(880) - 500) * K, fc = S0 - 30;
  let lo = S0 - 75, hi = S0 + 75, top = 121;
  const block = (a, b) => { if ((a + b) / 2 < fc) lo = Math.max(lo, b + 8); else hi = Math.min(hi, a - 8); };
  const gx = lx(700), bw = 200 * K - 14; block(gx - bw / 2, gx + bw / 2);
  if (!previewRoom && screenName === 'play') {
    for (const h of hudButtons()) {
      const a = (h.x - OX) / SC, b = (h.x + h.w - OX) / SC, bot = (h.y + h.h - OY) / SC;
      if (b > lo && a < hi && bot + 10 > top) { if (183 - (bot + 10) >= 36) top = bot + 10; else block(a, b); }
    }
    const t = holdOn() && screens.play.targets().find(q => q.id === 'hold'); if (t) block(t.x - t.w / 2, t.x + t.w / 2);
  }
  const w = clamp(hi - lo, 40, 74), h = Math.min(Math.round(w * 0.84), 183 - top), cx = clamp(fc, lo + w / 2, hi - w / 2);
  return { x: cx, y: 183 - h / 2, w, h };
}
{ const dp = drawPantryShelf;
  drawPantryShelf = function (x, shop, left, stall, hold = false) {
    dp(x, shop, left, stall, hold);
    if (stall != null || left) return;
    const id = myExtraShop(MY_NEON); if (!id) return;
    const b = myNeonBox(); ctx.save(); ctx.globalAlpha = 0.94; neonBoard(id, b.x, b.y, b.w, b.h); ctx.restore();
  };
}

/* ---------- the plate set: the café's colour round every plate rim ---------- */
function plateTrim(cx, cy, shop, sel) {
  const col = myAccent(shop);
  ctx.save();
  ell(cx, cy - 1, 41, 16.5, null, 3.2, shade(col, 0.05));
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.31; circ(cx + Math.cos(a) * 41, cy - 1 + Math.sin(a) * 16.5, i % 2 ? 2.4 : 3.4, i % 2 ? '#ffffff' : shade(col, 0.35), 1.3, shade(col, -0.35)); }
  if (sel) ell(cx, cy, 46, 20, null, 4, '#ff9a1a'); // the working plate keeps its orange ring on top
  ctx.restore();
}
{ const tg = trayGlowSprite;
  trayGlowSprite = function (sel) {
    const shop = myExtraShop(MY_PLATES); if (!shop) return tg(sel);
    return sprite('tray|' + (sel ? 1 : 0) + '|set|' + shop, 140, 70, (cx, cy) => { blit(tg(sel), cx, cy, 140, 70); plateTrim(cx, cy, shop, sel); });
  };
}
// The previews show three plates on the worktop, so the plate set can be seen before it's applied.
{ const fu = furnishings;
  furnishings = function (front) {
    fu(front);
    if (front && previewRoom && previewExtras) for (const x of [380, 500, 620]) blit(trayGlowSprite(false), x, 392, 140, 70, 0.95);
  };
}
// The wall background is kept in a cache: drawWallBg adds myWallKey() to its name, so it redraws when the sign goes up.

/* ---------- themed sets: three for each café, from the collections that already exist ----------
   [name, slot pattern, paint (walls, curtains & lamps, counter), main collection, accent collection] */
const THEME_SLOTS = { cozy: [[1, 3, 4, 6], [5, 7, 8]], party: [[0, 2, 5], [3, 6, 9]], own: [[3, 5, 8, 9], [0, 1, 4]] };
const MY_THEMES = {
  bakery: [['Cozy', 'cozy', [5, 5, 5], 'Cocoa Club', 'Maple Lodge'], ['Party', 'party', [1, 3, 3], 'Cotton Candy', 'Rainbow Bakery'], ['Sweet shop', 'own', [1, 1, 1], 'Strawberry Fields', 'Rose Tea']],
  pizza: [['Cozy', 'cozy', [5, 5, 1], 'Maple Lodge', 'Forest Walk'], ['Party', 'party', [5, 1, 5], 'Cherry Picnic', 'Rainbow Bakery'], ['Trattoria', 'own', [2, 2, 5], 'Lemon Grove', 'Daisy Meadow']],
  taco: [['Cozy', 'cozy', [5, 5, 5], 'Campfire', 'Maple Lodge'], ['Party', 'party', [5, 1, 2], 'Rainbow Bakery', 'Shooting Stars'], ['Fiesta', 'own', [5, 5, 2], 'Sunflower Farm', 'Peach Orchard']],
  pasta: [['Cozy', 'cozy', [5, 5, 1], 'Forest Walk', 'Cocoa Club'], ['Party', 'party', [3, 3, 3], 'Berry Basket', 'Shooting Stars'], ['Garden', 'own', [2, 2, 2], 'Royal Garden', 'Lavender Lane']],
  burger: [['Cozy', 'cozy', [5, 4, 4], 'Maple Lodge', 'Campfire'], ['Party', 'party', [4, 1, 4], 'Cotton Candy', 'Shooting Stars'], ['Diner', 'own', [4, 4, 4], 'Ocean Breeze', 'Ruby Palace']],
  district0: [['Cozy', 'cozy', [2, 2, 2], 'Forest Walk', 'Panda Pantry'], ['Party', 'party', [4, 1, 4], 'Coral Reef', 'Rainbow Bakery'], ['Seaside', 'own', [4, 4, 4], 'Blue Lagoon', 'Ocean Breeze']],
  district1: [['Cozy', 'cozy', [1, 1, 1], 'Cocoa Club', 'Snow Day'], ['Party', 'party', [1, 3, 3], 'Cotton Candy', 'Candy Castle'], ['Sweet treats', 'own', [1, 1, 4], 'Strawberry Fields', 'Berry Basket']],
  district2: [['Cozy', 'cozy', [5, 5, 5], 'Honeycomb', 'Maple Lodge'], ['Party', 'party', [5, 1, 5], 'Rainbow Bakery', 'Cherry Picnic'], ['Sunny', 'own', [5, 5, 2], 'Sunflower Farm', 'Lemon Grove']],
  district3: [['Cozy', 'cozy', [2, 2, 2], 'Forest Walk', 'Daisy Meadow'], ['Party', 'party', [3, 1, 3], 'Berry Basket', 'Cotton Candy'], ['Tropical', 'own', [2, 5, 2], 'Peach Orchard', 'Lucky Clover']],
  district4: [['Cozy', 'cozy', [5, 5, 5], 'Panda Pantry', 'Campfire'], ['Party', 'party', [1, 1, 1], 'Cotton Candy', 'Shooting Stars'], ['Lantern', 'own', [3, 3, 3], 'Ruby Palace', 'Midnight Sky']],
  district5: [['Cozy', 'cozy', [5, 5, 5], 'Cocoa Club', 'Honeycomb'], ['Party', 'party', [1, 3, 4], 'Rainbow Bakery', 'Cotton Candy'], ['Sprinkles', 'own', [1, 1, 1], 'Strawberry Fields', 'Shooting Stars']],
  district6: [['Cozy', 'cozy', [2, 2, 2], 'Panda Pantry', 'Forest Walk'], ['Party', 'party', [1, 1, 1], 'Cherry Picnic', 'Rainbow Bakery'], ['Bamboo', 'own', [2, 2, 5], 'Lucky Clover', 'Daisy Meadow']],
  district7: [['Cozy', 'cozy', [5, 5, 5], 'Campfire', 'Maple Lodge'], ['Party', 'party', [5, 1, 5], 'Sunflower Farm', 'Rainbow Bakery'], ['Harvest', 'own', [5, 5, 1], 'Pumpkin Patch', 'Forest Walk']]
};
const colByName = name => collections.find(c => c.name === name);
// A theme as slot -> collection: the main collection's spots, then the accent's.
function themeOf(shop, i) {
  const [name, kind, paint, main, accent] = (MY_THEMES[shop] || MY_THEMES.bakery)[i], fit = {};
  THEME_SLOTS[kind][0].forEach(s => fit[s] = colByName(main)); THEME_SLOTS[kind][1].forEach(s => fit[s] = colByName(accent));
  return { name, paint, fit, main: colByName(main) };
}
const themeOwned = t => Object.entries(t.fit).filter(([s, c]) => hasPiece(c, +s)).length;
const themeOn = (t, L) => L.paint.every((v, i) => v === t.paint[i]) && Object.entries(t.fit).every(([s, c]) => !hasPiece(c, +s) || L.fit[s] === c.id);
function myMsg(text) { myDeco.msg = text; myDeco.msgT = T; }
function useTheme(shop, i) {
  const L = draftOf(shop), t = themeOf(shop, i), n = themeOwned(t);
  L.paint = t.paint.slice();
  for (const [s, c] of Object.entries(t.fit)) if (hasPiece(c, +s)) L.fit[s] = c.id;
  sfx.pop(1.15); buzz(6);
  myMsg(n ? `${t.name}: ${n} of ${Object.keys(t.fit).length} pieces are yours` : `${t.name} colours. Its pieces are in Get decor`);
}
// Tap a spot: the next piece you own for it, then empty again.
function cycleSlot(shop, s) {
  const L = draftOf(shop), opts = [0, ...collections.filter(c => hasPiece(c, s)).map(c => c.id)];
  if (opts.length < 2) { sfx.no(); buzz(8); bS('dSlot' + s).kick(3); return myMsg(`No ${pieces[s].toLowerCase()} yet. Get decor has them`); }
  L.fit[s] = opts[(opts.indexOf(L.fit[s]) + 1) % opts.length];
  sfx.pop(1.2); myMsg(L.fit[s] ? collections[L.fit[s] - 1].name + ' ' + pieces[s].toLowerCase() : pieces[s] + ' off');
}
function toggleExtra(shop, bit) {
  const L = draftOf(shop), k = extraKey(bit);
  if (!myHas(shop, bit)) { sfx.no(); buzz(8); bS(bit === MY_NEON ? 'dNeon' : bit === MY_PLATES ? 'dPlates' : 'dParty').kick(3); return myMsg(bit === MY_NEON ? `Neon sign: ${Math.min(MY_CLEAN_NEED, myData(shop).c)} of ${MY_CLEAN_NEED} clean rushes` : bit === MY_PLATES ? `Plate set: ${recipesDone(shop)} of ${cafeRecipes(shop).length} recipes served` : `Party garland: ${nyState().n} of ${NY_NEED} New Year shifts`); }
  L[k] = L[k] ? 0 : 1; sfx.pop(1.2); myMsg(extraName(bit) + ' ' + (L[k] ? 'on' : 'off'));
}

/* ---------- New: pieces and rewards the chef hasn't looked at yet (save.seen) ---------- */
function mySeen() {
  if (!save.seen || typeof save.seen !== 'object' || !save.seen.p || !save.seen.m) {
    // The first time: everything owned before this update counts as seen, so only new things say New.
    const p = {}, m = {}; collections.forEach(c => { if (save.stock?.[c.id]) p[c.id] = save.stock[c.id] | 0; });
    streetIds().forEach(s => { const g = myData(s).got; if (g) m[s] = g; });
    save.seen = { p, m };
  }
  return save.seen;
}
myBackfill(); mySeen();
{ const lc = typeof switchChef === 'function' ? switchChef : null; if (lc) switchChef = function (...a) { const r = lc.apply(this, a); myBackfill(); mySeen(); return r; }; }
{ const dc = decorCommit; decorCommit = function (...a) { mySeen(); return dc.apply(this, a); }; }
const pieceSeen = (c, s) => !!((mySeen().p[c.id] | 0) & (1 << s));
const extraSeen = (shop, bit) => !!((mySeen().m[shop] | 0) & bit);
function markSeen(items) {
  const sn = mySeen(); let ch = false;
  for (const it of items) {
    if (it.c) { const v = (sn.p[it.c.id] | 0) | (1 << it.slot); if (v !== sn.p[it.c.id]) { sn.p[it.c.id] = v; ch = true; } }
    else { const v = (sn.m[it.shop] | 0) | it.bit; if (v !== sn.m[it.shop]) { sn.m[it.shop] = v; ch = true; } }
  }
  if (ch) writeVerified(SAVE_KEY, save);
}
// Everything this chef owns that can go up in this café: decor pieces (shared by every café) and the café's own rewards.
function myItems(shop) {
  const L = savedLook(shop), out = [];
  for (const bit of [MY_NEON, MY_PLATES, MY_PARTY]) if (myHas(shop, bit)) out.push({ shop, bit, on: !!L[extraKey(bit)], isNew: !extraSeen(shop, bit) });
  collections.forEach(c => pieces.forEach((_, s) => { if (hasPiece(c, s)) out.push({ c, slot: s, on: L.fit[s] === c.id, isNew: !pieceSeen(c, s) }); }));
  return out;
}
const MY_FILTERS = [['new', 'New'], ['on', 'Equipped'], ['all', 'All']];
const myFiltered = shop => { const f = myDeco.inv, all = myItems(shop); return f === 'new' ? all.filter(i => i.isNew) : f === 'on' ? all.filter(i => i.on) : all.sort((a, b) => (b.isNew - a.isNew) || (b.on - a.on)); };

/* ---------- Apply, Reset, and leaving with a look not yet applied ---------- */
function applyLook(shop, quiet) {
  const L = draftOf(shop), d = myData(shop);
  const fit = L.fit.map((id, i) => boardNumber(id, collections.length) && id && hasPiece(collections[id - 1], i) ? id : 0);
  const on = (L.neon && d.got & MY_NEON ? MY_NEON : 0) | (L.plates && d.got & MY_PLATES ? MY_PLATES : 0) | (L.party && partyOwned() ? MY_PARTY : 0);
  const next = { ...save, rooms: { ...save.rooms, [shop]: cleanRoom(L.paint).slice(0, 3) }, fitted: { ...save.fitted, [shop]: fit }, mycafe: { ...save.mycafe, [shop]: { ...d, on } } };
  if (!writeVerified(SAVE_KEY, next)) { saveNotice(false); return false; }
  save = next; bgCache.clear(); delete myDeco.drafts[shop];
  markSeen([...fit.map((id, s) => id && { c: collections[id - 1], slot: s }).filter(Boolean), ...[MY_NEON, MY_PLATES, MY_PARTY].filter(b => on & b).map(bit => ({ shop, bit }))]);
  if (!quiet) { sfx.buy(); buzz(16); burst(270, 430, 26, { shape: 'star', colors: CONFETTI, speed: 260, g: 320, size: 11 }); myMsg('Applied! This is your café now'); }
  return true;
}
function resetLook(shop) { myDeco.drafts[shop] = MY_EMPTY(); sfx.pop(0.9); myMsg('Back to the plain café. Your pieces stay yours'); }
// Leaving My Café (or going to another screen from it) with a look not applied yet asks first.
function leaveMy(then) { if (dirtyShops().length) { myDeco.ask = then; sfx.pop(1.1); } else then(); }
function askTargets() {
  return [{ id: 'aApply', x: 500 - 138 - SP.s, y: cardBtnY(380), w: 276, h: 88, label: 'Apply', col: '#4fcf7a', fn: () => { const go2 = myDeco.ask; myDeco.ask = null; if (dirtyShops().every(s => applyLook(s, true))) { sfx.buy(); myDeco.drafts = {}; go2(); } } },
    { id: 'aLeave', x: 500 + 138 + SP.s, y: cardBtnY(380), w: 276, h: 88, label: 'Leave it', col: '#c3a2f2', fn: () => { const go2 = myDeco.ask; myDeco.ask = null; myDeco.drafts = {}; sfx.pop(0.9); go2(); } }];
}

/* ---------- drawing pieces of the tabs ---------- */
function myPanelCard(x, y, w, h, on) { rr(x - w / 2, y - h / 2, w, h, 18); fs(on ? '#fff4c2' : '#ffffff', on ? 3.5 : 3, on ? '#25855a' : '#e0c0b0'); }
function plateIcon(shop, x, y, k, set) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ell(0, 0, 46, 20, '#ffffff', 3.5, '#9aa8b4'); ell(0, -2, 36, 12, null, 2, 'rgba(154,168,180,.5)');
  if (set) plateTrim(0, 0, shop, false);
  ctx.restore();
}
function slotTile(t, shop, L) {
  const k = bS(t.id).v; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
  if (t.slot != null) {
    const id = L.fit[t.slot], c = id && collections[id - 1];
    myPanelCard(0, 0, t.w - 4, t.h - 4, !!id);
    if (c) { ctx.save(); ctx.translate(0, -10); ctx.scale(0.62, 0.62); decorThumb(c, t.slot, 0, 0); ctx.restore(); }
    else { ctx.save(); ctx.setLineDash([5, 5]); circ(0, -10, 19, null, 2.5, '#d8b8a8'); ctx.restore(); line(-7, -10, 7, -10, 3, '#d8b8a8'); line(0, -17, 0, -3, 3, '#d8b8a8'); }
    fittedLabel(pieces[t.slot], 0, 26, t.w - 12, TY.min, c ? INK : '#9a7a6a', 700);
  } else if (t.bit) {
    const got = myHas(shop, t.bit), on = L[extraKey(t.bit)];
    myPanelCard(0, 0, t.w - 4, t.h - 4, got && on);
    if (t.bit === MY_NEON) neonBoard(shop, 0, -10, 46, 38); else if (t.bit === MY_PLATES) plateIcon(shop, 0, -10, 0.62, true); else partyIcon(0, -6, 0.95);
    if (!got) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-t.w / 2 + 4, -t.h / 2 + 4, t.w - 8, t.h - 26); lockIcon(0, -10, 0.55); }
    fittedLabel(!got ? (t.bit === MY_NEON ? `${Math.min(myData(shop).c, MY_CLEAN_NEED)}/${MY_CLEAN_NEED} rushes` : t.bit === MY_PLATES ? `${recipesDone(shop)}/${cafeRecipes(shop).length} served` : `${nyState().n}/${NY_NEED} shifts`) : t.bit === MY_PARTY ? 'Garland' : extraName(t.bit), 0, 26, t.w - 12, TY.min, got ? INK : '#9a7a6a', 700);
  } else if (t.id === 'dSets') { myPanelCard(0, 0, t.w - 4, t.h - 4, false); shopIcon(0, -10, '#9855ad', 0.55); fittedLabel('Get decor', 0, 26, t.w - 12, TY.min); }
  else { button(0, 0, t.w - 6, t.h - 6, '#9760ad'); const last = myDeco.page >= MY_PAGES - 1, d = last ? -1 : 1; ctx.beginPath(); ctx.moveTo(-8 * d, -20); ctx.lineTo(8 * d, -8); ctx.lineTo(-8 * d, 4); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.stroke(); fittedLabel(last ? 'Back' : 'More', 0, 22, t.w - 16, TY.min, '#fff', 700, '#4a2a6a'); }
  ctx.restore();
}
function lookPreview(shop, L, x, y, w) { withExtras(shop, L, () => roomPreview(shop, lookRoom(shop, L), x, y, w)); }
function drawMyMsg(x, y, w) {
  const m = myDeco.msg, a = m ? clamp(3.2 - (T - myDeco.msgT), 0, 1) : 0; if (!a) return;
  ctx.save(); ctx.globalAlpha = a; const L = wrapLines(m, w - 32, TY.min, 700, 2), h = 16 + L.length * 26; ctx.font = `700 ${TY.min}px ${FONT}`; const tw = Math.min(w, Math.max(...L.map(l => ctx.measureText(l).width)) + 32);
  rr(x - tw / 2, y - h / 2, tw, h, Math.min(19, h / 2)); fs('rgba(74,42,34,.86)', 0); L.forEach((l, i) => fittedLabel(l, x, y + 1 + (i - (L.length - 1) / 2) * 26, tw - 26, TY.min, '#ffffff', 700)); ctx.restore();
}

/* ---------- the Decor tab: live preview, themed sets, colours, spots to mix, Reset and Apply ---------- */
// One place for the café's look (Jared, Dec 17: "the decor selection could be better as it has two options for changing
// the theme"): the Shop studio's three colours (walls, curtains & lamps, counter) are part of the Decor tab now, with the
// same live preview, Apply and Reset as the sets and pieces. Same data as the studio: save.rooms[shop] (cleanRoom), which
// is also what guests see when you host.
// Layout (STYLE-GUIDE 4.1, 8-point grid), inside the panel (MY_PL to MY_PR) with SP.m padding:
//   left: the picture (404 wide), a line under it, then Reset and Apply on the bottom row;
//   right: three rows of 160 x 86 tiles, SP.m apart, 8 from the panel's top and bottom.
//   Option A: the top row picks a section (Sets, Colours, Pieces); the two rows under it show that section.
//   Option B: Colours is its own tab (MY_OPT 'B'); the Decor tab shows the sets on the top row and the pieces under them.
let MY_OPT = 'A';
const MY_CL = MY_PL + SP.m, MY_CR = MY_PR - SP.m, MY_TW = 160, MY_RW = 3 * MY_TW + 2 * SP.m, MY_RL = MY_CR - MY_RW, MY_LW = MY_RL - SP.l - MY_CL;
const MY_COLS = [0, 1, 2].map(i => MY_RL + MY_TW / 2 + i * (MY_TW + SP.m)), MY_ROWS3 = [0, 1, 2].map(i => MY_IN + 43 + i * (86 + SP.m)), MY_ROWS = MY_ROWS3.slice(1);
const MY_PV_H = Math.round(MY_LW * 0.426), MY_PER = 5;
// the paint names, by swatch (u_studio.js: wallPaint, fabrics, tops). 0 is the café's own colour.
// (the curtains share their colour with the lamps)
const PAINT_ROWS = [['Walls', wallPaint], ['Curtains', fabrics], ['Counter', tops]], PAINT_NAMES = ['Original', 'Pink', 'Green', 'Purple', 'Blue', 'Orange'];
// the pieces that cover each colour (wallpaper; curtains and lamps; the counter): choosing a colour takes them down, as in
// the studio. They stay owned.
const PAINT_COVER = [[5], [3, 4], [8]];
const paintCovered = (L, row) => PAINT_COVER[row].some(i => L.fit[i]);
function cyclePaint(shop, row) {
  const L = draftOf(shop), was = paintCovered(L, row);
  L.paint[row] = was ? (L.paint[row] || 1) : (L.paint[row] + 1) % wallPaint.length;
  const off = PAINT_COVER[row].filter(i => L.fit[i]); off.forEach(i => L.fit[i] = 0);
  sfx.pop(1.2); bS('dPaint' + row).kick(4);
  myMsg(PAINT_ROWS[row][0] + ': ' + PAINT_NAMES[L.paint[row]].toLowerCase() + (off.length ? '. ' + off.map(i => pieces[i].toLowerCase()).join(' and ') + ' taken down' : ''));
}
function resetPaint(shop) { const L = draftOf(shop); L.paint = [0, 0, 0]; sfx.pop(0.9); myMsg('Original colours. Apply to keep them'); }
const MY_SECS = [['sets', 'Sets'], ['colours', 'Colours'], ['pieces', 'Pieces']];
const mySection = () => MY_OPT === 'B' ? 'pieces' : (MY_SECS.some(q => q[0] === myDeco.sec) ? myDeco.sec : 'sets');
// The party garland's spot shows once it's won, or while the New Year party is on (zh_newyear.js).
const decorList = () => [...pieces.map((_, s) => ({ slot: s })), { bit: MY_NEON, id: 'dNeon' }, { bit: MY_PLATES, id: 'dPlates' }, ...(partyOwned() || nyOn() ? [{ bit: MY_PARTY, id: 'dParty' }] : []), { id: 'dSets' }];
const MY_PAGES = Math.ceil((pieces.length + 4) / MY_PER);
// the page a spot (slot number) or a reward (MY_NEON / MY_PLATES) is on
const decorPageOf = (slot, bit) => Math.floor(decorList().findIndex(c => bit ? c.bit === bit : c.slot === slot) / MY_PER);
const getDecor = shop => () => leaveMy(() => { mkShop = shop; navReturn = 'mycafe'; go('boutique'); });
function decorCells(shop) {
  myDeco.page = Math.min(myDeco.page, MY_PAGES - 1);
  const cells = decorList().slice(myDeco.page * MY_PER, myDeco.page * MY_PER + MY_PER);
  while (cells.length < MY_PER) cells.push(null);
  cells.push({ id: 'dMore' });
  return cells.map((c, i) => c && ({ ...c, id: c.id || 'dSlot' + c.slot, press: c.id || 'dSlot' + c.slot, x: MY_COLS[i % 3], y: MY_ROWS[(i / 3) | 0], w: MY_TW, h: 86,
    fn: c.slot != null ? () => cycleSlot(shop, c.slot) : c.bit ? () => toggleExtra(shop, c.bit) : c.id === 'dSets' ? getDecor(shop) : () => { myDeco.page = (myDeco.page + 1) % MY_PAGES; sfx.pop(); } })).filter(Boolean);
}
const themeCells = (shop, y) => [0, 1, 2].map(i => ({ id: 'dTheme' + i, press: 'dTheme' + i, x: MY_COLS[i], y, w: MY_TW, h: 86, fn: () => useTheme(shop, i) }));
const paintCells = (shop, y) => [0, 1, 2].map(i => ({ id: 'dPaint' + i, press: 'dPaint' + i, paint: i, x: MY_COLS[i], y, w: MY_TW, h: 86, fn: () => cyclePaint(shop, i) }));
// the left column: the picture, Reset and Apply (the same on the Decor tab and, in option B, the Colours tab)
const lookTargets = shop => [
  { id: 'dPreview', x: MY_CL + MY_LW / 2, y: MY_IN + MY_PV_H / 2, w: MY_LW, h: MY_PV_H, fn: () => { myDeco.zoom = true; sfx.pop(1.1); } },
  { id: 'dReset', press: 'dReset', x: MY_CL + (MY_LW - SP.m) / 4, y: MY_ROWS3[2], w: (MY_LW - SP.m) / 2, h: 86, label: 'Reset', col: '#ac7459', fn: () => resetLook(shop) },
  { id: 'dApply', press: 'dApply', x: MY_CR - MY_RW - SP.l - (MY_LW - SP.m) / 4, y: MY_ROWS3[2], w: (MY_LW - SP.m) / 2, h: 86, label: 'Apply', col: '#4fcf7a', fn: () => { if (myDirty(shop)) applyLook(shop); else { sfx.no(); buzz(8); myMsg('This look is already on'); } } }];
function decorTargets(shop) {
  const out = lookTargets(shop);
  if (MY_OPT === 'B') return [...out, ...themeCells(shop, MY_ROWS3[0]), ...decorCells(shop)];
  out.push(...MY_SECS.map(([id, label], i) => ({ id: 'dSec' + id, press: 'dSec' + id, sec: id, label, x: MY_COLS[i], y: MY_ROWS3[0], w: MY_TW, h: 86, fn: () => { myDeco.sec = id; myDeco.page = 0; sfx.pop(1.1); } })));
  const sec = mySection();
  if (sec === 'sets') out.push(...themeCells(shop, MY_ROWS3[1]), { id: 'dGet', press: 'dGet', x: MY_RL + MY_RW / 2, y: MY_ROWS3[2], w: MY_RW, h: 86, label: 'Get more decor', col: '#9855ad', fn: getDecor(shop) });
  else if (sec === 'colours') out.push(...paintCells(shop, MY_ROWS3[1]));
  else out.push(...decorCells(shop));
  return out;
}
// a tile's two lines: the name on top (the tile's whole inside width), the note under it
function tileLines(t, top, note, noteCol) { fittedLabel(top, 0, -14, t.w - 2 * SP.m, TY.min); fittedLabel(note, 0, 16, t.w - 2 * SP.m, TY.min, noteCol, 700); }
function drawLookColumn(shop, L, T0) {
  const dirty = myDirty(shop), px = MY_CL, py = MY_IN; lookPreview(shop, L, px, py, MY_LW);
  // a tag on the picture: is this the café now, or a preview? and the magnifier: tap for a big view
  { const tag = dirty ? 'Preview' : 'Your café now', tw = dirty ? 124 : 176; rr(px + SP.s + 4, py + SP.s + 2, tw, 34, 17); fs(dirty ? '#ff8fb3' : '#4fcf7a', 2.5, '#ffffff'); fittedLabel(tag, px + SP.s + 4 + tw / 2, py + SP.s + 19, tw - 20, TY.min, '#ffffff', 700, dirty ? '#a03a5a' : '#1f7a3e'); }
  { const gx = px + MY_LW - 24, gy = py + 24; circ(gx, gy, 16, '#fffdf3', 2, '#794830'); circ(gx - 3, gy - 3, 6, null, 2.5, INK); line(gx + 1, gy + 1, gx + 7, gy + 7, 3, INK); }
  const used = L.fit.filter(Boolean).length;
  fittedLabel(`${used} of ${pieces.length} decor spots used`, px + MY_LW / 2, (py + MY_PV_H + MY_ROWS3[2] - 43) / 2, MY_LW, TY.min, '#8a5a4a', 600);
  for (const t of T0) if (t.id === 'dReset' || t.id === 'dApply') { const k = bS(t.id).v, off = t.id === 'dApply' && !dirty; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); button(0, 0, t.w - 6, t.h - 6, off ? '#b9d8c2' : t.col); fittedLabel(t.label, 0, -4, t.w - 40, 26, '#ffffff', 700, shade(off ? '#8aa894' : t.col, -0.5)); ctx.restore(); }
}
function drawDecorTile(t, shop, L) {
  if (t.id === 'dPreview' || t.id === 'dReset' || t.id === 'dApply') return;
  const k = bS(t.press || t.id).v;
  if (t.label && !t.sec) { ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); button(0, 0, t.w - 6, t.h - 6, t.col); fittedLabel(t.label, 0, -4, t.w - 40, 26, '#ffffff', 700, shade(t.col, -0.5)); ctx.restore(); return; }
  if (t.sec) { // the section picker: like the tabs, smaller
    const on = mySection() === t.sec; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
    if (on) button(0, 0, t.w - 6, t.h - 6, '#ff8fb3'); else { rr(-(t.w - 6) / 2, -(t.h - 14) / 2, t.w - 6, t.h - 14, (t.h - 14) / 2); fs('#ffffff', 3, '#e0c0b0'); }
    fittedLabel(t.label, 0, -3, t.w - 2 * SP.m, TY.label, on ? '#ffffff' : '#885344', 700, on ? shade('#ff8fb3', -0.5) : null); ctx.restore(); return;
  }
  if (/^dTheme/.test(t.id)) {
    const th = themeOf(shop, +t.id.slice(6)), on = themeOn(th, L), n = themeOwned(th), all = Object.keys(th.fit).length;
    ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); myPanelCard(0, 0, t.w - 4, t.h - 4, on);
    // the name across the top; the set's emblem sits inside the tile, on the second line, before "3/7 yours"
    fittedLabel(th.name, 0, -14, t.w - 2 * SP.m, TY.min);
    const note = `${n}/${all} yours`; ctx.font = `700 ${TY.min}px ${FONT}`; const nw = Math.min(t.w - 2 * SP.m - 32, ctx.measureText(note).width), x0 = -(24 + SP.s + nw) / 2;
    circ(x0 + 12, 16, 12, th.main.pale, 2, th.main.a); emblem(th.main, x0 + 12, 16, 8.5);
    fittedLabel(note, x0 + 24 + SP.s + nw / 2, 16, nw, TY.min, n ? '#257449' : '#9a7a6a', 700);
    if (on) selectionMark(t.w / 2 - 16, -t.h / 2 + 14);
    ctx.restore(); return;
  }
  if (t.paint != null) {
    const row = t.paint, cov = paintCovered(L, row), v = L.paint[row];
    ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); myPanelCard(0, 0, t.w - 4, t.h - 4, !cov && v > 0);
    // the name on top; under it the six colours as dots (the one on show ringed), or which piece covers this colour
    fittedLabel(PAINT_ROWS[row][0], 0, -14, t.w - 2 * SP.m, TY.min);
    if (cov) fittedLabel(PAINT_COVER[row].filter(i => L.fit[i]).map(i => pieces[i]).join(' & ') + ' up', 0, 16, t.w - 2 * SP.m, TY.min, '#9a7a6a', 700);
    else PAINT_ROWS[row][1].forEach((col, i) => { const x = (i - 2.5) * 22, on = i === v; circ(x, 16, on ? 10 : 8, col || '#ffffff', on ? 3 : 1.5, on ? '#216854' : '#af8066'); if (!i) line(x - 4, 20, x + 4, 12, 1.5, '#d8b8a8'); });
    ctx.restore(); return;
  }
  slotTile(t, shop, L);
}
const decorTab = MYCAFE_TABS.find(t => t.id === 'decor');
Object.assign(decorTab, {
  targets: decorTargets,
  draw(shop, T0) {
    const L = draftOf(shop);
    drawLookColumn(shop, L, T0);
    T0.forEach(t => drawDecorTile(t, shop, L));
    // Colours: a note on the bottom row (no button: "Original" is the first colour in each tile's turn)
    if (MY_OPT !== 'B' && mySection() === 'colours') wrapLabel('Tap a colour to try the next one. The picture shows it, and Apply keeps it.', MY_RL + MY_RW / 2, MY_ROWS3[2], MY_RW - 2 * SP.m, TY.min, '#8a5a4a', 600, 2, 26);
    drawMyMsg(MY_CL + MY_LW / 2, MY_IN + MY_PV_H / 2, MY_LW - SP.m);
  } });
// Option B: Colours as its own tab, after Decor: the same picture, Reset and Apply, and one 512 x 86 row per colour.
MYCAFE_TABS.splice(1, 0, { id: 'colours', label: 'Colours', col: '#7fb8f0', off: () => MY_OPT !== 'B',
  targets: shop => [...lookTargets(shop), ...[0, 1, 2].map(i => ({ id: 'dPaint' + i, press: 'dPaint' + i, paint: i, wide: true, x: MY_RL + MY_RW / 2, y: MY_ROWS3[i], w: MY_RW, h: 86, fn: () => cyclePaint(shop, i) }))],
  draw(shop, T0) {
    const L = draftOf(shop); drawLookColumn(shop, L, T0);
    for (const t of T0) if (t.wide) {
      const row = t.paint, cov = paintCovered(L, row), v = L.paint[row], k = bS(t.press).v;
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); myPanelCard(0, 0, t.w - 4, t.h - 4, false);
      fittedLabel(PAINT_ROWS[row][0], -t.w / 2 + SP.m + 80, -14, 160, TY.min, INK, 700); fittedLabel(cov ? 'Covered' : PAINT_NAMES[v], -t.w / 2 + SP.m + 80, 16, 160, TY.min, cov ? '#9a7a6a' : '#257449', 700);
      PAINT_ROWS[row][1].forEach((col, i) => { const x = -t.w / 2 + SP.m + 160 + SP.m + 24 + i * 52, on = !cov && i === v; circ(x, 0, on ? 22 : 18, col || '#ffffff', on ? 4 : 2, on ? '#216854' : '#af8066'); if (!i) line(x - 10, 10, x + 10, -10, 2, '#d8b8a8'); });
      ctx.restore();
    }
    drawMyMsg(MY_CL + MY_LW / 2, MY_IN + MY_PV_H / 2, MY_LW - SP.m);
  } });

/* ---------- the Inventory tab: New / Equipped / All ---------- */
// The Inventory tab (STYLE-GUIDE 4.1), on the wide panel: on the left the filters, then a 2 x 2 grid of 254 x 86
// tiles (the piece on one line, its set on one line, TY.min). On the right one column, top down: the count, the page
// arrows (when there are pages), the Sticker book and the Photo albums. With all four, the count and the arrows share
// the top row.
const MY_INV_L = 30, MY_INV_TW = 254, MY_INV_COLS = [0, 1].map(i => MY_INV_L + MY_INV_TW / 2 + i * (MY_INV_TW + SP.m)), MY_INV_ROWS = [MY_IN + 86 + SP.m + 43, MY_IN + 2 * (86 + SP.m) + 43], MY_INV_N = 4;
const MY_INV_R = MY_INV_L + 2 * MY_INV_TW + 2 * SP.m, MY_INV_X = (MY_INV_R + 970) / 2; // the right column: 562 to 970
function invColumn(paged, album) {
  const all4 = paged && album, parts = [...(all4 ? [] : ['text']), ...(paged ? ['pager'] : []), 'book', ...(album ? ['album'] : [])], at = {};
  parts.forEach((id, i) => at[id] = [MY_IN + 43, ...MY_INV_ROWS][i]);
  if (all4) { at.text = MY_IN + 43; at.textX = MY_INV_R + 100; at.textW = 196; at.pagerX = 970 - 94; } // count and arrows side by side
  return at;
}
const inventoryTab = MYCAFE_TABS.find(t => t.id === 'inventory');
Object.assign(inventoryTab, {
  targets(shop) {
    const list = myFiltered(shop), pages = Math.max(1, Math.ceil(list.length / MY_INV_N)); myDeco.invPage = Math.min(myDeco.invPage, pages - 1);
    const out = MY_FILTERS.map(([id, label], i) => ({ id: 'iF' + id, press: 'iF' + id, x: MY_INV_L + 68 + i * (136 + SP.m), y: MY_IN + 43, w: 136, h: 86, label, fn: () => { myDeco.inv = id; myDeco.invPage = 0; sfx.pop(1.1); } }));
    const col = invColumn(pages > 1, anyAlbum());
    if (pages > 1) out.push({ id: 'iPrev', press: 'iPrev', x: (col.pagerX || MY_INV_X) - 51, y: col.pager ?? col.text, w: 86, h: 86, label: '<', col: '#9760ad', fn: () => { myDeco.invPage = (myDeco.invPage + pages - 1) % pages; sfx.pop(); } },
      { id: 'iNext', press: 'iNext', x: (col.pagerX || MY_INV_X) + 51, y: col.pager ?? col.text, w: 86, h: 86, label: '>', col: '#9760ad', fn: () => { myDeco.invPage = (myDeco.invPage + 1) % pages; sfx.pop(); } });
    list.slice(myDeco.invPage * MY_INV_N, myDeco.invPage * MY_INV_N + MY_INV_N).forEach((it, i) => out.push({ id: 'iItem' + i, press: 'iItem' + i, it, x: MY_INV_COLS[i % 2], y: MY_INV_ROWS[(i / 2) | 0], w: MY_INV_TW, h: 86, fn: () => useItem(shop, it) }));
    out.push({ id: 'iBook', x: MY_INV_X, y: col.book, w: 250, h: 86, label: 'Sticker book', col: '#9969b9', fn: () => leaveMy(() => { backTo = 'mycafe'; go('book'); }) });
    if (anyAlbum()) out.push({ id: 'iAlbum', x: MY_INV_X, y: col.album, w: 250, h: 86, label: 'Photo albums', col: '#e0794c', fn: () => leaveMy(() => go('albums')) });
    return out;
  },
  draw(shop, T0) {
    const list = myFiltered(shop), pages = Math.max(1, Math.ceil(list.length / MY_INV_N)), all = myItems(shop);
    T0.forEach(t => {
      const k = bS(t.press || t.id).v;
      if (/^iF/.test(t.id)) { const on = myDeco.inv === t.id.slice(2); ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
        if (on) button(0, 0, t.w - 6, t.h - 10, '#7fd6c2'); else pill(-(t.w - 6) / 2, -(t.h - 18) / 2, t.w - 6, t.h - 18, '#ffffff', '#e0c0b0');
        fittedLabel(t.label, 0, -3, t.w - 30, 24, on ? '#ffffff' : '#885344', 700, on ? '#2c6f62' : null);
        const n = t.id === 'iFnew' ? all.filter(i => i.isNew).length : 0; if (n) { circ(t.w / 2 - 14, -t.h / 2 + 14, 15, '#ff5a7a', 2.5, '#ffffff'); fittedLabel(String(n), t.w / 2 - 14, -t.h / 2 + 15, 24, TY.min, '#ffffff'); }
        ctx.restore(); return; }
      if (t.it) {
        const it = t.it; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k); myPanelCard(0, 0, t.w - 6, t.h - 6, it.on);
        ctx.save(); ctx.beginPath(); ctx.rect(-t.w / 2 + 6, -t.h / 2 + 6, 64, t.h - 12); ctx.clip();
        const ix = -t.w / 2 + 38;
        if (it.c) { ctx.translate(ix, 2); ctx.scale(0.58, 0.58); decorThumb(it.c, it.slot, 0, 0); }
        else if (it.bit === MY_NEON) neonBoard(it.shop, ix, 0, 52, 44); else if (it.bit === MY_PLATES) plateIcon(it.shop, ix, 2, 0.62, true); else partyIcon(ix, 4, 0.7);
        ctx.restore();
        // the piece, then its set, one line each ("Strawberry Swirl", the longest set, is 167 wide)
        const tx = -t.w / 2 + 6 + 64 + SP.s, tw = t.w / 2 - SP.s - tx;
        fittedLabel(it.c ? pieces[it.slot] : extraName(it.bit), tx + tw / 2, -12, tw, TY.min);
        fittedLabel(it.c ? it.c.name : it.bit === MY_PARTY ? 'New Year party' : 'Earned here', tx + tw / 2, 14, tw, TY.min, '#8a5a4a', 600);
        if (it.isNew) { rr(t.w / 2 - 60, -t.h / 2 - 4, 56, 28, 14); fs('#ff5a7a', 2, '#ffffff'); fittedLabel('New', t.w / 2 - 32, -t.h / 2 + 10, 44, TY.min, '#ffffff'); }
        if (it.on) selectionMark(t.w / 2 - 14, t.h / 2 - 14);
        ctx.restore(); return;
      }
      navBtn(t);
    });
    const col = invColumn(pages > 1, anyAlbum()), [tx, ty, tw] = col.textX ? [col.textX, col.text, col.textW] : [MY_INV_X, col.text, 380];
    fittedLabel(`${all.length} thing${all.length === 1 ? '' : 's'} to use here`, tx, ty - 13, tw, TY.min);
    fittedLabel(pages > 1 ? `Page ${myDeco.invPage + 1} of ${pages}` : `${totalStars()} stars · ${STICKERS.filter(st => save.stickers[st.id]).length} stickers`, tx, ty + 14, tw, TY.min, '#8a5a4a', 600);
    if (!list.length) { fittedLabel(myDeco.inv === 'new' ? 'Nothing new yet' : myDeco.inv === 'on' ? 'Nothing up in this café yet' : 'No decor yet', (MY_INV_L + MY_INV_R) / 2, MY_INV_ROWS[0], 500, 26);
      wrapLabel(myDeco.inv === 'new' ? 'New pieces and rewards show up here.' : 'Buy pieces in Get decor, or earn the neon sign and plate set.', (MY_INV_L + MY_INV_R) / 2, MY_INV_ROWS[1] - 10, 500, TY.min, '#8a5a4a', 600); }
  } });
// Tapping something you own puts it in (or takes it out of) the café's preview on the Decor tab.
function useItem(shop, it) {
  const L = draftOf(shop);
  markSeen([it]);
  if (it.c) { L.fit[it.slot] = L.fit[it.slot] === it.c.id ? 0 : it.c.id; myMsg((L.fit[it.slot] ? '' : 'Off: ') + it.c.name + ' ' + pieces[it.slot].toLowerCase() + '. Tap Apply to keep'); }
  else { const k = extraKey(it.bit); L[k] = L[k] ? 0 : 1; myMsg(extraName(it.bit) + ' ' + (L[k] ? 'on' : 'off') + '. Tap Apply to keep'); }
  myCafe.tab = 'decor'; myDeco.page = it.c ? decorPageOf(it.slot) : decorPageOf(null, it.bit); sfx.pop(1.2);
}

/* ---------- the Rewards tab: the two mastery rewards and how close they are ---------- */
function rewardRecipeIcons(shop, x0, y, w) {
  const R = cafeRecipes(shop), d = myData(shop), step = Math.min(56, w / R.length), rows = menuItems(shop).flat(), byId = {};
  rows.forEach(r => byId[r.id === 'drink' ? 'juice' : r.id] = r);
  R.forEach(([k], i) => {
    const x = x0 + (i - (R.length - 1) / 2) * step, done = !!d.r[k];
    circ(x, y, step * 0.42, done ? '#eafbe9' : '#f4ece6', 2, done ? '#58b06c' : '#d8c8bc');
    ctx.save(); ctx.globalAlpha = done ? 1 : 0.35; ctx.beginPath(); ctx.arc(x, y, step * 0.42, 0, TAU); ctx.clip(); ctx.translate(x, y); ctx.scale(0.36, 0.36);
    try { byId[k]?.draw(0, 0); } catch (e) {} ctx.restore();
    if (done) { circ(x + step * 0.3, y + step * 0.3, 9, '#25855a', 2, '#fff'); line(x + step * 0.3 - 4, y + step * 0.3, x + step * 0.3 - 1, y + step * 0.3 + 3, 2.5, '#fff'); line(x + step * 0.3 - 1, y + step * 0.3 + 3, x + step * 0.3 + 4, y + step * 0.3 - 3, 2.5, '#fff'); }
  });
}
const MY_RW_BTN = MY_IN + 2 * (86 + SP.m) + 43; // the Rewards buttons sit on the panel's bottom row
MYCAFE_TABS.push({ id: 'rewards', label: 'Rewards', col: '#b48be8',
  targets(shop) {
    return [MY_NEON, MY_PLATES].map((bit, i) => {
      const got = myHas(shop, bit), x = 275 + i * 450;
      return got ? { id: i ? 'rPlates' : 'rNeon', x, y: MY_RW_BTN, w: 380, h: 86, label: 'Show in my café', col: '#ff8fb3', fn: () => { const L = draftOf(shop); L[bit === MY_NEON ? 'neon' : 'plates'] = 1; markSeen([{ shop, bit }]); myCafe.tab = 'decor'; myDeco.page = decorPageOf(null, bit); sfx.pop(1.2); myMsg('Here it is! Tap Apply to keep it up'); } }
        : { id: 'rPlay' + i, x, y: MY_RW_BTN, w: 380, h: 86, label: 'Play ' + SHOP_NAME(shop), col: '#4fcf7a', fn: () => leaveMy(() => { townFree = false; streetShow(shop); go('town'); }) };
    });
  },
  draw(shop, T0) {
    const d = myData(shop), R = cafeRecipes(shop), done = recipesDone(shop);
    [MY_NEON, MY_PLATES].forEach((bit, i) => {
      const x = 275 + i * 450, got = !!(d.got & bit);
      // the card fills the panel above its button (SP.m gap); every line is TY.min or more
      const top = MY_IN, h = MY_RW_BTN - 43 - SP.m - top, cy = top + h / 2;
      rr(x - 210, top, 420, h, 22); fs(got ? '#fff4c2' : '#ffffff', 3, got ? '#c88a10' : '#e0c0b0');
      if (bit === MY_NEON) neonBoard(shop, x - 136, cy, 104, 88); else plateIcon(shop, x - 136, cy + 2, 1.35, true);
      if (!got) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x - 196, cy - 52, 124, 104); lockIcon(x - 136, cy + 2, 0.8); }
      fittedLabel(bit === MY_NEON ? 'Neon sign' : 'Plate set', x + 64, top + 22, 250, 28, got ? '#a06a00' : INK);
      fittedLabel(bit === MY_NEON ? '3 clean rushes here' : 'Serve every recipe here', x + 64, top + 50, 250, TY.min, '#8a5a4a', 600);
      if (bit === MY_NEON) {
        wrapLabel('A timed shift where no guest walks off', x + 64, top + 86, 250, TY.min, '#8a5a4a', 600, 2, 24);
        for (let j = 0; j < MY_CLEAN_NEED; j++) starIcon(x + 14 + j * 52, top + h - 50, 17, j < d.c);
        fittedLabel(got ? 'Earned!' : `${Math.min(d.c, MY_CLEAN_NEED)} of ${MY_CLEAN_NEED}`, x + 64, top + h - 18, 250, TY.min, got ? '#257449' : '#755037');
      } else {
        rewardRecipeIcons(shop, x + 64, top + h - 56, 250);
        fittedLabel(got ? 'Earned!' : `${done} of ${R.length} recipes served`, x + 64, top + h - 18, 250, TY.min, got ? '#257449' : '#755037');
      }
    });
    T0.forEach(navBtn);
  } });

/* ---------- My Café: new drafts every visit, the zoomed picture, the "keep your new look?" card ---------- */
{ const sc = screens.mycafe, en = sc.enter, up = sc.update, tg = sc.targets, dr = sc.draw;
  sc.enter = function () { en.call(this); myDeco.drafts = {}; myDeco.zoom = false; myDeco.ask = null; myDeco.msg = null; myBackfill(); mySeen(); };
  sc.update = function (dt) { up.call(this, dt); for (const id of ['dReset', 'dApply', 'dTheme0', 'dTheme1', 'dTheme2', 'dPaint0', 'dPaint1', 'dPaint2', 'dPaintReset', 'dGet', ...MY_SECS.map(q => 'dSec' + q[0]), 'dNeon', 'dPlates', 'dParty', 'dSets', 'dMore', 'iPrev', 'iNext', ...pieces.map((_, s) => 'dSlot' + s), ...MY_FILTERS.map(f => 'iF' + f[0]), ...Array.from({ length: MY_INV_N }, (_, i) => 'iItem' + i)]) bS(id).update(dt); };
  sc.targets = function () {
    if (myDeco.ask && !myDeco.under) return askTargets();
    if (myDeco.zoom && !myDeco.under) return [{ id: 'zoomClose', x: 500, y: (VY0 + VY1) / 2, w: VX1 - VX0 - 4, h: VY1 - VY0 - 4, fn: () => { myDeco.zoom = false; sfx.pop(0.9); } }];
    const L = tg.call(this);
    // Going somewhere else from My Café asks first when a look isn't applied yet.
    for (const t of L) if (t.id === 'myCustom' || t.id === 'eShop') { const f = t.fn; t.fn = () => leaveMy(f); }
    for (const t of L) if (t.id === 'myPrev' || t.id === 'myNext' || t.id === 'myShop') { const f = t.fn; t.fn = () => { f(); myDeco.page = 0; myDeco.invPage = 0; }; }
    return L;
  };
  sc.draw = function () {
    if (myDeco.zoom) {
      drawMapBg(false); const shop = myCafe.shop, L = draftOf(shop);
      boardPanel(40, 63, 920, 500); fittedLabel(SHOP_NAME(shop) + (myDirty(shop) ? '   /   Preview' : ''), 500, 107, 840, 30);
      lookPreview(shop, L, 67, 142, 866); fittedLabel('Tap to go back', 500, 536, 560, TY.body);
      return;
    }
    myDeco.under = true; try { dr.call(this); } finally { myDeco.under = false; } // the screen under the card
    if (myDeco.ask) {
      dim(); drawCard(620, 380);
      ctx.save(); ctx.translate(500, 196); homeIcon(0, 0, '#ff8fb3', 1); ctx.restore();
      fittedLabel('Keep your new look?', 500, 282, 540, 34, '#ff5a7a', 700, '#ffffff');
      wrapLabel(dirtyShops().map(SHOP_NAME).join(', ') + ' changed, but Apply wasn\'t tapped.', 500, 326, 540, TY.body, '#8a5a4a', 600, 2, 26);
      fittedLabel('Your pieces stay yours either way.', 500, 366, 540, TY.min, '#8a5a4a', 600);
      askTargets().forEach(navBtn);
    }
  };
  sc.down = function (p) {
    if (myDeco.ask && !askTargets().some(t => inBox(p.s, t.x, t.y, t.w, t.h))) { if (!inBox(p.s, 500, 320, 620, 380)) { myDeco.ask = null; sfx.pop(0.9); } return true; }
    return navTap(this.targets(), p.s);
  };
}
{ const hud = hudButtons;
  hudButtons = function () {
    if (screenName === 'mycafe' && (myDeco.ask || myDeco.zoom)) return [];
    const list = hud();
    if (screenName === 'mycafe') { const b = list.find(q => q.id === 'back'); if (b) { const f = b.tap; b.tap = () => leaveMy(f); } }
    return list;
  };
}
