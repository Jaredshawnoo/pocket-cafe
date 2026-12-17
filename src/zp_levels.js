/* =====================================================================
   CHEF LEVEL: the level-up card and the level by the chef on the title
   (Jared, Dec 17: "make a leveling system ... you have to have a certain amount of stars to open up the decor").
   The levels themselves are in h_challenge.js (LV_STARS, chefLevel, lvProgress), the set gates in v_boutique.js.
   - The card shows the first time each level is reached (save.chefLv, save.chefLvK for Kids mode's own scale),
     and only on a menu after a shift: never in a kitchen. It says what the level opens: a decor set by name with its
     emblem, a new title, or what comes next. A chef from before levels gets one "Your Chef Level" card instead.
   - The title shows a ring round the chef's button (how far to the next level) and a "Lv 18" tag on it.
   ===================================================================== */
let lvCard = null, lvDue = false, lvGoSet = -1;
const LV_SCREENS = ['title', 'town', 'map', 'playhub'];
const lvKey = () => (isKids() ? 'chefLvK' : 'chefLv');
const lvCardOpen = () => !!lvCard;
// A shift that ends with stars (any shop) makes a check due at the next menu.
{ const sa = stickersAfterLevel; stickersAfterLevel = function (...a) { lvDue = true; return sa.apply(this, a); }; }
// What reaching levels from+1 to L opens.
function lvGains(from, L) {
  const sets = collections.filter(c => !c.prestige && setLv(c) > from && setLv(c) <= L);
  const title = lvTitle(L) !== lvTitle(Math.max(1, from)) ? lvTitle(L) : null;
  const next = collections.find(c => !c.prestige && setLv(c) > L);
  return { sets, title, next };
}
// force: check now even without a finished shift (tests and the review pictures use it)
function lvCheck(force) {
  if (lvCard || (!lvDue && !force)) return;
  if (!LV_SCREENS.includes(screenName) || trans || navCard || wnShow || navBought || (typeof modeTip !== 'undefined' && modeTip)) return;
  lvDue = false;
  const L = chefLevel(), k = lvKey(), had = save[k];
  if (!boardNumber(had, LV_MAX)) { // a chef from before levels: one card that says where they are
    save[k] = L; persist();
    if (L > 1) lvCard = { L, from: L, intro: true, t: 0, ...lvGains(L, L) };
    return;
  }
  if (L <= had) return;
  save[k] = L; persist();
  lvCard = { L, from: had, intro: false, t: 0, ...lvGains(had, L) };
  sfx.fanfare(); if (!S().reduceMotion) burst(500, 150, 50, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 14, life: 1.8 });
  if (isKids()) Voice.say('Level ' + L + '!');
}
const LV_W = 640, LV_H = 470;
function lvTargets() {
  const c = lvCard; if (!c) return [];
  const y = cardBtnY(LV_H), close = () => { lvCard = null; sfx.pop(0.9); };
  const see = c.sets.length && !isKids() ? [{ id: 'lvSee', y, w: 240, h: 88, label: 'See decor', col: '#9855ad', fn: () => {
    lvGoSet = c.sets[c.sets.length - 1].id - 1; lvCard = null; mkShop = SHOP_LIST.includes(curShop) ? curShop : 'bakery'; sfx.pop(1.1); go('boutique'); } }] : [];
  return centreRow([...see, { id: 'lvOk', y, w: 220, h: 88, label: c.intro ? 'OK' : 'Hooray!', col: '#4fcf7a', fn: close }]);
}
// The level medal: a round badge in the title's colour with the number big.
function lvMedal(x, y, r, L) {
  const col = lvHat(L);
  starPath(x, y, r * 1.25, 12, 0.82); fs(shade(col, 0.45), 3, shade(col, -0.45));
  circ(x, y, r, glow(x - r * 0.3, y - r * 0.3, r * 1.4, col), 4, shade(col, -0.5)); gloss(x - r * 0.35, y - r * 0.5, r * 0.4, r * 0.18, 0.5);
  txt('Lv', x, y - r * 0.42, TY.min, '#ffffff', 'center', 700, true, shade(col, -0.55));
  txt(String(L), x, y + r * 0.18, r * 0.85, '#ffffff', 'center', 700, true, shade(col, -0.55));
}
function drawLvCard(dt) {
  const c = lvCard; if (!c) return;
  if (!LV_SCREENS.includes(screenName)) { lvCard = null; return; }
  c.t += dt;
  const k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, c.t * 3));
  dim(); ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(LV_W, LV_H);
  fittedLabel(c.intro ? 'Your Chef Level' : 'Level up!', 500, 128, 560, TY.title, '#ff5a7a', 700, '#8a3a2e');
  lvMedal(500, 208, 44, c.L);
  fittedLabel(c.title && !c.intro ? 'New title: ' + c.title : lvTitle(c.L), 500, 284, 560, TY.label, INK, 700);
  // what it opens: up to two sets, each with its emblem and name; else what comes next
  const show = c.sets.slice(-2);
  if (show.length && !c.intro) {
    fittedLabel(show.length > 1 || c.sets.length > 1 ? 'New decor sets open!' : 'A new decor set opens!', 500, 326, 560, TY.body, '#207355', 700);
    show.forEach((s, i) => { const x = 500 + (i - (show.length - 1) / 2) * 270;
      circ(x - 92, 380, 30, s.gold ? '#fff6d0' : s.pale, 2.5, s.edge); emblem(s, x - 92, 380, 22);
      fittedLabel(s.name, x + 30, 380, show.length > 1 ? 170 : 300, TY.body, INK, 700); });
  } else if (c.next) {
    const n = c.next, s0 = lvStars(setLv(n)) - totalStars();
    fittedLabel('Next: ' + n.name + ' at Lv ' + setLv(n), 500, 326, 560, TY.body, '#207355', 700);
    ctx.save(); ctx.globalAlpha = 0.6; circ(380, 380, 30, n.pale, 2.5, n.edge); emblem(n, 380, 380, 22); ctx.restore();
    fittedLabel(s0 > 0 ? s0 + ' more \u2605 to go' : 'Open now', 540, 380, 260, TY.body, '#8a5a4a', 700);
  } else fittedLabel('The top level! Every set has opened.', 500, 360, 560, TY.body, '#207355', 700);
  lvTargets().forEach(navBtn);
  ctx.restore();
}
{ const st = drawStickerToast; drawStickerToast = function (dt) { if (LV_SCREENS.includes(screenName)) lvCheck(); drawLvCard(dt); st(dt); }; }
// While the card is up it takes every tap (so nothing under it starts by surprise) and the corner buttons hide.
for (const n of LV_SCREENS) { const d0 = screens[n].down; screens[n].down = function (p) {
  if (lvCard) { if (lvCard.t > 0.3 && !navTap(lvTargets(), p.s) && !inBox(p.s, 500, 320, LV_W + 20, LV_H + 20)) { lvCard = null; sfx.pop(0.9); } return true; }
  return d0.call(this, p); }; }
// and the screen's own tap list is the card's (the title's four buttons sit under it)
for (const n of LV_SCREENS) { const t0 = screens[n].targets; if (t0) screens[n].targets = function (...a) { return lvCard ? lvTargets() : t0.apply(this, a); }; }
{ const hud = hudButtons; hudButtons = function () { return lvCard && LV_SCREENS.includes(screenName) ? [] : hud(); }; }
{ const en = screens.boutique.enter; screens.boutique.enter = function (...a) { en.apply(this, a); if (lvGoSet >= 0 && collections[lvGoSet]) Object.assign(decorStore, { set: lvGoSet, full: true, slot: 0 }); lvGoSet = -1; }; }
// The title: a ring round the chef's button, filled as far as the next level, and a "Lv 18" tag on it.
{ const dh = drawHud; drawHud = function (dt) {
  dh(dt);
  if (screenName !== 'title' || wnShow || navCard || lvCard) return;
  const b = hudButtons().find(q => q.id === 'chefs'); if (!b) return;
  const g = lvProgress(), k = b.w / 100;
  ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, 53, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
  if (g.f > 0) { ctx.beginPath(); ctx.arc(0, 0, 53, -Math.PI / 2, -Math.PI / 2 + TAU * g.f); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = '#ff9a2a'; ctx.stroke(); ctx.lineCap = 'butt'; }
  const label = 'Lv ' + g.L; ctx.font = `700 26px ${FONT}`; const w = ctx.measureText(label).width + 22;
  rr(-34 - w / 2, 26, w, 34, 17); fs(lvHat(g.L), 1.5, shade(lvHat(g.L), -0.25));
  txt(label, -34, 43, 26, '#ffffff', 'center', 700, true, shade(lvHat(g.L), -0.55));
  ctx.restore();
}; }
