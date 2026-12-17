# Menu tidy: spacing and centring only

Jared kept today's menus (the redesign on `claude/menu-redesign` stays unmerged) and asked for a light touch-up of spacing, alignment and centring. Nothing else changed: no new layouts, no moved features, no colour or wording changes, and no tap area got smaller. Kids mode is untouched.

Pictures: `before-*` is the current working branch (v0.75) and `after-*` is this branch. Each is on an iPhone 14 Pro Max (`-iphone`, 932x430 taken at 3x with the notch and home-bar safe areas), an iPad (`-ipad`, 1180x820 at 2x) and a small phone (`-small`, 568x320 at 2x). The PNGs are saved at 1 CSS px per pixel with 256 colours.

## What changed (6 screens)
| Screen | Problem | Fix |
|---|---|---|
| My Café > Decor (`mycafe-decor`) | The right column (themed sets and decor spots) sat 3 units from the panel's right edge, with 26 on the left. Set names like "Trattoria" were squeezed. | The panel is 10 units wider on each side and the tab's content moves 11 left, so the margins are about 25 on both sides. Set names get 86 units instead of 78. |
| My Café, every tab (`mycafe-*`) | In the second row, the gaps were 25, 25, then only 14 before Customize. | The gaps are now an even 25, and the row is centred on the screen. |
| My Café > Equipment (`mycafe-equipment`) | A short row of tiles sat on the left of an empty panel, and "Get more in the Shop" sat bottom-right. | Each row of tiles is centred, and "Get more in the Shop" is centred too, unless the page arrows need its spot. |
| My Café > Inventory and Rewards (`mycafe-inventory`, `mycafe-rewards`) | (Same panel and second row as above.) | The wider panel gives even side margins. |
| Settings card (`settings`) | The Music and Left hand toggles sat on the card's stitched edge line. | The card is 680 wide instead of 640, so the toggles sit inside the stitching. Tapping just outside it still closes it. Kids mode's card is left as it was. |
| Online-is-off card (`online-off`) | "Ask a grown-up" and "Not now" were 13 units left of centre under the centred text. | Both buttons are centred under the text. |

## Checked and left alone
- **Title, Play, Shop (all four tabs), Decor collections, the set book, Shop studio, the leaderboard and Save & Sync:** each row and panel is already centred within a few units.
- **Decor collections' piece tiles:** 21 and 22 units of margin, so they're even. They look crowded on iPhone because of their small text, and fixing that would need a new layout.
- **Food Street header:** the title and the Head Chef badge are centred. The coin pill sits on the left on purpose, clear of the top-right buttons.
- **Level map header:** the coins and difficulty buttons are deliberately kept left of the top-right buttons on small phones (see `diffBtnX`). The ribbon and map are centred.

## Tests
- **Pictures and tap areas:** `menu-shots.mjs` (adapted to today's menus) checks tap areas on iPhone, iPad and 568x320, both hands, and found no problems. It also compares every tap area's size before and after: 82 compared, none smaller or missing.
- **navigation.mjs:** 173 tap areas on 4 screens, 0 problems.
- my-cafe, boutique, gold-decor and mode-locks pass.
- audit7 prints "page errors []".
- kitchen-style: the kitchens are identical to before.
- The Kids title and every screen not listed above are pixel-identical before and after.
