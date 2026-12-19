/* ---------- Stars won before v0.55: put them back on their setting ----------
   v0.55 began keeping each level's stars per setting (save.ms, for the Easy, Normal and Hard leaderboards), and
   from v0.56 the level map shows those. Stars won before then were never written there, so a shop could read
   "60/60" while its map showed faint stars, or 1 star on Hard (old Hard wins counted one). Once per save
   (flag stars1, recovery copy first, see SAVE_FLAGS in b_core.js) this works out the stars from what the save
   already holds:
   - save.records keeps each level's best coins per setting ("shop/hard/3", since v0.42). Those coins against that
     level's star goals on that setting give its stars there, never more than the level's best.
   - A Hard win (save.hard) with no record gets the level's best stars on Hard (the generous choice).
   - A level with stars but no record at all (played before v0.42) can't be placed on a setting; its best stars go
     in save.oldStars and the map shows them on every setting. The leaderboards don't count those.
   Stars only ever go up: save.ms keeps the higher of what it had and what was worked out. Coins and the best
   stars (save.levels, save.lv) are not touched. Relaxed has no leaderboard, so Relaxed records place nothing. */
const STAR_MODES = ['easy', 'normal', 'hard'];
// The star goals of a level on a setting, for chef save s (upgrades and setting are read from the save).
function goalsFor(s, shop, i, mode) {
  const P0 = P, save0 = save, m0 = s.mode;
  try {
    save = s; s.mode = mode; ordersFixed++; // (the goals the level had then: its fixed orders, not a fresh draw)
    if (shop === 'bakery') startLevel(i); else if (SHOPS[shop]) startLevelG(shop, i); else return null;
    return P.goals.slice();
  } catch (e) { return null; }
  finally { P = P0; save = save0; s.mode = m0; ordersFixed--; }
}
function placeOldStars(s) {
  if (!s || s.stars1) return s;
  s.stars1 = 1;
  const rec = s.records && typeof s.records === 'object' ? s.records : {};
  const ms = s.ms = s.ms && typeof s.ms === 'object' ? s.ms : {}, hard = s.hard && typeof s.hard === 'object' ? s.hard : {};
  const old = {};
  const place = (shop, lv) => {
    if (!lv || typeof lv !== 'object') return;
    for (const i of Object.keys(lv)) {
      const best = Math.min(3, +lv[i] || 0); if (!best || !(+i >= 0 && +i < LEVEL_N)) continue;
      let any = false;
      for (const m of [...STAR_MODES, 'relaxed']) if (rec[shop + '/' + m + '/' + i]) any = true;
      for (const m of STAR_MODES) {
        const r = rec[shop + '/' + m + '/' + i], had = +ms[m]?.[shop]?.[i] || 0;
        let st = 0;
        if (r && typeof r.coins === 'number') { const g = goalsFor(s, shop, +i, m); if (g) st = g.filter(v => r.coins >= v).length; }
        if (m === 'hard' && hard[shop + ':' + i]) st = Math.max(st, r ? 1 : best);
        st = Math.min(best, st);
        if (st > had) ((ms[m] ||= {})[shop] ||= {})[i] = st;
      }
      if (!any && best > Math.max(...STAR_MODES.map(m => +ms[m]?.[shop]?.[i] || 0))) (old[shop] ||= {})[i] = best;
    }
  };
  place('bakery', s.levels);
  if (s.lv && typeof s.lv === 'object') for (const shop of Object.keys(s.lv)) place(shop, s.lv[shop]);
  if (Object.keys(old).length) {
    const prev = s.oldStars && typeof s.oldStars === 'object' ? s.oldStars : {};
    for (const shop of Object.keys(old)) for (const i of Object.keys(old[shop])) old[shop][i] = Math.max(old[shop][i], +prev[shop]?.[i] || 0);
    s.oldStars = { ...prev }; for (const shop of Object.keys(old)) s.oldStars[shop] = { ...(prev[shop] || {}), ...old[shop] };
  }
  return s;
}
{
  const ns = normalizeSave;
  normalizeSave = function (s) { return placeOldStars(ns(s)); };
  // The chef already loaded before this file ran (its recovery copy was taken by backupBeforeFixes).
  const had = !!save.stars1;
  placeOldStars(save);
  if (!had) persist();
}
