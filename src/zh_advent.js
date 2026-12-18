/* =====================================================================
   CHRISTMAS: ADVENT CALENDAR AND GINGERBREAD (v0.62)
   In December, a present sits on the sidewalk by the café. Tap it for the advent calendar: one door a day,
   Dec 1 to 25, each with a few coins and a little picture. Missed doors wait until New Year, so nobody
   loses out for not playing. Door 25 gives the Merry Christmas sticker, all 25 the Advent calendar one.
   It follows the Christmas look: a parent who switches the season off (or picks another) hides it.
   Offline, no timers, every mode including Kids. Also in the Christmas look: the cookies are gingerbread.
   ===================================================================== */
const ADV_DAYS = 25;
function advDate() { return clockNow(); } // a function declaration, so tests can move the clock
const adventOn = () => xmas() && advDate().getMonth() === 11;
const advToday = () => Math.min(ADV_DAYS, advDate().getDate());
function advState() {
  const y = advDate().getFullYear(); let a = save.advent;
  if (!a || a.y !== y) a = save.advent = { y, open: [] };
  return a;
}
const advCanOpen = d => adventOn() && d <= advToday() && !advState().open.includes(d);
const advReady = () => adventOn() && advState().open.length < advToday();
const advGift = d => (d === ADV_DAYS ? 100 : d % 5 === 0 ? 50 : 20);
const ADV_COLS = ['#e8424f', '#3fae5c', '#e8a92a', '#4a8fd8'];

/* ---------- little Christmas pictures behind the doors ---------- */
function advIcon(d, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const k = d === ADV_DAYS ? 6 : (d * 5) % 6;
  if (k === 0 || k === 6) { starPath(0, 0, 24, 5, 0.5); fs(glow(0, -4, 26, '#ffe066'), 3, '#9a6a0a'); gloss(-6, -8, 5, 3, 0.7); }
  else if (k === 1) drawPresent(0, 8, 0.62, 0);
  else if (k === 2) drawGinger(0, 0, 0.62);
  else if (k === 3) { // candy cane
    ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(6, 26); ctx.lineTo(6, -8); ctx.arc(-4, -8, 10, 0, Math.PI, true);
    ctx.lineWidth = 14; ctx.strokeStyle = '#7a1a22'; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.setLineDash([5, 6]); ctx.strokeStyle = '#e8424f'; ctx.stroke(); ctx.setLineDash([]);
  } else if (k === 4) { // bauble
    rr(-7, -26, 14, 9, 3); fs('#e8c050', 2.5, '#7a5a10'); circ(0, 2, 21, glow(0, 2, 21, '#ff5a6a'), 3, '#7a1a22');
    line(-18, 2, 18, 2, 4, '#ffe066'); gloss(-8, -6, 6, 4, 0.7);
  } else { // snowflake
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); line(0, 0, 0, -24, 7, '#4a7ab0'); line(0, -14, -7, -20, 5, '#4a7ab0'); line(0, -14, 7, -20, 5, '#4a7ab0'); ctx.restore(); }
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); line(0, 0, 0, -24, 3.5, '#ffffff'); line(0, -14, -7, -20, 2.5, '#ffffff'); line(0, -14, 7, -20, 2.5, '#ffffff'); ctx.restore(); }
  }
  ctx.restore();
}

/* ---------- gingerbread: the bakery's cookies in the Christmas look ---------- */
function drawGinger(x, y, k = 1) {
  blit(sprite('ginger', 90, 90, (cx, cy) => {
    const parts = () => [
      () => { ctx.beginPath(); ctx.arc(cx, cy - 18, 13, 0, TAU); },
      () => rr(cx - 12, cy - 9, 24, 28, 10),
      () => { ctx.beginPath(); ctx.ellipse(cx - 17, cy - 1, 11, 6.5, -0.45, 0, TAU); },
      () => { ctx.beginPath(); ctx.ellipse(cx + 17, cy - 1, 11, 6.5, 0.45, 0, TAU); },
      () => { ctx.beginPath(); ctx.ellipse(cx - 8, cy + 22, 7, 12, 0.3, 0, TAU); },
      () => { ctx.beginPath(); ctx.ellipse(cx + 8, cy + 22, 7, 12, -0.3, 0, TAU); }];
    // stroke every part first, then fill them all: one outline around the whole little man
    shadowOn(6, 4, 0.22); parts().forEach(p => { p(); fs(null, 7, '#7a4422'); }); shadowOff();
    parts().forEach(p => { p(); fs(glow(cx, cy - 6, 34, '#d98a4a'), 0); });
    circ(cx - 4.5, cy - 20, 2.4, '#3a2014', 0); circ(cx + 4.5, cy - 20, 2.4, '#3a2014', 0);
    ctx.beginPath(); ctx.arc(cx, cy - 16, 5, 0.25, Math.PI - 0.25); ctx.lineWidth = 2.2; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke();
    circ(cx, cy - 2, 2.8, '#e8424f', 1.2, '#7a1a22'); circ(cx, cy + 7, 2.8, '#3fae5c', 1.2, '#1a5a2a');
    for (const s of [-1, 1]) { line(cx + s * 21, cy - 5, cx + s * 23, cy + 2, 2.2, '#ffffff'); line(cx + s * 6, cy + 28, cx + s * 12, cy + 26, 2.2, '#ffffff'); }
    gloss(cx - 5, cy - 24, 5, 3, 0.45);
  }), x, y, 90, 90, k);
}
{ const dc = drawCookie; drawCookie = function (x, y, k = 1) { if (xmas()) return drawGinger(x, y, k); return dc(x, y, k); }; }
Object.defineProperty(NEW_INFO, 'cookie', { get: () => (xmas() ? 'Gingerbread cookies' : 'Chocolate chip cookies'), enumerable: true });

/* ---------- the present on the café sidewalk ---------- */
const advSpot = () => ({ x: Math.min(VX1 - 52, 936), y: isKids() ? 462 : 446 }); // SP.m clear of the Online button's tap area (the Kids title stays as it was)
function drawAdventButton() {
  const p = advSpot(), k = bS('advent').v, bob = S().reduceMotion ? 0 : Math.sin(T * 2.6) * 3, ready = advReady();
  ctx.save(); ctx.translate(p.x, p.y + bob); ctx.scale(k, k);
  if (ready && !S().reduceMotion) ctx.rotate(Math.sin(T * 5) * 0.05 * (Math.sin(T * 1.3) > 0.4 ? 1 : 0));
  drawPresent(0, 0, 1, 0);
  if (ready) { circ(28, -40, 13, '#ff4a5a', 3, '#ffffff'); txt('!', 28, -40, 19, '#ffffff', 'center', 700); }
  ctx.restore();
}
{ const tUpd = screens.title.update, tDraw = screens.title.draw, tDown = screens.title.down;
  screens.title.update = function (dt) { tUpd.call(this, dt); bS('advent').update(dt); };
  screens.title.draw = function () { tDraw.call(this); if (adventOn() && !wnShow) drawAdventButton(); };
  screens.title.down = function (p) {
    if (!wnShow && adventOn()) { const a = advSpot(); if (inBox(p.s, a.x, a.y - 6, 86, 86)) { pressBtn('advent'); later(0.15, () => go('advent')); return true; } }
    return tDown.call(this, p);
  };
}

/* ---------- the calendar ---------- */
const advOpenT = {};
const advPos = d => { const i = d - 1, row = (i / 7) | 0, inRow = row < 3 ? 7 : ADV_DAYS - 21, col = i - row * 7; return { x: 500 + (col - (inRow - 1) / 2) * 114, y: 196 + row * 116 }; }; // tap areas (98 x 100) SP.m apart
let advNote = null;
screens.advent = {
  enter() { Snd.setMood('menu'); advNote = null; },
  update(dt) { for (let d = 1; d <= ADV_DAYS; d++) bS('adv' + d).update(dt); },
  draw() {
    drawMapBg(false); drawSnow(VX0, 0, VX1 - VX0, 640, 36, 3);
    menuTitle('Advent calendar', '#d8424f');
    const today = advToday(), st = advState(), after = advDate().getDate() > ADV_DAYS;
    fittedLabel(advNote ? advNote.txt : after ? 'Merry Christmas! Open any doors you missed.' : 'A little present every day until Christmas', 500, HDR.bot + SP.m + 12, 720, TY.min, '#8a5a4a', 700);
    for (let d = 1; d <= ADV_DAYS; d++) {
      const { x, y } = advPos(d), open = st.open.includes(d), can = !open && d <= today, big = d === ADV_DAYS;
      const k = bS('adv' + d).v * (can && d === today && !S().reduceMotion ? 1 + Math.sin(T * 4) * 0.04 : 1), w = 90, h = 94;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      // inside: cream with the picture and the coins
      softShadow(-w / 2, -h / 2, w, h, 16, 8, 4, 0.2, 3.5); rr(-w / 2, -h / 2, w, h, 16); fs(open ? '#fff6e4' : '#e9dccb', 3.5, '#9a6a4a');
      if (open) { advIcon(d, 0, -10, big ? 1.05 : 0.95); coinIcon(-14, 30, 9); txt('+' + advGift(d), 8, 31, 17, '#8a5a2a', 'center', 700); }
      // the door swings open (it's drawn squashed toward its hinge)
      const swing = open ? Math.min(1, (T - (advOpenT[d] ?? -9)) / 0.4) : 0;
      if (swing < 1) {
        ctx.save(); ctx.translate(-w / 2, 0); ctx.scale(1 - easeOutBack(swing) * 0.98, 1); ctx.translate(w / 2, 0);
        const col = big ? '#e8a92a' : ADV_COLS[d % 4];
        rr(-w / 2, -h / 2, w, h, 16); fs(glow(0, -20, 70, d > today ? shade(col, 0.45) : col), 3.5, shade(col, -0.5));
        rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 11); fs(null, 2, 'rgba(255,255,255,.55)');
        if (big) { starPath(0, -22, 13, 5, 0.5); fs('#fff1a8', 2.5, '#9a6a0a'); }
        txt(String(d), 0, big ? 12 : 2, big ? 36 : 40, '#ffffff', 'center', 700, true, shade(col, -0.55));
        if (d > today) { ctx.globalAlpha = 0.9; advIcon(5, 28, -30, 0.32); ctx.globalAlpha = 1; }
        else gloss(-22, -32, 10, 5, 0.45);
        ctx.restore();
      }
      ctx.restore();
    }
    drawParts();
  },
  down(p) {
    for (let d = 1; d <= ADV_DAYS; d++) {
      const { x, y } = advPos(d); if (!inBox(p.s, x, y, 98, 100)) continue;
      if (advCanOpen(d)) { advOpen(d); return true; }
      bS('adv' + d).kick(-4);
      if (d > advToday()) { sfx.tap(2); advNote = { txt: 'Door ' + d + ' opens on December ' + d }; if (isKids()) Voice.say('Not yet! Door ' + d + ' opens on December ' + d); }
      else sfx.tap(4);
      return true;
    }
    return false;
  }
};
function advOpen(d) {
  const st = advState(), gift = advGift(d), { x, y } = advPos(d);
  st.open.push(d); save.coins += gift; advOpenT[d] = T; advNote = null;
  bS('adv' + d).kick(6); sfx.pop(1.2); later(0.25, () => sfx.coin());
  burst(x, y, d === ADV_DAYS ? 30 : 14, { shape: 'confetti', colors: ['#e8424f', '#3fae5c', '#ffd23d', '#ffffff'], speed: 220, g: 300, size: 9, life: 1 });
  later(0.3, () => popup(x, y - 70, '+' + gift, '#ffd23d', 30));
  if (d === ADV_DAYS) { award('xmas_day'); later(0.4, () => popup(500, 132, 'Merry Christmas!', '#ff5a6a', 40)); if (isKids()) Voice.say('Merry Christmas!'); }
  else if (isKids()) Voice.say(pick(['Yay! A present!', 'Hooray!', 'Look what was inside!']));
  if (st.open.length >= ADV_DAYS) award('advent_all');
  persist();
}
{ const hud = hudButtons; hudButtons = function () {
  if (screenName !== 'advent') return hud();
  const B = hudB(), m = 14;
  return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => go('title') }];
}; }
STICKERS.push({ id: 'xmas_day', name: 'Merry Christmas', how: 'Open door 25 of the advent calendar', bg: '#ffe0e0', draw: r => advIcon(25, 0, 0, r / 30) },
  { id: 'advent_all', name: 'Advent calendar', how: 'Open all 25 advent doors', bg: '#dff3e4', draw: r => drawPresent(0, r * 0.14, r / 44, 0) });
