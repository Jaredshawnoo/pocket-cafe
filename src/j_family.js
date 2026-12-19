/* ---------- Family chefs: "Who's cooking?" ----------
   Up to 4 chefs, each picked by a critter face (no names or typing needed), each with their own coins, levels and stickers.
   Settings (sound, comfort, Christmas look) stay the same for everyone on the device. */
let chefPick = false, chefPending = false; // choosing a face for a new chef
const MAX_CHEFS = 4;
function useChefLook() { const pr = PROF.list[PROF.cur]; chef.kind = pr.kind; chef.col = pr.col; }
function switchChef(i, list = PROF.list) {
  // Keep the old chef active until progress, the destination and the profile index all verify.
  if (!persist()) return false;
  const key = profKey(list[i].id);
  let next;
  try { next = readChef(key); }
  catch (e) {
    // That chef's save can't be opened: keep it as a recovery copy, then start them fresh (as loadSave does at start-up).
    let raw = null; try { raw = localStorage.getItem(key); } catch (e2) {}
    const kept = raw != null && keptCopy(key, raw, 'unreadable', list[i].id);
    if (!kept) { saveNotice(false, 'Could not load that chef. Staying here.'); return false; }
    next = freshSave(); saveNotice(false, UNREADABLE_MSG);
  }
  kidsSafe(next, list[i]);
  next.settings = save.settings;
  const profiles = { cur: i, list };
  if (!writeVerified(key, next) || !saveProfiles(profiles)) {
    saveNotice(false, 'Could not switch chefs. Check device storage.');
    return false;
  }
  PROF = profiles; SAVE_KEY = key; save = next;
  curShop = 'bakery'; townFree = false; bgCache.clear(); useChefLook();
  return true;
}
function addChef(kind, col) {
  if (PROF.list.length >= MAX_CHEFS) return false;
  const id = Math.max(...PROF.list.map(p => p.id)) + 1;
  return switchChef(PROF.list.length, [...PROF.list, { id, kind, col }]);
}
function chefStars(p) {
  try { const s = p.id === PROF.list[PROF.cur].id ? save : JSON.parse(localStorage.getItem(profKey(p.id)) || '{}'); let n = 0;
    Object.values(s.levels || {}).forEach(v => (n += v || 0)); Object.values(s.lv || {}).forEach(o => Object.values(o || {}).forEach(v => (n += v || 0))); return n; } catch (e) { return 0; }
}
// Each other chef's Boutique look, read once per visit from their own save (read-only).
let chefVillages = {};
function chefVillage(pr) {
  if (!(pr.id in chefVillages)) { let v = {}; try { const s = JSON.parse(localStorage.getItem(profKey(pr.id))); if (s && s.village && typeof s.village === 'object') v = s.village; } catch (e) {} chefVillages[pr.id] = v; }
  return chefVillages[pr.id];
}
const chefPos = i => chefPos2(i); // the chef cards, right of the chef's own panel (zs_wardrobe.js)
const pickPos = i => ({ x: 500 + ((i % 5) - 2) * 150, y: 268 + ((i / 5) | 0) * 160 });
screens.chefs = {
  enter() { Snd.setMood('menu'); chefPick = false; chefPending = false; chefVillages = {}; },
  update(dt) { for (let i = 0; i < 10; i++) bS('ch' + i).update(dt); },
  draw() {
    drawMapBg(false);
    menuTitle(chefPick ? 'Pick your face' : "Who's cooking?");
    if (!chefPick && !isKids()) cafeButton(hdrRight() - 120,HDR.y,236,'Leaderboard','#268778',HDR.h + 8);
    if (chefPick) {
      KINDS.forEach((kd, i) => { const p = pickPos(i), k = bS('ch' + i).v; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); circ(0, 0, 62, '#ffffff', 4, '#e0c0b0'); drawCritter({ kind: kd.kind, col: kd.cols[0], acc: 'none', mood: 'happy', blink: 0, arr: i }, 0, 4, 44); ctx.restore(); });
      drawParts(); return;
    }
    for (let i = 0; i < MAX_CHEFS; i++) {
      const p = chefPos(i), pr = PROF.list[i], k = bS('ch' + i).v, on = i === PROF.cur;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
      if (pr) {
        softShadow(-90, -130, 180, 260, 30, 12, 6, 0.25, on ? 6 : 4); rr(-90, -130, 180, 260, 30); fs(on ? '#fff1c8' : '#ffffff', on ? 6 : 4, on ? '#ffb020' : '#c98b6a');
        if(on)couture(0,-22,57);else couture(0,-22,57,-1,0,pr,chefVillage(pr));
        starIcon(-22, 76, 13, true); txt(String(chefStars(pr)), 14, 77, 24, INK, 'center', 700);
        if (on) { rr(-60, 98, 120, 34, 17); fs('#ffb020', 0); txt('Playing', 0, 115, TY.min, '#ffffff', 'center', 700); }
      } else if (i === PROF.list.length) {
        ctx.save(); ctx.setLineDash([10, 10]); rr(-90, -130, 180, 260, 30); fs('rgba(255,255,255,.5)', 4, '#d8b8a4'); ctx.restore();
        circ(0, -10, 46, glow(0, -10, 46, '#7fd6c2'), 4, '#2c6f62'); line(-20, -10, 20, -10, 9, '#ffffff'); line(0, -30, 0, 10, 9, '#ffffff');
        txt('New chef', 0, 74, 24, '#8a5a4a', 'center', 700);
      }
      ctx.restore();
    }
    cafeButton(500,544,366,'Dress '+chefLabel(),'#9969b9');
    drawParts();
  },
  down(p) {
    if (chefPending) return true;
    if (!chefPick && !isKids() && inBox(p.s,hdrRight() - 120,HDR.y,240,88)) {openBoard('chefs');return true;}
    if(!chefPick && inBox(p.s,500,544,376,86)) {dressStart();return true;}
    if (chefPick) {
      for (let i = 0; i < KINDS.length; i++) { const q = pickPos(i); if (dist(p.s.x, p.s.y, q.x, q.y) < 66) { bS('ch' + i).kick(-5); sfx.fanfare(); const kd = KINDS[i]; chefPending = true;
        later(0.2, () => {
          if (!chefPending || !chefPick || screenName !== 'chefs' || trans) return;
          chefPending = false;
          if (!addChef(kd.kind, kd.cols[0])) return; chefPick = false; go('title'); }); return true; } }
      return false;
    }
    for (let i = 0; i < MAX_CHEFS; i++) {
      const q = chefPos(i); if (!inBox(p.s, q.x, q.y, 190, 270)) continue;
      bS('ch' + i).kick(-5);
      if (PROF.list[i]) { sfx.pop(1.1); buzz(); if (i !== PROF.cur && !switchChef(i)) return true; later(0.2, () => go('title')); return true; }
      if (i === PROF.list.length) { sfx.pop(); chefPick = true; return true; }
      sfx.no(); return true;
    }
    return false;
  },
  hint() { const q = chefPos(PROF.cur); showHint({ type: 'tap', x: q.x, y: q.y }); }
};
useChefLook();

/* ---------- Chef records: the last page of the sticker book ---------- */
function drawRecords() {
  const pr = PROF.list[PROF.cur], st = save.stats || {}, dish = st.dish || {};
  rr(130, 140, 740, 54, 27); fs('#ffffff', 3.5, '#c98b6a');
  drawCritter({ kind: pr.kind, col: pr.col, acc: 'chefhat', mood: 'happy', blink: 0 }, 168, 166, 22);
  txt(lvName(chefLevel()), 200, 167, 24, INK, 'left', 700);
  drawMoodFace(600, 167, 1, 13); txt(`${st.served || 0} customers`, 624, 168, 20, INK, 'left', 700);
  SHOP_LIST.forEach((id, i) => {
    const y = 240 + i * 74, open = save.open[id], lv = levelsOf(id);
    rr(130, y - 31, 740, 62, 20); fs(open ? '#ffffff' : 'rgba(255,255,255,.55)', 3, '#e0c8b8');
    ctx.save(); if (!open) ctx.globalAlpha = 0.45; blit(shopMini(id), 196, y, 300, 230, 0.26); ctx.restore();
    txt(SHOP_NAME(id), 262, y - 10, 20, open ? INK : '#b8a49a', 'left', 700);
    if (!open) { txt('Not open yet', 262, y + 14, 16, '#b8a49a', 'left', 600); return; }
    let stars = 0, ex = 0, hard = 0; for (let k = 0; k < LEVEL_N; k++) { stars += lv[k] || 0; if (k >= MAIN_N && (lv[k] || 0) > 0) ex++; if (save.hard[id + ':' + k]) hard++; }
    txt(`${dish[id] || 0} dishes`, 262, y + 14, 16, '#8a5a4a', 'left', 600);
    if (mastered(id)) drawCrown(470, y, 0.24); else starIcon(470, y, 13, stars > 0); txt(`${stars}/${LEVEL_N * 3}`, 512, y + 1, 18, INK, 'center', 700);
    starPath(574, y, 12, 5, 0.5); fs(ex ? '#c3a2f2' : '#e8dcf0', 2.5, ex ? '#4a2a8a' : '#c8b8d8'); txt(`${ex}/5`, 606, y + 1, 18, INK, 'center', 700);
    drawChili(664, y, 0.7, hard ? '#ff4a3a' : '#f0c0b8'); txt(String(hard), 690, y + 1, 18, INK, 'center', 700);
    trophyIcon(744, y, 0.5); txt(String((save.chal || {})[id] || 0), 778, y + 1, 18, INK, 'center', 700);
  });
  txt('Stars · Expert · Hard wins · Best Challenge', 500, 606, 16, '#a07a6a', 'center', 600);
}

/* ---------- Menu book: every dish and extra in a shop, with its name ---------- */
function menuItems(shop) {
  if (shop === 'bakery') {
    const L = (id, lvl, name, draw) => ({ id, lvl, name, draw });
    return [[L('straw', 0, 'Strawberry cupcake', (x, y) => drawCupcake({ frost: 'straw', state: 'baked' }, x, y + 12, 0.56)), L('choc', 2, 'Chocolate cupcake', (x, y) => drawCupcake({ frost: 'choc', state: 'baked' }, x, y + 12, 0.56)), L('vanilla', 5, 'Vanilla cupcake', (x, y) => drawCupcake({ frost: 'vanilla', state: 'baked' }, x, y + 12, 0.56)),
      L('cookie', 4, cookieName(), (x, y) => drawCookie(x, y, 0.9)), L('juice', 1, 'Orange juice', (x, y) => drawGlass(x, y, 1, 0.8))],
      [L('spr', 3, 'Rainbow sprinkles', (x, y) => drawCupcake({ frost: 'straw', spr: true, state: 'baked' }, x, y + 12, 0.56)), L('cherry', 6, 'Cherry on top', (x, y) => drawCupcake({ frost: 'vanilla', cherry: true, state: 'baked' }, x, y + 12, 0.56)),
      L('donut', 8, SIDES.donut.name, (x, y) => drawSide('donut', x, y, 1)), L('cocoa', 11, SIDES.cocoa.name, (x, y) => drawSide('cocoa', x, y, 1))]];
  }
  const g = SHOPS[shop], ul = unlockList(g), lvlOf = id => ul.findIndex(a => a.includes(id));
  const dish = o => (x, y) => { const sv = P; P = { g }; g.draw({ k: 'g', cooked: true, ...o }, x, y + (shop === 'pizza' ? 9 : shop === 'burger' ? 26 : 17), 0.69); P = sv; };
  const row1 = g.choices.map(c => ({ id: c.id, lvl: lvlOf(c.id), name: c.name, draw: dish({ choice: c.id, tops: [] }) }));
  row1.push({ id: 'drink', lvl: lvlOf('drink'), name: g.fruit.name, draw: (x, y) => { const sv = P; P = { g }; drawGlass(x, y, 1, 0.8); P = sv; } });
  const row2 = g.tops.map((t, i) => ({
    id: t.id, lvl: lvlOf(t.id), name: t.name,
    draw: (x, y) => blit(topBinSprite(g, i), x, y, 120, 120, 0.74)
  }));
  SIDE_OF[shop].forEach(id => row2.push({ id, lvl: lvlOf(id), name: SIDES[id].name, draw: (x, y) => drawSide(id, x, y, 1) }));
  return [row1, row2];
}
function drawMenuCards(shop, rows, canUse = unlocked) {
  rows.forEach((row, ri) => row.forEach((it, i) => {
    const x = 500 + (i - (row.length - 1) / 2) * (row.length >= 7 ? 137 : 142), y = 248 + ri * 200, open = it.lvl <= 0 || canUse(it.lvl, shop);
    softShadow(x - 62, y - 74, 124, 160, 22, 8, 4, 0.2, 3.5); rr(x - 62, y - 74, 124, 160, 22); fs(open ? '#ffffff' : '#f2ebe6', 3.5, open ? '#e0c0b0' : '#d8ccc4');
    ctx.save(); if (!open) ctx.globalAlpha = 0.35; it.draw(x, y - 18); ctx.restore();
    if (open) {
      const words = it.name.split(' '), split = words.length > 1 && it.name.length > 10;
      const mid = it.id === 'cookie' ? 1 : Math.ceil(words.length / 2);
      fittedLabel(split ? words.slice(0, mid).join(' ') : it.name, x, y + (split ? 43 : 54), 114, 19);
      if (split) fittedLabel(words.slice(mid).join(' '), x, y + 65, 114, 19);
    } else { lockIcon(x, y - 18, 0.8); txt(`Level ${it.lvl + 1}`, x, y + 54, 19, '#806255'); }
  }));
}
screens.menu = {
  enter() { Snd.setMood('menu'); },
  update() {},
  draw() {
    drawMapBg(false);
    const shop = curShop, rows = menuItems(shop);
    cafeButton(838,96,226,'Recipe book','#9969b9');
    pill(300, 66, 400, 58, '#fff8ee'); txt(SHOP_NAME(shop) + ' menu', 500, 96, 30, '#ff5a7a', 'center', 700);
    drawMenuCards(shop, rows);
    drawParts();
  },
  down({s}) { if (inBox(s,838,96,236,82)) { openRecipes('menu');return true; } return false; },
  hint() {}
};

/* ---------- "What's new!" card: shown once on the title screen after a big update ---------- */
const WN_VER = 'v0.96', WN_KEY = 'pocketcafe.whatsnew';
let wnShow = false, wnT = 0;
// The town dishes are drawn by their shop, around the bottom of the plate.
const wnDish = (shop, o, x, y, k) => SHOPS[shop].draw({ ...o, cooked: true }, x, y, k);
const wnUp = id => (x, y) => { ctx.save(); ctx.translate(x, y + 2); ctx.scale(0.6, 0.6); upIcon(id, 0, 0); ctx.restore(); };
// The round purple Back button, small, for the card.
const wnBack = (x, y) => { ctx.save(); ctx.translate(x, y); ctx.scale(0.5, 0.5); circ(0, 4, 46, shade('#c3a2f2', -0.35), 0); circ(0, 0, 46, glow(0, 0, 46, '#c3a2f2'), 4.5, shade('#c3a2f2', -0.5));
  ctx.beginPath(); ctx.moveTo(14, -24); ctx.lineTo(-16, 0); ctx.lineTo(14, 24); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); };
// [title, line, picture, shown in Kids mode]. Kids mode only has the first five shops, so news about
// Food Street, Online Clash or the leaderboard is left off its card; with nothing left, it skips the card.
// Jared (Dec 17): no more What's new cards. WN_VER still names the version (Family Settings shows it).
const WN_ITEMS = [
];
// an optional 5th entry says whether the news is in this chef's game right now (the Christmas look can be off)
const wnList = () => WN_ITEMS.filter(it => (!isKids() || it[3]) && (!it[4] || it[4]()));
try { const seen = localStorage.getItem(WN_KEY); const played = Object.keys(save.levels || {}).length > 0 || (save.stats && save.stats.served > 0);
  // A Kids chef with nothing to see leaves the card for the next grown-up chef who opens the game.
  if (seen !== WN_VER) { if (played && wnList().length) wnShow = true; else if (!played) localStorage.setItem(WN_KEY, WN_VER); } } catch (e) {}
function drawWhatsNew() {
  wnT += 1 / 60; const k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, wnT * 3));
  ctx.fillStyle = 'rgba(60,30,20,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
  ctx.save(); ctx.translate(500, 322); ctx.scale(k, k); ctx.translate(-500, -322);
  drawCard(800, 490);
  txt("What's new!", 500, 140, 42, '#ff5a7a', 'center', 700, true, '#8a3a2e');
  const list = wnList(), one = list.length % 2; // an odd last item sits in the middle
  list.forEach(([t, d, draw], i) => { const x = one && i === list.length - 1 ? 326 : i % 2 ? 516 : 136, y = 216 + (3 - Math.ceil(list.length / 2)) * 46 + ((i / 2) | 0) * 92;
    circ(x + 34, y, 34, '#ffffff', 3, '#e8d0c0'); draw(x + 34, y);
    txt(t, x + 84, y - 12, 22, INK, 'left', 700); txt(d, x + 84, y + 18, 19, '#815244', 'left', 600); });
  button(500, 510, 260, 70, '#4fcf7a'); txt("Let's cook!", 500, 506, 32, '#ffffff', 'center', 700, true, '#1f7a3e');
  ctx.restore();
}
{ const tDraw = screens.title.draw, tDown = screens.title.down;
  screens.title.draw = function () { tDraw.call(this); if (wnShow) drawWhatsNew(); };
  screens.title.down = function (p) { if (wnShow) { if (inBox(p.s, 500, 510, 280, 90) || wnT > 1.5) { wnShow = false; sfx.pop(1.2); try { localStorage.setItem(WN_KEY, WN_VER); } catch (e) {} } return true; } return tDown.call(this, p); };
}

// Family Settings shows the version and how sharply this screen draws, to check an update arrived.
{ const op = openParent; openParent = function () { op.apply(this, arguments); const el = document.getElementById('verLine');
  if (!el) return; const r = cv.getBoundingClientRect(), vv = window.visualViewport, n = v => Math.round(v * 10) / 10;
  // the canvas's real pixels, the size it's shown at, and the window: if the first isn't 3x the second, the picture is stretched
  el.textContent = 'Version ' + WN_VER + ' · sharp screen ' + (cv.fresh ? 'on' : 'off') + ' · drawing at ' + DPR + 'x (screen ' + (window.devicePixelRatio || 1) + 'x) · picture ' + cv.width + '×' + cv.height +
    ' shown at ' + n(r.width) + '×' + n(r.height) + ' · window ' + innerWidth + '×' + innerHeight + (vv ? ' · zoom ' + n(vv.scale) : ''); }; }

// Sharpness test (Family Settings): draws on the game's own screen, in its real conditions, the same marks
// three ways (straight onto the screen's pixels, through the game's stage, and from a saved copy) so a
// screenshot shows which kind of drawing a device softens. Tap anywhere to go back.
// Part 2 of the test: the same 1-pixel lines in a small separate canvas, in a picture, and in a small
// canvas in pixel mode, laid over the game. If these stay sharp while the big game picture goes grey,
// the phone is softening only the big canvas.
function sharpOverlay(on) {
  document.getElementById('sharpBox')?.remove(); document.querySelectorAll('.sharpBig').forEach(c => c.remove());
  if (!on) return;
  const u = devicePixelRatio || 1, w = 220, h = 36, x0 = Math.round(safe.l + 16);
  const stripes = () => { const c = document.createElement('canvas'); c.width = Math.round(w * u); c.height = Math.round(h * u);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    for (let x = 0; x < c.width; x += 2) g.fillRect(x, 0, 1, c.height); c.style.cssText = `display:block;position:absolute;left:0;width:${w}px;height:${h}px`; return c; };
  const box = document.createElement('div'); box.id = 'sharpBox';
  box.style.cssText = `position:fixed;left:${x0}px;top:250px;width:${w}px;height:150px;z-index:5;pointer-events:none`;
  const a = stripes(); a.style.top = '0px';
  const b = new Image(); b.src = a.toDataURL(); b.style.cssText = `display:block;position:absolute;left:0;top:50px;width:${w}px;height:${h}px`;
  const c = stripes(); c.style.top = '100px'; c.style.imageRendering = 'pixelated';
  box.append(a, b, c); document.body.append(box);
  // Part 3: which big canvases does the phone soften? Fresh see-through canvases over the game, each with
  // 1-pixel lines in its own spot on the right: full screen, right half, bottom half, full screen redrawn
  // every frame, and lines drawn on a hidden full-size canvas and copied into a small one.
  const big = (l, t, cw, ch, sx, sy) => { const c = document.createElement('canvas'); c.width = Math.round(cw * u); c.height = Math.round(ch * u);
    c.style.cssText = `position:fixed;left:${l}px;top:${t}px;width:${cw}px;height:${ch}px;z-index:5;pointer-events:none`; c.className = 'sharpBig';
    c.draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.fillRect(Math.round(sx * u), Math.round(sy * u), 160 * u, 26 * u);
      g.fillStyle = '#000'; for (let x = 0; x < 160 * u; x += 2) g.fillRect(Math.round(sx * u) + x, Math.round(sy * u), 1, 26 * u); };
    c.draw(); return c; };
  const X = 590, Y = [248, 280, 312, 344, 376];
  const full = big(0, 0, innerWidth, innerHeight, X, Y[0]);
  const right = big(Math.round(innerWidth / 2), 0, innerWidth - Math.round(innerWidth / 2), innerHeight, X - Math.round(innerWidth / 2), Y[1]);
  const bottom = big(0, Math.round(innerHeight / 2), innerWidth, innerHeight - Math.round(innerHeight / 2), X, Y[2] - Math.round(innerHeight / 2));
  const live = big(0, 0, innerWidth, innerHeight, X, Y[3]); live.id = 'sharpLive';
  const hidden = document.createElement('canvas'); hidden.width = Math.round(innerWidth * u); hidden.height = Math.round(innerHeight * u);
  { const g = hidden.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 160 * u, 26 * u); g.fillStyle = '#000'; for (let x = 0; x < 160 * u; x += 2) g.fillRect(x, 0, 1, 26 * u); }
  const copy = document.createElement('canvas'); copy.width = 160 * u; copy.height = 26 * u; copy.getContext('2d').drawImage(hidden, 0, 0);
  copy.className = 'sharpBig'; copy.style.cssText = `position:fixed;left:${X}px;top:${Y[4]}px;width:160px;height:26px;z-index:5;pointer-events:none`;
  document.body.append(full, right, bottom, live, copy);
}
screens.sharptest = {
  enter() { this.t = 0; sharpOverlay(true); },
  update(dt) { this.t += dt; document.getElementById('sharpLive')?.draw(); },
  draw() {
    const g = ctx; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const w = cv.width, h = cv.height, u = DPR; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const x0 = Math.round((safe.l + 16) * u), col = 'rgb(0,0,0)';
    // 1. stripes of 1, 2 and 3 real pixels: sharp lines, or grey mush if the screen is stretched
    [1, 2, 3].forEach((p, i) => { const y = Math.round((20 + i * 46) * u), bw = Math.round(220 * u);
      g.fillStyle = col; for (let x = 0; x < bw; x += 2 * p) g.fillRect(x0 + x, y, p, Math.round(36 * u));
      g.font = `700 ${Math.round(16 * u)}px sans-serif`; g.textBaseline = 'middle'; g.fillText(p + ' px lines', x0 + bw + Math.round(14 * u), y + Math.round(18 * u)); });
    // 2. text straight onto the screen's pixels
    g.font = `800 ${Math.round(40 * u)}px Fredoka, sans-serif`; g.textBaseline = 'alphabetic'; g.fillStyle = '#ff5a7a';
    g.fillText('Straight text', x0, Math.round(206 * u));
    g.font = `700 ${Math.round(16 * u)}px sans-serif`; g.textBaseline = 'middle'; g.fillStyle = '#000';
    ['small canvas', 'picture', 'pixel mode'].forEach((t, i) => g.fillText('1 px lines, ' + t, x0 + Math.round(234 * u), Math.round((268 + i * 50) * u)));
    g.font = `700 ${Math.round(14 * u)}px sans-serif`;
    ['A full screen', 'B right half', 'C bottom half', 'D redrawn', 'E copied'].forEach((t, i) => g.fillText(t, Math.round(760 * u), Math.round((261 + i * 32) * u)));
    g.restore();
    // 3. text and art through the game's stage (how every screen draws)
    txt('Stage text', 690, 120, 54, '#ffffff', 'center', 800, true);
    drawCupcake({ frost: 'straw', state: 'baked', tops: ['sprinkle'] }, 600, 300, 1.1);
    if (typeof pic === 'function') pic('bin_cheese', 800, 300, 150);
    fittedLabel(cv.width + '×' + cv.height + ' · ' + DPR + 'x · sharp screen ' + (cv.fresh ? 'on' : 'off') + ' · tap to go back', 500, 590, 900, 22, '#8a5a4a', 600);
  },
  down() { sharpOverlay(false); go('title'); }
};
document.getElementById('sharpTest').addEventListener('click', () => { parentEl.classList.add('hidden'); go('sharptest'); });
// Sharp screen (on by default since v0.70): draw the game on a fresh canvas (see swapCanvas in b_core.js). Reloads to switch.
{ const b = document.getElementById('sharpMode'); const label = () => { b.textContent = 'Sharp screen: ' + (freshCanvasOn() ? 'on' : 'off'); }; label();
  b.addEventListener('click', () => { try { localStorage.setItem('pocketcafe.freshcv', freshCanvasOn() ? '0' : '1'); } catch (e) {} label(); location.reload(); }); }
