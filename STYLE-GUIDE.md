# Pocket Café style guide

Read this before you change art, layout or game rules. It records how the game is built and how it should look and feel, so every new piece matches what's already there.

## 1. What the game is
- A cozy cooking game for one family: kids aged 1, 2 and 7, plus two adults who like a challenge.
- It runs in the browser on iPhone and iPad first, then Android. Landscape only.
- It's one self-contained HTML file. Everything is drawn on a Canvas 2D: no images, no libraries, no network.
- Food Street holds 5 shops: Pocket Café (bakery), Pizza Place, Taco Town, Pasta Palace and Burger Bar.
- Each shop has 20 levels (100 in all), plus Free Kitchen and a Chef Challenge.
- The title has 3 buttons: Play, Free Kitchen and 2 Players (Team Cook or the Kitchen Clash battle).
- Kids mode is a per-chef switch in the parent area (`PROF.list[i].kids`, read with `isKids()`). A kids chef's title shows 3 giant buttons: Snack Time (`n_snack.js`, a no-fail feeding game for ages 1-3), Play (= Free Kitchen) and Team Cook. Hints come by themselves after 6 quiet seconds and are read out loud.
  - Levels 1–15 are the main levels (`MAIN_N`).
  - Levels 16–20 are the purple Expert row (`LEVEL_N`), which opens after level 15.

## 2. Rules that never bend (kid safety)
- No ads, analytics, accounts, chat, outside links or purchases.
  - Anything for grown-ups sits behind the parent gate.
- Each chef profile saves under its own localStorage key (`profKey(id)`); chef 0 uses the original key so old saves carry over.
- Works offline. The font is built in as base64 and there are no outside requests at all.
- No dark patterns:
  - no streaks or daily-login pressure
  - no "you'll lose it" timers
  - no loot boxes
- Losing is gentle. Customers walk off with a sad face and nothing is taken away.
- Relaxed mode has no timers at all. It's for the little ones.
- Big targets (75px goal), icons over text, and colours that work for colourblind players.
  - Never use colour as the only signal; add a shape or icon.
  - Sauces use `sauceTex()` and fillings use `fillBit()` shapes.
- Every tap does something: a wiggle plus a soft sound when it can't act. No dead taps.
- Hints show only after the light bulb is tapped (Kids mode is the one exception: hints appear by themselves for little ones).
- Spoken hints use only voices that live on the device (`localService`), never a network voice. Default: on in Kids mode only. Parents can pick Always or Off.
- Apple Kids Category, Google Play Families, COPPA and Canadian privacy rules all apply. If unsure about a rule, check the official source; don't guess.

## 3. Look and feel
- **Style:** soft, round, "kawaii sticker" cartoon. Thick dark outlines, radial-glow fills, a white gloss highlight on the top-left of round things, and soft drop shadows.
- **Ink (outlines and text):** `INK = #4a2a22` (warm dark brown). Never pure black.
- **Outline widths:**
  - 3–3.5px on station sprites
  - 2–2.5px on small food
  - 4–6px on cards and buttons
- **Fills:** `glow(x, y, r, colour)` for anything round or 3D-ish, and `vgrad()` for flat panels. The highlight is `gloss(x, y, rx, ry, a)`.
- **Font:** Fredoka 500/600/700 (`FONT`), always through `txt(s, x, y, size, colour, align, weight, outline, outlineColour)`.
  - Titles: 40–46px, weight 700, with an outline.
  - Buttons: 24–46px, white text with a darker outline of the button colour.
  - Body and info: 18–28px, `INK` or `#8a5a4a`.
- **Palette:**
  - Base: cream `#fff8f0` cards, peach `#ffe3d3` map background, pink `#ff5a7a`/`#ff8fb3` headings, green `#4fcf7a` Go buttons, gold `#ffd23d` stars, coin gold `#ffcf3d`.
  - Each shop has its own `pal` in `SHOPS` (wall, wainscot, counter, awning, door).
  - Confetti: `CONFETTI`.
- **Difficulty colours:**
  - Relaxed: mint `#7fd6c2` with a leaf.
  - Easy: green `#7fcf6a` with 1 chili.
  - Normal: orange `#ffb03a` with 2 chilis.
  - Hard: red `#ff5a4a` with 3 chilis.
- **Menu pieces (`r_ui.js`):** use `pill()` for heading and info pills, `coinPill()` for the coins, `ribbon()` for banners, `menuBg()` for menu backgrounds and `stitch()` for the dashed line inside cards. HUD button size comes from `hudB()`.
- **Motion:** everything springs (`Spring`, `stS(id).kick(n)`, `bS(id).kick(n)`). Taps squash, then bounce. Respect `S().reduceMotion`: no bobbing, wobble or steam when it's on.
- **Sound:** short, soft, cheerful (`sfx.*`). Music volume is low by default.
- **Music:** one gentle pentatonic loop, played differently in each shop (`STY` in `b_core.js`).
  - Bakery: triangle.
  - Pizza: accordion-style square with tremolo.
  - Tacos: plucky saw with maracas.
  - Pasta: sine waltz with vibrato.
  - Burgers: bright square with claps.
- **Characters:** 10 round critters (`drawCritter`: bunny, bear, chick, frog, cloud, hedgehog, cat, panda, fox, penguin) with big shiny eyes and blush (`drawFace` moods: idle, happy, wow, sad, giggle, silly). Never scary. No real brands or known characters.
- **Seasons:** `season()` returns `xmas`, `halloween`, `valentine`, `spring`, `summer` or null, from the date (December; October; Feb 1–14; Mar 20–May; Jun 21–Aug) or the parent setting (`S().holiday`: auto, off or a season name; the old value `on` means Christmas).
  - Christmas (`xmas()`): snow, Santa hats, garland, candy-cane sprinkles, gingerbread cookies.
  - Other seasons: `drawSeasonFx()` (falling leaves, rising hearts, petals, bubbles), a hat for visitors (`seasonAccOf()`: witch hat, heart headband, flower crown, sun hat), a garland and two things outside the shop (`drawSeasonFront()`), and two small things on the kitchen window sill (`drawSeasonSill()`). Each season has a sticker (`seasonSticker()`).

- **Ingredients:** each topping sits in a real-life container (`PILE` in `p_items.js`, pieces in `IT`). New toppings need both a container and a matching piece in `topBit`.
- **Working plate:** `P.sel` is set whenever something is added to a plate; `selMark()` draws the gold glow and arrow.

### Food pictures (v0.30)
- Food, containers, sides, drinks and cupcakes are pictures made in Figma in the same kawaii sticker style: thick warm dark-brown outlines, soft gradients, a white gloss at the top left, no faces, no text.
- They live in `src/o_artdata.js` (WebP, base64). `src/q_art.js` draws them and falls back to the old canvas art if a picture can't load.
- To add a picture: generate a sheet on a plain background, cut it with `tools/art/cut.py`, rebuild the data with `tools/art/mkdata.py`, then use `pic()` / `picB()` in `q_art.js`.

## 4. Layout (stage coordinates)
- **Stage:** 1000×625 (`SW`, `SH`), scaled to fit (`SC`, `OX`, `OY`). Visible bounds are `VX0..VX1`, `VY0..VY1`.
  - Wide phones show more on the sides.
  - Tall iPads show more on top and bottom.
- **Kitchen:**
  - `KXf()` spreads the kitchen sideways on wide phones (up to 1.28×).
  - `L.KS` is the sprite scale that goes with it.
  - `DYf()` pushes the kitchen down on tall screens.
- **Columns:** `COL(i) = 222 + (766/7)*(i+0.5)`, i = 0..6 (fractions allowed).
- **Rows:** `ROW1 = 412` (ingredients), `ROW2 = 548` (plates and toppings). Always wrap x in `lx()` so left-hand mode mirrors it.
- **Kitchen map (both kinds of shop):**
  - Cooker (oven, grill or stove): far left, `x=112`.
  - Row 1: base, 3 choices (sauces or fillings), 2 topping bowls, then the juicer at col 6.
  - Row 2: the plate sheet (3, 4 or 5 plates, from `trayCols`/`trayScale`), then 3 topping bowls.
  - Counter, left: sprinkles and cherries in the bakery; the side and dessert stations in the new shops.
  - Counter, right: drink shelf `(814, 286)` and bin `(920, 284)`.
  - Bakery side and dessert stations sit on the top-left shelf `(68/166, 178)`.
- **Customers:** 3 spots at x 300/500/700, y 254. The order bubble sits above. The happiness face sits on the counter at y 336.
- **HUD:** pause and home top-left, hint bulb top-right, coin and goal bar top-centre `(500, ~100)`.
- **Map screen:**
  - Coin pill `(297, 95)`, difficulty buttons at y 95 (`diffBtnX`), shop-name ribbon at y 152.
  - Level nodes from `nodePos(i)`: 4 rows of 5 in a snake, scaled by `NODE_K` 0.84. Expert nodes are purple with a star cap.
  - The background takes the shop's wall colours.
- **Food Street:**
  - Shop cards via `townPos(i)` (192px apart, shop picture at 0.6).
  - Below each card: Go! at +136, Challenge at +216.
  - Rank badge at y 170.
  - `townFree` turns it into the Free Kitchen picker.
- **Cards:** `drawCard(w, h)` centred at `(500, 320)`, with the Go button at `(500, 466)`.
- **Tap targets:** registered in `targets()` / `targetsG()` with `add(id, pos, w, h, fn, dy)`. Check with the audit script on 7 screen sizes: no overlaps, nothing off-screen, 75px or more where possible.

- **Battle (Kitchen Clash):** the iPad lies flat between two players. The bottom half is player 1, the top half is player 2 drawn turned around. A bar between them (`barH()`, 62–84px) holds each player's face, 5 hearts and Rush meter, and the clock in the middle (tap it to pause). Each half crops the top 104 stage units (lamps and shelves) so the kitchen is bigger. Only offered when each half is big enough to tap (`canBattle()`: iPads, not phones).

## 4b. Layout and touch rules (v0.34)
Reuse these instead of picking new numbers. They apply to every screen.

- **Spacing scale:** 4, 8, 12, 16, 24, 32 stage units (`GAP.xs`..`GAP.xxl` in `d_game.js`). Menus use the same steps through the helpers in `r_ui.js` (`pill`, `coinPill`, `ribbon`, `hudB`).
- **Gutters:** keep controls inside the safe area (`safe.l/r/t/b`, notch and home bar) plus 8. HUD buttons sit 14 in from the safe edge.
- **Touch size:** 44 CSS px is the floor, 75 CSS px is the goal. Measure on screen (`size * SC`), never in stage units.
  - Kitchen tap zones are listed in `targets()` / `targetsG()` and passed through `growTargets()`. It grows each zone toward 75 px into empty counter without moving anything, keeps zones 8 apart (16 around the bin so it isn't hit by mistake), never past 1.4x the drawn size, and only 12 upward so the counter edge and customers stay free.
  - Known exception: on phones under about 900 px wide the 5-plate sheet is 45-62 px per plate, because the plates sit edge to edge. Everything else is 49 px or more on the smallest phone (568x320) and 48 px or more in iPad split-screen.
- **Stable positions:** stations never move when orders arrive, timers change or labels switch. Only the order bubbles move, and only sideways.
- **Order bubbles:** `bubbleLayout()` keeps neighbouring bubbles `BUB_GAP` (12) apart, inside the view and clear of HUD buttons. The tail always points at its customer.
- **Pop-ups and toasts:** never cover what the player needs next. Sticker toasts slide in at the top during play and at the bottom on the map, shop and Food Street (where the top holds pills).
- **Dragging:** the dragged dish is drawn above the finger (food 22 up, glasses 52 up) so the finger never hides it or the drop target.
- **Warnings:** never colour alone. A burning dish gets a red badge with "!", timers are rings that empty, sad faces show on the counter.
- **Wide screens:** the kitchen spreads at most 1.28x (`KXf`), the stage stays centred, and extra width is decoration.
- **Tall or split windows:** the game plays letterboxed whenever the device lies sideways (iPad split-screen, narrow desktop windows). The rotate card only shows when the device itself is upright (`devUpright()`).
- **Crowded screens:** move or shrink decoration before shrinking controls or text.

## 5. Code map (`src/`)
| file | what's in it |
|---|---|
| `a_head.html` | page head, CSS, built-in font, parent area HTML |
| `b_core.js` | save data, settings, difficulty (`DIFFS`, `D()`, `BURN()`), audio, input, springs, particles |
| `c_art.js` | drawing helpers (`rr`, `fs`, `circ`, `ell`, `glow`, `gloss`, `txt`, `sprite`, `blit`), cupcakes, critters, faces, backgrounds |
| `c2_art.js` | bakery ingredients, bowl, juicer, trays, decor, storefronts, stickers, chili and difficulty buttons |
| `d_game.js` | bakery rules: level specs, customers, cooking, serving, hints (`suggest`), bin, drag, Free Kitchen |
| `f_shops.js` | pizza/taco/pasta: `SHOPS` data, toppings art, dishes, `levelSpecG`, `genCustomersG`, taps, `suggestG`, layout `CLG` |
| `g_sides.js` | side and dessert counter stations (`SIDES`, `SIDE_OF`), their art and hints |
| `h_challenge.js` | Chef Challenge, chef ranks, sticker pages 2–3, `musicShop()` |
| `j_family.js` | family chefs (profiles): `PROF`, `switchChef`, the "Who's cooking?" screen, Chef records, Menu book, What's new card |
| `k_kids.js` | Kids mode, spoken hints (`Voice`, `hintWords`), title buttons, seasonal looks and stickers, 3-star fireworks |
| `l_battle.js` | 2 Players menu (`screens.duo`, `duoModes()`), Team Cook (`startTeam`), Kitchen Clash battle (`screens.battle`, `BATTLE`), arena rules (`applyArena`), attacks and power-ups, best of 3 |
| `m_online.js` | Online Clash: lobby (`screens.online`), the relay link (`ONLINE`, `onlineConnect`), the online battle as wrappers around `screens.play` when `P.online`; built last |

The relay server lives in `server/` (Node + `ws`, deployed to Fly.io as one machine). It only pairs two devices by a 4-food code and passes messages; it stores and logs nothing and only accepts the game's own site as origin.
| `r_ui.js` | shared menu pieces: pills, coin pill, ribbon, menu background, stitched lines, HUD button size |
| `e_screens.js` | screens: title, Food Street (`town`), map, play, results, shop, sticker book; HUD; intro cards |

Build: `python3 build.py` joins the parts into `pocket-cafe.html`. `build_site.py` adds the home-screen bits for GitHub Pages (`index.html`).

## 6. How content is added
- **New thing in a level:** levels unlock one new item each (see `UNLOCKS` for the bakery and `unlockList()` for the new shops). The level card shows a "New!" picture and name from `NEW_INFO` / `newInfo()`.
  - On a new item's level, every other customer orders it so the player practises.
- **Unlock schedule (new shops):**
  - Level 1: first choice and first topping
  - Level 2: drink
  - Levels 3–8: the remaining toppings and choices, one per level
  - Level 9: side
  - Level 12: dessert
- **Unlock schedule (bakery):**
  - Levels 1–7: strawberry, juice, chocolate, sprinkles, cookies, vanilla, cherry
  - Level 9: donuts
  - Level 12: hot cocoa
- **New topping:** add `{ id, name }` to the shop's `tops` and a `case` in `topBit()`. The 5 topping slots are full in every shop now.
- **New side or dessert:** add it to `SIDES` and `SIDE_OF`, then add a drawing in `drawSide()`. Its station sprite comes from `kind` (`cook` = toaster/fryer, `prep` = tub).
- **New shop:**
  - Add it to `SHOPS` with: choices, tops, fruit drink, palette, `mode` ('whole' = build then bake, 'fill' = cook the filling, 'base' = cook the base), cooker type and dish `draw`.
  - Then add it to `SHOP_LIST`, `SHOP_COST` and `SIDE_OF`, its storefront art, its stickers (open, first dish, champion, Free Kitchen party) and a music style in `STY`.
  - Burger Bar is the worked example: mode 'fill' on the grill, patties in `PATTY`, strawberry drink (`fruit.key 's'`).
- **Level curve:** `NCUST`, `patienceOf`, `gapOf` and `itemsOf` in `d_game.js` are shared by every shop.
- **New season:** add it to `SEASONS` and the date rule in `season()` (`b_core.js`), then give it a case in `seasonAccOf()`, `seasonAcc()`, `drawSeasonFx()`, `seasonThing()` and `drawSeasonFront()`, a sticker, and an option in the parent area's `optHoliday`.
- **Online Clash:** the host (who made the code) is the referee: it decides sudden death and the winner and sends `end`. Every message received is checked against a whitelist (`onlineMsg`) before use. For local testing, run the relay with `ALLOWED_ORIGINS=null` and set `localStorage['pocketcafe.devserver']` to its `ws://` address (`test3/online2.py` plays a whole online battle between two windows).
- **Battle:** each half is a full `P` (a Chef Challenge with `P.battle` set) with its own canvas, particles, timers and background cache. `swapIn(h)` / `swapOut(h)` (or `inHalf(h, fn)`) switch every global the kitchen code uses, so the normal kitchen code runs unchanged inside each half. Battles always use Normal (`D()` checks `BATTLE.on`). Arena twists live in `newHalf()`; attacks in `ATTACKS`/`startAttack()`; power-ups in `POWERS`/`takePower()`.
- **Difficulty:** tune only through `DIFFS` in `b_core.js`. Relaxed ignores timers. Easy, Normal and Hard scale patience, customer gap, order size, extra customers, burn time, topping odds and coins (goals scale with coins).

## 7. Testing before every push
Layout scripts (v0.34) live in the repo in `tools/test/` and run with Playwright (`NODE_PATH=/opt/node22/lib/node_modules node <script> index.html`):
- `audit7.mjs`: every kitchen tap zone on 7 sizes (SE 568x320, 667x375, 844x390 and 932x430 with notches, iPad split 590x820, iPad 1180x820, iPad Pro 1366x1024), in CSS px, both hands, Team Cook and both Kitchen Clash halves. Must show 0 overlaps, 0 off-screen and 0 stolen taps.
- `cap2.mjs`: the same seeded busy shift and every overlay, on phone, notch phone, iPad split-screen and iPad, for before/after pictures.
- `shift.mjs`: plays a real shift with real touch or mouse input, picking each tap from the hint.
- `bub.mjs`: the gaps between three customers' order bubbles.

Scripts live outside the repo, in the dev box's `test3/`:
- `campaign.py MODE PACE` (bakery) and `campaignG.py MODE PACE SHOP` play all 15 levels at 3× speed, buy upgrades and print stars, served, lost and errors.
  - Target: Normal gets 3★ on every level with 0 lost at a 0.5 s pace.
  - Hard should be beatable but busy.
- `monkey.py N`: random taps and drags on every screen. Must show 0 errors.
- `audit*.py`: tap-target overlap, size and off-screen check on 7 screen sizes.
- `battlebot.py SHOP`: a fast bot (bottom) against a slow bot (top) plays a whole battle through real taps. The fast one should win on hearts.
- `battlemonkey.py N`: random taps and drags in battles on 3 iPad sizes, every arena, through sudden death to the end card. Must show 0 errors.
- `shops.py`, `sides_shot.py`: screenshots to look at with your own eyes.

## 8. Release checklist
1. Bump the version line in `a_head.html`.
2. `python3 build.py && python3 build_site.py`.
3. Run the tests above.
4. Bump `CACHE` in `sw.js` so home-screen copies update.
5. Copy the site files into the repo and commit, with a plain message saying what players will notice.
6. Push. GitHub Pages serves `main` / root.
7. Republish the Claude artifact too. Update `ROADMAP.md`.
