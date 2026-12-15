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
