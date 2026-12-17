# Icons v2, final: "Simple glyphs" in the game

Jared picked **D · Simple glyphs**. It is now the only icon style. Directions A, B and C, the `?icons=` switch and `src/zq_icons2.js` are gone, and `index.html` has no trace of them. The shapes and their one painter live in `src/zp_icons.js` (`ICON_GEO`, `iconPaint()`, `iconAt()`); STYLE-GUIDE section 3 (Icons) has the rules.

## What changed
- Every UI icon is one rounded shape in one colour: white on a coloured button, soft brown elsewhere and on the light Settings and Leaderboard buttons. Details are cut out in the colour behind. Coin, star, heart and trophy keep their colours, as flat fills with a thin rim of their own darker shade, so a coin still reads on a yellow price button and a trophy on the orange Challenge chip.
- Covered:
  - the corner buttons (Back, Home, Street, sticker book, Shop, Pause, Hint, Retry, Settings, Leaderboard, Photo albums, the new-chef badge)
  - the title's four buttons and the sync cloud; the results and pause tiles, including "Get it"
  - the Settings toggles (new music, sound and hand glyphs); Family Settings' lock and the Online button's lock
  - the Shop's chips and their locks, the map's level circles and locks, Food Street's stars, coins, locks and Challenge chips
  - My Café's decor tiles (locks, "Get decor" bag), Save & Sync's cloud and house, the difficulty-lock card, the wardrobe hanger
  - the Online Clash and Kitchen Clash hearts, shield and boosts
- The smaller drawings round them draw flat with one thin tinted line and no shine: chip and tag outlines, the +25% tag, the level-card badge, the Chef Level medal and the Chef Level tag on the title.
- Kitchen art keeps its old icons (station locks, the goal bar's coin). In a kitchen only the HUD's Pause and Hint changed.
- Small sizes: on a 568x320 phone the cut-outs were made sturdier and checked:
  - the map's fold slits (3.2 units) and two bigger dots
  - the book's spine as a slit, not a sliver
  - a bigger keyhole and a thicker bulb filament
  - the shop coin, the shield star and the gear hole were already big enough
- On the light Settings and Leaderboard buttons the glyphs are brown `#8a5a4a` on the light button face (5.2:1 to 5.8:1 contrast, over the 4.5:1 for text).

## Pictures
`before-*` is the working branch head (origin/claude/stoic-johnson-ab6mit, v0.81) and `after-*` is this branch. The screens are title, food-street, results, kitchen (the HUD), pause, map, mycafe-decor, shop-kitchen and settings. Each comes at `-iphone` (932x430 with the notch and home-bar safe areas), `-ipad` (1180x820) and `-small` (568x320), taken at 2x and saved at 1 CSS px per pixel. `icons-before-after.png` shows every icon at 48 and 96 units, on Soft buttons and on the corner buttons, before (top) and after (bottom).

## Tests (this branch's index.html)
- `menu-shots.mjs` (before = the working branch head): menu tap areas OK on iPhone, iPad and 568x320, both hands, page errors []. 74 tap areas compared: all the same size, none moved.
- `layout-lint.mjs`: 111 screen checks, 0 problems, page errors [].
- `navigation.mjs` (0 problems), `my-cafe.mjs` (0 problems), `mode-locks.mjs` (142 checks), `chef-levels.mjs` (133 checks, page errors []), `gold-decor.mjs`, `progression.mjs`: all pass.
- `audit7.mjs`: page errors [].
- `kitchen-style.mjs` at 1000x625, 568x320, 844x390 left and 1024x768 (52 kitchens): each differs from the working branch head only at the Pause bars and the Hint bulb. Below the HUD band only `district3` at 568x320 and 844x390 differs, and it varies run to run on the same build.
