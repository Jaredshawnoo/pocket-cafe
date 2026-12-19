/* =====================================================================
   CHARACTERS (v0.87): the animals are pictures made in Figma (STYLE-GUIDE, "Character pictures").
   Jared (Dec 17 2026): the Figma pictures in the game "look way better" than the drawn ones. src/art/characters holds the
   cut-out pictures (a chef for each kind, each customer happy / waiting / upset, Biscuit); build.py turns them into
   o_charpics.js (CHAR_SRC, resized WebP, and CHAR_ANCH, each picture's head and hand measured by hand), so the game
   stays offline. Each kind has one look: the second fur colour (KINDS cols) no longer shows, and old saves with it
   simply show the picture.
   A critter is drawn from its picture in one of three layouts:
     at the counter (kitchen guests): the head at about the old critter's size, the chest above the counter edge (y + r)
       and the rest hidden behind it;
     standing (cards, the chef picker, the title's walkers, dressedChef): the whole figure, from the top of the head at
       y - r to the feet at y + 1.45r;
     head and shoulders (small badges and avatars, r <= 30).
   Each picture is drawn once per size into the fixed canvas pool (chPic), and a frame only copies it, with the
   critter's breathing, a small sway, its squash (sq) and a little bounce when its mood changes. The pictures have no
   floor under the feet (tools/charpics.py takes off the cream oval they were cut out with); a screen draws its own shadow. The critic's beret and monocle and the star guest's crown go on top (critterAcc).
   ===================================================================== */
const CH_PIC_ART = {};
for (const n in CHAR_SRC) { const [w, h, b] = CHAR_SRC[n], im = new Image(); im.src = 'data:image/webp;base64,' + b; ART['ch_' + n] = CH_PIC_ART[n] = { im, w, h }; }
// The painted wardrobe (tools/paint.py, o_paint.js): each item's picture, and each chef picture's own layers cut from
// itself (its ears, its holding paw), drawn again over an item or rubbed out under a knit hat (zs_wardrobe.js).
const PAINT_ART = {}, PAINT_LAY = {};
const paintImg = b => { const im = new Image(); im.src = 'data:image/webp;base64,' + b; return im; };
for (const id in PAINT_SRC) { const [w, h, b] = PAINT_SRC[id]; PAINT_ART[id] = { im: paintImg(b), w, h }; }
for (const n in PAINT_CHEF) { const C = PAINT_CHEF[n], mk = q => q && { x: q[0], y: q[1], w: q[2], h: q[3], im: paintImg(q[4]), hole: q[5] && paintImg(q[5]), base: q[6] && paintImg(q[6]) }; PAINT_LAY[n] = { ears: C.ears.map(mk), paw: mk(C.paw), ec: C.ec }; }
// The original guest hats remain available under PAINT_ART. Only chefs
// use the studio replacements. Both sets load before a pose is cached.
const STUDIO_ART = {};
for (const [id,[w,h,b]] of Object.entries(STUDIO_SRC)) {
  if (id.startsWith('chefb-')) {
    delete PAINT_LAY[id]; // its old silhouette is no longer used
    continue;
  }
  const art = { im:paintImg(b), w, h };
  STUDIO_ART[id] = art;
  if (!PAINT_ART[id]) PAINT_ART[id] = art;
}
PAINT_ART.goldspecs = PAINT_ART.glasses;
PAINT_ART.gingham = PAINT_ART.bow;
const paintReady = im => im && im.complete && im.naturalWidth;
// Character pictures live in their own pool of canvases, all made when the page loads, and the oldest
// picture's canvas is redrawn for a new one (a new guest, mood or size), so characters never make a canvas in play and
// their memory has a fixed cap (CH_POOL_N pictures). chPic(key, w, h, dens, draw): the picture, w x h units at dens pixels a unit.
const CH_POOL_N = 120, chPool = new Map(); let chFree = Array.from({ length: CH_POOL_N }, () => document.createElement('canvas')); // made at load, empty
function chPic(key, w, h, dens, draw) {
  let cv = chPool.get(key);
  if (cv) { chPool.delete(key); chPool.set(key, cv); return cv; }
  if (chFree.length) cv = chFree.pop(); else { const [k0, c0] = chPool.entries().next().value; chPool.delete(k0); cv = c0; }
  cv.width = Math.max(1, Math.ceil(w * dens)); cv.height = Math.max(1, Math.ceil(h * dens)); // (a new size also clears it)
  const g = cv.getContext('2d'); g.setTransform(dens, 0, 0, dens, 0, 0); g.clearRect(0, 0, w, h); withCtx(g, draw);
  chPool.set(key, cv); return cv;
}
const chHas = key => chPool.has(key);
// Which picture: the chef's when they wear the toque (or are drawn as a chef), else the mood's.
function picName(c) {
  const k = c.kind === 'dog' ? 'biscuit' : c.kind;
  if (k === 'biscuit') return 'biscuit';
  if (c.chef || c.acc === 'chefhat' || c.outfit?.type === 'chef') { const ch = (c.hatless ? 'chefb-' : 'chef-') + k; if (CHAR_SRC[ch]) return ch; } // chefb: the chef without the toque (another hat from the wardrobe, or none)
  const m = c.mood, mm = m === 'sad' ? 'upset' : m === 'idle' || m === 'eat' || m === 'calm' ? 'wait' : 'happy';
  return CHAR_SRC[k + '-' + mm] ? k + '-' + mm : null;
}
// Where the picture goes for a critter drawn at (x, y) with radius r: its scale (stage units a picture pixel) and top left.
function picPlace(c, x, y, r, n) {
  // The toque chef is placed by the hatless chef's placement, lined up at the eye line and the feet (and the eyes' middle
  // across), so swapping the toque for another hat doesn't make the chef jump (where both pictures have measured eyes).
  const bn = n.startsWith('chef-') && 'chefb-' + n.slice(5), Ab = bn && CHAR_ANCH[bn], Ac = CHAR_ANCH[n];
  if (Ab && Ab.ey && Ac.ey) {
    const pb = picPlace(c, x, y, r, bn), [wc, hc] = CHAR_SRC[n], eyY = A => (A.ey[1] + A.ey[4]) / 2, eyX = A => (A.ey[0] + A.ey[3]) / 2;
    const eb = pb.oy + eyY(Ab) * pb.h * pb.s, fb = pb.oy + Ab.foot * pb.h * pb.s, xb = pb.ox + eyX(Ab) * pb.w * pb.s;
    const s = (fb - eb) / ((Ac.foot - eyY(Ac)) * hc), oy = eb - eyY(Ac) * hc * s, ox = xb - eyX(Ac) * wc * s;
    return { s, ox, oy, w: wc, h: hc, A: Ac, layout: pb.layout, base: oy + Ac.foot * hc * s };
  }
  const [w, h] = CHAR_SRC[n], A = CHAR_ANCH[n], walker = c.hopT !== undefined;
  const counter = !walker && c.state !== undefined, small = !counter && !walker && !c.full && r <= 30;
  let s, ox, oy;
  if (counter || small) { s = 2 * r * (small ? 1.04 : 0.96) / (A.hw * w); ox = x - A.hx * w * s; oy = y - r * (small ? 0.1 : 0.12) - A.hy * h * s; }
  else { s = 2.45 * r / ((A.foot - A.top) * h); ox = x - A.hx * w * s; oy = y - r - A.top * h * s; }
  return { s, ox, oy, w, h, A, layout: counter ? 'counter' : small ? 'small' : 'stand', base: oy + A.foot * h * s };
}
/* Anchor points for the wardrobe (claude/chef-wardrobe). CH_PIC_ANCHOR[picture] holds each picture's points as fractions
   of the picture (measured by hand, tools/charpics.py): hx, hy head centre, hw head width, top (top of the head, under ears
   and hat), eye (eye line), elx, erx, ew (each eye's x and an eye's width, found by colour), chin (for neck pieces), handx, handy (the hand on the viewer's right, for held items), foot
   (bottom of the shoes). Pictures: chef-<kind>, chefb-<kind> (no toque: c.hatless), <kind>-happy|wait|upset, biscuit. chPicHead(c, x, y, r) gives the same
   points in stage units for a critter drawn by drawCritter(c, x, y, r) (the transform at that call): { x, y } head
   centre, w head width, top, eye, eyes { l, r, w } (the eyes' x and width, or null), chin, hand { x, y }, base (the feet), picture, layout ('counter', 'stand', 'small'),
   scale (stage units a picture pixel), fit (the per-picture fit points, see tools/charpics.py FIT) and img (where the picture itself lies). picName(c) says which picture a critter shows. */
const CH_PIC_ANCHOR = CHAR_ANCH;
function chPicHead(c, x, y, r) {
  const n = picName(c); if (!n) return null; const p = picPlace(c, x, y, r, n), A = p.A, X = v => p.ox + v * p.w * p.s, Y = v => p.oy + v * p.h * p.s;
  const P = q => q && { x: X(q[0]), y: Y(q[1]) }, W = p.w * p.s;
  // the fit points (FIT in tools/charpics.py) in stage units: seat ends, top, ear sides, arc top, clip, cheeks, pin, grip
  const fit = A.sl && { sl: P(A.sl), sr: P(A.sr), tp: P(A.tp), el: P(A.el), er: P(A.er), ac: P(A.ac), ey: A.ey && { l: { x: X(A.ey[0]), y: Y(A.ey[1]), r: A.ey[2] * W }, r: { x: X(A.ey[3]), y: Y(A.ey[4]), r: A.ey[5] * W } }, cl: { ...P(A.cl), a: A.cl[2] * Math.PI / 180 },
    kl: P(A.kl), kr: P(A.kr), pn: P(A.pn), hs: A.hs, gp: { ...P(A.gp), a: A.gp[2] * Math.PI / 180, paw: A.gp[3] * W } };
  return { x: X(A.hx), y: Y(A.hy), w: A.hw * W, top: Y(A.top), eye: Y(A.eye), chin: Y(A.chin), eyes: A.elx === undefined ? null : { l: X(A.elx), r: X(A.erx), w: A.ew * W }, hand: { x: X(A.handx), y: Y(A.handy) }, base: p.base, picture: n, layout: p.layout, scale: p.s,
    fit: wardrobeFit(n, { ox: p.ox, oy: p.oy, w: W }, fit), img: { ox: p.ox, oy: p.oy, w: W, h: p.h * p.s } };
}
function drawCritter(c, x, y, r, sq = 1) {
  const n = picName(c), a = n && CH_PIC_ART[n];
  if (!a || !(a.im.complete && a.im.naturalWidth)) return; // (the pictures load from the page itself, in a moment)
  const p = picPlace(c, x, y, r, n), m = ctx.getTransform(), dens = Math.ceil((Math.hypot(m.a, m.b) || 1) * 8) / 8;
  const W = p.w * p.s, top = p.oy, bot = p.layout === 'counter' ? Math.min(p.base, y + r * 1.3) : p.layout === 'small' ? Math.min(p.base, y + r * 1.15) : p.base, Hh = bot - top;
  // (ears rubbed out under a knit hat; earsOff 2: under a guest's hat, the ear's base too, where the picture has it)
  const lay = c.earsOff && PAINT_LAY[n], hk = c.earsOff === 2 ? 'base' : 'hole', ek = e => e[hk] || e.hole, off = lay && lay.ears.length && lay.ears.every(e => paintReady(ek(e)));
  const key = `chp|${n}|${p.layout}|${p.s.toFixed(4)}|${Hh.toFixed(1)}|${dens}|${c.critic ? 1 : 0}${c.vip ? 1 : 0}${off ? 'e' + c.earsOff : ''}${c.tuck ? 't' : ''}`;
  const cv = chPic(key, W, Hh, dens, () => {
    ctx.imageSmoothingQuality = 'high';
    if (c.tuck) {
      ctx.save();
      ctx.scale(W/a.w,p.h*p.s/a.h);
      ctx.clip(c.tuck.mask);
      ctx.drawImage(a.im,0,0);
      // Continue the portrait outline where an ear used to join the
      // temple. Source-atop keeps the line inside the animal's fur.
      ctx.globalCompositeOperation='source-atop';
      ctx.lineWidth=7;
      ctx.strokeStyle='#673525';
      ctx.stroke(c.tuck.edge);
      ctx.restore();
    } else ctx.drawImage(a.im, 0, 0, W, p.h * p.s);
    if (off) { ctx.globalCompositeOperation = 'destination-out'; for (const e of lay.ears) ctx.drawImage(ek(e), e.x * W, e.y * p.h * p.s, e.w * W, e.h * p.h * p.s); ctx.globalCompositeOperation = 'source-over'; }
    if (c.critic || c.vip) { const A = p.A; ctx.save(); ctx.translate(A.hx * W, A.hy * p.h * p.s); critterAcc({ kind: c.kind, acc: 'none', critic: c.critic, vip: c.vip }, A.hw * W / 2); ctx.restore(); }
  });
  const mo = S().reduceMotion, seed = c.arr || 0, breathe = mo ? 1 : 1 + Math.sin(T * 2.2 + seed) * 0.012, sway = mo ? 0 : Math.sin(T * 1.6 + seed * 1.3) * 0.018, sv = clamp(sq, 0.7, 1.4);
  if (c._pm !== n) { if (c._pm) c._pmT = T; c._pm = n; } // a little bounce when the mood (picture) changes
  const bt = c._pmT === undefined || mo ? 1 : (T - c._pmT) / 0.35, bounce = bt < 1 ? 1 + Math.sin(bt * Math.PI) * 0.07 : 1;
  const px = x, py = p.layout === 'counter' ? y + r : p.base;
  ctx.save(); ctx.translate(px, py); if (sway) ctx.rotate(sway); ctx.scale(sv / breathe * bounce, breathe / sv * bounce); ctx.translate(-px, -py);
  ctx.drawImage(cv, p.ox, top, W, Hh); ctx.restore();
}
// Biscuit, as his picture, doing his tricks as before (jump, spin, roll, beg).
function drawPuppy(x, y, r, o = {}) {
  const tr = o.trick, t = o.t || 0; let jy = 0, rot = 0, sx = o.look || 1;
  if (tr === 'jump') jy = -Math.sin(Math.min(1, t / 0.7) * Math.PI) * r * 1.6;
  if (tr === 'spin') sx *= Math.cos(Math.min(1, t / 0.7) * TAU);
  if (tr === 'roll') rot = Math.min(1, t / 0.8) * TAU;
  const beg = tr === 'beg' ? Math.sin(Math.min(1, t / 0.25) * Math.PI / 2) : 0, R = r * 2.1 / 2.45;
  ctx.save(); ctx.translate(x, y + r * 0.95 + jy); ctx.scale(sx, 1); if (rot) { ctx.translate(0, -r); ctx.rotate(rot); ctx.translate(0, r); } if (beg) ctx.rotate(-beg * 0.25); if (tr === 'wag' && !S().reduceMotion) ctx.rotate(Math.sin(T * 26) * 0.06); // a happy wiggle (the picture's tail can't wag)
  drawCritter({ kind: 'dog', mood: tr ? 'happy' : o.mood || 'happy', arr: 3, full: true }, 0, -1.45 * R, R);
  ctx.restore();
}
