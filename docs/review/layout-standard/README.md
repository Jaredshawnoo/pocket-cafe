# Layout standard: one menu layout system, applied everywhere outside the kitchens

Jared: "Look online for a proper layout for spacing and any other type of layout format. Apply those." The manager gathered the standards (8-point spacing, internal ≤ external spacing, a consistent header, Apple / Material / NN/g touch targets, a minimum readable size, grids, safe areas, one card style). They are now one written system, [STYLE-GUIDE.md section 4.1](../../../STYLE-GUIDE.md#41-menu-layout-system), with shared constants and helpers, and a test that measures it: `tools/test/layout-lint.mjs`.

No new features, colours or wording. No tap area got smaller (two moved to a second page, see below). The kitchens and the in-game HUD are unchanged, and so is the Kids title.

Pictures: `before-*` is `22ee808` (v0.78 plus the family key) and `after-*` is this branch. Each comes in three sizes: an iPhone 14 Pro Max (`-iphone`, 932x430 at 3x with the notch and home-bar safe areas), an iPad (`-ipad`, 1180x820 at 2x with its safe areas) and a small phone (`-small`, 568x320 at 2x), saved at 1 CSS px per pixel with 256 colours (`tools/test/menu-png.py`). The names match the rows of the lint's table. `lint-before.txt` and `lint-after.txt` are the full lint output on each build.

## The system in short
- **Spacing:** `SP = { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48, xxxl: 64 }`. Rows of one group are `SP.m` apart; padding inside a panel or card is 8 to 16, never more than the gap outside it.
- **Header:** `HDR = { y: 56, h: 48, top: 32, bot: 80, row2: 96 }`. Back/Home 16 CSS px inside the safe area on every menu (`zo_layout.js`). `menuTitle()`: the title pill centred at 500, same top and height everywhere. `menuCoins()`: the coin pill, 160 x 48, `SP.m` right of Back, on every screen with coins. A screen's own top-right button ends where the round corner buttons do (`hdrRight()`). The map and the Shop keep their row of choices (difficulty, tabs) in the header band, centred and slid right only far enough to clear the coins. The first row under the header starts at `HDR.row2`; a row that would run into the Back button on a phone slides right just enough (`rowLeft()`).
- **Type:** `TY = { min: 22, body: 24, label: 28, head: 32, title: 40 }`. 22 stage units is 11.3 CSS px on a 568x320 phone. Long lines wrap onto two lines (`wrapLabel()`, a balanced break) instead of shrinking.
- **Touch:** 44 CSS px floor (88 stage units tall on a 568x320 phone), 75 px goal, and (new) 8 CSS px between neighbouring tap areas on 568x320.
- **Cards and overlays:** buttons 88 tall, `SP.m` apart, one row centred on 500, `SP.xl` above the card's bottom (`centreRow()`, `cardBtnY()`).

## Lint, before and after
`node tools/test/layout-lint.mjs index.html` on the three sizes, 32 screens and overlays each (96 checks):

| | before (22ee808) | after |
|---|---|---|
| checks with problems | 77 of 96 | 0 of 96 |
| problems | 610 | 0 |
| smallest menu text on 568x320 | 4.3 CSS px (online lobby) | 11.1 px (the title), 11.3 px elsewhere |
| smallest menu tap area on 568x320 | 29.7 px (Shop tabs and pills) | 44 px |
| closest neighbouring tap areas on 568x320 | overlapping (Shop, set book, leaderboard) | 8.2 px |
| title pill top / height (iPhone, CSS px) | 15, 16, 18, 26, 34 or 43 / 38 to 41, by screen | 21 / 31 on every screen |
| coin pill | right of the title, under it, or left of the tabs, by screen | beside Back on every screen |

Known exceptions, listed by the lint and not failed (see STYLE-GUIDE 4.1): the level map's shop ribbon (52 tall) and Decor collections' ten piece tiles (87 x 108, 3 apart). Neither could get its spacing without a smaller tap area or a new layout of the map or the panel.

## What changed
| Screen | What broke the standard | Fix |
|---|---|---|
| Every menu: corner buttons | Back/Home 14 CSS px from the safe edge's side and 10 from its top. | 16 and 16 on every menu (`zo_layout.js`). The in-game HUD keeps 14/10. |
| Play (`play`) | Title pill lower than on other screens; card subtitles 9 px. | Header standard. Subtitles 22.7 stage on screen, on two lines; the cards sit in the middle of the room. |
| Food Street (`food-street`) | Coins under the title; Head Chef count ("45") 8 px; card text ("Earn 9 more", "in Pasta Palace", "45/60", "Beat level 5") 8–10 px; Challenge taps 36 px tall; cards' taps 4 px apart. | Coins beside Home; Head Chef badge on the first row; all card text TY.min; the locked plate is 172 wide and the same height on every card, with the reason on two lines ("in Dumpling Den", the longest, fits); the star count sits clear of the stitching; Challenge taps 88 tall; cards 200 apart. |
| Free Kitchen (`free-kitchen`) | Recipe book tap 41 px tall, below the header row. | The header row's top-right button, 88 tall. |
| Level map (`map`) | Coins and difficulty buttons left of the tabs in their own place; "+25%" 7.7 px, Easy/Normal/Hard 8 px; difficulty taps 41 px tall and 1 px apart; smaller corner buttons than every other menu. | Coins beside the Street button; the four settings 140/96 wide taps, 88 tall, 16 apart in the header row (an unpicked one is a plain white pill, so "Normal" isn't crossed by a stitched line); labels and "+25%" TY.min; the same corner buttons as every menu. The ribbon stays a known exception. |
| My Café (`mycafe-*`) | Title and coins at the top right; picker, tabs and panel at their own gaps; tabs 7 px apart; text down to 5.6 px ("Cherry Picnic" on Inventory tiles, "0/7 yours", spot names). | Header standard; picker row, tabs and panel `SP.m` apart; tabs 16 apart. **Decor:** themes and spots in 146-wide tiles, five spots a page with More (3 pages). **Equipment:** 300-wide tiles, three a row and six a page, name and level on one line each with SP padding. **Inventory:** a 2 x 2 grid of 254-wide tiles, the piece on one line and its set on one line; the count, page arrows, Sticker book and Photo albums in the right column. **Rewards:** every line TY.min. Decor, Equipment and Inventory use a wider panel (14 to 986). |
| Shop (`shop-*`) | No title; coins left of the tabs; tabs and shop pills 30 px tall; pills and cards touching; card text 7–10 px ("Bakes faster", "Owned", "×2"). | Coins beside Back, the four tabs centred in the header band; pills 88 tall, 16 apart; cards 3 x 2, 16 apart, as big as the room allows, name and note wrapping at TY.min; five a page with a More card when there are more than six. **Makeovers:** under the pills, SP gaps top to bottom: "Now"/"Next" and the name on one line above each picture (224 wide), what it brings, the price button and the stars under it as before. Decor tab's buttons 16 apart. |
| Decor collections (`decor-collections`) | Title and coins at the top right; shop buttons 32 px tall, 4 px apart; piece labels 8 px; nav and set buttons under 44 px. | Header standard; shop buttons 88 tall, 16 apart; piece names (shown on the left panel when picked) dropped from the tiles, prices and "Yours" TY.min; buttons 86–88 tall. |
| Set book (`decor-setbook`) | Cards 6 px apart and under the Back button on a 568x320 phone; "5/10" 8.7 px; page buttons 36 px tall. | 4 x 3 cards 16 apart from the first row, clear of Back; counts TY.min; page buttons 88 tall. "Legendary"/"Premium" tags stay TY.min at any scale. |
| Shop studio (`studio`) | Own title place; shop buttons as above; "Auto" 8 px. | Header standard, shop row as Decor collections, labels TY.min. |
| Leaderboard (`leaderboard`) | Own title place; tabs and chips 32 px tall and under the Back button; "YOUR CHEF" 9.7 px. | Header standard (trophy in the pill); tabs and chips 88 tall, 16 apart; rows 52 tall so the page buttons fit; Break tie is the header's top-right button. |
| Sticker book (`sticker-book`) | Own title place. | Header standard; the count rides in the title pill, the page dots under it. |
| 2 Players (`2-players`) | Card subtitles 9 px; "Beat a friend's score" tap 39 px tall. | As Play; 88 tall. |
| Online lobby (`online-lobby`) | Food names 4 px on the menu cards' pictures; notes 9–10 px. | The small tiles are pictures only (keys and codes keep their names, TY.min); notes TY.min. |
| Chef picker (`chef-picker`) | Leaderboard button low; "Playing" 9 px; Dress tap 43 px tall. | Header's top-right button; TY.min; 88 tall. |
| Title (`title`) | Main buttons 4 px apart; "Saved on this device" 7 px; the December gift touching Online. | 246 apart (taps 16 apart); the Save & Sync label is two lines ("Save & Sync", then the status on one line), as wide as the status and just under the chef's row, so it clears the chef; the gift 16 clear. Kids title pixel-identical. |
| Settings, Online-is-off, after-purchase, "Keep your new look?" | Different button rows; "For grown-ups", the Online notes and "Equipped" 9–10 px; buttons 7 px apart. | One card standard (centred row, 16 apart, `cardBtnY`); text TY.min, the notes wrap. |
| Level card, pause, results | "+25% coins" 8 px, goals 10 px, button labels 9 px; results' Shift report tab 37 px tall. | TY.min; square buttons 120 wide, taps 16 apart; on the results card the title keeps the level card's top padding and what's under it sits 12 higher, so the tab under the card is 88 tall and 16 clear. |
| Parent gate, Family Settings (`parent-gate`, `family-settings`) | Switches and sliders 32–34 px; keypad keys 6 px apart on a small phone. | 44 px; 8 apart. **Own commit, 6427b2d**, CSS lines only (the same lines as in v0.78). |
| Save & Sync (`sync`) | Own title place; notes 8 px; buttons 41 px tall, 3 px apart. | Header standard; TY.min; buttons 88 tall, 16 apart, still centred on the chef card. **Own commit, f0ae35b**, `src/zk_sync.js` layout lines only; it needs the layout system commit. |

Tap areas that moved rather than shrank: My Café Decor's spots 6 to 9 are on page 2 now (146 x 86 instead of 86 x 86), Inventory's items 5 to 8 are on page 2 (254 x 86 instead of 142 x 86), and Equipment's 7th and 8th tiles are on page 2 (300 x 88 instead of 206 x 88). The Shop's Decor tab cards are 6 units shorter and 34 wider than before (134 x 318 instead of 140 x 284 stage units on a small phone).

## Reported, not changed
- **In-game HUD:** the corner buttons sit 14 CSS px from the safe area's side and 10 from its top (the standard is 16); Online Clash's top bar has text from 11 to 17 stage units (5.6–8.7 CSS px on 568x320): the mode tag, "SUDDEN"/"VS" and the Rush label. Left as the brief asks.
- **Not measured by the lint** (round or computed hit areas): sticker book stickers and arrows, map nodes (102-wide circles 108 apart), Shop studio swatches (60 x 67, 61 apart). They're unchanged.
- **Save & Sync with four buttons** (a family key on the device): the note under the buttons ends about 3 px inside the 16 px margin on a 568x320 phone.

## Tests (all on this branch's `index.html`)
- `layout-lint.mjs`: 96 checks, 0 problems, page errors [] (before: 77 checks with 610 problems). It also checks that no text crosses a border or stitched line or runs over a shop picture, and that a small box holds no more than 2 lines.
- `menu-shots.mjs` (before = 22ee808, after = this branch): menu tap areas OK on iPhone, iPad and 568x320, both hands, page errors []. 82 tap areas compared: none smaller; 8 not on the first page any more (the 4 Decor spots and 4 Inventory items above, bigger on page 2).
- `navigation.mjs` (165 tap areas on each size, 0 problems), `my-cafe.mjs` (500 tap areas on each size, 0 problems), `boutique.mjs`, `gold-decor.mjs`, `mode-locks.mjs` (142 checks), `street.mjs`, `district.mjs`, `play-upgrades.mjs`, `progression.mjs`, `recovery.mjs` and `savesync.mjs`: all pass. navigation, my-cafe and play-upgrades now page through the Decor spots and the Shop's cards (`shopShow(i)`, More).
- `audit7.mjs`: 0 overlaps, 0 off-screen, 0 stolen on all 7 sizes, page errors [].
- `kitchen-style.mjs` at 1000x625, 568x320, 844x390 left and 1024x768: 52 kitchen pictures, pixel-identical to 22ee808 except `district3`/`district7` at 568x320 and `district7` at 844x390, which also differ between runs of 22ee808 itself (same area) and match it on a rerun: they vary run to run, not because of this change.
- Kids title: pixel-identical on all three sizes.
