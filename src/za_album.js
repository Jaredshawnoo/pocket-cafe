/* ---------- Dish album ----------
   Every new dish a chef makes and serves is kept as a photo, one album per
   shop. Each different set of filling and toppings counts once. Photos come
   from real serves in levels, Chef Challenge, Free Kitchen and the town
   kitchens. Nothing leaves the device; it is part of the chef's own save. */
const ALBUM_MAX = 400, ALBUM_PAGE = 8;
function albumOf(shop) {
  if (!save.album || typeof save.album !== 'object') save.album = {};
  if (!Array.isArray(save.album[shop])) save.album[shop] = [];
  return save.album[shop];
}
const albumCount = shop => (save.album && Array.isArray(save.album[shop]) ? save.album[shop].length : 0);
// A photo is the smallest thing that draws the dish again.
function albumPhoto(shop, it) {
  if (!it) return null;
  if (shop === 'bakery') return it.t === 'cup' ? albumNorm({ t: 'cup', frost: it.frost, tf: it.tf, tiers: it.tiers, spr: !!it.spr, cherry: !!it.cherry }) : null;
  if (it.t !== 'main' || !SHOPS[shop] || !SHOPS[shop].draw) return null;
  return { t: 'main', choice: it.choice || null, tops: [...(it.tops || [])].sort() };
}
const albumSig = p => JSON.stringify(albumNorm(p));
// The Free Kitchen notes each swirl's flavour. One flavour all the way up is the same cupcake as a plain one.
// Each flavour on a cupcake, in the order it was swirled on.
const cupFlavours = p => [...new Set(Array.isArray(p.tf) && p.tf.length ? p.tf.filter(Boolean) : [p.frost])].filter(Boolean);
function albumNorm(p) {
  if (!p || p.t !== 'cup' || !Array.isArray(p.tf) || !p.tf.every(f => f === p.frost)) return p;
  const { tf, ...q } = p; return q;
}
function albumSnap(shop, it) {
  const photo = albumPhoto(shop, it);
  if (!photo) return false;
  const list = albumOf(shop), sig = albumSig(photo);
  if (list.some(p => albumSig(p) === sig)) return false;
  list.push(photo);
  if (list.length > ALBUM_MAX) list.shift();
  // Photos the chef hasn't looked at yet wear a New! ribbon.
  save.albumNew = save.albumNew || {}; (save.albumNew[shop] = save.albumNew[shop] || []).push(sig);
  albumStickers(shop);
  persist();
  return true;
}
// The critter who first ate each dish peeks into its photo.
// Kept small for the save code: a short hash of the photo and [kind, colour, hat].
function albumKey(photo) {
  const s = albumSig(photo); let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
function setAlbumWho(shop, photo, c) {
  save.albumWho = save.albumWho || {}; const m = save.albumWho[shop] = save.albumWho[shop] || {};
  const acc = c.acc0 !== undefined ? c.acc0 : c.acc; // a nightcap, party hat or try-on outfit is only for that visit
  m[albumKey(photo)] = acc ? [c.kind, c.col, acc] : [c.kind, c.col]; persist();
}
// Sundae Bay, the Smoothie Bar and Donut Dock lost their fruit (Dec 16 2026). Old photos move to the
// nearest dish on the new menus: kept flavours and toppings stay, fruit and cherries go, a smoothie's
// fruit is blended into milk, and an iced donut keeps its icing as a glaze on a classic ring.
const MENU_MOVE = {
  district1: { choice: n => [7, 8, 9].includes(n) ? n : 7, top: { 10: 10, 34: 34, 35: 102 } },
  district3: { choice: () => 18, top: { 19: 19, 20: 20, 21: 21, 22: 22, 23: 23 }, fruitChoice: true },
  district5: { choice: () => 103, top: { 34: null }, glaze: { 31: 31, 32: 32, 33: 108 } }
};
function movePhoto(p) {
  if (!p || p.t !== 'main') return p;
  const shop = [p.choice, ...(p.tops || [])].map(id => String(id || '').split('_')[0]).find(id => MENU_MOVE[id]);
  if (!shop) return p;
  // already a dish from the new menu: nothing to move (keeps re-runs harmless)
  const g = SHOPS[shop], has = (list, id) => list.some(x => x.id === id);
  if (g && (!p.choice || has(g.choices, p.choice)) && (p.tops || []).every(id => has(g.tops, id))) return p;
  const m = MENU_MOVE[shop], num = id => +String(id).split('_')[1], tops = new Set();
  const old = p.choice ? num(p.choice) : null;
  if (old != null && m.fruitChoice && m.top[old]) tops.add(m.top[old]);
  if (old != null && m.glaze && m.glaze[old]) tops.add(m.glaze[old]);
  for (const id of p.tops || []) { const n = m.top[num(id)]; if (n) tops.add(n); }
  return { t: 'main', choice: p.choice ? shop + '_' + m.choice(old) : null, tops: [...tops].map(n => shop + '_' + n).sort() };
}
function moveMenus(s) {
  if (!s || s.menu2) return s;
  s.menu2 = 1;
  const album = s.album && typeof s.album === 'object' ? s.album : null;
  const sigMap = {}, keyMap = {};
  for (const shop of Object.keys(MENU_MOVE)) {
    const list = album && Array.isArray(album[shop]) ? album[shop] : null;
    if (!list || !list.length) continue;
    const out = [], seen = new Set();
    for (const p of list) {
      const q = movePhoto(p), sig = albumSig(q);
      sigMap[albumSig(p)] = sig; keyMap[shop + '|' + albumKey(p)] = albumKey(q);
      if (seen.has(sig)) continue;
      seen.add(sig); out.push(q);
    }
    album[shop] = out;
    const who = s.albumWho?.[shop];
    if (who && typeof who === 'object') {
      const next = {};
      for (const p of list) { const k = albumKey(p), w = who[k], nk = keyMap[shop + '|' + k]; if (w && !next[nk]) next[nk] = w; }
      s.albumWho[shop] = next;
    }
    if (s.albumFav?.[shop] && sigMap[s.albumFav[shop]]) s.albumFav[shop] = sigMap[s.albumFav[shop]];
    if (Array.isArray(s.albumNew?.[shop])) s.albumNew[shop] = [...new Set(s.albumNew[shop].map(sig => sigMap[sig] || sig))];
  }
  if (s.wished && typeof s.wished === 'object') {
    for (const kind of Object.keys(s.wished)) {
      if (!Array.isArray(s.wished[kind])) continue;
      s.wished[kind] = [...new Set(s.wished[kind].map(sig => {
        if (sigMap[sig]) return sigMap[sig];
        try { const p = JSON.parse(sig), q = movePhoto(p); return q === p ? sig : albumSig(q); } catch (e) { return sig; }
      }))];
    }
  }
  if (Array.isArray(s.postcards)) for (const pc of s.postcards) if (pc && pc.p && keyMap[pc.s + '|' + pc.p]) pc.p = keyMap[pc.s + '|' + pc.p];
  return s;
}
{
  const ns = normalizeSave;
  normalizeSave = function (s) { return moveMenus(ns(s)); };
  // The chef already loaded before this file ran.
  const had = !!save.menu2, before = JSON.stringify(save.album || null);
  moveMenus(save);
  if (!had && JSON.stringify(save.album || null) !== before) persist();
}
// Drawn once and kept: a whole page of live critters costs as much as a busy kitchen.
function critterPic(who, mood = 'happy') {
  return sprite('albWho|' + who.kind + '|' + who.col + '|' + (who.acc || '') + '|' + mood, 72, 84, (cx, cy) => {
    const look = LOOK; LOOK = { x: cx - 200, y: cy - 60 }; // looking over at the dish
    try { drawCritter({ ...who, arr: 3, blink: 0, mood }, cx, cy + 14, 19); } finally { LOOK = look; }
  });
}
// Tap the critter in a big photo and it giggles and hops.
let albumHop = { photo: null, t: -9 };
const albumHopK = photo => (albumHop.photo === photo ? Math.max(0, 1 - (T - albumHop.t) / 0.9) : 0);
const albumWho = (shop, photo) => { const w = save.albumWho?.[shop]?.[albumKey(photo)]; return Array.isArray(w) ? { kind: w[0], col: w[1], acc: w[2] || null } : null; };
// The chef's favourite photo in each album, kept by what is in it.
function albumFav(shop) {
  const sig = save.albumFav && save.albumFav[shop], a = save.album && save.album[shop];
  return sig && Array.isArray(a) ? a.find(p => albumSig(p) === sig) || null : null;
}
function setAlbumFav(shop, photo) {
  if (!save.albumFav || typeof save.albumFav !== 'object') save.albumFav = {};
  const sig = albumSig(photo);
  if (save.albumFav[shop] === sig) delete save.albumFav[shop]; else save.albumFav[shop] = sig;
  persist();
  return save.albumFav[shop] === sig;
}
// Stars for each album, and stickers for filling them.
const ALBUM_STARS = [5, 10, 25, 50];
function albumStickers(shop) {
  const n = albumCount(shop), shops = Object.values(save.album || {}).filter(a => Array.isArray(a) && a.length).length;
  award('album_first');
  if (n >= 10) award('album_10');
  if (n >= 25) award('album_25');
  if (shops >= 5) award('album_shops');
  if (albumComplete(shop)) award('album_full');
}
// Every dish on the menu has its photo.
const albumComplete = shop => albumCount(shop) > 0 && albumMysteries(shop).length === 0;
// A little polaroid for the sticker art: white card, coloured photo, a dot of food.
function miniPolaroid(x, y, r, a, photo, food) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  rr(-r * 0.36, -r * 0.42, r * 0.72, r * 0.84, r * 0.06); fs('#ffffff', 2, '#c9ab9a');
  rr(-r * 0.29, -r * 0.35, r * 0.58, r * 0.52, r * 0.04); fs(photo, 0);
  circ(0, -r * 0.1, r * 0.15, food, 1.5, 'rgba(90,40,20,.5)');
  ctx.restore();
}
STICKERS.push(
  { id: 'album_first', name: 'Say cheese!', how: 'Take your first dish photo', bg: '#ffe0ec', draw: r => {
    rr(-r * 0.6, -r * 0.32, r * 1.2, r * 0.8, r * 0.16); fs('#5a5f78', 2.5, '#2f3248');
    rr(-r * 0.42, -r * 0.48, r * 0.34, r * 0.2, r * 0.06); fs('#5a5f78', 2.5, '#2f3248');
    circ(0, r * 0.08, r * 0.3, '#dfe8ff', 3, '#2f3248'); circ(0, r * 0.08, r * 0.17, '#4a78c8', 0); circ(-r * 0.06, r * 0.02, r * 0.06, '#ffffff', 0);
    circ(r * 0.4, -r * 0.18, r * 0.07, '#ffd23d', 0); } },
  { id: 'album_10', name: 'Photo chef', how: 'Put 10 dishes in one album', bg: '#fff0c8', draw: r => {
    miniPolaroid(-r * 0.2, r * 0.04, r, -0.25, '#ffd9c6', '#f2a03a'); miniPolaroid(r * 0.18, -r * 0.02, r, 0.18, '#d8eefc', '#ff7a8a'); } },
  { id: 'album_25', name: 'Super snapper', how: 'Put 25 dishes in one album', bg: '#e6dcff', draw: r => {
    miniPolaroid(-r * 0.26, r * 0.06, r, -0.3, '#ffe2b8', '#7ac25c'); miniPolaroid(r * 0.24, r * 0.06, r, 0.3, '#ffd6e6', '#f2a03a');
    miniPolaroid(0, -r * 0.04, r, 0, '#dff4e4', '#ff7a8a'); starIcon(r * 0.42, -r * 0.42, r * 0.2, true); } },
  { id: 'album_mystery', name: 'Mystery solved', how: 'Cook a mystery dish from your album', bg: '#fde3c8', draw: r => {
    rr(-r * 0.4, -r * 0.48, r * 0.8, r * 0.94, r * 0.08); ctx.setLineDash([r * 0.12, r * 0.09]); fs('#ffffff', 2.5, '#c9a08a'); ctx.setLineDash([]);
    txt('?', 0, -r * 0.06, r * 0.7, '#c9a08a', 'center', 700);
    starIcon(r * 0.38, -r * 0.4, r * 0.22, true); } },
  { id: 'album_full', name: 'Full album', how: 'Make every dish in one shop', bg: '#fff1b8', draw: r => {
    rr(-r * 0.5, -r * 0.44, r * 1, r * 0.86, r * 0.1); fs('#e0699a', 2.5, '#9a2f5a');
    rr(-r * 0.5, -r * 0.44, r * 0.16, r * 0.86, r * 0.06); fs('#c2456e', 0);
    starIcon(r * 0.08, 0, r * 0.3, true); } },
  { id: 'album_shops', name: 'Food explorer', how: 'Take dish photos in 5 shops', bg: '#d8f2e4', draw: r => {
    [[-0.5, '#ffd9c6', '#f2a03a'], [-0.17, '#d8eefc', '#ff7a8a'], [0.17, '#fff3c4', '#7ac25c'], [0.5, '#ead8ff', '#c98bdc']].forEach(([a, ph, fd], j) =>
      miniPolaroid(Math.sin(a) * r * 0.55, r * 0.2 - Math.cos(a) * r * 0.25, r * 0.8, a, ph, fd)); } }
);

// The newest photo hangs in the kitchen's wall frame while the chef plays.
function wallLatest(shop) {
  if (screenName !== 'play' || !P || !shop || P.shop !== shop && !(shop === 'bakery' && !P.g)) return null;
  const a = save.album && save.album[shop];
  if (!Array.isArray(a) || !a.length) return null;
  // A favourite the chef picked in the album hangs instead of the newest photo.
  const fav = albumFav(shop);
  if (fav) return fav;
  // While a new photo is still flying over, the frame keeps the one before it.
  const flying = albumPop && albumPop.shop === shop && T - albumPop.t0 < 2.15 && albumSig(albumPop.photo) === albumSig(a[a.length - 1]);
  return flying ? a[a.length - 2] || null : a[a.length - 1];
}
const wallPhotoKey = shop => { const p = wallLatest(shop); return p ? '|ph' + albumSig(p) : ''; };
const wallPhoto = shop => { const p = wallLatest(shop); return p ? albumPicture(shop, p) : null; };
// Where that frame is, so a new photo can fly into it.
function wallFrame() {
  const left = !!(P && P.g), sx = left ? 120 : 880;
  return { x: 500 + (lx(sx) - 500) * KXf() + (left ? 30 : -30), y: 152 };
}

// A new photo pops up over the kitchen for a moment, then flies into the wall frame.
let albumPop = null;
{
  const served = stickerServed;
  stickerServed = function (it) {
    served(it);
    if (!P || P.practice || P.online || !P.shop) return;
    const was = albumComplete(P.shop), who = P.lastFed; P.lastFed = null;
    if (albumSnap(P.shop, it)) {
      albumPop = { shop: P.shop, photo: albumPhoto(P.shop, it), t0: T, n: albumCount(P.shop) };
      if (who && who.kind) setAlbumWho(P.shop, albumPop.photo, who);
      sfx.shutter(); later(0.35, () => sfx.paper());
      // Kids mode reads the silly new name out loud (the device's own voice, as for hints).
      const said = albumTitle(albumPop.shop, albumPop.photo).join(' ') + '!'; later(0.6, () => Voice.say(said));
      if (albumGoal && albumGoal.shop === P.shop && albumGoal.sig === albumSig(albumPop.photo)) solveMystery();
      if (!was && albumComplete(P.shop)) albumCheer('Album complete!', 44);
    }
  };
}
// An order for a dish the chef has no photo of yet wears a little camera badge.
// The set of photos in an album, rebuilt only when the album changes (it is checked every frame).
const albumSets = new Map();
function albumSigSet(shop) {
  const list = save.album?.[shop] || [], key = list.length + ':' + (list.length ? albumSig(list[list.length - 1]) : '');
  const hit = albumSets.get(shop);
  if (hit && hit.key === key && hit.list === list) return hit.set;
  const set = new Set(list.map(albumSig)); albumSets.set(shop, { key, list, set }); return set;
}
const albumNewDish = (shop, it) => { const p = albumPhoto(shop, it.t === 'cup' ? { ...it, tiers: 3 } : it); return !!p && !albumSigSet(shop).has(albumSig(p)); };
function cameraBadge(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circ(0, 0, 12, '#ff5a7a', 2.5, '#ffffff');
  rr(-7.5, -4, 15, 10, 2.5); fs('#ffffff', 0); rr(-3.5, -7, 7, 4, 1.5); fs('#ffffff', 0);
  circ(0, 1, 3.2, '#ff5a7a', 0); circ(0, 1, 1.2, '#ffffff', 0);
  ctx.restore();
}
{
  const draw = drawBubble;
  drawBubble = function (c) {
    draw(c);
    if (!c.items.length || !P || P.practice || P.online || P.battle || !P.shop) return;
    const gone = c.state === 'eat' ? c.t : c.state === 'leave' ? (c.bite != null ? 9 : c.t) : null;
    const k = gone != null ? Math.max(0, 1 - gone * 3) : Math.min(1, c.t * 4 + (c.state === 'wait' ? 0 : 1));
    if (k <= 0) return;
    const b = bubbleLayout(c), pulse = S().reduceMotion ? 1 : 1 + 0.06 * Math.sin(T * 4 + c.arr);
    ctx.save(); ctx.translate(b.bx, b.top + b.h + 16); ctx.scale(k, k); ctx.translate(-b.bx, -b.top - b.h - 16);
    c.items.forEach((it, i) => {
      if (it.done || it.pending || (it.t !== 'main' && it.t !== 'cup') || !albumNewDish(P.shop, it)) return;
      const p = b.icon(i); cameraBadge(p.x + p.width / 2 - 6, b.top + 2, pulse * Math.min(1, p.width / 60));
    });
    ctx.restore();
  };
}
// "Cook it!" on a mystery card opens that shop's Free Kitchen, with the dish to find pinned up top.
let albumGoal = null;
const sayList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function cookMystery(shop, photo) {
  if (!photo) return;
  sfx.pop(1.1); buzz();
  later(0.15, () => { startFree(shop); albumGoal = { shop, photo, sig: albumSig(photo), game: P }; albumNext = null; go('play'); });
  const said = 'Can you cook ' + sayList(albumNames(shop, photo)) + '?'; later(1.1, () => Voice.say(said));
}
let albumNext = null;
function solveMystery() {
  const shop = albumGoal.shop;
  albumGoal = null; award('album_mystery');
  save.albumSolved = (save.albumSolved | 0) + 1; if (save.albumSolved >= 5) award('album_mystery5');
  albumNext = albumMysteries(shop).length ? { shop, t0: T, game: P } : null;
  if (!albumComplete(P.shop)) albumCheer('Mystery solved!', 26); // otherwise the album cheer says it all
}
// After the photo has flown to the wall.
function albumCheer(words, n) {
  later(2.3, () => {
    if (screenName !== 'play') return;
    sfx.fanfare(); popup(500, 150, words, '#ffd23d', 40);
    burst(500, 160, n, { colors: CONFETTI, speed: 380, g: 420, size: 10, life: 1.2 });
  });
  later(2.5, () => Voice.say(words));
}
// The lightbulb (and the idle hint) points the way to the mystery dish in shops with a menu.
function goalSuggestG(n) {
  const g = P.g, L = CLG(), ring = (o, r) => ({ x: o.x, y: o.y, r }), T3 = P.trays.map(p => (p && !p.arriving ? p : null));
  if (!g || !waiting().length) return null;
  const same = p => p.choice === n.choice && p.tops.length === n.tops.length && p.tops.every(t => n.tops.includes(t));
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (p && p.k === 'g' && gDone(p) && same(p)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 70); }
  if (P.oven.some(o => o && o.st === 'done') && (freeTray() >= 0 || T3.some(p => p && p.k === 'g' && !p.choice))) return ring(L.oven, 112);
  for (let i = 0; i < T3.length; i++) {
    const p = T3[i]; if (!p || p.k !== 'g' || !fits(p, n) || (g.mode === 'whole' && p.cooked)) continue;
    const ci = g.choices.findIndex(c => c.id === n.choice);
    if (!p.choice) { if (ci >= 0 && (g.mode !== 'fill' || P.oven.some(o => !o))) return ring(L.choice[ci], 52); continue; }
    const miss = n.tops.find(t => !p.tops.includes(t));
    if (miss) { if (P.sel !== i) return ring(L.trays[i], 55); return ring(L.tops[g.tops.findIndex(t => t.id === miss)], 52); }
    if (g.mode === 'whole' && !p.cooked && P.oven.some(o => !o)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 64);
  }
  if (freeTray() >= 0 && (g.mode !== 'base' || P.oven.some(o => !o))) return ring(g.noBase ? L.choice[0] : L.base, 52);
  return null;
}
// The bakery: batter, bake, three swirls of the right frosting, then sprinkles and a cherry.
function goalSuggestCup(n) {
  const L = CL(), T3 = P.trays.map(p => (p && !p.arriving ? p : null)), ring = (o, r) => ({ x: o.x, y: o.y, r });
  if (!waiting().length) return null;
  const extras = p => (!p.spr || n.spr) && (!p.cherry || n.cherry);
  const pickTray = i => P.sel !== i && T3[P.sel]?.k === 'cup' ? ring(L.trays[i], 55) : null;
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (p && p.k === 'cup' && p.tiers >= 3 && p.frost === n.frost && !!p.spr === n.spr && !!p.cherry === n.cherry) return ring({ x: L.trays[i].x, y: L.trays[i].y - 40 }, 70); }
  for (let i = 0; i < T3.length; i++) {
    const p = T3[i]; if (!p || p.k !== 'cup' || p.tiers < 3 || p.frost !== n.frost || !extras(p)) continue;
    return pickTray(i) || ring(L[n.spr && !p.spr ? 'spr' : 'cherry'], 58);
  }
  if (P.oven.some(o => o && o.st === 'done') && (freeTray() >= 0 || P.trays.some(q => readyToBake(q)))) return ring(L.oven, 112);
  for (let i = 0; i < T3.length; i++) {
    const p = T3[i]; if (!p || p.k !== 'cup' || p.tiers >= 3 || (p.frost && p.frost !== n.frost) || !extras(p)) continue;
    return pickTray(i) || ring(L.disp[n.frost], 60);
  }
  for (let i = 0; i < T3.length; i++) { const p = T3[i]; if (readyToBake(p) && P.oven.some(o => !o)) return ring({ x: L.trays[i].x, y: L.trays[i].y - 30 }, 64); }
  return null;
}
{
  const free = freeSuggest;
  freeSuggest = function () {
    const n = albumGoal && P && P.shop === albumGoal.shop && albumGoal.photo;
    return (n && n.t === 'cup' && goalSuggestCup(n)) || free();
  };
}
{
  const free = freeSuggestG;
  freeSuggestG = function () {
    const n = albumGoal && P && P.shop === albumGoal.shop && albumGoal.photo;
    return (n && n.t === 'main' && goalSuggestG(n)) || free();
  };
}
// After a mystery is solved, a button offers another one from the same shop.
const nextShown = () => albumNext && !albumGoal && screenName === 'play' && P && P === albumNext.game && T - albumNext.t0 > 3.6;
function drawAlbumGoal() {
  if (nextShown()) {
    const k = bS('albNext').v, a = clamp((T - albumNext.t0 - 3.6) / 0.3, 0, 1);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(500, 104); ctx.scale(k, k);
    softShadow(-150, -28, 300, 56, 28, 8, 4, 0.2, 3.5); rr(-150, -28, 300, 56, 28); fs('#fff8ee', 3.5, '#e0a9bb');
    ctx.save(); ctx.translate(-112, 0); ctx.rotate(0.22); rr(-15, -15, 30, 30, 7); fs('#ffffff', 2.5, '#c2456e');
    for (const [u, v] of [[-7, -7], [7, -7], [0, 0], [-7, 7], [7, 7]]) circ(u, v, 2.8, '#ff5a7a', 0); ctx.restore();
    fittedLabel('Another mystery?', 22, 0, 220, 22, '#c2456e');
    ctx.restore();
  }
  const g = albumGoal;
  if (!g || screenName !== 'play') return;
  if (!P || P !== g.game) { albumGoal = null; return; }
  const names = albumNames(g.shop, g.photo), bob = S().reduceMotion ? 0 : Math.sin(T * 2.2) * 2;
  ctx.save(); ctx.translate(0, bob);
  softShadow(322, 72, 356, 66, 20, 8, 4, 0.2, 3.5); rr(322, 72, 356, 66, 20); fs('#fff8ee', 3.5, '#e0a9bb');
  ctx.save(); ctx.translate(360, 105); ctx.rotate(-0.08); polaroid(g.shop, g.photo, 0, 0, 0.3, false, true); ctx.restore();
  fittedLabel('Find the mystery dish!', 524, 92, 280, 19, '#ff5a7a');
  let icons = []; try { icons = albumIcons(g.shop, g.photo); } catch (e) { icons = []; }
  if (icons.length === names.length) {
    const step = Math.min(46, 270 / icons.length);
    icons.forEach((d, j) => { ctx.save(); ctx.translate(524 + (j - (icons.length - 1) / 2) * step, 118); ctx.scale(0.8, 0.8); d(0, 0); ctx.restore(); });
  } else fittedLabel(names.join(' + '), 524, 119, 280, 18, INK, 700);
  ctx.restore();
}
{
  const down = screens.play.down;
  screens.play.down = function (p) {
    // Tap the mystery card to hear it again; tap Another mystery? for a new one.
    if (albumGoal && P && P === albumGoal.game && inBox(p.s, 500, 105, 356, 70)) {
      sfx.pop(1.2); Voice.say('Can you cook ' + sayList(albumNames(albumGoal.shop, albumGoal.photo)) + '?'); return true;
    }
    if (nextShown() && inBox(p.s, 500, 104, 300, 60)) {
      const m = albumMysteries(albumNext.shop), photo = m[(Math.random() * m.length) | 0];
      bS('albNext').kick(-6); sfx.pop(1.3);
      if (photo) { albumGoal = { shop: albumNext.shop, photo, sig: albumSig(photo), game: P }; Voice.say('Can you cook ' + sayList(albumNames(albumGoal.shop, photo)) + '?'); }
      albumNext = null; return true;
    }
    return down.call(this, p);
  };
}
function drawAlbumPop() {
  if (!albumPop) return;
  const t = T - albumPop.t0, still = S().reduceMotion;
  if (t > 2.3 || screenName !== 'play') { albumPop = null; return; }
  const inK = still ? 1 : easeOutBack(clamp(t / 0.35, 0, 1));
  const out = clamp((t - 1.6) / 0.55, 0, 1), e = out * out * (3 - 2 * out);
  const to = wallFrame(), x = lerp(500, to.x, still ? 0 : e), y = lerp(215, to.y, still ? 0 : e), k = 0.78 * inK * (1 - 0.55 * e);
  ctx.save(); ctx.globalAlpha *= 1 - clamp((t - 2.15) / 0.15, 0, 1);
  ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.06);
  polaroid(albumPop.shop, albumPop.photo, 0, 0, 1, true);
  // a soft camera flash on the photo itself, never the whole screen
  if (!still && t < 0.4) { rr(-78, -92, 156, 184, 10); fs(`rgba(255,255,255,${(0.85 * (1 - t / 0.4)).toFixed(3)})`, 0); }
  ctx.restore();
  if (t < 1.7) {
    ctx.save(); ctx.globalAlpha *= clamp(t / 0.3, 0, 1) * clamp((1.7 - t) / 0.3, 0, 1);
    pill(290, 300, 420, 44, '#fff8ee', '#e0a9bb');
    fittedLabel('New: ' + albumTitle(albumPop.shop, albumPop.photo).join(' ') + '!', 500, 322, 390, 22, '#c2456e');
    ctx.restore();
  }
}
{
  const draw = screens.play.draw;
  screens.play.draw = function (...a) { draw.apply(this, a); drawAlbumGoal(); drawAlbumPop(); };
}

// One photo: a white card with tape, the dish on the shop's own colour.
function polaroid(shop, photo, x, y, k = 1, fresh = false, mystery = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (mystery) { rr(-78, -92, 156, 184, 10); ctx.setLineDash([10, 8]); fs('rgba(255,255,255,.55)', 3, '#d9b8a8'); ctx.setLineDash([]); }
  else { softShadow(-78, -92, 156, 184, 10, 10, 5, 0.22, 3); rr(-78, -92, 156, 184, 10); fs('#fffefb', 3, '#d9c3b5'); }
  const wall = shop === 'bakery' ? '#ffd9c6' : SHOPS[shop].pal.wall[0];
  rr(-66, -80, 132, 128, 6); fs(vgrad(-80, 48, shade(wall, 0.35), wall), 0);
  ctx.save(); rr(-66, -80, 132, 128, 6); ctx.clip();
  ell(0, 36, 50, 9, 'rgba(90,50,30,.14)', 0);
  const pic = mystery ? albumShadow(shop, photo) : albumPicture(shop, photo);
  if (mystery) ctx.globalAlpha *= 0.5;
  if (pic) {
    // Every dish fills the photo the same way, whatever its own size.
    const f = Math.min(116 / pic.w, 100 / pic.h, 1.3), w = pic.w * f, h = pic.h * f;
    ctx.drawImage(pic.c, -w / 2, 40 - h, w, h);
  }
  const who = !mystery && albumWho(shop, photo);
  if (who) {
    const bob = S().reduceMotion ? 0 : Math.sin(T * 2.2 + who.kind.length) * 1.2, hk = albumHopK(photo);
    const jump = hk && !S().reduceMotion ? Math.abs(Math.sin((1 - hk) * Math.PI * 2)) * 12 * hk : 0;
    ctx.save(); ctx.translate(48, 41); ctx.rotate(-0.18); blit(critterPic(who, hk ? 'giggle' : 'happy'), 0, -14 + bob - jump, 72, 84); ctx.restore();
  }
  ctx.restore();
  if (mystery) { ctx.globalAlpha *= 2; txt('?', 0, -14, 52, '#ffffff', 'center', 700, true, '#b48a78'); }
  rr(-66, -80, 132, 128, 6); fs(null, 2, 'rgba(120,80,60,.25)');
  // tape across the top edge
  ctx.save(); ctx.rotate(-0.05); rr(-26, -101, 52, 20, 3);
  const sea = season(), tape = { halloween: 'rgba(255,170,90,.85)', valentine: 'rgba(255,182,206,.85)', spring: 'rgba(170,232,200,.85)', summer: 'rgba(255,224,110,.85)' }[sea] || 'rgba(255,236,170,.82)';
  if (sea === 'xmas') { fs('rgba(255,255,255,.9)', 0); ctx.save(); ctx.clip(); for (let i = -4; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 12, -81); ctx.lineTo(-24 + i * 12, -81); ctx.lineTo(-12 + i * 12, -101); ctx.lineTo(-18 + i * 12, -101); ctx.closePath(); fs(i % 2 ? 'rgba(232,58,74,.85)' : 'rgba(63,170,90,.8)', 0); } ctx.restore(); }
  else fs(tape, 0);
  ctx.restore();
  if (fresh) { starIcon(62, -84, 14, true); }
  ctx.restore();
}
// Each photo is drawn once off screen, trimmed to the dish and kept.
const albumPics = new Map();
function albumPicture(shop, photo) {
  const key = shop + albumSig(photo);
  if (albumPics.has(key)) return albumPics.get(key);
  if (!artOK(...dishKeys)) return null;
  const S2 = 3, c = document.createElement('canvas'); c.width = c.height = 360 * S2;
  const g = c.getContext('2d'); g.scale(S2, S2);
  withCtx(g, () => albumDish(shop, photo, 180, 180));
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3) if (d[(y * c.width + x) * 4 + 3] > 12) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - 6); y0 = Math.max(0, y0 - 6); x1 = Math.min(c.width - 1, x1 + 6); y1 = Math.min(c.height - 1, y1 + 6);
  const out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  const pic = { c: out, w: out.width / S2, h: out.height / S2 };
  if (albumPics.size > 120) albumPics.delete(albumPics.keys().next().value);
  albumPics.set(key, pic);
  return pic;
}
// A dish not made yet shows only as a soft silhouette.
function albumShadow(shop, photo) {
  const key = 'sh' + shop + albumSig(photo);
  if (albumPics.has(key)) return albumPics.get(key);
  const pic = albumPicture(shop, photo);
  if (!pic) return null;
  const c = document.createElement('canvas'); c.width = pic.c.width; c.height = pic.c.height;
  const g = c.getContext('2d'); g.drawImage(pic.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b08a7a'; g.fillRect(0, 0, c.width, c.height);
  const out = { c, w: pic.w, h: pic.h };
  if (albumPics.size > 120) albumPics.delete(albumPics.keys().next().value);
  albumPics.set(key, out);
  return out;
}
// Dishes still to discover, simplest first, in a fixed shuffled order so the slots don't jump about.
const mystCache = new Map();
function albumMysteries(shop) {
  const list = save.album?.[shop] || [], key = shop + ':' + list.length + ':' + (list.length ? albumSig(list[list.length - 1]) : '');
  if (mystCache.has(key)) return mystCache.get(key);
  const have = new Set(list.map(albumSig)), all = [];
  if (shop === 'bakery') { for (const frost of ['straw', 'choc', 'vanilla']) for (const spr of [false, true]) for (const cherry of [false, true]) all.push({ t: 'cup', frost, tiers: 3, spr, cherry }); }
  else {
    const g = SHOPS[shop], tops = (g.tops || []).map(t => t.id);
    for (const c of g.choices || []) for (let m = 0; m < 1 << tops.length; m++) all.push({ t: 'main', choice: c.id, tops: tops.filter((_, j) => m >> j & 1).sort() });
  }
  const hash = str => { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1000003; return h; };
  const size = p => p.t === 'cup' ? +p.spr + +p.cherry : p.tops.length;
  const out = all.filter(p => !have.has(albumSig(p))).sort((a, b) => size(a) - size(b) || hash(albumSig(a)) - hash(albumSig(b)));
  if (mystCache.size > 40) mystCache.clear();
  mystCache.set(key, out);
  return out;
}
// Draw the dish around x,y at about its menu size.
function albumDish(shop, photo, x, y) {
  if (shop === 'bakery') { drawCupcake({ ...photo, state: 'baked' }, x, y + 30, 0.8); return; }
  const g = SHOPS[shop], sv = P;
  P = { g };
  try {
    if (g.district) g.draw({ ...photo, cooked: true }, x, y + 40, 1);
    else g.draw({ k: 'g', cooked: true, ...photo }, x, y + 30, 1);
  } finally { P = sv; }
}
// Every dish gets a fun two-line name: how loaded it is, then the main flavour.
// "Super Cheesy" / "Pesto Pizza", "Classic" / "Mango Smoothie", "Ultimate" / "Cocoa Donut".
const DISH_NOUN = { pizza: 'Pizza', taco: 'Taco', pasta: 'Pasta', burger: 'Burger', district0: 'Sushi', district1: 'Sundae', district2: 'Pancakes',
  district3: 'Smoothie', district4: 'Noodles', district5: 'Donut', district6: 'Dumplings', district7: 'Skewer' };
const TOP_WORD = { Cheese: 'Cheesy', Parmesan: 'Cheesy', Pepperoni: 'Pepperoni', Mushrooms: 'Mushroom', Mushroom: 'Mushroom', Olives: 'Olive',
  'Green peppers': 'Peppy', 'Pepper strips': 'Peppy', 'Pepper chunks': 'Peppy', Lettuce: 'Crunchy', Salsa: 'Salsa', Guacamole: 'Guac',
  'Sweet corn': 'Sunny', Meatballs: 'Meatball', Basil: 'Basil', Peas: 'Pea', Tomato: 'Juicy', Pickles: 'Pickle', Onion: 'Oniony',
  Sesame: 'Sesame', Chives: 'Chive', Carrot: 'Carrot', Broccoli: 'Broccoli', Tofu: 'Tofu', Cherry: 'Cherry', Fudge: 'Fudgy',
  Sprinkles: 'Sparkly', Chips: 'Choc-chip', Blueberry: 'Blueberry', Syrup: 'Syrupy', Strawberry: 'Strawberry', Banana: 'Banana',
  Kiwi: 'Kiwi', 'Berry scoop': 'Creamy', Mango: 'Mango', 'Rainbow sprinkles': 'Sparkly', 'Chocolate sprinkles': 'Choc-sprinkle',
  'Chocolate drizzle': 'Drizzly', 'Icing sugar': 'Snowy', 'Cinnamon sugar': 'Cinnamon', 'Chocolate glaze': 'Choco-glazed',
  'Strawberry glaze': 'Berry-glazed', 'Vanilla glaze': 'Glazed' };
function albumTitle(shop, photo) {
  if (shop === 'bakery') {
    const mix = cupFlavours(photo), short = { straw: 'Berry', choc: 'Choco', vanilla: 'Vanilla' };
    const f = mix.length === 3 ? 'Rainbow' : mix.length === 2 ? mix.map(m => short[m]).join('-') : { straw: 'Strawberry', choc: 'Chocolate', vanilla: 'Vanilla' }[photo.frost] || 'Frosted';
    const extra = [photo.spr && 'Sparkly', photo.cherry && 'Cherry'].filter(Boolean);
    return [extra.length ? extra.join(' ') : mix.length > 1 ? 'Swirly' : 'Classic', f + ' Cupcake'];
  }
  const g = SHOPS[shop], order = (g.tops || []).map(t => t.id);
  const tops = [...(photo.tops || [])].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const words = [...new Set(tops.map(id => { const t = g.tops.find(t => t.id === id); return t ? TOP_WORD[t.name] || t.name.split(' ')[0] : ''; }).filter(Boolean))];
  const n = tops.length, lead = n === 0 ? 'Classic' : n <= 2 ? words.join(' ') : n >= 5 ? 'Ultimate' : (n === 3 ? 'Super ' : 'Mega ') + words[0];
  const c = (g.choices || []).find(c => c.id === photo.choice), first = c ? c.name.split(' ')[0] : '';
  // "Plain / Classic Donut", not "Classic / Classic Donut".
  return [lead === 'Classic' && first === 'Classic' ? 'Plain' : lead, (first ? first + ' ' : '') + (DISH_NOUN[shop] || g.name || 'Dish')];
}
// The names of what went in, for the big view.
function albumNames(shop, photo) {
  if (shop === 'bakery') {
    const f = { straw: 'Strawberry', choc: 'Chocolate', vanilla: 'Vanilla' }, mix = cupFlavours(photo);
    const names = mix.length > 1 ? mix.map(m => f[m] + ' swirl') : [(f[photo.frost] || 'Frosted') + ' cupcake'];
    if (photo.spr) names.push('Sprinkles'); if (photo.cherry) names.push('Cherry');
    return names;
  }
  const g = SHOPS[shop], all = [...(g.choices || []), ...(g.tops || []), ...(g.menu || [])];
  const name = id => (all.find(a => a.id === id) || {}).name || '';
  return [g.district && g.baseName, photo.choice && name(photo.choice), ...photo.tops.map(name)].filter(Boolean);
}

// A small picture of each ingredient beside its name, as on the shelf, for chefs who can't read yet.
function albumIcons(shop, photo) {
  if (shop === 'bakery') return [...cupFlavours(photo).map(f => (x, y) => blit(dispenserSprite(f), x, y, 120, 130, 0.3)),
    ...(photo.spr ? [(x, y) => blit(sprinkleJarSprite(), x, y, 110, 120, 0.3)] : []), ...(photo.cherry ? [(x, y) => blit(cherryBowlSprite(), x, y + 2, 120, 100, 0.34)] : [])];
  const g = SHOPS[shop], ci = g.choices.findIndex(c => c.id === photo.choice);
  if (g.district) {
    const art = id => (g.menu.find(m => m.id === id) || {}).art, pic = n => n == null ? null : (x, y) => marketFit(n, x, y + 16, 42, 34);
    return [pic(g.base), ci >= 0 ? pic(g.choices[ci].art) : null, ...photo.tops.map(id => pic(art(id)))].filter(Boolean);
  }
  return [ci >= 0 ? (x, y) => blit(choiceBinSprite(g, ci), x, y, 110, 120, 0.3) : null,
    ...photo.tops.map(id => { const j = g.tops.findIndex(t => t.id === id); return j < 0 ? null : (x, y) => blit(topBinSprite(g, j), x, y, 110, 110, 0.32); })].filter(Boolean);
}
function albumRows(shop, photo, names, top) {
  let icons = []; try { icons = albumIcons(shop, photo); } catch (e) { icons = []; }
  const withIcons = icons.length === names.length;
  names.forEach((nm, j) => {
    const y = top + 118 + j * 38;
    if (withIcons) { icons[j](664, y); fittedLabel(nm, 782, y, 220, 22, INK); }
    else fittedLabel(nm, 762, y, 270, 22, INK);
  });
}

/* The album screen */
let albumShop = 'bakery', albumPage = 0, albumBig = -1, albumBack = null;
const albumIsNew = (shop, photo) => !!save.albumNew?.[shop]?.includes(albumSig(photo));
const albumHasNew = shop => !!save.albumNew?.[shop]?.some(sig => (save.album?.[shop] || []).some(p => albumSig(p) === sig));
// Leaving a page means its photos have been seen.
function albumSeenPage() {
  const list = save.album?.[albumShop] || [], fresh = save.albumNew?.[albumShop];
  if (!fresh || !fresh.length) return;
  const seen = new Set(list.slice(albumPage * ALBUM_PAGE, (albumPage + 1) * ALBUM_PAGE).map(albumSig)), have = new Set(list.map(albumSig));
  save.albumNew[albumShop] = fresh.filter(sig => !seen.has(sig) && have.has(sig)); persist();
}
function newRibbon(x, y, k = 1, a = -0.2, words = 'New!', col = '#ff5a7a', edge = '#b02a50') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k);
  const w = words.length > 4 ? 96 : 60;
  softShadow(-w / 2, -14, w, 28, 14, 4, 2, 0.2, 2.5); rr(-w / 2, -14, w, 28, 14); fs(col, 2.5, edge);
  txt(words, 0, 0, 17, '#ffffff', 'center', 700);
  ctx.restore();
}
function openAlbum(shop, back) {
  albumShop = shop; albumBack = back; albumBig = -1;
  albumPage = Math.max(0, Math.ceil(albumCount(shop) / ALBUM_PAGE) - 1);
  sfx.pop(1.1); go('album');
}
let albumSlide = 0, albumDrag = 0;
const albumPages = () => Math.max(1, Math.ceil((save.album?.[albumShop] || []).length / ALBUM_PAGE));
// The next page slides in from the side the finger came from.
function turnAlbum(dir, from = 0) {
  const pages = albumPages(); albumSeenPage();
  albumPage = (albumPage + dir + pages) % pages; sfx.paper();
  albumSlide = from * 0.6 + dir * 260;
}
function leaveAlbum() {
  albumSeenPage();
  const b = albumBack || (() => go('menu'));
  b();
}
const albumSpot = i => ({ x: 500 + ((i % 4) - 1.5) * 200, y: 250 + ((i / 4) | 0) * 206, a: [-0.04, 0.03, -0.02, 0.05, 0.03, -0.05, 0.04, -0.03][i] });
// The album's header (STYLE-GUIDE 4.1): the title on the header line, the Surprise me dice SP.m left of it and the
// dish count (a word and four stars on one line) SP.m right of it, all on the Back button's centre line.
const ALBUM_COUNT_W = 236;
const albumTitleW = () => { ctx.font = `700 ${TY.head}px ${FONT}`; const tw = Math.min(ctx.measureText(SHOP_NAME(albumShop) + ' album').width, HDR.titleMax - 2 * SP.xl); return clamp(Math.ceil(tw + 2 * SP.xl), 256, HDR.titleMax); };
const albumDiceX = tw => 500 - tw / 2 - SP.m - 38;
screens.album = {
  enter() { Snd.setMood('menu'); },
  update(dt) { albumSlide *= Math.exp(-12 * dt); if (Math.abs(albumSlide) < 0.5) albumSlide = 0; },
  draw() {
    drawMapBg(false);
    const list = save.album?.[albumShop] || [], pages = Math.max(1, Math.ceil(list.length / ALBUM_PAGE));
    const slide = S().reduceMotion ? 0 : albumSlide + albumDrag * 0.6;
    albumPage = clamp(albumPage, 0, pages - 1);
    const tw = menuTitle(SHOP_NAME(albumShop) + ' album'), dx = albumDiceX(tw);
    // Surprise me: a random mystery dish to cook.
    if (albumMysteries(albumShop).length) {
      const k = bS('albDice').v, wob = S().reduceMotion ? 0 : Math.sin(T * 1.7) * 0.08;
      ctx.save(); ctx.translate(dx, HDR.y); ctx.scale(k, k);
      roundLight(38);
      ctx.rotate(0.22 + wob); softShadow(-19, -19, 38, 38, 9, 4, 2, 0.2, 3); rr(-19, -19, 38, 38, 9); fs('#ffffff', 3, '#c2456e');
      for (const [u, v] of [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]]) circ(u, v, 3.6, '#ff5a7a', 0);
      ctx.restore();
    }
    { const x0 = 500 + tw / 2 + SP.m; pill(x0, HDR.top, ALBUM_COUNT_W, HDR.h, '#fff8ee');
      fittedLabel(list.length === 1 ? '1 dish' : list.length + ' dishes', x0 + SP.m + 48, HDR.y, 96, TY.min, INK);
      ALBUM_STARS.forEach((m, j) => starIcon(x0 + 128 + j * 26, HDR.y, 11, list.length >= m)); }
    ctx.save(); ctx.globalAlpha *= clamp(1 - Math.abs(slide) / 500, 0.3, 1);
    for (let i = 0; i < ALBUM_PAGE; i++) {
      const n = albumPage * ALBUM_PAGE + i, s = albumSpot(i);
      ctx.save(); ctx.translate(s.x + slide, s.y); ctx.rotate(s.a);
      if (n < list.length) {
        polaroid(albumShop, list[n], 0, 0, 1);
        if (albumIsNew(albumShop, list[n])) newRibbon(-50, -86);
        if (albumFav(albumShop) === list[n]) heartIcon(56, -80, 15, true);
        const [a, b] = albumTitle(albumShop, list[n]);
        fittedLabel(a, 0, 62, 140, 17, '#c2456e', 700); fittedLabel(b, 0, 80, 140, 16, '#9a7262', 700);
      } else {
        const m = albumMysteries(albumShop)[n - list.length];
        if (m) { polaroid(albumShop, m, 0, 0, 1, false, true); fittedLabel('Mystery dish', 0, 70, 140, TY.min, '#a07868', 700); }
        else {
          rr(-78, -92, 156, 184, 10); ctx.setLineDash([10, 8]); fs('rgba(255,255,255,.35)', 3, '#d9b8a8'); ctx.setLineDash([]);
          txt('?', 0, -10, 56, '#e2c6b8', 'center', 700);
        }
      }
      ctx.restore();
    }
    ctx.restore();
    if (!list.length) {
      pill(270, 574, 460, 40, '#fff8ee');
      fittedLabel('Serve a dish to take its photo!', 500, 594, 430, TY.min, '#815244');
    } else if (pages > 1) {
      button(310, 586, 116, 56, '#9763ae'); txt('<', 310, 584, 34, '#ffffff', 'center', 700, true, '#55306a');
      button(690, 586, 116, 56, '#9763ae'); txt('>', 690, 584, 34, '#ffffff', 'center', 700, true, '#55306a');
      txt((albumPage + 1) + ' / ' + pages, 500, 586, 24, INK, 'center', 700);
    } else {
      const next = ALBUM_STARS.find(m => list.length < m);
      fittedLabel(albumComplete(albumShop) ? 'Every dish made. Album complete!' : next ? `Every new mix adds a photo. Next star at ${next} dishes!` : 'Every new mix adds a photo. All four stars!', 500, 586, 600, 21, '#815244', 600);
    }
    const myst = albumBig >= list.length ? albumMysteries(albumShop)[albumBig - list.length] : null;
    if (myst) {
      ctx.fillStyle = 'rgba(60,30,20,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
      ctx.save(); ctx.translate(340, 322); ctx.rotate(-0.03); rr(-78 * 1.9, -92 * 1.9, 156 * 1.9, 184 * 1.9, 18); fs('#fff8ee', 0); polaroid(albumShop, myst, 0, 0, 1.9, false, true); ctx.restore();
      const names = albumNames(albumShop, myst), h = 112 + names.length * 38, top = 322 - h / 2;
      softShadow(612, top, 300, h, 26, 10, 5, 0.2, 4); rr(612, top, 300, h, 26); fs('#fff8ee', 4, '#c98b6a');
      fittedLabel('Mystery dish!', 762, top + 34, 270, 26, '#ff5a7a'); fittedLabel('Can you cook it?', 762, top + 66, 270, 22, '#c2456e');
      line(652, top + 90, 872, top + 90, 2, 'rgba(201,139,106,.4)');
      albumRows(albumShop, myst, names, top);
      const k = bS('albCook').v;
      ctx.save(); ctx.translate(762, top + h + 46); ctx.scale(k, k);
      button(0, 0, 250, 64, '#5cc98a'); fittedLabel('Cook it!', 0, -3, 200, 26, '#ffffff', 700, '#2a7a4a');
      ctx.restore();
    }
    if (albumBig >= 0 && albumBig < list.length) {
      ctx.fillStyle = 'rgba(60,30,20,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
      ctx.save(); ctx.translate(340, 322); ctx.rotate(-0.03); polaroid(albumShop, list[albumBig], 0, 0, 1.9); ctx.restore();
      const names = albumNames(albumShop, list[albumBig]), [a, b] = albumTitle(albumShop, list[albumBig]), h = 112 + names.length * 38, top = 322 - h / 2;
      softShadow(612, top, 300, h, 26, 10, 5, 0.2, 4); rr(612, top, 300, h, 26); fs('#fff8ee', 4, '#c98b6a');
      fittedLabel(a, 762, top + 34, 270, 26, '#ff5a7a'); fittedLabel(b, 762, top + 66, 270, 24, '#c2456e');
      line(652, top + 90, 872, top + 90, 2, 'rgba(201,139,106,.4)');
      albumRows(albumShop, list[albumBig], names, top);
      // Hang this one on the kitchen wall.
      const fav = albumFav(albumShop) === list[albumBig], by = top + h + 46, k = bS('albFav').v;
      ctx.save(); ctx.translate(762, by); ctx.scale(k, k);
      button(0, 0, 250, 64, fav ? '#ff6f93' : '#ffffff'); if (fav) { heartPath(-84, 0, 17); fs('#ffffff', 2.5, '#9a1a3a'); } else heartIcon(-84, 0, 17, false);
      fittedLabel(fav ? 'On the wall!' : 'Hang on wall', 18, -3, 160, 22, fav ? '#ffffff' : '#c2456e', 700, fav ? '#9a1a3a' : null);
      ctx.restore();
    }
    drawParts();
  },
  // A tap acts when the finger lifts, so a swipe can turn the page instead.
  down(p) { p.data.album = true; albumDrag = 0; return true; },
  move(p) {
    if (!p.data.album || albumBig >= 0 || albumPages() < 2) return;
    albumDrag = p.s.x - p.s0.x;
  },
  up(p) {
    if (!p.data.album) return;
    const dx = p.s.x - p.s0.x, dy = p.s.y - p.s0.y, pages = albumPages(); albumDrag = 0;
    if (albumBig < 0 && pages > 1 && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.3) { turnAlbum(dx < 0 ? 1 : -1, dx); return; }
    if (Math.hypot(dx, dy) < 28) this.tap(p.s0);
  },
  tap(s) {
    const list = save.album?.[albumShop] || [], pages = Math.max(1, Math.ceil(list.length / ALBUM_PAGE));
    if (albumBig < 0 && Math.hypot(s.x - albumDiceX(albumTitleW()), s.y - HDR.y) < 46) {
      const m = albumMysteries(albumShop);
      if (m.length) { bS('albDice').kick(-6); sfx.pop(1.3); const pickM = m[(Math.random() * m.length) | 0]; Voice.say('Surprise!'); cookMystery(albumShop, pickM); return true; }
    }
    if (albumBig >= 0) {
      const myst = albumBig >= list.length ? albumMysteries(albumShop)[albumBig - list.length] : null;
      const names = list[albumBig] ? albumNames(albumShop, list[albumBig]) : myst ? albumNames(albumShop, myst) : [], h = 112 + names.length * 38, by = 322 - h / 2 + h + 46;
      if (myst && inBox(s, 762, by, 260, 84)) { bS('albCook').kick(-5); cookMystery(albumShop, myst); return true; }
      if (albumBig < list.length && list[albumBig] && inBox(s, 762, by, 260, 84)) {
        const on = setAlbumFav(albumShop, list[albumBig]); bS('albFav').kick(on ? 7 : -4);
        if (on) { sfx.star(); burst(s.x, s.y, 12, { shape: 'heart', colors: ['#ff6f93', '#ffb3c6', '#ffffff'], speed: 260, g: 300, size: 11, life: 0.7 }); } else sfx.pop(0.9);
        return true;
      }
      // the critter in the photo
      const ph = albumBig < list.length && list[albumBig], who = ph && albumWho(albumShop, ph);
      if (who && Math.hypot(s.x - 432, s.y - 370) < 62) {
        if (T - albumHop.t > 0.5) {
          albumHop = { photo: ph, t: T }; sfx.giggle(critterPitch(who.kind) * (0.95 + Math.random() * 0.1)); award('album_tickle');
          burst(432, 330, 6, { shape: 'heart', colors: ['#ff6f93', '#ffb3c6'], speed: 160, g: -60, size: 10, life: 0.8 });
          Voice.say(pick(['Yum yum!', 'Hee hee!', 'So tasty!', 'Thank you, chef!']));
        }
        return true;
      }
      albumBig = -1; sfx.pop(0.9); return true;
    }
    if (pages > 1 && inBox(s, 310, 584, 130, 80)) { turnAlbum(-1); return true; }
    if (pages > 1 && inBox(s, 690, 584, 130, 80)) { turnAlbum(1); return true; }
    for (let i = 0; i < ALBUM_PAGE; i++) {
      const n = albumPage * ALBUM_PAGE + i, p = albumSpot(i);
      if ((n < list.length || albumMysteries(albumShop)[n - list.length]) && inBox(s, p.x, p.y, 160, 190)) {
        albumBig = n; sfx.pop(1.2);
        // Kids mode reads the card out, for chefs who can't read yet.
        const ph = list[n], m = ph ? null : albumMysteries(albumShop)[n - list.length];
        const who = ph && albumWho(albumShop, ph), dish = ph && albumTitle(albumShop, ph).join(' ');
        Voice.say(ph ? (who ? critterName(who.kind) + ' loved the ' + dish + '!' : dish) : 'Mystery dish! Can you cook ' + sayList(albumNames(albumShop, m)) + '?');
        return true;
      }
    }
    return false;
  },
  hint() {}
};
{
  const hud = hudButtons;
  hudButtons = function () {
    if (screenName === 'album') {
      const B = hudB(), m = 14;
      return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: leaveAlbum }];
    }
    return hud();
  };
}
// Entry points: the shop menu book and the town kitchen menu.
function albumButton(x, y, shop) {
  const n = albumCount(shop);
  cafeButton(x, y, 196, 'Dish album', '#e0699a', 56);
  if (n) { const fresh = albumHasNew(shop); circ(x + 92, y - 22, 17, fresh ? '#ff5a7a' : '#ffd23d', 3, fresh ? '#b02a50' : '#a8740a'); txt(String(Math.min(n, 999)), x + 92, y - 21, n > 99 ? 13 : 17, fresh ? '#ffffff' : INK, 'center', 700); }
}
{
  const draw = screens.menu.draw, down = screens.menu.down;
  screens.menu.draw = function () { draw.call(this); albumButton(838, 578, curShop); };
  screens.menu.down = function (p) {
    if (inBox(p.s, 838, 578, 206, 70)) { openAlbum(curShop, () => go('menu')); return true; }
    return down.call(this, p);
  };
}
{
  const menu = districtMenu;
  districtMenu = function () {
    menu();
    if (plaza.quick) return;
    const shop = plaza.shop, id = districtId(shop), quick = plaza.quick;
    albumButton(860, 578, id);
    // Return through the kitchen's levels page: the bare plaza screen now forwards to Food Street.
    townAction(860, 578, 206, 70, () => openAlbum(id, () => { districtReturn = shop; go('plaza'); later(0.4, () => townPage('recipes', { shop, quick })); }));
  };
}

// The album shelf, from the title screen: one cover per shop. Covers with photos
// show the newest one; the rest wait, faded, for the chef's first dish there.
const ALBUM_SHOPS = () => ['bakery', 'pizza', 'taco', 'pasta', 'burger', ...[0, 1, 2, 3, 4, 5, 6, 7].map(districtId)].filter(s => s === 'bakery' || SHOPS[s]);
const anyAlbum = () => ALBUM_SHOPS().some(s => albumCount(s) > 0);
const shelfSpot = i => { const row = (i / 5) | 0, n = Math.min(5, ALBUM_SHOPS().length + 1 - row * 5); return { x: 500 + (i % 5 - (n - 1) / 2) * 184, y: 200 + row * 157 }; };
function albumCover(shop, x, y) {
  const n = albumCount(shop), wall = shop === 'bakery' ? '#f59ab4' : SHOPS[shop].pal.wains[0];
  ctx.save(); ctx.translate(x, y); const k = bS('alb' + shop).v; ctx.scale(k, k);
  if (!n) ctx.globalAlpha *= 0.5;
  softShadow(-74, -64, 148, 118, 14, 8, 4, 0.2, 3.5); rr(-74, -64, 148, 118, 14); fs(vgrad(-64, 54, shade(wall, 0.42), shade(wall, 0.12)), 3.5, shade(wall, -0.45));
  rr(-74, -64, 20, 118, 10); fs(shade(wall, -0.08), 0); line(-54, -60, -54, 50, 2.5, shade(wall, -0.35));
  if (n) {
    const list = save.album[shop]; ctx.save(); ctx.translate(10, -6); ctx.rotate(-0.05); polaroid(shop, albumFav(shop) || list[list.length - 1], 0, 0, 0.5); ctx.restore();
    circ(60, -54, 19, '#ffd23d', 3, '#a8740a'); fittedLabel(String(n), 60, -53, 30, 18, '#7a4a00');
    if (albumComplete(shop)) newRibbon(-30, -54, 0.8, -0.2, 'Complete!', '#f0b416', '#9a6a00');
    else if (albumHasNew(shop)) newRibbon(-44, -54, 0.8);
  } else txt('?', 10, -2, 50, shade(wall, -0.3), 'center', 700);
  ctx.restore();
  fittedLabel(SHOP_NAME(shop), x, y + 72, 172, TY.min, n ? INK : '#a58a7e');
}
screens.albums = {
  enter() { Snd.setMood('menu'); },
  update() {},
  draw() {
    drawMapBg(false);
    menuTitle('Dish albums');
    ALBUM_SHOPS().forEach((s, i) => { const p = shelfSpot(i); albumCover(s, p.x, p.y); });
    drawParts();
  },
  down({ s }) {
    const shops = ALBUM_SHOPS();
    for (let i = 0; i < shops.length; i++) {
      const p = shelfSpot(i);
      if (!inBox(s, p.x, p.y, 168, 141)) continue; // SP.m apart on the 184 x 157 shelf
      if (albumCount(shops[i])) { bS('alb' + shops[i]).kick(5); openAlbum(shops[i], () => go('albums')); }
      else { bS('alb' + shops[i]).kick(-4); sfx.tap(i); }
      return true;
    }
    return false;
  },
  hint() {}
};
// A photo button on the title screen once the chef has any photos.
function albumIcon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.rotate(-0.16); rr(-20, -22, 34, 40, 4); fs('#ffffff', 3, '#a8836e'); rr(-16, -18, 26, 22, 2); fs('#ffd0dc', 0); ctx.restore();
  ctx.save(); ctx.rotate(0.12); rr(-12, -18, 34, 40, 4); fs('#ffffff', 3, '#a8836e'); rr(-8, -14, 26, 22, 2); fs('#bfe6ff', 0);
  circ(5, -4, 6, '#ff8a5a', 2, '#a84a2a'); ctx.restore();
  ctx.restore();
}
{
  const hud = hudButtons;
  hudButtons = function () {
    const list = hud();
    if (screenName === 'albums') { const B = hudB(), m = 14; return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => go('title') }]; }
    if (screenName === 'title' && list.length && anyAlbum()) {
      const g = list.find(b => b.id === 'gear'), left = Math.min(...list.filter(b => b.id !== 'chefs').map(b => b.x));
      if (g) list.push({ id: 'albums', x: left - g.w - 10, y: g.y, w: g.w, h: g.h, tap: () => { sfx.pop(1.1); go('albums'); },
        draw: () => { roundLight(45); albumIcon(0, 2, 1.3); if (ALBUM_SHOPS().some(albumHasNew) || (save.postcards || []).some(pc => pc.u)) circ(32, -32, 11, '#ff5a7a', 3, '#ffffff'); /* new photos, or a postcard from a friend */ } });
    }
    return list;
  };
}
