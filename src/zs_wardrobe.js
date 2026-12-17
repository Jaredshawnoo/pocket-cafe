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
   - What the chef wears lives on the chef's profile (wh hat, wl clip, wf face, wb blush, wn pin, wi held, wk card), next to
     the old hat number, which old saves map across (lookOf) and Wear it keeps up to date for the first five hats.
   - Art hangs off each picture's anchor points (chPicHead in zr_chars.js: top of head, head width, eye line, chin, hand),
     so a piece fits every picture. The chef is always a chef picture: with the toque its own, with another hat the hatless
     one (chefb-<kind>). Kitchens draw the chef from a cached sprite (chefFace) with no soft shadows.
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
  // pins below the chin (on the Hold & pins tab)
  ['noneck', 'neck', 'No pin', 0], ['bowtie', 'neck', 'Bow tie', 200], ['medal', 'neck', 'Gold medal', 1200, { lv: 15 }], ['platmedal', 'neck', 'Platinum medal', 0, { pre: 'platinum' }],
  // more for the head (Dec 17: the characters are fixed pictures, so the chef wears head and face pieces, things to hold
  // and pins, never outfits; the outfit, fabric, fur and neck-wrap items of the unreleased first draft are gone)
  ['cap', 'hat', 'Cap', 300], ['headband', 'hat', 'Chef headband', 350], ['visor', 'hat', 'Visor', 400], ['earmuffs', 'hat', 'Earmuffs', 450],
  ['bunnyband', 'hat', 'Bunny ears', 650], ['starcrown', 'hat', 'Star crown', 1100], ['monocle', 'face', 'Monocle', 700],
  // a clip in the hair, worn with any hat
  ['noclip', 'clip', 'No clip', 0], ['starclip', 'clip', 'Star clip', 200], ['cherryclip', 'clip', 'Cherry clip', 250], ['pearlclip', 'clip', 'Pearl clip', 500],
  // something to hold
  ['nohold', 'held', 'Nothing', 0], ['whisk', 'held', 'Whisk', 0], ['spoon', 'held', 'Spoon', 150], ['lollipop', 'held', 'Lollipop', 300],
  ['flowerheld', 'held', 'Flower', 300], ['balloon', 'held', 'Balloon', 500], ['goldwhisk', 'held', 'Gold whisk', 1500, { st: 'chal_25', how: 'Serve 25 in a Chef Challenge' }],
  // the chef card's background
  ['cardPlain', 'card', 'Plain card', 0], ['cardDots', 'card', 'Dots', 200], ['cardStripes', 'card', 'Stripes', 200], ['cardHearts', 'card', 'Hearts', 400],
  ['cardStars', 'card', 'Night sky', 400], ['cardSky', 'card', 'Clouds', 600], ['cardRainbow', 'card', 'Rainbow', 900, { st: 'smiles_250', how: 'Serve 250 customers' }],
  ['cardGold', 'card', 'Gold frame', 2500, { lv: 33 }]
].map(([id, slot, name, price, gate, col]) => ({ id, slot, name, price, gate: gate || null, col: col || null }));
const WARD_BY = Object.fromEntries(WARD.map(it => [it.id, it]));
// where each slot is kept on the chef's profile
const WARD_KEY = { hat: 'wh', clip: 'wl', face: 'wf', blush: 'wb', neck: 'wn', held: 'wi', card: 'wk' };
const WARD_TABS = [
  { id: 'hat', name: 'Hats', slots: ['hat', 'clip'], col: '#ff8fb3' }, { id: 'face', name: 'Face', slots: ['face', 'blush'], col: '#ffb03a' },
  { id: 'held', name: 'Hold & pins', slots: ['held', 'neck'], col: '#ef9a2a' }, { id: 'card', name: 'Card', slots: ['card'], col: '#4fb86a' }];
const OLD_HAT = ['toque', 'beanie', 'bow', 'flower', 'nohat'];
const kindOf = k => KINDS.find(q => q.kind === k) || KINDS[0];
const goodHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
// The chef's whole look, from the profile. Old saves (the hat number) map across; an item no longer in the table is nothing.
function lookOf(pr) {
  pr = pr || {};
  const pick = (slot, v, def) => (WARD_BY[v] && WARD_BY[v].slot === slot ? v : def);
  const kind = kindOf(pr.kind).kind;
  return {
    kind, col: goodHex(pr.col) ? pr.col : kindOf(kind).cols[0],
    hat: pick('hat', pr.wh, OLD_HAT[pr.hat | 0] || 'toque'), clip: pick('clip', pr.wl, 'noclip'), face: pick('face', pr.wf, 'noface'), blush: pick('blush', pr.wb, 'blushPink'),
    neck: pick('neck', pr.wn, 'noneck'), held: pick('held', pr.wi, 'nohold'), card: pick('card', pr.wk, 'cardPlain')
  };
}
// the profile fields for a look (and the old hat number when it's one of the first five, for an older game reading a synced look)
function lookFields(L) {
  const o = {}; for (const s in WARD_KEY) o[WARD_KEY[s]] = L[s];
  const h = OLD_HAT.indexOf(L.hat); if (h >= 0) o.hat = h;
  return o;
}
// whether the look is wearing an item, and putting one on
const wearsIt = (L, it) => L[it.slot] === it.id;
function putOn(L, it) { L[it.slot] = it.id; }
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

/* ---- the pieces ----
   Each piece draws in a head frame: the origin half a head-width under the top of the head, in units of that half-width
   (r), from anchors A: head {x, y, r}, eye {y, dx, lens}, cheek {dx, y}, neck {y, w} (the chin), hand {x, y}. picAnchors()
   makes A from the picture's own points (chPicHead), so a piece fits every picture. */

function wardHat(id, A, r) {
  const R = A.head.r * r, lift = ((A.head.top ?? -1) + 1) * R; // (a head shorter than wide: crowns sit on its top)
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
    ctx.save(); ctx.translate(0, -R * 0.9 + lift);
    ctx.beginPath(); ctx.moveTo(-R * 0.36, 0); ctx.lineTo(-R * 0.4, -R * 0.34); ctx.lineTo(-R * 0.18, -R * 0.16); ctx.lineTo(0, -R * 0.44); ctx.lineTo(R * 0.18, -R * 0.16); ctx.lineTo(R * 0.4, -R * 0.34); ctx.lineTo(R * 0.36, 0); ctx.closePath();
    fs(glow(0, -R * 0.2, R * 0.4, fill), 3, edge);
    if (gold) circ(0, -R * 0.08, R * 0.06, '#ff5a7a', 2, '#9a1a3a');
    else { ctx.save(); ctx.translate(0, -R * 0.12); ctx.rotate(Math.PI / 4); rr(-R * 0.07, -R * 0.07, R * 0.14, R * 0.14, 2); fs('#7fe0f0', 2, '#2a7a9a'); ctx.restore(); for (const sg of [-1, 1]) circ(sg * R * 0.24, -R * 0.06, R * 0.04, '#ffffff', 1.5, edge); }
    ctx.restore(); }
  else if (id === 'cap' || id === 'visor') { // a brim to the front right, a crown (the cap) or a band (the visor)
    const c = id === 'cap' ? '#ff6f61' : '#7fd6c2', e = shade(c, -0.5);
    ctx.save(); ctx.translate(0, -R * 0.66);
    if (id === 'cap') { ctx.beginPath(); ctx.arc(0, R * 0.08, R * 0.6, Math.PI, TAU); ctx.closePath(); fs(glow(-R * 0.1, -R * 0.2, R * 0.6, c), 3, e); circ(0, -R * 0.52, R * 0.07, c, 2.5, e); }
    else { rr(-R * 0.62, -R * 0.06, R * 1.24, R * 0.18, R * 0.09); fs(c, 3, e); }
    ctx.beginPath(); ctx.ellipse(R * 0.42, R * 0.08, R * 0.42, R * 0.12, 0.1, 0, TAU); fs(shade(c, -0.12), 3, e);
    ctx.restore(); }
  else if (id === 'headband') { ctx.save(); ctx.translate(0, -R * 0.62); rr(-R * 0.66, -R * 0.1, R * 1.32, R * 0.22, R * 0.11); fs(glow(0, -R * 0.06, R * 0.6, '#ffffff'), 3, '#b8a49a'); line(-R * 0.6, R * 0.01, R * 0.6, R * 0.01, 2.5, '#ff8fb3'); ctx.translate(R * 0.66, R * 0.02); ctx.rotate(0.5); ell(R * 0.14, -R * 0.06, R * 0.16, R * 0.08, '#ffffff', 2.5, '#b8a49a'); ell(R * 0.14, R * 0.1, R * 0.16, R * 0.08, '#ffffff', 2.5, '#b8a49a'); ctx.restore(); }
  else if (id === 'earmuffs') { ctx.beginPath(); ctx.arc(0, -R * 0.18, R * 0.84, Math.PI * 1.12, Math.PI * 1.88); ctx.lineWidth = R * 0.09; ctx.strokeStyle = '#a77ee0'; ctx.lineCap = 'round'; ctx.stroke(); for (const sg of [-1, 1]) { circ(sg * R * 0.84, -R * 0.2, R * 0.2, glow(sg * R * 0.8, -R * 0.26, R * 0.2, '#ffd0e4'), 3, '#a8587a'); circ(sg * R * 0.84 - R * 0.05, -R * 0.26, R * 0.05, '#ffffff', 0); } }
  else if (id === 'bunnyband') { ctx.beginPath(); ctx.arc(0, -R * 0.1, R * 0.86, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = R * 0.08; ctx.strokeStyle = '#ff8fb3'; ctx.lineCap = 'round'; ctx.stroke(); for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * R * 0.32, -R * 0.86); ctx.rotate(sg * 0.22); ell(0, -R * 0.3, R * 0.14, R * 0.34, glow(0, -R * 0.36, R * 0.3, '#ffffff'), 3, '#c98ba0'); ell(0, -R * 0.28, R * 0.06, R * 0.22, '#ffc4d4', 0); ctx.restore(); } }
  else if (id === 'starcrown') { for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.36, x = Math.cos(a) * R * 0.92, y2 = Math.sin(a) * R * 0.92 - R * 0.04 + lift; starPath(x, y2, R * (i ? 0.13 : 0.19), 5, 0.5); fs(i ? '#ffe066' : '#ffd23d', 2.5, '#a8760a'); } }
  else if (id !== 'nohat') seasonAcc(id, R); // party hat, nightcap, sun hat, flower crown, witch hat, heart boppers
  ctx.restore();
}
// a hair clip on the head's upper left, worn with any hat
function wardClip(id, A, r) {
  if (id === 'noclip' || !WARD_BY[id]) return;
  const R = A.head.r * r, lw = Math.max(1.5, r * 0.035);
  ctx.save(); ctx.translate(A.head.x * r - R * 0.62, A.head.y * r - R * 0.5); ctx.rotate(-0.4);
  if (id === 'starclip') { starPath(0, 0, R * 0.14, 5, 0.5); fs('#ffd23d', lw, '#a8760a'); }
  else if (id === 'cherryclip') { line(-R * 0.08, R * 0.02, 0, -R * 0.14, lw, '#3f8a3a'); line(R * 0.08, R * 0.02, 0, -R * 0.14, lw, '#3f8a3a'); for (const sg of [-1, 1]) circ(sg * R * 0.09, R * 0.06, R * 0.08, glow(sg * R * 0.09 - R * 0.02, R * 0.04, R * 0.08, '#ff4a5a'), lw, '#8a1428'); }
  else if (id === 'pearlclip') { rr(-R * 0.16, -R * 0.04, R * 0.32, R * 0.08, R * 0.04); fs('#e8d0b8', lw, '#a8866a'); for (const k of [-1, 0, 1]) circ(k * R * 0.1, 0, R * 0.055, glow(k * R * 0.1 - R * 0.015, -R * 0.015, R * 0.06, '#fff8f0'), lw * 0.8, '#b8a49a'); }
  ctx.restore();
}
function wardFace(id, A, r) {
  ctx.save(); ctx.translate((A.eye.cx || 0) * r, 0); wardFace0(id, A, r); ctx.restore();
}
function wardFace0(id, A, r) {
  const e = A.eye, y = e.y * r, dx = e.dx * r, L = e.lens * r;
  if (id === 'glasses' || id === 'pinkspecs') { const c = id === 'glasses' ? '#3a3a5a' : '#e0508a'; for (const sg of [-1, 1]) circ(sg * dx, y, L, hexA(id === 'glasses' ? '#ffffff' : '#ffd0e4', 0.18), Math.max(2.5, r * 0.055), c); line(-dx + L, y - L * 0.1, dx - L, y - L * 0.1, Math.max(2.5, r * 0.055), c); }
  else if (id === 'shades') { for (const sg of [-1, 1]) { rr(sg * dx - L, y - L * 0.6, 2 * L, L * 1.2, L * 0.5); fs('#2a2a3a', Math.max(2, r * 0.05), '#1a1a24'); ell(sg * dx - L * 0.4, y - L * 0.25, L * 0.32, L * 0.14, 'rgba(255,255,255,.5)', 0); } line(-dx + L, y - L * 0.2, dx - L, y - L * 0.2, Math.max(2.5, r * 0.055), '#1a1a24'); }
  else if (id === 'diamondspecs') { for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * dx, y); ctx.beginPath(); ctx.moveTo(0, -L * 1.05); ctx.lineTo(L * 1.1, 0); ctx.lineTo(0, L * 1.05); ctx.lineTo(-L * 1.1, 0); ctx.closePath(); fs(hexA('#8fdcff', 0.55), Math.max(2.5, r * 0.055), '#2a7ab0'); ell(-L * 0.35, -L * 0.3, L * 0.3, L * 0.12, 'rgba(255,255,255,.75)', 0); ctx.restore(); } line(-dx + L * 1.1, y, dx - L * 1.1, y, Math.max(2.5, r * 0.055), '#2a7ab0'); starPath(dx + L * 1.1, y - L * 1.1, r * 0.07, 4, 0.35); fs('#ffffff', 1.5, '#2a7ab0'); }
  else if (id === 'monocle') { circ(dx, y, L * 1.05, 'rgba(255,255,255,.18)', Math.max(2.5, r * 0.055), '#c8a040'); ctx.beginPath(); ctx.moveTo(dx + L * 0.9, y + L * 0.5); ctx.quadraticCurveTo(dx + L * 1.6, y + L * 2.2, dx + L * 0.8, y + L * 3); ctx.lineWidth = Math.max(1.5, r * 0.025); ctx.strokeStyle = '#c8a040'; ctx.stroke(); }
  else if (id === 'starcheek') { starPath(A.cheek.dx * r, A.cheek.y * r, r * 0.12, 5, 0.48); fs('#ffd23d', Math.max(1.5, r * 0.035), '#a8760a'); }
  else if (id === 'heartcheek') { ctx.save(); ctx.translate(A.cheek.dx * r, A.cheek.y * r - r * 0.02); heartPath(0, 0, r * 0.11); fs('#ff6f93', Math.max(1.5, r * 0.035), '#a8284a'); ctx.restore(); }
}
function wardNeck(id, A, r) {
  const y = A.neck.y * r, w = A.neck.w * r, lw = Math.max(2, r * 0.05);
  if (id === 'bowtie') { ctx.save(); ctx.translate(0, y); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sg * r * 0.26, -r * 0.14); ctx.quadraticCurveTo(sg * r * 0.3, 0, sg * r * 0.26, r * 0.14); ctx.closePath(); fs(glow(sg * r * 0.12, -r * 0.04, r * 0.2, '#ff6f93'), lw, '#9a2a5a'); } circ(0, 0, r * 0.07, '#ff9ab5', lw, '#9a2a5a'); ctx.restore(); }
  else if (id === 'medal' || id === 'platmedal') {
    const gold = id === 'medal', disc = gold ? '#ffd23d' : '#dfe6f0', edge = gold ? '#9a6a0a' : '#5a6a84';
    ctx.beginPath(); ctx.moveTo(-r * 0.26, y - r * 0.12); ctx.lineTo(0, y + r * 0.16); ctx.lineTo(r * 0.26, y - r * 0.12); ctx.lineWidth = r * 0.1; ctx.strokeStyle = gold ? '#4a8ad8' : '#8f6fe0'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    circ(0, y + r * 0.26, r * 0.15, glow(0, y + r * 0.22, r * 0.16, disc), lw, edge);
    if (gold) { starPath(0, y + r * 0.26, r * 0.08, 5, 0.5); fs('#fff3b0', 0); }
    else { ctx.save(); ctx.translate(0, y + r * 0.26); ctx.rotate(Math.PI / 4); rr(-r * 0.055, -r * 0.055, r * 0.11, r * 0.11, 2); fs('#8fdcff', 1.5, '#2a7ab0'); ctx.restore(); }
  }
}
function wardHeld(id, A, L, r, paw = true) {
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
  // the paw holding it, in the chef's fur colour (the pictures have their own hands)
  if (paw) ell(hx, hy + r * 0.08, r * 0.16, r * 0.11, glow(hx, hy + r * 0.05, r * 0.17, L.col), lw, shade(L.col, -0.52));
}
const wardBlush = L => WARD_BY[L.blush]?.col || '#ff7896';
// The chef: the head with its hat, face and blush, and (full) the outfit, neck piece and something held. look: a lookOf().
function drawChefLook(L, x, y, r, o = {}) { picChefLook(L, x, y, r, o); }
// The old helper keeps its name and arguments (couture, Save & Sync and the account page call it).
function dressedChef(pr, x, y, r) { drawChefLook(lookOf(pr), x, y, r, { noHat: pr.capOn }); }
// The head only (the title's chef button): no outfit below the button's circle.
function chefHead(pr, x, y, r, mood) { drawChefLook(lookOf(pr), x, y, r, { full: false, mood }); }
// Kitchens: the playing chef's head from a cached sprite, so a shift draws no critter or pieces every frame.
function chefFace(pr, x, y, r, mood = 'happy') {
  const L = lookOf(pr), key = 'chefFace|' + wardPicKey() + [L.kind, L.col, L.hat, L.clip, L.face, L.blush, L.neck, mood, r].join('|');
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
// The tabs: 4 across, 222 wide (the row is as wide as the preview and grid), SP.m apart, under the header (and under the Back button where it reaches lower).
const WT_W = 222, WT_N = WARD_TABS.length, WT_ROW = WT_N * WT_W + (WT_N - 1) * SP.m;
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
  const key = 'wthumb|' + wardPicKey() + [it.id, L.kind, L.col, w, h].join('|');
  return sprite(key, w, h, (cx, cy) => {
    const T0 = T; T = 0;
    try {
      const base = { ...L, hat: 'nohat', clip: 'noclip', face: 'noface', neck: 'noneck', held: 'nohold', blush: 'blushPink' }, r = Math.min(w / 2.6, h / 2.7);
      if (it.id === 'toShop') { const R = Math.min(w, h) * 0.36; circ(cx, cy, R, '#ffc23d', 2, shade('#ffc23d', -0.2)); glyph('shop', cx, cy, R * 1.15, '#ffc23d'); return; }
      if (it.slot === 'card') { wardCard(it.id, cx - w * 0.3, cy - h * 0.42, w * 0.6, h * 0.84, 10); return; }
      if (it.slot === 'held') { drawChefLook({ ...base, held: it.id }, cx - w * 0.08, cy - h * 0.06, h * 0.3); return; }
      const one = { ...base }; one[it.slot] = it.id;
      drawChefLook(one, cx, cy + r * (it.slot === 'hat' || it.slot === 'clip' ? 0.3 : it.slot === 'neck' ? -0.12 : 0.12), r * (it.slot === 'hat' || it.slot === 'clip' ? 0.92 : 1), { full: false });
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
  } else fittedLabel(it.name, 0, nameY, tw - 16, TY.min, it.id === 'toShop' ? '#a0600a' : mode === 'shop' && it.price ? '#257449' : INK, 700);
  if (on) selectionMark(tw / 2 - 16, -th / 2 + 16);
  else if (mode === 'shop' && own && it.price) { circ(-tw / 2 + 16, -th / 2 + 16, 11, '#52c581', 2, '#ffffff'); line(-tw / 2 + 11, -th / 2 + 16, -tw / 2 + 15, -th / 2 + 20, 3, '#fff'); line(-tw / 2 + 15, -th / 2 + 20, -tw / 2 + 21, -th / 2 + 12, 3, '#fff'); } // owned: a green tick, away from the picture
  ctx.restore();
}
// the button under the preview: Wear it in the wardrobe; in the Shop, Buy for the item last tapped, then Wear it
function wardAction(mode) {
  const B = wardBox(), y = B.b - SP.m - 36, worn = lookOf(PROF.list[PROF.cur]), same = WARD_TABS.every(t => t.slots.every(s => WD.draft[s] === worn[s]));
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
  const room = ph - 88 - SP.m - SP.s;
  drawChefIn(WD.draft, B.px + SP.m, B.t + SP.m, B.pw - 2 * SP.m, room - SP.m);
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
      for (const it of WARD) if (wearsIt(next, it) && !wardOwns(it)) next[it.slot] = worn[it.slot];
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
  // (a standing picture runs from y - r to y + 1.45r: as tall as the card allows; the drawn critter keeps its size)
  drawChefIn(L, CP_CARD.x + SP.m, CP_CARD.y + SP.m, CP_CARD.w - 2 * SP.m, CP_CARD.h - 2 * SP.m);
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
    chefDraw();
  };
  const chefDraw = function () {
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

/* ---- the characters are pictures (zr_chars.js): every piece placed from the picture's own points ----
   chPicHead(c, x, y, r) gives the head centre, its width, the top of the head, the eye line, the chin and the hand in stage
   units. The pieces keep their head-radius drawings: the head frame is centred half a head-width under the top, so a hat
   sits on the top of the head; face pieces go on the eye line, blush on the cheeks, pins at the chin, held items at the
   hand (the pictures have their own hands, so no paw). The chef is always a chef: the chef picture (its toque painted
   on) with the toque, the hatless chef picture (chefb-<kind>) with any other hat or none. Guests' hats, glasses and bows (their acc)
   go on their mood pictures the same way. Everything moves with the picture's breathing, sway and squash. */
// sprites with a character in them (thumbnails, the kitchens' chef face) are kept apart until every picture has loaded
const wardPicKey = () => { for (const n in CH_PIC_ART) { const a = CH_PIC_ART[n]; if (!(a.im.complete && a.im.naturalWidth)) return 'pl|'; } return 'p|'; };
const PIC_EYE_DX = 0.42, PIC_LENS = 0.26; // in half head-widths: the pictures' eyes sit a little apart from the middle
function picAnchors(H) {
  // (the head frame's centre sits a half head-width under the top of the head, but no lower than a little past the eye
  // line's depth: a head much wider than tall, the fox's cheek fluff, the hedgehog's spines, the frog's eyes on top, would
  // otherwise pull its hats down over the eyes)
  const R = H.w / 2, oy = H.top + Math.min(R, Math.max((H.eye - H.top) * 1.1, R * 0.75)), ey = (H.eye - oy) / R;
  // the eyes as measured on the picture (a face turned a little has them off the head's middle): their middle (cx), half
  // their distance (dx) and a lens a little bigger than an eye, kept from touching the other lens
  const E = H.eyes, cx = E ? ((E.l + E.r) / 2 - H.x) / R : 0, dx = E ? (E.r - E.l) / 2 / R : PIC_EYE_DX;
  const lens = E ? Math.min(Math.max(E.w / 2 / R * 1.3, 0.2), dx * 0.8) : PIC_LENS;
  return { R, ox: H.x, oy, A: { head: { x: 0, y: 0, r: 1, top: (H.top - oy) / R }, eye: { y: ey, dx, lens, cx }, cheek: { dx: dx + 0.22, y: ey + 0.3, cx },
    neck: { y: (H.chin - oy) / R + 0.08, w: 0.5 }, hand: { x: (H.hand.x - H.x) / R, y: (H.hand.y - oy) / R } } };
}
// the transform picCritter draws the picture with (breathing, sway, squash, the bounce on a new mood)
function picFrame(c, x, y, r, sq, H) {
  const mo = S().reduceMotion, seed = c.arr || 0, breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + seed) * 0.012, sway = mo ? 0 : Math.sin(T * 1.6 + seed * 1.3) * 0.018, sv = clamp(sq, 0.7, 1.4);
  const bt = c._pmT === undefined || mo ? 1 : (T - c._pmT) / 0.35, bounce = bt < 1 ? 1 + Math.sin(bt * Math.PI) * 0.07 : 1;
  const px = x, py = H.layout === 'counter' ? y + r : H.base;
  ctx.translate(px, py); if (sway) ctx.rotate(sway); ctx.scale(sv / breathe * bounce, breathe / sv * bounce); ctx.translate(-px, -py);
}
function picPieces(L, H, o = {}) {
  const P = picAnchors(H), A = P.A, R = P.R;
  ctx.save(); ctx.translate(P.ox, P.oy);
  if (L.blush && L.blush !== 'blushPink') for (const sg of [-1, 1]) { const cx = ((A.cheek.cx || 0) + sg * A.cheek.dx) * R, cy = A.cheek.y * R, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.2); g.addColorStop(0, hexA(wardBlush(L), 0.55)); g.addColorStop(1, hexA(wardBlush(L), 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.2, R * 0.13, 0, 0, TAU); ctx.fill(); }
  if (L.neck) wardNeck(L.neck, A, R);
  if (L.face) wardFace(L.face, A, R);
  if (L.hat && !o.noHat) wardHat(L.hat, A, R);
  if (L.clip) wardClip(L.clip, A, R);
  if (L.held && H.layout === 'stand') wardHeld(L.held, A, L, R, false);
  ctx.restore();
}
// The whole standing chef (ears, a painted toque, a drawn hat and a balloon included) fitted into a box: the picture's own
// size and points give how tall and wide it is per unit of r, with room above the head for a drawn hat.
function drawChefIn(L, x0, y0, bw, bh) {
  const c = picChefCritter(L, {}), n = picName(c), A = n && CHAR_ANCH[n]; if (!A) return;
  const [w, h] = CHAR_SRC[n], k = 2.45 / ((A.foot - A.top) * h), hw = A.hw * w * k; // (k: picture pixels to stage units, per r)
  const hat = L.hat !== 'toque' && L.hat !== 'nohat' ? hw * 1.0 : 0, room = Math.max(0, hat - A.top * h * k); // a hat reaches about a head-width up
  const bal = L.held === 'balloon' ? hw * 0.35 : 0, tall = A.foot * h * k + room, wide = w * k + bal;
  const r = Math.min(bh / tall, bw / wide), imgTop = y0 + (bh - tall * r) / 2 + room * r;
  drawChefLook(L, x0 + bw / 2 - (0.5 - A.hx) * w * k * r - bal * r / 2, imgTop + r + A.top * h * k * r, r);
}
function picChefCritter(L, o) {
  const toque = L.hat === 'toque' && !o.noHat, full = o.full !== false, hatless = !toque && !!CHAR_SRC['chefb-' + L.kind];
  return { kind: L.kind, col: L.col, mood: o.mood || 'happy', arr: 0, blink: 0, chef: toque || hatless, hatless, full, window: full && screenName === 'title' };
}
function picChefLook(L, x, y, r, o = {}) {
  // Always a chef (Jared, Dec 17): the chef picture with the toque; with any other hat or none, the hatless chef picture
  // (chefb-<kind>, c.hatless) with the hat drawn on.
  const toque = L.hat === 'toque' && !o.noHat, c = picChefCritter(L, o);
  WARD_PIC_RAW(c, x, y, r);
  const H = chPicHead(c, x, y, r); if (!H) return;
  ctx.save(); picFrame(c, x, y, r, 1, H); picPieces({ ...L, hat: toque ? 'nohat' : L.hat }, H, o); ctx.restore();
}
// guests' accessories (acc) on their pictures: the ones that are wardrobe pieces
const PIC_ACC = { glasses: ['face', 'glasses'], shades: ['face', 'shades'], bow: ['hat', 'bow'], flower: ['hat', 'flower'], beanie: ['hat', 'beanie'], phones: ['hat', 'phones'],
  santa: ['hat', 'santa'], witch: ['hat', 'witch'], flowercrown: ['hat', 'flowercrown'], sunhat: ['hat', 'sunhat'], hearts: ['hat', 'hearts'], partyhat: ['hat', 'partyhat'], nightcap: ['hat', 'nightcap'] };
const WARD_PIC_RAW = drawCritter;
{
  drawCritter = function (c, x, y, r, sq = 1) {
    WARD_PIC_RAW(c, x, y, r, sq);
    const m = c && !c.critic && !c.vip && PIC_ACC[c.acc]; if (!m) return;
    const H = chPicHead(c, x, y, r); if (!H) return;
    ctx.save(); picFrame(c, x, y, r, sq, H); picPieces({ [m[0]]: m[1] }, H); ctx.restore();
  };
  dressedChef = function (pr, x, y, r) { drawChefLook(lookOf(pr), x, y, r, { noHat: pr.capOn }); };
}
