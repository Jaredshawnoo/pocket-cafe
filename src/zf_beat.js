/* =====================================================================
   BEAT A SCORE (Jared, Dec 16 2026): "beat my score" codes that work fully offline.
   After a timed level, a chef can show a code of 7 food pictures. A friend types it in at
   2 Players > Beat a friend's score and plays the same level on the same setting, trying to earn
   more coins. The code holds only the shop, level, setting and score (to the nearest 10 below):
   no names, no internet, nothing sent anywhere. A friend's try changes no stars, progress or coins.
   ===================================================================== */
// Fixed order, so codes keep working when shops are added: new shops go on the end.
const BEAT_SHOPS = ['bakery', 'pizza', 'taco', 'pasta', 'burger', 'district0', 'district1', 'district2', 'district3', 'district4', 'district5', 'district6', 'district7'];
const BEAT_LEN = 7, BEAT_M = 1 << 21, BEAT_MUL = 1103515;
// The multiplier is odd, so it has an inverse: it just stirs the digits so neighbouring scores look different.
const BEAT_INV = (() => { let inv = BEAT_MUL; for (let i = 0; i < 6; i++) inv = (inv * ((2 - (BEAT_MUL * inv) % BEAT_M + BEAT_M) % BEAT_M)) % BEAT_M; return inv; })();
const beatCheck = (L, s) => (L * 7 + s * 3 + 1) % 5;
// A level and score as 7 numbers from 0 to 7 (CODE_FOODS pictures). One wrong food is caught 4 times in 5.
function beatEncode(shop, lvl, mode, coins) {
  const L = (BEAT_SHOPS.indexOf(shop) * 20 + lvl) * 3 + BOARD_MODES.indexOf(mode), s = clamp(Math.floor(coins / 10), 0, 511);
  let x = (((L * 512 + s) * 5 + beatCheck(L, s)) * BEAT_MUL) % BEAT_M;
  const out = []; for (let i = 0; i < BEAT_LEN; i++) { out.unshift(x % 8); x = Math.floor(x / 8); }
  return out;
}
function beatDecode(code) {
  if (code.length !== BEAT_LEN || code.some(d => !(d >= 0 && d < 8))) return null;
  const x = code.reduce((a, d) => a * 8 + d, 0), v = (x * BEAT_INV) % BEAT_M, rest = Math.floor(v / 5), s = rest % 512, L = Math.floor(rest / 512);
  if (L >= BEAT_SHOPS.length * 60 || v % 5 !== beatCheck(L, s)) return null;
  const shop = BEAT_SHOPS[Math.floor(L / 60)], lvl = Math.floor(L / 3) % 20, mode = BOARD_MODES[L % 3];
  if (!SHOPS[shop] && shop !== 'bakery') return null;
  return { shop, lvl, mode, target: s * 10 };
}
// Offered after an ordinary timed level, not in Kids mode or Relaxed (no timer, so everyone gets full marks).
const beatOffer = () => !!P && !P.beat && !P.practice && !P.chal && !P.team && !P.free && !P.online && !(typeof BATTLE !== 'undefined' && BATTLE.on)
  && !isKids() && BOARD_MODES.includes(save.mode) && P.lvl < 20 && BEAT_SHOPS.includes(P.shop || 'bakery') && P.coins >= 10;
// The pill buttons under the results card: [x, width, label, colour, id].
function resultPills() {
  if (P.result?.chal || P.result?.team || P.result?.beat) return [];
  const list = [];
  if (P.report?.best) list.push(['Shift report', '#9c6db8', 'report']);
  if (beatOffer()) list.push(['Challenge a friend', '#e0794c', 'code']);
  return list.map(([label, col, id], i) => [list.length === 2 ? 354 + i * 292 : 500, list.length === 2 ? 254 : 300, label, col, id]);
}
function beatOpenCode() {
  sfx.paper();
  P.result.code = { foods: beatEncode(P.shop || 'bakery', P.lvl, save.mode, P.coins), shop: P.shop || 'bakery', lvl: P.lvl, mode: save.mode, target: Math.floor(P.coins / 10) * 10, t: T };
}
const beatModeName = m => MODE_NAMES[BOARD_MODES.indexOf(m)] || 'Normal';
function drawBeatCode(r) {
  const c = r.code;
  drawCard(640, 466);
  txt('Challenge a friend', 500, 140, 40, '#ff5a7a', 'center', 700, true, '#8a3a2e');
  fittedLabel(`${SHOP_NAME(c.shop)} · Level ${c.lvl + 1} · ${beatModeName(c.mode)}`, 500, 186, 560, 22, '#8a5a4a');
  c.foods.forEach((f, i) => foodTile(f, 500 + (i - 3) * 82, 270, 76, false));
  { ctx.font = `700 28px ${FONT}`; const label = `Beat my ${c.target} coins!`, tw = ctx.measureText(label).width, x0 = 500 - (40 + tw) / 2; coinIcon(x0 + 16, 352, 16); txt(label, x0 + 40, 354, 28, INK, 'left', 700); }
  fittedLabel('Your friend taps 2 Players, then Beat a friend\'s score, and types these 7 foods', 500, 396, 580, 19, '#8a5a4a', 600);
  button(500, 468, 180, 70, '#4fcf7a'); txt('OK', 500, 464, 30, '#ffffff', 'center', 700, true, '#1f7a3e');
}
function beatCodeDown(s) {
  if (T - P.result.code.t < 0.3) return true;
  if (inBox(s, 500, 468, 196, 86)) { sfx.pop(1.1); P.result.code = null; }
  return true;
}
// The end of a friend's code run: no stars, progress or coins, just whether the score was beaten.
function finishBeat() {
  const won = P.coins > P.beat.target;
  P.result = { t: 0, beat: true, won, stars: 0, snd: [false, false, false] };
  if (won) { sfx.fanfare(); burst(500, 100, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 }); award('beat_friend'); } else sfx.aww();
}
function drawBeatResult() {
  const r = P.result, b = P.beat;
  txt(r.won ? 'You beat it!' : 'So close!', 500, 150, 46, r.won ? '#ff5a7a' : '#ff9a3a', 'center', 700, true, '#8a3a2e');
  fittedLabel(`${SHOP_NAME(b.shop)} · Level ${b.lvl + 1} · ${beatModeName(b.mode)}`, 500, 196, 520, 21, '#8a5a4a');
  [[380, 'You', P.coins, '#3f8fd8'], [620, 'Friend', b.target, '#ff7a3a']].forEach(([x, who, n, col]) => {
    txt(who, x, 246, 24, col, 'center', 700);
    ctx.font = `700 40px ${FONT}`; const tw = ctx.measureText(String(n)).width, x0 = x - (44 + tw) / 2;
    coinIcon(x0 + 18, 300, 18); txt(String(n), x0 + 44, 302, 40, INK, 'left', 700);
  });
  txt(r.won ? 'Show your friend!' : 'Have another go?', 500, 370, 22, '#8a5a4a', 'center', 700);
}
STICKERS.push({ id: 'beat_friend', name: 'Friendly rival', how: 'Beat a friend\'s score code', bg: '#ffe2cc', draw: r => trophyIcon(0, 4, r * 0.022) });
// The friend's target, beside the coins at the top of the kitchen.
function drawBeatTarget() {
  const x = 790, y = 36;
  rr(x - 78, y - 22, 156, 44, 22); fs('#fff8ee', 3, '#e0794c');
  ctx.font = `700 20px ${FONT}`; const label = `Beat ${P.beat.target}`, tw = ctx.measureText(label).width, x0 = x - (30 + tw) / 2;
  coinIcon(x0 + 12, y, 12); txt(label, x0 + 30, y + 1, 20, INK, 'left', 700);
}
// In a friend's run the goal bar fills towards their score, with a trophy where it is beaten (stars don't apply).
function beatGoalBar(bx, bw) {
  const target = P.beat.target, max = Math.max(10, target) * 1.12, f = clamp(P.coins / max, 0, 1), won = P.coins > target, tx = bx + bw * (target / max);
  rr(bx, 28, bw, 18, 9); fs('#f3e3d8', 3, '#c9a896');
  if (f > 0) { rr(bx, 28, Math.max(18, bw * f), 18, 9); fs(vgrad(28, 46, '#ffc08a', '#e0794c'), 0); }
  ctx.save(); if (!won) ctx.globalAlpha = 0.55; trophyIcon(tx, 34, 0.5); ctx.restore();
}
{
  const draw = screens.play.draw;
  screens.play.draw = function () { draw.apply(this, arguments); if (P?.beat && !P.result && !P.paused) drawBeatTarget(); };
  // Leaving the kitchen ends the code run, so the chef's own setting is back for everything else.
  const go0 = go;
  go = function (name, ...rest) { if (name !== 'play') BEAT = null; return go0(name, ...rest); };
  const hud = hudButtons;
  hudButtons = function () {
    if (screenName !== 'beat') return hud();
    const B = hudB(), m = 14;
    return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => { if (beatPad.found) { beatPad.found = null; beatPad.entry = []; beatPad.err = ''; } else go('duo'); } }];
  };
}
/* ---------- typing in a friend's code ---------- */
const beatPad = { entry: [], err: '', found: null };
const beatSlotX = i => 500 + (i - 3) * 96;
function startBeat(found) {
  BEAT = { ...found };
  startAny(found.shop, found.lvl);
  go('play');
}
screens.beat = {
  enter() { Snd.setMood('menu'); Object.assign(beatPad, { entry: [], err: '', found: null }); }, // a fresh pad for every new code
  update(dt) { ['bDel', 'bGo', ...CODE_FOODS.map((_, i) => 'bk' + i)].forEach(id => bS(id).update(dt)); },
  draw() {
    drawMapBg(false); const o = beatPad;
    pill(300, 52, 400, 58, '#fff8ee'); txt('Beat a score', 500, 82, 32, '#e0794c', 'center', 700);
    if (o.found) {
      const f = o.found;
      ctx.save(); softShadow(250, 130, 500, 370, 30, 12, 5, 0.22, 5); rr(250, 130, 500, 370, 30); fs('#fff8f0', 5, '#c98b6a'); stitch(259, 139, 482, 352, 24); ctx.restore();
      blit(shopMini(f.shop), 500, 236, 300, 230, 0.5);
      fittedLabel(SHOP_NAME(f.shop), 500, 336, 440, 30, '#875437');
      txt(`Level ${f.lvl + 1} · ${beatModeName(f.mode)}`, 500, 376, 22, '#8a5a4a', 'center', 700);
      { ctx.font = `700 30px ${FONT}`; const label = `Beat ${f.target} coins`, tw = ctx.measureText(label).width, x0 = 500 - (42 + tw) / 2; coinIcon(x0 + 17, 434, 17); txt(label, x0 + 42, 436, 30, INK, 'left', 700); }
      const k = bS('bGo').v; ctx.save(); ctx.translate(500, 562); ctx.scale(k, k); button(0, 0, 220, 70, '#4fcf7a'); txt('Play!', 0, -3, 30, '#ffffff', 'center', 700, true, '#1f7a3e'); ctx.restore();
      drawParts(); return;
    }
    for (let i = 0; i < BEAT_LEN; i++) { const x = beatSlotX(i); if (o.entry[i] != null) foodTile(o.entry[i], x, 196, 84, false); else { rr(x - 42, 154, 84, 84, 18); fs('rgba(255,255,255,.6)', 4, '#c98b6a'); txt(String(i + 1), x, 196, 28, '#c9a896', 'center', 700); } }
    { const k = bS('bDel').v; ctx.save(); ctx.translate(500, 572); ctx.scale(k, k); button(0, 0, 150, 66, '#ffb3c6'); ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-6, -16); ctx.lineTo(24, -16); ctx.lineTo(24, 16); ctx.lineTo(-6, 16); ctx.closePath(); fs('#ffffff', 3.5, '#9a3a5a'); line(2, -7, 15, 7, 4, '#9a3a5a'); line(15, -7, 2, 7, 4, '#9a3a5a'); ctx.restore(); }
    for (let i = 0; i < 8; i++) { const k = bS('bk' + i).v; ctx.save(); ctx.translate(keyX(i), keyY(i)); ctx.scale(k, k); foodTile(i, 0, 0, 116, false); ctx.restore(); }
    fittedLabel(o.err || 'Type in the 7 foods from your friend\'s code', 500, 128, 760, 19, o.err ? '#c0501a' : '#8a5a4a', 700);
    drawParts();
  },
  down(p) {
    const s = p.s, o = beatPad;
    if (o.found) { if (inBox(s, 500, 562, 236, 84)) { pressBtn('bGo'); const f = o.found; later(0.15, () => startBeat(f)); return true; } return false; }
    for (let i = 0; i < 8; i++) if (inBox(s, keyX(i), keyY(i), 128, 120)) {
      bS('bk' + i).kick(-5); sfx.tap(i);
      if (o.entry.length < BEAT_LEN) o.entry.push(i);
      o.err = '';
      if (o.entry.length === BEAT_LEN) { const f = beatDecode(o.entry); if (f) { o.found = f; sfx.pop(1.3); } else { o.err = 'That code doesn\'t work. Check the foods and try again.'; sfx.no(); } }
      return true;
    }
    if (inBox(s, 500, 572, 164, 80)) { pressBtn('bDel'); o.entry.pop(); o.err = ''; return true; }
    return false;
  }
};
