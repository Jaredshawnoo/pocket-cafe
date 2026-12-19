/* =====================================================================
   CHEF WARDROBE (Jared, Dec 17 2026: "add name change to the icon where your level is instead of leaderboards.
   Also more customization for your personal character on that screen. And then in the shop you can add more stuff
   to buy for your character.")
   - The chef screen (the title's chef button, screens.chefs): the playing chef on their card, their Chef Level,
     their leaderboard name with Change name (unameCard() in t_board.js, the same grown-up approval), Dress up, and
     the family's other chefs to switch to. Kids mode: no name, dressing up stays.
   - The wardrobe (screens.wardrobe): four tabs of items in a grid, a big live preview, and Wear it. Nothing is saved
     before Wear it.
   - The Shop's Chef tab (shopTab 4): the same grid with every item, coins only. Tap to try it on, Buy, Wear it.
   - One table (WARD) holds every item, its slot, price and unlock. Free starters are always owned; bought ones are
     kept in the chef's save (save.ward, a list of ids), so Save & Sync carries them; the prestige pieces are earned by
     their set's feat (PRESTIGE in v_boutique.js), never bought. Owned items stay owned.
   - What the chef wears lives on the chef's profile (wh hat, wl clip, wf face, wb blush, wn pin, wi held, wk card), next to
     the old hat number, which old saves map across (lookOf) and Wear it keeps up to date for the first five hats.
   - All ten animals use the same chef portrait with every hat. The landmarks in art/wear/paint.json
     are measured on that portrait and each guest mood. chPicHead converts them to screen coordinates.
   ===================================================================== */
// [id, slot, name, price, unlock]. unlock: { lv } Chef Level, { st, how } a sticker, { pre } a prestige set's feat (earned).
// Keep ids stable: saves and Save & Sync store them. Append new items at the end of their slot.
const WARD = [
  // hats (the first five are today's, free)
  ['toque', 'hat', 'Chef hat', 0], ['beanie', 'hat', 'Beanie', 0], ['bow', 'hat', 'Bow', 0], ['flower', 'hat', 'Flower', 0], ['nohat', 'hat', 'No hat', 0],
  ['partyhat', 'hat', 'Party hat', 300], ['nightcap', 'hat', 'Nightcap', 400], ['sunhat', 'hat', 'Sun hat', 450], ['hearts', 'hat', 'Heart boppers', 500],
  ['flowercrown', 'hat', 'Flower crown', 600], ['witch', 'hat', 'Witch hat', 900], ['santa', 'hat', 'Santa hat', 900],
  ['beret', 'hat', 'Beret', 750, { st: 'critic', how: 'Serve a food critic', tip: 'Serve a critic' }], ['crown', 'hat', 'Gold crown', 2500, { lv: 30 }],
  ['tiara', 'hat', 'Crystal tiara', 0, { pre: 'crystal' }],
  // eyewear; the cheek stickers (their own slot since Dec 18, so glasses and a sticker go together); the blush on the cheeks
  ['noface', 'face', 'No glasses', 0], ['glasses', 'face', 'Glasses', 0], ['shades', 'face', 'Sunglasses', 250], ['nocheek', 'cheek', 'No sticker', 0], ['starcheek', 'cheek', 'Star sticker', 200],
  ['heartcheek', 'cheek', 'Heart sticker', 200], ['pinkspecs', 'face', 'Pink specs', 350], ['diamondspecs', 'face', 'Diamond specs', 0, { pre: 'diamond' }],
  ['blushPink', 'blush', 'Pink blush', 0, null, '#ff7896'], ['blushPeach', 'blush', 'Peach blush', 150, null, '#ffa442'],
  ['blushCoral', 'blush', 'Coral blush', 200, null, '#ff5a5a'], ['blushLilac', 'blush', 'Lilac blush', 250, null, '#b46ae6'],
  // pins below the chin (on the Hold & pins tab)
  ['noneck', 'neck', 'No pin', 0], ['bowtie', 'neck', 'Bow tie', 200], ['medal', 'neck', 'Gold medal', 1200, { lv: 15 }], ['platmedal', 'neck', 'Platinum medal', 0, { pre: 'platinum' }],
  // more for the head (Dec 17: the characters are fixed pictures, so the chef wears head and face pieces, things to hold
  // and pins, never outfits; the outfit, fabric, fur and neck-wrap items of the unreleased first draft are gone)
  ['cap', 'hat', 'Cap', 300], ['headband', 'hat', 'Chef headband', 350], ['visor', 'hat', 'Visor', 400],
  ['bunnyband', 'hat', 'Bunny ears', 650], ['starcrown', 'hat', 'Star crown', 1100], ['monocle', 'face', 'Monocle', 700],
  // Dec 18: a pirate bandana and aviator goggles pushed up on the forehead
  ['piratebandana', 'hat', 'Pirate bandana', 550], ['goggles', 'hat', 'Aviator goggles', 700],
  // a clip in the hair, worn with any hat
  ['noclip', 'clip', 'No clip', 0], ['starclip', 'clip', 'Star clip', 200], ['cherryclip', 'clip', 'Cherry clip', 250], ['pearlclip', 'clip', 'Pearl clip', 500],
  // something to hold
  ['nohold', 'held', 'Nothing', 0], ['whisk', 'held', 'Whisk', 0], ['spoon', 'held', 'Spoon', 150], ['lollipop', 'held', 'Lollipop', 300],
  ['flowerheld', 'held', 'Flower', 300], ['balloon', 'held', 'Balloon', 500], ['goldwhisk', 'held', 'Gold whisk', 1500, { st: 'chal_25', how: 'Serve 25 in a Chef Challenge', tip: '25 in a Challenge' }],
  ['goldspecs', 'face', 'Gold frames', 500], ['gingham', 'clip', 'Gingham bow', 300],
  // One unlock per item. A change of species selects a new fit, never a new purchase.
  ['berrywrap', 'hat', 'Berry wrap', 350],
  ['berryberet', 'hat', 'Berry beret', 550],
  ['lilycap', 'hat', 'Lily cap', 400],
  ['heartwrap', 'hat', 'Heart scarf', 350],
  ['rainbowtiara', 'hat', 'Raindrop tiara', 850],
  ['sunflowerhat', 'hat', 'Sunflower hat', 650],
  ['starnight', 'hat', 'Star nightcap', 600],
  ['heartcrown', 'hat', 'Heart crown', 900],
  ['citrusvisor', 'hat', 'Citrus visor', 550],
  ['starwitch', 'hat', 'Star witch', 950],
  ['rosecrown', 'hat', 'Rose crown', 700],
  ['starcap', 'hat', 'Star cap', 450],
  ['hollyhat', 'hat', 'Holly hat', 650],
  ['beeclip', 'clip', 'Bee clip', 300],
  ['icingbag', 'held', 'Icing bag', 200],
  ['spatula', 'held', 'Spatula', 200],
  ['ladle', 'held', 'Ladle', 200],
  ['rollingpin', 'held', 'Rolling pin', 250],
  ['starwand', 'held', 'Star wand', 500],
  ['honeyjar', 'held', 'Honey jar', 450],
  ['bao', 'held', 'Steamed bun', 400],
  ['cocoa', 'held', 'Hot cocoa', 350],
  ['heartpop', 'held', 'Heart pop', 350],
  ['juicecup', 'held', 'Orange juice', 300],
  ['potion', 'held', 'Potion', 650],
  ['spyglass', 'held', 'Spyglass', 700],
  ['heartcookie', 'held', 'Heart cookie', 250],
  ['roses', 'held', 'Roses', 550],
  ['icecream', 'held', 'Ice cream', 300],
  ['gingerbread', 'held', 'Gingerbread', 300],
  ['honeypot', 'held', 'Honey pot', 500],
  ['rainbowpop', 'held', 'Rainbow pop', 400],
  // the chef card's background
  ['cardPlain', 'card', 'Plain card', 0], ['cardDots', 'card', 'Dots', 200], ['cardStripes', 'card', 'Stripes', 200], ['cardHearts', 'card', 'Hearts', 400],
  ['cardStars', 'card', 'Night sky', 400], ['cardSky', 'card', 'Clouds', 600], ['cardRainbow', 'card', 'Rainbow', 900, { st: 'smiles_250', how: 'Serve 250 customers', tip: 'Serve 250 guests' }],
  ['cardGold', 'card', 'Gold frame', 2500, { lv: 33 }],
  // Story mode (Dec 19): earned by finishing a chapter (STORY in zz_story.js, chapter index c), never sold
  ['pageclip', 'clip', 'Recipe page clip', 0, { story: 1 }], ['grannyspecs', 'face', 'Grandma\'s specs', 0, { story: 3 }],
  ['cardRecipe', 'card', 'Recipe page', 0, { story: 5 }], ['recipebook', 'held', 'Recipe book', 0, { story: 7 }],
  ['storymedal', 'neck', 'Story medal', 0, { story: 9 }]
].map(([id, slot, name, price, gate, col]) => ({ id, slot, name, price, gate: gate || null, col: col || null }));
const WARD_BY = Object.fromEntries(WARD.map(it => [it.id, it]));
// where each slot is kept on the chef's profile
// (ws, the cheek sticker, is new on Dec 18: before then a sticker was worn in the face slot, wf; wc was the unreleased
// first draft's fabric, so it isn't reused)
const WARD_KEY = { hat: 'wh', clip: 'wl', face: 'wf', cheek: 'ws', blush: 'wb', neck: 'wn', held: 'wi', card: 'wk' };
const WARD_TABS = [
  { id: 'hat', name: 'Hats', slots: ['hat', 'clip'], col: '#ff8fb3' }, { id: 'face', name: 'Face', slots: ['face', 'cheek', 'blush'], col: '#ffb03a' },
  { id: 'held', name: 'Hold & pins', slots: ['held', 'neck'], col: '#ef9a2a' }, { id: 'card', name: 'Card', slots: ['card'], col: '#4fb86a' }];
const OLD_HAT = ['toque', 'beanie', 'bow', 'flower', 'nohat'];
const kindOf = k => KINDS.find(q => q.kind === k) || KINDS[0];
const goodHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
// The chef's whole look, from the profile. Old saves (the hat number) map across; an item no longer in the table is nothing.
// A look from before the sticker slot (a star or heart sticker worn as wf) keeps its sticker, now in the cheek slot.
function lookOf(pr) {
  pr = pr || {};
  const pick = (slot, v, def) => (WARD_BY[v] && WARD_BY[v].slot === slot ? v : def);
  const kind = kindOf(pr.kind).kind;
  return {
    kind, col: goodHex(pr.col) ? pr.col : kindOf(kind).cols[0],
    hat: pick('hat', pr.wh, OLD_HAT[pr.hat | 0] || 'toque'), clip: pick('clip', pr.wl, 'noclip'), face: pick('face', pr.wf, 'noface'),
    cheek: pick('cheek', pr.ws, pick('cheek', pr.wf, 'nocheek')), blush: pick('blush', pr.wb, 'blushPink'),
    neck: pick('neck', pr.wn, 'noneck'), held: pick('held', pr.wi, 'nohold'), card: pick('card', pr.wk, 'cardPlain')
  };
}
// the profile fields for a look (and the old hat number when it's one of the first five, for an older game reading a synced look;
// with no glasses on, the sticker goes in wf too, where an older game looks for it)
function lookFields(L) {
  const o = {}; for (const s in WARD_KEY) o[WARD_KEY[s]] = L[s];
  const h = OLD_HAT.indexOf(L.hat); if (h >= 0) o.hat = h;
  if (o.wf === 'noface' && o.ws && o.ws !== 'nocheek') o.wf = o.ws;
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
  return wardList().includes(it.id) || (!!it.gate?.pre && wardEarned(it)) || (it.gate?.story !== undefined && typeof storyChDone === 'function' && storyChDone(it.gate.story));
}
// can it be bought now (its Chef Level reached or its sticker won)?
function wardOpen(it) {
  const g = it.gate; if (!g) return true;
  if (g.lv) return chefLevel() >= g.lv;
  if (g.st) return !!save.stickers?.[g.st];
  return false; // prestige and story pieces are earned
}
// Kids mode: the prestige pieces stay hidden unless already earned (a kids chef can't play Hard, and many stickers sit
// outside Kids mode), as the prestige decor sets are. Level unlocks use Kids mode's own scale (lvStars).
const wardShown = it => !((it.gate?.pre || it.gate?.story !== undefined) && isKids() && !wardOwns(it));
function wardLockText(it) {
  const g = it.gate; if (!g) return '';
  if (g.lv) return 'Unlocks at Lv ' + g.lv;
  if (g.st) return g.how;
  if (g.story !== undefined) return 'Finish Story chapter ' + (g.story + 1);
  const c = wardSet(it); return c ? 'Open the ' + c.name + ' set' : 'Earned, never sold';
}
// the same rule, short enough for a tile's second line
function wardLockTip(it) {
  const g = it.gate; if (!g) return '';
  if (g.lv) return 'Unlocks at Lv ' + g.lv;
  if (g.st) return g.tip || g.how;
  if (g.story !== undefined) return 'Story chapter ' + (g.story + 1);
  const c = wardSet(it); return c ? c.name + ' set' : 'Earned';
}
// A prestige piece is kept in the save the first time it's seen earned, so it stays owned.
function wardKeepEarned() {
  const add = WARD.filter(it => it.gate?.pre && !wardList().includes(it.id) && wardEarned(it)).map(it => it.id);
  if (add.length) { save.ward = [...wardList(), ...add]; persist(); }
}
// Buying: coins only, once. The new save is written and read back before anything changes in the game; if that fails the
// old save is written back, so a chef is never charged without the item (or given it free). Nothing is put on.
function wardBuy(it) {
  if (wardOwns(it) || !it.price || !wardOpen(it) || save.coins < it.price) return false;
  const next = { ...save, coins: save.coins - it.price, ward: [...wardList(), it.id] };
  if (!Number.isSafeInteger(next.coins) || next.coins < 0) return false;
  if (!writeVerified(SAVE_KEY, next)) { writeVerified(SAVE_KEY, save); saveNotice(false); return false; }
  save = next; return true;
}

/* ---- the pieces ----
   Each piece is drawn from the picture's own fit points (chPicHead(...).fit, measured per picture in tools/charpics.py
   FIT; Jared, Dec 17: "redo them all by character to properly sit them on there body's"):
   - hats in the seat frame (wardSeat): the origin in the middle of the line the hat's band sits on, turned with the head's
     tilt, in units of half that line (u); the dome of the skull rises d*u above it (to the top point). Bands sit on the
     line, crowns of beanies and caps hug the dome, small hats (party hat, crowns, beret) sit on the dome, bows and flowers
     on its sides, and bands behind the head (wardHatBack, drawn before the picture);
   - clips at the clip spot and angle, stickers and blush on the cheeks, glasses on the eyes (turned with the seat's tilt),
     pins on the neckerchief's knot, held items standing in the paw with the paw drawn again over the handle.
   Sizes other than hats go by R, half the head's width. */
function wardSeat(F) {
  const dx = F.sr.x - F.sl.x, dy = F.sr.y - F.sl.y, u = Math.hypot(dx, dy) / 2, a = Math.atan2(dy, dx), x = (F.sl.x + F.sr.x) / 2, y = (F.sl.y + F.sr.y) / 2;
  const c = Math.cos(a), s = Math.sin(a), loc = q => ({ x: ((q.x - x) * c + (q.y - y) * s) / u, y: (-(q.x - x) * s + (q.y - y) * c) / u });
  const t = loc(F.tp), el = loc(F.el), er = loc(F.er), ac = F.ac ? loc(F.ac) : t;
  const k = F.hs || 1; // (a picture whose seat is narrower than its hats should look, the frog's: hats a little bigger)
  return { x, y, a, u: u * k, d: Math.max(0.3, -t.y / k), tx: t.x / k, el: { x: el.x / k, y: el.y / k }, er: { x: er.x / k, y: er.y / k }, ac: { x: ac.x / k, y: ac.y / k } };
}
const wardLw = u => Math.max(1.2, Math.min(4, u * 0.05));
// the headband's arc (heart boppers, bunny ears): an ellipse through both ear sides and just above the top
function wardArc(S) {
  const u = S.u, cx = (S.el.x + S.er.x) / 2 * u, cy = (S.el.y + S.er.y) / 2 * u, rx = (S.er.x - S.el.x) / 2 * u, ry = Math.max(u * 0.3, cy - (S.ac.y - 0.1) * u);
  return { cx, cy, rx, ry, at: x => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) };
}
function wardBand(S, w, col, edge) {
  const B = wardArc(S); ctx.beginPath(); ctx.ellipse(B.cx, B.cy, B.rx, B.ry, 0, Math.PI, TAU);
  ctx.lineCap = 'round'; ctx.lineWidth = w + wardLw(S.u) * 2; ctx.strokeStyle = edge; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
  return B;
}
const WARD_BACK = { hearts: 1, bunnyband: 1 };
// what goes behind the head (drawn before the picture): the bands over the head, the boppers' springs, the bunny ears
function wardHatBack(id, S) {
  if (!WARD_BACK[id]) return;
  const u = S.u, lw = wardLw(u);
  ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(S.a);
  if (id === 'hearts') { const B = wardBand(S, u * 0.09, '#ff5a8a', '#9a1a4a'); for (const sg of [-1, 1]) { const x = sg * u * 0.42, y = B.at(x); ctx.beginPath(); for (let k = 0; k <= 16; k++) { const t = k / 16; ctx.lineTo(x + sg * t * u * 0.12 + Math.sin(t * 5 * Math.PI) * u * 0.05, y - t * u * 0.6); } ctx.lineWidth = Math.max(1.2, u * 0.035); ctx.strokeStyle = '#c83a6a'; ctx.stroke(); } }
  else if (id === 'bunnyband') { const B = wardBand(S, u * 0.08, '#ff8fb3', '#c0587a'); for (const sg of [-1, 1]) { const x = sg * u * 0.4; ctx.save(); ctx.translate(x, B.at(x) + u * 0.08); ctx.rotate(sg * 0.2); ell(0, -u * 0.48, u * 0.17, u * 0.5, glow(0, -u * 0.55, u * 0.4, '#ffffff'), lw, '#c98ba0'); ell(0, -u * 0.44, u * 0.075, u * 0.34, '#ffc4d4', 0); ctx.restore(); } }
  ctx.restore();
}
function wardHat(id, S) {
  if (id === 'nohat' || !WARD_BY[id]) return;
  const u = S.u, lw = wardLw(u), Dh = (S.d + 0.14) * u, d = S.d * u;
  ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(S.a);
  const dome = (y0, w, h) => { ctx.beginPath(); ctx.ellipse(0, y0, w, h, 0, Math.PI, TAU); ctx.closePath(); };
  // a band round the head: its edges bow down a little in the middle, as a band wrapped round a round head looks from the front
  const wrap = (y0, h, w = u * 1.08, bow = u * 0.12) => { ctx.beginPath(); ctx.moveTo(-w, y0); ctx.quadraticCurveTo(0, y0 + bow * 2, w, y0); ctx.quadraticCurveTo(w + h * 0.5, y0 + h * 0.5, w, y0 + h); ctx.quadraticCurveTo(0, y0 + h + bow * 2, -w, y0 + h); ctx.quadraticCurveTo(-w - h * 0.5, y0 + h * 0.5, -w, y0); ctx.closePath(); };
  const onDome = (t, k = 1) => ({ x: Math.cos(t) * u, y: Math.sin(t) * d * k }); // t from PI (left) through 1.5PI (top) to TAU (right)
  if (id === 'toque') { rr(-u * 0.82, -Dh - u * 0.1, u * 1.64, Dh + u * 0.22, u * 0.12); fs('#ffffff', lw, '#b8a49a'); [[-0.5, 0.36], [0, 0.46], [0.5, 0.36]].forEach(([a, q]) => circ(a * u, -Dh - u * 0.32, q * u, '#ffffff', lw, '#b8a49a')); rr(-u * 0.78, -Dh - u * 0.2, u * 1.56, u * 0.4, u * 0.1); fs('#ffffff', 0); }
  else if (id === 'beanie') {
    dome(-u * 0.1, u * 1.02, Dh); fs(glow(-u * 0.25, -Dh * 0.8, u * 1.1, '#6fb4ff'), lw, '#2a5a9a');
    for (let i = -3; i <= 3; i++) if (i) line(i * u * 0.26, -u * 0.18, i * u * 0.2, -u * 0.1 - Dh * 0.8, Math.max(1, lw * 0.6), 'rgba(42,90,154,.35)');
    wrap(-u * 0.3, u * 0.3, u * 1.05); fs('#4f94e0', lw, '#2a5a9a');
    for (let i = -7; i <= 7; i++) { const x = i * u * 0.13, b = u * 0.12 * (1 - (x / u) ** 2); line(x, -u * 0.25 + b, x, -u * 0.05 + b, Math.max(1, lw * 0.5), 'rgba(42,90,154,.4)'); }
    circ(0, -u * 0.12 - Dh, u * 0.2, glow(-u * 0.05, -u * 0.16 - Dh, u * 0.2, '#ffffff'), lw, '#2a5a9a'); }
  else if (id === 'santa' || id === 'nightcap') {
    const santa = id === 'santa', y0 = -u * 0.1, tip = santa ? { x: u * 1.22, y: y0 - Dh * 0.35 } : { x: u * 1.32, y: y0 + u * 0.05 };
    ctx.beginPath(); ctx.moveTo(-u * 1.0, y0); ctx.quadraticCurveTo(-u * 0.9, y0 - Dh * (santa ? 1.3 : 1.5), u * 0.2, y0 - Dh * (santa ? 1.12 : 1.3)); ctx.quadraticCurveTo(u * 0.95, y0 - Dh * 1.05, tip.x, tip.y);
    ctx.quadraticCurveTo(u * 0.85, y0 - Dh * 0.5, u * 1.0, y0); ctx.closePath();
    fs(santa ? glow(-u * 0.2, y0 - Dh * 0.8, u * 1.1, '#ff3a4a') : glow(-u * 0.2, y0 - Dh * 0.8, u * 1.1, '#7a9ae8'), lw, santa ? '#8a1428' : '#2a3a8a');
    if (!santa) for (const [x, y] of [[-0.5, -0.6], [0.15, -0.85], [0.6, -0.5], [-0.05, -0.35]]) { starPath(x * u, y0 + y * Dh, u * 0.08, 5, 0.5); fs('#ffe066', 0); }
    wrap(-u * 0.26, u * (santa ? 0.28 : 0.22), u * 1.04); fs('#ffffff', lw, '#b8c4d0');
    circ(tip.x, tip.y, u * 0.2, '#ffffff', lw, '#b8c4d0'); }
  else if (id === 'cap' || id === 'visor') {
    const c = id === 'cap' ? '#ff6f61' : '#7fd6c2', e = shade(c, -0.5);
    if (id === 'cap') { dome(-u * 0.04, u * 1.02, Dh); fs(glow(-u * 0.2, -Dh * 0.8, u, c), lw, e); line(0, -u * 0.06, 0, -u * 0.04 - Dh, Math.max(1, lw * 0.6), hexA(e, 0.5)); circ(0, -u * 0.04 - Dh, u * 0.1, c, lw, e); }
    else { wrap(-u * 0.24, u * 0.26, u * 1.04); fs(c, lw, e); }
    ctx.beginPath(); ctx.ellipse(u * 0.32, -u * 0.01, u * 0.9, u * 0.17, 0.04, 0, TAU); fs(shade(c, -0.12), lw, e); }
  else if (id === 'headband') { wrap(-u * 0.26, u * 0.3, u * 1.05); fs(glow(0, -u * 0.1, u, '#ffffff'), lw, '#b8a49a'); ctx.beginPath(); ctx.moveTo(-u * 0.98, -u * 0.11); ctx.quadraticCurveTo(0, u * 0.13, u * 0.98, -u * 0.11); ctx.lineWidth = Math.max(1.2, u * 0.05); ctx.strokeStyle = '#ff8fb3'; ctx.stroke();
    ctx.save(); ctx.translate(u * 1.0, -u * 0.07); ctx.rotate(0.5); ell(u * 0.16, -u * 0.08, u * 0.18, u * 0.09, '#ffffff', lw, '#b8a49a'); ell(u * 0.16, u * 0.1, u * 0.18, u * 0.09, '#ffffff', lw, '#b8a49a'); ctx.restore(); }
  else if (id === 'sunhat') {
    ell(0, -u * 0.04, u * 1.62, u * 0.3, glow(0, -u * 0.08, u * 1.4, '#ffe08a'), lw, '#9a7a2a');
    dome(-u * 0.1, u * 0.95, Dh * 1.04); fs(glow(-u * 0.2, -Dh * 0.7, u, '#ffe08a'), lw, '#9a7a2a');
    wrap(-u * 0.34, u * 0.2, u * 0.93, u * 0.08); fs('#ff8fb3', lw * 0.8, '#9a3a5a');
    for (let i = -5; i <= 5; i++) line(i * u * 0.26, u * 0.02, i * u * 0.29, u * 0.2, 1, 'rgba(154,122,42,.4)'); }
  else if (id === 'witch') {
    ell(0, -u * 0.04, u * 1.5, u * 0.26, glow(0, -u * 0.1, u * 1.3, '#8a5ad8'), lw, '#3a1a6a');
    ctx.beginPath(); ctx.moveTo(-u * 0.7, -u * 0.1); ctx.quadraticCurveTo(-u * 0.35, -Dh - u * 0.5, u * 0.3, -Dh - u * 1.25); ctx.quadraticCurveTo(0, -Dh - u * 0.3, u * 0.7, -u * 0.1); ctx.closePath(); fs(glow(-u * 0.1, -Dh, u, '#8a5ad8'), lw, '#3a1a6a');
    wrap(-u * 0.36, u * 0.2, u * 0.64, u * 0.06); fs('#ffb03a', lw * 0.8, '#9a5a0a'); starPath(0, -u * 0.62 - Dh * 0.3, u * 0.13, 5, 0.5); fs('#ffd23d', lw * 0.7, '#9a6a0a'); }
  else if (id === 'partyhat') {
    ctx.save(); ctx.translate(S.tx * u, -d * 0.82); ctx.rotate(0.14);
    const cone = () => { ctx.beginPath(); ctx.moveTo(-u * 0.44, 0); ctx.lineTo(0, -u * 1.15); ctx.lineTo(u * 0.44, 0); ctx.quadraticCurveTo(0, u * 0.1, -u * 0.44, 0); ctx.closePath(); };
    cone(); fs(glow(0, -u * 0.4, u * 0.6, '#7fd6c2'), lw, '#2a7a6a');
    ctx.save(); cone(); ctx.clip(); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-u, -u * (0.08 + i * 0.24)); ctx.lineTo(u, -u * (0.2 + i * 0.24)); ctx.lineWidth = u * 0.09; ctx.strokeStyle = ['#ff6f93', '#ffd23d'][i % 2]; ctx.stroke(); } ctx.restore();
    cone(); fs(null, lw, '#2a7a6a'); circ(0, -u * 1.17, u * 0.14, '#ff6f93', lw, '#9a2a5a'); ctx.restore(); }
  else if (id === 'crown' || id === 'tiara') {
    const gold = id === 'crown', fill = gold ? '#ffd23d' : '#e6c8ff', edge = gold ? '#9a6a0a' : '#7a4aa8', k = 0.8, q = u * 1.3; // (the base as wide as the dome a little under its top)
    ctx.save(); ctx.translate(S.tx * u * k, -d * k);
    ctx.beginPath(); ctx.moveTo(-q * 0.36, q * 0.04); ctx.lineTo(-q * 0.4, -q * 0.34); ctx.lineTo(-q * 0.18, -q * 0.16); ctx.lineTo(0, -q * 0.44); ctx.lineTo(q * 0.18, -q * 0.16); ctx.lineTo(q * 0.4, -q * 0.34); ctx.lineTo(q * 0.36, q * 0.04); ctx.quadraticCurveTo(0, q * 0.1, -q * 0.36, q * 0.04); ctx.closePath();
    fs(glow(0, -q * 0.2, q * 0.4, fill), lw, edge);
    if (gold) { circ(0, -q * 0.06, q * 0.06, '#ff5a7a', lw * 0.7, '#9a1a3a'); for (const sg of [-1, 1]) circ(sg * q * 0.22, -q * 0.03, q * 0.04, '#7fd6ff', lw * 0.6, '#2a6a9a'); }
    else { ctx.save(); ctx.translate(0, -q * 0.12); ctx.rotate(Math.PI / 4); rr(-q * 0.07, -q * 0.07, q * 0.14, q * 0.14, 2); fs('#7fe0f0', lw * 0.7, '#2a7a9a'); ctx.restore(); for (const sg of [-1, 1]) circ(sg * q * 0.24, -q * 0.04, q * 0.04, '#ffffff', lw * 0.5, edge); }
    ctx.restore(); }
  else if (id === 'starcrown') { for (let i = -2; i <= 2; i++) { const p = onDome(Math.PI * 1.5 + i * 0.36, 1.06); starPath(p.x, p.y - u * 0.04, u * (i ? 0.15 : 0.21), 5, 0.5); fs(i ? '#ffe066' : '#ffd23d', lw * 0.8, '#a8760a'); } }
  else if (id === 'flowercrown') { const cols = ['#ff8fb3', '#ffd34d', '#c3a2f2', '#ffffff', '#ff8fb3', '#ffd34d', '#c3a2f2'];
    for (let i = 0; i < 7; i++) { const p = onDome(Math.PI * (1.1 + i * 0.8 / 6), 0.92), x = p.x * 0.98, y = p.y; ell(x + u * 0.08, y + u * 0.08, u * 0.11, u * 0.05, '#5ea84a', 0);
      for (let k = 0; k < 5; k++) { const b = k * TAU / 5; circ(x + Math.cos(b) * u * 0.08, y + Math.sin(b) * u * 0.08, u * 0.075, cols[i], Math.max(1, lw * 0.6), shade(cols[i], -0.45)); } circ(x, y, u * 0.055, '#ffb03a', 0); } }
  else if (id === 'beret') { ctx.save(); ctx.translate(-u * 0.12 + S.tx * u * 0.5, -d * 0.78); ctx.rotate(-0.2); ell(0, 0, u * 0.98, u * 0.32, glow(-u * 0.2, -u * 0.1, u * 0.8, '#e4505e'), lw, '#7a1a2a'); circ(u * 0.05, -u * 0.32, u * 0.08, '#e4505e', lw * 0.8, '#7a1a2a'); ctx.restore(); }
  else if (id === 'bow') { const p = onDome(Math.PI * 1.78, 0.95); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(0.35); const q = u * 0.022; ell(-12 * q, 0, 13 * q, 9 * q, '#ff5a8a', lw, '#9a1a4a'); ell(12 * q, 0, 13 * q, 9 * q, '#ff5a8a', lw, '#9a1a4a'); circ(0, 0, 6 * q, '#ff8fb0', lw, '#9a1a4a'); ctx.restore(); }
  else if (id === 'flower') { const p = onDome(Math.PI * 1.22, 0.95); ctx.save(); ctx.translate(p.x, p.y); const q = u * 0.02; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(Math.cos(a) * 8 * q, Math.sin(a) * 8 * q, 7 * q, '#ffd34d', lw * 0.8, '#a8800a'); } circ(0, 0, 5 * q, '#ff7a3a', lw * 0.7, '#a84a0a'); ctx.restore(); }
  else if (id === 'hearts') { const B = wardArc(S); for (const sg of [-1, 1]) { const x = sg * u * 0.42 + sg * u * 0.12, y = B.at(sg * u * 0.42) - u * 0.62; ctx.save(); ctx.translate(x, y); heartPath(0, 0, u * 0.24); fs(glow(0, -u * 0.05, u * 0.24, '#ff5a8a'), lw, '#9a1a4a'); ctx.restore(); } }
  ctx.restore();
}
// a hair clip at the picture's clip spot, worn with any hat
function wardClip(id, F, R) {
  if (id === 'noclip' || !WARD_BY[id]) return;
  const lw = Math.max(1.2, R * 0.035);
  ctx.save(); ctx.translate(F.cl.x, F.cl.y); ctx.rotate(F.cl.a);
  if (id === 'starclip') { starPath(0, 0, R * 0.15, 5, 0.5); fs(glow(-R * 0.03, -R * 0.03, R * 0.15, '#ffd23d'), lw, '#a8760a'); }
  else if (id === 'cherryclip') { line(-R * 0.08, R * 0.02, 0, -R * 0.14, lw, '#3f8a3a'); line(R * 0.08, R * 0.02, 0, -R * 0.14, lw, '#3f8a3a'); for (const sg of [-1, 1]) circ(sg * R * 0.09, R * 0.06, R * 0.08, glow(sg * R * 0.09 - R * 0.02, R * 0.04, R * 0.08, '#ff4a5a'), lw, '#8a1428'); }
  else if (id === 'pageclip') { ctx.rotate(-0.25); ctx.translate(0, -R * 0.05); ctx.scale(0.78, 0.78); rr(-R * 0.11, -R * 0.14, R * 0.22, R * 0.28, R * 0.03); fs('#fffaf0', lw, '#a8743a'); line(-R * 0.06, R * 0.02, R * 0.06, R * 0.02, Math.max(1, lw * 0.6), 'rgba(168,116,58,.6)'); line(-R * 0.06, R * 0.07, R * 0.06, R * 0.07, Math.max(1, lw * 0.6), 'rgba(168,116,58,.6)'); heartPath(0, -R * 0.06, R * 0.05); fs('#ff5a7a', 0); }
  else if (id === 'pearlclip') { rr(-R * 0.17, -R * 0.04, R * 0.34, R * 0.08, R * 0.04); fs('#e8d0b8', lw, '#a8866a'); for (const k of [-1, 0, 1]) circ(k * R * 0.11, 0, R * 0.06, glow(k * R * 0.11 - R * 0.015, -R * 0.015, R * 0.06, '#fff8f0'), lw * 0.8, '#b8a49a'); }
  ctx.restore();
}
// face pieces on the measured eyes (turned with the head's tilt), stickers on the right cheek
function wardFace(id, H, R, tilt) {
  if (id === 'noface' || id === 'nocheek' || !WARD_BY[id]) return;
  const F = H.fit, lw = Math.max(1.5, R * 0.055);
  if (id === 'starcheek' || id === 'heartcheek') {
    const mx = H.eyes ? (H.eyes.l + H.eyes.r) / 2 : H.x; // (a little in from the cheek's middle, so it stays on the face)
    ctx.save(); ctx.translate(F.kr.x * 0.8 + mx * 0.2, F.kr.y); ctx.rotate(tilt);
    if (id === 'starcheek') { starPath(0, 0, R * 0.12, 5, 0.48); fs('#ffd23d', Math.max(1.2, R * 0.035), '#a8760a'); }
    else { heartPath(0, -R * 0.02, R * 0.11); fs('#ff6f93', Math.max(1.2, R * 0.035), '#a8284a'); }
    ctx.restore(); return;
  }
  const E = H.eyes || { l: H.x - R * 0.42, r: H.x + R * 0.42, w: R * 0.3 }, dx = (E.r - E.l) / 2, L = Math.min(Math.max(E.w / 2 * 1.3, R * 0.2), dx * 0.8);
  ctx.save(); ctx.translate((E.l + E.r) / 2, H.eye); ctx.rotate(tilt);
  if (id === 'glasses' || id === 'pinkspecs') { const c = id === 'glasses' ? '#3a3a5a' : '#e0508a'; for (const sg of [-1, 1]) circ(sg * dx, 0, L, hexA(id === 'glasses' ? '#ffffff' : '#ffd0e4', 0.18), lw, c); line(-dx + L, -L * 0.1, dx - L, -L * 0.1, lw, c); }
  else if (id === 'shades') { for (const sg of [-1, 1]) { rr(sg * dx - L, -L * 0.6, 2 * L, L * 1.2, L * 0.5); fs('#2a2a3a', Math.max(1.5, R * 0.05), '#1a1a24'); ell(sg * dx - L * 0.4, -L * 0.25, L * 0.32, L * 0.14, 'rgba(255,255,255,.5)', 0); } line(-dx + L, -L * 0.2, dx - L, -L * 0.2, lw, '#1a1a24'); }
  else if (id === 'grannyspecs') { for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * dx - L, 0); ctx.lineTo(sg * dx + L, 0); ctx.arc(sg * dx, 0, L, 0, Math.PI); ctx.closePath(); fs(hexA('#fff6d8', 0.3), lw, '#c8962a'); } line(-dx + L, -L * 0.05, dx - L, -L * 0.05, lw, '#c8962a'); for (const sg of [-1, 1]) line(sg * (dx + L), 0, sg * (dx + L * 1.25), -L * 0.15, lw, '#c8962a'); }
  else if (id === 'diamondspecs') { for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * dx, 0); ctx.beginPath(); ctx.moveTo(0, -L * 1.05); ctx.lineTo(L * 1.1, 0); ctx.lineTo(0, L * 1.05); ctx.lineTo(-L * 1.1, 0); ctx.closePath(); fs(hexA('#8fdcff', 0.55), lw, '#2a7ab0'); ell(-L * 0.35, -L * 0.3, L * 0.3, L * 0.12, 'rgba(255,255,255,.75)', 0); ctx.restore(); } line(-dx + L * 1.1, 0, dx - L * 1.1, 0, lw, '#2a7ab0'); starPath(dx + L * 1.1, -L * 1.1, R * 0.07, 4, 0.35); fs('#ffffff', 1.5, '#2a7ab0'); }
  else if (id === 'monocle') { circ(dx, 0, L * 1.05, 'rgba(255,255,255,.18)', lw, '#c8a040'); ctx.beginPath(); ctx.moveTo(dx + L * 0.9, L * 0.5); ctx.quadraticCurveTo(dx + L * 1.6, L * 2.2, dx + L * 0.8, L * 3); ctx.lineWidth = Math.max(1.2, R * 0.025); ctx.strokeStyle = '#c8a040'; ctx.stroke(); }
  ctx.restore();
}
// pins on the neckerchief's knot: a bow tie tied on it, a medal's ribbon meeting there with the disc just under it
function wardNeck(id, F, R) {
  if (id === 'noneck' || !WARD_BY[id]) return;
  const lw = Math.max(1.5, R * 0.045);
  ctx.save(); ctx.translate(F.pn.x, F.pn.y);
  if (id === 'bowtie') { for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sg * R * 0.24, -R * 0.13); ctx.quadraticCurveTo(sg * R * 0.29, 0, sg * R * 0.24, R * 0.13); ctx.closePath(); fs(glow(sg * R * 0.1, -R * 0.04, R * 0.2, '#ff6f93'), lw, '#9a2a5a'); } circ(0, 0, R * 0.07, '#ff9ab5', lw, '#9a2a5a'); }
  else if (id === 'storymedal') {
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 0.2, -R * 0.12); ctx.lineTo(sg * R * 0.03, R * 0.1); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.11 + lw; ctx.strokeStyle = '#8a1a2a'; ctx.stroke(); ctx.lineWidth = R * 0.11; ctx.strokeStyle = '#e0505a'; ctx.stroke(); }
    circ(0, R * 0.24, R * 0.15, glow(-R * 0.04, R * 0.2, R * 0.16, '#ffd23d'), lw, '#9a6a0a');
    rr(-R * 0.08, R * 0.17, R * 0.16, R * 0.13, R * 0.02); fs('#e0505a', Math.max(1, lw * 0.6), '#6a1420'); heartPath(0, R * 0.235, R * 0.035); fs('#ffd65a', 0);
  }
  else if (id === 'medal' || id === 'platmedal') {
    const gold = id === 'medal', disc = gold ? '#ffd23d' : '#dfe6f0', edge = gold ? '#9a6a0a' : '#5a6a84', rib = gold ? '#4a8ad8' : '#8f6fe0';
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 0.2, -R * 0.12); ctx.lineTo(sg * R * 0.03, R * 0.1); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.11 + lw; ctx.strokeStyle = shade(rib, -0.45); ctx.stroke(); ctx.lineWidth = R * 0.11; ctx.strokeStyle = rib; ctx.stroke(); }
    circ(0, R * 0.24, R * 0.15, glow(-R * 0.04, R * 0.2, R * 0.16, disc), lw, edge);
    if (gold) { starPath(0, R * 0.24, R * 0.08, 5, 0.5); fs('#fff3b0', 0); }
    else { ctx.save(); ctx.translate(0, R * 0.24); ctx.rotate(Math.PI / 4); rr(-R * 0.055, -R * 0.055, R * 0.11, R * 0.11, 2); fs('#8fdcff', 1.5, '#2a7ab0'); ctx.restore(); }
  }
  ctx.restore();
}
// how far a held item reaches above the paw, in R (for drawChefIn's room)
const WARD_HELD_UP = { recipebook: 0.7, balloon: 1.9, lollipop: 0.95, flowerheld: 0.8, spoon: 0.8, whisk: 0.95, goldwhisk: 0.95 };
// something held: standing in the paw at the grip's angle, its handle centred on the grip, and the paw drawn again
// over the handle (from the picture itself) so the fingers wrap it
function wardHeld(id, H, R) {
  if (id === 'nohold' || !WARD_BY[id]) return;
  const G = H.fit.gp, lw = Math.max(1.5, R * 0.045);
  ctx.save(); ctx.translate(G.x, G.y); ctx.rotate(G.a);
  if (id === 'whisk' || id === 'goldwhisk') {
    const metal = id === 'whisk' ? '#c8d4de' : '#ffd23d', edge = id === 'whisk' ? '#5a6a7a' : '#9a6a0a';
    for (const k of [-1, -0.35, 0.35, 1]) { ctx.beginPath(); ctx.moveTo(0, -R * 0.2); ctx.bezierCurveTo(k * R * 0.26, -R * 0.45, k * R * 0.18, -R * 0.86, 0, -R * 0.9); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = edge; ctx.stroke(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = metal; ctx.stroke(); }
    rr(-R * 0.065, -R * 0.26, R * 0.13, R * 0.5, R * 0.065); fs(id === 'whisk' ? '#ff8fb3' : '#fff1a6', lw, edge);
  } else if (id === 'spoon') { rr(-R * 0.05, -R * 0.5, R * 0.1, R * 0.74, R * 0.05); fs('#e8b884', lw, '#8a5a2a'); ell(0, -R * 0.62, R * 0.15, R * 0.2, glow(-R * 0.04, -R * 0.66, R * 0.16, '#f2c894'), lw, '#8a5a2a'); }
  else if (id === 'lollipop') { line(0, R * 0.24, 0, -R * 0.48, lw * 1.8, '#8a6a5a'); line(0, R * 0.24, 0, -R * 0.48, lw * 0.9, '#ffffff'); circ(0, -R * 0.68, R * 0.27, '#ff8fb3', lw, '#a8284a'); ctx.beginPath(); for (let a = 0; a < 9; a += 0.25) ctx.lineTo(Math.cos(a) * a * R * 0.029, -R * 0.68 + Math.sin(a) * a * R * 0.029); ctx.lineWidth = lw; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  else if (id === 'flowerheld') { line(0, R * 0.24, 0, -R * 0.45, lw * 1.4, '#3f8a3a'); leafPath(R * 0.09, -R * 0.2, R * 0.16, 0.9); fs('#6fc25c', lw * 0.7, '#2f7a2a'); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(Math.cos(a) * R * 0.14, -R * 0.62 + Math.sin(a) * R * 0.14, R * 0.12, '#ff8fb3', lw * 0.8, '#a8284a'); } circ(0, -R * 0.62, R * 0.085, '#ffd23d', lw * 0.8, '#a8760a'); }
  else if (id === 'recipebook') { ctx.rotate(-0.15); rr(-R * 0.24, -R * 0.62, R * 0.48, R * 0.62, R * 0.06); fs(vgrad(-R * 0.62, 0, '#e0505a', '#a82a3a'), lw, '#6a1420'); rr(-R * 0.2, -R * 0.62, R * 0.05, R * 0.62, 1); fs('rgba(0,0,0,.18)', 0); heartPath(R * 0.03, -R * 0.33, R * 0.11); fs(glow(0, -R * 0.36, R * 0.12, '#ffd65a'), Math.max(1, lw * 0.6), '#9a6a0a'); rr(R * 0.18, -R * 0.58, R * 0.06, R * 0.54, 1); fs('#fffaf0', Math.max(1, lw * 0.5), '#a8743a'); }
  else if (id === 'balloon') { // (it floats out to the side, clear of the face)
    const bx = R * 0.7; ctx.beginPath(); ctx.moveTo(0, R * 0.02); ctx.bezierCurveTo(R * 0.1, -R * 0.3, bx - R * 0.2, -R * 0.55, bx, -R * 0.96); ctx.lineWidth = Math.max(1, lw * 0.6); ctx.strokeStyle = '#8a6a5a'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, -R * 0.94); ctx.lineTo(bx - R * 0.06, -R * 0.86); ctx.lineTo(bx + R * 0.06, -R * 0.86); ctx.closePath(); fs('#5fc2ae', lw * 0.6, '#2a7a6a');
    ell(bx, -R * 1.4, R * 0.4, R * 0.48, glow(bx - R * 0.12, -R * 1.52, R * 0.46, '#7fd6c2'), lw, '#2a7a6a'); ell(bx - R * 0.15, -R * 1.58, R * 0.1, R * 0.06, 'rgba(255,255,255,.7)', 0); }
  ctx.restore();
  // the paw again, over the handle
  const a = CH_PIC_ART[H.picture], I = H.img;
  if (a && G.paw > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(G.x, G.y, G.paw, G.paw * 0.92, 0, 0, TAU); ctx.clip(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(a.im, I.ox, I.oy, I.w, I.h); ctx.restore(); }
}
const wardBlush = L => WARD_BY[L.blush]?.col || '#ff7896';
// The chef: the head with its hat, face and blush, and (full) the outfit, neck piece and something held. look: a lookOf().
function drawChefLook(L, x, y, r, o = {}) { picChefLook(L, x, y, r, o); }
// The old helper keeps its name and arguments (couture, Save & Sync and the account page call it).
function dressedChef(pr, x, y, r) { drawChefLook(lookOf(pr), x, y, r, { noHat: pr.capOn }); }
// The head only (the title's chef button): no outfit below the button's circle.
function chefHead(pr, x, y, r, mood) { drawChefLook(lookOf(pr), x, y, r, { full: false, mood }); }
// Kitchens: the playing chef's head from a cached sprite, so a shift draws no critter or pieces every frame. Face and
// headwear only (nothing held). Room for 2.3r above the middle: a look that reaches higher (a witch hat, the bunny's ears
// with a hat) is drawn a little smaller so nothing is cut off, sized for the taller of the toque and the look worn, so
// changing between the toque and another hat doesn't make the face jump.
function chefFace(pr, x, y, r, mood = 'happy') {
  const L = lookOf(pr), up = r * 2.3, dn = r * 1.5, w = r * 3.2, key = 'chefFace2|' + wardPicKey() + [L.kind, L.col, L.hat, L.clip, L.face, L.cheek, L.blush, L.neck, mood, r].join('|');
  blit(sprite(key, w, up + dn, (cx, cy) => {
    const T0 = T; T = 0;
    try {
      const L0 = { ...L, held: 'nohold' }, o = { full: false, mood }, reach = Z => { const B = wardLookBox(Z, 0, 0, r, o); return B ? -B.t : up; };
      const k = Math.max(0.65, Math.min(1, up * 0.97 / Math.max(reach(L0), reach({ ...L0, hat: 'toque' }))));
      const y0 = cy - (up + dn) / 2 + up;
      // Clip shoulders and the fox's tail to the inner ring. Keep tall hats
      // and ears above the rim, clear of the hard sprite edge.
      ctx.save();
      const mid = y0 - r*.14, rad = r*1.36;
      ctx.beginPath();ctx.arc(cx,mid,rad,0,Math.PI);
      ctx.lineTo(cx-w/2,mid);ctx.lineTo(cx-w/2,0);ctx.lineTo(cx+w/2,0);ctx.lineTo(cx+w/2,mid);
      ctx.closePath();ctx.clip();
      drawChefLook(L0,cx,y0,r*k,o);
      ctx.restore();
    } finally { T = T0; }
  }), x, y - up + (up + dn) / 2, w, up + dn);
}
// The chef card's background.
function wardCard(id, x, y, w, h, rad = 24) {
  const bg = { cardPlain: '#ffe2c9', cardDots: '#ffe3ee', cardStripes: '#e2f2ff', cardHearts: '#ffe4ec', cardStars: '#34407a', cardSky: '#cdebff', cardRainbow: '#fff6e8', cardGold: '#fff1c4', cardRecipe: '#fffaf0' }[id] || '#ffe2c9';
  ctx.save(); rr(x, y, w, h, rad); fs(id === 'cardSky' ? vgrad(y, y + h, '#a9dcff', '#eef8ff') : bg, 0); rr(x, y, w, h, rad); ctx.clip();
  const cx = x + w / 2;
  if (id === 'cardDots') for (let j = 0; j * 28 < h + 28; j++) for (let i = 0; i * 28 < w + 28; i++) circ(x + i * 28 + (j % 2) * 14, y + j * 28, 5, '#ffffff', 0);
  if (id === 'cardStripes') for (let i = 0; i * 32 < w + 32; i++) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + i * 32, y, 14, h); }
  if (id === 'cardHearts') for (let j = 0; j * 44 < h + 44; j++) for (let i = 0; i * 44 < w + 44; i++) { ctx.save(); ctx.translate(x + 14 + i * 44 + (j % 2) * 22, y + 16 + j * 44); heartPath(0, 0, 12); fs('#ffc4d6', 0); ctx.restore(); }
  if (id === 'cardStars') for (let i = 0; i < 18; i++) { const sx = x + ((i * 53) % w), sy = y + ((i * 37 + (i * i) % 23) % h); starPath(sx, sy, 3 + (i % 3) * 2, 5, 0.45); fs('#ffe066', 0); }
  if (id === 'cardSky') for (const [a, b, k] of [[0.2, 0.18, 1], [0.78, 0.3, 0.8], [0.3, 0.78, 0.9], [0.86, 0.86, 0.7]]) { const px = x + a * w, py = y + b * h; for (const [ox, oy, q] of [[-16, 4, 14], [0, -4, 18], [16, 4, 13]]) circ(px + ox * k, py + oy * k, q * k, 'rgba(255,255,255,.95)', 0); }
  if (id === 'cardRecipe') { for (let j = 1; j * 26 < h; j++) line(x, y + j * 26, x + w, y + j * 26, 1.5, 'rgba(120,160,210,.35)'); line(x + w * 0.16, y, x + w * 0.16, y + h, 2, 'rgba(230,90,110,.45)');
    for (const [a, b2, q] of [[0.72, 0.16, 11], [0.86, 0.3, 8], [0.3, 0.84, 9]]) { heartPath(x + a * w, y + b2 * h, q); fs('#ffb0c0', 0); } }
  if (id === 'cardRainbow') ['#ff8a8a', '#ffc05a', '#ffe36a', '#8fdc8f', '#7fc4ff', '#b99af0'].forEach((c, i) => { ctx.beginPath(); ctx.arc(cx, y + h * 0.62, Math.max(1, w * (0.62 - i * 0.075)), Math.PI, TAU); ctx.lineWidth = w * 0.075; ctx.strokeStyle = hexA(c, 0.55); ctx.stroke(); });
  ctx.restore();
  if (id === 'cardGold') { rr(x + 6, y + 6, w - 12, h - 12, rad - 4); fs(null, 8, '#e3a91c'); rr(x + 6, y + 6, w - 12, h - 12, rad - 4); fs(null, 2.5, '#9a6a0a'); for (const [a, b] of [[x + 20, y + 20], [x + w - 20, y + 20], [x + 20, y + h - 20], [x + w - 20, y + h - 20]]) { starPath(a, b, 9, 5, 0.5); fs('#ffd23d', 2, '#9a6a0a'); } }
  else stitch(x + 8, y + 8, w - 16, h - 16, rad - 6, id === 'cardStars' ? 'rgba(255,255,255,.35)' : 'rgba(201,139,106,.4)');
}

/* ---- the grid: shared by the wardrobe and the Shop's Chef tab ---- */
const WD = { tab: 0, scroll: 0, v: 0, drag: null, draft: null, sel: null, mode: '', chef: -1, boughtAt: 0, from: null }; // from: 'mycafe' when My Café's Chef tab opened it (Back and Wear go back there)
function wardReset(mode) { Object.assign(WD, { scroll: 0, v: 0, drag: null, draft: lookOf(PROF.list[PROF.cur]), sel: null, mode, chef: PROF.cur, boughtAt: 0 }); wardKeepEarned(); }
const wardEnsure = mode => { if (WD.mode !== mode || WD.chef !== PROF.cur || !WD.draft) wardReset(mode); };
// The tabs: 4 across, 222 wide (the row is as wide as the preview and grid), SP.m apart, under the header (and under the Back button where it reaches lower).
const WT_W = 222, WT_N = WARD_TABS.length, WT_ROW = WT_N * WT_W + (WT_N - 1) * SP.m;
function wardTop() { const x0 = rowLeft(WT_ROW, HDR.row2); return x0 + WT_ROW <= hdrRight() ? { top: HDR.y + 44, x0 } /* under the Shop tabs' 88 tap areas, not 4 into them (Dec 18 audit) */ : { top: Math.ceil(backBox().b + SP.m), x0: 500 - WT_ROW / 2 }; }
const wardTabX = i => wardTop().x0 + i * (WT_W + SP.m) + WT_W / 2;
const wardTabY = () => wardTop().top + 44;
// below the tabs: the preview card on the left, the item grid on the right, down to 16 CSS px inside the safe area
const wardBot = () => Math.min(608, Math.floor((H - safe.b - HUD_M - OY) / SC));
const wardBox = () => { const t = wardTop().top + 88 + SP.m, b = wardBot(); return { t, b, px: 500 - WT_ROW / 2, pw: 272, gx: 500 - WT_ROW / 2 + 272 + SP.m, gw: WT_ROW - 272 - SP.m }; };
// One list that scrolls (Jared, Dec 18: "the accessories page so it looks better and is easier to navigate"; it was
// five tiles a page and a More tile that only went forward, 9 pages of hats). 3 tiles across (room for a big close-up,
// the name and its price or rule at full size), a heading for each kind of piece with how many are owned, and the
// next row always peeking out under the last full one, so it's plain there's more: drag up and down (or a mouse
// wheel). A tap is a tap only when the finger didn't move.
const WG_COLS = 3, WG_HEAD = 50, WARD_NONE = new Set(['nohat', 'noclip', 'noface', 'nocheek', 'noneck', 'nohold']);
const WARD_SEC = { hat: 'Hats', clip: 'Hair clips', face: 'Glasses', cheek: 'Stickers', blush: 'Blush', held: 'Things to hold', neck: 'Pins', card: 'Card backgrounds' };
function wardItems(mode) {
  const tab = WARD_TABS[WD.tab], list = WARD.filter(it => tab.slots.includes(it.slot) && wardShown(it) && (mode === 'shop' || wardOwns(it)))
    .map((it, i) => [it, i]).sort((p, q) => tab.slots.indexOf(p[0].slot) - tab.slots.indexOf(q[0].slot) || p[1] - q[1]).map(p => p[0]); // (slot by slot)
  return mode === 'shop' ? list : [...list, { id: 'toShop', slot: '', name: 'Get more' }];
}
// the whole list laid out: { view (the tray), tw, th, all (every tile, on screen with the scroll), heads, max (scroll) }
function wardGrid(mode) {
  const B = wardBox(), view = { x: B.gx, y: B.t, w: B.gw, h: B.b - B.t }, items = wardItems(mode), tab = WARD_TABS[WD.tab];
  const tw = Math.floor((B.gw - (WG_COLS - 1) * SP.m) / WG_COLS), th = Math.round(clamp((view.h - SP.m) / 2.3, 140, 200));
  const secs = tab.slots.length > 1; let y = 0, col = 0, cur = null; const all = [], heads = [];
  for (const it of items) {
    const sec = it.slot || cur;
    if (secs && sec !== cur) { if (col) { y += th + SP.m; col = 0; } const mine = WARD.filter(q => q.slot === sec && wardShown(q) && !WARD_NONE.has(q.id)); // (the None choices aren't counted)
      heads.push({ label: WARD_SEC[sec] || sec, y: y + WG_HEAD / 2, own: mine.filter(wardOwns).length, n: mine.length }); y += WG_HEAD; }
    cur = sec;
    all.push({ it, x: view.x + col * (tw + SP.m) + tw / 2, y: y + th / 2 });
    if (++col === WG_COLS) { col = 0; y += th + SP.m; }
  }
  if (col) y += th + SP.m;
  const max = Math.max(0, y - SP.m - view.h);
  WD.scroll = WD.drag ? WD.scroll : clamp(WD.scroll, -40, max + 40);
  const off = view.y - WD.scroll;
  for (const t of all) t.y += off; for (const h of heads) h.y += off;
  const seen = t => t.y + th / 2 > view.y && t.y - th / 2 < view.y + view.h;
  return { view, tw, th, all, heads, max, tiles: all.filter(t => t.y - th / 2 >= view.y - 1 && t.y + th / 2 <= view.y + view.h + 1), seen };
}
// scroll so an item's tile is fully in view (tests and the hint use it)
function wardScrollTo(mode, id) {
  const G = wardGrid(mode), t = G.all.find(q => q.it.id === id); if (!t) return null;
  const top = t.y - G.th / 2 - G.view.y + WD.scroll, bot = top + G.th;
  if (top < WD.scroll) WD.scroll = Math.max(0, top - (top > WG_HEAD ? 0 : WG_HEAD)); else if (bot > WD.scroll + G.view.h) WD.scroll = Math.min(G.max, bot - G.view.h);
  WD.v = 0; return wardGrid(mode).tiles.find(q => q.it.id === id) || null;
}
function wardScrollUpdate(dt) {
  if (WD.drag || !WD.mode) return;
  const G = wardGrid(WD.mode);
  if (Math.abs(WD.v) > 5) { WD.scroll += WD.v * dt; WD.v *= Math.exp(-4.5 * dt); } else WD.v = 0;
  const out = WD.scroll < 0 ? WD.scroll : WD.scroll > G.max ? WD.scroll - G.max : 0; // past an end: spring back
  if (out) { WD.scroll -= out * Math.min(1, dt * 14); WD.v *= 0.5; if (Math.abs(out) < 0.5) WD.scroll -= out; }
}
// the grid's own part of a press: start a drag in the tray (taps are told apart on release)
function wardGridDown(p, mode) {
  const G = wardGrid(mode), v = G.view; if (!p || !inBox(p.s, v.x + v.w / 2, v.y + v.h / 2, v.w, v.h)) return false;
  WD.drag = { id: p.id, s0: WD.scroll, moved: false, base: 0 }; WD.v = 0; return true;
}
function wardMove(p) {
  const d = WD.drag; if (!d || d.id !== p.id) return;
  const dy = p.s.y - p.s0.y;
  if (!d.moved && Math.abs(dy) > 12) { d.moved = true; d.base = dy; }
  if (!d.moved) return;
  const max = wardGrid(WD.mode).max; let y = d.s0 - (dy - d.base);
  if (y < 0) y *= 0.35; else if (y > max) y = max + (y - max) * 0.35; // a soft stretch past either end
  WD.scroll = y;
}
function wardUp(p, mode) {
  const d = WD.drag; if (!d || d.id !== p.id) return false; WD.drag = null;
  if (d.moved) { WD.v = clamp(-p.vy / SC, -3000, 3000); return true; }
  const G = wardGrid(mode);
  for (const t of G.all) if (G.seen(t) && inBox(p.s0, t.x, t.y, G.tw, G.th) && inBox(p.s0, G.view.x + G.view.w / 2, G.view.y + G.view.h / 2, G.view.w, G.view.h)) { wardTap(t.it, mode, t.x, t.y); return true; }
  return true;
}
addEventListener('wheel', e => { if (!WD.mode || !['wardrobe', 'shop'].includes(screenName) || (screenName === 'shop' && shopTab !== 4)) return;
  WD.scroll += (e.deltaMode ? e.deltaY * 40 : e.deltaY) / SC; WD.v = 0; WD.scroll = clamp(WD.scroll, 0, wardGrid(WD.mode).max); }, { passive: true });
/* ---- a tile's close-up (Dec 18: the item itself, big, instead of the whole small chef) ----
   The item is shown worn by the chef's own animal, zoomed to the part of the picture it sits on: a hat with the top of the
   head, glasses on the eyes, a sticker on the cheek, a clip beside the ear, a pin on the knot, a held item in the paw. A
   blush is a labelled swatch, a card its own pattern. wardFocus gives the look to draw and the box to zoom to, both for a
   standing chef drawn at (0, 0) with r 1 (standing pictures scale in a straight line with r). */
const WARD_BARE = { hat: 'nohat', clip: 'noclip', face: 'noface', cheek: 'nocheek', neck: 'noneck', held: 'nohold', blush: 'blushPink' };
function wardFocus(it, L) {
  const look = { ...L, ...WARD_BARE }; look[it.slot] = it.id;
  const c = picChefCritter(look, { stand: true }), H = chPicHead(c, 0, 0, 1); if (!H) return null;
  const F = H.fit, R = H.w / 2, I = H.img;
  const box = (x, y, w, h) => ({ l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 }), U = (A, Bx) => (Bx ? { l: Math.min(A.l, Bx.l), r: Math.max(A.r, Bx.r), t: Math.min(A.t, Bx.t), b: Math.max(A.b, Bx.b) } : A);
  let f;
  const piece = id => paintBox(H, id) || wearBox(H, id);
  if (it.slot === 'hat') {
    f = U({ l: H.x - R*1.05, r: H.x + R*1.05, t: I.oy, b: H.chin }, piece(look.hat));
  } else if (it.slot === 'face' || it.slot === 'cheek') {
    f = U({l:H.x-R*1.04,r:H.x+R*1.04,t:I.oy,b:H.chin},piece(it.id));
  }
  else if (it.slot === 'clip') f = U(box(F ? F.cl.x : H.x, F ? F.cl.y : H.top, R * 0.8, R * 0.65), piece(look.clip));
  else if (it.slot === 'neck') f = U(box(F ? F.pn.x : H.x, (F ? F.pn.y : H.chin) + R * 0.12, R * 0.95, R * 0.8), piece(look.neck));
  else if (it.slot === 'held') {
    const G = F && F.gp; if (!G) return null;
    f = look.held === 'nohold' ? box(G.x - G.paw, G.y - G.paw * 1.5, G.paw * 7, G.paw * 6) : box(G.x, G.y, G.paw * 2.4, G.paw * 2.4);
    const own = piece(look.held);
    if (own) f = U(f, own);
    else if (WARD_HELD_BOX[look.held]) { const [l, r0, t] = WARD_HELD_BOX[look.held], c0 = Math.cos(G.a), s0 = Math.sin(G.a); for (const [px, py] of [[l * R, t * R], [r0 * R, t * R], [l * R, R * 0.3], [r0 * R, R * 0.3]]) f = U(f, box(G.x + px * c0 - py * s0, G.y + px * s0 + py * c0, 0, 0)); }
  } else return null;
  return { look, box: f };
}
// a blush swatch: a round pan of the colour in a cream compact, with a soft shine
function wardSwatch(it, cx, cy, R) {
  const col = it.col || '#ff7896';
  circ(cx, cy, R, '#fff8f0', Math.max(2, R * 0.06), '#c9a48c');
  const g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, 0, cx, cy, R * 0.8); g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -0.12));
  circ(cx, cy, R * 0.78, g, Math.max(1.5, R * 0.04), shade(col, -0.35));
  ell(cx - R * 0.28, cy - R * 0.34, R * 0.22, R * 0.1, 'rgba(255,255,255,.6)', 0);
}
// what an item's tile shows, as a cached picture (the chef's animal goes into the key)
function wardThumb(it, L, w, h) {
  const key = 'wthumb2|' + wardPicKey() + [it.id, L.kind, L.col, w, h].join('|');
  return sprite(key, w, h, (cx, cy) => {
    const T0 = T; T = 0;
    try {
      if (it.id === 'toShop') { const R = Math.min(w, h) * 0.36; circ(cx, cy, R, '#ffc23d', 2, shade('#ffc23d', -0.2)); glyph('shop', cx, cy, R * 1.15, '#ffc23d'); return; }
      if (it.slot === 'card') { const cw = Math.min(w * 0.7, h * 0.95 * 0.72), ch = cw / 0.72; wardCard(it.id, cx - cw / 2, cy - ch / 2, cw, ch, 10); return; }
      if (it.slot === 'blush') { wardSwatch(it, cx, cy, Math.min(w, h) * 0.42); return; }
      const fo = wardFocus(it, L); if (!fo) return;
      const B = fo.box, bw = (B.r - B.l) * 1.08, bh = (B.b - B.t) * 1.08, k = Math.min(w / bw, h / bh);
      ctx.save(); ctx.beginPath(); ctx.rect(cx - w / 2, cy - h / 2, w, h); ctx.clip();
      drawChefLook(fo.look, cx - (B.l + B.r) / 2 * k, cy - (B.t + B.b) / 2 * k, k, { stand: true });
      ctx.restore();
    } finally { T = T0; }
  });
}
// A tile: the close-up, the item's name, and under it the price, the lock and its rule, Owned or Equipped. Its state is
// shown by a shape as well as a colour: a thick dashed outline on what's being tried on, a tick and "Equipped" on what's
// worn, a lock on what can't be had yet, a small tick and "Owned" on what's owned.
function wardTileState(it, mode) {
  if (it.id === 'toShop') return { kind: 'more' };
  const worn = lookOf(PROF.list[PROF.cur]), own = wardOwns(it), eq = worn[it.slot] === it.id, trying = !eq && wearsIt(WD.draft, it);
  if (eq) return { kind: 'equipped', trying };
  if (own) return { kind: 'owned', trying };
  if (!wardOpen(it)) return { kind: 'locked', trying, text: wardLockTip(it) };
  return { kind: 'price', trying, text: it.price + ' coins', can: save.coins >= it.price };
}
const WT_LINE = 25; // the tile's two text lines, centre to centre
function wardTile(t, tw, th, mode) {
  const it = t.it, st = wardTileState(it, mode), L = WD.draft, eq = st.kind === 'equipped';
  ctx.save(); ctx.translate(t.x, t.y);
  rr(-tw / 2, -th / 2, tw, th, 18); fs(eq ? '#fff1c8' : st.kind === 'locked' || st.kind === 'price' ? '#fbf4ee' : '#ffffff', eq ? 4 : 2, eq ? '#f0a020' : '#e6cbb9');
  if (st.trying) { ctx.save(); ctx.setLineDash([10, 7]); rr(-tw / 2 + 3, -th / 2 + 3, tw - 6, th - 6, 15); fs(null, 4.5, '#8a52c8'); ctx.restore(); }
  const stateY = th / 2 - 6 - TY.min / 2, nameY = stateY - WT_LINE, top = -th / 2 + 8, picH = Math.max(20, nameY - TY.min / 2 - 4 - top);
  blit(wardThumb(it, L, tw - 16, picH), 0, top + picH / 2, tw - 16, picH);
  if (st.kind === 'more') { fittedLabel(it.name, 0, nameY + WT_LINE / 2, tw - 16, TY.min, '#a0600a', 700); ctx.restore(); return; }
  fittedLabel(it.name, 0, nameY, tw - 12, TY.min, INK, 700);
  // the second line, with its own shape in front: a lock, a coin, a tick
  const line2 = (s, col, icon) => { ctx.font = `700 ${TY.min}px ${FONT}`; const iw = icon ? 22 : 0, tw2 = Math.min(tw - 12 - iw, ctx.measureText(s).width), x0 = -(tw2 + iw) / 2;
    if (icon) icon(x0 + 8, stateY); fittedLabel(s, x0 + iw + tw2 / 2, stateY, tw - 12 - iw, TY.min, col, 700); };
  const tick = (x, y) => { circ(x, y, 8.5, '#25855a', 0); line(x - 4.5, y, x - 1, y + 3.5, 2.6, '#fff'); line(x - 1, y + 3.5, x + 5, y - 3.5, 2.6, '#fff'); };
  if (st.kind === 'equipped') line2('Equipped', '#25855a', tick);
  else if (st.kind === 'owned') line2(mode === 'shop' ? 'Owned' : st.trying ? 'Trying on' : 'Owned', mode === 'shop' || !st.trying ? '#257449' : '#7a46b0', mode === 'shop' || !st.trying ? tick : null);
  else if (st.kind === 'locked') line2(st.text, '#7a6258', (x, y) => lockIcon(x, y + 1, 0.4));
  else line2(st.text, st.can ? '#653603' : '#8a6a5c', (x, y) => coinIcon(x, y, 8.5));
  if (eq) selectionMark(tw / 2 - 16, -th / 2 + 16);
  ctx.restore();
}
// the button under the preview: Wear it in the wardrobe; in the Shop, Buy for the item last tapped, then Wear it.
// Just after a purchase it says "Bought!" for a moment and takes no taps, so a double tap can't buy and wear in one go.
const wardNow = () => performance.now();
function wardAction(mode) {
  const B = wardBox(), y = B.b - SP.m - 36, worn = lookOf(PROF.list[PROF.cur]), same = WD.draft.kind === worn.kind && WARD_TABS.every(t => t.slots.every(s => WD.draft[s] === worn[s]));
  const it = WD.sel && WARD_BY[WD.sel], w = B.pw - 2 * SP.m, x = B.px + B.pw / 2;
  if (mode === 'shop' && WD.boughtAt && wardNow() - WD.boughtAt < 900) return { x, y, w, kind: 'bought', label: 'Bought!', col: '#9fd8b8' };
  if (mode === 'shop' && it && !wardOwns(it)) {
    if (!wardOpen(it)) return { x, y, w, kind: 'locked', label: wardLockText(it), col: '#cdbfb8' };
    if (save.coins < it.price) return { x, y, w, kind: 'short', label: (it.price - save.coins) + ' more coins', col: '#e0d4cc' };
    return { x, y, w, kind: 'buy', label: 'Buy  ' + it.price, col: '#ffc23d', price: it.price };
  }
  return { x, y, w, kind: same ? 'worn' : 'wear', label: same ? 'Wearing' : 'Wear it', col: same ? '#9fd8b8' : '#4fcf7a' };
}
// Browsing species changes just the draft. Keep the same profile, wallet,
// unlocks and selected shop item. Only Wear it commits the new portrait.
function wardSpeciesButtons() {
  const B=wardBox(), y=B.t+52; // (the 88 tap boxes keep 8 CSS px from the tabs and the grid on the smallest phone)
  return [{x:B.px+44,y,d:-1}, {x:B.px+B.pw-44,y,d:1}];
}
function wardChooseKind(dir) {
  const i = KINDS.findIndex(k => k.kind === WD.draft.kind);
  const entry = KINDS[(i + dir + KINDS.length) % KINDS.length];
  const current = PROF.list[PROF.cur];
  WD.draft.kind = entry.kind;
  WD.draft.col = entry.kind === current.kind ? current.col : entry.cols[0];
}
function wardSpecies() {
  const B=wardBox(), name=WD.draft.kind;
  const label=name[0].toUpperCase()+name.slice(1);
  const mid=B.px+B.pw/2;
  pill(B.px+16,B.t+29,B.pw-32,46,'#fffaf2','#edc9ac');
  fittedLabel(label,mid,B.t+51,B.pw-142,24,'#64352c',700);
  for(const {x,y,d} of wardSpeciesButtons()) {
    circ(x,y,26,'#bd8bea',2.5,'#8659be');
    ctx.beginPath();
    ctx.moveTo(x-d*4,y-9);ctx.lineTo(x+d*5,y);ctx.lineTo(x-d*4,y+9);
    ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.stroke();
  }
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
  wardSpecies();
  const topOfPortrait = B.t + 79, bottomOfPortrait = act.y - 36;
  drawChefIn(WD.draft, B.px + SP.m, topOfPortrait, B.pw - 2 * SP.m, bottomOfPortrait - topOfPortrait);
  ctx.save(); ctx.translate(act.x, act.y); const kb = bS('wact').v; ctx.scale(kb, kb);
  button(0, 0, act.w, 72, act.col);
  if (act.kind === 'buy') { coinIcon(-act.w / 2 + 40, -4, 15); fittedLabel(act.label, 16, -4, act.w - 72, 26, '#ffffff', 700, shade(act.col, -0.5)); }
  else if (act.kind === 'locked' || act.kind === 'short') { if (act.kind === 'locked') lockIcon(-act.w / 2 + 24, -4, 0.5); else coinIcon(-act.w / 2 + 26, -4, 13); wrapLabel(act.label, 14, -4, act.w - 64, TY.min, '#6a5a54', 700, 2, 24); }
  else fittedLabel(act.label, 0, -4, act.w - 28, 26, '#ffffff', 700, shade(act.col, -0.5));
  ctx.restore();
  // the grid: a soft tray the list scrolls in, a heading for each kind of piece, and a scroll bar
  const G = wardGrid(mode), v = G.view;
  rr(v.x, v.y, v.w, v.h, 22); fs('rgba(255,255,255,.4)', 0);
  ctx.save(); rr(v.x, v.y, v.w, v.h, 22); ctx.clip();
  for (const h of G.heads) if (h.y > v.y - WG_HEAD && h.y < v.y + v.h + WG_HEAD) {
    ctx.save(); ctx.textAlign = 'left'; txt(h.label, v.x + 14, h.y, TY.label, '#8a4a36', 'left', 700); ctx.font = `700 ${TY.label}px ${FONT}`;
    const lw = ctx.measureText(h.label).width, cnt = mode === 'shop' ? h.own + ' of ' + h.n + ' owned' : h.n > 1 ? h.own + ' owned' : '';
    if (cnt) { ctx.font = `700 ${TY.min}px ${FONT}`; const cw = ctx.measureText(cnt).width; txt(cnt, v.x + v.w - 14 - cw, h.y + 1, TY.min, '#9a6a56', 'left', 700); line(v.x + 24 + lw, h.y + 2, v.x + v.w - 26 - cw, h.y + 2, 2, 'rgba(201,139,106,.35)'); }
    else line(v.x + 24 + lw, h.y + 2, v.x + v.w - 14, h.y + 2, 2, 'rgba(201,139,106,.35)');
    ctx.restore(); }
  for (const t of G.all) if (G.seen(t)) wardTile(t, G.tw, G.th, mode);
  ctx.restore();
  if (G.max > 0) { // the bar: where in the list you are, and how much more there is
    const bx = v.x + v.w + 9, trackT = v.y + 16, trackH = v.h - 32, k = v.h / (v.h + G.max), bh = Math.max(44, trackH * k), by = trackT + (trackH - bh) * clamp(WD.scroll / G.max, 0, 1);
    rr(bx - 4, trackT, 8, trackH, 4); fs('rgba(160,110,90,.18)', 0); rr(bx - 4, by, 8, bh, 4); fs('#c98b6a', 0); }
}
function wardTap(it, mode, x, y) {
  // Get more: the Shop's Chef tab on the same tab (Hats, Face, ...), and the Shop's Back comes back here
  if (it.id === 'toShop') { sfx.pop(1.1); backTo = 'wardrobe'; shopTab = 4; WD.mode = ''; go('shop'); return; }
  WD.sel = it.id;
  if (mode !== 'shop' && !wardOwns(it)) { sfx.no(); return; }
  putOn(WD.draft, it); sfx.pop(1.05); // (trying on: only the preview changes, nothing is saved or spent)
  if (!S().reduceMotion) burst(x, y - 20, 6, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#ff8fb3'], speed: 160, g: 200, size: 9, life: 0.6 });
}
function wardWear(next) {
  const dressed = { ...PROF.list[PROF.cur], kind:next.kind, col:next.col, ...lookFields(next) };
  const prof = { ...PROF, list: PROF.list.map((p, i) => (i === PROF.cur ? dressed : p)) };
  if (!saveProfiles(prof)) { saveProfiles(PROF); saveNotice(false); return false; } // (the old look written back: nothing half-saved)
  PROF = prof; useChefLook();
  // a copy in the save too, so a new look alone counts as a change and Save & Sync sends it (the look itself travels on the profile)
  save.look = { kind:next.kind, col:next.col, ...lookFields(next) }; persist();
  return true;
}
function wardDown(s, mode, p) {
  wardEnsure(mode);
  for (const {x,y,d} of wardSpeciesButtons()) {
    if (inBox(s,x,y,88,88)) { wardChooseKind(d); sfx.pop(); return true; } // (88: 44 CSS px on the smallest phone)
  }
  const top = wardTop().top;
  for (let i = 0; i < WT_N; i++) if (inBox(s, wardTabX(i), top + 44, WT_W, 88)) { bS('wtab' + i).kick(-5); if (WD.tab !== i) { WD.tab = i; WD.scroll = 0; WD.v = 0; } sfx.pop(); return true; }
  const act = wardAction(mode);
  if (inBox(s, act.x, act.y, act.w + 8, 88)) {
    if (act.kind === 'buy') {
      const it = WARD_BY[WD.sel];
      askBuy({ name: it.name, cost: it.price, line: 'Yours to keep', sub: 'Then tap Wear it to put it on',
        pic: (x, y) => blit(wardThumb(it, WD.draft, 104, 104), x, y, 104, 104),
        yes: () => {
          if (!wardBuy(it)) { bS('wact').kick(-4); sfx.no(); return; }
          WD.boughtAt = wardNow();
          sfx.buy(); buzz(20); burst(act.x, act.y - 120, 24, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#4fcf7a'], speed: 360, g: 300, size: 12 });
          popup(act.x, act.y - 70, it.name + '!', '#ffffff', 28);
        } });
    } else if (act.kind === 'wear') {
      // only what's owned is put on: anything just tried on in the Shop goes back to what was worn
      const worn = lookOf(PROF.list[PROF.cur]), next = { ...WD.draft };
      for (const it of WARD) if (wearsIt(next, it) && !wardOwns(it)) next[it.slot] = worn[it.slot];
      if (!wardWear(next)) { bS('wact').kick(-4); sfx.no(); return true; }
      WD.draft = lookOf(PROF.list[PROF.cur]); WD.sel = null; sfx.fanfare(); saveNotice(true, 'Looking good!');
      if (mode === 'wardrobe') go(WD.from || 'chefs');
    } else if (act.kind === 'short') { bS('wact').kick(-4); sfx.no(); popup(act.x, act.y - 70, 'Keep cooking to earn ' + (WARD_BY[WD.sel].price - save.coins) + ' more!', '#ffffff', 24); }
    else { bS('wact').kick(-4); if (act.kind !== 'bought') sfx.no(); }
    return true;
  }
  return wardGridDown(p, mode);
}
function wardHint(mode) {
  wardEnsure(mode);
  const G = wardGrid(mode), t = G.tiles.find(q => q.it.id !== 'toShop' && !wearsIt(WD.draft, q.it) && (mode !== 'shop' || wardOwns(q.it) || (wardOpen(q.it) && save.coins >= q.it.price)));
  if (t) showHint({ type: 'tap', x: t.x, y: t.y }); else { const a = wardAction(mode); showHint({ type: 'tap', x: a.x, y: a.y }); }
}
screens.wardrobe = {
  enter() { Snd.setMood('menu'); wardReset('wardrobe'); },
  update(dt) { for (let i = 0; i < WT_N; i++) bS('wtab' + i).update(dt); bS('wact').update(dt); wardScrollUpdate(dt); },
  draw() { drawMapBg(false); menuTitle('Dress up', '#b63858'); wardDraw('wardrobe'); drawParts(); },
  down(p) { return wardDown(p.s, 'wardrobe', p); },
  move(p) { wardMove(p); },
  up(p) { wardUp(p, 'wardrobe'); },
  hint() { wardHint('wardrobe'); }
};
// Older code opens the wardrobe through dressStart().
function dressStart() { WD.from = null; go('wardrobe'); }

/* ---- the Shop's Chef tab (drawn and tapped from screens.shop in e_screens.js when shopTab is 4) ---- */
SHOP_TABS.push([4, 0, 'Chef', '#b07ae0']);
{
  const sh = screens.shop, e0 = sh.enter, u0 = sh.update, m0 = sh.move, up0 = sh.up;
  sh.move = function (p) { if (shopTab === 4) wardMove(p); else m0?.call(this, p); };
  sh.up = function (p) { if (shopTab === 4 && WD.drag) wardUp(p, 'shop'); else up0?.call(this, p); };
  sh.enter = function () { e0.call(this); WD.mode = ''; }; // a fresh try-on each visit
  sh.update = function (dt) { u0.call(this, dt); if (shopTab !== 4 && WD.mode === 'shop') WD.mode = ''; for (let i = 0; i < WT_N; i++) bS('wtab' + i).update(dt); bS('wact').update(dt); if (shopTab === 4) wardScrollUpdate(dt); }; // (another Shop tab drops the try-on)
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
    const d = cpDress(); if (inBox(s, d.x, d.y, d.w, 88)) { sfx.pop(1.1); WD.from = null; go('wardrobe'); return true; }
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

/* ---- the characters are pictures (zr_chars.js): every piece placed from the picture's own fit points ----
   chPicHead(c, x, y, r) gives the picture's points in stage units, and its fit points (fit: seat, top, ears, clip,
   cheeks, pin, grip, per picture, tools/charpics.py FIT). The chef is always a chef: the chef picture (its toque painted
   on) with the toque, the hatless chef picture (chefb-<kind>) with any other hat or none. Guests' hats, glasses and bows
   (their acc) go on their mood pictures the same way. Everything moves with the picture's breathing, sway and squash. */
// sprites with a character in them (thumbnails, the kitchens' chef face) are kept apart until every picture has loaded
const wardPicKey = () => {
  for (const a of Object.values(STUDIO_ART)) if (!paintReady(a.im)) return 'pl|';
  for (const id in PAINT_ART) if (!paintReady(PAINT_ART[id].im)) return 'pl|';
  for (const n in PAINT_LAY) if (PAINT_LAY[n].paw && !paintReady(PAINT_LAY[n].paw.im)) return 'pl|';
  for (const n in CH_PIC_ART) { const a = CH_PIC_ART[n]; if (!(a.im.complete && a.im.naturalWidth)) return 'pl|'; } return 'p|'; };
// the transform picCritter draws the picture with (breathing, sway, squash, the bounce on a new mood)
function picFrame(c, x, y, r, sq, H) {
  const mo = S().reduceMotion, seed = c.arr || 0, breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + seed) * 0.012, sway = mo ? 0 : Math.sin(T * 1.6 + seed * 1.3) * 0.018, sv = clamp(sq, 0.7, 1.4);
  const bt = c._pmT === undefined || mo ? 1 : (T - c._pmT) / 0.35, bounce = bt < 1 ? 1 + Math.sin(bt * Math.PI) * 0.07 : 1;
  const px = x, py = H.layout === 'counter' ? y + r : H.base;
  ctx.translate(px, py); if (sway) ctx.rotate(sway); ctx.scale(sv / breathe * bounce, breathe / sv * bounce); ctx.translate(-px, -py);
}
// behind the picture: a hat's band over the head (heart boppers, bunny ears)
/* ---- the wear reference: pieces drawn for each animal (src/art/wear/<animal>.svg, built into WEAR by tools/wear.py) ----
   Jared (Dec 17): "redesign each item for each set of character. Piece by piece." An animal's pieces are drawn on its
   hatless chef picture (chefb-<kind>) in that picture's pixels, and reused on its other pictures (the toque chef, the
   guest moods) moved, sized and turned by their fit points: a hat by its seat, glasses and blush by the eyes, a clip by
   its spot, a pin by the knot, a held item by the paw. A picture can have its own drawing of a piece instead. A piece
   names an over-path (data-over): the picture's own ears or paw drawn again on top of it, so ears come through a hat and
   fingers close round a handle. Pieces an animal hasn't got yet fall back to the drawings above (wardHat and the rest). */
const wearKind = n => n.replace(/^chefb?-/, '').replace(/-(happy|wait|upset)$/, '');
const WEAR_PATH = new Map();
const wearPath = d => { let p = WEAR_PATH.get(d); if (!p) { p = new Path2D(d); WEAR_PATH.set(d, p); } return p; };
function wearPaint(f) {
  if (typeof f === 'string') return f;
  const g = f.l ? ctx.createLinearGradient(f.l[0], f.l[1], f.l[2], f.l[3]) : ctx.createRadialGradient(f.r[3], f.r[4], 0, f.r[0], f.r[1], f.r[2]);
  for (const [o, c, a] of (f.l || f.r)[f.l ? 4 : 5]) g.addColorStop(o, a === 1 ? c : hexA(c, a));
  return g;
}
function wearOps(ops) {
  const a0 = ctx.globalAlpha;
  for (const [d, fill, stroke, w, m, al] of ops) {
    ctx.save(); if (m) ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    const P = wearPath(d);
    if (fill) { ctx.globalAlpha = a0 * (al === 1 ? 1 : al[0]); ctx.fillStyle = wearPaint(fill); ctx.fill(P); }
    if (stroke) { ctx.globalAlpha = a0 * (al === 1 ? 1 : al[1]); ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = stroke; ctx.stroke(P); }
    ctx.restore();
  }
}
// a picture's own pixels to stage units, for a picture the animal's SVG has a group for
const wearPicM = (H, W) => { const z = W.size[H.picture]; return z && [H.img.w / z[0], 0, 0, H.img.h / z[1], H.img.ox, H.img.oy]; };
// the move that takes a point B (turned and sized about it) to T: translate(T) rotate(r) scale(k) translate(-B)
const wearSim = (B, T, k, r) => { const c = Math.cos(r) * k, s = Math.sin(r) * k; return [c, s, -s, c, T.x - (c * B.x - s * B.y), T.y - (s * B.x + c * B.y)]; };
// The piece for picture H (its own, or the animal's base drawing moved onto it by the slot's fit points) and the
// matrix from the piece's pixels to stage units; null when the animal has no drawing of it (the old drawing is used).
function wearPiece(H, id) {
  const W = typeof WEAR !== 'undefined' && WEAR[wearKind(H.picture)]; if (!W || !H.fit) return null;
  const own = W.pics[H.picture]?.[id];
  if (own) return { it: own, m: wearPicM(H, W), W };
  const it = W.pics[W.base]?.[id], A = CHAR_ANCH[W.base], z = W.size[W.base]; if (!it || !A) return null;
  const P = q => ({ x: q[0] * z[0], y: q[1] * z[1] }), F = H.fit, ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const bs = [P(A.sl), P(A.sr)], ts = [F.sl, F.sr], k0 = H.w / (A.hw * z[0]), dr = ang(ts[0], ts[1]) - ang(bs[0], bs[1]);
  let m;
  if (it.slot === 'hat') m = wearSim(mid(bs[0], bs[1]), mid(ts[0], ts[1]), Math.hypot(ts[1].x - ts[0].x, ts[1].y - ts[0].y) / Math.hypot(bs[1].x - bs[0].x, bs[1].y - bs[0].y), dr);
  else if ((it.slot === 'face' || it.slot === 'cheek' || it.slot === 'blush') && A.ey && F.ey) {
    // each half on its own eye or cheek: one scale (the eyes' distance) and one tilt (the eyes' angle) for both, the far
    // lens a little smaller where one eye is drawn smaller (a turned face)
    const be = [{ x: A.ey[0] * z[0], y: A.ey[1] * z[1], r: A.ey[2] * z[0] }, { x: A.ey[3] * z[0], y: A.ey[4] * z[1], r: A.ey[5] * z[0] }], te = [F.ey.l, F.ey.r];
    const k = Math.hypot(te[1].x - te[0].x, te[1].y - te[0].y) / Math.hypot(be[1].x - be[0].x, be[1].y - be[0].y), rot = ang(te[0], te[1]) - ang(be[0], be[1]);
    const cheek = it.slot === 'blush' || it.slot === 'cheek', bp = cheek ? [P(A.kl), P(A.kr)] : be, tp = cheek ? [F.kl, F.kr] : te;
    const kl = te[0].r / be[0].r, kr = te[1].r / be[1].r, side = q => cheek ? 1 : clamp(q / ((kl + kr) / 2), 0.86, 1.1);
    return { it, W, split: (bp[0].x + bp[1].x) / 2, halves: [wearSim(bp[0], tp[0], k * side(kl), rot), wearSim(bp[1], tp[1], k * side(kr), rot)] };
  }
  else if (it.slot === 'face' || it.slot === 'cheek' || it.slot === 'blush') {
    const be = [{ x: A.elx * z[0], y: A.eye * z[1] }, { x: A.erx * z[0], y: A.eye * z[1] }], E = H.eyes || { l: H.x - H.w * 0.2, r: H.x + H.w * 0.2 }, te = [{ x: E.l, y: H.eye }, { x: E.r, y: H.eye }];
    m = wearSim(mid(be[0], be[1]), mid(te[0], te[1]), (te[1].x - te[0].x) / (be[1].x - be[0].x), H.picture.startsWith('chef-') ? 0 : dr);
  }
  else if (it.slot === 'clip') m = wearSim(P(A.cl), F.cl, k0, F.cl.a - A.cl[2] * Math.PI / 180);
  else if (it.slot === 'neck') m = wearSim(P(A.pn), F.pn, k0, 0);
  else m = wearSim(P(A.gp), F.gp, k0, F.gp.a - A.gp[2] * Math.PI / 180);
  return { it, m, W };
}
// the picture's over-path (its ears, its paw) drawn again on top of a piece
const WEAR_OVER = new Map();
function wearOver(H, W, name) {
  const ops = W.over[H.picture]?.[name], M = wearPicM(H, W), a = CH_PIC_ART[H.picture]; if (!ops || !M || !a) return;
  const key = H.picture + '|' + name; let p = WEAR_OVER.get(key);
  if (!p) { p = new Path2D(); for (const [d, m] of ops) p.addPath(wearPath(d), m ? new DOMMatrix(m) : undefined); WEAR_OVER.set(key, p); }
  const z = W.size[H.picture];
  ctx.save(); ctx.transform(M[0], M[1], M[2], M[3], M[4], M[5]); ctx.clip(p); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(a.im, 0, 0, z[0], z[1]); ctx.restore();
}
// draws a piece's back or front from the animal's own art; false when it has none (the caller draws the old piece)
function wearDraw(H, id, layer) {
  const P = wearPiece(H, id); if (!P) return false;
  const ops = P.it[layer];
  if (ops.length && P.halves) P.halves.forEach((m, i) => { // each half clipped at the split, on its own anchor
    ctx.save(); ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]); ctx.beginPath(); ctx.rect(i ? P.split : P.split - 4000, -4000, 4000, 8000); ctx.clip(); wearOps(ops); ctx.restore(); });
  else if (ops.length) { ctx.save(); ctx.transform(P.m[0], P.m[1], P.m[2], P.m[3], P.m[4], P.m[5]); wearOps(ops); ctx.restore(); }
  if (layer === 'front' && P.it.over) wearOver(H, P.W, P.it.over);
  return true;
}
// the stage box a piece of the animal's art covers (for drawChefIn), or null
function wearBox(H, id) {
  const P = wearPiece(H, id); if (!P) return null;
  const [x0, y0, x1, y1] = P.it.box, out = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 };
  for (const m of P.halves || [P.m]) for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { const X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; out.l = Math.min(out.l, X); out.r = Math.max(out.r, X); out.t = Math.min(out.t, Y); out.b = Math.max(out.b, Y); }
  return out;
}
/* ---- the painted wardrobe (Dec 18 2026; Jared: "use the plan"; docs/research/reports/Dress up accessory fitting.md) ----
   Every item is one picture painted in the characters' own style (src/art/wear/paint, tools/paint.py), shared by all
   the animals and placed on each picture's fit points: a hat on the seat line (sized from it, turned with it, lifted
   toward the top of the skull for small crowns), glasses with each lens on an eye,
   a clip, pin or sticker on its point, a held item with its grip in the paw. The paw is layered
   over the handle and raised frog eyes over the brim. See art/wear/paint.json for the landmarks. */
// A pose is measured in the original drawing at width 240. One uniform
// conversion keeps the chef card, shop tile, badge and guest in agreement.
function wardrobeFit(n, I, F) {
  const data = PAINT.poses[n];
  if (!F || !data) return F;
  const [lx, ly, rx, ry, cx, cy, width, depth, ax, ay, bx, by, clipX, clipY, minX, maxX] = data;
  const unit = I.w / 240, pt = (x, y) => ({ x: I.ox + unit*x, y: I.oy + unit*y });
  const tilt = Math.atan2(ry-ly, rx-lx), cos = Math.cos(tilt), sin = Math.sin(tilt);
  const local = (x,y) => pt(cx + x*cos - y*sin, cy + x*sin + y*cos);
  const kind = wearKind(n), frog = kind === 'frog';
  const eyeRadius = unit * (rx-lx) * (frog ? .18 : .192);
  const fit = { ...F, unit, temples:[pt(minX,0).x,pt(maxX,0).x], hs: 1, tp: pt(cx,cy), sl: local(-width/2,depth), sr: local(width/2,depth),
    el: pt(ax,ay), er: pt(bx,by), cl: { ...pt(clipX,clipY), a: tilt - .25 },
    ey: { l: { ...pt(lx,ly), r: eyeRadius }, r: { ...pt(rx,ry), r: eyeRadius } } };
  const body = n.startsWith('chefb-') && PAINT.body[kind];
  if (body) {
    const [gx,gy,angle,px,py,x1,y1,x2,y2] = body;
    fit.gp = { ...pt(gx,gy), a: angle * Math.PI/180, paw: 16*unit };
    fit.pn = pt(px,py);
    fit.kl = pt(x1,y1); fit.kr = pt(x2,y2);
  }
  return fit;
}

// Resize the rims about the two pupils independently. Only the bridge
// stretches across the space left between the frames.
function drawSpectacles(A, id, ratio) {
  const [left,right] = PAINT_LENS[id], w = A.w, h = A.h;
  const l=left[0]*w,r=right[0]*w,mid=(l+r)/2, cy=h*.50;
  const seam=w*.023, x1=l+(mid-seam-l)*ratio, x2=r+(mid+seam-r)*ratio;
  ctx.drawImage(A.im,mid-seam,0,seam*2,h,x1-1,cy*(1-ratio),x2-x1+2,h*ratio);
  for (const side of [-1,1]) {
    const x=side<0?l:r;
    ctx.save();ctx.translate(x,cy);ctx.scale(ratio,ratio);ctx.translate(-x,-cy);
    // Hide the folded-back tips of the stock frame below the hinges.
    ctx.beginPath();
    ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,h*.55);
    ctx.lineTo(w*.927,h*.6);ctx.lineTo(w*.86,h);ctx.lineTo(w*.14,h);
    ctx.lineTo(w*.073,h*.6);ctx.lineTo(0,h*.55);ctx.closePath();ctx.clip();
    const start=side<0?0:mid+seam, width=side<0?mid-seam:w-start;
    ctx.drawImage(A.im,start,0,width,h,start,0,width,h);
    ctx.restore();
  }
}

// Fold the spectacle arms back to the visible temples. The near arm
// can be much longer on a three-quarter portrait.
function glassesArms(H,id) {
  const F=H.fit, {l,r}=F.ey, [left,right]=F.temples;
  const ink={glasses:'#79452a',pinkspecs:'#c34269',shades:'#292539',diamondspecs:'#a59698'}[id];
  const u=F.unit;
  ctx.save();ctx.lineCap='round';
  for(const [q,x,sign] of [[l,left,-1],[r,right,1]]){
    if ((x-q.x)*sign < (r.x-l.x)*.39) continue;
    const y=q.y-8*u;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x,q.y-13*u,q.x+sign*(r.x-l.x)*.35,q.y-4*u);
    ctx.lineWidth=u*5.5;ctx.strokeStyle=ink;ctx.stroke();
    ctx.lineWidth=u*1.6;ctx.strokeStyle='#ffffff66';ctx.stroke();
  }
  ctx.restore();
}

// Move clips onto the fabric of full hats. Keep them away from a
// flower and the tops of raised frog eyes.
function clipOn(H,hat) {
  const F=H.fit, S=wardSeat(F), frog=wearKind(H.picture)==='frog' && !H.picture.startsWith('chefb-');
  const side=F.cl.x>S.x?1:-1;
  const on=(x,y)=>({x:S.x+S.u*(x*Math.cos(S.a)-y*Math.sin(S.a)),y:S.y+S.u*(x*Math.sin(S.a)+y*Math.cos(S.a))});
  if (H.picture.startsWith('chefb-')) {
    // Keep the second decoration clear of sewn badges, fruit and bows.
    if (STUDIO_BANDS.has(hat)) return paintPlace(H,hat)?.clip ?? F.cl;
    if (hat==='toque') return studioToque(H,wearKind(H.picture)).clip;
    if (WIDE_BRIM[hat]) return studioWideBrim(H,wearKind(H.picture),hat).clip;
    if (STUDIO_PATTERNS[hat]) {
      // Keep the pin clear of the visor's flower.
      const [a,b,c,d,e,f]=studioPattern(H,wearKind(H.picture),hat).m;
      const bill=hat==='cap' || hat==='starcap';
      const x=hat==='citrusvisor' ? 42 : hat==='beret' ? 26 : bill ? -33 : -40;
      const y=hat==='beret' ? -36 : bill ? -11 : x>0 ? -20 : -12;
      return { x:e+a*x+c*y, y:f+b*x+d*y, a:Math.atan2(b,a)-.10 };
    }
    if (STUDIO_PIN[hat]) return studioPin(H,hat);
    if (H.picture==='chefb-frog') {
      if (hat==='bow'||hat==='flower') return on(.50,-.23);
      if (['goggles','flowercrown','rosecrown'].includes(hat)) return on(-.78,-.22);
      return on(-.62,-.26);
    }
  }
  if (hat==='beanie') return on(side*.38,-.38);
  if (['santa','nightcap','cap','visor','headband','sunhat','witch','beret','piratebandana','citrusvisor','berryberet','berrywrap','heartwrap','lilycap','sunflowerhat','starnight','hollyhat','starcap','starwitch'].includes(hat))
    return frog ? on(side*.22, -.57) : on(side*.54, -.45);
  if (hat==='toque') return on(side*.29,frog?-.44:-.25);
  if (frog) {
    if (hat==='bow'||hat==='flower') return on(-.70,-.34);
    if (['crown','tiara','partyhat','goggles','flowercrown','starcrown'].includes(hat)) return on(-.57,-.38);
    return on(-.05,-.10);
  }
  if (hat==='bow'||hat==='flower') return on(-side*.57,-.02);
  if (hat==='flowercrown'||hat==='rosecrown'||hat==='goggles') return on(-.76,H.picture.startsWith('chefb-') ? .01 : .08);
  return F.cl;
}

function paintSpec(kind, id) {
  const it = PAINT.items[id]; if (!it || !PAINT_ART[id]) return null;
  const K = PAINT.kinds[kind] || {}, sp = { ...it, ...(K['*'] || {}), ...(K[id] || {}) };
  return sp.no ? null : sp;
}
// the move that takes two points of an item (its pixels) onto two stage points: one size and one turn
function paintTwo(u0, u1, v0, v1, k = 1) {
  const a = Math.atan2(v1.y - v0.y, v1.x - v0.x) - Math.atan2(u1.y - u0.y, u1.x - u0.x), sc = Math.hypot(v1.x - v0.x, v1.y - v0.y) / Math.hypot(u1.x - u0.x, u1.y - u0.y);
  return wearSim({ x: (u0.x + u1.x) / 2, y: (u0.y + u1.y) / 2 }, { x: (v0.x + v1.x) / 2, y: (v0.y + v1.y) / 2 }, sc * k, a);
}
// where item id goes on picture H (chPicHead): { m (item pixels to stage units), A (its picture), sp (its numbers) }, or null
function paintPlace(H, id, hat, look) {
  const F = H && H.fit, studio = H?.picture.startsWith('chefb-');
  const kind = F && wearKind(H.picture);
  const A = studio && STUDIO_ART[id] || PAINT_ART[id];
  const sp = F && (studio ? studioSpec(kind,id) : paintSpec(kind,id));
  if (!sp || !A || !paintReady(A.im)) return null;
  const w = A.w, h = A.h, P = q => ({ x: q[0] * w, y: q[1] * h }), rad = d => (d || 0) * Math.PI / 180, ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  let m;
  if (id==='hearts' || (studio && STUDIO_BANDS.has(id))) return studioBand(H,id,A);
  if (studio && STUDIO_PATTERNS[id]) return studioPattern(H,kind,id);
  if (!studio && F.unit && PIC_ACC[id] && STUDIO_PATTERNS[id]) return guestPattern(H,id);
  if (studio && WARD_BY[id]?.slot==='clip' && STUDIO_BANDS.has(hat)) sp.w=Math.min(sp.w,.165);
  if (studio && sp.span) {
    const [l,r] = studioGrips(H), centre = { x:(l.x+r.x)/2, y:(l.y+r.y)/2 };
    // With a bow, hold the prop higher on its sides. This exposes
    // the collar without shifting either paw.
    const bow=look?.neck==='bowtie';
    const width = Math.max((bow ? .395 : sp.span)*H.w, r.x-l.x - (l.rx+r.rx)*.52);
    // Keep the opening of a tall container below the mouth. Preserve its
    // width so both hands can still curl around the sides.
    const maxHeight = H.w*(id==='icingbag' ? .55 : bow ? .445 : .475);
    sp.sy = Math.min(1,maxHeight/(width*h/w));
    if (bow) {
      const grip=(centre.y-F.pn.y-.045*H.w)/(width*h/w*sp.sy);
      const minGrip=id==='honeyjar' || id==='potion' ? .48 : id==='juicecup' ? .425 : .34;
      sp.a=[sp.a[0],clamp(grip,minGrip,sp.a[1])];
    }
    m = wearSim(P(sp.a),centre,width/w,ang(l,r));
  } else if (sp.by === 'seat') {
    const L = Math.hypot(F.sr.x - F.sl.x, F.sr.y - F.sl.y) * (F.hs || 1), a = ang(F.sl, F.sr), M = { x: (F.sl.x + F.sr.x) / 2, y: (F.sl.y + F.sr.y) / 2 }, on = sp.on || 0;
    const B = { x: M.x + (F.tp.x - M.x) * on, y: M.y + (F.tp.y - M.y) * on }, dx = (sp.dx || 0) * L, dy = (sp.dy || 0) * L, c = Math.cos(a), sn = Math.sin(a);
    m = wearSim(P(sp.a), { x: B.x + dx * c - dy * sn, y: B.y + dx * sn + dy * c }, L * sp.w * (sp.sc || 1) / w, a + rad(sp.r));
  } else if (sp.by === 'eyes' || sp.by === 'eye') {
    // each eye: its measured point (FIT eyes) or, where only the eye line was measured, the eyes found by colour (EYES)
    const Ls = PAINT_LENS[id], E = F.ey || H.eyes && { l: { x: H.eyes.l, y: H.eye, r: H.eyes.w / 2 }, r: { x: H.eyes.r, y: H.eye, r: H.eyes.w / 2 } }; if (!Ls || !E) return null;
    if (sp.by === 'eyes') m = paintTwo(P(Ls[0]), P(Ls[1]), E.l, E.r, sp.k || 1);
    else m = wearSim(P(Ls[0]), E.r, E.r.r * (sp.k || 1.9) / (Ls[0][2] * w), ang(E.l, E.r) + rad(sp.r));
  } else {
    const W = WARD_BY[id];
    let at = sp.by === 'clip' ? (hat && W?.slot === 'clip' ? clipOn(H,hat) : F.cl) : sp.by === 'pin' ? F.pn : sp.by === 'cheek' ? F.kl : F.gp;
    if (studio && sp.by==='pin' && H.layout==='stand' && PAINT.items[look?.held]?.span) at=studioPinFit(H,id,sp);
    if (studio && sp.by==='cheek') at=studioSticker(H,look?.face);
    if (studio && W?.slot==='clip' && (STUDIO_PIN[hat] || WIDE_BRIM[hat])) {
      sp.w=Math.min(sp.w,hat==='piratebandana' ? .145 : .20);
    }
    if (studio && W?.slot==='clip' && hat==='toque') {
      // Keep wide bows and pins inside the exposed section of the cuff.
      const limit=kind==='fox' || kind==='frog' ? .165 : STUDIO_TOQUE_EARS[kind] ? .21 : .26;
      sp.w=Math.min(sp.w,limit);
    }
    const base = sp.by === 'grip' ? F.gp.a : sp.by === 'clip' && W?.slot === 'clip' ? (at.a ?? F.cl.a) : ang(F.sl, F.sr);
    m = wearSim(P(sp.a), { x: at.x + (sp.dx || 0) * H.w, y: at.y + (sp.dy || 0) * H.w }, sp.by === 'grip' ? H.w * sp.h / h : H.w * sp.w / w, base + rad(sp.r));
  }
  if (sp.sy) { // squashed (or stretched) up and down about its anchor: a headband's arch to the height of this animal's dome
    const ay = sp.p ? (sp.p[0][1] + sp.p[1][1]) / 2 * h : sp.a ? sp.a[1] * h : h / 2, t = ay * (1 - sp.sy);
    m = [m[0], m[1], m[2] * sp.sy, m[3] * sp.sy, m[2] * t + m[4], m[3] * t + m[5]];
  }
  if (sp.mirror) m = [-m[0],-m[1],m[2],m[3],m[4]+w*m[0],m[5]+w*m[1]];
  if (studio && sp.by==='seat') studioClearEyes(H,id,m,A);
  return { m, A, sp, draw: sp.lens ? () => drawSpectacles(A,id,sp.lens) : null };
}
function paintDraw(H, id, hat, look) {
  const P = paintPlace(H, id, hat, look); if (!P) return false;
  if (H.picture.startsWith('chefb-') && ['glasses','pinkspecs','goldspecs'].includes(id)) {
    studioFrames(H,id);
    return true;
  }
  if (P.sp?.lens && H.fit.temples) glassesArms(H,id);
  const contact=H.picture.startsWith('chefb-') && (WIDE_BRIM[id] || (!P.draw && STUDIO.hems[id]));
  if (contact) studioContact(H,id,P);
  const m = P.m; ctx.save(); ctx.transform(...m); ctx.imageSmoothingQuality = 'high';
  if (id==='gingham') studioBow(P.A);
  else if (P.draw) P.draw();
  else {
    if (!contact && H.layout === 'stand' && P.sp.by !== 'grip') {
      const scale = Math.hypot(m[0],m[1]);
      ctx.save();ctx.globalAlpha *= .14;
      ctx.drawImage(P.A.im,0,H.w*.012/scale,P.A.w,P.A.h);ctx.restore();
    }
    ctx.drawImage(P.A.im,0,0,P.A.w,P.A.h);
  }
  ctx.restore();
  return true;
}
// the stage box a painted item covers, or null
function paintBox(H, id, hat, look) {
  const P = paintPlace(H, id, hat, look); if (!P) return null;
  const m = P.m, out = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 };
  const {l,t,r,b} = P.bounds || {l:0,t:0,r:P.A.w,b:P.A.h};
  for (const [x, y] of [[l,t],[r,t],[l,b],[r,b]]) { const X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; out.l = Math.min(out.l, X); out.r = Math.max(out.r, X); out.t = Math.min(out.t, Y); out.b = Math.max(out.b, Y); }
  return out;
}
// one of the picture's own layers (an ear, the paw) drawn again on top, where the picture is
function paintLayer(H, q) {
  if (!q || !paintReady(q.im)) return; const I = H.img;
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(q.im, I.ox + q.x * I.w, I.oy + q.y * I.h, q.w * I.w, q.h * I.h);
}
// what the animal's ears do under hat id: 'front', 'hidden', 'over', or '' (no painted hat)
const paintEar = (kind, hat) => { const sp = hat && paintSpec(kind, hat); return sp && paintReady(PAINT_ART[hat].im) ? sp.ear || 'over' : ''; };
// The mood-change bounce (zr_chars.js) starts in the frame the picture changes; set it before the pieces behind the picture
// are drawn, so the back layer, the picture and the front layer share one transform in every frame.
function picMood(c) { const n = picName(c); if (n && c._pm !== n) { if (c._pm) c._pmT = T; c._pm = n; } }
const raisedBrow=H=>H.picture!=='chefb-frog' && wearKind(H.picture)==='frog';
function picPiecesBack(L, H, o = {}) {
  if (!L.hat || o.noHat || !H.fit) return;
  if (H.picture.startsWith('chefb-') && STUDIO_PATTERNS[L.hat]) {
    studioBandBack(H,L.hat);
    return;
  }
  const placement=paintPlace(H,L.hat);
  if (placement) {
    if (PIC_ACC[L.hat] && STUDIO_PATTERNS[L.hat]) studioBandBack(H,L.hat,placement);
    // The guest frog has no forehead above its eyes. Its own silhouette
    // cuts the brim and the band around both brows.
    if (raisedBrow(H)) {
      if (STUDIO_PATTERNS[L.hat]) paintDraw(H,L.hat);
    }
    return;
  }
  if (!wearDraw(H, L.hat, 'back') && WARD_BACK[L.hat]) wardHatBack(L.hat, wardSeat(H.fit));
}
// Hats and clips together (Dec 18): a hat that covers the clip's spot (a beanie's band, a brim, a beret, a flower crown)
// moves the clip down to just under its edge, on the hair beside it, so both show. The table is how low each such hat
// reaches at the sides, in its seat frame (units of half the seat, down is positive), from the drawings in wardHat.
const WARD_CLIP_UNDER = { beanie: 0.06, nightcap: 0.06, santa: 0.06, cap: 0.08, visor: 0.06, headband: 0.08, sunhat: 0.22, witch: 0.2, beret: -0.12, flowercrown: -0.04, flower: -0.22 };
function wardClipSpot(hat, F) {
  const under = WARD_CLIP_UNDER[hat]; if (under === undefined) return F.cl;
  const S = wardSeat(F), c = Math.cos(S.a), s = Math.sin(S.a), dx = F.cl.x - S.x, dy = F.cl.y - S.y;
  let lx = (dx * c + dy * s) / S.u, ly = (-dx * s + dy * c) / S.u; const need = under + 0.17;
  if (ly >= need) return F.cl;
  ly = need; lx = Math.sign(lx || -1) * Math.min(Math.abs(lx), 0.8);
  return { x: S.x + (lx * c - ly * s) * S.u, y: S.y + (lx * s + ly * c) * S.u, a: F.cl.a };
}
// Cut the brim around the guest frog's raised eyes. Repainting them from
// the source sprite would resample the pupils differently from the face.
function clipFrogBrim(H) {
  const {l,r} = H.fit.ey;
  const d=Math.hypot(r.x-l.x,r.y-l.y), a=Math.atan2(r.y-l.y,r.x-l.x);
  ctx.beginPath();
  ctx.rect(H.x-2*H.w,H.eye-2*H.w,4*H.w,4*H.w);
  for(const q of [l,r]){
    ctx.moveTo(q.x+.36*d*Math.cos(a),q.y+.36*d*Math.sin(a));
    ctx.ellipse(q.x,q.y,.36*d,.43*d,a,0,TAU);
  }
  ctx.clip('evenodd');
}
function picPieces(L, H, o = {}) {
  const F = H.fit; if (!F) return;
  const R = H.w / 2, S0 = wardSeat(F), tilt = H.picture.startsWith('chef-') ? 0 : S0.a; // (the toque chefs' seat is a guess from the head: no tilt)
  const hat = L.hat && !o.noHat ? L.hat : null, lay = PAINT_LAY[H.picture];
  // Keep lenses above the brim and let the paw close around each handle.
  if (L.blush && L.blush !== 'blushPink' && (H.picture.startsWith('chefb-') || !wearDraw(H,L.blush,'front'))) {
    const peach=L.blush==='blushPeach';
    for (const k of [F.kl,F.kr]) {
      const g=ctx.createRadialGradient(k.x,k.y,0,k.x,k.y,R*.2);
      g.addColorStop(0,hexA(wardBlush(L),peach ? .84 : .55));
      if (peach) g.addColorStop(.48,hexA(wardBlush(L),.56));
      g.addColorStop(1,hexA(wardBlush(L),0));
      ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(k.x,k.y,R*.2,R*.13,tilt,0,TAU); ctx.fill();
    }
  }
  if (L.cheek && !paintDraw(H,L.cheek,null,L) && !wearDraw(H,L.cheek,'front')) wardFace(L.cheek,H,R,tilt);
  if (L.held && H.layout === 'stand') { if (paintDraw(H,L.held,null,L)) { if (H.picture.startsWith('chefb-')) studioHold(H,L.held); else paintLayer(H,lay?.paw); } else if (!wearDraw(H, L.held, 'front')) wardHeld(L.held, H, R); }
  if (L.neck && L.neck!=='noneck' && !paintDraw(H,L.neck,null,L) && !wearDraw(H,L.neck,'front')) wardNeck(L.neck,F,R);
  if (hat && !(raisedBrow(H) && STUDIO_PATTERNS[hat])) {
    const kind=wearKind(H.picture);
    const frog=raisedBrow(H) && paintSpec(kind,hat)?.by==='seat';
    if (frog) { ctx.save(); clipFrogBrim(H); }
    if (paintDraw(H,hat)) {
      if (lay && paintEar(kind,hat)==='front') for (const e of lay.ears) paintLayer(H,e);
    } else if (!wearDraw(H,hat,'front')) wardHat(hat,S0);
    if (frog) ctx.restore();
  }
  if (hat && H.picture.startsWith('chefb-')) studioEarOpenings(H,hat);
  if (L.face && !paintDraw(H, L.face) && !wearDraw(H, L.face, 'front')) wardFace(L.face, H, R, tilt);
  if (L.clip) { if (!paintDraw(H, L.clip, hat)) { const cl = hat && L.clip !== 'pageclip' ? wardClipSpot(hat, F) : F.cl; /* (the Story's page clip sits on the hat, as the painted clips do) */ ctx.save(); ctx.translate(cl.x - F.cl.x, cl.y - F.cl.y); if (!wearDraw(H, L.clip, 'front')) wardClip(L.clip, F, R); ctx.restore(); } }
}
// The outline each hat reaches, in its seat frame (stage units: x left/right of the seat's middle, y up is negative), from
// the same sizes wardHat and wardHatBack draw with, so drawChefIn makes exactly the room a worn hat needs.
function wardHatBox(id, S) {
  const u = S.u, d = S.d * u, Dh = (S.d + 0.14) * u, B = WARD_BACK[id] && wardArc(S), arcTop = B ? B.cy - B.ry : 0, ex = B ? [S.el.x * u - u * 0.35, S.er.x * u + u * 0.35] : null;
  const box = {
    toque: [-0.86, 0.86, -Dh - u * 0.8], beanie: [-1.1, 1.1, -u * 0.34 - Dh], santa: [-1.12, 1.45, -u * 0.1 - Dh * 1.25], nightcap: [-1.12, 1.55, -u * 0.1 - Dh * 1.42],
    cap: [-1.04, 1.24, -u * 0.16 - Dh], visor: [-1.06, 1.24, -u * 0.28], headband: [-1.08, 1.38, -u * 0.3], sunhat: [-1.64, 1.64, -u * 0.12 - Dh * 1.06],
    witch: [-1.52, 1.52, -Dh - u * 1.28], partyhat: [S.tx - 0.5, S.tx + 0.55, -d * 0.82 - u * 1.33], crown: [-0.55, 0.55, -d * 0.8 - u * 0.6], tiara: [-0.55, 0.55, -d * 0.8 - u * 0.6],
    starcrown: [-1.16, 1.16, -d * 1.06 - u * 0.27], flowercrown: [-1.1, 1.1, -d * 0.92 - u * 0.18], beret: [-1.2, 0.95, -d * 0.78 - u * 0.42],
    bow: [0.4, 1.15, -d * 0.62 - u * 0.3], flower: [-1.15, -0.4, -d * 0.62 - u * 0.28],
    hearts: [0, 0, arcTop - u * 0.95], bunnyband: [0, 0, arcTop - u * 1.02]
  }[id];
  if (!box) return null;
  const [l, r, t] = box;
  return ex ? { l: ex[0], r: ex[1], t, b: Math.max(S.el.y, S.er.y) * u + u * 0.3 } : { l: l * u, r: r * u, t, b: u * 0.32 };
}
// how far a held item reaches from the paw, in its own frame (units of R, half the head's width): x left/right, y up
const WARD_HELD_BOX = { whisk: [-0.3, 0.3, -0.95], goldwhisk: [-0.3, 0.3, -0.95], spoon: [-0.2, 0.2, -0.85], lollipop: [-0.3, 0.3, -0.98], flowerheld: [-0.3, 0.3, -0.9], balloon: [-0.1, 1.15, -1.92] };
// The box a dressed chef fills when drawn with drawChefLook(L, x, y, r): the picture, the hat's outline (turned with the
// head) and anything held (turned with the paw). { l, t, r, b } in stage units.
function wardLookBox(L, x, y, r, o = {}) {
  const c = picChefCritter(L, o), H = chPicHead(c, x, y, r); if (!H) return null; const toque = L.hat === 'toque' && !o.noHat && !c.hatless;
  const I = H.img, out = { l: I.ox, r: I.ox + I.w, t: I.oy, b: H.layout === 'counter' ? Math.min(H.base, y + r * 1.3) : H.base };
  const add = (bx, ox, oy, a) => { const c0 = Math.cos(a), s0 = Math.sin(a); for (const [px, py] of [[bx.l, bx.t], [bx.r, bx.t], [bx.l, bx.b], [bx.r, bx.b]]) { const X = ox + px * c0 - py * s0, Y = oy + px * s0 + py * c0; out.l = Math.min(out.l, X); out.r = Math.max(out.r, X); out.t = Math.min(out.t, Y); out.b = Math.max(out.b, Y); } };
  const own = id => { const b = paintBox(H, id, L.hat && !o.noHat ? L.hat : null, L) || wearBox(H, id); if (b) add({ l: b.l, r: b.r, t: b.t, b: b.b }, 0, 0, 0); return !!b; };
  if (H.fit && !toque && L.hat && !o.noHat && !own(L.hat)) { const S = wardSeat(H.fit), bx = wardHatBox(L.hat, S); if (bx) add(bx, S.x, S.y, S.a); }
  if (H.fit) for (const id of [L.face, L.cheek, L.clip, L.neck]) if (id) own(id);
  if (H.fit && H.layout === 'stand' && L.held && own(L.held)) { /* (the animal's own drawing) */ }
  else if (H.fit && H.layout === 'stand' && WARD_HELD_BOX[L.held]) { const R = H.w / 2, [l, rr0, t] = WARD_HELD_BOX[L.held]; add({ l: l * R, r: rr0 * R, t: t * R, b: R * 0.3 }, H.fit.gp.x, H.fit.gp.y, H.fit.gp.a); }
  return out;
}
// Centre the visible outfit. Rotated hats have transparent corners and the
// chef picture can include ears that are hidden by the current hat.
const WARD_ROOM = new Map();
let wardMeasure;
function wardRoom(L) {
  const key = [L.hat,L.clip,L.face,L.cheek,L.blush,L.neck,L.held].join('|');
  const cached = WARD_ROOM.get(L.kind);
  if (cached?.key === key) return cached.box;
  const pose = { stand:true }, B = wardLookBox(L,0,0,1,pose);
  if (!B || wardPicKey() !== 'p|') return B;
  // Reuse one small canvas and measure only when the outfit changes.
  const size = 224;
  if (!wardMeasure) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    wardMeasure = c.getContext('2d', {willReadFrequently:true});
  }
  const r = (size-16) / Math.max(B.r-B.l,B.b-B.t);
  const x = (size-(B.l+B.r)*r)/2, y = (size-(B.t+B.b)*r)/2;
  const t0 = T;
  wardMeasure.clearRect(0,0,size,size);
  try {
    T = 0;
    withCtx(wardMeasure, () => drawChefLook(L,x,y,r,pose));
  } finally { T = t0; }
  const pixels = wardMeasure.getImageData(0,0,size,size).data;
  let left = size, right = 0, top = size, bottom = 0;
  for (let j=0; j<size; j++) for (let i=0; i<size; i++) {
    if (pixels[(j*size+i)*4+3] < 60) continue;
    left = Math.min(left,i); right = Math.max(right,i+1);
    top = Math.min(top,j); bottom = j+1;
  }
  if (right <= left) return B;
  const box = {l:(left-x)/r, r:(right-x)/r, t:(top-y)/r, b:(bottom-y)/r};
  WARD_ROOM.set(L.kind,{key,box});
  return box;
}
function drawChefIn(L, x0, y0, bw, bh) {
  const B = wardRoom(L);
  if (!B) return;
  // Keep a common scale for everyday looks. Allow for breathing and sway
  // at the edges, shrinking only for wider props or taller headwear.
  const r = .85 * Math.min(bw/Math.max(2.35,B.r-B.l),bh/Math.max(3.25,B.b-B.t));
  const x = x0 + (bw-(B.l+B.r)*r)/2, y = y0 + (bh-(B.t+B.b)*r)/2;
  drawChefLook(L,x,y,r,{stand:true});
  return {x,y,r};
}
function picChefCritter(L, o) {
  // One chef picture everywhere (Jared, Dec 18: "be sure it always looks the same"): the hatless chef (chefb-<kind>), the
  // toque painted on like every other hat. (An animal without one keeps its old toque picture.)
  const hatless = !!CHAR_SRC['chefb-' + L.kind] && (!!PAINT_ART.toque || L.hat !== 'toque' || o.noHat), toque = L.hat === 'toque' && !o.noHat && !hatless, full = o.full !== false;
  const hat = !o.noHat && L.hat, earsOff = hatless && paintEar(L.kind, hat) === 'hidden';
  const tuck = hatless && studioTuck(L.kind,hat);
  return { kind: L.kind, col: L.col, mood: o.mood || 'happy', arr: 0, blink: 0, chef: true, hatless, full, earsOff, tuck }; // (the title's door window used to show the chef as at a counter, cut at the chest with no counter there: Jared, Dec 19 2026, "cut in half". It now shows the whole chef.)
}
function picChefLook(L, x, y, r, o = {}) {
  const c = picChefCritter(L, o), worn = c.hatless ? L : { ...L, hat: L.hat === 'toque' ? 'nohat' : L.hat };
  const H = chPicHead(c, x, y, r);
  if (H) { picMood(c); ctx.save(); picFrame(c, x, y, r, 1, H); picPiecesBack(worn, H, o); ctx.restore(); }
  WARD_PIC_RAW(c, x, y, r);
  if (!H) return;
  ctx.save(); picFrame(c, x, y, r, 1, H); picPieces(worn, H, o); ctx.restore();
}
// guests' accessories (acc) on their pictures: the ones that are wardrobe pieces
const PIC_ACC = { glasses: ['face', 'glasses'], shades: ['face', 'shades'], bow: ['hat', 'bow'], flower: ['hat', 'flower'], beanie: ['hat', 'beanie'],
  santa: ['hat', 'santa'], witch: ['hat', 'witch'], flowercrown: ['hat', 'flowercrown'], sunhat: ['hat', 'sunhat'], hearts: ['hat', 'hearts'], partyhat: ['hat', 'partyhat'], nightcap: ['hat', 'nightcap'] };
const WARD_PIC_RAW = drawCritter;
{
  drawCritter = function (c, x, y, r, sq = 1) {
    if (c && !c.hatless && c.kind !== 'dog' && (c.chef || c.acc === 'chefhat' || c.outfit?.type === 'chef') && CHAR_SRC['chefb-' + c.kind] && PAINT_ART.toque) { c.hatless = true; c._toque = 1; }
    const a = c && !c.critic && !c.vip && PIC_ACC[c.acc], m = a || (c && c._toque && ['hat', 'toque']);
    // Reserve space under the ticket for taller hats. Keep the same
    // counter anchor and size throughout the visit, even when eating.
    if (a && STUDIO_PATTERNS[c.acc] && c.items?.length && c.state && !c.chef) {
      const inset=r*(c.acc==='sunhat' ? .08 : .135);
      y+=inset; r-=inset;
    }
    const H = m && chPicHead(c, x, y, r), L = m && { [m[0]]: m[1] };
    if (L && c._toque && !L.hat) L.hat = 'toque';
    if (c && !c.chef && !c._toque) {
      const hat=a && L.hat;
      c.tuck=H?.fit?.unit && STUDIO_PATTERNS[hat] && PAINT_LAY[H.picture]?.ears.length ? guestTuck(H) : null;
      c.earsOff=!c.tuck && hat && paintEar(c.kind,hat)==='hidden' ? (paintSpec(c.kind,hat).by==='seat' ? 2 : 1) : 0;
    }
    if (H) picMood(c);
    if (H && L.hat) { ctx.save(); picFrame(c, x, y, r, sq, H); picPiecesBack(L, H); ctx.restore(); }
    WARD_PIC_RAW(c, x, y, r, sq);
    if (!H) return;
    ctx.save(); picFrame(c, x, y, r, sq, H); picPieces(L, H); ctx.restore();
  };
  dressedChef = function (pr, x, y, r) { drawChefLook(lookOf(pr), x, y, r, { noHat: pr.capOn }); };
}
