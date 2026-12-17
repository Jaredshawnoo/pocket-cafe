/* =====================================================================
   NEW YEAR (Jared, Dec 17 2026): the holiday feel carries on after Christmas.
   - New Year's Eve (Dec 31, device clock): the Christmas look stays, plus a ribbon on the café ("Party at midnight!"
     with the hours left, whole hours only, never a ticking timer) and fireworks over the café after dark.
   - New Year look (Jan 1-7, season 'newyear'): bunting and balloons on the café, a "Happy New Year 2027!" ribbon
     (the year comes from the clock), confetti on the title and Food Street, fireworks on the title after dark.
     Kitchens only swap the Christmas garland for a light party bunting in the same place; nothing a player taps moves.
   - The party (Dec 31 to Jan 14): balloons float by the café. Play 3 shifts (any kind, Kids mode's Snack Time too) to
     win the party garland for My Café and the Happy New Year sticker. Missed days don't matter until Jan 14, and
     once won they're kept for good. No coins, no purchases.
   - It follows the parents' Seasonal look setting like the advent calendar: Off or another season hides it all.
   - Reduce motion: the fireworks stand still and the confetti drifts slowly. Fireworks are a few dots per frame and
     their sound is a soft puff on the effects volume.
   Tests move the clock with clockNow() (b_core.js): tools/test/new-year.mjs.
   ===================================================================== */
const NY_NEED = 3;
const NY_COLS = ['#ffd23d', '#ff8fb3', '#7fd6c2', '#b48be8'];
// the party's year: the January it leads into
const nyYear = () => { const d = clockNow(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
const nyEveDay = () => { const d = clockNow(); return d.getMonth() === 11 && d.getDate() === 31; };
const nyInWindow = () => { const d = clockNow(), m = d.getMonth(), day = d.getDate(); return (m === 11 && day === 31) || (m === 0 && day <= 14); };
const nyAllowed = () => ['auto', 'on', 'xmas', 'newyear'].includes(S().holiday || 'auto');
const nyOn = () => nyInWindow() && nyAllowed(); // the party: balloons on the title, shifts count
const nyEve = () => nyEveDay() && season() === 'xmas';
const nyLook = () => season() === 'newyear';
const nyNight = () => { const h = clockNow().getHours(); return h >= 18 || h < 6; };
const nyFireworksOn = () => (nyEve() || nyLook()) && nyNight();
const partyOwned = () => save.party === 1;
// progress this year: save.newyear = { y: party year, n: shifts played, seen: the card was opened since the last change }
function nyState() {
  const y = nyYear(); let s = save.newyear;
  if (!s || typeof s !== 'object' || s.y !== y) s = save.newyear = { y, n: 0, seen: 0 };
  if (!boardNumber(s.n, NY_NEED)) s.n = 0;
  return s;
}
const nyDone = () => nyState().n >= NY_NEED || (partyOwned() && !!save.stickers.season_newyear);
// Whole hours to midnight, for the ribbon on Dec 31.
const nyHoursLeft = () => { const d = clockNow(), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return Math.ceil((m - d) / 3600000); };

/* ---------- counting shifts and the win ---------- */
function nyShift() {
  if (!nyOn() || nyDone()) return;
  if (screenName === 'play' && (P?.practice || P?.beat)) return; // like award(): a practice or a friend's code changes nothing
  const s = nyState(); s.n++; s.seen = 0;
  if (s.n >= NY_NEED) return nyWin();
  persist();
  later(1.4, () => popup(500, 170, 'New Year party ' + s.n + '/' + NY_NEED, '#ffd23d', 34));
}
function nyWin() {
  if (save.party !== 1) { save.party = 1; for (const shop of streetIds()) myDataW(shop).on |= MY_PARTY; } // up in every café straight away
  award('season_newyear'); persist();
  later(1.4, () => { popup(500, 170, 'Party garland won!', '#ffd23d', 38); sfx.fanfare(); burst(500, 170, 26, { shape: 'confetti', colors: NY_COLS, speed: 300, g: 300, size: 11, life: 1.2 }); });
  if (isKids()) later(1.5, () => Voice.say('Happy New Year! You won a party garland!'));
}
// Every finished shift already asks for the season's sticker: the New Year one waits for 3 shifts instead.
{ const ss = seasonSticker; seasonSticker = function () { if (season() !== 'newyear') ss(); nyShift(); }; }
{ const sf = snackFull; snackFull = function () { const was = SN.phase; sf(); if (was === 'eat' && SN.phase === 'full') nyShift(); }; }

/* ---------- pictures ---------- */
function partyHat(x, y, k, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const cone = () => { ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(0, -24); ctx.lineTo(10, 0); ctx.quadraticCurveTo(0, 4, -10, 0); ctx.closePath(); };
  cone(); fs(glow(-3, -12, 18, c), 2.5, shade(c, -0.5));
  ctx.save(); cone(); ctx.clip(); for (const dy of [-6, -14]) line(-12, dy + 4, 12, dy - 4, 3, 'rgba(255,255,255,.75)'); ctx.restore();
  circ(0, -25, 4.5, '#ffffff', 2, shade(c, -0.5));
  ctx.restore();
}
function nyBalloon(x, y, r, c, tx, ty) {
  ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x - 4, (y + r + ty) / 2, tx, ty); ctx.lineWidth = 1.6; ctx.strokeStyle = '#8a6a5a'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.88, r, 0, 0, TAU); fs(glow(x - r * 0.3, y - r * 0.3, r * 1.2, c), 2.5, shade(c, -0.5));
  ctx.beginPath(); ctx.moveTo(x - 3, y + r + 4); ctx.lineTo(x, y + r - 1); ctx.lineTo(x + 3, y + r + 4); ctx.closePath(); fs(c, 1.5, shade(c, -0.5));
  gloss(x - r * 0.32, y - r * 0.4, r * 0.22, r * 0.14, 0.7);
}
// three balloons on strings that meet at (x, y)
function nyBalloons(x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  nyBalloon(-15, -54, 14, NY_COLS[1], 0, 0); nyBalloon(15, -54, 14, NY_COLS[2], 0, 0); nyBalloon(0, -68, 15, NY_COLS[0], 0, 0);
  circ(0, 0, 2.5, '#ff8fb3', 1.2, '#9a3a5a');
  ctx.restore();
}
// The party garland (My Café): gold tinsel swags with little party hats, hung from the curtain rod over the window.
function partyGarland(x, y, w, k = 1, n = 3) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const sw = w / n, dip = 26;
  for (let i = 0; i < n; i++) {
    const a = -w / 2 + i * sw;
    ctx.beginPath(); ctx.moveTo(a, 0); ctx.quadraticCurveTo(a + sw / 2, dip * 2, a + sw, 0);
    ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#c88a10'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffe88a'; ctx.stroke();
    for (const t of [0.3, 0.7]) { const px = a + sw * t, py = 2 * (1 - t) * t * dip * 2; partyHat(px, py + 4, 0.78, NY_COLS[(i * 2 + (t > 0.5 ? 1 : 0)) % 4]); }
  }
  for (let i = 0; i <= n; i++) { starPath(-w / 2 + i * sw, 1, 6, 5, 0.5); fs('#ffd23d', 1.8, '#9a6a0a'); }
  ctx.restore();
}
// a short piece of it, for tiles and cards (about 70 x 40 around (x, y))
function partyIcon(x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); partyGarland(0, -16, 96, 1, 2); ctx.restore(); }
// the New Year sticker: a party hat and a burst of fireworks
function nySticker(r) {
  const k = r / 44;
  ctx.save(); ctx.scale(k, k);
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; circ(Math.cos(a) * 30, -6 + Math.sin(a) * 30, i % 2 ? 2.5 : 3.5, NY_COLS[i % 4], 0); }
  partyHat(0, 22, 1.45, '#9a6ad8');
  starPath(-24, 18, 6, 5, 0.5); fs('#ffd23d', 1.5, '#9a6a0a'); starPath(25, 12, 5, 5, 0.5); fs('#ffd23d', 1.5, '#9a6a0a');
  ctx.restore();
}
STICKERS.push({ id: 'season_newyear', name: 'Happy New Year', how: 'Play 3 New Year shifts (Dec 31 to Jan 14)', bg: '#ece2ff', draw: r => nySticker(r) });

/* ---------- the look: outside the café, confetti, the kitchens' bunting ---------- */
function nyBunting(x0, x1, y, step, sag) {
  ctx.beginPath(); for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, y + Math.sin((x - x0) / (x1 - x0) * Math.PI) * sag); ctx.lineWidth = 2.5; ctx.strokeStyle = '#9a6a4a'; ctx.stroke();
  for (let x = x0 + step / 2, i = 0; x < x1; x += step, i++) {
    const yy = y + Math.sin((x - x0) / (x1 - x0) * Math.PI) * sag, c = NY_COLS[i % 4];
    ctx.beginPath(); ctx.moveTo(x - 11, yy); ctx.lineTo(x + 11, yy); ctx.lineTo(x, yy + 19); ctx.closePath(); fs(c, 2, shade(c, -0.45));
    circ(x, yy + 7, 2.6, '#ffffff', 0);
  }
}
function nyFront() {
  nyBunting(214, 786, 258, 40, 16);
  nyBalloons(148, 398, 1.15); nyBalloons(852, 398, 1.15);
}
{ const f = drawSeasonFront; drawSeasonFront = function () { if (season() === 'newyear') return nyFront(); f(); }; }
{ const f = seasonThing; seasonThing = function (s, x, y, k = 1) { if (s === 'newyear') return nyBalloons(x, y, k * 0.8); f(s, x, y, k); }; }
{ const f = drawSeasonSill; drawSeasonSill = function () { if (season() !== 'newyear') f(); }; } // kitchens: only the bunting
// confetti on the title and Food Street (not in the kitchens' window); Reduce motion: fewer pieces, drifting slowly, no spin
{ const fx = drawSeasonFx;
  drawSeasonFx = function (x0, y0, w, h, n, size = 3) {
    if (season() !== 'newyear') return fx(x0, y0, w, h, n, size);
    if (screenName === 'play' || (typeof previewRoom !== 'undefined' && previewRoom)) return;
    const rm = S().reduceMotion, k = size / 3, sp0 = rm ? 0.25 : 1; n = Math.round(n * (rm ? 0.2 : 0.5));
    for (let i = 0; i < n; i++) {
      const sp = (20 + (i % 5) * 7) * sp0, x = x0 + (((i * 131.7) + (rm ? 0 : Math.sin(T * 1.2 + i) * 18)) % w + w) % w, y = y0 + ((i * 87.9 + T * sp) % h);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rm ? i : T * (i % 2 ? 1.6 : -1.3) + i); if (!rm) ctx.scale(1, 0.35 + Math.abs(Math.cos(T * 2.4 + i)) * 0.65);
      ctx.fillStyle = NY_COLS[i % 4]; ctx.fillRect(-4.5 * k, -2.2 * k, 9 * k, 4.4 * k); ctx.restore();
    }
  };
}
// The kitchens (c_art.js drawWallBg): party bunting where the Christmas garland hangs, the same swags every 90.
function nyGarland() {
  const n = Math.ceil((VX1 - VX0) / 90) + 1;
  for (let i = 0; i < n; i++) {
    const x0 = VX0 + i * 90 - 20;
    ctx.beginPath(); ctx.moveTo(x0, 258); ctx.quadraticCurveTo(x0 + 45, 282, x0 + 90, 258); ctx.lineWidth = 3; ctx.strokeStyle = '#9a6a4a'; ctx.lineCap = 'round'; ctx.stroke();
    [0.25, 0.5, 0.75].forEach((t, j) => {
      const px = x0 + 90 * t, py = 258 + 2 * (1 - t) * t * 24, c = NY_COLS[(i * 3 + j) % 4];
      ctx.beginPath(); ctx.moveTo(px - 9, py); ctx.lineTo(px + 9, py); ctx.lineTo(px, py + 16); ctx.closePath(); fs(c, 2, shade(c, -0.45));
    });
  }
}
// The party garland in the chef's own kitchen (and My Café's previews), over the window.
const partyUp = () => typeof MY_PARTY !== 'undefined' && !!myExtraShop(MY_PARTY);
function partyWindow() { partyGarland(500, 66, 296); }

/* ---------- the title: night sky, fireworks, the ribbon, the balloons ---------- */
// added to the title background's cache name: the night sky and the ribbon's year
const nyKey = () => (nyFireworksOn() ? 'n' : '') + (nyLook() ? nyYear() : '');
function nySky() {
  if (!nyFireworksOn()) return;
  ctx.fillStyle = vgrad(VY0, 560, 'rgba(26,34,82,.93)', 'rgba(84,74,140,.86)'); ctx.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 572 - VY0);
  const R = mulberry32(31); for (let i = 0; i < 40; i++) { const x = VX0 + R() * (VX1 - VX0), y = VY0 + R() * (360 - VY0); starPath(x, y, i % 4 ? 2 : 3.5, 4, 0.4); fs('#fff6c8', 0); }
}
const nyHash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const NY_FW = 3, nyBoom = [-1, -1, -1];
const nyRocket = i => { const per = 3.4 + i * 0.55, t = T + i * 1.37 + 5, cyc = Math.floor(t / per); return { cyc, ph: (t - cyc * per) / per }; };
function nyBurst(x, y, q, c, a) {
  const rad = 62 * (1 - Math.pow(1 - q, 3)), drop = q * q * 18;
  ctx.globalAlpha = a; ctx.beginPath();
  for (let j = 0; j < 12; j++) { const an = j * TAU / 12, px = x + Math.cos(an) * rad, py = y + Math.sin(an) * rad + drop; ctx.moveTo(px + 4.5, py); ctx.arc(px, py, 4.5 * (1 - q * 0.4), 0, TAU); }
  ctx.fillStyle = NY_COLS[c % 4]; ctx.fill();
  ctx.beginPath();
  for (let j = 0; j < 6; j++) { const an = j * TAU / 6 + 0.5, px = x + Math.cos(an) * rad * 0.5, py = y + Math.sin(an) * rad * 0.5 + drop; ctx.moveTo(px + 3, py); ctx.arc(px, py, 3, 0, TAU); }
  ctx.fillStyle = '#fff6d0'; ctx.fill(); ctx.globalAlpha = 1;
}
const nyBurstPos = (i, cyc) => ({ x: VX0 + 80 + nyHash(cyc * 7 + i) * (VX1 - VX0 - 160), y: Math.max(VY0, 0) + 66 + nyHash(cyc * 13 + i + 5) * 110 });
function nyFireworks() {
  if (!nyFireworksOn()) return;
  if (S().reduceMotion) { // still bursts, no movement
    [[0.16, 92, 0], [0.84, 118, 1], [0.5, 60, 2]].forEach(([f, y, c]) => nyBurst(VX0 + 60 + f * (VX1 - VX0 - 120), Math.max(VY0, 0) + y, 0.6, c, 0.7));
    return;
  }
  for (let i = 0; i < NY_FW; i++) {
    const { cyc, ph } = nyRocket(i), p = nyBurstPos(i, cyc);
    if (ph < 0.22) { const q = ph / 0.22, y = p.y + 150 * (1 - q) * (1 - q); line(p.x, y + 16, p.x, y, 2.5, 'rgba(255,240,200,.45)'); circ(p.x, y, 3, '#fff6d0', 0); }
    else { const q = (ph - 0.22) / 0.78; nyBurst(p.x, p.y, q, cyc + i * 2, 1 - q * q); }
  }
}
// a soft puff when a rocket opens (effects volume; never with Reduce motion)
function nyFireworkSound() {
  if (!nyFireworksOn() || S().reduceMotion) return;
  for (let i = 0; i < NY_FW; i++) {
    const { cyc, ph } = nyRocket(i);
    if (ph >= 0.22 && nyBoom[i] !== cyc) { const fresh = nyBoom[i] !== -1; nyBoom[i] = cyc; if (fresh) { noise(0.45, { f: 260, f2: 110, q: 0.7, vol: 0.02, ftype: 'lowpass', attack: 0.01 }); noise(0.3, { f: 4200, q: 1.2, vol: 0.005, delay: 0.1 }); } }
  }
}
// the ribbon across the awning: the countdown on Dec 31, "Happy New Year 2027!" in the New Year look
function nyRibbonText() { if (nyEve()) { const h = nyHoursLeft(); return 'Party at midnight! ' + (h > 1 ? h + ' hours to go' : 'Almost time!'); } return nyLook() ? 'Happy New Year ' + nyYear() + '!' : ''; }
function nyRibbon() {
  const s = nyRibbonText(); if (!s) return;
  const col = nyEve() ? '#4a7fd8' : '#9a6ad8';
  ctx.font = `700 26px ${FONT}`; const w = Math.max(300, Math.ceil(ctx.measureText(s).width) + 56);
  blit(sprite('nyRibbon|' + s + '|' + col, w + 90, 90, (cx, cy) => { ribbon(cx, cy, w, 44, col, shade(col, -0.5)); fittedLabel(s, cx, cy, w - 40, 26, '#ffffff', 700, shade(col, -0.55)); }), 500, 224, w + 90, 90);
}
// under the title's right-hand round buttons (the gear, and the Goals button under it), 12 below the lowest one
const nySpot = () => {
  const l = hudButtons(), b = l.find(q => q.id === 'goals') || l.find(q => q.id === 'gear');
  const top = b ? (b.y + b.h - OY) / SC + 12 : 0;
  return { x: hdrRight() - 43, y: Math.max(236, Math.round(top + 71)) }; // the balloons reach 71 above the spot (with the bob)
};
function drawNyButton() {
  const p = nySpot(), k = bS('nyb').v, bob = S().reduceMotion ? 0 : Math.sin(T * 1.8) * 4, done = nyDone();
  ctx.save(); ctx.translate(p.x, p.y + bob); ctx.scale(k, k);
  nyBalloons(0, 16, 1);
  pill(-34, 20, 68, 30, '#fff8ee');
  if (done) starIcon(0, 35, 11, true); else fittedLabel(nyState().n + '/' + NY_NEED, 0, 35, 56, TY.min, INK);
  if (!nyState().seen) { circ(28, -46, 13, '#ff4a5a', 3, '#ffffff'); txt('!', 28, -46, 19, '#ffffff', 'center', 700); }
  ctx.restore();
}
{ const tUpd = screens.title.update, tDraw = screens.title.draw, tDown = screens.title.down;
  screens.title.update = function (dt) { tUpd.call(this, dt); bS('nyb').update(dt); nyFireworkSound(); };
  screens.title.draw = function () { tDraw.call(this); if (nyOn() && !wnShow) drawNyButton(); };
  screens.title.down = function (p) {
    if (!wnShow && nyOn()) { const a = nySpot(); if (inBox(p.s, a.x, a.y, 86, 104)) { pressBtn('nyb'); later(0.15, () => go('newyear')); return true; } }
    return tDown.call(this, p);
  };
}

/* ---------- the party card: three balloons and the two prizes ---------- */
const NY_BAL_X = [380, 500, 620];
screens.newyear = {
  enter() {
    Snd.setMood('menu');
    if (nyOn()) { const s = nyState(); if (!s.seen) { s.seen = 1; persist(); } }
    if (isKids()) Voice.say(nyDone() ? 'Happy New Year! The party garland is yours!' : 'Play three times to win a party garland!');
  },
  update(dt) { for (const id of ['nyGo']) bS(id).update(dt); },
  targets() {
    const done = nyDone(), y = 532, w = 340;
    if (done && !isKids()) return [{ id: 'nyGo', press: 'nyGo', x: 500, y, w, h: 88, label: 'See it in My Café', col: '#ff8fb3', fn: () => { myCafe.tab = 'decor'; myDeco.page = decorPageOf(null, MY_PARTY); go('mycafe'); } }];
    return [{ id: 'nyGo', press: 'nyGo', x: 500, y, w, h: 88, label: done ? 'Yay!' : isKids() ? "Let's cook!" : 'Play', col: '#4fcf7a', fn: () => go(done || isKids() ? 'title' : 'playhub') }];
  },
  draw() {
    drawMapBg(false); drawSeasonFx(VX0, VY0, VX1 - VX0, VY1 - VY0, 40, 2.6);
    menuTitle('New Year party', '#9a6ad8');
    const s = nyState(), done = nyDone(), n = done ? NY_NEED : s.n;
    fittedLabel(done ? 'You won them both. Happy New Year!' : 'Play ' + NY_NEED + ' shifts by January 14 to win both', 500, HDR.row2 + 28, 760, TY.body, '#8a5a4a', 700);
    NY_BAL_X.forEach((x, i) => {
      const got = i < n, c = NY_COLS[[1, 0, 2][i]];
      if (got) { nyBalloon(x, 206, 34, c, x, 280); fittedLabel(String(i + 1), x, 206, 40, TY.label, '#ffffff', 700, shade(c, -0.5)); }
      else { ctx.save(); ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.ellipse(x, 206, 30, 34, 0, 0, TAU); fs('rgba(255,255,255,.6)', 3, '#d8b8a8'); ctx.restore(); line(x, 242, x, 280, 2, '#d8b8a8'); fittedLabel(String(i + 1), x, 206, 40, TY.label, '#c9a896'); }
    });
    // the two prizes
    const owned = [partyOwned(), !!save.stickers.season_newyear];
    [['Party garland', 'For My Café'], ['Happy New Year', 'For the sticker book']].forEach(([name, note], i) => {
      const w = 344, x = 500 + (i ? 1 : -1) * (w / 2 + SP.s), y = 392, h = 150, got = owned[i];
      rr(x - w / 2, y - h / 2, w, h, 22); fs(got ? '#fff4c2' : '#ffffff', 3, got ? '#c88a10' : '#e0c0b0');
      if (i === 0) partyIcon(x - 100, y + 6, 0.95); // (layout audit) inside the card's border, like the sticker beside it
      else { circ(x - 104, y, 46, '#ece2ff', 2.5, '#b48be8'); ctx.save(); ctx.translate(x - 104, y); ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.clip(); nySticker(44); ctx.restore(); }
      fittedLabel(name, x + 56, y - 36, 212, TY.body, got ? '#a06a00' : INK);
      fittedLabel(note, x + 56, y - 4, 212, TY.min, '#8a5a4a', 600);
      fittedLabel(got ? 'Yours to keep!' : 'Not yet', x + 56, y + 34, 212, TY.min, got ? '#257449' : '#9a7a6a', 700);
    });
    this.targets().forEach(navBtn);
    drawParts();
  },
  down(p) { return navTap(this.targets(), p.s); }
};
{ const hud = hudButtons; hudButtons = function () {
  if (screenName !== 'newyear') return hud();
  const B = hudB(), m = 14;
  return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => go('title') }];
}; }
