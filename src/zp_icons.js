/* =====================================================================
   ICONS follow the button style (BTN_STYLE, STYLE-GUIDE 3): every UI icon draws with ICON_ON set, so its strokes
   are one weight and tinted instead of near-black, and its fills are flat or softly tinted (see fs/glow in c_art.js).
   Food, dish and kitchen pictures are not icons and are never wrapped. Inside a kitchen scene (BTN_LBL false) and in
   the 'now' style nothing changes. tintArg: the argument that carries the button colour behind the icon, if any.
   ===================================================================== */
function iconic(fn, tintArg = -1) {
  return function (...a) {
    if (!LBL_STYLE()) return fn.apply(this, a);
    const on = ICON_ON, tint = ICON_TINT; ICON_ON = on + 1;
    if (tintArg >= 0 && typeof a[tintArg] === 'string') ICON_TINT = a[tintArg];
    try { return fn.apply(this, a); } finally { ICON_ON = on; ICON_TINT = tint; }
  };
}
coinIcon = iconic(coinIcon); starIcon = iconic(starIcon); lockIcon = iconic(lockIcon); heartIcon = iconic(heartIcon);
playIcon = iconic(playIcon); retryIcon = iconic(retryIcon); mapIcon = iconic(mapIcon); bookIcon = iconic(bookIcon);
homeIcon = iconic(homeIcon, 2); shopIcon = iconic(shopIcon, 2); cardIcon = iconic(cardIcon, 3); trophyIcon = iconic(trophyIcon);
wifiIcon = iconic(wifiIcon); shieldIcon = iconic(shieldIcon); albumIcon = iconic(albumIcon); hangerIcon = iconic(hangerIcon);
showPlayIcon = iconic(showPlayIcon); cloudIcon = iconic(cloudIcon, 3); deviceIcon = iconic(deviceIcon); boostIcon = iconic(boostIcon);
