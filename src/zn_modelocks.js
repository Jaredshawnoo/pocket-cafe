/* =====================================================================
   EACH DIFFICULTY IS ITS OWN RUN (mode locks)
   On Easy, Normal and Hard a level opens once the level before it is won on that same setting
   (unlocked() in e_screens.js). Relaxed and Kids mode keep best stars from any setting.
   Stars, coins and records are never changed: switching back shows everything as it was.
   The first time a chef switches to a setting where some levels they've played lock again,
   a small card says why. Once per setting, per chef (save.modeTip), and only a card, never a timer.
   ===================================================================== */
let modeTip = null; // { mode, t }
// Levels on the screen being looked at that are open by best stars but locked on this setting.
function modeTipLocked() {
  if (!modeLocks()) return false;
  if (screenName === 'map') { for (let i = 1; i < LEVEL_N; i++) if (unlockedAny(i, curShop) && !unlocked(i, curShop)) return true; return false; }
  if (screenName === 'plaza' && plaza.page === 'levels' && !plaza.quick) {
    const s = plaza.shop, id = districtId(s);
    for (let i = 1; i < districtCount; i++) if (unlockedAny(i, id) && !districtOpen(s, i)) return true;
  }
  return false;
}
{ const dd = diffDown;
  diffDown = function (p, y) {
    const was = save.mode, hit = dd(p, y);
    if (hit && save.mode !== was) {
      modeTip = null;
      if (!(save.modeTip || {})[save.mode] && modeTipLocked()) { (save.modeTip ||= {})[save.mode] = 1; persist(); modeTip = { mode: save.mode, t: 0 }; }
    }
    return hit;
  };
}
const modeTipText = m => { const n = DIFF_UI.find(d => d[0] === m)?.[1] || ''; return [n + ' has its own levels!', 'Win each one on ' + n + ' to open the next.']; };
function drawModeTip(dt) {
  const q = modeTip; if (!q) return;
  if (!(screenName === 'map' || (screenName === 'plaza' && plaza.page === 'levels'))) { modeTip = null; return; }
  q.t += dt; if (q.t > 4.4) { modeTip = null; return; }
  const k = q.t < 0.35 ? easeOutBack(q.t / 0.35) : q.t > 4 ? 1 - (q.t - 4) / 0.4 : 1, [a, b] = modeTipText(q.mode);
  const col = DIFF_UI.find(d => d[0] === q.mode)?.[2] || '#ffb03a';
  ctx.save(); ctx.globalAlpha = clamp(k, 0, 1); ctx.translate(500, 384); ctx.scale(0.9 + 0.1 * Math.min(1, k), 0.9 + 0.1 * Math.min(1, k));
  softShadow(-320, -58, 640, 116, 58, 14, 6, 0.3, 5); rr(-320, -58, 640, 116, 58); fs('#fff8f0', 5, '#c98b6a');
  circ(-252, 0, 40, glow(-252, 0, 40, col), 4, shade(col, -0.45)); soft(() => lockIcon(-252, 2, 0.9), col);
  fittedLabel(a, 44, -18, 500, 28, '#ff5a7a', 700); fittedLabel(b, 44, 20, 500, 22, INK, 600);
  ctx.restore();
}
{ const st = drawStickerToast; drawStickerToast = function (dt) { st(dt); drawModeTip(dt); }; }
// While the card is up, a tap just puts it away (so a level hidden under it never starts by surprise).
const modeTipTap = () => { if (!modeTip || modeTip.t < 0.3) return false; modeTip = null; sfx.pop(0.9); return true; };
{ const md = screens.map.down; screens.map.down = function (p) { if (modeTipTap()) return true; return md.call(this, p); }; }
{ const pd = screens.plaza.down; screens.plaza.down = function (p) { if (plaza.page === 'levels' && modeTipTap()) return true; return pd.call(this, p); }; }
