/* =====================================================================
   TUTORIAL: Grandma Hazel's cooking lesson (Jared, Dec 19 2026: "Add a tutorial as well", after Story mode)
   - A new chef's first tap on the Bakery's level 1 (on the map, or Story chapter 1) starts the lesson
     first. "New" means no stars anywhere and no lesson yet (save.tut). How to play, on the Play page and in Settings,
     replays it any time.
   - It runs on the recipe practice (s_extras.js): P.practice is set, so only the right tap works, the ring and the words
     at the top lead every step, and nothing counts: no coins, stars, stickers, photos or records from the shift.
   - Two guests: a cupcake, then a drink. Grandma talks between the steps (P.tut.beat). The kitchen stands still while
     she talks, and a tap goes on. An arrow points at what she's talking about.
   - Skip (top right) always works. It ends the lesson and goes where the chef was going.
   - Finishing it the first time: 50 coins and the "Grandma's lesson" sticker. save.tut: 1 = seen or skipped, 2 = done.
   - Kids mode gets the same lesson with kids' words, read aloud (Voice), and no light-bulb or timer pages.
   ===================================================================== */
const TUT_GIFT = 50;
// due on a chef's first level: nothing won yet and no lesson seen
// (read-only: levelsOf() and so totalStars() make empty entries in the save when they look)
const tutWon = o => !!o && typeof o === 'object' && Object.values(o).some(v => typeof v === 'number' ? v > 0 : tutWon(v));
const tutDue = () => !save.tut && ![save.levels, save.lv, save.best, save.ms].some(tutWon);
const tutName = () => { const n = PROF.list[PROF.cur]?.name; return n && !/^chef\s*\d*$/i.test(n) ? n : 'little chef'; };
// Grandma's pages for each moment. point: where the arrow goes; pic: a little picture at the right of her words.
function tutPages(beat) {
  const kids = isKids();
  const bubble = () => { const c = P.slots.find(q => q && q.state === 'wait'); if (!c) return null; const b = bubbleLayout(c); return { x: b.bx + b.w / 2 + 56, y: b.top + b.h / 2, dir: 'left' }; };
  const ring = () => { const sg = hintRing(); return sg ? { x: sg.x, y: sg.y - (sg.h || 2 * sg.r) / 2 - 30, dir: 'down', ring: sg } : null; };
  return {
    hello: [{ text: `Hello, ${tutName()}! I'm Grandma Hazel. Welcome to my café!` },
      { text: 'Let me show you how to cook for our guests. It only takes a minute.' }],
    order: [{ text: 'A guest is here! The bubble shows what they would like.', point: bubble },
      { text: kids ? 'Tap what the glowing ring shows, one step at a time.' : 'Follow the glowing ring and tap what it shows. The words at the top help too.', point: ring, go: 'Tap to start cooking' }],
    coins: [{ text: kids ? 'Yum! Happy guests give you coins.' : 'Yum! Happy guests pay you coins, with a tip when you are quick.', pic: 'coins' },
      { text: kids ? 'Coins buy pretty things for your café.' : 'Spend coins in the Shop on helpers, decor and new shops.', pic: 'coins' }],
    drink: [{ text: 'Here comes a thirsty guest. Let\'s make a drink! Follow the ring again.', point: bubble, go: 'Tap to start' }],
    tips: [kids ? { text: 'Not sure what to do? Wait a moment and the glowing ring will show you.' } : { text: 'Stuck? Tap the light bulb button for a hint any time.', pic: 'help' },
      ...(kids ? [] : [{ text: 'Guests can\'t wait forever. Their faces show how happy they are.', pic: 'faces' }]),
      { text: 'Win stars to open new levels and shops. You\'re ready. Have fun, chef!', go: 'Tap to finish' }]
  }[beat];
}
function tutBeat(beat) {
  if (!P || !P.tut) return;
  const t = P.tut; t.seen[beat] = 1; t.beat = beat; t.page = 0; t.bt = 0; hint = null;
  sfx.paper(); Voice.say(tutPages(beat)[0].text);
}
function tutNext() {
  const t = P.tut, pages = tutPages(t.beat);
  if (t.bt < 0.35) return; // a tap that was meant for the kitchen doesn't skip her words
  sfx.pop(1.1); lastInteract = T;
  if (t.page < pages.length - 1) { t.page++; t.bt = 0; Voice.say(pages[t.page].text); return; }
  t.beat = null; Voice.stop();
}
// from: where the chef was going ({ kind: 'map' } the Bakery's level 1, { kind: 'story', c, l }, { kind: 'playhub' } or { kind: 'title' })
function startTutorial(from) {
  const item = recipes('bakery')[0].item;
  startAny('bakery', 14); // the full kitchen, as the recipe practice uses
  P.own = false; P.practice = { name: 'Grandma\'s lesson', item }; P.intro = false;
  P.tut = { from: from || { kind: 'title' }, beat: null, page: 0, bt: 0, servedN: 0, seen: {} };
  P.sp = { ...P.sp, n: 1, newItem: null };
  P.queue = [{ kind: 'chick', col: '#ffd84d', acc: 'none', items: [item] }, { kind: 'frog', col: '#8ad47a', acc: 'none', items: [{ t: 'juice' }] }];
  P.nextSpawn = 0; P.spawned = 0;
  tutBeat('hello'); go('play');
}
// leave the lesson for where the chef was going (Skip, or the button on the last card)
function tutLeave() {
  const f = P && P.tut ? P.tut.from : { kind: 'title' };
  if (!save.tut) { save.tut = 1; persist(); } // seen: it won't start by itself again (a chef who closes the game halfway gets it next time)
  Voice.stop(); P = null; hint = null;
  if (f.kind === 'map') { startAny('bakery', 0); go('play'); }
  else if (f.kind === 'story') { startStory(f.c, f.l); go('play'); }
  else go(f.kind === 'playhub' ? 'playhub' : 'title');
}
// the first time it's finished: coins and the sticker (award() skips practice, so the flag is lifted for it)
function tutGift() {
  if (save.tut === 2) return false;
  save.tut = 2; save.coins += TUT_GIFT;
  const pr = P.practice; P.practice = null; try { award('lesson'); } finally { P.practice = pr; }
  persist(); return true;
}

/* ---------- the shift ---------- */
{ const pc = payCustomer; payCustomer = function (c) {
  if (!P || !P.tut) return pc(c);
  const t = P.tut; t.servedN++;
  c.state = 'eat'; c.t = 0; c.bite = -1; c.mood = 'giggle'; c.moodT = 9; c.sq.kick(4); sfx.star();
  popup(c.x, c.y - 112, 'Yum!', '#4fcf7a', 30);
  burst(c.x, c.y - 30, 10, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5', '#ffd23d'], speed: 260, g: -40, size: 13, life: 1 });
  if (t.servedN === 1) { P.sp.n = 2; P.nextSpawn = P.t + 2.5; }
  later(0.9, () => { if (P && P.tut === t) tutBeat(t.servedN === 1 ? 'coins' : 'tips'); });
}; }
{ const up = screens.play.update; screens.play.update = function (dt) {
  const t = P && P.tut;
  // the kitchen stands still while Grandma talks
  if (t && t.beat && !P.result) { this.ids.forEach(id => stS(id).update(dt)); t.bt += dt; return; }
  up.call(this, dt);
  if (!t || P.result || !P.slots) return;
  const g = P.slots.find(c => c && c.state === 'wait' && c.t > 0.3);
  if (g && t.servedN === 0 && !t.seen.order) tutBeat('order');
  if (g && t.servedN === 1 && !t.seen.drink) tutBeat('drink');
}; }
{ const dn = screens.play.down; screens.play.down = function (p) {
  if (P && P.tut && P.tut.beat && !P.result) { tutNext(); return true; }
  return dn.call(this, p);
}; }
{ const dr = screens.play.draw; screens.play.draw = function () {
  dr.call(this);
  if (P && P.tut && P.tut.beat && !P.result) tutDrawBeat();
}; }
// no step words at the top while she talks (they'd say the same thing twice)
{ const ph = practiceHud; practiceHud = function () { if (P.tut && P.tut.beat) return; ph(); }; }
{ const fl = finishLevel; finishLevel = function () { fl(); if (P && P.tut && P.result) { P.result.tut = true; P.result.gift = tutGift(); Voice.say('Lesson complete! You\'re ready to cook.'); } }; }
{ const drs = drawResult; drawResult = function () { if (P.tut) return tutDrawDone(); drs(); }; }
{ const rd = resultDown; resultDown = function (p) {
  if (!P.tut) return rd(p);
  if (P.result.t < 0.5 || P.result.chosen) return true;
  const b = tutDoneButtons().find(q => inBox(p.s, q.x, q.y, q.w + 8, q.h + 8));
  if (b) { P.result.chosen = true; sfx.pop(1.1); b.fn(); }
  return true;
}; }
// Skip, top right, through the whole lesson (the practice's Back and Again buttons step aside)
{ const hb = hudButtons; hudButtons = function () {
  if (screenName !== 'play' || !P || !P.tut) return hb();
  if (P.result) return [];
  const B = hudB(), m = 14, w = B * 1.7;
  return [{ id: 'tutSkip', x: W - safe.r - m - w, y: safe.t + 10, w, h: B, tap: () => { if (trans) return; sfx.pop(0.9); tutLeave(); }, // not mid-wipe: go() would drop the screen change
    draw: () => { button(0, 0, 92, 46, '#b9917c'); fittedLabel('Skip', 0, -3, 70, 24, '#ffffff', 700, '#5a3a2a'); } }];
}; }

/* ---------- drawing ---------- */
const TUT_PH = 196;
function tutArrow(x, y, dir) {
  const b = S().reduceMotion ? 0 : Math.sin(T * 6) * 8;
  ctx.save(); ctx.translate(x, y); ctx.rotate({ down: 0, left: Math.PI / 2, up: Math.PI }[dir] || 0); ctx.translate(0, b);
  ctx.beginPath(); ctx.moveTo(-13, -40); ctx.lineTo(13, -40); ctx.lineTo(13, -14); ctx.lineTo(28, -14); ctx.lineTo(0, 16); ctx.lineTo(-28, -14); ctx.lineTo(-13, -14); ctx.closePath();
  fs('#ff6f91', 5, '#ffffff'); ctx.lineWidth = 2; ctx.strokeStyle = '#a8406a'; ctx.stroke();
  ctx.restore();
}
function tutPic(pic, x, y) {
  ctx.save(); ctx.translate(x, y);
  if (pic === 'help') { ctx.scale(0.8, 0.8); roundBtn(46, '#7fd6c2'); glyph('help', 0, 0, HUD_GLYPH, '#7fd6c2'); }
  else if (pic === 'coins') { coinIcon(-16, 10, 24); coinIcon(16, -8, 24); }
  else if (pic === 'faces') [1, 0.5, 0.1].forEach((f, i) => drawMoodFace((i - 1) * 48, 0, f, 15));
  ctx.restore();
}
function tutDrawBeat() {
  const t = P.tut, pages = tutPages(t.beat), pg = pages[Math.min(t.page, pages.length - 1)];
  const pt = pg.point ? pg.point() : null, top = pt && pt.y > 330 ? 112 : 410, k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, t.bt * 4));
  fillView('rgba(64,29,33,.28)');
  if (pt && pt.ring) { const r = pt.ring; ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -T * 30; rr(r.x - r.w / 2 - 6, r.y - r.h / 2 - 6, r.w + 12, r.h + 12, 22); fs(null, 5, '#ffe066'); ctx.restore(); }
  ctx.save(); ctx.translate(500, top + TUT_PH / 2); ctx.scale(k, k); ctx.translate(-500, -top - TUT_PH / 2);
  shadowOn(14, 6, 0.25); rr(60, top, 880, TUT_PH, 30); fs('#fffaf3', 0); shadowOff(); rr(60, top, 880, TUT_PH, 30); fs(null, 4, '#c98b6a');
  // Grandma in her round window
  const gy = top + TUT_PH / 2;
  circ(160, gy, 74, glow(160, gy - 20, 80, '#fff1f4'), 4, '#e8a0b4');
  drawCritter({ ...GRAN, mood: 'happy', blink: 0, arr: 3 }, 160, gy + 8, 44);
  // her words, with room for a picture on the right
  const x0 = 262, x1 = pg.pic ? 776 : 912, cx = (x0 + x1) / 2, tw = x1 - x0;
  fittedLabel(GRAN.name, cx, top + 38, tw, TY.body, '#c0507a', 700);
  wrapLabel(pg.text, cx, top + 104, tw, TY.label, INK, 600, 3, 34);
  fittedLabel(t.page < pages.length - 1 ? 'Tap to go on' : pg.go || 'Tap to go on', cx, top + 172, tw, TY.min, '#8a5a4a', 600);
  if (pages.length > 1) for (let i = 0; i < pages.length; i++) circ(912 - (pages.length - 1 - i) * 20, top + 172, 6, i <= t.page ? '#ff8fb3' : '#ead8cc', 0);
  if (pg.pic) tutPic(pg.pic, 856, gy - 6);
  ctx.restore();
  if (pt) tutArrow(pt.x, pt.y, pt.dir); // over the panel's edge when it points just below it
}
function tutDoneButtons() {
  const f = P.tut.from, main = f.kind === 'title' || f.kind === 'playhub' ? 'Done' : 'Let\'s cook!';
  return centreRow([
    { id: 'again', y: cardBtnY(440), w: 220, h: 88, label: 'Again', col: '#c3a2f2', fn: () => startTutorial(f) },
    { id: 'go', y: cardBtnY(440), w: 260, h: 88, label: main, col: '#4fcf7a', fn: tutLeave }]);
}
function tutDrawDone() {
  const r = P.result, k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, r.t * 3));
  dim(); ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(600, 440);
  txt('Lesson complete!', 500, 150, TY.title, '#ff5a7a', 'center', 700, true, '#8a3a2e');
  circ(500, 236, 58, glow(500, 220, 64, '#fff1f4'), 4, '#e8a0b4');
  drawCritter({ ...GRAN, mood: 'giggle', blink: 0, arr: 3 }, 500, 242, 36);
  if (r.gift) {
    // the first time: the coins and the sticker, side by side
    ctx.font = `700 ${TY.body}px ${FONT}`; const a = `+${TUT_GIFT}`, b = 'Grandma\'s lesson sticker', wa = ctx.measureText(a).width, wb = ctx.measureText(b).width, gap = 40, wt = 30 + wa + gap + 36 + wb, x = 500 - wt / 2;
    coinIcon(x + 12, 344, 13); txt(a, x + 30, 345, TY.body, '#9a6a0a', 'left', 700);
    drawCritter({ ...GRAN, mood: 'happy', blink: 0, arr: 3 }, x + 30 + wa + gap + 14, 348, 13); txt(b, x + 30 + wa + gap + 36, 345, TY.body, INK, 'left', 700);
  } else fittedLabel('You\'re ready to cook, chef!', 500, 345, 520, TY.body, INK, 700);
  tutDoneButtons().forEach(navBtn);
  ctx.restore();
}

/* ---------- where it starts ---------- */
// the map: a new chef's first tap on the Bakery's level 1
{ const md = screens.map.down; screens.map.down = function (p) {
  if (curShop === 'bakery' && tutDue() && unlocked(0)) {
    const n = nodePos(0);
    if (dist(p.s.x, p.s.y, n.x, n.y) < 51) { bS('n0').kick(-5); buzz(); sfx.pop(1.1); later(0.15, () => startTutorial({ kind: 'map' })); return true; }
  }
  return md.call(this, p);
}; }
// Story: chapter 1's first level
{ const sp = storyPlay; storyPlay = function (c, l) {
  if (c === 0 && l === 0 && tutDue()) { storyUI.ch = c; later(0.15, () => startTutorial({ kind: 'story', c, l })); return; }
  sp(c, l);
}; }
STICKERS.push({ id: 'lesson', name: 'Grandma\'s lesson', how: 'Finish Grandma\'s cooking lesson', bg: '#ffe4ec', draw: r => drawCritter({ ...GRAN, mood: 'happy', blink: 0, arr: 3 }, 0, r * 0.12, r * 0.62) });
DIAMOND_SKIP.add('lesson'); // added after the Diamond set's goal was set: it doesn't move for chefs close to it

// How to play on the Play page: a button under the four cards, the note under it moves down to make room
PLAY_NOTE_Y = 584;
const PLAY_HOW = { id: 'pHow', x: 500, y: 504, w: 360, h: 88 };
{ const pt = screens.playhub.targets; screens.playhub.targets = function () {
  return [...pt.call(this), { ...PLAY_HOW, fn: () => { pressBtn('pHow'); later(0.15, () => startTutorial({ kind: 'playhub' })); } }];
}; }
{ const pu = screens.playhub.update; screens.playhub.update = function (dt) { pu.call(this, dt); bS('pHow').update(dt); }; }
{ const pd = screens.playhub.draw; screens.playhub.draw = function () {
  pd.call(this);
  const b = PLAY_HOW, k = bS('pHow').v; ctx.save(); ctx.translate(b.x, b.y); ctx.scale(k, k);
  button(0, 0, b.w, b.h - 8, '#ff9a6a');
  ctx.save(); ctx.beginPath(); ctx.arc(-b.w / 2 + 46, -2, 30, 0, Math.PI * 2); ctx.fillStyle = '#fff1ea'; ctx.fill(); ctx.clip();
  drawCritter({ ...GRAN, mood: 'happy', blink: 0, arr: 3 }, -b.w / 2 + 46, 14, 24); ctx.restore();
  fittedLabel('How to play', 22, -4, b.w - 130, 30, '#ffffff', 700, '#9a3a1a');
  ctx.restore();
}; }
