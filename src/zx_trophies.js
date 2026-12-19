/* =====================================================================
   TROPHY ROOM (Dec 18; Jared: "Your recommendations", after the mastery rewards and premium decor)
   One place to show off what's been won, opened from the gold trophy button at the top right of My Café:
   - Cafés and Food Street: a trophy for each of the 13 shops on its shelf. Gold once the shop is mastered (3 stars on
     every level, zv_mastery.js), a pale outline until then. Under it, the next thing to chase: the stars towards
     mastery, then the crowns (crown days).
   - Decor sets: a gem for each everyday grade (Common, Rare, Epic) and one for the top sets (Premium, Legendary,
     Mythic), with how many sets of it are complete.
   Tapping a trophy or gem opens its card (and reads it out): stars, crowns, or sets, and what's left to earn.
   Nothing here goes online; it only reads the save.
   ===================================================================== */
const TR_ROWS = [184, 346, 500];        // the top of each shelf's plank
const TR_TAP = [[104, 248], [266, 396], [416, 578]]; // each shelf's tap strip, top to bottom: its pictures and the lines under them
const TR_L = 200, TR_R = 960;           // the planks' left and right ends; the signs sit left of them
GRADE_COL.push(['#ffe680', '#e8b030', '#8a5a0a']); // the top sets' gem is gold (only the Trophy room draws a fourth gem)
let trBig = null; // the open card: { kind: 'shop', shop } or { kind: 'gem', g }
const trGroups = () => [SHOP_LIST, Object.keys(SHOPS).filter(id => SHOPS[id].district)];
const trStars = shop => { let n = 0; for (let i = 0; i < LEVEL_N; i++) n += timedStarsAt(shop, i); return n; };
// the decor gems: the three grades, then the top sets (they have their own names, so they're counted together)
const trGemSets = g => g < 3 ? gradeSets(g) : collections.filter(c => c.rank && !c.story);
const trGemDone = g => trGemSets(g).filter(c => setCount(c) === 10).length;
const trGemName = g => g < 3 ? DECOR_RANKS[g] : 'Top';
// Every spot on the shelves, in stage units: the trophy or gem stands on (x, y), the bottom of its picture.
function trSpots() {
  const out = [];
  trGroups().forEach((list, r) => list.forEach((shop, i) => out.push({ kind: 'shop', shop, x: TR_L + (i + 0.5) * (TR_R - TR_L) / list.length, y: TR_ROWS[r], r })));
  // the decor gems and, since Story mode (Dec 19), the Story book: five spots on the bottom shelf
  for (let g = 0; g < 4; g++) out.push({ kind: 'gem', g, x: TR_L + (g + 0.5) * (TR_R - TR_L) / 5, y: TR_ROWS[2], r: 2 });
  out.push({ kind: 'story', g: 'story', x: TR_L + 4.5 * (TR_R - TR_L) / 5, y: TR_ROWS[2], r: 2 });
  return out;
}
// A trophy is drawn once (its soft shadow too) and copied: gold for a mastered shop, a pale cut-out until then.
function trTrophy(shop, won) {
  return sprite('trophy|' + shop + '|' + (won ? 1 : 0), 80, 84, (cx, cy) => {
    masterTrophy(cx, cy + 34, 1.1, shop);
    if (!won) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(238,224,210,.86)'; ctx.fillRect(cx - 40, cy - 42, 80, 84); ctx.restore(); }
  });
}
function trGem(g, r, won) {
  return sprite('trGem|' + g + '|' + r + '|' + (won ? 1 : 0), r * 2.4, r * 2.4, (cx, cy) => {
    gradeGem(g, cx, cy, r);
    if (!won) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(238,224,210,.6)'; ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4); ctx.restore(); }
  });
}
// a sign on the wall at the left of each shelf
function trSign(label, y) {
  rr(40, y - 64, 148, 52, 16); fs(vgrad(y - 64, y - 12, '#9a6240', '#7a4630'), 3, '#5a301e');
  fittedLabel(label, 114, y - 39, 128, TY.body, '#fff4e0', 700, '#5a301e');
}
function trPlank(y) {
  rr(TR_L - 10, y, TR_R - TR_L + 20, 22, 8); fs(vgrad(y, y + 22, '#d89a64', '#a8683e'), 3, '#6a3a22');
  line(TR_L, y + 5, TR_R, y + 5, 2, 'rgba(255,240,210,.55)');
}
// the line under a trophy: stars until the shop is mastered, then its crowns
function trProgress(shop, x, y) {
  const won = mastered(shop), t = won ? crownCount(shop) + '/' + LEVEL_N : trStars(shop) + '/' + LEVEL_N * 3;
  ctx.font = `700 ${TY.min}px ${FONT}`; const tw = Math.min(64, ctx.measureText(t).width), x0 = x - (24 + SP.xs + tw) / 2; // icon and number centred as one
  if (won) drawCrown(x0 + 12, y - 1, 0.25); else starIcon(x0 + 12, y, 11, true);
  fittedLabel(t, x0 + 24 + SP.xs + tw / 2, y, tw, TY.min, won ? '#9a6a0a' : '#8a5a4a');
}
const trWon = () => starShops().filter(mastered).length + [0, 1, 2, 3].filter(g => trGemDone(g) === trGemSets(g).length).length + (storyPages() === STORY_N ? 1 : 0);
const trAll = () => starShops().length + 5;

screens.trophies = {
  enter() { Snd.setMood('menu'); trBig = null; },
  update(dt) { trSpots().forEach(s => bS('tr' + (s.shop || s.g)).update(dt)); },
  draw() {
    drawMapBg(false);
    menuTitle('Trophy room', '#b07a10', null, [trWon() + '/' + trAll(), 64]);
    boardPanel(MY_PL, HDR.row2, MY_PR - MY_PL, 606 - HDR.row2); // from HDR.row2, like Goals, so the corner button clears it
    ['Cafés', 'Food Street', 'Decor sets'].forEach((t, r) => { trSign(t, TR_ROWS[r] + 8); trPlank(TR_ROWS[r]); });
    const mo = S().reduceMotion;
    trSpots().forEach((s, j) => {
      const k = bS('tr' + (s.shop || s.g)).v;
      ctx.save(); ctx.translate(s.x, s.y); ctx.scale(k, k);
      if (s.kind === 'shop') {
        const won = mastered(s.shop);
        blit(trTrophy(s.shop, won), 0, -37, 70, 74);
        if (won && !mo) { const a = Math.max(0, Math.sin(T * 2.2 + j * 1.7)); if (a > 0.2) { ctx.globalAlpha *= a; starPath(14, -58, 7, 4, 0.35); fs('#ffffff', 0); ctx.globalAlpha = 1; } }
        if (s.r === 0) { fittedLabel(SHOP_NAME(s.shop), 0, 38, 140, TY.min); trProgress(s.shop, 0, 64); }
        else trProgress(s.shop, 0, 38);
      } else if (s.kind === 'story') {
        const n = storyPages(); blit(trStoryBook(n === STORY_N), 0, -42, 86, 86);
        fittedLabel('Story book', 0, 38, 140, TY.min);
        fittedLabel(n + '/' + STORY_N + ' pages', 0, 64, 140, TY.min, n === STORY_N ? '#257449' : '#8a5a4a', 600);
      } else {
        const done = trGemDone(s.g), all = trGemSets(s.g).length;
        blit(trGem(s.g, 36, done === all), 0, -42, 86, 86);
        fittedLabel(trGemName(s.g) + ' sets', 0, 38, 140, TY.min);
        fittedLabel(done + ' of ' + all + ' done', 0, 64, 140, TY.min, done === all ? '#257449' : '#8a5a4a', 600);
      }
      ctx.restore();
    });
    if (trBig) this.drawBig();
    drawParts();
  },
  drawBig() {
    const b = trBig;
    dim(); drawCard(620, 420);
    if (b.kind === 'shop') {
      const won = mastered(b.shop), st = trStars(b.shop), cr = crownCount(b.shop);
      blit(trTrophy(b.shop, won), 500, 190, 80 * 1.6, 84 * 1.6);
      fittedLabel(SHOP_NAME(b.shop), 500, 278, 520, TY.head, '#b07a10');
      starIcon(410, 324, 15, true); fittedLabel(st + ' of ' + LEVEL_N * 3 + ' stars', 520, 324, 180, TY.body, INK, 700);
      drawCrown(410, 364, 0.3); fittedLabel(cr + ' of ' + LEVEL_N + ' crowns', 520, 364, 180, TY.body, INK, 700);
      wrapLabel(trShopLine(b.shop), 500, 424, 540, TY.min, '#8a5a4a', 600);
    } else if (b.kind === 'story') {
      const n = storyPages();
      blit(trStoryBook(n === STORY_N), 500, 186, 86 * 1.4, 86 * 1.4);
      fittedLabel('Grandma\'s recipe book', 500, 278, 520, TY.head, '#b03a4a');
      fittedLabel(n + ' of ' + STORY_N + ' pages found', 500, 330, 520, TY.body, INK, 700);
      wrapLabel(trStoryLine(), 500, 400, 540, TY.min, '#8a5a4a', 600);
    } else {
      const done = trGemDone(b.g), all = trGemSets(b.g).length;
      blit(trGem(b.g, 36, done === all), 500, 186, 86 * 1.4, 86 * 1.4);
      fittedLabel(trGemName(b.g) + ' decor sets', 500, 278, 520, TY.head, b.g < 3 ? GRADE_COL[b.g][2] : '#8a5a0a');
      fittedLabel(done + ' of ' + all + ' sets complete', 500, 330, 520, TY.body, INK, 700);
      wrapLabel(trGemLine(b.g), 500, 400, 540, TY.min, '#8a5a4a', 600);
    }
    fittedLabel('Tap to close', 500, 498, 300, TY.min, '#a58a7e', 600);
  },
  down({ s }) {
    if (trBig) { trBig = null; sfx.pop(0.9); return true; }
    // each shelf is one tap strip (the nearest trophy or gem answers): on a small phone the eight Food Street trophies
    // are too close for a 44 px tap area each with a gap between
    const spots = trSpots();
    for (let r = 0; r < 3; r++) {
      const [y0, y1] = TR_TAP[r];
      if (!inBox(s, (TR_L + TR_R) / 2, (y0 + y1) / 2, TR_R - TR_L + 20, y1 - y0)) continue;
      const p = spots.filter(q => q.r === r).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
      bS('tr' + (p.shop || p.g)).kick(5); sfx.pop(1.2);
      trBig = p.kind === 'shop' ? { kind: 'shop', shop: p.shop } : p.kind === 'story' ? { kind: 'story' } : { kind: 'gem', g: p.g };
      Voice.say(p.kind === 'shop' ? SHOP_NAME(p.shop) + '. ' + trShopLine(p.shop) : p.kind === 'story' ? 'Grandma\'s recipe book. ' + trStoryLine() : trGemName(p.g) + ' decor sets. ' + trGemLine(p.g));
      return true;
    }
    return false;
  },
  hint() {}
};
// the Story book: gold with every page found (Story mode, zz_story.js)
function trStoryBook(won) {
  return sprite('trStory|' + (won ? 1 : 0), 86, 86, (cx, cy) => {
    storyBook(cx, cy, 0.9, won);
    if (!won) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(238,224,210,.6)'; ctx.fillRect(cx - 43, cy - 43, 86, 86); ctx.restore(); }
  });
}
function trStoryLine() {
  const n = storyPages();
  if (n >= STORY_N) return 'Every page is home. Grandma says thank you!';
  if (isKids()) return 'Grandma\'s pages are found in Story mode, when Kids mode is off.'; // Story has no Kids mode screen
  return n ? `${STORY_N - n} more pages are still out on Food Street. Play > Story.` : 'Find Grandma\'s lost recipe pages in Play > Story.';
}
function trShopLine(shop) {
  if (!mastered(shop)) return '3 stars on every level wins the gold trophy.';
  if (crownCount(shop) < LEVEL_N) return 'Mastered! Now crown every level: 3 stars, every guest served, nothing burnt.';
  return 'Mastered, with every crown. A true master chef!';
}
function trGemLine(g) {
  const left = trGemSets(g).length - trGemDone(g);
  if (g === 3) return left ? 'Premium, Legendary and Mythic sets. Finish one to see it shine here.' : 'Every top set is yours. Wow!';
  const got = save.stickers?.[GRADE_STICKER[g]];
  return left ? `Finish ${left} more for the ${DECOR_RANKS[g]} collector sticker.` : got ? `Every ${DECOR_RANKS[g]} set is yours, sticker and all!` : `Every ${DECOR_RANKS[g]} set is yours!`;
}
{
  const hud = hudButtons;
  hudButtons = function () {
    if (screenName === 'trophies') {
      const B = hudB(), m = 14;
      return fitHud([{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => { if (trBig) { trBig = null; sfx.pop(0.9); } else go('mycafe'); } }]); // (fitHud: zo_layout.js puts it on the header line)
    }
    // My Café opens it from a gold corner button, top right (the title's pale trophy button is the leaderboard)
    if (screenName === 'mycafe' && !myDeco.zoom && !myDeco.ask) {
      const B = hudB(), m = 14;
      return [...hud(), ...fitHud([{ id: 'trophies', x: W - safe.r - m - B, y: safe.t + 10, w: B, h: B, tap: () => leaveMy(() => go('trophies')) }])];
    }
    return hud();
  };
}
