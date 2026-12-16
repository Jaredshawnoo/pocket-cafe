/* =====================================================================
   Food Street kitchens on equal footing with the first five shops
   (Jared, Dec 16 2026): stickers for opening and finishing each kitchen,
   their stars count toward chef ranks, and Chef records has a page for them.
   ===================================================================== */
const TOWN_IDS = stalls.map((_, i) => districtId(i));
// a kitchen's signature dish, sized for a sticker (r is the sticker's radius)
const stkTownDish = (d, tops = 2) => r => {
  const g = SHOPS[d], saved = P; P = { g };
  try { g.draw({ k: 'g', cooked: true, choice: g.choices[0].id, tops: g.tops.slice(0, tops).map(t => t.id) }, 0, r * 0.62, r * 0.0175); }
  finally { P = saved; }
};
STICKERS.push(
  ...TOWN_IDS.map(d => ({ id: 'open_' + d, name: SHOPS[d].name, how: 'Open ' + SHOPS[d].name, bg: shade(stalls[SHOPS[d].index].col, 0.72),
    draw: r => blit(shopMini(d), 0, 4, 300, 230, r / 150) })),
  ...TOWN_IDS.map(d => ({ id: 'champ_' + d, name: SHOPS[d].name.split(' ')[0] + ' champion', how: 'Finish all 15 ' + SHOPS[d].name + ' levels', bg: shade(stalls[SHOPS[d].index].col, 0.8),
    draw: stkTownDish(d, 3) }))
);
// Sushi Cove is open from the start (like the bakery), so it has no opening sticker.
function townStickers() {
  TOWN_IDS.forEach((d, i) => {
    if (townOpen(5 + i)) award('open_' + d);
    if (districtCleared(i)) award('champ_' + d);
  });
}
{
  const fin = finishLevel; finishLevel = function (...a) { const r = fin.apply(this, a); if (P?.g?.district) townStickers(); return r; };
  const open = openTownShop; openTownShop = function (...a) { const r = open.apply(this, a); townStickers(); return r; };
  const enter = screens.town.enter; screens.town.enter = function () { enter.call(this); townStickers(); };
}

/* ---------- Chef records, second page: the eight Food Street kitchens ---------- */
function drawTownRecords() {
  const dish = save.stats?.dish || {};
  txt('Food Street kitchens', 500, 167, 24, '#8a5a4a', 'center', 700);
  TOWN_IDS.forEach((d, i) => {
    const y = 226 + i * 46, open = townOpen(5 + i), lv = levelsOf(d), g = SHOPS[d];
    rr(130, y - 20, 740, 40, 16); fs(open ? '#ffffff' : 'rgba(255,255,255,.55)', 3, '#e0c8b8');
    ctx.save(); if (!open) ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.rect(150, y - 19, 90, 38); ctx.clip(); blit(shopMini(d), 196, y + 4, 300, 230, 0.2); ctx.restore();
    txt(g.name, 262, y + 1, 19, open ? INK : '#b8a49a', 'left', 700);
    if (!open) { txt('Not open yet', 470, y + 1, 16, '#b8a49a', 'left', 600); return; }
    let stars = 0, hard = 0, quick = 0;
    for (let k = 0; k < districtCount; k++) { stars += lv[k] || 0; if (save.hard[d + ':' + k]) hard++; if (quickWon(i, k)) quick++; }
    txt(`${dish[d] || 0} dishes`, 420, y + 1, 16, '#8a5a4a', 'left', 600);
    starIcon(530, y, 12, stars > 0); txt(`${stars}/${districtCount * 3}`, 570, y + 1, 18, INK, 'center', 700);
    drawChili(624, y, 0.6, hard ? '#ff4a3a' : '#f0c0b8'); txt(String(hard), 650, y + 1, 18, INK, 'center', 700);
    circ(696, y, 11, quick ? '#ffb02e' : '#f3e4d8', 2.5, quick ? '#9a5a0a' : '#d8c0b0'); txt(`${quick}/${districtCount}`, 740, y + 1, 18, INK, 'center', 700);
    trophyIcon(794, y, 0.42); txt(String(save.chal?.[d] || 0), 830, y + 1, 18, INK, 'center', 700);
  });
  txt('Stars · Hard wins · Quick play · Challenge best', 500, 606, 16, '#a07a6a', 'center', 600);
}
