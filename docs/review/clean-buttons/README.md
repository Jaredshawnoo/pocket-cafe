# Clean buttons and icons ("Soft")

Jared: "Redesign the buttons to look better and cleaner", then "The icons and fonts as well", then he picked **A "Soft"** for buttons, labels and icons, kept **Fredoka**, and said "I just want new icons now". Phase 1 showed three directions and three fonts; the choice sheets are kept in `phase1/` (`now-`, `a-`, `b-`, `c-sheet.png`, `icons-sheet.png`, `fonts-sheet.png`). Styles B and C, the `?btn=` switch, the candidate fonts and the `?font=` switch are gone: nothing of them is in `index.html`, and `src/a_head.html` is unchanged (commit 15f1869 is reverted).

## What changed
- **Buttons** (`c_art.js`, `r_ui.js`): one soft look for every kind. A flat face with a gentle tint, a 2-unit rim one shade darker, a slim 4-unit press base and a small soft shadow. No gloss and no heavy outline. This covers `button()`, the round corner buttons (`roundBtn()`, `roundLight()`), white tabs and pills (`pill()`: a hairline edge, no stitched line), the unpicked difficulty (`offPill()`), locked plates (`lockPlate()`), the sticker book's page arrows, the map's level circles and the Shop's shop chips. A squashed button's face drops onto its base. Colours keep their meaning.
- **Labels**: every white label with a coloured outline is now bold white with a soft shadow in that colour (`btnLabel()`, from `txt()`). Titles keep their outline.
- **Icons** (`zp_icons.js`): one family. Every stroke is 2.25 units at most (at a 48-unit icon), outlines are tinted from the fill or the button behind instead of near-black, fills are a soft tint, and there is one small highlight at most. Covered:
  - the round corner buttons: Back, Home, Street, sticker book, Shop, Pause, Hint, Retry, Settings, Leaderboard, Photo albums
  - the title's four buttons; the results and pause tiles
  - coin, star, lock and heart; the trophy (its handles now use the same stroke)
  - the map icon, Wi-Fi, Save & Sync's cloud and house, the title's sync cloud
  - the Settings toggles' music note, speaker and hand; Family Settings' lock
  - the shield and boosts in Online Clash and the Kitchen Clash bar; the album and hanger
  - the difficulty "+25%" tag, the level card's bonus badge and the results card's bonus pill
- **One visual size**: the pictures on buttons go through `glyph()`. It measures each glyph's ink once and fits it to one size, centred by its ink, with small optical corrections (the play triangle sits a little right; Pause and Back are a touch smaller because they read bigger). Sizes are 50 on the 100-unit corner buttons, 40 on the card tiles and 40 on the title buttons.
- **Kitchens keep their look**: a kitchen scene (`screens.play`, which also draws Kitchen Clash's halves, the snack stand and a Café Town shift) draws with `BTN_LBL` off, so its art, outlined text and icons are untouched. Only the HUD (corner buttons and goal bar) and the cards on top change.
- **In-game HUD** (Pause/Home and Hint): they were 14 CSS px from the safe area's side and 10 from its top, against the 16 standard. They are now 16 from the side on every device (iPhone with the notch, iPad, 568x320; the HUD isn't mirrored for left hand, and both hands were tested). Their size (56, 72 and 96 CSS px) and tap areas (the same box) were already fine and are unchanged.
  - **They stay 10 from the top.** At 16, My Café's neon sign (kitchen decor, placed clear of the corner buttons) either has to move or sits under the button: my-cafe.mjs found 13 to 41 problems on phones. So that part is left as is, written down in STYLE-GUIDE 4.1.
- **"Saved on this device"** on the title first drew in the fallback system font, because only Fredoka 700 was loaded up front. Now 500, 600 and 700 are loaded (`e_screens.js`, no `a_head.html` change).
- STYLE-GUIDE section 3 has the button and icon rules (Buttons, Icons). Section 4.1 and the code map have the HUD note and `zp_icons.js`.

## Pictures
`before-*` is afec817 (v0.79 plus the family key) and `after-*` is this branch. The screens are title, play, food-street, map, mycafe-decor, shop-kitchen, results, pause, settings, kids-title and kitchen (mid-shift: Pause, Hint, the goal bar). Each comes at `-iphone` (932x430 with the notch and home-bar safe areas), `-ipad` (1180x820 with its safe areas) and `-small` (568x320), taken at 2x and saved at 1 CSS px per pixel with 256 colours.
- `hud-before-after.png`: the top of the kitchen, before then after, on iPhone, iPad and 568x320.
- `icons-before-after.png`: every icon at 48 and 96 units and the corner buttons, before (left) and after (right). The after half also has the button glyphs at one size. Single halves: `before-icons.png`, `after-icons.png`.
- `after-sheet.png`: every button kind, normal, pressed and disabled.
- Made with `node tools/test/btn-shots.mjs <html> <out> before|after iphone,ipad,small`, then `python3 tools/test/menu-png.py <out>`.

## Tests (this branch's index.html)
- `menu-shots.mjs` (before = afec817): menu tap areas OK on iPhone, iPad and 568x320, both hands, page errors []. All 74 tap areas compared are the same size, none smaller, none moved. The only tap areas that moved are the in-game Pause/Home and Hint, 2 CSS px in from the side.
- `layout-lint.mjs`: 96 screen checks, 0 problems, page errors [].
- `navigation.mjs` (165 tap areas a size, 0 problems), `my-cafe.mjs` (54 kitchens with full decor and 484 My Café tap areas a size, 0 problems), `mode-locks.mjs` (142 checks), `progression.mjs`, `savesync.mjs` and `recovery.mjs`: all pass.
- `audit7.mjs`: 0 overlaps, 0 off-screen and 0 stolen on all 7 sizes, page errors [].
- `kitchen-style.mjs` at 1000x625, 568x320, 844x390 left and 1024x768: 52 kitchen pictures. Each differs from afec817 only in the HUD band: the Pause/Home and Hint buttons and the goal bar's pill. Below the band, only `district1`/`district3` at 568x320 and `district3` at 844x390 differ, and they differ between two runs of afec817 itself (`district5`/`district7` also vary run to run): no kitchen art changed.
