/* =====================================================================
   MENU LAYOUT SYSTEM: the corner buttons (STYLE-GUIDE.md 4.1)
   Every screen still lists its own corner buttons; they are moved so they sit HUD_M (16) CSS px inside the safe
   area, the same on every screen. The in-game HUD (Pause/Home and Hint in the kitchens, Café Town shifts, the snack
   stand) sits HUD_M from the side too (it used to be 14), but keeps 10 from the top: a kitchen's decor (My Café's
   neon sign) is placed clear of the corner buttons, so a lower button would move kitchen art. The Kids title keeps
   its own 14/10 spacing, as it was.
   ===================================================================== */
/* The header row and the corner buttons share one centre line on every menu (Jared, Dec 17: the coins and title didn't
   line up with the Back button). The header row stays at HDR.y (stage 56) on every screen; hdrFit() moves the buttons:
   - where the header row sits lower than a corner button 16 px inside the safe area (tablets), the buttons come down
     to it, at their full size;
   - on phones the drawn button gets smaller and may come up to SP.s (8) px from the top of the safe area, so its centre
     meets the header row's. It is never drawn under 40 px, and its tap area keeps its full size (44 px or more),
     centred on it and inside the safe area, so no tap gets smaller.
   The sides keep HUD_M (16), so the notch stays clear. The title (no header row), the Kids title and the in-game HUD
   keep their own places. */
let hdrMemo = null;
const MY_PANEL_X = 18; // the leftmost menu panel edge (My Café's MY_PL)
function hdrFit() {
  const key = [W, H, safe.t, SC, OY].join();
  if (hdrMemo && hdrMemo.key === key) return hdrMemo;
  const B = hudB(), t = safe.t, cy = OY + HDR.y * SC;
  let v = cy >= t + HUD_M + B / 2 ? B : Math.max(40, Math.min(B, 2 * (cy - t - SP.s)));
  // where the stage fills the width (a 4:3 iPad, the smallest phone) the Back button reaches over the menus' panels
  // (they start at stage x 18 and y HDR.row2): it is drawn smaller there, so it ends SP.s above them (Dec 18 audit)
  if (safe.l + HUD_M + B > OX + MY_PANEL_X * SC) v = Math.max(40, Math.min(v, 2 * (OY + (HDR.row2 - SP.s) * SC - cy)));
  return (hdrMemo = { key, v, cy: Math.max(cy, t + SP.s + v / 2), B });
}
const headerMenu = () => screenName !== 'title' && !gameHud();
const gameHud = () => screenName === 'play' || screenName === 'battle' || screenName === 'snack' || (screenName === 'plaza' && plaza.page === 'cook');
const menuHud = () => !(screenName === 'title' && isKids());
// (also for corner buttons a later file adds: the Trophy room's, zx_trophies.js)
function fitHud(list) {
    if (!menuHud()) return list;
    const L0 = safe.l + 14, R0 = W - safe.r - 14;
    return list.map(b => {
      const q = { ...b };
      const top = Math.abs(b.y - (safe.t + 10)) < 0.5 || (headerMenu() && Math.abs(b.y - (safe.t + HUD_M)) < 0.5);
      if (gameHud()) { /* the top stays 10 (see above) */ }
      else if (top && headerMenu()) { // on the header row's centre line (hdrFit): the drawn size v, the tap area its full size
        const f = hdrFit(); q.v = Math.min(b.w, f.v); q.y = Math.max(safe.t, f.cy - b.h / 2); q.cyv = f.cy;
      }
      else if (top) q.y = safe.t + HUD_M;
      else if (b.y > safe.t + 10 && b.y < safe.t + 10 + b.h) q.y = b.y + HUD_M - 10; // the smaller title buttons, centred on the row
      if (b.x + b.w / 2 < W / 2) { if (b.x >= L0 - 0.5) q.x = b.x + HUD_M - 14; }
      else if (b.x + b.w <= R0 + 0.5) q.x = b.x - (HUD_M - 14);
      return q;
    });
}
{ const hb = hudButtons; hudButtons = function () { return fitHud(hb()); }; }
