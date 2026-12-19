# Pocket Café style guide

Read this before you change art, layout or game rules. It records how the game is built and how it should look and feel, so every new piece matches what's already there.

## Bakery reference

Use the original Pocket Café bakery below as the visual standard for Food Street and Café Town. Open the full image at 100% before drawing. Use real food to understand its shape and how it stacks. Use this kitchen to decide how much detail to draw.

![Original bakery at 1000 × 625 with a full shelf, three oven slots and five plates](docs/bakery-reference.png)

### What to copy from the bakery

| Look at | Apply the same rule in every shop |
|---|---|
| Eggs in the wire basket and cherries in the bowl | Draw the back rim first, then the food, then the front rim. Let the rim hide the bottom of the pile. Keep the ends inside the container. A pile may rise above its rim. |
| Flour sack, sugar jar and milk | Vary the silhouettes. Give each tall container a shoulder, lid or fold. Give short foods height with a small overlapping pile or a deeper vessel. Keep the shelf contact line fixed. |
| Chocolate chips and the finished cupcake | Use a rounded silhouette, warm dark contour, broad light area at upper left and one darker underside. Keep a few large identifying details. Leave out photographic texture, thin black hatching and tiny repeated specks. |
| Cupcake wrapper and frosting | Use a slightly elevated front view. Show the top and front together. Build from the bottom up. Every layer touches the layer underneath. Use one supporting plate. A bowl, cone stand or steamer may rest on it. |
| Mint oven and cream side appliances | Use rounded corners, a thick edge, a lighter top lip, a shaded front and a small number of readable controls. Show where food rests. Leave space for one timer per slot. |
| Window, lamps and wall shelves | Keep the background lighter and quieter than the food. Give every prop a shelf or a visible mounting point. Reserve the customer row for faces and orders. |
| Cookie on the plate, in the oven and on the ticket | Reuse the same illustration. Preserve the shape, colour and ingredient order when scaling. A player should be able to match a ticket to a dish without reading a label. |

**Shop identity** comes from the menu, cooker, wall pattern, accent colour and a few props. Keep the camera angle, lighting, controls, customer positions and shelf spacing consistent. For example, a dumpling steamer needs the egg basket's visible front edge and the oven's clear places for food. A skewer needs pieces threaded around one continuous stick with both ends visible.

### Placement rules

1. Start with `CL()` or `CLG()`. Use the positions in section 4. Keep the seven upper columns, three lower supply positions, customer spots, plate centres and drink press aligned with the bakery. The bakery's mixing bowl sits four stage units lower than an ordinary ingredient. Side appliances have their own locations.
2. In `counterItem()`, measure `foot` from the drawing origin to the **visible bottom** of the container. At rest that edge meets `p.y + 41 * L.KS`. Ignore transparent padding and the drop shadow. A tap should squash the container against the shelf without lifting it.
3. Fit artwork to each vessel's inner width and depth. Both Town modes use `drawMarketSupply()` in `town_kitchen.js`. Paint the bottom at `marketFoot`. The cached sprite places that edge at `supplyFoot`. Draw a full shelf container as one illustration with the front rim hiding the lower part of the food. Glass should show a tinted view below the rim. Let slices overlap on the board and keep the tray's front lip visible. Reuse `bakerySupplies` for shared ingredients. If an ingredient looks undersized, change the pile or vessel before changing the grid.
4. Keep the base of a plated dish at `pl.y + TRAY_BASE`. Grow toppings upward. Test the widest order on five plates with neighbouring dishes occupied. Leave a visible plate rim, selection ring and gap between portions.
5. Use `ovenSlotPos()` for cooking, drops and pickup. Fit the food to the opening, rack or grate. A blender holds the drink, a wok holds the ingredients and a grill supports the skewers. Check both two and three occupied slots. Keep timers clear of food and customer indicators.

### Compare before finishing

With Playwright and Chromium installed, run these commands from the repo root against the rebuilt `index.html`.

```sh
node tools/test/kitchen-style.mjs
node tools/test/kitchen-style.mjs kitchen-review/phone 568 320 right
node tools/test/kitchen-style.mjs kitchen-review/left 844 390 left
node tools/test/kitchen-style.mjs kitchen-review/tablet 1024 768 right
```

Open each output folder's `review.html` and select the changed shop. Compare the current bakery with the saved reference above first. The script checks shared positions and renders each kitchen with three guests, loaded cookers and five plates. It also checks the visible bottom of every Town supply against the shelf anchor with a tolerance of three sprite units. You still need to inspect shading, proportions and overlaps by eye.

- At phone size, can you tell each ingredient apart by shape? Are the shelf, cooker and plate contact points convincing? Can you see each timer and ticket?
- Play a round with empty and full plates. Watch a tap, a drag, cooking, pickup and serving. Check that the same food lands where it was aimed in both hand modes.
- Report the screens checked and any remaining differences. Keep the saved bakery image independent of routine test runs.

## 1. What the game is
- A cozy cooking game for one family: kids aged 1, 2 and 7, plus two adults who like a challenge.
- It runs in the browser on iPhone and iPad first, then Android. Landscape only.
- The browser game draws on Canvas 2D using embedded images and code-drawn art. Solo kitchens work offline.
- The first page of Food Street holds the five campaign shops. Pocket Café (bakery), Pizza Place, Taco Town, Pasta Palace and Burger Bar are the five-shop campaign. Their stars and the Food Street kitchens' all count on the Easy, Normal and Hard leaderboards (from v0.90).
- Café Town adds eight restaurants with 20 levels each (15 and an Expert row, like the first five shops). Kitchen uses the Food Street layout. Quick keeps the six-ingredient order builder.
- Each shop has 20 levels (100 in all), plus Free Kitchen and a Chef Challenge.
- The title has 4 buttons: Play, My Café, Shop and Online, plus Save & Sync (top left, beside the chef) and the Settings gear (top right).
  - Play holds Food Street, Free Kitchen and 2 Players (on this device: Team Cook, Kitchen Clash, Knockout). Online play is only under Online, so playing together on one device and over the internet stay apart.
  - My Café is for using what you own (pick a café, then Decor, Front, Chef, Kitchen, Items or Rewards). It's the one place for every look: Front is the title café's shop front and Chef what the chef wears (see Shop fronts below). To change a café's inside look: Decor shows a live preview, and its top row picks a section: **Sets** (three themed sets and Get more decor), **Colours** (walls, curtains & lamps, counter: the old Shop studio's colours, `save.rooms`) and **Pieces** (every decor spot, the rewards, More). Nothing is kept until Apply, and Reset goes back to the plain café. The Shop is for getting new things; its Decor tab's Colours button opens My Café's Colours for that café (a café not open yet still gets the studio).
  - Settings has Music, Sounds and Left hand, and the Family Settings button, which opens the parent gate.
  - Online, while a grown-up hasn't switched it on, opens a card that says so and offers "Ask a grown-up" (the parent gate).
- Kids mode is a per-chef switch in the parent area (`PROF.list[i].kids`, read with `isKids()`). A kids chef's title shows 3 giant buttons: Snack Time (`n_snack.js`, a no-fail feeding game for ages 1-3), Free Kitchen and Team Cook. Hints come by themselves after 6 quiet seconds and are read out loud.
  - Levels 1–15 are the main levels (`MAIN_N`).
  - Levels 16–20 are the purple Expert row (`LEVEL_N`), which opens after level 15.

## 2. Rules that never bend (kid safety)
- No ads, analytics, accounts, chat, outside links or purchases.
  - Anything for grown-ups sits behind the parent gate.
- Each chef profile saves under its own localStorage key (`profKey(id)`); chef 0 uses the original key so old saves carry over.
- Works offline. The font is built in as base64. Online Clash and global scores each require a parent switch.
- No dark patterns:
  - no streaks or daily-login pressure (daily and weekly goals never break, never count down, and pay a finished goal even when it isn't collected in time)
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
- **Style:** soft, round, "kawaii sticker" cartoon. Thick dark outlines, radial-glow fills, a white gloss highlight on the top-left of round things, and soft drop shadows. That is the art (food, critters, kitchens). Buttons and icons are cleaner: see Buttons and Icons below.
- **Ink (outlines and text):** `INK = #4a2a22` (warm dark brown). Never pure black.
- **Outline widths:**
  - 3–3.5px on station sprites
  - 2–2.5px on small food
  - 4–6px on cards and panels
  - Buttons and icons have their own, thinner rules (below).
- **Fills:** `glow(x, y, r, colour)` for anything round or 3D-ish, and `vgrad()` for flat panels. The highlight is `gloss(x, y, rx, ry, a)`.
- **Font:** Fredoka 500/600/700 (`FONT`), always through `txt(s, x, y, size, colour, align, weight, outline, outlineColour)`.
  - Titles: 40–46px, weight 700, with an outline.
  - Buttons: 24–46px, bold white text with a soft shadow in the button's dark shade, no thick outline (see Buttons).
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
- **Buttons (the "Soft" look, v0.80):** every button draws through one helper, so no screen has its own button look.
  - `button(x, y, w, h, colour)` in `c_art.js`: a flat face with a gentle top-to-bottom tint (+16% to -3%), a 2-unit rim one shade darker (-20%), a slim 4-unit press base (-22%) and a small soft shadow. No gloss strip, no dark outline. The face sits 2 units above the centre, so labels go at `y - 4`. Use it for every coloured button: title buttons, menu buttons (`cafeButton`), card tiles, selected tabs and chips, the picked difficulty, page arrows, grey "can't" buttons and Kids mode's big buttons.
  - Pressed: a squashed button (`cafeButton`, the title's big buttons) sets `BTN_DOWN`, and the face drops onto its base (1.5 units left).
  - Round corner buttons: `roundBtn(r, colour)` (Back, Home, Street, Pause, Hint, sticker book, Shop) and `roundLight(r)` (Settings, Leaderboard, Photo albums). The same tint, rim and shadow.
  - `pill()`: white tabs, title and coin pills and the goal bar. A soft fill with a 1.5-unit hairline edge and a soft shadow, no stitched line.
  - Panels' soft shadows: on menus use `softShadow(x, y, w, h, r, blur, drop, alpha, lw)` before `rr(...); fs(...)` in place of `shadowOn()` ... `shadowOff()` around the panel. It paints the shadow once and reuses it; a live blur on a big panel is the slowest thing a menu frame can do (Safari's canvas worst of all). Keep `shadowOn` for see-through fills and for art drawn once into a cached layer.
  - A see-through panel passes its fill's opacity as the last argument (`softShadow(..., lw, 0.6)` for a 60% fill), so its shadow stays as light as a live one. A room preview (`roomPreview`, u_studio.js) is the café's real kitchen (Jared, Dec 19: "Be sure the upgrades are added to the previews"): `kitchenShot` draws it with the kitchen's own draw code (`screens.play.draw`, top bar left out) at the level the chef plays next, with the kitchen equipment and play upgrades they own and the decor being tried, on the stage from x -250 to 1250 (the preview box's shape, as a wide phone shows it), into a picture painted once per look, then puts every global back (`P`, `screenName`, the view edges). `KSHOT` makes `bgLayer` draw straight in meanwhile. It's a still picture: no swaying lamps or luxe glints. `go()` lets the copies go on every screen change. Menus have soft-shadow budgets of 0 in `tools/test/smooth.mjs`, so a new live `shadowOn()` panel fails it.
  - `offPill()` for an unpicked choice beside a picked `button()`, `lockPlate()` for the grey plate on a locked card.
  - Colours keep their meaning: green go (`#4fcf7a`), yellow buy (`#ffc23d`), pink (`#ff8fb3`), purple (`#c3a2f2`/`#9a6ad8`), mint tabs (`#7fd6c2`), grey when you can't (`#e0d4cc`, `#cdbfb8`), and the difficulty colours.
  - Labels: draw them as before, white with an outline colour (`txt(..., true, dark)` or `fittedLabel(..., dark)`). `txt()` turns every white label with a coloured outline into `btnLabel()`: bold white with a soft shadow in that dark shade. Other outlined text (titles such as "Paused") keeps its outline.
  - Kitchen scenes keep their look (bakery reference): `screens.play`, the snack stand and a Café Town shift draw with `BTN_LBL` off. Only the HUD (corner buttons, goal bar) and the cards on top follow the button style.
- **Icons: "Simple glyphs"** (Jared's pick, icons v2, Dec 17 2026). One family for every UI icon (not food, dishes or kitchen art), in `zp_icons.js`.
  - Each icon is one simple, rounded shape in one colour: **white on a coloured button**, **soft brown `#8a5a4a`** anywhere else and on the light Settings and Leaderboard buttons. No outlines, no gradients, no shine.
  - Details are cut-outs in the colour behind the icon (the button's colour, or cream off a button): the book's star, the bag's coin, the keyhole, the shield's star, the gear's hole, the map's slits and dots, the door. Keep cut-outs at least 3 units wide (or 2.8 units of radius) in the 48-unit box, so they still read on a 568x320 phone.
  - **Coin, star, heart and trophy keep their colours**: flat fills with a thin 2.2-unit rim of their own darker shade, so they read on yellow and orange buttons too. A missing star or heart is the same shape in pale `#e8ddd5` / `#f1e2e6`.
  - Shapes live in `ICON_GEO`: parts in a 48-unit box centred on (0, 0) (`main` shapes, `detail` cut-outs, `line` strokes with round caps, `cut` lines drawn as cut-outs). `iconPaint(id)` paints one and `iconAt(id, x, y, box)` sizes it. The old functions (coinIcon, starIcon, lockIcon, heartIcon, trophyIcon, mapIcon, bookIcon, homeIcon, shopIcon, playIcon, retryIcon, wifiIcon, cloudIcon, deviceIcon, shieldIcon, albumIcon, hangerIcon, navCloud) keep their signatures and draw these. A new icon is a new `ICON_GEO` entry.
  - "On a button" means `ICON_TINT` is set: `glyph(id, x, y, box, colour)`, `soft(fn, colour)` and the corner buttons set it. Draw a lone icon on a coloured shape inside `soft(() => ..., colour)` so it turns white with cut-outs in that colour.
  - Pictures on buttons go through `glyph()`. It measures each glyph's ink once and fits it to one visual size, centred by its ink (`GLYPH_K`/`GLYPH_NUDGE` for shapes the eye reads as bigger or off-centre; the play triangle sits a little right). Sizes: `HUD_GLYPH` 50 on the 100-unit corner buttons, `CARD_GLYPH` 40 on the pause and results tiles, `TITLE_GLYPH` 40 on the title's four buttons, 38 on the Settings toggles (music, sound, hand).
  - Small drawings that aren't `ICON_GEO` icons (chips, map circles, the +25% tag, the level-card badge, the Chef Level medal) draw inside `iconic()`/`soft()`: one thin stroke (at most `ICON_LW`, 2.25) tinted from the fill instead of near-black, flat fills (`glow()` is flat) and no shine (`gloss()` draws nothing).
  - Kitchen scenes (`BTN_LBL` off) keep their old icons: locks on stations, the goal bar's coin. Only the HUD's Pause and Hint are glyphs.
  - Badges (the red dot and "!") stay outside the glyph box, top right. The new-chef badge is a white disc with the plus cut out.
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
- **Seasons:** `season()` returns `xmas`, `newyear`, `halloween`, `valentine`, `spring`, `summer` or null, from the date (December; Jan 1–7; October; Feb 1–14; Mar 20–May; Jun 21–Aug) or the parent setting (`S().holiday`: auto, off or a season name; the old value `on` means Christmas). Every dated thing reads the device clock through `clockNow()` (`b_core.js`), which tests replace to move the date.
  - New Year (`zh_newyear.js`): on Dec 31 the Christmas look gets a "Party at midnight!" ribbon (whole hours, never a ticking timer) and fireworks after dark (6 pm to 6 am). Jan 1–7 is the `newyear` look: a "Happy New Year <year>!" ribbon, bunting and balloons on the title, confetti on the title and Food Street, fireworks after dark. Kitchens only swap the Christmas garland for party bunting. From Dec 31 to Jan 14, three shifts win the party garland (My Café, `save.party`, shown per café with the `MY_PARTY` bit) and the Happy New Year sticker, which the Diamond set leaves out. Reduce motion keeps the fireworks still.
  - Christmas (`xmas()`): snow, Santa hats, garland, candy-cane sprinkles.
  - Other seasons: `drawSeasonFx()` (falling leaves, rising hearts, petals, bubbles), a hat for visitors (`seasonAccOf()`: witch hat, heart headband, flower crown, sun hat), a garland and two things outside the shop (`drawSeasonFront()`), and two small things on the kitchen window sill (`drawSeasonSill()`). Each season has a sticker (`seasonSticker()`).

- **Ingredients:** each topping sits in a real-life container (`PILE` in `p_items.js`, pieces in `IT`). New toppings need both a container and a matching piece in `topBit`.
- **Working plate:** `P.sel` is set whenever something is added to a plate; `selMark()` draws a gold ring and glow.

- **Cupcakes** use a shared `drawIcing` for the animation, final plate, order and menu. Each tap adds a whole swirl. Sprinkles and cherries follow the current number of layers.
- **Sides** use a toaster or glass display case. Keep the item in view as the progress ring turns into a serving count.

### Food pictures (v0.30)
- Food, containers, sides, drinks and cupcakes are pictures made in Figma in the same kawaii sticker style: thick warm dark-brown outlines, soft gradients, a white gloss at the top left, no faces, no text.
- They live in `src/o_artdata.js` (WebP, base64). `src/q_art.js` draws them and falls back to the old canvas art if a picture can't load.
- Café Town uses the same loader for `src/town_food.js` and `src/town_supplies.js`. Match new illustrations to the original Food Street examples in the [Town art guide](tools/art/illustrated-town.md). Keep toppings separate for dishes. Use `smallCuts` when a single bite fits better than the entire pile shown on the ticket.
- To add a picture: generate a sheet on a plain background, cut it with `tools/art/cut.py`, rebuild the data with `tools/art/mkdata.py`, then use `pic()` / `picB()` in `q_art.js`.
- **Order topping labels:** each topping under an order is a cream round label with one sticker piece on it (`orderParts` / `drawPart` in `d_game.js`). A new topping needs a single-piece picture (`pc_<top>`) that reads at 26px; a burger-style layer picture won't do (see `LABEL_PIC` and `tools/art/cut_slices.py`).

### Character pictures (v0.87)
- The animals are pictures too (Jared, Dec 17 2026: the Figma pictures in the game "look way better" than the drawn ones). They use the same embed-and-load path as the food: data in a generated JS file, built into `index.html`, so the game stays offline.
- **Sources:** `src/art/characters/*.webp`, cut out and see-through:
  - `chef-<kind>`: a chef for each of the 10 kinds
  - `chefb-<kind>`: the same chef without the toque. Since Dec 18 every chef is drawn from this one picture, with the toque painted on like any other hat ([painted wardrobe](#painted-wardrobe)); `chef-<kind>` is kept only as a fallback.
  - `<kind>-happy|wait|upset`: each customer in three moods
  - `biscuit`: the puppy
  - The Figma sheets are in `docs/review/figma-characters/sheets`.
- **Build:** `build.py` runs `tools/charpics.py` when a picture is newer than `src/o_charpics.js` (needs Pillow). It resizes the pictures (chefs 420 px tall, customers 360, Biscuit 300) and saves them as WebP q80 in base64 (`CHAR_SRC`).
- **One look per kind:** the second fur colour (`KINDS` cols) no longer shows. Old saves with it load fine and show the picture.
- **Points (`CHAR_ANCH` / `CH_PIC_ANCHOR`):** each picture's head centre and width, top of head, chin and right hand, measured by hand, and its two eyes, found by their dark colour. They are in the `HEAD`, `HAND` and `EYES` tables in `tools/charpics.py`; a new picture needs its row in each.
- **Fit table (`FIT` in `tools/charpics.py`):** where each wardrobe piece sits on each picture, fitted by eye per character (Jared, Dec 17: "redo them all by character"). As fractions of the picture: `seat` (the two points where a hat's band meets the head's outline, above the brows; its middle, length and slope give the hat's place, width and tilt), `top` (the top of the skull under tufts, spines and fluff), `ears` (the sides of the head at ear height; under the ears for animals with ears on top), optional `arc` (the top of a headband's arc where it isn't the skull's top, the frog's eyes) and `hat` (a size factor, the frog), `clip` (x, y, angle), `cheeks`, `pin` (the neckerchief's knot) and `grip` (x, y, angle, paw radius). Toque chefs (`chef-<kind>`) need only clip, cheeks, pin and grip; guests only seat, top and ears; anything missing is made from `HEAD`, `HAND` and `EYES`. `chPicHead()` gives them in stage units (`fit`).
- **Fitting a new picture:** draw its grid overlay (the picture with lines every 2.5% across and 1.25% down), read off each point, add its `FIT` row, run `tools/charpics.py`, then run `tools/test/fit-sheets.mjs` and look at every piece on it, cropped and zoomed (`docs/review/fit-check/`); move a point and look again until each piece looks worn by that character.
- **Drawing (`drawCritter` in `zr_chars.js`; `drawPuppy` there too, and `dressedChef` in `s_extras.js` shows the chef picture):**
  - **Which picture:** the chef picture for a chef. Otherwise by mood: happy, giggle, wow and silly use happy; waiting and eating use wait; upset uses upset.
  - **At the counter:** kitchen guests show head and chest above the counter edge, with the head at the old critter's size.
  - **Standing:** cards, pickers, walkers and `dressedChef` fill the old box, from the top of the head at y − r to the feet at y + 1.45r.
  - **Small avatars (r ≤ 30):** head and shoulders.
  - **Speed:** each picture is drawn once per size into the character canvas pool and copied each frame, never resized every frame. Kitchens draw them with no `shadowBlur`.
  - **Overlays:** the critic's marks and the star guest's crown go at the head. Wardrobe pieces hang off `chPicHead()`.
- **A new character or mood:**
  - Generate it in Figma in the same style: thick warm-brown outlines, soft shading, big brown eyes with one highlight, rosy cheeks, brown shoes. Any floor oval under the feet comes off when it's built (`tools/charpics.py` unfloor); a screen that wants a shadow draws its own.
  - Cut it out, add it to `src/art/characters` and add its `HEAD` and `HAND` rows.
  - Check it with `tools/test/btn-shots.mjs` and `kitchen-style.mjs`.

## 4. Layout (stage coordinates)
- **Stage:** 1000×625 (`SW`, `SH`), scaled to fit (`SC`, `OX`, `OY`). Visible bounds are `VX0..VX1`, `VY0..VY1`.
  - Wide phones show more on the sides.
  - Tall iPads show more on top and bottom.
- **Kitchen:**
  - `KXf()` spreads the kitchen sideways on wide phones (up to 1.28×).
  - `L.KS` is the sprite scale that goes with it.
  - `DYf()` pushes the kitchen down on tall screens.
  - Use `counterItem` to anchor each sprite to its board at the bottom of the artwork. Tap animations should keep that edge fixed.
  - `trayY` aligns the baking sheet with the lower shelf. Draw and hit-test plates using `L.trays`.
  - Burger layers use culinary order and the visible height of each filling in `BURGER_LAYERS`. Keep ticket matching independent of the drawing order.
- **Columns:** `COL(i) = 222 + (766/7)*(i+0.5)`, i = 0..6 (fractions allowed).
- **Rows:** `ROW1 = 412` (ingredients), `ROW2 = 556` (plates and toppings). Always wrap x in `lx()` so left-hand mode mirrors it.
- **Kitchen map (both kinds of shop):**
  - Cooker (oven, grill or stove): far left, `x=112`.
  - Row 1: base, 3 choices (sauces or fillings), 2 topping bowls, then the juicer at col 6.
  - Row 2: the plate sheet (3, 4 or 5 plates, from `trayCols`/`trayScale`), then 3 topping bowls.
  - Counter, left: sprinkles and cherries in the bakery; the side and dessert stations in the new shops.
  - Counter, right: drink shelf `(814, 286)` and bin `(920, 284)`.
  - Bakery side and dessert stations sit on the top-left shelf `(58/156, 178)`.
- **Customers:** 3 spots at x 300/500/700, y 254. The order bubble sits above. The happiness face sits on the counter at y 336.
- **HUD:** pause or home at top left, hints at top right and the goal bar at `(500, 37)`. Keep order bubbles inside each seat’s column. Use the same `bubbleLayout` for serving animations and order detail taps. Match the ingredient pictures on the detail card to the counter. Keep the card above the patience faces and clear of stations.
- **Map screen:**
  - The difficulty buttons sit in the header row at `headerY` (= `HDR.y`, 56); the coins use `menuCoins()` (see 4.1). The shop ribbon uses `sectionY` (134). Use these coordinates for taps too.
  - Level nodes from `nodePos(i)`: 4 rows of 5 in a snake, scaled by `NODE_K` 0.75. Expert nodes are purple with a star cap.
  - The background takes the shop's wall colours.
- **Food Street:**
  - One strip of cards, 200 units apart (`STREET_STEP`, so the 184-wide tap areas keep 16 between them), that you swipe sideways: the five campaign shops, then the eight town kitchens (`streetIds()`). Kids mode and Free Kitchen show only the five. Keep the shop picture at 0.6.
  - No pager bar (Jared, Dec 16): you only swipe, and the next page's cards peek in at the edge. A tap only counts when the finger lifts without sliding the strip. Each page holds as many whole cards as fit (5 on most screens, 6 on wide phones).
  - Place Go! at +136 and Challenge or Quick play at +216.
  - Share the bakery map background, ribbon and nodes. Fit ten Café Town levels into two rows. Stars belong under the Kitchen nodes and check marks belong under Quick wins. Use the same menu cards in every shop.
  - Rank badge on the first row under the header (`HDR.row2 + 29`).
  - `townFree` turns it into the Free Kitchen picker.
- **Cards:** `drawCard(w, h)` centred at `(500, 320)`, with the Go button at `(500, 466)`.
- **Tap targets:** registered in `targets()` / `targetsG()` with `add(id, pos, w, h, fn, dy)`. Check with the audit script on 7 screen sizes: no overlaps, nothing off-screen, 75px or more where possible.
- **Touch rules (v0.38):**
  - Measure on screen (`size * SC`), never in stage units. 44 CSS px is the floor, 75 px the goal.
  - `growTargets()` (in `d_game.js`) grows every kitchen tap area toward 75 px into empty counter without moving anything. Areas stay 8 apart (16 around the bin), never pass 1.4x the drawn size and grow up by at most 12. Hint rings use the drawn box (`vx/vy/vw/vh`).
  - Plates are at least as wide as the gap between plate centres, so a 5-plate sheet has no dead gaps.
  - The cooker is split into equal columns, one per slot (`hitCookerSlot()`). Tapping a slot that is still cooking takes the nearest ready portion (`nearestReady()`), so a near miss never does nothing.
  - Spacing scale: 4, 8, 12, 16, 24, 32 (`GAP`).
  - Known exceptions on a 568x320 phone: cooker slot columns are 35 px, 5-plate sheet plates are 45 px.
- **Split-screen:** the game plays letterboxed whenever the device lies sideways, even if the window is taller than wide (iPad split-screen). The rotate card only shows when the device is upright (`devUpright()`, which reads `window.REAL_SCREEN` because the game's own `screen()` hides `window.screen`). Kitchen Clash also needs the middle bar to fit (`W >= 904 * barH() / 77`), otherwise it asks for the full screen.

- **Battle (Kitchen Clash):** the iPad lies flat between two players. The bottom half is player 1, the top half is player 2 drawn turned around. A bar between them (`barH()`, 62–84px) holds each player's face, 5 hearts and Rush meter, and the clock in the middle (tap it to pause). Each half crops the top 46 stage units (`battleTop`) so the kitchen is bigger. Only offered when each half is big enough to tap (`canBattle()`: iPads, not phones).

## 4.1 Menu layout system

One set of numbers for every screen outside the kitchens (Jared, Dec 17 2026: "look online for a proper layout for spacing ... apply those"). Constants are in `b_core.js`, helpers in `r_ui.js`. `tools/test/layout-lint.mjs` measures all of it on an iPhone 14 Pro Max (932x430 with its safe areas), an iPad (1180x820) and a 568x320 phone, and must pass. The kitchens and the in-game HUD are not part of it (bakery reference).

**Spacing: an 8-point scale** (spec.fm 8-pt grid, Material spacing, Atlassian spacing). `SP = { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48, xxxl: 64 }` in stage units. Gaps, padding and sizes come from it; 4 only for fine steps. No one-off 13, 22 or 27 for spacing.
- **Internal ≤ external, proximity** (NN/g, Gestalt proximity). Padding inside a panel or card (8–16) is never bigger than the gap between groups (16). Rows of one group sit `SP.m` apart. A drawn button keeps at least `SP.s` from its panel's border and from the next button, and a round corner button never covers a panel (layout-lint checks all three).

**The header** (Unity mobile UI: "be consistent"). Every menu, the same way (`HDR = { y: 56, h: 48, top: 32, bot: 80, row2: 96 }`):
- Back/Home top left, `HUD_M` = 16 CSS px inside the safe area at the sides (`zo_layout.js`). Top-right round buttons end 16 inside the right edge, 12 apart.
- **One centre line** (Dec 17): on every menu with a header row, the corner buttons, the title pill and the coin pill share one centre line (`hdrFit()` in `zo_layout.js`). The header row stays at `HDR.y`. On tablets, where the header row sits lower, the buttons come down to it at full size. On phones the drawn button gets smaller (never under 40 px) and may come up to `SP.s` (8) px from the top of the safe area. Its tap area keeps its full size (44 px or more), centred on it and inside the safe area, so no tap gets smaller. The coin pill sits `SP.m` from the drawn button (`backBox().face`); rows keep clear of the tap area (`backBox().b`). The title, the Kids title and the in-game HUD keep their own places. `layout-lint.mjs` checks the line on every menu, and on 8 screens, both hands and Kids mode. In a kitchen (Pause/Home and Hint) they sit 16 from the side and 10 from the top: My Café's neon sign is placed clear of them, so a lower button would move kitchen art.
- `menuTitle(label, col, icon, extra)`: the title pill centred at x 500, top `HDR.top`, height `HDR.h`, width fitted to the label (256 to `HDR.titleMax` 384), text `TY.head`.
- `menuCoins()`: the coin pill, 160 x 48, `SP.m` right of the Back button (`hdrCoinX()`), on every screen that shows coins.
- A screen's own top-right button (Recipe book, Break tie, Leaderboard) ends at `hdrRight()`, in the header row.
- The map and the Shop put their row of choices (difficulty, tabs) in the header band instead of a title, centred at 500 and slid right only far enough to clear the coins (`diffLeft()`, `shopTabX()`).
- The first row under the header starts at `HDR.row2` (`SP.m` below). A row that reaches the Back button's height on a phone uses `rowLeft(w, top)`: centred, slid right only far enough to keep `SP.m` from it.

**Type scale** (Apple: about 11 pt is the smallest readable size). `TY = { min: 22, body: 24, label: 28, head: 32, title: 40 }`. `TY.min` is 11.3 CSS px on a 568x320 phone; no menu text is smaller on screen. When text doesn't fit, `wrapLabel()` / `wrapLines()` wrap it onto two lines (a balanced break, after a full stop when it can) instead of shrinking. Text drawn inside a scaled card uses `TY.min / scale`. Painted shop signs inside pictures are art, not text.

**Touch targets** (Apple 44 pt, Material 48 dp with 8 dp between, NN/g: children need bigger). Measured on screen:
- 44 CSS px floor, 75 px goal (as before). On a 568x320 phone 44 px is 86 stage units, so menu tap areas are 86–88 tall.
- **New:** at least 8 CSS px (16 stage units) between neighbouring tap areas on 568x320.
- Kids mode's buttons stay as they were. No tap area got smaller in this pass.

**Grids.** Equal gutters (`SP.m`), a short last row centred, cards of one kind the same size on every tab. A list too long for the room scrolls where kids browse (the wardrobe, and every Shop tab since Dec 19), or pages inside My Café's small panel: five and a More tile (Decor spots); Kitchen (Equipment) shows six a page (300-wide tiles) and Items (Inventory) four (2 x 2, 254-wide tiles).
- **Text in its box:** a name is one line and its note one line (two at most in a small tile or label); no text crosses a border or the stitched line inside it, and no text runs over a shop picture. Make the tile wider rather than wrap a third line.

**Safe areas** (Apple HIG). Text, drawn buttons and panels keep 16 CSS px inside the safe area; invisible tap padding only has to stay inside it. Panels are centred on x 500 (the middle of the safe area) with equal side margins.

**Cards and overlays.** `drawCard(w, h)` centred at (500, 320). Buttons 88 tall, `SP.m` apart, one row centred on 500 (`centreRow()`), `SP.xl` above the card's bottom (`cardBtnY(h)`). The pause and results cards' square buttons are 120 wide with 128-wide tap areas (`CARD_SQ`). The parent gate's keys are 8 apart; Family Settings' switches and sliders are 44 tall.

**Rows, columns and centring** (layout audit, Dec 17: Jared kept finding things on his iPhone that the lint passed). Measured on the buttons drawn with `button()` and `offPill()`:
- Buttons side by side in a row, or stacked in a column of one width, are drawn the same height (Goals had 80 beside 52).
- Three or more like buttons (one height, one width) in a row are evenly spaced; a wider button starts another group, which may sit a gutter apart.
- A button that sits mostly on a panel stays inside it (the leaderboard's Next poked through the border).
- A row of three or more right above panels is centred over them: equal inset or overhang each side. A row that would reach the Back button on a phone uses `rowFit(n, w, gap, top, minC)` in `r_ui.js`: it stays centred and its cells narrow (never under `minC`, where text would drop under 11 px) instead of sliding right like `rowLeft()`.
- Every menu draws its title with `menuTitle()` so it is on the header line; a screen's own pill beside it (the album's dish count) sits on the same line.
- The HTML cards keep `max(8px, safe area)` from the screen's edges.

**Known exceptions** (listed by the lint, not failed):
- The level map's shop ribbon (tap 52 tall): the 4 x 5 level map has no room for an 88-tall tap there without moving the node map; its nodes (102-wide circles, 108 apart) are the same.
- Decor collections' ten piece tiles (87 x 108, 90 apart): 16 between them needs about 50 more units than the panel has without making them smaller.
- The studio's row findings (another builder's, Dec 17): listed as `(scope*)`.
- Not measured by the lint (round or computed hit areas): sticker book stickers and page arrows, map nodes, Shop studio swatches.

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
| `m_online.js` | Online Clash: lobby (`screens.online`; codes are 4 numbers, `numTile`, the 1-0 keypad `numX`/`numY`), the relay link (`ONLINE`, `onlineConnect`), the online battle as wrappers around `screens.play` when `P.online` |
| `t_board.js` | World leaderboard ("Chef ####" until a name is approved), the chef's username card (`unameCard`, opened from the chef screen only) and the grown-up's approval in Family Settings (`nameRow`), per-chef opt-in and tie search. The name filter is `server/names.js` (`NAMES`), built in by `build.py` |
| `u_studio.js` | `cleanRoom`, `shopRoom`, `roomPreview` (cosmetic snapshots and guest previews) and the Shop studio screen, now only for a café not open yet; the colours are chosen in My Café's Decor, Colours |
| `v_boutique.js` | Coin catalogue, collection artwork, placements, completion clocks and savings goals |
| `zh_newyear.js` | New Year: the Dec 31 ribbon and fireworks, the `newyear` look (title, Food Street confetti, kitchen bunting), the party balloons and card (`screens.newyear`), 3 shifts for the party garland and sticker (`nyShift`) |
| `zk_nav.js` | Finding your way: the title's four places, Save & Sync, Settings card, Play (`screens.playhub`), My Café (`screens.mycafe`, tabs in `MYCAFE_TABS`), the "are you sure?" card before buying (`askBuy`; there's no card after buying), the next goal on the results card |
| `zp_account.js` | Grown-up accounts: the first-open welcome (`screens.welcome`, brand-new installs only), the account card (`acctCard(mode)`), sign-in sync of every chef (`acctSyncAll`), the Account page on Save & Sync |
| `zl_mycafe.js` | My Café phase 3: live preview drafts (`myDeco`, `draftOf`, `applyLook`), themed sets (`MY_THEMES`), Inventory filters and seen pieces (`save.seen`), the Rewards tab, and the mastery rewards (`save.mycafe[shop]`: clean rushes, recipes served, earned and shown bits), the neon sign (`myNeonBox`, `neonBoard`) and plate set (`plateTrim`) |
| `zo_layout.js` | the menu layout system's corner buttons: they sit `HUD_M` (16) CSS px inside the safe area; the in-game HUD sits 16 from the side and 10 from the top; the Kids title keeps 14/10 |
| `zp_icons.js` | icons (STYLE-GUIDE 3, Simple glyphs): `ICON_GEO` shapes and `iconPaint()`, the old icon functions drawing them, `glyph()` fitting button pictures to one size, `iconic()`/`soft()` for the small drawings; the kitchen scenes that keep their look |
| `zn_modelocks.js` | each difficulty is its own run: the once-per-setting card ("Hard has its own levels!", `save.modeTip`) when a chef switches to a setting where levels lock; the rule itself is `unlocked()` in `e_screens.js` |
| `zp_levels.js` | Chef Level: the level-up card (`lvCheck`, `drawLvCard`, once per level, on menus only) and the level ring and tag on the title's chef button; the level curve itself is `LV_STARS` in `h_challenge.js` |
| `zq_goals.js` | Daily and weekly goals: picked by date and chef and kept in the save (`save.goals`, Kids mode `save.goalsK`), only goals the chef can do (`goalCan`), progress from the chef's own shifts (`goalBump`), Collect on `screens.goals` (the round button under the title's gear), a finished goal left uncollected is paid at the rollover, "Goal done!" notes only on the results card or a menu. Rewards are sized in `docs/review/daily-goals/README.md`; Chef Level stays stars only |
| `zt_studio.js` | Player chef art, head shape, ear openings, grips, glasses and fabric bows. |
| `zs_wardrobe.js` | Chef wardrobe: the item table (`WARD`: slot, price, unlock), owning and buying (`save.ward`, `wardBuy`), the look on the profile (`lookOf`, `lookFields`; the old hat number maps across), art placed from the pictures' points (`chPicHead`, `picAnchors`, `drawChefLook`, `drawChefIn`, `dressedChef`, `chefHead`, the kitchens' cached `chefFace`, `wardCard`; guests' `acc` on their pictures), the wardrobe grid shared by `screens.wardrobe` and the Shop's Chef tab (`shopTab` 4), and the chef screen's panel (Chef Level, Change name, Dress up) |
| `zu_koonline.js` | Online Knockout: party rooms of 2 to 10 chefs over the relay (`partyHost`, `partyLeave`, `koOnlineGo`, the host's `koHostResolve`), the party lobby on the Online screen (`PT_FACE`, `PT_SHOPS`, `PT_GO`), and the watch and "host left" cards |
| `zv_mastery.js` | Mastery: crown days (`save.crown[shop]` bits; Normal or Hard, 3 stars, no guest lost, nothing burnt), mastered shops (`mastered`: 3 timed stars on all 20 levels, never Relaxed), the gold trophy on the kitchen shelf (`masterTrophy`, `masterShelf`, `masterWallKey`), the Master pill (`masterPill` in `e_screens.js`) and four stickers kept out of Diamond |
| `zw_decor.js` | Premium look for the everyday decor sets: grades (`decorRank`, `DECOR_RANKS`, `gradeTag`, `gradeTagW`; the set page in v_boutique.js draws the grade's tag, count, frame and tile rims), the brass and tassel helpers (`dpBrass`, `dpMedal`, `dpTassel`), the redrawn pieces (`DECOR_PLUS` by slot), the wallpaper pattern (`dpWallPattern`) wrappers on `pieceArt`, `boutiqueWall` and `boutiqueCounter` that leave the LUXE sets alone, and the set-complete card and grade stickers (`gradeCheck`, `gradeGem`) |
| `zy_fronts.js` | Shop fronts: the title café's collection (35 sets x ten pieces and a Crest, `FRONT_PIECES`, `frontCost`, `save.fstock` bit masks, `save.front` eleven set ids, `frontFitted`, `frontLook`, `frontSig`), the piece art in storefront units (`fAwning` … `fCrest`, `F_DRAW`), wrappers that give `drawStorefront`, `signSprite` and `storeMini` a front (none: the café exactly as before), `screens.fronts` (laid out like the decor set page, with its book), the title tap, and My Café's Front and Chef tabs (`frontTab`, `chefTab`, `cycleFront`, `plainFront`) |
| `zz_story.js` | Story mode: Grandma's lost recipe book. `STORY` (10 chapters: shop, host critter, page, coins, wardrobe piece, levels as [goal, kitchen level, guests], story lines), `STORY_GOALS`, `save.story` via `storyS()` (writes) and `storyR()` (reads only), `startStory`/`finishStory`/`storyReward`, the wrappers on the shift (welcome, spawn, pay, intro, HUD, result, pause), `screens.story` (map, chapter card, story card, reward card, secret recipe), the story stickers, `RELAY_SETS`/`relayRoom`. Built last. |
| `zz_scenes.js` | Story scenes: `SCENES` (the script: prologue `pro`, arrivals `a<c>`, after-win `b<c>.<l>`, finales `f<c>`, epilogue `end`), `SC_CAST`, `SC_CB` (choice callbacks), `playScenes(ids, then, {reread})`, `screens.scene` (stage, cast, emotes, speech box, title sign, comic panels, choices, page ceremony, group photo), `screens.storybook` (the Recipe Book), and the hooks that put scenes into Story (`storyTell`, the Story card, the result buttons, the map). Built after Story, before the lesson. |
| `zz_tutorial.js` | Grandma's lesson: `tutDue` (read-only), `startTutorial(from)`, `tutPages` (her words for each moment, with arrow and picture), `tutBeat`/`tutNext`, `tutLeave` (Skip and the last card), the wrappers on the shift (pay, update, down, draw, HUD, finish, result), How to play on the Play page, the lesson sticker. Built last, after Story. |
| `zx_trophies.js` | Trophy room (`screens.trophies`), opened from the gold trophy corner button in My Café: a trophy per shop on the Cafés and Food Street shelves (gold once mastered, a pale cut-out until then, each a cached sprite), stars then crowns under it, a gem per decor grade plus a gold one for the top sets, and a card on tap (read out by Voice). Reads the save only. |
| `zk_sync.js` | Save & Sync: the family key (16 numbers with a Damm check digit; testers' word keys still open), `screens.sync`, `syncStatus()`, the sync layer (`syncPush`, `syncCheck`, `syncResolve`) and the pretend cloud `fakeCloud()`. Recovery copies (`keepBackup`, `SAVE_FLAGS`) live in `b_core.js`: add the flag of any new one-time save fix to `SAVE_FLAGS`. |

The relay server lives in `server/` (Node + `ws`, deployed to Fly.io as one machine). Rooms stay in memory. Only global leaderboard records persist, in SQLite. The origin must match the game site. Jared deploys the relay himself, so a game change that needs a new relay goes out switched off behind a flag (today `RELAY_V90` in `t_board.js`) and is turned on in the release after the deploy is checked; never ship a game that the live relay would refuse.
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
  - Level 10 in Café Town or level 12 on Food Street unlocks the second side.
- **Unlock schedule (bakery):**
  - Levels 1–7: strawberry, juice, chocolate, sprinkles, cookies, vanilla, cherry
  - Level 9: donuts
  - Level 12: hot cocoa
- **New topping:** add `{ id, name }` to the shop's `tops` and a `case` in `topBit()`. The 5 topping slots are full in every shop now.
- **New side or dessert:** add it to `SIDES` and `SIDE_OF`, then add a drawing in `drawSide()`. Its station sprite comes from `kind` (`cook` = toaster/fryer, `prep` = tub).
- **New shop:** follow the playbook in section 9. It lists every table and file a shop touches.
- **Level curve:** `NCUST`, `patienceOf`, `gapOf` and `itemsOf` in `d_game.js` are shared by every shop.
- **New season:** add it to `SEASONS` and the date rule in `season()` (`b_core.js`), then give it a case in `seasonAccOf()`, `seasonAcc()`, `drawSeasonFx()`, `seasonThing()` and `drawSeasonFront()`, a sticker, and an option in the parent area's `optHoliday`.
- **Online Clash:** the host (who made the code) is the referee: it decides sudden death and the winner and sends `end`. Every message received is checked against a whitelist (`onlineMsg`) before use. For local testing, run the relay with `ALLOWED_ORIGINS=null` and set `localStorage['pocketcafe.devserver']` to its `ws://` address (`test3/online2.py` plays a whole online battle between two windows).
- **Battle:** each half is a full `P` (a Chef Challenge with `P.battle` set) with its own canvas, particles, timers and background cache. `swapIn(h)` / `swapOut(h)` (or `inHalf(h, fn)`) switch every global the kitchen code uses, so the normal kitchen code runs unchanged inside each half. Battles always use Normal (`D()` checks `BATTLE.on`). Arena twists live in `newHalf()`; attacks in `ATTACKS`/`startAttack()`; power-ups in `POWERS`/`takePower()`.
- **Difficulty:** tune only through `DIFFS` in `b_core.js`. Relaxed ignores timers. Easy, Normal and Hard scale patience, customer gap, order size, extra customers, burn time, topping odds and coins. `coin` is what an order pays (a `[level 1, level 20]` pair ramps with the level); `star` is its value for the star goals (`P.score`, `starK()`). Never change `star`: it keeps stars the same. Tune pay through `coin`, `bonus`, `RELAXED_COIN` and `REPLAY_PAY` (a level already 3-starred on that setting pays half). See `docs/review/coin-balance/`.
- **Progression per difficulty:** Easy, Normal and Hard are each their own run. A level opens when the one before it has stars on that same setting (`unlocked()` in `e_screens.js`, through `modeStarsAt`). Relaxed and Kids mode open from best stars on any setting. Shops, kitchens and the Chef Challenge stay on best stars. Never change the save to lock or unlock: it's only a display and access rule. Anything new that starts a map level must check `unlocked()` (or `districtOpen()` on Food Street).

## 7. Testing before every push
Playwright scripts in the repo (`tools/test/`, run with `NODE_PATH=/opt/node22/lib/node_modules node <script> <path to index.html> ...`):
- `audit7.mjs`: every kitchen tap area on 7 sizes in CSS px, both hands, with and without the play-style upgrades, Team Cook and both Kitchen Clash halves. Must show 0 overlaps, 0 off-screen, 0 stolen taps.
- `cook.mjs <html> <label> <w> <h> [left] [notch]`: in all 5 shops, loads cookers by tap and drag, collects a chosen ready portion and checks it lands on the reserved plate.
- `shift.mjs <html> <shop> <w> <h> <touch|mouse> <secs> [left]`: plays a real shift following the hint.
- `cap2.mjs <html> <outdir> [size]`: the same seeded busy kitchen and every overlay, for before/after pictures.
- `zones.mjs <html> <out> <w> <h>`: draws every tap area over the kitchen.
- `order-size.mjs <html>`: every order in every shop, level and difficulty has at most 3 things and fits its bubble at 80% or more.
- `beat.mjs <html> [shots]`: Beat-a-score codes round trip for every shop, level and setting, catch most typos, and a code run changes no stars, progress or coins.
- `memory.mjs <html>`: after all 13 shops and the menus, the drawing caches stay within budget (older iPads limit canvas memory) and no screen redraws its cache every frame.
- `daily.mjs <html>`: Dish of the day picks an open shop and an unlocked choice, keeps it all day, stars about 4 in 10 customers, pays the coin jar without touching the level's score, and stays out of practice, codes and clashes.
- `new-year.mjs <html>`: Dec 30 has no party, Dec 31 has the countdown and fireworks after dark, Jan 1–7 has the New Year look with the right year, the prizes can still be won Jan 8–14, Jan 15 closes the party and keeps the prizes. Also Reduce motion, Kids mode (Snack Time counts), the Settings option, the Diamond skip and a reload. `new-year-shots.mjs <html> <outdir>` makes the review pictures, and `HOLIDAY=newyear PARTY=1 node tools/test/kitchen-style.mjs <out>` renders every kitchen in the New Year look.
- `advent.mjs <html>`: the advent calendar shows only in December with the Christmas look (parents' season choice wins), future doors stay shut, missed ones open, coins and stickers are right, and it's kept after a reload and fresh the next year.
- `knockout.mjs <html>`: Knockout opens from the 2 Players menu (not in Kids mode), a real round played by following the hint rings scores points, missed customers and burnt food cost points, the lowest is out each round, the critters finish it when you're out, the winner gets coins and stickers, Mix changes shop every round, and pausing can start over or leave.
- `teamcook.mjs <html>`: online Team Cook over a local relay: the lobby has Battle and Team Cook only, each chef sees what the other is doing, a finished dish dragged onto the pal's face lands on their plate (bakery and pizza), unfinished dishes stay, the pal's face lights up for a dish they need, and odd data from a pal is cleaned or dropped.
- `accounts.mjs <html>`: grown-up accounts and usernames against a local relay: the first-open welcome (guest by default, once, never for existing players or Kids mode), sign-up through the gate with the recovery key, sign out/in, wrong password and lockout, two devices, recovery with the key, delete with its backups, 61 names through the filter (the same in the game and on the relay), and approval with "Chef ####" before it. Never touches the live relay or board.
- `account-server.mjs`: the relay's accounts and names with no browser: hashes only (no address stored), lockout doubling, password change and recovery sign others out, reset email (test mailbox) and rebox, delete with backups, 12-month sweep, origin, size and rate limits, unique names case aside.
- `layout-lint.mjs <html> [v]`: the menu layout system (4.1) on every menu screen and overlay, on iPhone 14 Pro Max, iPad and 568x320: header pieces in the same place on every screen, smallest text 11 CSS px or more, tap areas 44 px or more and 8 apart on 568x320, corner buttons and panels 16 px inside the safe area, panels centred, no text crossing a border (stitching included) or a shop picture, no more than 2 lines in a small box (100 x 420 stage units or less), and the row rules (one height per row and column, even gaps, nothing poking out of its panel, rows centred over their panels). Prints a table and lists the known exceptions. Must pass.
- `navigation.mjs <html>`: the title's four places, Save & Sync, Settings and Family Settings behind the gate, Online off until a grown-up switches it on, Play, My Café (every open café, Customize, the three tabs, new upgrades in UPS show up), the Shop's Owned / Equipped / Locked states and "are you sure?" before buying, the next goal and Try it / Get it after a shift, new chefs start in the standard game and Kids mode is kept. Then every new menu tap area on a 568x320 phone, iPhone 14 Pro Max with safe areas and two iPads, both hands: 44 px or more, no overlaps, nothing off-screen or under the corner buttons.
- `my-cafe.mjs <html> [shots folder]`: My Café phase 3. Live preview with nothing saved before Apply, three themed sets in all 13 cafés from existing collections, mixing pieces from different sets, Apply and Reset with nothing owned lost, the "Keep your new look?" card, New / Equipped / All, the neon sign (3 clean rushes) and plate set (every recipe) earned only in the chef's own shifts and shown only in their own kitchen, old saves counted honestly, Kids mode untouched. Then all 13 kitchens on 6 screens, both hands, with every decor spot filled: tap areas unchanged, the sign clear of every tap area, guest, bubble and corner button and on screen, bubbles and corner buttons pixel-identical with and without decor. Then every My Café tap area on 4 screens, both hands. With a folder it saves kitchens and tabs to look at.
- `gold-decor.mjs <html>`: Premium and Legendary price tiers, owners keep every piece, new buys pay the new price, Solid Gold's sheen has real highlights and shades and stays on gold pieces, twinkles only over gold and still with Reduce motion. `gold-shots.mjs <html> <outdir> [prefix]` saves the gold review pictures, and `coin-income.mjs <html> [mode] [pace] [none|all] [--replay]` plays shifts by the hint ring and prints what each pays, with coins a minute per level.
- `coin-balance.mjs <html> [before.html]`: Replay pay (half for a level already 3-starred on that setting or already finished on Relaxed, full for first clears), the same stars for the same seeded play under old and new pay (234 shifts, every shop and setting), goal rewards scaled for grown-ups only, and no negative or NaN coins. Saves the results-card pictures to `docs/review/coin-balance/`.
- `mode-locks.mjs <html> [shots folder]`: each difficulty opens its own levels (map, taps, next-level button, Expert row, Food Street and Quick play, hint card), Relaxed and Kids keep best stars, old saves keep their wins open, and the save never changes.
- `chef-level-grid.mjs <html> <outdir> [prefix]`: review grids of the title's level medal, the Food Street pill and both level cards on 8 screens, both hands and Kids mode.
- `chef-levels.mjs <html>`: Chef Level and the decor gates: the curve, titles at the ranks, each set opening at its level (never later than its old star total), an old save with high-set pieces at low stars keeps them open and up after a reload, Solid Gold's rule without the prestige sets, each prestige rule by seeded saves and its sticker, the level-up card (once per level, never in a kitchen, See decor, the intro card for older chefs), Kids mode's own scale and hidden prestige sets.
- `play-upgrades.mjs <html>`: the Extra prep tray, Holding shelf and Ticket rail. Each shop buys its own (a real tap, the bakery's four-across Kitchen tab too), the tray adds one plate up to five, all three stay off in Chef Challenge, Team Cook, both Kitchen Clash halves, Knockout, online clashes, practice and Free Kitchen, the shelf takes only finished dishes by tap or drag and serves, returns or bins them, the rail pins one guest who waits twice as long and is served first (never in Relaxed), and a real shift with all three is played by the hint rings in three kitchens, both hands.
- `savesync.mjs <html> [shots folder]`: Save & Sync with a family key. 16 numbers in groups of four; spaces, dashes and dots are fine; one wrong number or two swapped are caught (check digit); the example key refused; testers' word keys (256 words, no two a typo apart, messy typing) still open. Against the pretend cloud: an old guest save loads with its progress and a recovery copy taken before the one-time fixes, a grown-up makes a key and backs up, a second device types the key and continues the café (its own chef untouched, sound and controls kept per device), "We already have a family key" refuses a key with no backups, offline progress shows Sync pending and syncs later, an older device can't write over a newer backup, a conflict settles either way with the other kept as a recovery copy (and brought back), Forget keeps every café and another key sees nothing of the first, and Delete removes the backup so other devices drop their link instead of making it again. Grown-up actions need the parent gate, also in Kids mode. Then against a local relay: only a lookup id and encrypted text are sent, an old relay without backups (or no internet) fails gently and keeps trying, two devices sync and conflict through it, and delete empties it. The released game sends nothing until a grown-up acts. With a folder, it also saves iPhone (932x430, 3x) and iPad (1180x820) screenshots.
- `goals.mjs <html>`: daily and weekly goals with a faked clock: three a day, the same all day and after a reload, new at local midnight and on Monday, a finished goal left uncollected paid once at the rollover, only goals the chef can do (open shops, Hard after a Hard win, Chef Challenge once open, nothing timed on Relaxed, Kids mode's own list), progress from real shifts and none from practice, codes or Free Kitchen, Collect and the weekly bonus and sticker paid once by real taps, no note during play, old saves and broken goals fields load.
- `backup-server.mjs`: the relay's backup endpoint with no browser: versions, 8 cafés per key, size caps, keys kept apart, delete, the 12-month clean-up, and over HTTP the origin check, size cap, rate limit and CORS.
- `wardrobe.mjs <html>`: the chef wardrobe by real taps (including changing animals after a single purchase): the item table (unique ids, a free starter per slot, prices 150–2,500, prestige pieces earned not sold), an old save's hat mapped across, only owned items in the wardrobe and nothing saved before Wear it, the Shop's Chef tab (try on, Buy, no double buy, not enough coins, level and sticker locks, a prestige piece earned by its feat, owned after a reload), Kids mode, Save & Sync to a second device (pretend cloud) and Change name from the chef screen with "Grown-up: say yes", and a v0.86 save loading cleanly. Since Dec 18 also: every tile's name with its price, rule, Owned or Equipped (and that they fit), the state shapes, Lv 29 against Lv 30 by real stars, try on then Back changing nothing, a double tap on Buy charging once without putting it on, not enough coins, a failed save for Buy and for Wear it, Get more and Back, another Shop tab dropping the try-on, toque + diamond specs + star sticker + lilac blush together, old looks with a sticker or glasses, chef switching and a reload. `wardrobe-shots.mjs <html> <outdir>` makes the review pictures; `wardrobe-ux-shots.mjs <html> <outdir> <before|after>` makes the small before/after JPEGs in `docs/review/wardrobe-ux/` (568x320, notched iPhone, iPad, both hands). Run from the repo root (the Save & Sync relay step starts `server/server.js`, which needs `npm install` in `server/` once).
- `clash-kit.mjs <html>`: Kitchen Clash kitchens. Upgraded brings each player's own boosts (at most one level each), Equal gives both every boost, ranked online is always Equal, Team Cook keeps the whole shop, and nothing leaks into the next normal level.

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

## Decor collections

Keep collection IDs and piece order stable for old saves. Append new designs and update the allowed IDs on the relay. Each chef stores an ownership bit mask per set and eleven equipped IDs per decorated shop. A zero ID restores the base appearance. The first ten slots are purchases, and the last is the completion clock. Keep decor cosmetic and clear of food targets. Use the same art functions in previews and play. Draw decor only in the background layers, under every station, guest, order bubble and corner button. Each café's mastery rewards (`zl_mycafe.js`) live in `save.mycafe`, never in the room array that travels to the relay. The neon sign replaces the right-hand shelf's frame and sizes itself to the clear wall (`myNeonBox`); a mastered shop's gold trophy (`zv_mastery.js`) replaces the little plant or jar beside a shelf's frame (the left shelf, or the bakery's right one; not while the Hold button is on that shelf); the plate set only trims the plates. Themed sets (`MY_THEMES`) name existing collections, so a new set needs no new art. My Café's Decor tab (`zl_mycafe.js`, Dec 17): inside the panel (`MY_PL` 18 to `MY_PR` 982, the same edges as the tabs and café row) with `SP.m` padding: the picture (`MY_LW` wide) and Reset / Apply on the left; on the right three rows of 160 x 86 tiles, `SP.m` apart, the top row the section picker (Sets, Colours, Pieces). A Colours tile shows its six colours as dots: a tap on a dot picks it, anywhere else on the tile tries the next (`cyclePaint`); a colour takes down the piece that covers it (wallpaper; curtains and lamps; counter), which stays owned. Badges sit inside their tiles. Run `my-cafe.mjs` after changing any decor. Price tiers rise steeply at the top: plain sets 1–15, Premium (tier 24 or more: Candy Castle, Northern Lights) and Legendary (tier 40 or more: Solid Gold, tier 60). `c.rank` names the tier, and `rankTag()` draws its tag. Raise a set's tier only for pieces not yet bought; never touch `save.stock`. The top sets draw their own pieces and kitchen layers (`LUXE` in `zm_luxe.js`: `art` by slot, plus `wall`, `wainscot`, `drapes`, `frame`, `counter`, `flags`), so they read as a few big hero pieces, not repeated badges. Give a top set contrast (deep or marble backgrounds) and real metal shading, and keep the wall calm enough that food and bubbles read first. Live effects go through `luxeLive('sky' | 'wall' | 'front')`, just above the cached background and under stations, guests and bubbles: the aurora stands still with Reduce motion, and glints (one at a time, rare) stop. Run `gold-decor.mjs` after changing the gold look or prices. The everyday sets (`zw_decor.js`) climb a visible ladder: Common, Rare (tier 3 or more) and Epic (tier 7 or more), each a step richer (brass from Rare, beads, tassels and gold trim at Epic), so the next grade is worth chasing. The grade is only a label from `decorRank`; never set `c.rank` for an everyday set, because `c.rank` means a top set that draws its own pieces. Keep a redrawn piece the same size and place as before, and keep walls to a pattern (stripes, trellis or damask) with no repeated badges. In the collection book a finished set gets the gold frame and "Complete"; a locked one keeps its colours, dimmed. Finishing any set opens a card (`drawBought`, the Premium one in `zm_luxe.js`, the everyday one in `zw_decor.js`) that says how many sets of its grade are left for the grade's sticker. The book paints each card once (`paintOnce`); keep anything that moves (the shine, twinkles) outside it.

Sets open at a **Chef Level** (below), not a raw star count: `setLv(c)` is the level whose stars are the most at or under the set's old total (`SET_NEED`), so no set opens later than before, and Kids mode scales the levels as it scaled the stars. A set with a piece bought stays open whatever the stars, so nothing a chef owns or started ever locks. Locked cards say "Opens at Lv 23" with a thin bar (`lockInfo`, `lockLine`). Solid Gold (set 32) needs Lv 33 and every other set finished; "every other set" never includes the prestige sets.

**Prestige sets** (Mythic, tier 60 and up), after Solid Gold: Crystal (33), Platinum (34), Diamond (35). Each opens by a feat (`PRESTIGE` in `v_boutique.js`), not by stars, and each feat is possible offline, alone, on any day:
- Crystal: 25 served in the Chef Challenge of all 13 shops (`save.chal`). Tier 60.
- Platinum: all 20 levels of the first five shops won on Hard (`save.hard`, 100 wins). Tier 66.
- Diamond: every sticker that can be earned offline (`diamondIds()`, 115 today). `DIAMOND_SKIP` leaves out the season and date stickers (`snow`, `season_*`, `xmas_day`, `advent_all`, `birthday`, `daily_chef`), Online Clash (`online_play`), Snack Time's three (a Kids-mode screen) and the prestige stickers. A new sticker counts for Diamond unless it's added to `DIAMOND_SKIP`; add it there if it needs the internet, a date or Kids mode. Tier 72.
Locked prestige cards show the rule and the count ("Stickers 97/115"). Each finished set earns its sticker (`crystal_set`, `platinum_set`, `diamond_set`) and the set-complete card. They're drawn in the sticker style (the plain `pieceArt` with their own emblem) with their own sheen (`SHEEN_STOPS`: ice, silver, a soft rainbow) laid on by `fs()` like Solid Gold's. Kids mode hides them (`shownSets()`) unless one is already started: a kids chef can't play Hard and many stickers sit outside Kids mode. A set's `prestige` flag, not its place in the list, marks it; find Solid Gold with `c.gold`, never as the last set.

## Shop fronts

The café on the title screen wears a shop front (`zy_fronts.js`), sold like the decor: one front set for each decor collection, using that set's colours, emblem and grade, with ten pieces and a Crest for finishing it. Keep piece order and set ids stable: `save.fstock[id]` is a bit mask (bit 10 is the Crest) and `save.front` holds eleven set ids, where 0 means the café's own piece. Draw every piece in the storefront's own units (1000 x 640, door window at 622,306 120 x 90; the player's chef stands on the pavement in front of the door, `TITLE_CHEF`). Keep the door window, the sign's text box and the bottom buttons' row clear. A set changes looks with `c.id % 4`, so neighbouring sets differ. Rare adds brass, and Epic adds pink and beads, as on the decor pages. The café's own pieces are the `sf*` functions in `c2_art.js` (`sfWalls`, `sfWindow`, `sfDoor`, `sfAwning`, `sfLamps`, `sfLights`, `sfFlowerBox` or `sfSill`, `sfSidewalk` with `sfPlanter` and `sfBistro`, `sfCarpet`, `sfBalloons`, plus `sfGround` and `sfAwningShadow` always). `drawStorefront(t, P)` asks `P(slot)` for each spot and draws the café's piece when nothing is fitted, so the plain café and a café wearing some pieces always share one drawing. `drawStorefront(t)` with no front is the café makeover's own look, which the stickers and My Café's Plain card show; the Shop's Makeovers tab shows each makeover wearing the café's front (`storeMini(t, frontLook())`, Dec 19), like the title and Food Street's bakery card. They follow the sticker style: warm outlines in the café's `edge`, gradients, a lit edge and a gloss on round things, and frames, ledge and column caps in the café's `wains` colours. All the collection sets are in one place (Jared, Dec 19): the front sets are the Decor collections page's last button, Shop front, after the five cafés (`dcRow`, `dcRowHit`, `dcSwap` in `v_boutique.js`). Both pages draw the same title and row and swap at once, with no wipe, like one page with six tabs; Back goes wherever the page was opened from. The row uses the cafés' short names (`DC_SHORT`: Café, Pizza, Tacos, Pasta, Burgers) with the buttons' usual side room, because their whole names only fitted edge to edge six to a row; Shop front reads Front where the row narrows for the Back button (`dcFrontName`). On the set panel the set's name sits at 216 with its page number in a small pill beside it (`setTitle`: "1 / 35", its place among the sets this chef sees, the order the arrows step through; Jared, Dec 19: "add the page numbers for the decors"), and its grade line at 246, so the grade tag keeps clear of the tiles (it touched them at 255); the arrows stay at 238, clear of the row's taps. Kids mode keeps five buttons. The title's cached background key includes `frontSig()`, so a new front repaints it. The set page reuses the decor page's layout, with tiles 87 x 108 3 apart (layout-lint lists them as `piece-tile*`, like the decor's). Run `fronts.mjs` after any change.

My Café holds every look: Decor (the inside), Front, Chef, then Kitchen, Items and Rewards. A new kind of look gets its own tab or section there rather than a new menu. The Shop sells; My Café is where you put things on.

The Shop's Kitchen, Guests and Decor tabs scroll once a list has more than six cards (`SHOP_SC`, `shopView`, `shopMax`, `shopShow`, `shopSeen` in e_screens.js). Two rows show at once, and the list clips to its window. Cards are tapped when the finger lifts without moving (12 units), so tests press and lift (`down` then `up`). There is a scroll bar and a bobbing arrow while more is below. Don't add More cards or pages to the Shop again.

## Grandma's lesson (tutorial)

`zz_tutorial.js` runs on the recipe practice, so the ring and the words at the top lead every step and nothing counts.

- **Her panel** is 880 wide, 196 tall, with Grandma in a round window on the left. It sits at the bottom, or at the top (below the Skip button) when the arrow points at something low. Her words are TY.label in at most three lines; keep each page under about 12 words where you can.
- **One idea a page,** and point at it: the arrow for something in the kitchen, a picture on the right (coins, the hint button, the faces) for something that isn't there yet.
- The kitchen stands still while she talks. A tap within 0.35 s of a page appearing is ignored, so a tap meant for the kitchen doesn't skip her words.
- **Skip** is always there and never mid-wipe. The lesson writes the save only when it ends.

## Story mode

Play > Story (`zz_story.js`) is Grandma Hazel's lost recipe book: 10 chapters, one kitchen each, 3 or 4 levels per chapter, 35 in all.

- **Levels are ordinary shifts with one goal.** Reuse the kitchen's own level for the menu and change only the guest count, pace (rush), order size (giant), the VIP or the picky eater. Don't add new cooking rules for the story. A "nothing burnt" goal never goes in a cold kitchen (nothing burns there).
- **Gentle failure:** a missed goal is "So close!" and a free Try again. The coins earned are kept. Relaxed keeps no timers, so its goals are the ones that can't be lost to the clock.
- **The story is told in scenes** (`zz_scenes.js`, below). The old story card (`storyUI.tell`, `STORY[c].tell`) is no longer shown.
- **Rewards are once per chapter** (`save.story.got`): coins, one Grandma's Kitchen piece (set 36, `story: true`, never sold), the chapter sticker, and on even chapters a wardrobe piece (WARD gate `{ story: n }`, price 0). Story stickers are left out of the Diamond count, and the story set is left out of every "all sets" rule, shop fronts, chef levels and online rooms (`relayRoom`). Adding a chapter means adding its piece, sticker and the counts in `story.mjs`, `trophies.mjs` and `chef-levels.mjs`.
- **Reading never writes:** screens read through `storyR()`. Only finishing a level or a scene writes, through `storyS()`.
- Not in Kids mode, and Kids mode hides the story set unless a piece is owned.

### Story scenes

`zz_scenes.js` tells the story on its own stage. When writing more:

- **Short and often.** A bubble is 14 words at most and two lines in the speech box (`scenes.mjs` checks). An arrival is 4 to 8 bubbles, an after-win scene 2 to 4, a finale 4 to 6 around the page. Scenes come after a win, never before every level.
- **Show it, don't only say it.** Give the speaker an action (`a:hop`, `shake`, `droop`, `spin`, `fly`, `tumble`) or an emote (`e:!`, `?`, `heart`, `sweat`, `anger`, `dots`, `idea`, `zzz`, `note`, `sparkle`) on most lines, and a burst (`fx:confetti`, `hearts`, `sparkle`, `flour`, `rain`, `rainbow`, `pages`) at the big moments. The painted faces don't change, so the motion carries the feeling.
- **Each friend keeps their joke** (see `SC_CARD`), and an after-win scene leads into the next level's goal.
- **Kind, never scary:** wind, not storms; Crumble is vain and lonely, never mean. Choices change nothing but come back in the ending (`SC_CB`).
- The stage is 1000 wide between 56-tall letterbox bars; the cast stands with feet at 556, radius 88, at x 200 to 800, so nobody is under the speech box (110 to 890, 74 to 224) or the Skip button.
- **Backdrops:** a shop's id is its kitchen (`scShot`, a soft-focus copy of `kitchenShot` that puts back any `save.lv` entry it made); `street`, `sky` and `sunset` are drawn in code. Weather (`fx` on the scene) is `snow`, `fiesta`, `motes` or `lights`.

## Orders

Orders are random each time a level starts (`orderRng` in d_game.js, used by `genCustomers` and `genCustomersG`). The level decides only the guest count, the order size cap, the new food (every other guest asks for it) and the VIP and critic; star goals are worked out from the orders drawn. Anything played side by side must use the shared fixed list (`sharedOrders()`: Kitchen Clash, Online Clash, Knockout), and code that needs a level's historic goals wraps itself in `ordersFixed++ / --` (the old-stars fix, tests that start a level twice and compare). Never make a test depend on the first order of a fresh start.

## Chef Level

The stars as 34 numbered levels (`LV_STARS` in `h_challenge.js`): small steps early (3 to 5 stars), 40 to 60 at the top, ending at 780. The steps sit on the totals that open decor sets and on the rank totals, so most levels open a set and the rank names (`RANKS`) are titles across bands of levels (`lvTitle`). Kids mode scales them to its 300 stars (`lvStars`). The rank stickers still go by raw stars (`checkRanks`).
- Shown on Food Street as a 72-tall pill under the header (`drawRankBadge`, `lvPillParts`): SP.m padding, the hat and "Lv 17 · Master Chef" (TY.body) with "15 ★ to Lv 18" (TY.min) right-aligned on the first row, and the bar the full inside width under them. Chef records show "Lv 17 · Master Chef". The title shows the level on a round medal in the chef button's lower-left corner, opposite the "+", inside the button's box, with a progress ring that leaves a gap for the "+" (`zp_levels.js`). `layout-lint.mjs` checks the medal, the pill and both level cards on 8 screens (iPhone SE, iPhone 14 Pro Max with the cutout on either side, two iPads, two Androids, 568x320), both hands and Kids mode, at a short, a long and the top title; `chef-level-grid.mjs` draws them as one grid per screen.
- The level-up card (`zp_levels.js`) shows the first time each level is reached (`save.chefLv`, `save.chefLvK` for Kids mode's scale), only on the title, Food Street, the level map or Play after a shift that earned stars, never in a kitchen. It names what opened (sets with their emblems, a new title) or what's next, with See decor and Hooray!. A chef from before levels gets one "Your Chef Level" card. `chef-levels.mjs` tests it all.

## Chef wardrobe

What the chef wears (`zs_wardrobe.js`). Every item is one row of `WARD`: id, slot, name, price, unlock (`{ lv }`, `{ st, how }` or `{ pre }`). Keep ids stable (saves and Save & Sync store them) and append new items at the end of their slot. Free starters (price 0, no unlock) are always owned; bought ids go in `save.ward`; a prestige piece (`pre`) is earned by its set's feat and never sold. Coins only, priced 150–2,500. The worn look is on the profile (`wh` hat, `wl` clip, `wf` eyewear, `ws` cheek sticker, `wb` blush, `wn` pin, `wi` held, `wk` card), listed in `CHEF_LOOK` for Save & Sync; Wear it also copies it into `save.look` so a new look alone is backed up.
- Eyewear and cheek stickers are separate slots (Dec 18), each with a None, so glasses and a sticker go together. A look from before then with a sticker in `wf` keeps it (`lookOf` reads it into the sticker slot), and with no glasses on `lookFields` writes the sticker into `wf` too, where an older game looks for it. Never drop a worn item when slots change: map it across.
- Only the head, face, something held, a pin under the chin and the card: the characters are fixed pictures, so nothing is worn on the body. An id no longer in `WARD` is ignored (not owned, not worn), so a save never breaks on an item taken out; if a released item is ever taken out, refund it in a one-time save fix with its flag in `SAVE_FLAGS`.
- Draw a new piece from the picture's own fit points (`chPicHead(...).fit`, the `FIT` table), never from one picture's face, so it fits every picture. Hats draw in the seat frame (`wardSeat`: origin in the middle of the seat line, turned with the head's tilt, units of half the seat; the dome rises `d` units to the skull's top): bands on the line, domes hugging the skull, small hats and crowns on the top, bows and flowers on its sides, earpieces at the ear sides with any band over the head drawn behind the picture (`wardHatBack`, `WARD_BACK`). Clips go at the clip spot, glasses on the measured eyes turned with the tilt, stickers and blush on the cheeks, pins on the knot (a bow tie tied on it, a medal hanging from it), held items standing in the paw with the paw redrawn over the handle. Everything stays inside the picture's breathing and sway (`picFrame`). For a tall new hat, add how far it reaches above the head to `WARD_HAT_UP` (`drawChefIn` and the tiles make room for it). The chef is always a chef: the chef picture with the toque, the hatless one (`chefb-<kind>`) with any other hat or none. Guests' hats, glasses and bows (their `acc`) go on their mood pictures the same way. `drawChefIn()` fits a whole standing chef, hat and balloon included, into a box.
- Pieces drawn for each animal (the [wear reference](#wear-reference)) take over from these shared drawings animal by animal.
- Kitchens show the chef only through `chefFace()`, a cached sprite: no soft shadows, nothing drawn per frame. Only the animal goes through the relay.
- The wardrobe and the Shop's Chef tab share one grid (`wardDraw`, `wardDown`): four tabs 222 wide, the preview card on the left, tiles 3 across in one list that scrolls (Jared, Dec 18: easier to navigate than 9 pages of hats): a heading for each kind of piece (Hats, Hair clips; Glasses, Stickers, Blush; Things to hold, Pins) with how many are owned (the None choices not counted), tiles sized so the next row always peeks out under the last full one, and a scroll bar beside the tray. Drag (or a mouse wheel) to scroll, with a soft stretch and spring back at the ends; a tile is picked on release only if the finger didn't move. A new tab starts at the top. Tests and hints find a tile with `wardScrollTo(mode, id)`. The animal picker's arrows have 88-unit tap boxes (44 CSS px on the smallest phone). Nothing is saved before Wear it; in the Shop, the button acts on the last item tapped (Buy, its lock, how many more coins, or Wear it, which puts on only what's owned).
- **Tiles** (Dec 18): a close-up of the item itself, worn by the chef's own animal (`wardFocus`: a hat with the top of the head, glasses on the eyes, a sticker on the cheek, a clip beside the ear, a pin on the knot, a held item in the paw; a blush is a swatch, a card its pattern), then the item's name, then one line: its price ("900 coins"), its lock and rule ("Unlocks at Lv 30", the short `tip` of a sticker rule, a prestige piece's set), **Owned** or **Equipped**. States never rely on colour alone: a dashed purple outline on what's tried on, a tick and "Equipped" on what's worn, a lock on what can't be had yet, a small tick and "Owned" on what's owned. Every name and rule must fit its tile at `TY.min` (wardrobe.mjs checks).
- **Try on, Buy, Wear it** stay apart: trying on changes only the preview; Buy charges once and adds the piece without putting it on ("Bought!" for a moment, taking no taps, so a double tap can't buy and wear); leaving the Chef tab or the Shop drops the try-on and keeps a purchase; not enough coins is a gentle "Keep cooking to earn N more!". A save that fails takes no coins and gives nothing (the old save is written back), and a Wear it that fails keeps the old look; neither shows success.
- Where to find it: the title's chef button, Dress up, to wear; Shop, Chef to get pieces; My Café, Decor for the café. The wardrobe's Get more opens the Shop's Chef tab on the same tab, and the Shop's Back returns to the wardrobe.
- **Hats and clips** combine. `clipOn` moves clips onto the brim or to the opposite side of a flower. `wardClipSpot` handles the older fallback drawings.
- **Steady sizing** uses a cached bounding box for every accessory the selected animal can wear. The character stays still as the player changes hats or picks up a balloon.
- Kids mode hides prestige pieces not yet earned; level unlocks use Kids mode's scale (`lvStars`). The chef screen shows no name in Kids mode.

## Painted wardrobe

### Interchangeable items for the ten chefs

The arrows on **Dress up** and **Shop → Chef** change the animal in the preview. **Wear it** saves that animal and its outfit together. Keep the profile ID stable. Family members have separate progress and wallets. Each purchased item has one ID in that player's `save.ward`, so it works on any of their ten animals.

1. Start with the empty-handed portraits in `src/art/wear/studio/`. The build packs the WebPs listed in `studio.json` for offline play. Each chef uses its head and two paw measurements in native image pixels. The eyes, crown, ear positions, cheeks, knot and tool angle in `paint.json` use a common reference width of 240.
2. Register the item once in `WARD`. Choose its slot and price, put its art in the studio folder and add the width and height under `sizes`. Set the anchor in `paint.json`. For a chef-specific redraw of an existing guest piece, reuse its ID and put the new placement in `studio.json` under `overrides`.
3. Fit a hat to the brow in `studioSpec`. Adjust the animal's entry in `STUDIO_FITS` for individual proportions. For the beanie, the crown goes behind the ears and the ribbed cuff stays in front. Keep the frog's eye bumps above the band.
4. Give a handled tool a `grip` and height `h`. For a cup or basket, set `span` to a fraction of head width. The game centres it between both paws and draws the mittens over it. Check the mouth, scarf pin and apron at small sizes.
5. Rebuild the game and run `node tools/test/wardrobe-fit.mjs index.html` and `node tools/test/wardrobe.mjs index.html`. Inspect mixed looks in the wardrobe, shop and badge. Pixel checks detect missing pieces but cannot judge a natural grip.

### Original painted pieces and guest artwork

**The pictures**
- Painted in Figma (AI image, the style prompt: thick warm-brown outlines, soft shading, one highlight, the characters' palette), several items to a sheet on a flat background. The sheets are in `docs/review/paint/sheets`.
- `tools/art/cutwear.py <folder of sheets>` cuts each sheet's grid (its `SHEETS` table: columns, rows and the item ids in order), takes the background out and saves each item as `src/art/wear/paint/<id>.webp` (lossless; 200 px for small items, 360 for the rest). A new item: add it to a sheet's row and rerun. Parts the ¾ head would hide (the goggles' far strap, round the back of the head) are rubbed out by a polygon in its `HIDE` table.
- `tools/paint.py` (run by `build.py` when an item picture, `paint.py`, `charpics.py` or a character picture changes; about 100 s) writes `src/o_paint.js`:
  - `PAINT_SRC`: the items;
  - `PAINT_LENS`: the glasses' lenses, found as the closed holes in each frame and filled with a soft tint and a glare stroke, so the eyes show through;
  - `PAINT_CHEF`: for each chef, its **ear layers** (the parts of the hatless chef above the eye line that stick out of the head's round shape, with a solid "hole" mask a little larger than each ear) and its **paw layer** (the paw at the grip point, flood-filled by colour). The guests' mood pictures of the animals with ears (`<kind>-happy|wait|upset`) get ear layers too, with a second, larger hole that takes in the ear's base: use `earsOff` 2 to hide the whole ear or 1 to preserve the base.
- `build.py` puts `src/art/wear/paint.json` into the game as `PAINT` on every build (keys starting with `_` left out), so changing a number only needs a build.

**Placing (`paint.json`, `paintPlace` in `zs_wardrobe.js`)**
- Every item has a kind (`by`) and an anchor point `a` in its own picture: `seat` (hats on the `FIT` seat line; `on` moves toward the top of the skull for crowns and bands), `eyes` (each lens on an eye), `eye` (the monocle on the far eye), `clip`, `pin`, `cheek` and `grip` (held items, sized by `h`). The `_` key at the top of the file explains every number.
- `ear` says what the animal's ears do with the item: `front` (crowns, bands, the toque: the ears drawn again over the item), `hidden` (beanies, brims, the witch hat: the ears rubbed out of the picture so the hat covers them) or `over`.
- `kinds` holds per-animal changes (`*` for all its items): use it to adjust a specific item's fit.
- Guests wear the same painted pieces as the chef (`PIC_ACC`: glasses, sunglasses, bows, flowers and the hats), with the same ear rules.
- The chef layers in `picPieces` are blush, cheek sticker, pin, held item, paws, hat, exposed ears or raised eyes, glasses and clip.
- A new item on all ten animals (the pirate bandana and aviator goggles, Dec 18): fit it on the bear first (its seat, size and turn), then check every animal in `paint-grid.mjs` and fix the odd one out in `kinds` (the goggles sit higher on the frog, above its eyes). A cloth that covers the top of the head (the bandana) keeps `ear: over`, so the ears tuck behind it; drawing the ears in front of a cloth leaves a hard cut line at their base. The same goes for the chef hat, headband and visor on the cat, fox and chick (their ears or tuft go behind them, `kinds`); review sheet `docs/review/paint/ears-behind.jpg`.
- Anything not painted, or a picture not loaded yet, falls back to the older drawings (the wear reference below), so nothing is ever missing.

**Checking**
- `node tools/test/paint-grid.mjs $PWD/index.html out.jpg "<ids>" <cell>`: every animal wearing each item (or `LOOK` for full looks). Look at every cell: hats on the head, ears hidden or through as the item says, lenses on the eyes, handles in the paw, nothing over the face.
- `node tools/test/paint-sheets.mjs $PWD/index.html <out> <animal>`: one animal's hats, face and blush, clips, pins and held items, full looks, guest moods, and the chef card, Shop tile and kitchen badge.
- The Dec 18 review sheets are in `docs/review/paint/` (every item on every chef, and every guest accessory on all ten animals in their three moods: `guests-1.jpg`, `guests-2.jpg`; the bandana and goggles: `bandana-goggles.jpg`).

## Wear reference

*Before the painted wardrobe (above). Still built and used as a fallback while the painted pictures load.*


Jared (Dec 17): "redesign each item for each set of character. Piece by piece. That's the only way it looks like it will actually work." Every wardrobe piece is drawn for each animal, like a dress-up app's per-body layers. **The bear is the reference** (`src/art/wear/bear.svg`, sheets in `docs/review/wear/bear-*.jpg`): follow it for every other animal, as shops follow the bakery. Animals without their own art yet fall back to the old shared drawings (`wardHat` and the rest), so they can land one at a time.

**Files and build**
- One SVG per animal, `src/art/wear/<animal>.svg`, opens in Figma or Inkscape. Inside it:
  - one `<g data-pic="<picture>">` per picture of the animal, in that picture's own pixels, with the picture itself as a locked `<image class="ref">` to draw on (not built);
  - on `chefb-<animal>` (the hatless chef) one `<g id="<itemId>" data-slot="hat|face|cheek|blush|clip|neck|held">` per piece, its parts in `<g data-layer="back">` (drawn behind the picture) and `<g data-layer="front">`, and an optional `data-over="ears|paw"`;
  - `<g id="over-<name>">` paths: parts of the picture drawn again on top of a piece, so ears come through a hat and fingers close round a handle. Each picture that needs them has its own (the bear: ears on chefb and each guest mood, paw on both chefs).
- `tools/wear.py` builds them into `src/o_wear.js` (`build.py` runs it). Supported: path, circle, ellipse, rect, polygon, polyline, line; flat fills and strokes; linear and radial gradient fills (no gradient strokes, no gradientTransform); transforms; opacity. Standard library only.
- Drawing (`zs_wardrobe.js`, `wearDraw`): a piece drawn on chefb is reused on the animal's other pictures, moved, sized and turned by their fit points (`FIT` in `tools/charpics.py`): hats by the seat, face and blush by the eyes, clips by the clip spot, pins by the knot, held items by the grip. A picture can have its own drawing of a piece instead (same id inside its own group). Nothing is drawn per frame in kitchens (`chefFace` sprite).

**Anchors (Jared, Dec 18: "anchor glasses to both eyes, not to the width of the head")**
- Every picture of an animal with wear art has measured `eyes` (each eye's centre and half-width) and `cheeks` in its `FIT` row. Glasses are drawn in two halves, each on its own eye: one scale (the eyes' distance) and one tilt (the angle between the eyes), the far lens a little smaller where that eye is drawn smaller (a turned face). Stickers and blush go on the measured cheeks the same way. Fix a measurement before adding an offset to one item.
- The toque chef is placed from the hatless chef's placement, lined up at the eye line and the feet (`picPlace`), and the chef's box (`wardRoom`) is made for every hat at once, so swapping hats on the card, a tile, the preview or the badge never moves or resizes the chef.
- Hats sit on the seat line between the ears: crowns, the tiara and the party hat stay between the ears; the beanie, nightcap and Santa hat may overlap them, with the ears drawn through (`over-ears`).
- Pieces, the picture and its back layer share one transform (`picFrame`; the mood bounce starts before the back layer is drawn, `picMood`), so nothing drifts through the breathing, the sway or a mood change.
- Check them on `docs/review/wear/anchors-debug.jpg` (`tools/test/wear-anchors.mjs`): the anchor dots on every picture, glasses, sunglasses, the witch hat and the whisk large and at the badge's size, the toque and hatless chefs over each other and in one card box, and a motion strip across happy, waiting and upset.

**Style rules for the pieces**
- Outline `#7a4b2c` (the pictures' soft dark brown), 3.5 px on the chefb picture's pixels; thinner (1.5–2.5) only for inner details.
- Each shape: one highlight and one shade, as a three-stop gradient (highlight, body, shade) from the palette in the SVG's `defs`. An item uses the same palette on every animal (the beanie is always `blue`, the cap `coral`).
- Hats follow that animal's head outline: domes hug the skull, brims and cuffs bow round the head (lower in the middle), never a straight bar across it; brims stop at the ears' outer edge. Ears come through via `over-ears`.
- Fit headbands to each chef's forehead curve. Check contact at both temples and the centre, keeping the eyes clear.
- Glasses sit on that animal's eyes, the bridge over the muzzle; frames outlined in the picture's line; arms short, ending inside the head. Sunglasses' lenses are half see-through, so a guest's eyes (its mood) still read, with the brows above the frame.
- Stickers and blush on the cheek, inside the face. Clips on the head beside an ear. Pins on the neckerchief's knot (a medal's ribbon meets at the knot, the disc hangs under). Held items stand in the paw, the paw drawn over the handle (`over-paw`); a balloon floats beside the head, clear of the face.
- Size pieces to read at the kitchen badge (r 24): small pieces (clips, stickers, bows) about a fifth of the head's width or more.

**Doing a new animal**
1. Copy `bear.svg`'s structure; set the `<image>` hrefs and sizes to the animal's pictures.
2. Measure `eyes` and `cheeks` on every picture of the animal (its `FIT` rows). Draw every piece on its chefb picture over a fine pixel grid; draw `over-ears` and `over-paw` for each of its pictures that needs them. Run `tools/test/wear-anchors.mjs` with the animal and check the anchors first.
3. `python3 tools/wear.py`, build, then `node tools/test/wear-sheets.mjs $PWD/index.html docs/review/wear <animal>` and look at every cell (hats, face and blush, clips/pins/held on both chefs, full looks, the guest moods, chef card, Shop tile, kitchen badge). Fix what doesn't look worn; where a mood's head differs too much, draw its own piece in that mood's group.
4. `node tools/test/fit-sheets.mjs $PWD/index.html docs/review/fit-check`: its box check fails if any standing chef draws outside its box.

## Café Town

Since v0.48 (Jared, Dec 16) the Café Town hub and its extras are hidden: only the eight town kitchens remain, entered from their Food Street cards. Their levels, recipes and upgrades still run on the `plaza` screen. Use the shared town header, cards and fitted labels there. Keep Paint, Decor and Upgrades below the Kitchen map and place the sample dish on the menu. Preserve previous access from `village.levels`. Read Kitchen stars from `levelsOf` and Quick wins from `village.quickWins`. Keep the ingredient key on the ticket so the plate rim stays clear. In Quick mode keep the six ingredient buttons in the same order during a dish. In Kitchen mode follow the bakery reference. Register hit areas while drawing each page and clear them before drawing a modal. Check the restaurant district on a phone and multiplayer results on a tablet. Food should clear both the heading and the button shadow. Show reactions above the result card with the in-game score bar hidden.

## 9. New shop playbook

What the first five shops taught us, written down so the next shop is mostly filling in a form. Burger Bar is the worked example: copy its shape, change the food. Use the [bakery reference](#bakery-reference) for art and layout. The bakery has its own engine in `d_game.js` for mixing, frosting and cookies. New shops use the shared engine in `f_shops.js`.

### 9.1 Decide the shop on one card first
Fill this in and show Jared before any art or code. Every line has a slot in the game already, so if something doesn't fit a line, it's a new feature, not a new shop.

| Line | Rule | Burger Bar |
|---|---|---|
| Name and dish | "___ Bar/Town/Place", one main dish | Burger Bar, Burger |
| Cooking mode | `whole` (build, then cook it all), `fill` (cook the filling, then build), or `base` (cook the base, then top it) | `fill` |
| Cooker | `oven`, `grill` or `pot`, drawn far left | grill |
| Base | one item that starts every dish, plus its counter station picture | Burger buns, bun basket |
| 3 choices | sauces or fillings. Each must differ by **shape or texture**, not just colour | beef, crispy chicken (crumbs), veggie (seeds) |
| 5 toppings | each in a real-life container, each piece on the food matches it | cheese, lettuce, tomato, pickles, onion |
| Drink | a fruit drink with its own fruit on the rim; a `fruit.key` letter not used yet | strawberry shake, `s` |
| Side (level 9) | `kind: 'cook'` (toaster or fryer) | fries |
| Dessert (level 12) | `kind: 'prep'` (display case) | sundae |
| Palette | wall, wainscot, counter, awning, door: pick colours no other shop uses | sky blue and red |
| Music | one `STY` entry: an instrument and a tempo no other shop uses | bright square with claps |
| Arena twist | one line for Kitchen Clash | Big orders |
| 4 makeover names | small → grand | Burger Shack → Grand Burger Bar |
| Price | next step up in `SHOP_COST` (250, 500, 800, 1200 so far), plus 9 stars in the shop before it (`OPEN_STARS`). The Food Street kitchens continue the same line after Burger Bar (`KITCHEN_COST`: 1600 up to 4400) | 1,200 coins |

Keep it kid-safe and kind: real food, no brands, nothing spicy-scary, and check the name isn't another game's or a real chain's.

### 9.2 Make the pictures (one batch, all in the sticker style)
Jared wants every picture made in Figma in the sticker style (section 3, Food pictures), never hand-drawn canvas food. Make them all in one go so they match, on a plain background, and cut them with `tools/art/`. Name them by the prefixes the game already uses:

- `bin_<top>`: each topping's container (5), and `pot_<choice>` or `raw_<choice>` for each choice's container (3)
- `pc_<top>`: one piece of each topping as it sits on the dish (cut from the same bin picture so they match)
- the dish layers: an empty, a cooked and a burnt base, plus each choice on it (`tc_*`, `pat_*`, `sauce_*`, `ly_*` are the patterns)
- `<base>` station (`dough_board`, `bun_basket`, `taco_rack`, `pasta_box`) and add it to `BASE_PIC` in `q_art.js`
- `dr_<fruit key>`: the drink; `sd_<side>` and `sd_<dessert>`
- `ap_<cooker>` only if the shop needs a new cooker
- Storefront for Food Street and the map (drawn in `c_art.js`, matching the other four)

Figma image calls use credits on Jared's plan, so tell him before a big batch. Save source sheets to the project files (`art/sheets/`).

### 9.3 Wire it in (every place a shop id appears)
Search the code for `burger` and add the new shop beside it in each place. Today that is:

| File | What to add |
|---|---|
| `f_shops.js` | entry in `SHOPS` (the card above), `SHOP_LIST`, `SHOP_COST`, `MK_NAMES`; `topBit()` cases; a `draw<Dish>()`; check `shopMini()` |
| `q_art.js` | picture-based `draw<Dish>()` and the `SHOPS.<id>.draw =` line, `BASE_PIC`, any special layer order (like `BURGER_LAYERS`) |
| `p_items.js` | `PILE` containers and `topBit` pieces for the 5 toppings |
| `g_sides.js` | 2 entries in `SIDES` and the shop in `SIDE_OF`; art in `drawSide()` |
| `b_core.js` | music in `STY` |
| `c_art.js` | storefront sign and front details (the `id === 'burger'` branches) |
| `e_screens.js` | cooker and drink upgrades in `UPS` (one line in the per-shop list), `mk_<id>` makeover costs, `MK_PILL`, dish offsets on cards |
| `h_challenge.js` | 4 stickers: `open_`, `first_`, `champ_`, `free_`; offset in `stkShopDish` |
| `l_battle.js` | `ARENA` entry and its twist in `applyArena` |
| `zf_beat.js`, `m_online.js` | the dish in `CODE_FOODS` (Beat a score's code pictures; online codes are numbers) |
| `s_extras.js` | recipe book fruit name, a regular guest in `regulars`, the room tint |
| `n_snack.js`, `j_family.js` | dish offsets so it sits right in Snack Time and the menu book |
| `k_kids.js` | check `hintWords()` reads naturally for the new base, choices and toppings |
| `j_family.js` | a line on the What's new card |

The shop's levels, unlocks, customers, hints, Free Kitchen, Chef Challenge, Team Cook and records come from the shared engine with no extra code, as long as the data above is complete.

### 9.4 Numbers to keep the same
New shops get the same feel as the old ones by reusing these, not by tuning their own:
- Unlocks: `unlockList()` (choice 1 + topping 1, drink, then one new thing per level, side at 9, dessert at 12). On a new item's level, every other customer orders it.
- Level curve: `NCUST`, `patienceOf`, `gapOf`, `itemsOf`; difficulty only through `DIFFS`.
- Order size (Jared, Dec 16): a customer asks for at most 3 things, and the whole order fits its bubble at 80% size or more on the narrowest screen (`ORDER_MAX`, `ORDER_ROOM`, `fitOrder()` in `d_game.js`). An extra item that doesn't fit is left off and the first always stays; twins drop toppings until both copies fit. Every way of making or changing an order (level queues, challenges, battles, critics, twins, regulars, golden guests) goes through it. A new kind of label counts toward the width through `orderParts()`. Test: `tools/test/order-size.mjs`.
- Upgrades (base prices, written as `coinCosts(...)` so they go up by `PRICE_K`, 1.3): cooker speed `[60, 140, 260]`, bigger cooker `[150]`, drink speed `[50, 120, 240]`, drink shelf `[120]`. Makeovers step up by about 50 coins from the shop before. Every shop also gets its own Warming lamp, Extra prep tray and Holding shelf, Guests tab (music, tip jar, snack bowl, order bell, lucky cat, ticket rail) and Decor tab from `OWN_UP_LIST`. The three play-style upgrades (`PLAY_UPS`, `zk_playups.js`) work only in the chef's own shifts (`playUp()`), never where kitchens must be equal.
- Dish price 9–11 coins; sides and desserts 6 (before the setting's `star` / `coin` value).
- Layout: same kitchen map as section 4 (cooker far left, row 1 base + 3 choices + 2 toppings + juicer, row 2 plates + 3 toppings). Don't move stations for one shop.

### 9.5 Lessons from the first shops
- **Pictures first, code second.** Hand-drawn canvas food was redone twice (v0.27, v0.30, then tacos again in v0.38). Get the Figma pictures right on the first pass.
- **Toppings must be told apart without colour.** Shape, texture or a picture label (sauce pots have a tomato, leaf or garlic badge). Check with a colourblind view.
- **Show the dish in order bubbles big enough** that every topping reads on an iPhone SE.
- **Every station sits on a board** with its bottom edge anchored (`counterItem`); tap animations keep that edge still.
- **Tap or drag both work** for every station, cooker and plate. Near misses on the cooker take the nearest ready portion.
- **Taller dishes** (burgers, tacos) need their own layer heights and must shrink to fit plates and bubbles.
- **The working plate glows gold**; anything added to a plate makes it the working plate.
- **Food Street scrolls** (v0.48): every shop sits on one strip you swipe through, in `streetIds()` order. A new shop only needs adding to that list.
- **Never more than 5 shops on one row elsewhere.** The 2 Players cards, the online lobby, Makeovers pills, Shop studio and the recipe book all space 5 cards across the stage (`i - 2`, `i * 172`...). A 6th shop needs those screens laid out again first (two rows or a scroller), so plan it as its own step.

### 9.6 Check it before it ships
1. Build (`python3 build.py && python3 build_site.py` in `src/`).
2. Screenshots of the kitchen, map, Food Street, menu book and order bubbles on iPhone SE (568x320), a wide phone (932x430) and iPad (1180x820). Jared reviews these on a branch before it goes to `main`.
3. `audit7.mjs` (0 overlaps, 0 off-screen), `cook.mjs`, `shift.mjs <html> <shop> ...`, `progression.mjs`.
4. A bot run of all 20 levels on Normal (3 stars, 0 lost) and a monkey test (0 errors).
5. Release checklist in section 8 (version, `CACHE` in `sw.js`, `ROADMAP.md`).
