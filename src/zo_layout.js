/* =====================================================================
   MENU LAYOUT SYSTEM: the corner buttons (STYLE-GUIDE.md 4.1)
   Every screen still lists its own corner buttons; on menus they are moved so they sit HUD_M (16) CSS px
   inside the safe area, the same on every screen. The in-game HUD (kitchens, Café Town shifts, Kitchen Clash,
   the snack stand) keeps its own 14/10 spacing, and so does the Kids title, which stays as it was.
   ===================================================================== */
const menuHud = () => !(screenName === 'play' || screenName === 'battle' || screenName === 'snack' || (screenName === 'plaza' && plaza.page === 'cook') || (screenName === 'title' && isKids()));
{ const hb = hudButtons;
  hudButtons = function () {
    const list = hb();
    if (!menuHud()) return list;
    const L0 = safe.l + 14, R0 = W - safe.r - 14;
    return list.map(b => {
      const q = { ...b };
      if (Math.abs(b.y - (safe.t + 10)) < 0.5) q.y = safe.t + HUD_M;
      else if (b.y > safe.t + 10 && b.y < safe.t + 10 + b.h) q.y = b.y + HUD_M - 10; // the smaller title buttons, centred on the row
      if (b.x + b.w / 2 < W / 2) { if (b.x >= L0 - 0.5) q.x = b.x + HUD_M - 14; }
      else if (b.x + b.w <= R0 + 0.5) q.x = b.x - (HUD_M - 14);
      return q;
    });
  };
}
