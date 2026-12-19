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
// Save the level quietly: the card says what changed, and the "Saved" toast would sit on the card's bottom edge on short
// screens. A failed write still shows the usual error notice.
const lvSave = () => { if (!writeVerified(SAVE_KEY, save)) saveNotice(false); };
const LV_SCREENS = ['title', 'town', 'map', 'playhub'];
const lvKey = () => (isKids() ? 'chefLvK' : 'chefLv');
const lvCardOpen = () => !!lvCard;
// A shift that ends with stars (any shop) makes a check due at the next menu.
{ const sa = stickersAfterLevel; stickersAfterLevel = function (...a) { lvDue = true; return sa.apply(this, a); }; }
// What reaching levels from+1 to L opens.
function lvGains(from, L) {
  const sets = collections.filter(c => !c.prestige && !c.story && setLv(c) > from && setLv(c) <= L);
  const title = lvTitle(L) !== lvTitle(Math.max(1, from)) ? lvTitle(L) : null;
  const next = collections.find(c => !c.prestige && !c.story && setLv(c) > L);
  return { sets, title, next };
}
// force: check now even without a finished shift (tests and the review pictures use it)
function lvCheck(force) {
  if (lvCard || (!lvDue && !force)) return;
  if (!LV_SCREENS.includes(screenName) || trans || navCard || wnShow || navBought || (typeof modeTip !== 'undefined' && modeTip)) return;
  lvDue = false;
  const L = chefLevel(), k = lvKey(), had = save[k];
  if (!boardNumber(had, LV_MAX)) { // a chef from before levels: one card that says where they are
    save[k] = L; lvSave();
    if (L > 1) lvCard = { L, from: L, intro: true, t: 0, ...lvGains(L, L) };
    return;
  }
  if (L <= had) return;
  save[k] = L; lvSave();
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
  // rows on the 8-point grid, from the card's top (88): heading, medal, title, what opens, the set row, then the buttons
  const top = 320 - LV_H / 2, yHead = top + SP.xl + 20, yMed = yHead + 20 + SP.m + 50, yName = yMed + 50 + SP.m + 14, yLine = yName + 14 + SP.s + 12, yRow = yLine + 12 + SP.m + 28;
  fittedLabel(c.intro ? 'Your Chef Level' : 'Level up!', 500, yHead, 560, TY.title, '#ff5a7a', 700, '#8a3a2e');
  lvMedal(500, yMed, 40, c.L);
  fittedLabel(c.title && !c.intro ? 'New title: ' + c.title : lvTitle(c.L), 500, yName, 560, TY.label, INK, 700);
  // an emblem and a label, centred together as one group in a slot of width `room`
  const chip = (set, cx, room, label, col, faded) => {
    ctx.font = `700 ${TY.body}px ${FONT}`; const tw = Math.min(room - 56 - SP.s, ctx.measureText(label).width), x0 = cx - (56 + SP.s + tw) / 2;
    ctx.save(); if (faded) ctx.globalAlpha = 0.6; circ(x0 + 28, yRow, 28, set.gold ? '#fff6d0' : set.pale, 2.5, set.edge); emblem(set, x0 + 28, yRow, 20); ctx.restore();
    fittedLabel(label, x0 + 56 + SP.s + tw / 2, yRow, tw, TY.body, col, 700);
  };
  // what it opens: up to two sets, each with its emblem and name; else what comes next
  const show = c.sets.slice(-2);
  if (show.length && !c.intro) {
    fittedLabel(show.length > 1 || c.sets.length > 1 ? 'New decor sets open!' : 'A new decor set opens!', 500, yLine, 560, TY.body, '#207355', 700);
    show.forEach((st, i) => chip(st, 500 + (i - (show.length - 1) / 2) * 280, show.length > 1 ? 264 : 520, st.name, INK, false));
  } else if (c.next) {
    const n = c.next, s0 = lvStars(setLv(n)) - totalStars();
    fittedLabel('Next: ' + n.name + ' at Lv ' + setLv(n), 500, yLine, 560, TY.body, '#207355', 700);
    chip(n, 500, 520, s0 > 0 ? s0 + ' more \u2605 to go' : 'Open now', '#8a5a4a', true);
  } else fittedLabel('The top level! Every set has opened.', 500, yLine + 24, 560, TY.body, '#207355', 700);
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
// The title: a ring round the chef's button, filled as far as the next level, and the level on a round medal in the
// button's lower-left corner (the "+" for a new chef is lower-right), all inside the button's own box.
{ const dh = drawHud; drawHud = function (dt) {
  dh(dt);
  if (screenName !== 'title' || wnShow || navCard || lvCard) return;
  const b = hudButtons().find(q => q.id === 'chefs'); if (!b) return;
  const g = lvProgress(), k = b.w / 100, col = lvHat(g.L);
  ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.scale(k, k);
  // the ring stops short of the "+" badge (lower right) so the badge stays whole
  const a0 = -Math.PI / 2, gap0 = Math.PI / 4 - 0.5, gap1 = Math.PI / 4 + 0.5, a1 = a0 + TAU;
  const arc = (from, to, w, col, cap) => { if (to <= from) return; ctx.beginPath(); ctx.arc(0, 0, 48, from, to); ctx.lineWidth = w; ctx.lineCap = cap; ctx.strokeStyle = col; ctx.stroke(); ctx.lineCap = 'butt'; };
  const ring = (to, w, col, cap) => { arc(a0, Math.min(to, gap0), w, col, cap); arc(gap1, Math.min(to, a1), w, col, cap); };
  ring(a1, 4, 'rgba(255,255,255,.9)', 'butt');
  // the progress runs over the visible ring only: f of the way round, jumping the gap
  if (g.f > 0) { const t = a0 + (TAU - 1) * g.f; ring(t <= gap0 ? t : t + 1, 4, '#ff9a2a', 'round'); }
  circ(-31, 31, 18, col, 2, shade(col, -0.3));
  txt(String(g.L), -31, 32, TY.min, '#ffffff', 'center', 700, true, shade(col, -0.55));
  ctx.restore();
}; }
