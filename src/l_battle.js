/* =====================================================================
   TWO PLAYERS (v0.25)
   - Team Cook: two cooks share one kitchen (no timers, nothing to lose) and feed a line of friends together.
   - Kitchen Clash: a same-iPad battle. The iPad lies flat between two players; each gets half the screen
     (the top half is turned around). 5 hearts each, 3 minutes, then sudden death. Serving fills a Rush
     meter: tap it to send a surprise to the other kitchen. Power-ups float in now and then.
   Everything runs offline on one device. Online play is not built (it needs a server and a privacy check).
   ===================================================================== */
let duoPick = null, duoShop = 'bakery', duoSize = 'little', duoP2 = 0, teamBoot = false, duoRounds = 1;
// Each arena: name, what it does, chili peppers, and the twist (hot oven, hungry, busy or big orders).
const ARENA = { bakery: ['Sweet & steady', 'No twist', 1, ''], pizza: ['Hot oven', 'Bakes and burns fast', 2, 'hot'], taco: ['Spicy rush', 'Hungrier critters', 2, 'hungry'], pasta: ['Busy night', 'Customers come faster', 2, 'busy'], burger: ['Big orders', 'More on each order', 3, 'big'],
  district0: ['Hungry crowd', 'Hungrier critters', 2, 'hungry'], district1: ['Big scoops', 'More on each order', 3, 'big'],
  district2: ['Hot griddle', 'Cooks and burns fast', 2, 'hot'], district3: ['Busy morning', 'Customers come faster', 2, 'busy'],
  district4: ['Big bowls', 'More on each order', 3, 'big'], district5: ['Morning rush', 'Customers come faster', 2, 'busy'],
  district6: ['Hungry crowd', 'Hungrier critters', 2, 'hungry'], district7: ['Hot grill', 'Cooks and burns fast', 2, 'hot'] };
// The 2 Players shop picker: the first five shops, then the Food Street kitchens four to a page (not in Kids mode).
let duoPage = 0;
const duoPages = () => isKids() ? [SHOP_LIST] : [SHOP_LIST, TOWN_IDS.slice(0, 4), TOWN_IDS.slice(4)];
const duoCards = () => { const p = duoPages(), ids = p[Math.min(duoPage, p.length - 1)]; return ids.map((id, i) => ({ id, x: ids.length === 5 ? 500 + (i - 2) * 170 : 500 + (i - 1.5) * 178 })); };
const BATTLE_LVL = 7, BATTLE_TIME = 180, SUDDEN_TIME = 60, BATTLE_HP = 5;
const capName = k => k[0].toUpperCase() + k.slice(1);
// The top player is another family chef on this iPad (bringing their own kitchen) or a visiting animal.
function duoPool() {
  const me = PROF.list[PROF.cur], fam = PROF.list.filter(p => p !== me).map(p => ({ kind: p.kind, col: p.col, prof: p }));
  return [...fam, ...KINDS.filter(k => k.kind !== me.kind).map(k => ({ kind: k.kind, col: k.cols[0] }))];
}
function duoChefs() {
  const pr = PROF.list[PROF.cur], pool = duoPool();
  return [{ kind: pr.kind, col: pr.col, prof: pr }, pool[duoP2 % pool.length]];
}
/* ---------- clash kitchens (v0.60) ----------
   Upgraded (the default): each player brings the boosts their own shop has bought, at most one level of each,
   so saving up helps without a fully upgraded shop running away with it. Equal: both kitchens get every boost.
   Ranked online matches are always Equal. */
const clashUpsOn = () => S().clashEqual !== true;
const BOOSTS = [['speed', 'Faster cooker', ['ovenSpeed']], ['slot', 'Extra spot', ['ovenSlot']], ['drink', 'Quick drinks', ['drinkSpeed', 'drinkSlot']],
  ['music', 'Comfy music', ['patience']], ['tools', 'Bakery tools', ['mixer', 'bigBowl', 'piping']]];
const boostList = shop => BOOSTS.filter(b => b[0] !== 'tools' || shop === 'bakery');
function chefSave(prof) {
  if (!prof) return null; if (prof.id === PROF.list[PROF.cur].id) return save;
  try { return JSON.parse(localStorage.getItem(profKey(prof.id)) || 'null'); } catch (e) { return null; }
}
function clashKit(shop, s, equal = !clashUpsOn()) {
  const kit = {};
  for (const [, , keys] of boostList(shop)) for (const k of keys) kit[k] = equal ? 1 : s && s.up ? Math.min(1, upOf(s.up, k, shop) | 0) : 0;
  return kit;
}
const kitBoosts = (shop, kit) => boostList(shop).map(b => b[2].some(k => kit[k] > 0));
function boostIcon(kind, x, y, on) {
  ctx.save(); ctx.translate(x, y); if (!on) ctx.globalAlpha = 0.35;
  circ(0, 0, 15, on ? '#fff6cf' : '#ffffff', 2.5, on ? '#e0a020' : '#b9a497');
  if (kind === 'speed') { ctx.save(); ctx.scale(0.42, 0.42); ctx.translate(-21, 7); ctx.beginPath(); ctx.moveTo(22, -34); ctx.lineTo(8, -6); ctx.lineTo(20, -6); ctx.lineTo(10, 20); ctx.lineTo(34, -12); ctx.lineTo(22, -12); ctx.closePath(); fs('#ffd23d', 5, '#9a6a0a'); ctx.restore(); }
  else if (kind === 'slot') { circ(0, 0, 9, '#4fcf7a', 2, '#1f7a3e'); line(-4.5, 0, 4.5, 0, 3, '#fff'); line(0, -4.5, 0, 4.5, 3, '#fff'); }
  else if (kind === 'drink') { line(2, -11, 5, -5, 2, '#d9534f'); rr(-6, -6, 12, 15, 3); fs('#ffb347', 2, '#a8641a'); }
  else if (kind === 'music') { line(2, 5, 2, -9, 2.5, '#5a3aa8'); line(2, -9, 8, -6, 2.5, '#5a3aa8'); ctx.beginPath(); ctx.ellipse(-2, 6, 5, 3.6, -0.4, 0, TAU); fs('#7a5ad8', 1.5, '#5a3aa8'); }
  else { ctx.beginPath(); ctx.ellipse(0, -3, 5, 8, 0, 0, TAU); fs(null, 2, '#7a8a9a'); line(0, 5, 0, 11, 3, '#c98b6a'); }
  ctx.restore();
}
// a row of boosts with a caption, for a player about to clash
function drawBoostRow(shop, kit, x, y, who) {
  const on = kitBoosts(shop, kit), list = boostList(shop), n = on.filter(Boolean).length;
  list.forEach((b, i) => boostIcon(b[0], x + (i - (list.length - 1) / 2) * 34, y, on[i]));
  const cap = n === list.length ? 'Every boost' : n ? n + (n === 1 ? ' boost' : ' boosts') : who === 'guest' ? 'Guest: no boosts' : 'No boosts yet';
  txt(cap, x, y + 32, 15, '#8a5a4a', 'center', 700);
}
const barH = () => clamp(H * 0.1, 62, 84);
// each player's half has to be big enough to tap: iPads yes, phones no
// Leave room above the bubbles for the clock extending past the divider.
const battleTop = 46;
// The middle bar also needs room for both players' faces, hearts and Rush buttons either side of the clock
// (904 bar units), or the two Rush buttons cross under the clock (narrow iPad split-screen).
const canBattle = () => Math.min(W / SW, (H - barH()) / 2 / (SH - battleTop)) >= 0.5 && W >= 904 * barH() / 77;
// an iPad in split-screen is told to go full screen instead of to find an iPad
const bigDevice = () => { const sc = window.REAL_SCREEN; return !!sc && Math.min(sc.width, sc.height) >= 700; };

/* ---------- the 2-player menu ---------- */
// the cards on the 2 Players menu (Online Clash only when a parent has switched it on)
function duoModes() {
  const ok = canBattle(), on = typeof onlineOK === 'function' && onlineOK();
  const list = [{ id: 'dBattle', title: 'Kitchen Clash', sub: ok ? 'Battle on one iPad' : bigDevice() ? 'Needs the full screen' : 'Needs an iPad-size screen', bg: '#ffe2cc', ok }];
  list.push({ id: 'dKo', title: 'Knockout', sub: 'Up to 10 chefs, last one wins', bg: '#ffe0cf', ok: true });
  if (on) list.push({ id: 'dOnline', title: 'Online play', sub: 'Battle or cook together', bg: '#dcefff', ok: true });
  list.push({ id: 'dTeam', title: 'Team Cook', sub: 'Cook together, win together', bg: '#ffe4ee', ok: true });
  const n = list.length, xs = n === 4 ? [134, 378, 622, 866] : n === 3 ? [180, 500, 820] : [290, 710], k = n === 4 ? 0.66 : n === 3 ? 0.84 : 1;
  list.forEach((c, i) => { c.x = xs[i]; c.k = k; }); return list;
}
screens.duo = {
  enter() { Snd.setMood('menu'); if (isKids()) duoPick = 'team';
    if (!duoPages().flat().includes(duoShop)) duoShop = 'bakery';
    duoPage = Math.max(0, duoPages().findIndex(p => p.includes(duoShop))); },
  update(dt) { ['dBattle', 'dOnline', 'dTeam', 'dGo', 'dLittle', 'dBig', 'dP2', 'dPrev', 'dNext', ...SHOP_LIST.concat(TOWN_IDS).map(s => 'ds' + s)].forEach(id => bS(id).update(dt)); },
  draw() {
    drawMapBg(false);
    const title = !duoPick ? '2 Players' : duoPick === 'battle' ? 'Pick an arena' : 'Team Cook';
    menuTitle(title, duoPick === 'battle' ? '#ff8a3a' : '#ff5a7a');
    const [c1, c2] = duoChefs();
    if (!duoPick) {
      const cards = duoModes();
      cards.forEach((cd, ci) => {
        const { id, title: t, sub, bg, ok } = cd, x = cd.x, k = bS(id).v * cd.k; ctx.save(); ctx.translate(x, PLAY_Y); ctx.scale(k, k);
        shadowOn(14, 6, 0.25); rr(-180, -170, 360, 340, 32); fs('#fff8f0', 5, '#c98b6a'); shadowOff();
        stitch(-171,-161,342,322,25);
        playWindow(300,190,-144,bg);
        if (id === 'dBattle') {
          ctx.save(); ctx.translate(0,-2); ctx.scale(0.92,0.92); if (!ok) ctx.globalAlpha = 0.64;
          rr(-112, -126, 224, 156, 18); fs('#2f2a3a', 5, '#5a4a5a'); rr(-100, -114, 200, 132, 10); fs(vgrad(-114, 18, '#ffe8dc', '#ffd0bc'), 0); line(-100, -48, 100, -48, 3, '#ffffff');
          drawCritter({ ...c1, acc: 'chefhat', mood: 'happy', blink: 0, arr: 1 }, -44, -16, 26);
          ctx.save(); ctx.translate(44, -82); ctx.rotate(Math.PI); drawCritter({ ...c2, acc: 'chefhat', mood: 'happy', blink: 0, arr: 2 }, 0, 0, 26); ctx.restore();
          txt('VS', 0, -48, 30, '#ff5a7a', 'center', 700, true, '#ffffff'); ctx.restore();
        } else if (id === 'dOnline') {
          [-1, 1].forEach(sg => { ctx.save(); ctx.translate(sg * 80, -50); rr(-38, -64, 76, 128, 14); fs('#2f2a3a', 4, '#5a4a5a'); rr(-31, -54, 62, 106, 8); fs(vgrad(-54, 52, '#ffe8dc', '#ffd0bc'), 0);
            drawCritter({ ...(sg < 0 ? c1 : c2), acc: 'chefhat', mood: 'happy', blink: 0, arr: sg < 0 ? 1 : 2 }, 0, 6, 22); ctx.restore(); });
          for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(0, -40, r * 13, -Math.PI * 0.8, -Math.PI * 0.2); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = '#3fa0d8'; ctx.stroke(); } circ(0, -40, 6, '#3fa0d8', 0);
          txt('VS', 0, 4, 22, '#ff5a7a', 'center', 700, true, '#ffffff');
        } else if (id === 'dKo') {
          // a crowd of chefs, the winner in the middle with the crown
          [[-104, 0, 'frog', '#8ad47a'], [-56, -8, 'chick', '#ffd84d'], [56, -8, 'fox', '#ff9a4a'], [104, 0, 'panda', '#ffffff']].forEach(([x, y, kind, col], i) => drawCritter({ kind, col, acc: 'chefhat', mood: 'happy', blink: 0, arr: i + 3 }, x, y - 30, 26));
          drawCritter({ ...c1, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 1 }, 0, -40, 40); drawCrown(0, -112, 0.55);
        } else {
          drawCritter({ ...c1, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 1 }, -60, -36, 44); drawCritter({ ...c2, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 2 }, 60, -36, 44);
          heartIcon(0, -86, 18, true);
          ell(0,16,21,3,'rgba(100,54,27,.24)',0);
          drawCupcake({ state:'baked', frost:'straw', spr:true, cherry:true },0,0,0.35);
        }
        // as on Play: the line under the title wraps rather than shrinks (TY.min on screen)
        txt(t, 0, 78, 34, INK, 'center', 700); wrapLabel(sub, 0, 127, 300, Math.max(21, TY.min / cd.k), ok ? '#77432d' : '#a34218', 600, 2, Math.max(21, TY.min / cd.k) * 1.08);
        ctx.restore();
      });
      // A friend's Beat-a-score code is typed in here (zf_beat.js).
      cafeButton(500, 566, 330, 'Beat a friend\'s score', '#e0794c', 62);
      drawParts(); return;
    }
    // pick a shop
    if (duoPages().length > 1) [['dPrev', 38, '‹'], ['dNext', 962, '›']].forEach(([id, x, t]) => {
      const k = bS(id).v; ctx.save(); ctx.translate(x, 262); ctx.scale(k, k);
      circ(0, 0, 28, '#bd7555', 4, '#8a4a30'); txt(t, 0, -3, 40, '#ffffff', 'center', 700); ctx.restore(); });
    duoCards().forEach(({ id, x }) => {
      const sel = id === duoShop, k = bS('ds' + id).v, ar = ARENA[id];
      ctx.save(); ctx.translate(x, 262); ctx.scale(k, k);
      shadowOn(10, 5, 0.22); rr(-80, -104, 160, 208, 24); fs(sel ? '#fff1a8' : '#ffffff', sel ? 6 : 4, sel ? '#ffb020' : '#c98b6a'); shadowOff();
      stitch(-72,-96,144,192,18); blit(shopMini(id), 0, -44, 300, 230, 0.44); if (sel) selectionMark(65, -88);
      if (duoPick === 'battle') { txt(ar[0], 0, 30, 19, INK, 'center', 700); txt(ar[1], 0, 54, 14, '#8a5a4a', 'center', 600); for (let c = 0; c < ar[2]; c++) drawChili((c - (ar[2] - 1) / 2) * 20, 82, 0.62); }
      else { const nm = SHOP_NAME(id).split(' '); txt(nm[0], 0, 36, 20, INK, 'center', 700); if (nm[1]) txt(nm.slice(1).join(' '), 0, 62, 20, INK, 'center', 700); }
      ctx.restore();
    });
    if (duoPick === 'battle') {
      // who sits where: player 1 at the bottom (this chef), player 2 at the top (tap to pick a face)
      [[0, 300, c1, 'Bottom', '#3f8fd8'], [1, 700, c2, 'Top', '#ff7a3a']].forEach(([i, x, c, lab, col]) => {
        const k = i ? bS('dP2').v : 1; ctx.save(); ctx.translate(x, 420); ctx.scale(k, k);
        circ(0, 0, 40, '#ffffff', 5, col); drawCritter({ ...c, acc: 'chefhat', mood: 'happy', blink: 0, arr: i }, 0, 4, 28); ctx.restore();
        txt(lab, x + (i ? -58 : 58), 412, 20, col, i ? 'right' : 'left', 700); if (i) { txt('Tap to change', x - 58, 436, 15, '#8a5a4a', 'right', 600); }
      });
      txt('VS', 500, 420, 30, '#ff5a7a', 'center', 700, true, '#ffffff');
      // each kitchen's boosts: the bottom chef's own, and the top chef's if they're a family chef
      drawBoostRow(duoShop, clashKit(duoShop, save), 170, 414, 'me');
      drawBoostRow(duoShop, clashKit(duoShop, chefSave(c2.prof)), 830, 414, c2.prof ? 'chef' : 'guest');
      // Equal or Upgraded kitchens
      [[true, 580, 'Upgraded'], [false, 716, 'Equal']].forEach(([v, x, t]) => { const sel = clashUpsOn() === v; rr(x - 66, 470, 132, 44, 22); fs(sel ? '#fff1a8' : '#ffffff', sel ? 4.5 : 3, sel ? '#ffb020' : '#c98b6a'); if (sel) selectionMark(x - 46, 492); txt(t, x + (sel ? 10 : 0), 492, 19, sel ? INK : '#8a5a4a', 'center', 700); });
      // 1 round, or best of 3 (2-minute rounds)
      [[1, 284, '1 round'], [3, 420, 'Best of 3']].forEach(([n, x, t]) => { const sel = duoRounds === n; rr(x - 66, 470, 132, 44, 22); fs(sel ? '#fff1a8' : '#ffffff', sel ? 4.5 : 3, sel ? '#ffb020' : '#c98b6a'); if (sel) selectionMark(x - 46, 492); txt(t, x + (sel ? 10 : 0), 492, 19, sel ? INK : '#8a5a4a', 'center', 700); });
    } else {
      [['dLittle', 380, 'little', 'Little chefs', 'Short orders'], ['dBig', 620, 'big', 'Big chefs', 'More to make']].forEach(([id, x, v, t, sub]) => {
        const sel = duoSize === v, k = bS(id).v; ctx.save(); ctx.translate(x, 440); ctx.scale(k, k);
        rr(-104, -38, 208, 76, 26); fs(sel ? '#fff1a8' : '#ffffff', sel ? 5 : 3.5, sel ? '#ffb020' : '#c98b6a');
        if (sel) selectionMark(91, -26);
        drawCupcake({ frost: 'straw', state: 'baked', tiers: 3, spr: v === 'big', cherry: v === 'big' }, -70, 20, v === 'big' ? 0.3 : 0.24);
        txt(t, 14, -10, 22, INK, 'center', 700); txt(sub, 14, 16, 15, '#8a5a4a', 'center', 600); ctx.restore();
      });
    }
    const gk = bS('dGo').v * (S().reduceMotion ? 1 : 1 + Math.sin(T * 3) * 0.03); ctx.save(); ctx.translate(500, 562); ctx.scale(gk, gk);
    button(0, 0, 260, 80, '#4fcf7a'); txt(duoPick === 'battle' ? 'Battle!' : 'Cook!', 0, -4, 38, '#ffffff', 'center', 700, true, '#1f7a3e'); ctx.restore();
    drawParts();
  },
  down(p) {
    const s = p.s;
    if (!duoPick) {
      for (const cd of duoModes()) if (inBox(s, cd.x, PLAY_Y, 360 * cd.k, 340 * cd.k)) {
        pressBtn(cd.id);
        if (cd.id === 'dBattle') { if (!canBattle()) { sfx.no(); popup(cd.x, 300, (bigDevice() ? 'Use the full screen!' : 'Try it on an iPad!'), '#ffffff', 28); return true; } duoPick = 'battle'; }
        else if (cd.id === 'dOnline') later(0.15, () => go('online'));
        else if (cd.id === 'dKo') later(0.15, () => go('knockout'));
        else duoPick = 'team';
        return true;
      }
      if (inBox(s, 500, 566, 344, 86)) { sfx.pop(1.1); later(0.15, () => { beatPad.entry = []; beatPad.err = ''; beatPad.found = null; go('beat'); }); return true; }
      return false;
    }
    for (const { id, x } of duoCards()) if (inBox(s, x, 262, 160, 216)) { bS('ds' + id).kick(-5); sfx.pop(1.1); duoShop = id; return true; }
    const pages = duoPages().length;
    if (pages > 1) for (const [id, x, d] of [['dPrev', 38, -1], ['dNext', 962, 1]]) if (inBox(s, x, 262, 72, 120)) { pressBtn(id); sfx.paper(); duoPage = (duoPage + d + pages) % pages; return true; }
    if (duoPick === 'battle' && inBox(s, 700, 420, 110, 90)) { bS('dP2').kick(-5); duoP2++; sfx.boing(1.2); return true; }
    if (duoPick === 'battle') for (const [n, x] of [[1, 284], [3, 420]]) if (inBox(s, x, 492, 136, 52)) { duoRounds = n; sfx.pop(1.1); return true; }
    if (duoPick === 'battle') for (const [v, x] of [[true, 580], [false, 716]]) if (inBox(s, x, 492, 136, 52)) { if (clashUpsOn() !== v) { S().clashEqual = !v; persist(); } sfx.pop(1.1); return true; }
    if (duoPick === 'team') { if (inBox(s, 380, 440, 220, 90)) { pressBtn('dLittle'); duoSize = 'little'; return true; } if (inBox(s, 620, 440, 220, 90)) { pressBtn('dBig'); duoSize = 'big'; return true; } }
    if (inBox(s, 500, 562, 276, 88)) {
      pressBtn('dGo');
      if (duoPick === 'battle') { if (!canBattle()) { sfx.no(); return true; } later(0.15, () => go('battle')); }
      else later(0.15, () => { startTeam(duoShop, duoSize); go('play'); });
      return true;
    }
    return false;
  },
  hint() { showHint({ type: 'tap', x: duoPick ? 500 : 710, y: duoPick ? 562 : 330 }); }
};

/* ---------- Team Cook ---------- */
function startTeam(shop, size) {
  const N = size === 'big' ? 12 : 8;
  teamBoot = true; try { startAny(shop, size === 'big' ? 6 : 1); } finally { teamBoot = false; }
  P.team = { shop, size, n: N, friend: duoChefs()[1] };
  const sp = { ...P.sp, n: N };
  let guard = 0; while (P.queue.length < N && guard++ < 5) P.queue.push(...(P.g ? genCustomersG(sp) : genCustomers(sp)));
  P.queue = P.queue.slice(0, N); P.sp = { ...P.sp, n: N, newItem: null }; P.goals = [1e9, 1e9, 1e9]; P.intro = false;
  later(0.4, () => { popup(500, 300, `Feed ${N} friends together!`, '#ffffff', 36); Voice.say(`Let's cook together! Feed ${N} friends.`); });
  Snd.setMood('calm');
}
function finishTeam() {
  save.coins += P.coins; const st = save.stats; st.team = (st.team || 0) + 1; if(persist()) goalNotice();
  award('team_cook'); seasonSticker();
  P.result = { t: 0, team: true, stars: 3, snd: [false, false, false] };
  sfx.fanfare(); burst(500, 100, 50, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 });
  Voice.say(pick(['Hooray! Great teamwork!', 'You did it together!', 'Super team!']));
}
function drawTeamHud() {
  pill(318, 10, 364, 54, '#ffffff', '#c9a896');
  const [a] = duoChefs(), b = P.team.friend;
  drawCritter({ ...a, acc: 'none', mood: 'happy', blink: 0 }, 346, 40, 15); drawCritter({ ...b, acc: 'none', mood: 'happy', blink: 0, arr: 2 }, 378, 40, 15);
  const bx = 404, bw = 262, n = P.sp.n, fr = Math.min(9, (bw - 18) / Math.max(1, n - 1) / 2.3);
  for (let i = 0; i < n; i++) { const x = bx + 9 + (i * (bw - 18)) / Math.max(1, n - 1); if (i < P.served) heartIcon(x, 38, fr * 0.95, true); else miniFace(x, 37, fr, -1); }
}
function drawTeamResult() {
  const r = P.result, [a] = duoChefs(), b = P.team.friend;
  txt('Team win!', 500, 158, 46, '#ff8a3a', 'center', 700, true, '#8a3a2e');
  const k = easeOutBack(Math.min(1, r.t * 2.5)), hop = S().reduceMotion ? 0 : Math.abs(Math.sin(r.t * 5)) * -10;
  ctx.save(); ctx.translate(500, 262); ctx.scale(k, k);
  drawCritter({ ...a, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 1 }, -76, hop, 48); drawCritter({ ...b, acc: 'chefhat', mood: 'giggle', blink: 0, arr: 2 }, 76, -hop, 48);
  heartIcon(0, -16, 22 + (S().reduceMotion ? 0 : Math.sin(r.t * 6) * 2), true); ctx.restore();
  txt(`${P.served} friends fed together!`, 500, 346, 24, INK, 'center', 700);
  if (P.coins > 0) { ctx.font = `700 30px ${FONT}`; const tw = ctx.measureText(`+${P.coins}`).width, x0 = 500 - (44 + tw) / 2; coinIcon(x0 + 18, 392, 17); txt(`+${P.coins}`, x0 + 44, 394, 30, INK, 'left', 700); }
}

/* =====================================================================
   KITCHEN CLASH: two kitchens on one screen
   ===================================================================== */
const BATTLE = { on: false, halves: [], t: 0, state: 'count', count: 4, paused: false, winner: -1, shop: 'bakery', endT: 0, reason: '' };
const ATTACKS = { flour: ['Flour cloud!', 6], sleepy: ['Sleepy oven!', 8], crowd: ['Hungry crowd!', 0.2], flip: ['Flipped kitchen!', 7], bubbles: ['Bubble trouble!', 9], lights: ['Lights out!', 6] };
const POWERS = { heart: 'Heart soup', freeze: 'Freeze!', shield: 'Shield', golden: 'Golden spatula', turbo: 'Turbo oven' };
const roundTime = () => BATTLE.bo3 ? 120 : BATTLE_TIME; // best-of-3 rounds are 2 minutes
function halfGeom(h) {
  // the top of the room (lamps, shelves) is cropped off so the kitchen itself can be bigger
  const bh = barH(), hh = Math.max(40, (H - bh) / 2), top = battleTop, sc = Math.min(W / SW, hh / (SH - top)), ox = (W - SW * sc) / 2, oy = (hh - (SH - top) * sc) / 2 - top * sc;
  const cw = Math.round(W * DPR), ch = Math.round(hh * DPR);
  if (!h.cv) h.cv = document.createElement('canvas');
  if (h.cv.width !== cw || h.cv.height !== ch) { h.cv.width = cw; h.cv.height = ch; h.g = h.cv.getContext('2d'); h.bgc.clear(); }
  h.geom = { W, H: hh, SC: sc, OX: ox, OY: oy, VX0: -ox / sc, VX1: (W - ox) / sc, VY0: -oy / sc, VY1: (hh - oy) / sc, RS: sc * DPR };
}
const MAINV = {};
function swapIn(h) {
  Object.assign(MAINV, { P, ctx, W, H, SC, OX, OY, VX0, VX1, VY0, VY1, RS, parts, rings, timers, popups, hint, lastInteract, screenName, left: S().leftHand, BGC });
  const g = h.geom; P = h.P; ctx = h.g; W = g.W; H = g.H; SC = g.SC; OX = g.OX; OY = g.OY; VX0 = g.VX0; VX1 = g.VX1; VY0 = g.VY0; VY1 = g.VY1; RS = g.RS;
  parts = h.parts; rings = h.rings; timers = h.timers; popups = h.popups; hint = h.hint; lastInteract = h.lastInteract; screenName = 'play'; BGC = h.bgc;
  S().leftHand = h.flip ? !MAINV.left : MAINV.left;
}
function swapOut(h) {
  h.P = P; h.hint = hint; h.lastInteract = lastInteract; h.parts = parts; h.timers = timers; h.popups = popups; h.rings = rings;
  const m = MAINV; P = m.P; ctx = m.ctx; W = m.W; H = m.H; SC = m.SC; OX = m.OX; OY = m.OY; VX0 = m.VX0; VX1 = m.VX1; VY0 = m.VY0; VY1 = m.VY1; RS = m.RS;
  parts = m.parts; rings = m.rings; timers = m.timers; popups = m.popups; hint = m.hint; lastInteract = m.lastInteract; screenName = m.screenName; S().leftHand = m.left; BGC = m.BGC;
}
function inHalf(h, fn) { swapIn(h); try { return fn(); } finally { swapOut(h); } }
function newHalf(id, chefLook) {
  const h = { id, chef: chefLook, P: null, cv: null, g: null, parts: [], rings: [], timers: [], popups: [], hint: null, lastInteract: T, bgc: new Map(),
    hp: BATTLE_HP, seenLost: 0, seenServed: 0, combo: 0, best: 0, rush: 0, sent: 0, attack: null, shield: false, freeze: 0, flip: false,
    power: null, powerT: rnd(14, 22), banner: null, hurt: 0, rk: new Spring(1) };
  halfGeom(h);
  h.kit = clashKit(BATTLE.shop, chefSave(chefLook.prof));
  inHalf(h, () => {
    const shop = BATTLE.shop; chalBoot = true; KIT_BOOT = h.kit; try { startAny(shop, BATTLE_LVL); } finally { chalBoot = false; KIT_BOOT = null; }
    P.chal = { shop, best: 0, chunk: 0, pat0: P.sp.patience, lives: BATTLE_HP }; P.battle = { side: id };
    applyArena(shop);
  });
  return h;
}
// battle rules for the kitchen in P (shared by same-iPad and online battles)
function applyArena(shop) {
  P.sp = { ...P.sp, n: 1e9, newItem: null }; P.goals = [1e9, 1e9, 1e9]; P.intro = false; P.queue = P.queue.slice(0, 6);
  P.sp.gap = gapOf(BATTLE_LVL) * 0.75; P.nextSpawn = 0.3; // battles start busy; shop makeovers don't change the pace
  // each arena's twist
  const twist = ARENA[shop]?.[3];
  if (twist === 'hot') { P.bakeTime *= 0.75; P.burnK = 0.7; }
  if (twist === 'hungry') P.sp.patience *= 0.85;
  if (twist === 'busy') P.sp.gap *= 0.82;
  if (twist === 'big') { P.sp.maxItems = Math.min(4, P.sp.maxItems + 1); P.queue = genCustomersG({ ...P.sp, n: 6 }); }
  P.chal.pat0 = P.sp.patience;
}
function startBattle(nextRound) {
  const [c1, c2] = duoChefs();
  if (!nextRound) Object.assign(BATTLE, { bo3: duoRounds === 3, wins: [0, 0], round: 1, matchOver: false }); else BATTLE.round++;
  Object.assign(BATTLE, { on: true, picked: false, t: 0, state: 'count', count: 4, paused: false, winner: -1, endT: 0, reason: '', shop: duoShop, lastBeep: 4 });
  BATTLE.halves = [newHalf(0, c1), newHalf(1, c2)];
  P = null; Snd.setMood('rush'); spriteCache.clear();
}
function quitBattle(to) {
  BATTLE.on = false; BATTLE.halves = []; P = null; spriteCache.clear(); bgCache.clear(); go(to);
}

/* ---------- attacks and power-ups ---------- */
function banner(h, t, col = '#ff7a3a') { h.banner = { txt: t, t: 0, col }; }
function sendRush(from) {
  const to = BATTLE.halves[1 - from.id]; from.rush = 0; from.sent++; sfx.whoosh();
  const kinds = Object.keys(ATTACKS).filter(k => !to.attack || to.attack.kind !== k), kind = pick(kinds);
  banner(from, 'Rush sent!', '#3f8fd8');
  if (to.shield) { to.shield = false; banner(to, 'Blocked!', '#7fd6c2'); sfx.boing(0.8); return; }
  inHalf(to, () => startAttack(to, kind));
}
// taps during Bubble trouble pop bubbles; during Lights out the light follows your finger
function attackTap(h, s) {
  const a = h.attack; if (!a) return false;
  if (a.kind === 'lights') h.spot = { x: s.x, y: s.y };
  if (a.kind === 'bubbles') { const i = a.bubs.findIndex(b => dist(s.x, s.y, b.x, b.y) < b.r + 8); if (i >= 0) { const b = a.bubs.splice(i, 1)[0]; sfx.pop(1.3 + Math.random() * 0.3); burst(b.x, b.y, 8, { shape: 'circle', colors: ['#ffffff', '#cfeaff'], speed: 220, g: 100, size: 8, life: 0.4 }); return true; } }
  return false;
}
function startAttack(h, kind) {
  if (h.attack) endAttack(h);
  h.attack = { kind, t: 0, dur: ATTACKS[kind][1], blobs: Array.from({ length: 5 }, () => ({ x: rnd(180, 820), y: rnd(220, 560), r: rnd(110, 150), ph: rnd(0, 6) })) };
  banner(h, ATTACKS[kind][0]); sfx.boing(0.7); buzz();
  if (kind === 'bubbles') h.attack.bubs = Array.from({ length: 7 }, () => ({ x: rnd(170, 830), y: rnd(230, 560), r: rnd(52, 72), ph: rnd(0, 6) }));
  if (kind === 'lights') h.spot = { x: 500, y: 430 };
  if (kind === 'crowd') { P.nextSpawn = P.t; P.slots.forEach(c => { if (c && c.state === 'wait') c.pat *= 0.8; }); }
  if (kind === 'flip') h.flip = true;
}
function endAttack(h) {
  const a = h.attack; if (!a) return;
  if (a.kind === 'flip') h.flip = false;
  h.attack = null;
}
function spawnPower(h) {
  const kinds = Object.keys(POWERS).filter(k => !(k === 'heart' && (h.hp >= BATTLE_HP || BATTLE.state === 'sudden')));
  h.power = { kind: pick(kinds), x: pick([150, 850]), y: 168, t: 0 }; h.powerT = rnd(18, 28); sfx.bell();
}
function takePower(h) {
  const k = h.power.kind, px = h.power.x, py = h.power.y; h.power = null; sfx.star(); burst(px, py, 14, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#c3a2f2'], speed: 300, g: 300, size: 11 });
  if (k === 'heart') { h.hp = Math.min(BATTLE_HP, h.hp + 1); banner(h, '+1 heart!', '#ff5a7a'); }
  if (k === 'freeze') { h.freeze = 6; banner(h, 'Customers wait!', '#3fa0d8'); }
  if (k === 'shield') { h.shield = true; banner(h, 'Shield on!', '#2fae8a'); }
  if (k === 'golden') { h.rush = 1; h.rk.kick(-8); banner(h, 'Rush ready!', '#e0a020'); }
  if (k === 'turbo') { h.turbo = 8; banner(h, 'Turbo oven!', '#ff7a3a'); }
}

/* ---------- each kitchen's own rules (runs inside that kitchen's context) ---------- */
function halfLogic(h, dt) {
  const hit = word => { h.hp--; h.combo = 0; h.hurt = 0.5; banner(h, word, '#ff4a4a'); buzz(); };
  if (P.lost > h.seenLost) { for (let i = h.seenLost; i < P.lost; i++) hit('Missed!'); h.seenLost = P.lost; }
  for (const o of P.oven) if (o && o.st === 'burnt' && !o.bcount) { o.bcount = true; hit('Burnt!'); }
  if (P.served > h.seenServed) { const d = P.served - h.seenServed; h.seenServed = P.served; h.combo += d; h.best = Math.max(h.best, h.combo);
    const was = h.rush; h.rush = Math.min(1, h.rush + d * (h.combo >= 3 ? 0.34 : 0.25)); if (was < 1 && h.rush >= 1) { h.rk.kick(-8); sfx.star(); banner(h, 'Rush ready!', '#ff8a3a'); } }
  if (h.attack) { h.attack.t += dt; if (h.attack.t >= h.attack.dur || (h.attack.bubs && !h.attack.bubs.length)) endAttack(h); }
  if (h.turbo > 0) h.turbo -= dt;
  if (P.bakeBase == null) P.bakeBase = P.bakeTime;
  P.bakeTime = P.bakeBase * (h.attack && h.attack.kind === 'sleepy' ? 1.7 : 1) * (h.turbo > 0 ? 0.6 : 1);
  if (h.freeze > 0) { h.freeze -= dt; P.slots.forEach(c => { if (c && c.state === 'wait') c.pat = Math.min(c.patMax, c.pat + dt); }); }
  if (h.power) { h.power.t += dt; if (h.power.t > 8) h.power = null; } else { h.powerT -= dt; if (h.powerT <= 0) spawnPower(h); }
  if (h.banner) { h.banner.t += dt; if (h.banner.t > 1.6) h.banner = null; }
  if (h.hurt > 0) h.hurt -= dt;
  if (BATTLE.state === 'sudden') h.hp = Math.min(h.hp, 1);
}
function endBattle(winner, reason) {
  BATTLE.state = 'end'; BATTLE.winner = winner; BATTLE.reason = reason; BATTLE.endT = 0;
  if (BATTLE.bo3 && winner >= 0) BATTLE.wins[winner]++;
  BATTLE.matchOver = !BATTLE.bo3 || BATTLE.wins.some(w => w >= 2);
  BATTLE.halves.forEach(h => { if (h.attack) inHalf(h, () => endAttack(h)); });
  const st = save.stats; st.battles = (st.battles || 0) + 1; persist(); award('battle_play'); seasonSticker();
  sfx.fanfare(); burst(500, 120, 50, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 });
}
screens.battle = {
  enter() { startBattle(); },
  update(dt) {
    const B = BATTLE; if (!B.on) return;
    B.halves.forEach(h => { halfGeom(h); h.rk.update(dt); });
    ['bRe', 'bArena', 'bHome', 'bRes', 'bQuit'].forEach(id => bS(id).update(dt));
    if (B.state === 'end') { B.endT += dt; return; }
    if (B.paused) return;
    if (B.state === 'count') { B.count -= dt; const n = Math.ceil(B.count - 1); if (n < B.lastBeep && n > 0) { B.lastBeep = n; sfx.tap(n); } if (B.count > 1) return; B.state = 'play'; sfx.bell(); B.halves.forEach(h => banner(h, 'Cook!', '#4fcf7a')); }
    B.t += dt;
    for (const h of B.halves) inHalf(h, () => { updateFx(dt); screens.play.update(dt); halfLogic(h, dt); });
    const [a, b] = B.halves;
    if (a.hp <= 0 || b.hp <= 0) { endBattle(a.hp <= 0 && b.hp <= 0 ? (a.seenServed === b.seenServed ? -1 : a.seenServed > b.seenServed ? 0 : 1) : a.hp <= 0 ? 1 : 0, 'hearts'); return; }
    if (B.state === 'play' && B.t >= roundTime()) {
      if (a.hp !== b.hp) { endBattle(a.hp > b.hp ? 0 : 1, 'time'); return; }
      B.state = 'sudden'; sfx.boing(0.6); B.halves.forEach(h => { h.hp = 1; banner(h, 'Sudden death!', '#ff3a3a'); h.P.sp.patience *= 0.8; h.P.sp.gap *= 0.8; });
    }
    if (B.state === 'sudden' && B.t >= roundTime() + SUDDEN_TIME) endBattle(a.seenServed === b.seenServed ? -1 : a.seenServed > b.seenServed ? 0 : 1, 'served');
  },
  draw() {
    const B = BATTLE; if (!B.on || B.halves.length < 2) { drawMapBg(false); return; }
    for (const h of B.halves) inHalf(h, () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
      screens.play.draw(); drawHalfFx(h);
    });
    const bh = barH(), hh = (H - bh) / 2;
    ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#ffe3d3'; ctx.fillRect(0, 0, W, H);
    const [a, b] = B.halves;
    ctx.drawImage(a.cv, 0, hh + bh, W, hh);
    ctx.save(); ctx.translate(W, hh); ctx.rotate(Math.PI); ctx.drawImage(b.cv, 0, 0, W, hh); ctx.restore();
    drawBattleBar(hh, bh);
    ctx.restore();
    // overlays in stage coordinates (read from the bottom player's side)
    if (B.paused && B.state !== 'end') drawBattlePause();
    if (B.state === 'end' && B.endT > 0.6) drawBattleEnd();
    drawParts();
  },
  down(p) {
    const B = BATTLE; if (!B.on) return false;
    if (B.state === 'end') { if (B.endT < 1) return true; return battleEndDown(p); }
    if (B.paused) return battlePauseDown(p);
    const bh = barH(), hh = (H - bh) / 2, cy = hh + bh / 2, u = bh / 77;
    // the timer in the middle pauses
    if (dist(p.x, p.y, W / 2, cy) < 46 * u) { cancelGestures(); B.paused = true; sfx.pop(); return true; }
    // rush buttons in the bar (player 2's is turned around on the right)
    for (const h of B.halves) { const rx = h.id ? W - 330 * u : 330 * u; if (Math.abs(p.x - rx) < 74 * u && Math.abs(p.y - cy) < bh / 2 + 8) { if (h.rush >= 1 && B.state !== 'count') { h.rk.kick(-8); sendRush(h); } else { h.rk.kick(3); sfx.no(); } return true; } }
    if (p.y >= hh && p.y <= hh + bh) return true;
    if (B.state === 'count') return true;
    const h = B.halves[p.y > hh + bh ? 0 : 1], s = toHalf(h, p.x, p.y);
    const sub = { id: p.id, x: p.x, y: p.y, s, s0: { ...s }, moved: 0, t0: p.t0, data: {} }; p.data.half = h; p.data.sub = sub; h.lastInteract = T;
    inHalf(h, () => {
      if (h.power && dist(s.x, s.y, h.power.x, h.power.y) < 64) { takePower(h); return; }
      if (attackTap(h, s)) return;
      if (!screens.play.down(sub)) burst(s.x, s.y, 5, { shape: 'star', colors: CONFETTI, speed: 160, g: 200, size: 8, life: 0.45 });
    });
    return true;
  },
  move(p) { const h = p.data.half, sub = p.data.sub; if (!h || !sub || BATTLE.state === 'end' || BATTLE.paused) return; sub.s = toHalf(h, p.x, p.y); sub.moved = p.moved; inHalf(h, () => screens.play.move(sub)); },
  up(p) { const h = p.data.half, sub = p.data.sub; if (!h || !sub || BATTLE.state === 'end') return; sub.s = toHalf(h, p.x, p.y); sub.moved = p.moved; if (BATTLE.paused) { inHalf(h, () => { P.drag = null; }); return; } inHalf(h, () => screens.play.up(sub)); },
  hint() {}
};
function toHalf(h, x, y) {
  const bh = barH(), hh = (H - bh) / 2, g = h.geom;
  const lx = h.id === 0 ? x : W - x, ly = h.id === 0 ? y - hh - bh : hh - y;
  return { x: (lx - g.OX) / g.SC, y: (ly - g.OY) / g.SC };
}
// effects drawn on top of one kitchen (in that kitchen's stage coordinates)
function drawHalfFx(h) {
  const B = BATTLE;
  if (h.attack && h.attack.kind === 'flour') { const a = h.attack, f = Math.min(1, a.t * 3, (a.dur - a.t) * 1.2);
    ctx.save(); ctx.globalAlpha = 0.93 * f; a.blobs.forEach(o => { const w = S().reduceMotion ? 0 : Math.sin(T * 1.5 + o.ph) * 8; [[0, 0, 1], [-0.6, 0.15, 0.7], [0.6, 0.1, 0.72], [0, -0.4, 0.6]].forEach(([dx, dy, k]) => circ(o.x + dx * o.r + w, o.y + dy * o.r, o.r * k, '#fbf8f4', 0)); }); ctx.restore(); }
  if (h.attack && h.attack.kind === 'sleepy') { const L = CL(); txt('z', L.oven.x + 40 + Math.sin(T * 2) * 6, L.oven.y - 120 - (T * 20) % 30, 34, '#8fc3ff', 'center', 700, true, '#ffffff'); txt('z', L.oven.x + 64, L.oven.y - 150 - (T * 20 + 15) % 30, 26, '#8fc3ff', 'center', 700, true, '#ffffff'); }
  if (h.attack && h.attack.kind === 'bubbles') h.attack.bubs.forEach(b => { const w = S().reduceMotion ? 0 : Math.sin(T * 2 + b.ph) * 6;
    ctx.save(); ctx.translate(b.x + w, b.y + Math.cos(T * 1.6 + b.ph) * 4); const g = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, b.r * 0.1, 0, 0, b.r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.55, 'rgba(214,236,255,.86)'); g.addColorStop(1, 'rgba(170,210,255,.9)');
    circ(0, 0, b.r, g, 3, 'rgba(120,170,230,.9)'); gloss(-b.r * 0.35, -b.r * 0.4, b.r * 0.28, b.r * 0.14, 0.9); ctx.restore(); });
  if (h.attack && h.attack.kind === 'lights') { const a = h.attack, f = Math.min(1, a.t * 4, (a.dur - a.t) * 2), sp = h.spot || { x: 500, y: 430 };
    ctx.save(); ctx.globalAlpha = f; const g = ctx.createRadialGradient(sp.x, sp.y, 120, sp.x, sp.y, 220); g.addColorStop(0, 'rgba(15,8,30,0)'); g.addColorStop(1, 'rgba(15,8,30,.92)'); ctx.fillStyle = g; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0); ctx.restore(); }
  if (h.turbo > 0) { const L = CL(); for (let i = 0; i < 3; i++) { const y = L.oven.y - 100 - ((T * 90 + i * 30) % 90); txt('»', L.oven.x - 70, y, 30, '#ff7a3a', 'center', 700, true, '#ffffff'); } }
  if (h.freeze > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, h.freeze) * 0.25; ctx.fillStyle = '#bfe6ff'; ctx.fillRect(VX0, VY0, VX1 - VX0, 330 - VY0); ctx.restore(); }
  if (h.power) { const o = h.power, bob = S().reduceMotion ? 0 : Math.sin(T * 3) * 6, pk = easeOutBack(Math.min(1, o.t * 3)) * (o.t > 7 ? 1 - (o.t - 7) : 1);
    ctx.save(); ctx.translate(o.x, o.y + bob); ctx.scale(pk, pk); circ(0, 0, 44, glow(-8, -10, 44, { heart: '#ffb3c6', freeze: '#bfe6ff', shield: '#bff0d8', golden: '#fff0a0', turbo: '#ffd0b0' }[o.kind]), 4, { heart: '#9a1a3a', freeze: '#2a6a9a', shield: '#2a7a5a', golden: '#9a6a0a', turbo: '#9a4a0a' }[o.kind]); gloss(-14, -20, 14, 7, 0.6);
      if (o.kind === 'golden') { ctx.save(); ctx.rotate(-0.5); rr(-5, 2, 10, 26, 4); fs('#9a6a3a', 2.5, '#5a3a1a'); rr(-14, -26, 28, 30, 8); fs(glow(-4, -18, 18, '#ffe27a'), 3, '#9a6a0a'); ctx.restore(); } else if (o.kind === 'turbo') { ctx.beginPath(); ctx.moveTo(6, -24); ctx.lineTo(-12, 4); ctx.lineTo(0, 4); ctx.lineTo(-6, 24); ctx.lineTo(12, -4); ctx.lineTo(0, -4); ctx.closePath(); fs('#ffd23d', 3, '#9a5a0a'); }
      else if (o.kind === 'heart') heartIcon(0, 2, 18, true); else if (o.kind === 'freeze') { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(Math.cos(a) * -20, Math.sin(a) * -20, Math.cos(a) * 20, Math.sin(a) * 20, 5, '#3a8ad8'); } circ(0, 0, 5, '#ffffff', 2.5, '#3a8ad8'); } else shieldIcon(0, 0, 1);
      txt(POWERS[o.kind], 0, 62, 20, INK, 'center', 700, true, '#ffffff'); ctx.restore(); }
  if (h.hurt > 0) { ctx.save(); const g = ctx.createRadialGradient(500, 320, 200, 500, 320, 700); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(220,0,30,${h.hurt * 0.8})`); ctx.fillStyle = g; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0); ctx.restore(); }
  if (B.state === 'sudden') { ctx.save(); const g = ctx.createRadialGradient(500, 320, 260, 500, 320, 760); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(200,0,20,${0.25 + Math.sin(T * 4) * 0.08})`); ctx.fillStyle = g; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0); ctx.restore(); }
  if (h.banner) { const b = h.banner, k = b.t < 0.2 ? easeOutBack(b.t / 0.2) : 1, a = b.t > 1.3 ? 1 - (b.t - 1.3) / 0.3 : 1;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.translate(500, 340); ctx.scale(k, k); ctx.font = `700 36px ${FONT}`; const w = ctx.measureText(b.txt).width + 70;
    shadowOn(10, 4, 0.3); rr(-w / 2, -34, w, 68, 34); fs(glow(0, -10, w / 2, b.col), 5, shade(b.col, -0.45)); shadowOff(); txt(b.txt, 0, 0, 36, '#ffffff', 'center', 700, true, shade(b.col, -0.5)); ctx.restore(); }
  if (B.state === 'count') { const n = Math.max(1, Math.ceil(B.count - 1)), f = (B.count - 1) % 1, k = 1 + (1 - f) * 0.3;
    ctx.save(); ctx.fillStyle = 'rgba(60,30,20,.3)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0); ctx.translate(500, 300); ctx.scale(k, k); txt(String(n), 0, 0, 130, '#ffffff', 'center', 700, true, '#8a3a2e'); ctx.restore();
    txt(h.label || (h.id ? 'Top chef' : 'Bottom chef'), 500, 420, 30, '#ffffff', 'center', 700, true, h.id ? '#9a4a0a' : '#1a5a9a');
    // the kitchen's boosts, so each player knows what they're cooking with
    if (P && P.kit) { ctx.save(); ctx.translate(500, 492); ctx.scale(1.25, 1.25); rr(-120, -42, 240, 86, 24); fs('rgba(255,248,238,.94)', 3, '#c98b6a');
      drawBoostRow(B.shop, P.kit, 0, -12, h.id && h.chef && !h.chef.prof ? 'guest' : 'chef'); ctx.restore(); } }
  if (B.state === 'end') { const win = B.winner === h.id, tie = B.winner === -1, gone = B.winner === -2;
    ctx.save(); ctx.fillStyle = 'rgba(60,30,20,.35)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0); ctx.restore();
    const k = easeOutBack(Math.min(1, B.endT * 3)); ctx.save(); ctx.translate(500, 560); ctx.scale(k, k);
    txt(gone ? 'Your friend left' : B.bo3 && !B.matchOver ? (tie ? 'Round tied' : win ? 'Round won!' : 'Next round!') : tie ? "It's a tie!" : win ? 'You win!' : 'Good game!', 0, 0, gone ? 52 : 64, win ? '#ffd23d' : '#ffffff', 'center', 700, true, win ? '#9a5a0a' : '#8a3a2e'); if (win) { trophyIcon(-230, -4, 1.3); trophyIcon(230, -4, 1.3); } ctx.restore(); }
}
function shieldIcon(x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(14, -14, 20, -16); ctx.quadraticCurveTo(20, 10, 0, 24); ctx.quadraticCurveTo(-20, 10, -20, -16); ctx.quadraticCurveTo(-14, -14, 0, -22); ctx.closePath(); fs(glow(-4, -8, 22, '#4fcf9a'), 3.5, '#1f6a4a'); starPath(0, 0, 8, 5, 0.5); fs('#ffffff', 0); ctx.restore(); }
// the bar between the kitchens: hearts, Rush meters and the clock (player 2's side is turned around)
function drawBattleBar(hh, bh) {
  const B = BATTLE, cy = hh + bh / 2, u = bh / 77, sudden = B.state === 'sudden';
  ctx.save(); shadowOn(12, 0, 0.35); ctx.fillStyle = sudden ? '#3a0a10' : '#fff8f0'; ctx.fillRect(0, hh, W, bh); shadowOff(); ctx.restore();
  line(0, hh, W, hh, 4, sudden ? '#ff3a3a' : '#c98b6a'); line(0, hh + bh, W, hh + bh, 4, sudden ? '#ff3a3a' : '#c98b6a');
  for (const h of B.halves) {
    ctx.save(); if (h.id) { ctx.translate(W, 2 * cy); ctx.rotate(Math.PI); }
    ctx.translate(0, cy); ctx.scale(u, u);
    circ(42, 0, 28, '#ffffff', 4, h.id ? '#ff7a3a' : '#3f8fd8'); if (h.chef.prof) chefFace(h.chef.prof, 42, 2, 19, h.hurt > 0 ? 'sad' : 'happy'); else drawCritter({ ...h.chef, acc: 'none', mood: h.hurt > 0 ? 'sad' : 'happy', blink: 0, arr: h.id }, 42, 2, 19);
    for (let i = 0; i < BATTLE_HP; i++) { const bt = i === h.hp - 1 && h.hp <= 2 && !S().reduceMotion ? 1 + Math.sin(T * 10) * 0.12 : 1; heartIcon(94 + i * 32, 0, 13 * bt, i < h.hp); }
    if (h.shield) shieldIcon(94 + BATTLE_HP * 32 + 4, 0, 0.7);
    if (h.freeze > 0) txt('❄', 94 + BATTLE_HP * 32 + (h.shield ? 34 : 4), 2, 24, '#3a8ad8', 'center', 700);
    // rush meter / button
    const rk = h.rk.v; ctx.save(); ctx.translate(330, 0); ctx.scale(rk, rk);
    if (h.rush >= 1) { const pul = S().reduceMotion ? 0 : Math.sin(T * 8) * 3; rr(-70 - pul, -26 - pul / 2, 140 + pul * 2, 52 + pul, 26); fs(glow(0, -8, 80, '#ff8a3a'), 4, '#8a2a0a'); drawChili(-44, 0, 0.62); txt('Rush!', 14, -1, 28, '#ffffff', 'center', 700, true, '#8a2a0a'); }
    else { rr(-70, -14, 140, 28, 14); fs('#f3e3d8', 3, '#c9a896'); if (h.rush > 0) { rr(-70, -14, Math.max(28, 140 * h.rush), 28, 14); fs(vgrad(-14, 14, '#ffc08a', '#ff8a3a'), 0); } txt('Rush', 0, 1, 18, '#8a4a2a', 'center', 700); }
    ctx.restore(); ctx.restore();
  }
  // the clock
  const left = B.state === 'sudden' ? Math.max(0, roundTime() + SUDDEN_TIME - B.t) : Math.max(0, roundTime() - B.t), tot = Math.ceil(left), m = (tot / 60) | 0, s = tot % 60;
  ctx.save(); ctx.translate(W / 2, cy); ctx.scale(u, u);
  circ(0, 0, 44, sudden ? glow(0, 0, 44, '#ff3a3a') : glow(0, 0, 44, '#ffd23d'), 5, sudden ? '#ffffff' : '#9a6a0a');
  txt(B.paused ? 'II' : `${m}:${String(s).padStart(2, '0')}`, 0, -7, 22, sudden ? '#ffffff' : INK, 'center', 700); txt(sudden ? 'SUDDEN' : 'VS', 0, 17, sudden ? 12 : 16, sudden ? '#ffd0d0' : '#8a5a4a', 'center', 700);
  ctx.restore();
}
function drawBattlePause() {
  dim(); drawCard(480, 300); txt('Paused', 500, 220, 48, '#ff5a7a', 'center', 700, true, '#8a3a2e');
  [['bQuit', 410, '#c3a2f2'], ['bRes', 590, '#4fcf7a']].forEach(([id, x, c]) => { const k = bS(id).v; ctx.save(); ctx.translate(x, 370); ctx.scale(k, k); button(0, 0, 150, 92, c); cardIcon(id === 'bRes' ? 'play' : 'home', 0, 0, c, id === 'bRes' ? 'Keep going' : 'Home'); ctx.restore(); });
  txt('Quit', 410, 434, 20, '#8a5a4a', 'center', 700); txt('Keep going', 590, 434, 20, '#8a5a4a', 'center', 700);
}
function battlePauseDown(p) {
  if (inBox(p.s, 410, 370, 160, 104)) { pressBtn('bQuit'); confirmLeave(() => quitBattle('duo'), () => { BATTLE.paused = false; }); return true; }
  if (inBox(p.s, 590, 370, 160, 104) || !inBox(p.s, 500, 320, 480, 300)) { pressBtn('bRes'); BATTLE.paused = false; return true; }
  return true;
}
function drawBattleEnd() {
  const B = BATTLE, [a, b] = B.halves, k = easeOutBack(Math.min(1, (B.endT - 0.6) * 3));
  ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  shadowOn(20, 8, 0.3); rr(170, 150, 660, 330, 34); fs('#fff8f0', 6, '#c98b6a'); shadowOff();
  const tie = B.winner < 0, w = tie ? null : B.halves[B.winner], mid = B.bo3 && !B.matchOver;
  txt(mid ? (tie ? `Round ${B.round} tied!` : `Round ${B.round}: ${capName(w.chef.kind)}!`) : tie ? "It's a tie!" : `${capName(w.chef.kind)} wins${B.bo3 ? ' the match' : ''}!`, 500, 194, B.bo3 ? 36 : 40, '#ff8a3a', 'center', 700, true, '#8a3a2e');
  if (B.bo3) { for (const i of [0, 1]) for (let r = 0; r < 2; r++) starPath(330 + i * 340 - 50 + r * 30, 350, 12, 5, 0.5), fs(r < B.wins[i] ? '#ffd23d' : '#f3e3d8', 2.5, r < B.wins[i] ? '#9a6a0a' : '#c9a896'); }
  txt(B.reason === 'time' ? 'More hearts when time ran out' : B.reason === 'served' ? 'Most customers served' : 'Last chef standing', 500, 232, 18, '#8a5a4a', 'center', 600);
  [a, b].forEach((h, i) => { const x = 330 + i * 340; circ(x - 96, 290, 34, '#ffffff', 4, i ? '#ff7a3a' : '#3f8fd8'); drawCritter({ ...h.chef, acc: 'none', mood: B.winner === i ? 'giggle' : 'happy', blink: 0, arr: i, vip: B.winner === i }, x - 96, 294, 24);
    txt(i ? 'Top' : 'Bottom', x - 50, 276, 18, i ? '#ff7a3a' : '#3f8fd8', 'left', 700);
    txt(`${h.seenServed} served · combo ×${Math.max(1, h.best)}`, x - 50, 300, 16, INK, 'left', 600); txt(`${h.sent} rush${h.sent === 1 ? '' : 'es'} · ${Math.max(0, h.hp)} heart${h.hp === 1 ? '' : 's'}`, x - 50, 322, 16, INK, 'left', 600); });
  [['bRe', 330, B.bo3 && !B.matchOver ? 'Next round' : 'Rematch', '#4fcf7a', '#1f7a3e'], ['bArena', 500, 'Arena', '#ff9a4a', '#9a4a0a'], ['bHome', 670, 'Home', '#c3a2f2', '#6a4aa8']].forEach(([id, x, t, c, oc]) => { const bk = bS(id).v; ctx.save(); ctx.translate(x, 412); ctx.scale(bk, bk); button(0, 0, 150, 70, c); txt(t, 0, -3, 26, '#ffffff', 'center', 700, true, oc); ctx.restore(); });
  ctx.restore();
}
function battleEndDown(p) {
  if (BATTLE.picked) return true; // one choice per card: a double tap used to start two rounds (and skip one)
  if (inBox(p.s, 330, 412, 160, 84)) { BATTLE.picked = true; pressBtn('bRe'); const next = BATTLE.bo3 && !BATTLE.matchOver; later(0.15, () => { BATTLE.halves = []; startBattle(next); }); return true; }
  if (inBox(p.s, 500, 412, 160, 84)) { BATTLE.picked = true; pressBtn('bArena'); later(0.15, () => quitBattle('duo')); return true; }
  if (inBox(p.s, 670, 412, 160, 84)) { BATTLE.picked = true; pressBtn('bHome'); later(0.15, () => { duoPick = null; quitBattle('title'); }); return true; }
  return true;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && BATTLE.on && !P?.online && BATTLE.state !== 'end') BATTLE.paused = true; });

STICKERS.push(
  { id: 'team_cook', name: 'Team chefs', how: 'Finish a Team Cook', bg: '#ffe4ee', draw: r => { drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'chefhat', mood: 'giggle', blink: 0 }, -r * 0.3, r * 0.12, r * 0.34); drawCritter({ kind: 'bear', col: '#c98a5a', acc: 'chefhat', mood: 'giggle', blink: 0, arr: 2 }, r * 0.3, r * 0.12, r * 0.34); heartIcon(0, -r * 0.36, r * 0.16, true); } },
  { id: 'battle_play', name: 'Kitchen Clash', how: 'Play a Kitchen Clash battle', bg: '#ffe2cc', draw: r => { trophyIcon(0, 4, r / 44); drawChili(-r * 0.44, r * 0.3, r / 60); drawChili(r * 0.44, r * 0.3, r / 60); } }
);
