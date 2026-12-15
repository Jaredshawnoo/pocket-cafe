/* ---------- Family chefs: "Who's cooking?" ----------
   Up to 4 chefs, each picked by a critter face (no names or typing needed), each with their own coins, levels and stickers.
   Settings (sound, comfort, Christmas look) stay the same for everyone on the device. */
let chefPick = false; // choosing a face for a new chef
const MAX_CHEFS = 4;
function useChefLook() { const pr = PROF.list[PROF.cur]; chef.kind = pr.kind; chef.col = pr.col; }
function switchChef(i) {
  persist(); const keep = save.settings;
  PROF.cur = i; saveProfiles(); SAVE_KEY = profKey(PROF.list[i].id);
  save = loadSave(); save.settings = keep; persist();
  curShop = 'bakery'; townFree = false; bgCache.clear(); useChefLook();
}
function addChef(kind, col) { const id = Math.max(...PROF.list.map(p => p.id)) + 1; PROF.list.push({ id, kind, col }); switchChef(PROF.list.length - 1); }
function chefStars(p) {
  try { const s = p.id === PROF.list[PROF.cur].id ? save : JSON.parse(localStorage.getItem(profKey(p.id)) || '{}'); let n = 0;
    Object.values(s.levels || {}).forEach(v => (n += v || 0)); Object.values(s.lv || {}).forEach(o => Object.values(o || {}).forEach(v => (n += v || 0))); return n; } catch (e) { return 0; }
}
const chefPos = i => ({ x: 500 + (i - 1.5) * 210, y: 330 });
const pickPos = i => ({ x: 500 + ((i % 5) - 2) * 150, y: 268 + ((i / 5) | 0) * 160 });
screens.chefs = {
  enter() { Snd.setMood('menu'); chefPick = false; },
  update(dt) { for (let i = 0; i < 10; i++) bS('ch' + i).update(dt); },
  draw() {
    drawMapBg(false);
    rr(320, 66, 360, 58, 29); fs('#fff8ee', 4, '#c98b6a'); txt(chefPick ? 'Pick your face' : "Who's cooking?", 500, 96, 32, '#ff5a7a', 'center', 700);
    if (chefPick) {
      KINDS.forEach((kd, i) => { const p = pickPos(i), k = bS('ch' + i).v; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); circ(0, 0, 62, '#ffffff', 4, '#e0c0b0'); drawCritter({ kind: kd.kind, col: kd.cols[0], acc: 'none', mood: 'happy', blink: 0, arr: i }, 0, 4, 44); ctx.restore(); });
      drawParts(); return;
    }
    for (let i = 0; i < MAX_CHEFS; i++) {
      const p = chefPos(i), pr = PROF.list[i], k = bS('ch' + i).v, on = i === PROF.cur;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
      if (pr) {
        shadowOn(12, 6, 0.25); rr(-90, -130, 180, 260, 30); fs(on ? '#fff1c8' : '#ffffff', on ? 6 : 4, on ? '#ffb020' : '#c98b6a'); shadowOff();
        drawCritter({ kind: pr.kind, col: pr.col, acc: 'chefhat', mood: on ? 'happy' : 'idle', blink: 0, arr: i }, 0, -22, 58);
        starIcon(-22, 76, 13, true); txt(String(chefStars(pr)), 14, 77, 24, INK, 'center', 700);
        if (on) { rr(-56, 98, 112, 34, 17); fs('#ffb020', 0); txt('Playing', 0, 115, 18, '#ffffff', 'center', 700); }
      } else if (i === PROF.list.length) {
        ctx.save(); ctx.setLineDash([10, 10]); rr(-90, -130, 180, 260, 30); fs('rgba(255,255,255,.5)', 4, '#d8b8a4'); ctx.restore();
        circ(0, -10, 46, glow(0, -10, 46, '#7fd6c2'), 4, '#2c6f62'); line(-20, -10, 20, -10, 9, '#ffffff'); line(0, -30, 0, 10, 9, '#ffffff');
        txt('New chef', 0, 74, 24, '#8a5a4a', 'center', 700);
      }
      ctx.restore();
    }
    txt('Each chef has their own coins, levels and stickers', 500, 520, 20, '#8a5a4a', 'center', 600);
    drawParts();
  },
  down(p) {
    if (chefPick) {
      for (let i = 0; i < KINDS.length; i++) { const q = pickPos(i); if (dist(p.s.x, p.s.y, q.x, q.y) < 66) { bS('ch' + i).kick(-5); sfx.fanfare(); const kd = KINDS[i]; later(0.2, () => { addChef(kd.kind, kd.cols[0]); chefPick = false; go('title'); }); return true; } }
      return false;
    }
    for (let i = 0; i < MAX_CHEFS; i++) {
      const q = chefPos(i); if (!inBox(p.s, q.x, q.y, 190, 270)) continue;
      bS('ch' + i).kick(-5);
      if (PROF.list[i]) { sfx.pop(1.1); buzz(); if (i !== PROF.cur) switchChef(i); later(0.2, () => go('title')); return true; }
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
  txt(RANKS[rankIdx()][1], 200, 167, 24, INK, 'left', 700);
  drawMoodFace(600, 167, 1, 13); txt(`${st.served || 0} customers`, 624, 168, 20, INK, 'left', 700);
  SHOP_LIST.forEach((id, i) => {
    const y = 240 + i * 74, open = save.open[id], lv = levelsOf(id);
    rr(130, y - 31, 740, 62, 20); fs(open ? '#ffffff' : 'rgba(255,255,255,.55)', 3, '#e0c8b8');
    ctx.save(); if (!open) ctx.globalAlpha = 0.45; blit(shopMini(id), 196, y, 300, 230, 0.26); ctx.restore();
    txt(SHOP_NAME(id), 262, y - 10, 20, open ? INK : '#b8a49a', 'left', 700);
    if (!open) { txt('Not open yet', 262, y + 14, 16, '#b8a49a', 'left', 600); return; }
    let stars = 0, ex = 0, hard = 0; for (let k = 0; k < LEVEL_N; k++) { stars += lv[k] || 0; if (k >= MAIN_N && (lv[k] || 0) > 0) ex++; if (save.hard[id + ':' + k]) hard++; }
    txt(`${dish[id] || 0} dishes`, 262, y + 14, 16, '#8a5a4a', 'left', 600);
    starIcon(470, y, 13, stars > 0); txt(`${stars}/${LEVEL_N * 3}`, 512, y + 1, 18, INK, 'center', 700);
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
    return [[L('straw', 0, 'Strawberry cupcake', (x, y) => drawCupcake({ frost: 'straw', state: 'baked' }, x, y + 22, 0.62)), L('choc', 2, 'Chocolate cupcake', (x, y) => drawCupcake({ frost: 'choc', state: 'baked' }, x, y + 22, 0.62)), L('vanilla', 5, 'Vanilla cupcake', (x, y) => drawCupcake({ frost: 'vanilla', state: 'baked' }, x, y + 22, 0.62)),
      L('cookie', 4, xmas() ? 'Gingerbread cookie' : 'Choc-chip cookie', (x, y) => drawCookie(x, y, 0.9)), L('juice', 1, 'Orange juice', (x, y) => drawGlass(x, y, 1, 0.8))],
      [L('spr', 3, 'Rainbow sprinkles', (x, y) => drawCupcake({ frost: 'straw', spr: true, state: 'baked' }, x, y + 22, 0.62)), L('cherry', 6, 'Cherry on top', (x, y) => drawCupcake({ frost: 'vanilla', cherry: true, state: 'baked' }, x, y + 22, 0.62)),
      L('donut', 8, SIDES.donut.name, (x, y) => drawSide('donut', x, y, 1)), L('cocoa', 11, SIDES.cocoa.name, (x, y) => drawSide('cocoa', x, y, 1))]];
  }
  const g = SHOPS[shop], ul = unlockList(g), lvlOf = id => ul.findIndex(a => a.includes(id));
  const dish = o => (x, y) => { const sv = P; P = { g }; g.draw({ k: 'g', cooked: true, ...o }, x, y + 24, 0.72); P = sv; };
  const row1 = g.choices.map(c => ({ id: c.id, lvl: lvlOf(c.id), name: c.name, draw: dish({ choice: c.id, tops: [] }) }));
  row1.push({ id: 'drink', lvl: lvlOf('drink'), name: g.fruit.name, draw: (x, y) => { const sv = P; P = { g }; drawGlass(x, y, 1, 0.8); P = sv; } });
  const row2 = g.tops.map(t => ({ id: t.id, lvl: lvlOf(t.id), name: t.name, draw: (x, y) => { [[-14, -4], [0, -10], [14, -4], [-7, 6], [7, 6]].forEach(([a, b]) => topBit(t.id, x + a, y + b, 8, true)); } }));
  SIDE_OF[shop].forEach(id => row2.push({ id, lvl: lvlOf(id), name: SIDES[id].name, draw: (x, y) => drawSide(id, x, y, 1) }));
  return [row1, row2];
}
screens.menu = {
  enter() { Snd.setMood('menu'); },
  update() {},
  draw() {
    drawMapBg(false);
    const shop = curShop, rows = menuItems(shop);
    rr(300, 66, 400, 58, 29); fs('#fff8ee', 4, '#c98b6a'); txt(SHOP_NAME(shop) + ' menu', 500, 96, 30, '#ff5a7a', 'center', 700);
    rows.forEach((row, ri) => row.forEach((it, i) => {
      const x = 500 + (i - (row.length - 1) / 2) * (row.length >= 7 ? 130 : 140), y = 248 + ri * 200, open = it.lvl <= 0 || unlocked(it.lvl, shop);
      shadowOn(8, 4, 0.2); rr(x - 62, y - 74, 124, 160, 22); fs(open ? '#ffffff' : '#f2ebe6', 3.5, open ? '#e0c0b0' : '#d8ccc4'); shadowOff();
      ctx.save(); if (!open) ctx.globalAlpha = 0.35; it.draw(x, y - 14); ctx.restore();
      if (open) { const words = it.name.split(' '), l2 = words.length > 1 && it.name.length > 12; txt(l2 ? words.slice(0, Math.ceil(words.length / 2)).join(' ') : it.name, x, y + 46, 16, INK, 'center', 700); if (l2) txt(words.slice(Math.ceil(words.length / 2)).join(' '), x, y + 66, 16, INK, 'center', 700); }
      else { lockIcon(x, y - 14, 0.8); txt(`Level ${it.lvl + 1}`, x, y + 52, 16, '#a89890', 'center', 700); }
    }));
    drawParts();
  },
  down() { return false; },
  hint() {}
};

/* ---------- "What's new!" card: shown once on the title screen after a big update ---------- */
const WN_VER = 'v0.25', WN_KEY = 'pocketcafe.whatsnew';
let wnShow = false, wnT = 0;
try { const seen = localStorage.getItem(WN_KEY); const played = Object.keys(save.levels || {}).length > 0 || (save.stats && save.stats.served > 0);
  if (seen !== WN_VER) { if (played) wnShow = true; else localStorage.setItem(WN_KEY, WN_VER); } } catch (e) {}
const WN_ITEMS = [
  ['Online Clash', 'Parents can switch it on', (x, y) => { [-1, 1].forEach(sg => { rr(x + sg * 13 - 8, y - 16, 16, 30, 4); fs('#2f2a3a', 2.5, '#5a4a5a'); }); heartIcon(x, y + 18, 7, true); }],
  ['Best of 3', 'In Kitchen Clash', (x, y) => { [-1, 0, 1].forEach(i => { starPath(x + i * 16, y + (i ? 4 : -4), 9, 5, 0.5); fs(i < 1 ? '#ffd23d' : '#f3e3d8', 2, '#9a6a0a'); }); }],
  ['New surprises', 'Bubbles and lights out', (x, y) => { circ(x - 6, y + 2, 14, 'rgba(214,236,255,.9)', 2.5, '#78aae6'); circ(x + 10, y - 8, 9, 'rgba(214,236,255,.9)', 2.5, '#78aae6'); }],
  ['New power-ups', 'Golden spatula, turbo oven', (x, y) => { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(6, -20); ctx.lineTo(-10, 4); ctx.lineTo(0, 4); ctx.lineTo(-5, 20); ctx.lineTo(10, -4); ctx.lineTo(0, -4); ctx.closePath(); fs('#ffd23d', 2.5, '#9a5a0a'); ctx.restore(); }],
  ['Seasonal music', 'Spooky, sweet, birdsong, beach', (x, y) => { ctx.save(); ctx.translate(x - 4, y); circ(-6, 12, 6, INK, 0); circ(10, 8, 6, INK, 0); line(0, 12, 0, -14, 3, INK); line(16, 8, 16, -18, 3, INK); line(0, -14, 16, -18, 4, INK); ctx.restore(); }],
  ['Smoother', 'Bouncier critters, softer wipes', (x, y) => drawCupcake({ frost: 'choc', spr: true, cherry: true, state: 'baked' }, x, y + 16, 0.34)]
];
function drawWhatsNew() {
  wnT += 1 / 60; const k = easeOutBack(Math.min(1, wnT * 3));
  ctx.fillStyle = 'rgba(60,30,20,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
  ctx.save(); ctx.translate(500, 322); ctx.scale(k, k); ctx.translate(-500, -322);
  shadowOn(20, 8, 0.3); rr(150, 92, 700, 470, 36); fs('#fff8f0', 6, '#c98b6a'); shadowOff();
  txt("What's new!", 500, 140, 42, '#ff5a7a', 'center', 700, true, '#8a3a2e');
  WN_ITEMS.forEach(([t, d, draw], i) => { const x = i % 2 ? 530 : 190, y = 216 + ((i / 2) | 0) * 92;
    circ(x + 34, y, 34, '#ffffff', 3, '#e8d0c0'); draw(x + 34, y);
    txt(t, x + 84, y - 12, 22, INK, 'left', 700); txt(d, x + 84, y + 16, 16, '#8a5a4a', 'left', 600); });
  button(500, 510, 260, 70, '#4fcf7a'); txt("Let's cook!", 500, 506, 32, '#ffffff', 'center', 700, true, '#1f7a3e');
  ctx.restore();
}
{ const tDraw = screens.title.draw, tDown = screens.title.down;
  screens.title.draw = function () { tDraw.call(this); if (wnShow) drawWhatsNew(); };
  screens.title.down = function (p) { if (wnShow) { if (inBox(p.s, 500, 510, 280, 90) || wnT > 1.5) { wnShow = false; sfx.pop(1.2); try { localStorage.setItem(WN_KEY, WN_VER); } catch (e) {} } return true; } return tDown.call(this, p); };
}
