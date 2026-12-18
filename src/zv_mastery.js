/* =====================================================================
   MASTERY (v0.90; Jared, Dec 18: "Yes" to mastery rewards, after "make them actually worth grinding for")
   Something to chase once a shop's levels are all won:
   - Crown days: a level played on Normal or Hard with 3 stars, no guest walking off and nothing burnt earns
     that level a crown (save.crown[shop]: one bit per level). Crowns show on the level map and the results card.
     Not in Relaxed (no timers) or on Easy, and only in the chef's own kitchen: not a Chef Challenge, Free Kitchen,
     Beat-a-friend code, Team Cook, a clash or an online game.
   - Master: 3 stars on every level of a shop (all 20), won on Easy, Normal or Hard. Relaxed stars don't count, since
     a Relaxed day always gives 3. Stars from before stars were kept per setting (save.oldStars) count.
     A mastered shop gets a gold Master pill on its street card, a crown beside its stars in Chef records, and a
     gold trophy on the kitchen shelf, where the little plant or jar stood (the bakery's on the right-hand shelf,
     the others on the left). The trophy is drawn only in the chef's own kitchen, behind every station and guest.
   - Stickers: the first crown, every crown in one shop, the first mastered shop, and every shop mastered.
   Nothing here goes to the relay or the leaderboards.
   ===================================================================== */
const CROWN_MODES = ['normal', 'hard'];
const crownsOf = shop => { const v = save.crown?.[shop]; return Number.isInteger(v) && v > 0 ? v & ((1 << LEVEL_N) - 1) : 0; };
const hasCrown = (shop, i) => !!(crownsOf(shop) & (1 << i));
const crownCount = shop => { let n = 0; for (let v = crownsOf(shop); v; v >>= 1) n += v & 1; return n; };
// the best stars a level has won on a timed setting (Easy, Normal or Hard), or before settings were kept apart
function timedStarsAt(shop, i) {
  let best = save.oldStars?.[shop]?.[i] || 0;
  for (const m of BOARD_MODES) best = Math.max(best, save.ms?.[m]?.[shop]?.[i] || 0, m === 'hard' && save.hard?.[shop + ':' + i] ? 1 : 0);
  return Math.min(3, best | 0);
}
function mastered(shop) { for (let i = 0; i < LEVEL_N; i++) if (timedStarsAt(shop, i) < 3) return false; return true; }
const masterShops = () => boardStarShops().filter(mastered);

/* ---------- earning ---------- */
{ const fin = finishLevel;
  finishLevel = function (...a) {
    const shop = P?.shop || 'bakery', i = P?.lvl;
    const crownable = !!P && myOwnPlay() && !P.chal && !P.free && !P.result && !relaxed() && CROWN_MODES.includes(save.mode)
      && Number.isInteger(i) && i >= 0 && i < LEVEL_N;
    const clean = crownable && P.lost === 0 && !P.burnt;
    const wasMaster = !!P && Number.isInteger(i) && mastered(shop), hadCrown = crownable && hasCrown(shop, i);
    const out = fin.apply(this, a), r = P?.result;
    if (!r || r.chal || r.team || r.beat || r.practice || r.code) return out;
    let changed = false;
    if (clean && r.stars === 3) {
      r.crown = true;
      if (!hadCrown) { (save.crown ||= {})[shop] = crownsOf(shop) | (1 << i); r.newCrown = true; changed = true; award('crown_day'); if (crownCount(shop) === LEVEL_N) award('crown_all'); }
    } else if (crownable && r.stars === 3 && !hadCrown && !r.unlock) {
      // say what a crown needs, the first time it slips by on this level
      r.unlock = P.lost ? 'A crown needs every guest served' : 'A crown needs nothing burnt';
    } else if (!crownable && !relaxed() && save.mode === 'easy' && r.stars === 3 && !r.unlock && !hasCrown(shop, i) && myOwnPlay() && !P.free) {
      r.unlock = 'Win on Normal or Hard for a crown';
    }
    if (r.newCrown && !r.unlock) r.unlock = 'Crown earned! No slip-ups';
    if (!wasMaster && Number.isInteger(i) && mastered(shop)) {
      r.master = true; changed = true; award('master_shop'); if (boardStarShops().every(mastered)) award('master_all');
      const t = SHOP_NAME(shop) + ' mastered! A gold trophy';
      if (r.unlock && !r.unlock.startsWith('Crown') && !r.unlock.startsWith('A crown') && !r.unlock.startsWith('Win on')) saveNotice(true, r.unlock);
      r.unlock = t; bgCache.clear();
    }
    if (changed) persist();
    return out;
  };
}

/* ---------- the results card: a crown lands on the middle star ---------- */
{ const dr = drawResult;
  drawResult = function () {
    dr.apply(this, arguments);
    const r = P?.result;
    if (!r || !r.crown || P.practice || r.details || r.code || r.chal || r.team || r.beat) return;
    const t = r.t - 1.3; if (t < 0) return;
    if (!r.crownSnd) { r.crownSnd = true; sfx.star(); if (!S().reduceMotion) burst(500, 168, 16, { shape: 'star', colors: ['#ffd23d', '#ffffff'], speed: 260, g: 260, size: 10 }); }
    const k = easeOutBack(Math.min(1, r.t * 3)), ck = S().reduceMotion ? 1 : easeOutBack(Math.min(1, t * 4));
    ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
    ctx.translate(500, 176); ctx.scale(ck, ck); drawCrown(0, 0, 0.46); ctx.restore();
  };
}

/* ---------- the trophy on the kitchen shelf ---------- */
function masterTrophy(x, y, k, shop) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const edge = '#8a5a0a', acc = typeof myAccent === 'function' ? myAccent(shop) : '#ff6f9a';
  shadowOn(6, 3, 0.25);
  rr(-21, -14, 42, 14, 4); fs(vgrad(-14, 0, '#8a5a3a', '#5a341e'), 2.5, '#3a200e');           // the wooden plinth
  shadowOff();
  rr(-13, -11, 26, 7, 2); fs('#ffe27a', 1.5, edge);                                              // its gold plate
  rr(-5, -26, 10, 13, 3); fs(vgrad(-26, -13, '#ffe680', '#c8901c'), 2.5, edge);                  // the stem
  ell(0, -27, 12, 4, '#e8b030', 2.5, edge);
  ctx.beginPath(); ctx.arc(-20, -46, 8, Math.PI * 0.5, Math.PI * 1.5); fs(null, 4, edge);      // handles
  ctx.beginPath(); ctx.arc(20, -46, 8, -Math.PI * 0.5, Math.PI * 0.5); fs(null, 4, edge);
  ctx.beginPath(); ctx.moveTo(-20, -58); ctx.lineTo(20, -58); ctx.quadraticCurveTo(20, -32, 0, -28); ctx.quadraticCurveTo(-20, -32, -20, -58); ctx.closePath();
  fs(glow(-6, -50, 26, '#ffe066'), 2.5, edge);
  ell(0, -58, 20, 4.5, '#fff0a8', 2.5, edge);                                                    // the rim
  starPath(0, -44, 8, 5, 0.48); fs(acc, 2, '#ffffff');                                           // the shop's own colour star
  gloss(-11, -49, 3, 7, 0.7);
  ctx.restore();
}
// The shelf draws this instead of its little plant or jar when the shop is mastered (c_art.js, drawPantryShelf).
function masterShelf(left, stall) {
  if (stall != null || typeof P === 'undefined' || !P || screenName !== 'play' || (typeof previewRoom !== 'undefined' && previewRoom)) return false;
  if (!myOwnPlayView() || P.practice) return false;
  const shop = P.shop || 'bakery';
  if (left !== (shop !== 'bakery') || !mastered(shop)) return false;
  ctx.globalAlpha = 1; masterTrophy(0, 0, 0.92, shop);
  return true;
}
// the wall picture is cached: its name changes when the trophy goes up
const masterWallKey = () => { if (typeof P === 'undefined' || !P || screenName !== 'play') return ''; const s = P.shop || 'bakery'; return mastered(s) ? '|master' : ''; };

/* ---------- stickers ---------- */
STICKERS.push(
  { id: 'crown_day', name: 'Crown day', how: '3 stars on Normal or Hard with no slip-ups', bg: '#fff3c8', draw: r => { starIcon(0, r * 0.18, r * 0.46, true); drawCrown(0, -r * 0.36, r / 110); } },
  { id: 'crown_all', name: 'Crown collector', how: 'A crown on all 20 levels of one shop', bg: '#ffe6f0', draw: r => { drawCrown(-r * 0.3, r * 0.12, r / 150); drawCrown(r * 0.3, r * 0.12, r / 150); drawCrown(0, -r * 0.2, r / 120); } },
  { id: 'master_shop', name: 'Shop master', how: '3 stars on every level of a shop', bg: '#fff1c8', draw: r => masterTrophy(0, r * 0.5, r / 62, 'bakery') },
  { id: 'master_all', name: 'Grand master', how: 'Master every shop and kitchen', bg: '#e8ddff', draw: r => { masterTrophy(0, r * 0.56, r / 66, 'pizza'); drawCrown(0, -r * 0.5, r / 150); } }
);
// The Diamond decor set (v_boutique.js) stays where it was: mastery is its own climb, so these four aren't added to it.
for (const id of ['crown_day', 'crown_all', 'master_shop', 'master_all']) DIAMOND_SKIP.add(id);
