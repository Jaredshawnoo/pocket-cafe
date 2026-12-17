/* =====================================================================
   CHEF WARDROBE (Jared, Dec 17 2026: "add name change to the icon where your level is instead of leaderboards.
   Also more customization for your personal character on that screen. And then in the shop you can add more stuff
   to buy for your character.")
   - The chef screen (the title's chef button, screens.chefs): the playing chef on their card, their Chef Level,
     their leaderboard name with Change name (unameCard() in t_board.js, the same grown-up approval), Dress up, and
     the family's other chefs to switch to. Kids mode: no name, dressing up stays.
   - The wardrobe (screens.wardrobe): seven tabs of items in a grid, a big live preview, and Wear it. Nothing is saved
     before Wear it.
   - The Shop's Chef tab (shopTab 4): the same grid with every item, coins only. Tap to try it on, Buy, Wear it.
   - One table (WARD) holds every item, its slot, price and unlock. Free starters are always owned; bought ones are
     kept in the chef's save (save.ward, a list of ids), so Save & Sync carries them; the prestige pieces are earned by
     their set's feat (PRESTIGE in v_boutique.js), never bought. Owned items stay owned.
   - What the chef wears lives on the chef's profile (wh, wf, wb, wn, wo, wc, wi, wk and col), next to the old hat,
     pattern and apron numbers, which old saves map across (lookOf) and Wear it keeps up to date when they fit.
   - Art hangs off anchor points (chefAnchors: head centre and radius, eye line, cheeks, neck, hand), not today's
     face, so the pieces fit the redrawn animals too. Kitchens draw the chef from a cached sprite (chefFace) with no
     soft shadows.
   ===================================================================== */
// [id, slot, name, price, unlock]. unlock: { lv } Chef Level, { st, how } a sticker, { pre } a prestige set's feat (earned).
// Keep ids stable: saves and Save & Sync store them. Append new items at the end of their slot.
const WARD = [
  // hats (the first five are today's, free)
  ['toque', 'hat', 'Chef hat', 0], ['beanie', 'hat', 'Beanie', 0], ['bow', 'hat', 'Bow', 0], ['flower', 'hat', 'Flower', 0], ['nohat', 'hat', 'No hat', 0],
  ['partyhat', 'hat', 'Party hat', 300], ['nightcap', 'hat', 'Nightcap', 400], ['sunhat', 'hat', 'Sun hat', 450], ['hearts', 'hat', 'Heart boppers', 500],
  ['flowercrown', 'hat', 'Flower crown', 600], ['phones', 'hat', 'Headphones', 800], ['witch', 'hat', 'Witch hat', 900], ['santa', 'hat', 'Santa hat', 900],
  ['beret', 'hat', 'Beret', 750, { st: 'critic', how: 'Serve a food critic' }], ['crown', 'hat', 'Gold crown', 2500, { lv: 30 }],
  ['tiara', 'hat', 'Crystal tiara', 0, { pre: 'crystal' }],
  // face, and the blush on the cheeks
  ['noface', 'face', 'Nothing', 0], ['glasses', 'face', 'Glasses', 0], ['shades', 'face', 'Sunglasses', 250], ['starcheek', 'face', 'Star sticker', 200],
  ['heartcheek', 'face', 'Heart sticker', 200], ['pinkspecs', 'face', 'Pink specs', 350], ['diamondspecs', 'face', 'Diamond specs', 0, { pre: 'diamond' }],
  ['blushPink', 'blush', 'Pink blush', 0, null, '#ff7896'], ['blushPeach', 'blush', 'Peach blush', 150, null, '#ff9a5a'],
  ['blushCoral', 'blush', 'Coral blush', 200, null, '#ff5a5a'], ['blushLilac', 'blush', 'Lilac blush', 250, null, '#b46ae6'],
  // neck
  ['noneck', 'neck', 'Nothing', 0], ['bowtie', 'neck', 'Bow tie', 200], ['scarf', 'neck', 'Scarf', 300], ['bandana', 'neck', 'Bandana', 350],
  ['pearls', 'neck', 'Necklace', 600], ['medal', 'neck', 'Gold medal', 1200, { lv: 15 }], ['platmedal', 'neck', 'Platinum medal', 0, { pre: 'platinum' }],
  // outfit (an apron in today's three looks, more patterns, then whole outfits), in the fabric colour
  ['apron', 'body', 'Apron', 0], ['stripes', 'body', 'Striped apron', 0], ['dots', 'body', 'Dotty apron', 0], ['heartapron', 'body', 'Heart apron', 300],
  ['gingham', 'body', 'Picnic apron', 450], ['starapron', 'body', 'Star apron', 600], ['sweater', 'body', 'Sweater', 750], ['overalls', 'body', 'Overalls', 900],
  ['coat', 'body', 'Chef coat', 1200],
  // colours: fabric (today's five first, in their old order) and fur or feathers
  ['fab0', 'fab', 'Pink fabric', 0, null, '#ee7085'], ['fab1', 'fab', 'Mint fabric', 0, null, '#4abfa1'], ['fab2', 'fab', 'Blue fabric', 0, null, '#689eea'],
  ['fab3', 'fab', 'Orange fabric', 0, null, '#ffaf48'], ['fab4', 'fab', 'Lilac fabric', 0, null, '#b990ec'], ['fabRed', 'fab', 'Red fabric', 150, null, '#e4505e'],
  ['fabSun', 'fab', 'Sunny fabric', 150, null, '#f4c22e'], ['fabTeal', 'fab', 'Teal fabric', 200, null, '#2a9d96'], ['fabCocoa', 'fab', 'Cocoa fabric', 200, null, '#9a6a4a'],
  ['fabNavy', 'fab', 'Navy fabric', 250, null, '#4a5a9a'], ['fabGold', 'fab', 'Gold fabric', 2000, { lv: 25 }, '#e3a91c'],
  ['fur0', 'fur', 'Fur', 0], ['fur1', 'fur', 'Fur', 0], ['furPink', 'fur', 'Pink fur', 0, null, '#ffbfcf'], ['furBlue', 'fur', 'Blue fur', 0, null, '#b4deef'],
  ['furLilac', 'fur', 'Lilac fur', 0, null, '#d2b4fa'], ['furMint', 'fur', 'Mint fur', 300, null, '#bfeedd'], ['furPeach', 'fur', 'Peach fur', 300, null, '#ffd2b0'],
  ['furSilver', 'fur', 'Starry fur', 1500, { lv: 20 }, '#dde4f0'],
  // something to hold
  ['nohold', 'held', 'Nothing', 0], ['whisk', 'held', 'Whisk', 0], ['spoon', 'held', 'Spoon', 150], ['lollipop', 'held', 'Lollipop', 300],
  ['flowerheld', 'held', 'Flower', 300], ['balloon', 'held', 'Balloon', 500], ['goldwhisk', 'held', 'Gold whisk', 1500, { st: 'chal_25', how: 'Serve 25 in a Chef Challenge' }],
  // the chef card's background
  ['cardPlain', 'card', 'Plain card', 0], ['cardDots', 'card', 'Dots', 200], ['cardStripes', 'card', 'Stripes', 200], ['cardHearts', 'card', 'Hearts', 400],
  ['cardStars', 'card', 'Night sky', 400], ['cardSky', 'card', 'Clouds', 600], ['cardRainbow', 'card', 'Rainbow', 900, { st: 'smiles_250', how: 'Serve 250 customers' }],
  ['cardGold', 'card', 'Gold frame', 2500, { lv: 33 }]
].map(([id, slot, name, price, gate, col]) => ({ id, slot, name, price, gate: gate || null, col: col || null }));
const WARD_BY = Object.fromEntries(WARD.map(it => [it.id, it]));
// where each slot is kept on the chef's profile (col: the fur colour, as before)
const WARD_KEY = { hat: 'wh', face: 'wf', blush: 'wb', neck: 'wn', body: 'wo', fab: 'wc', fur: 'col', held: 'wi', card: 'wk' };
const WARD_TABS = [
  { id: 'hat', name: 'Hats', slots: ['hat'], col: '#ff8fb3' }, { id: 'face', name: 'Face', slots: ['face', 'blush'], col: '#ffb03a' },
  { id: 'neck', name: 'Neck', slots: ['neck'], col: '#3fb59a' }, { id: 'body', name: 'Outfit', slots: ['body'], col: '#7a96e6' },
  { id: 'colour', name: 'Colours', slots: ['fab', 'fur'], col: '#a77ee0' }, { id: 'held', name: 'Hold', slots: ['held'], col: '#ef9a2a' },
  { id: 'card', name: 'Card', slots: ['card'], col: '#4fb86a' }];
const OLD_HAT = ['toque', 'beanie', 'bow', 'flower', 'nohat'], OLD_BODY = ['apron', 'stripes', 'dots'];
const kindOf = k => KINDS.find(q => q.kind === k) || KINDS[0];
// a fur item's colour for this animal (the first two are the animal's own)
const wardCol = (it, kind) => (it.id === 'fur0' ? kindOf(kind).cols[0] : it.id === 'fur1' ? kindOf(kind).cols[1] : it.col);
const goodHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
// The chef's whole look, from the profile. Old saves (hat, pattern and apron numbers only) map across.
function lookOf(pr) {
  pr = pr || {};
  const pick = (slot, v, def) => (WARD_BY[v] && WARD_BY[v].slot === slot ? v : def);
  const kind = kindOf(pr.kind).kind;
  return {
    kind, col: goodHex(pr.col) ? pr.col : kindOf(kind).cols[0],
    hat: pick('hat', pr.wh, OLD_HAT[pr.hat | 0] || 'toque'), face: pick('face', pr.wf, 'noface'), blush: pick('blush', pr.wb, 'blushPink'),
    neck: pick('neck', pr.wn, 'noneck'), body: pick('body', pr.wo, OLD_BODY[pr.pattern | 0] || 'apron'), fab: pick('fab', pr.wc, 'fab' + (boardNumber(pr.apron, 4) ? pr.apron : 0)),
    held: pick('held', pr.wi, 'nohold'), card: pick('card', pr.wk, 'cardPlain')
  };
}
// the profile fields for a look (and the old numbers when the item is one of today's, for an older game reading a synced look)
function lookFields(L) {
  const o = { col: L.col }; for (const s in WARD_KEY) if (s !== 'fur') o[WARD_KEY[s]] = L[s];
  const h = OLD_HAT.indexOf(L.hat), b = OLD_BODY.indexOf(L.body), f = /^fab[0-4]$/.test(L.fab) ? +L.fab[3] : -1;
  if (h >= 0) o.hat = h; if (b >= 0) o.pattern = b; if (f >= 0) o.apron = f;
  return o;
}
const wardFur = L => WARD.find(it => it.slot === 'fur' && wardCol(it, L.kind) === L.col);
// what slot an item fills in a look, and whether the look is wearing it
const wearsIt = (L, it) => (it.slot === 'fur' ? wardCol(it, L.kind) === L.col : L[it.slot] === it.id);
function putOn(L, it) { if (it.slot === 'fur') L.col = wardCol(it, L.kind); else L[it.slot] = it.id; }

/* ---- owning and unlocking ---- */
const wardList = (s = save) => (Array.isArray(s.ward) ? s.ward.filter(id => typeof id === 'string' && WARD_BY[id]) : []);
const wardSet = it => PRESTIGE && collections.find(c => c.icon === it.gate.pre);
const wardEarned = it => { const c = wardSet(it); try { return !!c && prestigeDone(c); } catch (e) { return false; } };
function wardOwns(it) {
  if (!it) return false;
  if (!it.price && !it.gate) return true; // a free starter
  return wardList().includes(it.id) || (!!it.gate?.pre && wardEarned(it));
}
// can it be bought now (its Chef Level reached or its sticker won)?
function wardOpen(it) {
  const g = it.gate; if (!g) return true;
  if (g.lv) return chefLevel() >= g.lv;
  if (g.st) return !!save.stickers?.[g.st];
  return false;
}
// Kids mode: the prestige pieces stay hidden unless already earned (a kids chef can't play Hard, and many stickers sit
// outside Kids mode), as the prestige decor sets are. Level unlocks use Kids mode's own scale (lvStars).
const wardShown = it => !(it.gate?.pre && isKids() && !wardOwns(it));
function wardLockText(it) {
  const g = it.gate; if (!g) return '';
  if (g.lv) return 'Opens at Lv ' + g.lv;
  if (g.st) return g.how;
  const c = wardSet(it); return c ? 'Open the ' + c.name + ' set' : 'Earned, never sold';
}
// A prestige piece is kept in the save the first time it's seen earned, so it stays owned.
function wardKeepEarned() {
  const add = WARD.filter(it => it.gate?.pre && !wardList().includes(it.id) && wardEarned(it)).map(it => it.id);
  if (add.length) { save.ward = [...wardList(), ...add]; persist(); }
}
function wardBuy(it) {
  if (wardOwns(it) || !it.price || !wardOpen(it) || save.coins < it.price) return false;
  const next = { ...save, coins: save.coins - it.price, ward: [...wardList(), it.id] };
  if (!Number.isSafeInteger(next.coins) || next.coins < 0) return false;
  if (!writeVerified(SAVE_KEY, next)) { saveNotice(false); return false; }
  save = next; return true;
}

/* ---- anchors: where the pieces hang, in head radii from the head's centre ---- */
function chefAnchors(kind) {
  const frog = kind === 'frog', my = -0.08 + ({ bear: 0.32, chick: 0.24, frog: 0.18, hedgehog: 0.26, cat: 0.27, panda: 0.3, fox: 0.3, penguin: 0.24 }[kind] ?? 0.22);
  return {
    head: { x: 0, y: frog ? -0.12 : 0, r: frog ? 1.04 : 1 }, // frogs' eyes sit on top: the hat goes above them
    eye: { y: frog ? -0.84 : -0.14, dx: frog ? 0.45 : 0.3, lens: frog ? 0.3 : kind === 'panda' ? 0.24 : 0.2 },
    cheek: { dx: (frog ? 0.45 : 0.3) + 0.2, y: my - 0.03 },
    neck: { y: 0.66, w: 0.66 }, hand: { x: 0.8, y: 0.86 }
  };
}
// the critter's own gentle breathing, so a piece on the head moves with it (drawCritter, arr 0)
function breatheFrame(x, y, r) { const b = S().reduceMotion ? 1 : 1 + Math.sin(T * 2.2) * 0.018; ctx.translate(x, y + r); ctx.scale(1 / b, b); ctx.translate(0, -r); }

/* ---- the pieces ---- */
function wardHat(id, A, r) {
  const R = A.head.r * r;
  ctx.save(); ctx.translate(A.head.x * r, A.head.y * r);
  if (id === 'toque') { ctx.save(); ctx.translate(R * 0.08, -R * 0.82); ctx.rotate(0.12); [[-0.22, -0.2, 0.2], [0, -0.3, 0.24], [0.22, -0.2, 0.2]].forEach(([a, b, q]) => circ(a * R, b * R, q * R, '#ffffff', 3, '#b8a49a')); rr(-R * 0.32, -R * 0.18, R * 0.64, R * 0.26, 6); fs('#ffffff', 3, '#b8a49a'); ctx.restore(); }
  else if (id === 'beanie') { ctx.beginPath(); ctx.arc(0, -R * 0.58, R * 0.62, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); fs(glow(0, -R * 0.8, R * 0.6, '#6fb4ff'), 4, '#2a5a9a'); rr(-R * 0.62, -R * 0.66, R * 1.24, R * 0.18, R * 0.09); fs('#4f94e0', 3.5, '#2a5a9a'); circ(0, -R * 1.22, R * 0.12, '#ffffff', 3, '#2a5a9a'); }
  else if (id === 'bow') { ctx.save(); ctx.translate(R * 0.55, -R * 0.62); ctx.scale(R / 64, R / 64); ctx.rotate(0.3); ell(-12, 0, 13, 9, '#ff5a8a', 3, '#9a1a4a'); ell(12, 0, 13, 9, '#ff5a8a', 3, '#9a1a4a'); circ(0, 0, 6, '#ff8fb0', 3, '#9a1a4a'); ctx.restore(); }
  else if (id === 'flower') { ctx.save(); ctx.translate(-R * 0.6, -R * 0.62); ctx.scale(R / 64, R / 64); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(Math.cos(a) * 8, Math.sin(a) * 8, 7, '#ffd34d', 2.5, '#a8800a'); } circ(0, 0, 5, '#ff7a3a', 2, '#a84a0a'); ctx.restore(); }
  else if (id === 'santa') { ctx.save(); ctx.translate(0, -R * 0.7); ctx.beginPath(); ctx.moveTo(-R * 0.55, 0); ctx.quadraticCurveTo(-R * 0.1, -R * 0.75, R * 0.45, -R * 0.62); ctx.quadraticCurveTo(R * 0.35, -R * 0.3, R * 0.55, 0); ctx.closePath(); fs(glow(0, -R * 0.3, R * 0.6, '#ff3a4a'), 3.5, '#8a1428'); rr(-R * 0.62, -R * 0.08, R * 1.24, R * 0.22, R * 0.11); fs('#ffffff', 3, '#b8c4d0'); circ(R * 0.5, -R * 0.62, R * 0.13, '#ffffff', 3, '#b8c4d0'); ctx.restore(); }
  else if (id === 'phones') { ctx.beginPath(); ctx.arc(0, -R * 0.2, R * 0.86, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = R * 0.1; ctx.strokeStyle = '#5a6ad8'; ctx.lineCap = 'round'; ctx.stroke(); for (const sg of [-1, 1]) { rr(sg * R * 0.86 - R * 0.13, -R * 0.42, R * 0.26, R * 0.38, R * 0.1); fs(glow(sg * R * 0.86, -R * 0.3, R * 0.2, '#7a8af0'), 3, '#2a3a9a'); } }
  else if (id === 'beret') { ctx.save(); ctx.translate(-R * 0.1, -R * 0.8); ctx.rotate(-0.25); ell(0, 0, R * 0.58, R * 0.2, glow(0, -4, R * 0.5, '#e4505e'), 3, '#7a1a2a'); circ(0, -R * 0.18, R * 0.06, '#e4505e', 2.5, '#7a1a2a'); ctx.restore(); }
  else if (id === 'crown' || id === 'tiara') {
    const gold = id === 'crown', fill = gold ? '#ffd23d' : '#e6c8ff', edge = gold ? '#9a6a0a' : '#7a4aa8';
    ctx.save(); ctx.translate(0, -R * 0.9);
    ctx.beginPath(); ctx.moveTo(-R * 0.36, 0); ctx.lineTo(-R * 0.4, -R * 0.34); ctx.lineTo(-R * 0.18, -R * 0.16); ctx.lineTo(0, -R * 0.44); ctx.lineTo(R * 0.18, -R * 0.16); ctx.lineTo(R * 0.4, -R * 0.34); ctx.lineTo(R * 0.36, 0); ctx.closePath();
    fs(glow(0, -R * 0.2, R * 0.4, fill), 3, edge);
    if (gold) circ(0, -R * 0.08, R * 0.06, '#ff5a7a', 2, '#9a1a3a');
    else { ctx.save(); ctx.translate(0, -R * 0.12); ctx.rotate(Math.PI / 4); rr(-R * 0.07, -R * 0.07, R * 0.14, R * 0.14, 2); fs('#7fe0f0', 2, '#2a7a9a'); ctx.restore(); for (const sg of [-1, 1]) circ(sg * R * 0.24, -R * 0.06, R * 0.04, '#ffffff', 1.5, edge); }
    ctx.restore(); }
  else if (id !== 'nohat') seasonAcc(id, R); // party hat, nightcap, sun hat, flower crown, witch hat, heart boppers
  ctx.restore();
}
function wardFace(id, A, r) {
  const e = A.eye, y = e.y * r, dx = e.dx * r, L = e.lens * r;
  if (id === 'glasses' || id === 'pinkspecs') { const c = id === 'glasses' ? '#3a3a5a' : '#e0508a'; for (const sg of [-1, 1]) circ(sg * dx, y, L, hexA(id === 'glasses' ? '#ffffff' : '#ffd0e4', 0.18), Math.max(2.5, r * 0.055), c); line(-dx + L, y - L * 0.1, dx - L, y - L * 0.1, Math.max(2.5, r * 0.055), c); }
  else if (id === 'shades') { for (const sg of [-1, 1]) { rr(sg * dx - L, y - L * 0.6, 2 * L, L * 1.2, L * 0.5); fs('#2a2a3a', Math.max(2, r * 0.05), '#1a1a24'); ell(sg * dx - L * 0.4, y - L * 0.25, L * 0.32, L * 0.14, 'rgba(255,255,255,.5)', 0); } line(-dx + L, y - L * 0.2, dx - L, y - L * 0.2, Math.max(2.5, r * 0.055), '#1a1a24'); }
  else if (id === 'diamondspecs') { for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * dx, y); ctx.beginPath(); ctx.moveTo(0, -L * 1.05); ctx.lineTo(L * 1.1, 0); ctx.lineTo(0, L * 1.05); ctx.lineTo(-L * 1.1, 0); ctx.closePath(); fs(hexA('#8fdcff', 0.55), Math.max(2.5, r * 0.055), '#2a7ab0'); ell(-L * 0.35, -L * 0.3, L * 0.3, L * 0.12, 'rgba(255,255,255,.75)', 0); ctx.restore(); } line(-dx + L * 1.1, y, dx - L * 1.1, y, Math.max(2.5, r * 0.055), '#2a7ab0'); starPath(dx + L * 1.1, y - L * 1.1, r * 0.07, 4, 0.35); fs('#ffffff', 1.5, '#2a7ab0'); }
  else if (id === 'starcheek') { starPath(A.cheek.dx * r, A.cheek.y * r, r * 0.12, 5, 0.48); fs('#ffd23d', Math.max(1.5, r * 0.035), '#a8760a'); }
  else if (id === 'heartcheek') { ctx.save(); ctx.translate(A.cheek.dx * r, A.cheek.y * r - r * 0.02); heartPath(0, 0, r * 0.11); fs('#ff6f93', Math.max(1.5, r * 0.035), '#a8284a'); ctx.restore(); }
}
function wardNeck(id, A, r) {
  const y = A.neck.y * r, w = A.neck.w * r, lw = Math.max(2, r * 0.05);
  if (id === 'scarf') { ctx.beginPath(); ctx.ellipse(0, y, w, r * 0.17, 0, 0, TAU); fs(glow(0, y - r * 0.04, w * 0.9, '#ff6a6a'), lw, '#9a1a2a'); for (let i = -2; i <= 2; i++) line(i * w / 3, y - r * 0.14, i * w / 3, y + r * 0.14, lw * 0.8, 'rgba(255,255,255,.55)'); rr(w * 0.42, y, r * 0.2, r * 0.36, r * 0.08); fs('#ff6a6a', lw, '#9a1a2a'); }
  else if (id === 'bowtie') { ctx.save(); ctx.translate(0, y); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sg * r * 0.26, -r * 0.14); ctx.quadraticCurveTo(sg * r * 0.3, 0, sg * r * 0.26, r * 0.14); ctx.closePath(); fs(glow(sg * r * 0.12, -r * 0.04, r * 0.2, '#ff6f93'), lw, '#9a2a5a'); } circ(0, 0, r * 0.07, '#ff9ab5', lw, '#9a2a5a'); ctx.restore(); }
  else if (id === 'bandana') { ctx.beginPath(); ctx.moveTo(-w * 0.78, y - r * 0.06); ctx.quadraticCurveTo(0, y + r * 0.06, w * 0.78, y - r * 0.06); ctx.lineTo(0, y + r * 0.42); ctx.closePath(); fs(glow(0, y + r * 0.1, r * 0.4, '#4a8ad8'), lw, '#1e4a8a'); for (const [a, b] of [[-0.24, 0.06], [0.24, 0.06], [0, 0.2]]) circ(a * r, y + b * r, r * 0.04, '#ffffff', 0); }
  else if (id === 'pearls') { for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.12 + i * 0.095); circ(Math.cos(a) * w * 0.78, y - r * 0.12 + Math.sin(a) * r * 0.2, r * 0.065, glow(Math.cos(a) * w * 0.78, y - r * 0.12 + Math.sin(a) * r * 0.2, r * 0.07, '#fff8f0'), Math.max(1.5, lw * 0.6), '#b8a49a'); } }
  else if (id === 'medal' || id === 'platmedal') {
    const gold = id === 'medal', disc = gold ? '#ffd23d' : '#dfe6f0', edge = gold ? '#9a6a0a' : '#5a6a84';
    ctx.beginPath(); ctx.moveTo(-r * 0.26, y - r * 0.12); ctx.lineTo(0, y + r * 0.16); ctx.lineTo(r * 0.26, y - r * 0.12); ctx.lineWidth = r * 0.1; ctx.strokeStyle = gold ? '#4a8ad8' : '#8f6fe0'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    circ(0, y + r * 0.26, r * 0.15, glow(0, y + r * 0.22, r * 0.16, disc), lw, edge);
    if (gold) { starPath(0, y + r * 0.26, r * 0.08, 5, 0.5); fs('#fff3b0', 0); }
    else { ctx.save(); ctx.translate(0, y + r * 0.26); ctx.rotate(Math.PI / 4); rr(-r * 0.055, -r * 0.055, r * 0.11, r * 0.11, 2); fs('#8fdcff', 1.5, '#2a7ab0'); ctx.restore(); }
  }
}
// The outfit, in the old apron's units (r / 60), below the head.
function wardBody(id, fabId, r) {
  const tint = WARD_BY[fabId]?.col || '#ee7085', edge = shade(tint, -0.5), lite = shade(tint, 0.22);
  ctx.save(); ctx.scale(r / 60, r / 60);
  const apronPath = () => { ctx.beginPath(); ctx.moveTo(-31, 39); ctx.quadraticCurveTo(0, 54, 31, 39); ctx.lineTo(39, 73); ctx.quadraticCurveTo(0, 87, -39, 73); ctx.closePath(); };
  const inside = (path, fn) => { ctx.save(); path(); ctx.clip(); fn(); ctx.restore(); };
  if (id === 'sweater') {
    const path = () => { ctx.beginPath(); ctx.moveTo(-40, 42); ctx.quadraticCurveTo(0, 30, 40, 42); ctx.quadraticCurveTo(50, 64, 44, 86); ctx.quadraticCurveTo(0, 94, -44, 86); ctx.quadraticCurveTo(-50, 64, -40, 42); ctx.closePath(); };
    path(); fs(glow(-8, 52, 56, tint), 3.5, edge);
    inside(path, () => { for (let x = -40; x <= 40; x += 12) for (let y = 52; y < 82; y += 12) { ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y + 4); ctx.lineTo(x + 4, y); ctx.lineWidth = 2.2; ctx.strokeStyle = hexA('#ffffff', 0.45); ctx.stroke(); } rr(-50, 80, 100, 14, 4); fs(lite, 0); for (let x = -44; x <= 44; x += 6) line(x, 81, x, 92, 1.6, hexA(edge, 0.45)); });
    path(); fs(null, 3.5, edge);
    ctx.beginPath(); ctx.moveTo(-22, 38); ctx.quadraticCurveTo(0, 50, 22, 38); ctx.lineWidth = 6; ctx.strokeStyle = lite; ctx.stroke();
  } else if (id === 'overalls') {
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 30, 38); ctx.lineTo(sg * 18, 52); ctx.lineWidth = 8; ctx.strokeStyle = edge; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = tint; ctx.stroke(); }
    rr(-24, 48, 48, 26, 8); fs(glow(-6, 54, 36, tint), 3.5, edge);
    rr(-40, 68, 80, 20, 9); fs(glow(-8, 72, 50, tint), 3.5, edge); line(0, 74, 0, 88, 2.5, edge);
    rr(-11, 54, 22, 13, 4); fs(lite, 2, edge);
    for (const sg of [-1, 1]) circ(sg * 17, 53, 3.6, '#ffd23d', 2, '#9a6a0a');
  } else if (id === 'coat') {
    const path = () => { ctx.beginPath(); ctx.moveTo(-38, 42); ctx.quadraticCurveTo(0, 32, 38, 42); ctx.quadraticCurveTo(46, 66, 42, 88); ctx.quadraticCurveTo(0, 94, -42, 88); ctx.quadraticCurveTo(-46, 66, -38, 42); ctx.closePath(); };
    path(); fs(glow(-8, 52, 56, '#ffffff'), 3.5, '#a89a92');
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 26, 38); ctx.lineTo(sg * 4, 46); ctx.lineTo(sg * 10, 56); ctx.closePath(); fs(tint, 2.5, edge); }
    for (const sg of [-1, 1]) for (const y of [58, 70, 82]) circ(sg * 11, y, 3.6, tint, 2, edge);
  } else {
    apronPath(); fs(glow(0, 41, 47, tint), 3.5, edge);
    for (const dir of [-1, 1]) line(dir * 26, 38, dir * 26, 45, 7, edge);
    inside(apronPath, () => {
      if (id === 'stripes') for (let i = -2; i <= 2; i++) line(i * 12, 49, i * 14, 71, 4, 'rgba(255,255,255,.55)');
      if (id === 'dots') for (const y of [51, 66]) for (let i = -2; i <= 2; i++) circ(i * 13, y, 3, '#fff6de', 0);
      if (id === 'heartapron') for (const [x, y] of [[-24, 50], [24, 50], [-28, 70], [28, 70], [0, 80]]) { ctx.save(); ctx.translate(x, y); heartPath(0, 0, 8); fs('rgba(255,255,255,.6)', 0); ctx.restore(); }
      if (id === 'gingham') { ctx.globalAlpha = 0.3; for (let x = -44; x < 44; x += 10) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 36, 5, 56); } for (let y = 40; y < 92; y += 10) { ctx.fillStyle = '#ffffff'; ctx.fillRect(-44, y, 88, 5); } ctx.globalAlpha = 1; }
      if (id === 'starapron') for (const [x, y] of [[-24, 52], [24, 52], [-26, 72], [26, 72]]) { starPath(x, y, 6, 5, 0.5); fs('#fff3b0', 0); }
    });
    rr(-15, 53, 30, 20, 7); fs(lite, 2, edge); heartIcon(0, 62, 6, true);
  }
  ctx.restore();
}
function wardHeld(id, A, L, r) {
  if (id === 'nohold') return;
  const hx = A.hand.x * r, hy = A.hand.y * r, lw = Math.max(2, r * 0.045);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.35);
  if (id === 'whisk' || id === 'goldwhisk') {
    const metal = id === 'whisk' ? '#c8d4de' : '#ffd23d', edge = id === 'whisk' ? '#5a6a7a' : '#9a6a0a';
    rr(-r * 0.05, -r * 0.08, r * 0.1, r * 0.28, r * 0.05); fs(id === 'whisk' ? '#ff8fb3' : '#fff1a6', lw, edge);
    for (const k of [-1, -0.35, 0.35, 1]) { ctx.beginPath(); ctx.moveTo(0, -r * 0.08); ctx.bezierCurveTo(k * r * 0.2, -r * 0.3, k * r * 0.14, -r * 0.6, 0, -r * 0.62); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = edge; ctx.stroke(); ctx.lineWidth = lw * 0.45; ctx.strokeStyle = metal; ctx.stroke(); }
  } else if (id === 'spoon') { rr(-r * 0.04, -r * 0.3, r * 0.08, r * 0.46, r * 0.04); fs('#e8b884', lw, '#8a5a2a'); ell(0, -r * 0.42, r * 0.11, r * 0.15, glow(-r * 0.03, -r * 0.46, r * 0.12, '#f2c894'), lw, '#8a5a2a'); }
  else if (id === 'lollipop') { line(0, r * 0.16, 0, -r * 0.3, lw * 1.6, '#8a6a5a'); line(0, r * 0.16, 0, -r * 0.3, lw * 0.8, '#ffffff'); circ(0, -r * 0.44, r * 0.2, '#ff8fb3', lw, '#a8284a'); ctx.beginPath(); for (let a = 0; a < 9; a += 0.25) ctx.lineTo(Math.cos(a) * a * r * 0.022, -r * 0.44 + Math.sin(a) * a * r * 0.022); ctx.lineWidth = lw; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  else if (id === 'flowerheld') { line(0, r * 0.16, 0, -r * 0.3, lw * 1.4, '#3f8a3a'); leafPath(r * 0.08, -r * 0.08, r * 0.14, 0.9); fs('#6fc25c', lw * 0.7, '#2f7a2a'); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(Math.cos(a) * r * 0.12, -r * 0.42 + Math.sin(a) * r * 0.12, r * 0.1, '#ff8fb3', lw * 0.8, '#a8284a'); } circ(0, -r * 0.42, r * 0.07, '#ffd23d', lw * 0.8, '#a8760a'); }
  else if (id === 'balloon') { ctx.beginPath(); ctx.moveTo(0, r * 0.1); ctx.quadraticCurveTo(r * 0.12, -r * 0.3, 0, -r * 0.62); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = '#8a6a5a'; ctx.stroke(); ell(0, -r * 0.86, r * 0.22, r * 0.27, glow(-r * 0.06, -r * 0.94, r * 0.26, '#7fd6c2'), lw, '#2a7a6a'); ell(-r * 0.08, -r * 0.95, r * 0.06, r * 0.04, 'rgba(255,255,255,.7)', 0); }
  ctx.restore();
  // the paw holding it, in the chef's fur colour
  ell(hx, hy + r * 0.08, r * 0.16, r * 0.11, glow(hx, hy + r * 0.05, r * 0.17, L.col), lw, shade(L.col, -0.52));
}
const wardBlush = L => WARD_BY[L.blush]?.col || '#ff7896';
// The chef: the head with its hat, face and blush, and (full) the outfit, neck piece and something held. look: a lookOf().
function drawChefLook(L, x, y, r, o = {}) {
  const A = chefAnchors(L.kind), full = o.full !== false;
  drawCritter({ kind: L.kind, col: L.col, acc: 'none', mood: o.mood || 'happy', arr: 0, blink: o.blink || 0, blush: wardBlush(L) }, x, y, r);
  ctx.save(); ctx.translate(x, y);
  if (full) wardBody(L.body, L.fab, r);
  wardNeck(L.neck, A, r);
  ctx.restore();
  ctx.save(); breatheFrame(x, y, r); wardFace(L.face, A, r); if (!o.noHat) wardHat(L.hat, A, r); ctx.restore();
  if (full) { ctx.save(); ctx.translate(x, y); wardHeld(L.held, A, L, r); ctx.restore(); }
}
// The old helper keeps its name and arguments (couture, Save & Sync and the account page call it).
function dressedChef(pr, x, y, r) { drawChefLook(lookOf(pr), x, y, r, { noHat: pr.capOn }); }
// The head only (the title's chef button): no outfit below the button's circle.
function chefHead(pr, x, y, r, mood) { drawChefLook(lookOf(pr), x, y, r, { full: false, mood }); }
// Kitchens: the playing chef's head from a cached sprite, so a shift draws no critter or pieces every frame.
function chefFace(pr, x, y, r, mood = 'happy') {
  const L = lookOf(pr), key = 'chefFace|' + [L.kind, L.col, L.hat, L.face, L.blush, L.neck, mood, r].join('|');
  blit(sprite(key, r * 3.2, r * 3.4, (cx, cy) => { const T0 = T; T = 0; try { drawChefLook(L, cx, cy + r * 0.2, r, { full: false, mood }); } finally { T = T0; } }), x, y - r * 0.2, r * 3.2, r * 3.4);
}
// The chef card's background.
function wardCard(id, x, y, w, h, rad = 24) {
  const bg = { cardPlain: '#ffe2c9', cardDots: '#ffe3ee', cardStripes: '#e2f2ff', cardHearts: '#ffe4ec', cardStars: '#34407a', cardSky: '#cdebff', cardRainbow: '#fff6e8', cardGold: '#fff1c4' }[id] || '#ffe2c9';
  ctx.save(); rr(x, y, w, h, rad); fs(id === 'cardSky' ? vgrad(y, y + h, '#a9dcff', '#eef8ff') : bg, 0); rr(x, y, w, h, rad); ctx.clip();
  const cx = x + w / 2;
  if (id === 'cardDots') for (let j = 0; j * 28 < h + 28; j++) for (let i = 0; i * 28 < w + 28; i++) circ(x + i * 28 + (j % 2) * 14, y + j * 28, 5, '#ffffff', 0);
  if (id === 'cardStripes') for (let i = 0; i * 32 < w + 32; i++) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + i * 32, y, 14, h); }
  if (id === 'cardHearts') for (let j = 0; j * 44 < h + 44; j++) for (let i = 0; i * 44 < w + 44; i++) { ctx.save(); ctx.translate(x + 14 + i * 44 + (j % 2) * 22, y + 16 + j * 44); heartPath(0, 0, 12); fs('#ffc4d6', 0); ctx.restore(); }
  if (id === 'cardStars') for (let i = 0; i < 18; i++) { const sx = x + ((i * 53) % w), sy = y + ((i * 37 + (i * i) % 23) % h); starPath(sx, sy, 3 + (i % 3) * 2, 5, 0.45); fs('#ffe066', 0); }
  if (id === 'cardSky') for (const [a, b, k] of [[0.2, 0.18, 1], [0.78, 0.3, 0.8], [0.3, 0.78, 0.9], [0.86, 0.86, 0.7]]) { const px = x + a * w, py = y + b * h; for (const [ox, oy, q] of [[-16, 4, 14], [0, -4, 18], [16, 4, 13]]) circ(px + ox * k, py + oy * k, q * k, 'rgba(255,255,255,.95)', 0); }
  if (id === 'cardRainbow') ['#ff8a8a', '#ffc05a', '#ffe36a', '#8fdc8f', '#7fc4ff', '#b99af0'].forEach((c, i) => { ctx.beginPath(); ctx.arc(cx, y + h * 0.62, Math.max(1, w * (0.62 - i * 0.075)), Math.PI, TAU); ctx.lineWidth = w * 0.075; ctx.strokeStyle = hexA(c, 0.55); ctx.stroke(); });
  ctx.restore();
  if (id === 'cardGold') { rr(x + 6, y + 6, w - 12, h - 12, rad - 4); fs(null, 8, '#e3a91c'); rr(x + 6, y + 6, w - 12, h - 12, rad - 4); fs(null, 2.5, '#9a6a0a'); for (const [a, b] of [[x + 20, y + 20], [x + w - 20, y + 20], [x + 20, y + h - 20], [x + w - 20, y + h - 20]]) { starPath(a, b, 9, 5, 0.5); fs('#ffd23d', 2, '#9a6a0a'); } }
  else stitch(x + 8, y + 8, w - 16, h - 16, rad - 6, id === 'cardStars' ? 'rgba(255,255,255,.35)' : 'rgba(201,139,106,.4)');
}

/* ---- the grid: shared by the wardrobe and the Shop's Chef tab ---- */
const WD = { tab: 0, page: 0, draft: null, sel: null, mode: '', chef: -1 };
function wardReset(mode) { Object.assign(WD, { page: 0, draft: lookOf(PROF.list[PROF.cur]), sel: null, mode, chef: PROF.cur }); wardKeepEarned(); }
const wardEnsure = mode => { if (WD.mode !== mode || WD.chef !== PROF.cur || !WD.draft) wardReset(mode); };
// The tabs: 7 across, 120 wide, SP.m apart, under the header (and under the Back button where it reaches lower).
const WT_W = 120, WT_N = WARD_TABS.length, WT_ROW = WT_N * WT_W + (WT_N - 1) * SP.m;
function wardTop() { const x0 = rowLeft(WT_ROW, HDR.row2); return x0 + WT_ROW <= hdrRight() ? { top: HDR.row2, x0 } : { top: Math.ceil(backBox().b + SP.m), x0: 500 - WT_ROW / 2 }; }
const wardTabX = i => wardTop().x0 + i * (WT_W + SP.m) + WT_W / 2;
const wardTabY = () => wardTop().top + 44;
// below the tabs: the preview card on the left, the item grid on the right, down to 16 CSS px inside the safe area
const wardBot = () => Math.min(608, Math.floor((H - safe.b - HUD_M - OY) / SC));
const wardBox = () => { const t = wardTop().top + 88 + SP.m, b = wardBot(); return { t, b, px: 500 - WT_ROW / 2, pw: 272, gx: 500 - WT_ROW / 2 + 272 + SP.m, gw: WT_ROW - 272 - SP.m }; };
const WG_COLS = 4, WG_ROWS = 3;
function wardItems(mode) {
  const tab = WARD_TABS[WD.tab], list = WARD.filter(it => tab.slots.includes(it.slot) && wardShown(it) && (mode === 'shop' || wardOwns(it)));
  return mode === 'shop' ? list : [...list, { id: 'toShop', slot: '', name: 'Get more' }];
}
function wardGrid(mode) {
  const items = wardItems(mode), per = WG_COLS * WG_ROWS, B = wardBox();
  const tw = Math.floor((B.gw - (WG_COLS - 1) * SP.m) / WG_COLS), th = Math.floor((B.b - B.t - (WG_ROWS - 1) * SP.m) / WG_ROWS);
  const paged = items.length > per, each = paged ? per - 1 : per, pages = Math.max(1, Math.ceil(items.length / each));
  WD.page = clamp(WD.page, 0, pages - 1);
  const show = items.slice(WD.page * each, WD.page * each + each);
  const at = j => ({ x: B.gx + (j % WG_COLS) * (tw + SP.m) + tw / 2, y: B.t + ((j / WG_COLS) | 0) * (th + SP.m) + th / 2 });
  return { tiles: show.map((it, j) => ({ it, ...at(j) })), more: paged ? { ...at(per - 1), last: WD.page === pages - 1 } : null, tw, th, pages };
}
// what an item's tile shows, as a cached picture (the chef's animal, colour and fabric go into the key)
function wardThumb(it, L, w, h) {
  const key = 'wthumb|' + [it.id, L.kind, L.col, L.fab, L.body, w, h].join('|');
  return sprite(key, w, h, (cx, cy) => {
    const T0 = T; T = 0;
    try {
      const base = { ...L, hat: 'nohat', face: 'noface', neck: 'noneck', held: 'nohold', blush: 'blushPink' }, r = Math.min(w / 2.6, h / 2.7);
      if (it.id === 'toShop') { const R = Math.min(w, h) * 0.36; circ(cx, cy, R, '#ffc23d', 2, shade('#ffc23d', -0.2)); glyph('shop', cx, cy, R * 1.15, '#ffc23d'); return; }
      if (it.slot === 'card') { wardCard(it.id, cx - w * 0.3, cy - h * 0.42, w * 0.6, h * 0.84, 10); return; }
      if (it.slot === 'fab') { ctx.save(); ctx.translate(cx, cy - h * 0.62); wardBody('apron', it.id, h * 0.48); ctx.restore(); return; }
      if (it.slot === 'body') { drawChefLook({ ...base, body: it.id }, cx, cy - h * 0.12, h * 0.27); return; }
      if (it.slot === 'held') { drawChefLook({ ...base, held: it.id, body: 'apron' }, cx - w * 0.06, cy - h * 0.12, h * 0.27); return; }
      if (it.slot === 'fur') { drawChefLook({ ...base, col: wardCol(it, L.kind) }, cx, cy + r * 0.12, r, { full: false }); return; }
      const one = { ...base }; one[it.slot] = it.id;
      drawChefLook(one, cx, cy + r * (it.slot === 'hat' ? 0.3 : it.slot === 'neck' ? -0.12 : 0.12), r * (it.slot === 'hat' ? 0.92 : 1), { full: false });
    } finally { T = T0; }
  });
}
function wardTile(t, tw, th, mode) {
  const it = t.it, L = WD.draft, on = it.id !== 'toShop' && wearsIt(L, it), own = it.id === 'toShop' || wardOwns(it), open = wardOpen(it), picked = WD.sel === it.id;
  ctx.save(); ctx.translate(t.x, t.y);
  rr(-tw / 2, -th / 2, tw, th, 18); fs(on ? '#fff1c8' : own || mode !== 'shop' ? '#ffffff' : '#fbf4ee', on || picked ? 4 : 2, on ? '#f0a020' : picked ? '#c98b6a' : '#e6cbb9');
  const nameY = th / 2 - 8 - TY.min / 2, picH = th - TY.min - 24;
  blit(wardThumb(it, L, tw - 16, picH), 0, -th / 2 + 8 + picH / 2, tw - 16, picH);
  if (mode === 'shop' && !own) {
    // the price, or the lock and what opens it
    if (!open) { lockIcon(-tw / 2 + 20, -th / 2 + 20, 0.42); fittedLabel(it.gate.lv ? 'Lv ' + it.gate.lv : it.gate.pre ? 'Earned' : 'Sticker', 0, nameY, tw - 16, TY.min, '#876e60', 700); }
    else { ctx.font = `700 ${TY.min}px ${FONT}`; const s = String(it.price), pw = ctx.measureText(s).width + 26; coinIcon(-pw / 2 + 9, nameY, 9); fittedLabel(s, 13, nameY, pw - 20, TY.min, save.coins >= it.price ? '#653603' : '#a08070', 700); }
  } else fittedLabel(it.id === 'fur0' || it.id === 'fur1' ? capName(L.kind) + (it.id === 'fur0' ? ' fur' : ' fur 2') : it.name, 0, nameY, tw - 16, TY.min, it.id === 'toShop' ? '#a0600a' : mode === 'shop' && it.price ? '#257449' : INK, 700);
  if (on) selectionMark(tw / 2 - 16, -th / 2 + 16);
  else if (mode === 'shop' && own && it.price) { circ(-tw / 2 + 16, -th / 2 + 16, 11, '#52c581', 2, '#ffffff'); line(-tw / 2 + 11, -th / 2 + 16, -tw / 2 + 15, -th / 2 + 20, 3, '#fff'); line(-tw / 2 + 15, -th / 2 + 20, -tw / 2 + 21, -th / 2 + 12, 3, '#fff'); } // owned: a green tick, away from the picture
  ctx.restore();
}
// the button under the preview: Wear it in the wardrobe; in the Shop, Buy for the item last tapped, then Wear it
function wardAction(mode) {
  const B = wardBox(), y = B.b - SP.m - 36, worn = lookOf(PROF.list[PROF.cur]), same = WARD_TABS.every(t => t.slots.every(s => (s === 'fur' ? WD.draft.col === worn.col : WD.draft[s] === worn[s])));
  const it = WD.sel && WARD_BY[WD.sel], w = B.pw - 2 * SP.m, x = B.px + B.pw / 2;
  if (mode === 'shop' && it && !wardOwns(it)) {
    if (!wardOpen(it)) return { x, y, w, kind: 'locked', label: wardLockText(it), col: '#cdbfb8' };
    if (save.coins < it.price) return { x, y, w, kind: 'short', label: (it.price - save.coins) + ' more coins', col: '#e0d4cc' };
    return { x, y, w, kind: 'buy', label: 'Buy  ' + it.price, col: '#ffc23d', price: it.price };
  }
  return { x, y, w, kind: same ? 'worn' : 'wear', label: same ? 'Wearing' : 'Wear it', col: same ? '#9fd8b8' : '#4fcf7a' };
}
function wardDraw(mode) {
  wardEnsure(mode);
  const B = wardBox(), top = wardTop().top;
  WARD_TABS.forEach((t, i) => {
    const on = i === WD.tab, x = wardTabX(i), k = bS('wtab' + i).v;
    ctx.save(); ctx.translate(x, top + 44); ctx.scale(k, k);
    if (on) button(0, 0, WT_W - 8, HDR.h, t.col); else pill(-(WT_W - 8) / 2, -HDR.h / 2, WT_W - 8, HDR.h, '#ffffff', '#e0c0b0');
    fittedLabel(t.name, 0, -2, WT_W - 24, TY.min + 2, on ? '#ffffff' : '#885344', 700, on ? shade(t.col, -0.5) : null);
    ctx.restore();
  });
  // the live preview
  const ph = B.b - B.t, act = wardAction(mode);
  wardCard(WD.draft.card, B.px, B.t, B.pw, ph);
  const room = ph - 88 - SP.m - SP.s, r = Math.min(76, room / 3.1), cy = B.t + SP.s + room / 2 + r * 0.1;
  ell(B.px + B.pw / 2, cy + r * 1.5, r * 1.1, r * 0.16, 'rgba(160,100,70,.18)', 0);
  drawChefLook(WD.draft, B.px + B.pw / 2 - r * 0.08, cy, r);
  ctx.save(); ctx.translate(act.x, act.y);
  button(0, 0, act.w, 72, act.col);
  if (act.kind === 'buy') { coinIcon(-act.w / 2 + 40, -4, 15); fittedLabel(act.label, 16, -4, act.w - 72, 26, '#ffffff', 700, shade(act.col, -0.5)); }
  else if (act.kind === 'locked' || act.kind === 'short') { if (act.kind === 'locked') lockIcon(-act.w / 2 + 24, -4, 0.5); wrapLabel(act.label, act.kind === 'locked' ? 14 : 0, -4, act.w - 64, TY.min, '#6a5a54', 700, 2, 24); }
  else fittedLabel(act.label, 0, -4, act.w - 28, 26, '#ffffff', 700, shade(act.col, -0.5));
  ctx.restore();
  // the grid, on a soft tray as wide as a full page
  // (as tall as the rows shown, and never under 150 so the preview and grid stay one centred group)
  const G = wardGrid(mode), rows = Math.ceil((G.tiles.length + (G.more ? 1 : 0)) / WG_COLS), trayH = Math.max(150, rows * G.th + (rows - 1) * SP.m);
  rr(B.gx, B.t, B.gw, Math.min(B.b - B.t, trayH), 22); fs('rgba(255,255,255,.4)', 0);
  G.tiles.forEach(t => wardTile(t, G.tw, G.th, mode));
  if (G.more) { const m = G.more, d = m.last ? -1 : 1; ctx.save(); ctx.translate(m.x, m.y); rr(-G.tw / 2, -G.th / 2, G.tw, G.th, 18); fs('#f3e8ff', 2, '#c8a8f0');
    circ(0, -12, 22, glow(0, -12, 22, '#c3a2f2'), 3, '#6a4aa8'); ctx.beginPath(); ctx.moveTo(-5 * d, -21); ctx.lineTo(7 * d, -12); ctx.lineTo(-5 * d, -3); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    fittedLabel((m.last ? 'Back' : 'More') + '  ' + (WD.page + 1) + '/' + G.pages, 0, G.th / 2 - 8 - TY.min / 2, G.tw - 16, TY.min, '#6a4aa8'); ctx.restore(); }
}
function wardTap(it, mode, x, y) {
  if (it.id === 'toShop') { sfx.pop(1.1); backTo = 'wardrobe'; shopTab = 4; WD.mode = ''; go('shop'); return; }
  WD.sel = it.id;
  if (mode !== 'shop' && !wardOwns(it)) { sfx.no(); return; }
  putOn(WD.draft, it); sfx.pop(1.05);
  if (!S().reduceMotion) burst(x, y - 20, 6, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#ff8fb3'], speed: 160, g: 200, size: 9, life: 0.6 });
}
function wardWear(next) {
  const dressed = { ...PROF.list[PROF.cur], ...lookFields(next) };
  const prof = { ...PROF, list: PROF.list.map((p, i) => (i === PROF.cur ? dressed : p)) };
  if (!saveProfiles(prof)) { saveNotice(false); return false; }
  PROF = prof; useChefLook();
  // a copy in the save too, so a new look alone counts as a change and Save & Sync sends it (the look itself travels on the profile)
  save.look = lookFields(next); persist();
  return true;
}
function wardDown(s, mode) {
  wardEnsure(mode);
  const top = wardTop().top;
  for (let i = 0; i < WT_N; i++) if (inBox(s, wardTabX(i), top + 44, WT_W, 88)) { bS('wtab' + i).kick(-5); if (WD.tab !== i) { WD.tab = i; WD.page = 0; } sfx.pop(); return true; }
  const act = wardAction(mode);
  if (inBox(s, act.x, act.y, act.w + 8, 88)) {
    if (act.kind === 'buy') {
      const it = WARD_BY[WD.sel];
      if (!wardBuy(it)) { sfx.no(); return true; }
      sfx.buy(); buzz(20); burst(act.x, act.y - 120, 24, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#4fcf7a'], speed: 360, g: 300, size: 12 });
      popup(act.x, act.y - 70, it.name + '!', '#ffffff', 28);
    } else if (act.kind === 'wear') {
      // only what's owned is put on: anything just tried on in the Shop goes back to what was worn
      const worn = lookOf(PROF.list[PROF.cur]), next = { ...WD.draft };
      for (const it of WARD) if (wearsIt(next, it) && !wardOwns(it)) { if (it.slot === 'fur') next.col = worn.col; else next[it.slot] = worn[it.slot]; }
      if (!wardWear(next)) return true;
      WD.draft = lookOf(PROF.list[PROF.cur]); WD.sel = null; sfx.fanfare(); saveNotice(true, 'Looking good!');
      if (mode === 'wardrobe') go('chefs');
    } else { bS('wact').kick(-4); sfx.no(); }
    return true;
  }
  const G = wardGrid(mode);
  if (G.more && inBox(s, G.more.x, G.more.y, G.tw, G.th)) { WD.page = G.more.last ? 0 : WD.page + 1; sfx.pop(); return true; }
  for (const t of G.tiles) if (inBox(s, t.x, t.y, G.tw, G.th)) { wardTap(t.it, mode, t.x, t.y); return true; }
  return false;
}
function wardHint(mode) {
  wardEnsure(mode);
  const G = wardGrid(mode), t = G.tiles.find(q => q.it.id !== 'toShop' && !wearsIt(WD.draft, q.it) && (mode !== 'shop' || wardOwns(q.it) || (wardOpen(q.it) && save.coins >= q.it.price)));
  if (t) showHint({ type: 'tap', x: t.x, y: t.y }); else { const a = wardAction(mode); showHint({ type: 'tap', x: a.x, y: a.y }); }
}
screens.wardrobe = {
  enter() { Snd.setMood('menu'); wardReset('wardrobe'); },
  update(dt) { for (let i = 0; i < WT_N; i++) bS('wtab' + i).update(dt); bS('wact').update(dt); },
  draw() { drawMapBg(false); menuTitle('Dress up', '#b63858'); wardDraw('wardrobe'); drawParts(); },
  down({ s }) { return wardDown(s, 'wardrobe'); },
  hint() { wardHint('wardrobe'); }
};
// Older code opens the wardrobe through dressStart().
function dressStart() { go('wardrobe'); }

/* ---- the Shop's Chef tab (drawn and tapped from screens.shop in e_screens.js when shopTab is 4) ---- */
SHOP_TABS.push([4, 0, 'Chef', '#b07ae0']);
{
  const sh = screens.shop, e0 = sh.enter, u0 = sh.update;
  sh.enter = function () { e0.call(this); WD.mode = ''; }; // a fresh try-on each visit
  sh.update = function (dt) { u0.call(this, dt); for (let i = 0; i < WT_N; i++) bS('wtab' + i).update(dt); bS('wact').update(dt); };
}

/* ---- the chef screen: the playing chef's own place, and the family's chefs to switch to ---- */
// Left: the chef's panel (their card, Chef Level, leaderboard name, Dress up and Change name). Right: the chefs, 2 x 2.
// The panel starts under the header, or SP.m under the Back button where it reaches lower (phones). The whole row
// (panel 520, SP.m, two cards 184 and SP.m between) is 920 wide, centred on 500.
const CP_W = 520, CP_H = 424, CF_W = 184, CF_H = 204;
function cpBox() {
  const y = Math.max(HDR.row2 + SP.s, Math.ceil(backBox().b + SP.m)), x = 500 - (CP_W + SP.m + 2 * CF_W + SP.m) / 2;
  const card = { x: x + SP.m, y: y + SP.m, w: 208, h: 280 }, colX = card.x + card.w + SP.m;
  return { x, y, w: CP_W, h: CP_H, card, col: { x: colX, w: x + CP_W - SP.m - colX }, btnY: y + CP_H - SP.m - 44 };
}
const cpDress = () => { const c = cpBox(); return { x: c.card.x + c.card.w / 2, y: c.btnY, w: c.card.w }; };
const cpName = () => { const c = cpBox(); return { x: c.col.x + c.col.w / 2, y: c.btnY, w: c.col.w }; };
// the four chef cards: 184 x 204, SP.m apart, right of the panel
const chefPos2 = i => { const c = cpBox(); return { x: c.x + c.w + SP.m + CF_W / 2 + (i % 2) * (CF_W + SP.m), y: c.y + CF_H / 2 + ((i / 2) | 0) * (CF_H + SP.m) }; };
function chefPanel() {
  const pr = PROF.list[PROF.cur], L = lookOf(pr), kids = isKids(), C = cpBox(), CP = C, CP_CARD = C.card, CP_COL = C.col;
  rr(CP.x, CP.y, CP.w, CP.h, 30); fs('#fff9ee', 4, '#bc805c');
  wardCard(L.card, CP_CARD.x, CP_CARD.y, CP_CARD.w, CP_CARD.h);
  ell(CP_CARD.x + CP_CARD.w / 2, CP_CARD.y + CP_CARD.h - 40, 70, 11, 'rgba(160,100,70,.18)', 0);
  drawChefLook(L, CP_CARD.x + CP_CARD.w / 2 - 6, CP_CARD.y + 150, 64);
  // Chef Level: the medal, the level and title, and the bar to the next level
  const g = lvProgress(), x0 = CP_COL.x, w = CP_COL.w;
  let y = CP_CARD.y + 40;
  lvMedal(x0 + 35, y, 28, g.L); // (r 28: the number is TY.min or more on a 568x320 phone)
  txt('Lv ' + g.L, x0 + 80, y - 12, TY.label, INK, 'left', 700);
  ctx.font = `700 ${TY.body}px ${FONT}`; fittedLabel(lvTitle(g.L), x0 + 80 + Math.min(w - 80, ctx.measureText(lvTitle(g.L)).width) / 2, y + 16, w - 80, TY.body, lvHat(g.L) === '#ffd23d' ? '#9a6a0a' : shade(lvHat(g.L), -0.35), 700);
  y += 24 + 32 + 8;
  rr(x0, y, w, 16, 8); fs('#f3e4d8', 1.5, '#d8bca8'); if (g.f > 0) { rr(x0, y, Math.max(16, w * g.f), 16, 8); fs('#ff9a2a', 0); }
  y += 16 + SP.m + 11;
  txt(g.L >= LV_MAX ? 'The top level!' : g.left + ' \u2605 to Lv ' + g.next, x0, y, TY.min, '#8a5a4a', 'left', 700);
  y += 11 + SP.l + 11;
  if (kids) {
    // Kids mode: no name (Jared: same rules as today); the stars instead
    starIcon(x0 + 14, y + 12, 13, true); txt(totalStars() + ' stars', x0 + 36, y + 13, TY.body, INK, 'left', 700);
  } else {
    const u = unameOf(pr);
    txt('Leaderboard name', x0, y, TY.min, '#996447', 'left', 700);
    y += 11 + SP.s + 14;
    const shown = u.name || 'Chef ####';
    ctx.font = `700 ${TY.label}px ${FONT}`; fittedLabel(shown, x0 + Math.min(w, ctx.measureText(shown).width) / 2, y, w, TY.label, u.name ? INK : '#a08070', 700);
    y += 14 + SP.s + 11;
    const line = u.want ? u.want + ' waits for a grown-up' : u.name ? 'On the leaderboard' : 'Pick a name for the leaderboard';
    const Ls = wrapLines(line, w, TY.min, 700, 2);
    Ls.forEach((l, i) => txt(l, x0, y + i * 26, TY.min, u.want ? '#8958aa' : '#90624a', 'left', 700));
    const b = cpName(); cafeButton(b.x, b.y, b.w, u.name || u.want ? 'Change name' : 'Pick a name', '#9462b8', 72);
  }
  const d = cpDress(); cafeButton(d.x, d.y, d.w, 'Dress up', '#c0569a', 72);
}
{
  const ch = screens.chefs, d0 = ch.draw, dn0 = ch.down, h0 = ch.hint;
  ch.draw = function () {
    if (chefPick) return d0.call(this);
    drawMapBg(false);
    menuTitle("Who's cooking?");
    if (!isKids()) cafeButton(hdrRight() - 120, HDR.y, 236, 'Leaderboard', '#268778', HDR.h + 8);
    chefPanel();
    for (let i = 0; i < MAX_CHEFS; i++) {
      const p = chefPos2(i), pr = PROF.list[i], k = bS('ch' + i).v, on = i === PROF.cur;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
      if (pr) {
        rr(-CF_W / 2, -CF_H / 2, CF_W, CF_H, 26); fs(on ? '#fff1c8' : '#ffffff', on ? 5 : 3, on ? '#ffb020' : '#c98b6a');
        if (on) couture(0, -34, 44); else couture(0, -34, 44, -1, 0, pr, chefVillage(pr));
        starIcon(-24, 48, 12, true); txt(String(chefStars(pr)), 10, 49, TY.body, INK, 'center', 700);
        if (on) { ctx.font = `700 ${TY.min}px ${FONT}`; const tw = ctx.measureText('Playing').width + 24; rr(-tw / 2, CF_H / 2 - 36, tw, 28, 14); fs('#ffb020', 0); txt('Playing', 0, CF_H / 2 - 22, TY.min, '#ffffff', 'center', 700); }
      } else if (i === PROF.list.length) {
        ctx.save(); ctx.setLineDash([10, 10]); rr(-CF_W / 2, -CF_H / 2, CF_W, CF_H, 26); fs('rgba(255,255,255,.5)', 4, '#d8b8a4'); ctx.restore();
        circ(0, -20, 40, glow(0, -20, 40, '#7fd6c2'), 4, '#2c6f62'); line(-18, -20, 18, -20, 8, '#ffffff'); line(0, -38, 0, -2, 8, '#ffffff');
        txt('New chef', 0, 54, TY.body, '#8a5a4a', 'center', 700);
      }
      ctx.restore();
    }
    drawParts();
  };
  ch.down = function (p) {
    if (chefPick || chefPending) return dn0.call(this, p);
    const s = p.s;
    if (!isKids() && inBox(s, hdrRight() - 120, HDR.y, 240, 88)) { openBoard('chefs'); return true; }
    const d = cpDress(); if (inBox(s, d.x, d.y, d.w, 88)) { sfx.pop(1.1); go('wardrobe'); return true; }
    const n = cpName(); if (!isKids() && inBox(s, n.x, n.y, n.w, 88)) { sfx.pop(); unameCard(); return true; }
    for (let i = 0; i < MAX_CHEFS; i++) {
      const q = chefPos2(i); if (!inBox(s, q.x, q.y, CF_W, CF_H)) continue;
      bS('ch' + i).kick(-5);
      if (PROF.list[i]) { sfx.pop(1.1); buzz(); if (i !== PROF.cur && !switchChef(i)) return true; later(0.2, () => go('title')); return true; }
      if (i === PROF.list.length) { sfx.pop(); chefPick = true; return true; }
      sfx.no(); return true;
    }
    return false;
  };
  ch.hint = function () { if (chefPick) return h0.call(this); const d = cpDress(); showHint({ type: 'tap', x: d.x, y: d.y }); };
}
// The name card is HTML: while it's open over the chef screen, the panel shows the saved name as soon as it's kept.
// Kitchens and the title show the dressed chef (the HUD's face, Team Cook's and the clashes' bars: see e_screens.js,
// zj_teamcook.js, m_online.js and l_battle.js).
