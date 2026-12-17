# Icons v2, final round: B · Bold cartoon and D · Simple glyphs in the full game

Jared wants to see **B** and **D** in the whole game before he chooses. Both are built in from the same shapes (`ICON_GEO` in `src/zp_icons.js`). **D is the default**, and **`?icons=b`** shows B. That switch is temporary: whichever is picked becomes the only style, and the switch and the other painter go. A and C are gone.

## Pictures
Every picture is three columns: **v0.81 (today) | B · Bold cartoon | D · Simple glyphs**.
- `<screen>-<size>.png` for title, food-street, results, kitchen (the HUD), pause, map, mycafe-decor, shop-kitchen and settings.
- Sizes: `iphone` (932x430 with the notch and home-bar safe areas), `ipad` (1180x820) and `small` (568x320), taken at 2x and saved at 1 CSS px per pixel.
- `icons-v081-b-d.png`: the icon sheets, v0.81 then B then D. Each shows every icon at 48 units on the menu background, at 48 on Soft buttons and at 96, plus the corner buttons drawn by the game's own `drawHud()`.

## The two styles
- **B · Bold cartoon**: thick dark INK outlines round chunky shapes in stronger colours, dark lines on the details and one shine. Icons on a button keep their own colours with the outline. A colour marked 'T' (a roof, a door, a Wi-Fi arc) takes the button's colour, a shade darker.
- **D · Simple glyphs**: one rounded shape in one colour, white on a coloured button and soft brown elsewhere, with details cut out in the colour behind. Coin, star, heart and trophy keep their colours, with a thin rim of their own darker shade.

## Covered (both styles)
- the corner buttons, including the new-chef badge
- the title's four buttons and sync cloud
- the results and pause tiles
- the Settings toggles (music, sound, hand) and Family Settings
- the Shop's chips and locks, the map's level circles and locks
- Food Street's stars, coins, locks and Challenge chips
- My Café's decor tiles, Save & Sync, the difficulty-lock card, the wardrobe hanger
- the Online and Kitchen Clash hearts, shield and boosts

The smaller drawings (chips, the +25% tag, the level-card badge, the Chef Level medal and tag) get one thin tinted line: flat in D, softly tinted with a small shine in B. Kitchen art keeps its old icons in both; in a kitchen only the HUD's Pause and Hint change.

## Small sizes and contrast (568x320)
- **D**: the cut-outs were made sturdier and checked: the map's 3.2-unit slits and bigger dots, the book's spine as a slit, a bigger keyhole and filament. The shop coin, shield star and gear hole read as they were. Brown `#8a5a4a` on the light Settings and Leaderboard buttons is 5.2:1 to 5.8:1 contrast.
- **B**: its dark INK outline (7 units at 48) and the 2.2-unit lines on details read at 568x320, including the book's star, the bag's coin, the keyhole, the shield star and the map's dots. On the light buttons the INK outline is about 11:1 contrast.

## Tests (this branch's index.html)
- `layout-lint.mjs`: D 111 screen checks, 0 problems, page errors []. B (`?icons=b`): 111 screen checks, 0 problems, page errors [].
- `audit7.mjs`: D and B both 0 overlaps, 0 off-screen or clipped, 0 stolen, nothing under 44 px on all 7 sizes, page errors [].
- `navigation.mjs` and `my-cafe.mjs` on the default (D): 0 problems, all tap areas OK.
- From the D build before B was added (da0acdc), still valid for D, whose code didn't change:
  - `menu-shots.mjs` (before = the working branch head): 74 tap areas, all the same size, none moved, both hands, all 3 sizes.
  - `mode-locks.mjs`, `chef-levels.mjs`, `gold-decor.mjs`, `progression.mjs`: pass.
  - `kitchen-style.mjs`: only the HUD's Pause and Hint differ; `district3` varies run to run.
