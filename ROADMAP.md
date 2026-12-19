# Pocket Café roadmap

Overnight build, Dec 14–15 2026. Jared asked for a self-directed night of content and polish, with every version pushed as it's ready.
Each version is tested with the bots (all shops, all difficulties) before it's pushed.

## Story scenes: a long story told in pictures (after v0.99)

- Jared (Dec 19): "Also the story should be a long story with great visuals. Look at how other apps make story lines and make ours the best." A research pass looked at cooking and life games, cosy games and picture books: many short scenes beat long talks, a scene goes after a win (never before every level), the characters act through movement and little emote balloons, each friend has a running joke, the rival grows into a friend, choices that come back later, and Skip always works.
- **47 scenes, about 1,500 words**, on a new full-screen stage between letterbox bars. The kitchen behind is the chapter's own room as the chef decorated it, softly out of focus and slowly panning; the party is on Food Street at sunset. Characters stand big, bob as they talk, and hop, shake, droop, spin, fly or tumble, with balloons for !, ?, hearts, sweat, cross, dots, ideas, zzz, notes and sparkles. Lines type out with a little voice blip at each friend's own pitch; a tap finishes the line, the next tap goes on.
- **The prologue** plays the first time Story opens: three comic panels (Pocket Café, the big wind with "WHOOSH!" and the flying book, pages over Food Street), then Grandma asks for help with a first choice.
- **Each chapter:** an arrival with a swinging title sign ("Chapter 3 / Taco Fiesta / Taco Town") and a "last time" line; a short scene after each level's first win that leads into the next goal; and a finale with the page ceremony: the page flutters down, a tap catches it, it opens with its recipe in a glow ("Page 3 of 10"), and it flies into Grandma's book. Each finale ends with a hint of where the next page went.
- **Friends with a joke and a payoff:** Pip the chick learns to fly and gets the page off the roof; Rico the fox tells pizza puns; shy Lola the cat swings at the piñata; sleepy Bruno the bear untangles a page from his noodles; Benny the panda counts burgers up to a 100-burger tower; Pebble the penguin keeps asking "Is it dry yet?"; Ferdie the frog sings; early-bird Hugo the hedgehog gives careful hugs; Nimbus the cloud rains when moved and makes a rainbow. Everyone comes back to help in the last chapter.
- **Chef Crumble's story:** he's now drawn as a chef (a grey cat in a beret, sunglasses and a bow tie) so he can't be mixed up with Lola. He shows off and loses, then is found eating alone at the Burger Bar (say hi or share a cupcake), turns out to have had the Sushi page because nobody taught him a family recipe and gives it back, helps at the breakfast rush, says sorry at the Wok (be friends or a hug), finds the last page and adds the "pinch of patience" to the Friendship Cake.
- **The ending:** a party under string lights where Grandma and Crumble remember the three choices you made, a new page Grandma wrote just for Crumble, a group photo of the whole street, and The End. Then the secret recipe card as before.
- **The Recipe Book** (a book button on the story map): every page found, taped in, with ? for the rest. A page opens its friend's card (a fact and their saying) and **Read again** plays the whole chapter. The chapter card's Read the story plays what you've seen so far.
- **The map** has a page fluttering over the chapter you're on.
- Skip (top right) ends a scene at once and counts it seen; reading again shows Close. Reduce motion keeps the scenes still. Scenes and choices are saved in `save.story` (`sc`, `pick`); reading again writes nothing, and the backdrops never touch the kitchen's save.
- Tests: new `scenes.mjs` (the script is well formed: known cast, emotes and actions, at most 14 words and two lines a bubble; every scene played to its end by tapping in Normal and Reduce motion on a tablet and a phone; Skip; choices and the ending's callbacks; reading again writes nothing; the Recipe Book). `story.mjs` now taps through the prologue, the arrival, the first after-win scene and the finale.

## Grandma's lesson: a tutorial, and How to play on the Play page (after v0.99)

- Jared (Dec 19): "Add a tutorial as well", then "Also add the how to play to the play page."
- **The lesson:** Grandma Hazel teaches a new chef in the Bakery. She says hello. A chick arrives wanting a cupcake, and an arrow shows the order bubble. The glowing ring and the words at the top lead each step, and only the right tap works, as in recipe practice. After the cupcake comes a frog who wants a drink, then short pages on coins, the light-bulb hint, guests' happy faces and stars. The kitchen stands still while she talks; a tap goes on. Her panel moves to the top or bottom so it never covers what the arrow points at.
- **When:** a new chef's first tap on the Bakery's level 1, on the map or as Story chapter 1. New means no level won in any mode and no lesson yet. It can be replayed any time from **How to play**: a button under the four cards on the Play page, and in Settings beside Family Settings.
- **Skip** (top right) always works and goes where the chef was heading. It waits for a screen wipe to finish.
- **Nothing counts:** no coins, stars, stickers, photos or records from the lesson's shift. Finishing it the first time gives 50 coins and the "Grandma's lesson" sticker (which pays its usual 10). The sticker isn't counted for the Diamond set.
- **Kids mode:** the same lesson with kids' words, read aloud, without the light-bulb and timer pages.
- Saved as `save.tut` (1 seen or skipped, 2 finished), written only when it ends. Looking at the map writes nothing: the "any stars?" check is read-only, because `levelsOf()` makes empty entries when it reads.
- Tests: new `tutorial.mjs` (first tap starts it, the arrows, the kitchen standing still, both guests guided, no coins or stars, the gift once, Let's cook to level 1, Skip from Story to chapter 1 and mid-wipe, Settings and the Play page, chefs with stars, Kids mode). `story.mjs` marks the lesson seen. Layout-lint matches its baseline.

## Story mode: Grandma's lost recipe book (after v0.99)

- Jared (Dec 19): "We need to add a story mode. My wife is almost already done all of the shops." He picked the lost recipe book story, 10 chapters of about 35 levels, special goals, and every reward kind (a story-only decor set, chef outfit pieces, trophies and stickers, coins).
- **The story:** a big wind blows Grandma Hazel's recipe book (a bunny in glasses) away, and its pages land all over Food Street. Each chapter visits one kitchen, meets its critter and wins back a page: Pip at the Bakery, Rico at the Pizza Place, Lola at Taco Town, Bruno at Pasta Palace, Benny at the Burger Bar, Pebble at Sushi, Ferdie at the Sundae shop, Hugo at the Pancake house, Nimbus at the Wok, and Grandma herself for the last page. The last page is her secret recipe, the Friendship Cake. Chef Crumble, a grey cat in shades, turns up for coin contests.
- **Where:** Play has a fourth card, Story (Grandma and her book). It opens a chapter map: ten chapters along a winding path, each with its critter, its number and a gold ring with the found page once it's done. A chapter opens when the one before it is done, so the story doesn't need the shop opened on Food Street, and it never changes a level's stars or records.
- **Each chapter:** a story card (the shop's critter talks to your chef in speech bubbles, which you can read again any time), then 3 or 4 levels. Each level is a kitchen shift with one special goal: serve the street, serve the chapter's critter (a VIP), a picky eater with a full order, rush hour (guests come faster), giant orders, nothing burnt (never in the cold kitchens), everyone happy, or beat Chef Crumble's coins. Relaxed has no timers, so its goals there are the gentle ones. A missed goal says "So close!" with a free Try again, and the shift's coins are kept either way.
- **Rewards for finishing a chapter:** coins (150 rising to 800 for the last one), one piece of the new **Grandma's Kitchen** decor set (set 36, never sold: its page says "Found in Story mode" and counts pages), the chapter's sticker, and on chapters 2, 4, 6, 8 and 10 a chef outfit piece: Recipe page clip, Grandma's specs, Recipe page card, Recipe book (held) and Story medal. The last chapter adds a Story finished sticker. The Trophy room's bottom shelf has a fifth spot, the Story book, which turns gold with all ten pages (18 trophies in all).
- **Kept apart from the old goals:** the story set doesn't count for the Diamond stickers, the "open every set" rules, chef levels, shop fronts or the Top sets gem. Online rooms send it as no piece, since the relay knows sets 1-35.
- **Not in Kids mode:** the Kids title has no Play screen, so Story isn't there, and Kids mode hides the Grandma's Kitchen set unless the chef already has a piece of it.
- Saved as `save.story` (levels won, stories read, chapters rewarded), so Save & Sync carries it. Looking at the story screens changes nothing in the save.
- Also fixed: under a heavy load the first frame could step the game clock back a hair, which could crash the gold sets' sparkle; the clock now never goes backwards.
- Tests: new `story.mjs` (the Play card, the map and locked chapters, the story card once, all 35 levels starting with their goals in Normal and Relaxed, a win, a missed VIP goal, chapter rewards once, the whole story and the secret recipe, the set never sold, the wardrobe pieces, Kids mode, the relay, the Trophy room). `trophies`, `wardrobe`, `wardrobe-fit`, `boutique`, `chef-levels` and `gold-decor` know about the story set and pieces. About 50 tests pass; layout-lint matches its baseline.

## v0.99 release

- Released Dec 19: smoother screen changes (below). The wipe holds at its covered middle while a new screen builds its drawings, and leaving My Café or the decor pages no longer repaints their previews.
- `CACHE` in `sw.js` is `pocket-cafe-v0.99`; `WN_VER` is `v0.99` (no What's new items, per Jared).

## Smoother screen changes (after v0.98)

- Jared picked the speed idea from the "not shipped yet" list: the first frame of a new screen builds its cached drawings. On an iPhone-sized screen that's a full-screen background at 30-65 ms, My Café's kitchen preview at about 70 ms and the Play page's pictures at about 30 ms.
- **The wipe holds while it's covered:** the new screen is first drawn at the wipe's middle, when the screen is fully covered and the cupcake stands still. The wipe now waits there until a frame builds nothing new (at most 8 frames), then opens from the start. Before, it jumped ahead after the slow frame, and a second slow frame could land as it opened.
- **Leaving a screen no longer repaints its previews:** My Café and the decor pages dropped their room previews the moment you tapped away, while the old screen was still showing for half the wipe, so it painted them again (up to 70 ms) as the wipe began. They're now dropped when the wipe covers the screen.
- **Numbers** (the slowest frame you can see during a wipe, iPhone 14 Pro Max size, test browser): to the map 146 → 26 ms, to My Café 101 → 18, back to the title 61-70 → 17-21, the map again 51 → 25. The still cover lasts 1-3 frames longer on a first visit. `CACHE_BUILDS` in `c_art.js` counts built drawings; `updateTrans` in `e_screens.js` holds.
- Tests: about 50 tests run against this. `lost-stars.mjs` had been passing or failing by luck since random orders (a fresh start draws new star goals), so its check now starts levels on their fixed orders, as the game's own star fix does. The game itself was fine.

## v0.98 release

- Released Dec 19 with everything since v0.97: all collection sets on one Decor collections page (with the Shop front button), short café names and better spacing on its buttons, page numbers beside each set's name, and shop fronts and kitchen equipment shown in the previews. Every purchase now asks "are you sure?" first, with no card afterwards, and Donut Dock needs just one tap on a dough to start a donut.
- `CACHE` in `sw.js` is `pocket-cafe-v0.98`; `WN_VER` is `v0.98` (no What's new items, per Jared).

## Every collection set in one place (after v0.97)

- Jared (Dec 19): "All of our collection sets should be in the same location. The front shop is not in the same spot on the indoor shop."
- The shop front sets now live on the Decor collections page with the decor sets: its row of cafés (Pocket Café, Pizza Place, Taco Town, Pasta Palace, Burger Bar) ends with a **Shop front** button. The shop front page has the same title and row, with Shop front picked, and a café's button goes straight back to that café's decor sets. They switch at once, like tabs. Back still goes wherever you opened the page from (the Shop, My Café or the title).
- The Shop's Decor tab buttons and My Café's Get more fronts open the same page, on the Shop front button.
- Jared: "Fix the spacing on the buttons as well." The café buttons now use short names (Café, Pizza, Tacos, Pasta, Burgers, then Shop front, or Front on the smallest phone) with proper room either side of the words; the whole names filled them edge to edge. On both pages' set panel the set's name and its grade line ("Common  0 of 8 done") moved up, so the grade tag no longer touches the tiles. Kids mode keeps the five café buttons, since it has no shop fronts.
- Jared: "Be sure to add the page numbers for the decors." Each set now shows its page number in a small pill beside its name ("1 / 35", "20 / 35"), on the decor page and the shop front page alike. It counts the sets the chef can see, in the order the arrows step through them (Kids mode leaves out the prestige sets it doesn't show).
- Jared: "Be sure the upgrades are added to the previews." He picked two (the decor previews already showed the Shop's decor upgrades and the makeover level):
  - **Makeovers tab:** the Now and Next café pictures wear the shop front pieces you've put up, as the title and Food Street do.
  - **Kitchen equipment in the decor previews:** "Try it in ...", the zoom, My Café's Decor picture and the colours studio now show the café's real kitchen: the ovens, stations, drink shelf, plates and play upgrades you own, at the level you'd play next (locked stations dimmed with a lock, as in the kitchen), with the decor being tried. It's the kitchen's own drawing, as a wide phone shows it, painted once per look (`kitchenShot` in `u_studio.js`), so pages stay quick. It's a still picture: the lamps no longer sway in it.
- Tests: `fronts.mjs` has five new checks (31 in all): switching both ways, Back from either page, Kids mode's five buttons, the Makeovers tab's front, and the decor preview's kitchen leaving the page as it was. kitchen-style, my-cafe, boutique, gold-decor, play-upgrades, town-ups, layout-lint, navigation and smooth pass. layout-lint, navigation, my-cafe, boutique and smooth pass.
- Jared: "When you purchase something ... the pop up that says stay or leave doesn't pop up. We just want the are you sure button." The "It's yours!" card after buying (View in My Café / Keep shopping) is gone. Every coin purchase now asks first, with Cancel or Buy for X and the sum ("5000 coins - 80 = 4920 left"):
  - the Shop's Kitchen, Guests and Decor cards (the item's name, what it does, and its level);
  - the Makeovers buy (with a picture of the new look);
  - the Chef tab's Buy (the chef wearing it).
  The decor sets and shop fronts already asked first. Cancel or a tap outside closes the card, and a quick second tap from the one that opened it doesn't buy. Finishing a whole decor set still gets its celebration card, now with just "Hooray!" (and "Put it all up" if it isn't up), so it stays on the page.
- Tests: `navigation.mjs` checks asking, Cancel, a tap outside, a quick double tap, Buy and the makeover. `wardrobe.mjs`, `play-upgrades.mjs`, `progression.mjs`, `town-ups.mjs`, `district.mjs`, `ups.mjs` and `boutique.mjs` buy through the card. Layout-lint checks it on every screen size.
- Jared: "In the donut shop why are there two donuts that you have to click." Donut Dock's base was a board of plain donuts, and its first dough (Classic) looked exactly the same, so every order started with a donut and then another donut. Now a dough board (Classic, Chocolate or Strawberry) puts the donut straight on a plate. The plain board is gone. The three doughs moved one column left on the bakery grid, which leaves a gap before the toppings. The hints, the level-1 recipe strip and the test bot follow. `kitchen-style.mjs` lets a kitchen with no base board pass as long as every counter item sits on a bakery column.

## v0.97 release

- Released Dec 19 2026: the Diamond decor set's goal back at 115 stickers, and a bigger Biscuit by the café door. `CACHE` is `pocket-cafe-v0.97`.

## Tests tidied, Diamond goal fixed, Biscuit bigger (after v0.96)

- Jared (Dec 19): "1 and 2" (fix the old test failures; a bigger Biscuit).
- The tests that looked broken: coin-balance and taco pass now; dishes and street only failed because they were run without their own arguments (`dishes.mjs <absolute html> <out.png>`, `street.mjs <absolute html> <outdir>`), and both pass.
- chef-levels caught a real bug: the shop front stickers from v0.94 (`front_first`, `front_set`) raised the Diamond decor set's goal from 115 stickers to 117, so a chef who had every sticker found the set locked again. They're now left out of that count (`DIAMOND_SKIP`, in `zy_fronts.js`), as earlier late stickers are.
- Biscuit is bigger (`PUP_R` 50, was 38: about three quarters of your chef's height) and sits by the café door, between the window and your chef, instead of the far left, where the café tables from the level 2 makeover covered him on iPads. His tap area stays clear of the Play button and your chef.

## v0.96 release

- Released Dec 19 2026: the redesigned Home screen café (bistro tables, market umbrellas, café chairs and a nicer building) and the strolling critters at the size of your chef. `CACHE` is `pocket-cafe-v0.96`.

## Home screen café redesign (after v0.95)

Jared (Dec 19): "fix up the shop on the main menu. Have it match the new theme as the chairs and umbrella look outdated and the store could be slightly better looking."
- The café makeovers' sidewalk sets (level 2 and up) were a flat umbrella over a white oval with two squares for chairs. Each side now has a market umbrella (striped panels under a dome, a frilled edge, a brass knob, a wooden pole), a round marble-top bistro table on an iron stand with a coffee and a mini cupcake, and two curved-back café chairs with a heart in the back and a cushion in the café's colour (`sfBistro` in `c2_art.js`).
- The building: a roof ledge, corner columns, a skirting band along the bottom of the wall, a soft light from the upper left, frames round the window and the door, shaded door panels with a lit edge, a sill under the window (until the flower box replaces it), richer flower box flowers, lamps with a glow, piping on the awning's scallops, string lights on a drooping wire, terracotta planters with leaves and flowers, and a soft shadow where the café meets the pavement. Every makeover keeps its own colours (the frames use each look's `wains`).
- The pieces are one set of functions (`sf*`); `drawStorefront(t, P)` asks the shop fronts for each spot, so the plain café and a café wearing some front pieces share one drawing (the copy in `zy_fronts.js` is gone).
- Jared (Dec 19): "have the other characters be the same size as the user characters." The critters strolling past the café are now the size of your chef by the door (`TITLE_WALK_R = TITLE_CHEF.r`, was r 28), with a matching shadow, a gentler hop and a tap area for the whole figure; they walk in front of your chef, so a tap on one comes first.

## v0.95 release

- Home screen: the animals walking past are in front of the café instead of hidden behind the buttons, and Biscuit is off the plant pot
- No more cream plates under the animals' feet (the floor ovals are gone from every picture)
- Your chef stands outside the café door, sized to the door, and hops when tapped

### Home screen characters

- The critters strolling past the café walked at y 524, behind the four big buttons (500 to 612), so only their ears showed. They now walk at `TITLE_WALK_Y` (495, in `e_screens.js`), on the pavement just above the buttons, in front of the café. The Kids-mode tap that makes one hop and giggle uses the same line.
- Biscuit the puppy stood on the left plant pot on a 4:3 iPad (x 100). He now sits at x 56 (or 130 in from the left edge of a wide screen) with his feet on the pavement (y 452). His tap stops above the Play button.
- Jared (Dec 19): "little things at their feet that shouldn't be there". Every animal picture had a solid cream oval under its feet, left from being cut out, which showed as a pale plate wherever it stood on something that isn't cream (the café wall). `tools/charpics.py` now takes it off when it builds `o_charpics.js` (`unfloor`: a flood fill from the oval's bottom edge, through cream and the pale glow behind the legs, stopped by the outlines). The measured points come from the picture as it was, so every hat and held item fits as before (the wardrobe-fit test passes unchanged), and the pictures are 51 KB smaller. The title's walkers and Biscuit get a soft grey shadow on the pavement instead.
- "In the window your character is cut in half": the title's door window drew the chef as if behind a counter (cut at the chest, `window` in `picChefCritter`), with no counter there. Jared then asked for the chef to stay half seen, with no cut edge showing as it hops: the whole standing chef is drawn (r 26) and the window's bottom edge hides the lower half; even at the top of the hop the feet are still below the window. Then: "Have the character actually stand outside the door and make sure they are properly sized to the door." The chef now stands on the pavement in front of the door (`TITLE_CHEF` in `e_screens.js`: x 682, feet at 492, r 58, about 70% of the door's 202 height), with a soft shadow, breathing and a little sway, and no hop. A tap on the chef makes it hop with hearts (`titleTap`, both modes); the rest of the café still opens its shop fronts.
- `smooth.mjs` pins `ordersFixed` so it measures the same orders its budgets were set for. It had been flagging kitchens since random orders.

## v0.94 release

- Shop fronts: 35 sets of pieces for the café on the title screen, bought like the decor
- My Café holds every look: Decor, Front, Chef, then Kitchen, Items and Rewards
- The Shop's lists scroll instead of using More pages
- Random orders: every level has new guests and orders each time it starts (games played together keep one shared list)

### Shop fronts, one place for every look, a Shop that scrolls, and random orders

- **Shop fronts** (Jared, Dec 19: "Can we do more customization for the main screen shop ... Do it how the decor collections is. Give it a ton of options you can buy."; `src/zy_fronts.js`). The café on the title screen now has its own collection, built like the decor sets: 35 sets (one for each decor collection), each with ten pieces (Awning, Walls, Door, Window, Sign, Flower box, Lanterns, Planters, Bunting, Doormat) and a bonus Crest for finishing it. That's 350 pieces. The same Chef Level opens a set (prestige sets by their feat, Solid Gold last). They use the same grades, Common, Rare (brass) and Epic (brass, pink and beads), and they cost coins only. You can mix and match piece by piece, use Buy all (asks first), or Use full set. Nothing owned is ever lost. A spot left empty keeps the café makeover's own look. To open it: tap the café on the title (not in Kids mode), Shop fronts on the Shop's Decor tab, or My Café's Front tab. Back goes back to where it was opened from. Two new stickers: "New shop front" and "Fancy front". Food Street's bakery card and My Café's café card show the front too; the Makeovers tab and stickers keep the plain makeover pictures. Saved per chef in `save.fstock` and `save.front`. Nothing goes to the relay.
- **My Café is the one place for every look** (Jared, Dec 19: "Let's have a customization page for all of our custom stuff ... Keep it my cafe but add in the customization stuff there."). It has six tabs: Decor, Front, Chef, Kitchen, Items, Rewards (Equipment and Inventory are now called Kitchen and Items, so six fit on one row).
  - Front shows the shop front's picture and all eleven spots on one page. Tap a spot for the next piece you own for it; it's saved at once. Plain takes everything down (still yours), and Get more opens Shop fronts.
  - Chef shows the chef as everyone sees them, plus what's on for each kind (Hats, Face, Hold & pins, Card). A tile or Dress up opens Dress up at that kind, and Get more opens the Shop's Chef tab. Both come back to My Café.
- **Random orders** (Jared's wife, Dec 19: "each order should be random as when she starts the level it's always the same thing"). Every level used the same guests and orders on every try (a fixed seed per level). Now an ordinary level draws fresh guests and orders each time it starts, in every shop and Food Street kitchen; Chef Challenge and Team Cook top-ups are fresh too. The level still sets the number of guests, how big orders get and the new food it shows off, and the star goals come from the orders drawn, so every try is as fair. Games played side by side keep the level's fixed orders so everyone gets the same guests: Kitchen Clash, Online Clash and Knockout (local and online). The old-stars fix still works its goals out from the fixed orders, as they were when those stars were won.
  - Tests: new `tools/test/random-orders.mjs` (13 checks); lost-stars, perks (now pinned to fixed orders, since it starts a level twice), district, progression, goals, daily, difficulty, knockout, teamcook, beat, online-kitchens, online-knockout and live-clash (local relay) pass.
- **The Shop scrolls** (Jared, Dec 19: "clean up the shop page to be easier to understand. Allow for scrolling." / "Keep tabs, add scrolling"). The Kitchen, Guests and Decor tabs no longer use five cards a page and a More card. A long list scrolls: drag it, or use a mouse wheel. It has a scroll bar and a little bobbing arrow while there's more below, and a card is bought when the finger lifts without moving. The Decor tab's bottom row is now Colours, Decor sets and Shop fronts.
  - Tests: new `tools/test/fronts.mjs` (26 checks: title tap, Kids mode, buying, short coins, locks, Buy all, Use full set, book, zoom, plain makeover pictures unchanged, the Shop's button, My Café's Front and Chef tabs, saved). navigation, play-upgrades, district and progression now tap cards by press-and-lift. layout-lint has the shop-front pages, cards and My Café's two new tabs: the old 31 findings plus the same piece-tile notes the decor set page has. smooth has budgets for the fronts, the book and the title with a front.

## v0.93 release

- Rare and Epic set pages look premium (brass frames, grade tags, sets done)
- Buy all: buy a decor set's missing pieces in one go, after a card that asks first
- Online play switches on when a grown-up makes an account (never in Kids mode; Settings can switch it off)

### Premium set pages, Buy all and Online at sign-up

- **The set page wears its grade** (Jared, Dec 19: the decor should make you want to grind; the book looked premium but a set's own page didn't). Looks only: prices, unlocks and saves are the same. On the decor shop's set page, every everyday set shows its grade tag (Common, Rare or Epic) beside how many sets of that grade are done ("3 of 12 done", "All 12 done!" in green). Rare sets get a brass frame and brass-rimmed tiles; Epic sets add a pink line inside the brass, a pink line in each tile and three twinkles (none with Reduce motion). Common stays plain, so each step up looks richer. The Premium, Legendary and Mythic sets keep their own frames.
  - Tests: layout-lint (back to the 31 known findings), boutique, gold-decor and smooth.
- **Buy all** (Jared, Dec 19). In the decor shop's Try set view, the big button reads "Buy all for N" (N is only what the missing pieces cost, same prices as one at a time) once a set is open. It always asks first: a card shows the set, "The N missing pieces and the bonus clock", and the sum (coins - cost = left). Short of coins, it says how many more are needed and offers "Choose a piece" instead. Buying puts the whole set up in that shop, clears a decor goal for that set, and opens the set's finished card (grade card or rank card). Locked sets can't be bought this way.
  - Tests: new `tools/test/buy-all.mjs` (14 checks), boutique, gold-decor, trophies, mastery, navigation, smooth; layout-lint has the card (decor-buyall-card), 31 known findings.
- **Online play on at sign-up** (Jared, Dec 19; CLAUDE.md updated). When a grown-up makes an account, Online play switches on for that device's chefs: every chef that isn't a Kids chef, and new chefs made later. Kids mode still never shows it, and Settings can switch it off per chef. Signing in to an account made elsewhere doesn't change anything. The sign-up card says so.
  - Tests: accounts.mjs (guest starts off; sign-up turns on the current chef, other non-Kids chefs and new chefs; Kids chefs and sign-in stay off).

## v0.92 release

- Trophy room: every shop's trophy, its stars and crowns, and the decor sets by grade, in one place (My Café, top right)
- Smoother menus: Critter friends, My Café's Decor page and the decor shop paint their pictures once
- More room for buttons: My Café's panels, the top decor sets' buttons, and the Back button on iPad no longer crowd or cover a panel

## Trophy room and smoother menus (v0.92)

- **Trophy room** (Jared, Dec 18: "Your recommendations"; `src/zx_trophies.js`). Opened from a gold trophy button at the top right of My Café (the title's pale trophy is the leaderboard). Three shelves: the five cafés (name, then stars until mastered and crowns after), the eight Food Street kitchens, and the decor gems (Common, Rare, Epic, and a gold one for the Premium, Legendary and Mythic sets) with how many sets are complete. A trophy is gold once its shop is mastered and a pale cut-out until then. Tapping one opens its card with stars, crowns and what's left to earn, read out loud for children who don't read yet. The title shows trophies won out of 17. It only reads the save: offline, nothing to buy, no timers.
  - Tests: `tools/test/trophies.mjs` (25 checks on a phone and an iPad), the Trophy room and a trophy's card in `layout-lint.mjs`, and a paint budget in `smooth.mjs`. Each shelf is one tap strip and the nearest trophy answers, since eight trophies are too close on a small phone for separate 44 px tap areas. Corner buttons a later file adds go through `fitHud()` (zo_layout.js), and layout-lint now compares only the outermost top-right button between menus.
- **Speed** (the speed check of every screen): Critter friends' ten cards cast cached shadows (`softShadow` takes a fill opacity now, for the cards of critters not met yet): about 30-40 ms a frame down to 16 on a 3x phone. The room preview in My Café's Decor page, the decor shop and the Shop studio is painted once per look, with only the swaying lamps and a luxe set's sky and glints live: 1,425 shapes a frame down to 89, and 25 ms down to 13-16. It matches the old preview pixel for pixel, apart from 14 pixels on one luxe set.
  - `tools/test/smooth.mjs` now times the menus too (Critter friends, Goals, the albums, Play, Knockout, Online, My Café's Decor page, the decor shop's set, luxe and book pages, and the Trophy room), with budgets about 1.3x what they need and no live soft shadows allowed.
- **Button spacing** (Jared, Dec 18: "buttons that need more spacing... too close to some borders. Or some are overlapped"). My Café's panel starts 4 higher, so the Decor page's Sets / Colours / Pieces, the Inventory filters and the Equipment tiles sit 15 inside its top edge and 11 above its foot (they were 11 and 5). The Diamond / Gold decor page's All sets and Try set line up with the tiles, clear of the gold frame. On an iPad (and the smallest phone) the Back button is drawn a little smaller so it no longer covers the Goals and Trophy room panels' corner, and the Trophy room's panel starts at HDR.row2 like Goals. The Chef tab's Hats / Face row no longer overlaps the Shop tabs' tap areas, and Save & Sync's card dims the page with the same `dim()` as every other card.
  - `layout-lint.mjs` checks spacing now: a drawn button keeps 8 from its panel's border, buttons never overlap and keep 8 apart, a corner button covers no button, panel, title or coins, and no two tap areas overlap at any size. Buttons under a dimmed page or a later card are left out. The findings are back to the 31 known ones on the smallest phone.

## v0.91 release

- Knockout party · up to 10: friends on their own devices, one code, the lowest score out each round
- Food Street stars now count on the Easy, Normal and Hard leaderboards
- Smoother menus: panels' soft shadows are painted once (Goals, Play, the sticker albums, Online, Knockout, Save & Sync)

## v0.90 release

- Crown days (3 stars, no guest lost, nothing burnt), Master shops and a gold trophy on the shelf
- A premium look for the everyday decor sets: Common, Rare and Epic grades, redrawn pieces and patterned walls
- A new collection book, a card for finishing any set, and Common, Rare and Epic collector stickers
- Leaderboard rows without the chef number
- Online Knockout parties and Food Street stars on the boards are built but wait for the relay update (v0.91)

## Mastery, premium decor and set celebrations (v0.90)

- **Mastery** (Jared, Dec 18: "Yes" to mastery rewards, something to chase once a shop's levels are won; `src/zv_mastery.js`). Works offline and needs nothing from the relay.
  - **Crown days:** a level played on Normal or Hard with 3 stars, no guest walking off and nothing burnt earns that level a crown. It shows top-left on the level bubble (the Hard chili stays top-right), and the results card says "Crown day!" with a crown landing on the middle star. A 3-star day that just missed says why in the pill under the stars ("A crown needs nothing burnt", "...every guest served", or on Easy "Win on Normal or Hard for a crown"), only when there's no other news for that pill. Not in Relaxed, Chef Challenge, Free Kitchen, Beat codes, Team Cook, clashes or online games.
  - **Master:** 3 stars on all 20 levels of a shop, won on Easy, Normal or Hard (a Relaxed day always gives 3, so Relaxed stars don't count; stars from older saves do). The street card's stars become a gold "Master" pill, Chef records shows a crown beside the stars, and the results card says "<shop> mastered! A gold trophy".
  - **Gold trophy:** a mastered shop's kitchen gets a gold trophy with the shop's colour star on the shelf, where the little plant or jar stood (the left shelf; the bakery's right one). Only in the chef's own kitchen, behind every station, guest and bubble.
  - **Stickers:** Crown day, Crown collector (all 20 crowns in one shop), Shop master and Grand master (every shop and kitchen). They're left out of the Diamond decor set, so that goal doesn't move for chefs already close to it.
  - Tests: `tools/test/mastery.mjs` (22 checks and pictures of the trophy in three kitchens, the map crowns, the Master pill and the results card on 852x393 and 568x320).
- **Premium decor** (Jared, Dec 18: "make the decor collections look a little bit nicer. A more premium look. Something that makes you want to grind to get them"; `src/zw_decor.js`). Looks only: prices, unlocks, saves and the relay's room data are unchanged.
  - **Grades:** the everyday sets are graded Common (the first eight), Rare (the next twelve) and Epic (the last nine before Premium), and each step looks richer. Rare adds brass rims, blossoms and a brass rail on the counter; Epic adds beads, tassels and gold trim. Premium, Legendary and Mythic keep their own art.
  - **Pieces:** every piece of an everyday set is redrawn with real shading: glazed pots, glass globe lights with a warm glow, drapes with tiebacks and a scalloped valance, tufted booths with brass posts, glazed tiles, a panelled counter, a brass-rimmed clock. Sizes and places are the same as before, so nothing moves in the kitchen.
  - **Wallpaper:** a set's wall is now a real pattern (stripes, trellis or damask, by set) in its colours, with no repeated badges, so it stays calm behind the food.
  - **Collection book:** each card wears its set's colours and wallpaper across the top, the badge sits in a medallion (brass from Rare up), and a grade tag sits top-left. A finished set gets a gold frame, a gold bar, "Complete" and a shine (Epic adds twinkles); a locked one shows its colours dimmed behind the lock.
  - **Finishing a set:** every set now gets a card when its last piece is bought (before, only Premium and Legendary did): the café in the full set, the grade tag, brass from Rare up, and how many more sets of that grade are left for the grade's sticker. New stickers **Common collector**, **Rare collector** and **Epic collector** (every set of that grade; chefs who already have one get it when they next open the decor shop). Like the mastery stickers, they're left out of the Diamond set.
  - Speed: the book's cards are painted once and reused (`paintOnce`), so only the shine and twinkles redraw; about 7–10 ms a frame on a slowed-down test, the same as before.
- Jared (Dec 18): "Why is there a number beside the names on the leaderboards": each row showed the chef's relay number (#12) next to the name, which only repeated "Chef 12" and meant nothing once a name was approved. Rows now show the name, YOU on your own row, and the score; your panel says "Rank 3" without the number.
- Housekeeping: `visits.mjs` reads the studio and Break tie buttons from the game again (they had moved), so every test passes.

## Online Knockout, Food Street stars on the leaderboards, smoother menus (v0.91)

- Built in v0.90 but switched off until the relay was updated (`RELAY_V90` in `src/t_board.js`). Jared deployed the relay on Dec 18; the live relay answered a party room (no leaderboard writes), and v0.91 turns both on.
- **Smoother menus** (speed check of every screen, Dec 18): menu panels blurred their soft shadows live every frame, which is slow, Safari's canvas most of all. `softShadow()` (`r_ui.js`) paints the same shadow once, cast by the fill and the outline as before, and 33 menu panels use it (kitchen art, already cached, and see-through panels are unchanged). On a 3x phone in the test browser: Goals 40 → 22 ms a frame, the sticker albums 32 → 18, Play 27 → 20, Online 18 → 11. The collection book's cards are painted once too (v0.90).

- **Online Knockout** (Jared asked for Knockout "up to 10 players"; the one-device version came first in v0.78). On the Online screen, under Make a code and Join a friend, **Knockout party · up to 10** makes a 4-number code; friends type it in with Join a friend. The party lobby shows every chef's animal (no names), how many are ready, and for the host the shop pills (the first five shops or Mix, a new shop each round) and Start, which needs two chefs.
- Every chef cooks in their own kitchen at the same time, and only points go through the relay. When the clock runs out, the host adds them up and the lowest score is out (fewer slip-ups wins a tie), the same rule as one-device Knockout. The standings show for 7 seconds and the next round starts by itself (45 seconds with 2 or more than 6 chefs, 60 otherwise). A knocked-out chef watches the rest with Leave. Coins for the place reached, the Knockout stickers for the winner, and the host can Play again with the same party.
- Gentle failure: a chef who leaves or loses the connection is out (last of those cooking). If the host leaves, the party ends for everyone with a "The host left" card and coins for the place reached. Home during a round asks before leaving. No pausing, since the others keep cooking.
- Kid-safe like Online Clash: off until a parent switches Online on, never in Kids mode, no chat, no names. The relay (`server/server.js`, party rooms) passes only seat numbers, chef animals, shop ids and points, rebuilt from fixed fields, and keeps nothing. Code in `src/zu_koonline.js`; the relay protocol is in `server/README.md`.
- Tests: `tools/test/online-knockout.mjs` (24 checks: three browsers on a local relay through rounds, knock-outs, the final, coins, Play again, a chef leaving, the host leaving, and the relay's field checks, ten-chef cap and host-only rounds; screenshots in `docs/review/online-knockout/`).

- Jared (Dec 18): "My wife still says her stars don't match up on her leaderboard." Her save (checked on a local relay only): the game showed 480 stars, all won on Hard, and the Hard board showed 300. The Easy, Normal and Hard boards counted only the first five shops, so her 180 Food Street stars never reached the board, and with every first-five level done she was stuck at 300.
- The difficulty boards now count every shop with a level map, the first five and the Food Street kitchens (`boardStarShops()` in `t_board.js`, the same shops as `totalStars()`), each on the setting it was won on. Relaxed stars still stay off. The old all-difficulty board that games older than v0.55 use keeps the first five shops (300 stars).
- The relay (`server/board.js`) accepts up to 1200 stars on each difficulty board (13 kitchens of 60 now, room for more). **Deploy the relay before the game goes out**: a relay that hasn't been deployed refuses a total over 300, and the game would fall back to the old board until it is.
- Tests (stars): `board-stars.mjs` case 7 (Food Street Hard stars reach the Hard board; Relaxed ones and the old board don't change), `leaderboard.mjs` bounds (780 accepted, 1201 refused), `lost-stars.mjs` counts the map over every kitchen.

## Leaderboard chef and an easier Dress up page (v0.89)

- Jared (Dec 18): "The leaderboards has an issue where your character isn't the same as the one you have on your screen." The board picked a face from the chef number for every row, yours included. Your panel and your YOU row now show your own chef, dressed, the same picture as the Online Clash and Team Cook bars. (The relay keeps no look, so other chefs keep the face from their number.)
- "The characters on the home page that are walking are cut in half": the walkers were drawn as head-and-shoulders badges (the picture code takes a small critter without `hopT` for a badge; walkers only got it when tapped). They now start with `hopT: 0`, so they stroll as whole little figures with their feet on their shadow, a little bigger, and the tap area covers the whole figure.
- "The accessories page so it looks better and is easier to navigate": Dress up and the Shop's Chef tab are one scrolling list instead of pages of five with a More tile that only went forward (Hats had 9 pages). Each kind of piece has a heading with how many are owned, the next row peeks out so it's plain there's more, a scroll bar shows where you are, and the mouse wheel works on a computer. The animal picker's arrows are bigger (44 CSS px on the smallest phone).

## Custom hat fits and dressing room updates (v0.88)

- Hats and headbands follow each chef's head shape. The frog has a new brow and wider face to give hats more room above the eyes.
- Dressing room and profile cards center the whole outfit. Clips and glasses fit around the hat, and guest accessories follow each expression.
- Headphones and earmuffs are retired. Older outfits can still load with their other pieces in place.

- Jared (Dec 18) asked for a red pirate bandana and aviator goggles on the exact bear, then for them in the game: two new hats in the Shop (Pirate bandana 550 coins, Aviator goggles 700), painted in Figma in the characters' style and fitted to all ten chefs. The bandana wraps the top of the head with its knot at the back and the ears tucked behind it; the goggles sit pushed up on the forehead, their far strap hidden behind the head, higher on the frog so its eyes stay clear. Review sheet `docs/review/paint/bandana-goggles.jpg`.
- The chef hat, headband and visor on the cat, fox and chick: the ears (and the chick's tuft) now tuck behind the hat instead of being drawn over it, which left a cut line at the ear's base (`docs/review/paint/ears-behind.jpg`).

## Chef wardrobe and the chef's own screen (v0.87)

- Jared (Dec 17): "Should also add name change to the icon where your level is instead of leaderboards. Also more customization for your personal character on that screen. And then in the shop you can add more stuff to buy for your character." Code in `src/zs_wardrobe.js`.
- **The chef screen** (the title's chef button, "Who's cooking?"): the playing chef on their own card, their Chef Level (medal, title, bar, stars to the next level), their leaderboard name with **Change name** (the same name card and grown-up approval, "Grown-up: say yes" included; "Waffle7 waits for a grown-up" while it waits) and **Dress up**; the family's chefs to switch to sit beside it, 2 x 2. The leaderboard has no name button any more (Jared, Dec 17: "Remove the name change from leaderboards"): its panel shows the name, or "Chef ####" and the waiting name, and "Pick a name on your chef page" when there is none. Kids mode: no name, dressing up stays.
- **The wardrobe:** four tabs (Hats with hair clips, Face with blush, Hold & pins, Card), owned items in a grid that pages, a big live preview and **Wear it**. Nothing is saved before Wear it.
- **The Shop's Chef tab:** every item with its price, coins only. Tap to try it on, Buy, Wear it. 69 items: free starters (today's five hats, glasses, a whisk, the plain card, pink blush and "nothing" in each slot), most 150–2,500 coins, a few opened by Chef Level (gold medal Lv 15, gold crown Lv 30, gold frame Lv 33) or a sticker (beret: serve a food critic; gold whisk: 25 in a Chef Challenge; rainbow card: 250 smiles), and one piece per prestige set earned by its feat, never sold (Crystal tiara, Platinum medal, Diamond specs). Prices and unlocks come from one table, `WARD`.
- **Head pieces only** (Jared, Dec 17: the characters become the Figma pictures, which can't wear anything on the body): the first draft's outfits, fabric and fur colours and neck wraps are gone (never released, so no save holds them), and 10 head and face pieces are added (cap, chef headband, visor, earmuffs, bunny ears, star crown, monocle, star, cherry and pearl clips). A v0.86 save loads with the wardrobe empty but for the free starters.
- Owned items stay owned and live in the chef's save (`save.ward`), so Save & Sync carries them; what the chef wears is on the profile (`wh`..`wk`), and a new look alone is backed up. Old saves load wearing today's hat; Wear it keeps the old hat number up to date for older games.
- Kids mode: the prestige pieces stay hidden unless already earned, level unlocks use Kids mode's own scale, and the Shop works as it does for decor.
- On the picture characters (v0.87, `zr_chars.js`): every piece placed from the picture's own points (`chPicHead`: top of head, head width, eye line, chin, hand). The chef is always a chef: the chef picture with the toque, the hatless chef picture with any other hat. Guests' hats, glasses and bows show on their pictures too. The chef shows on the title's chef button and door window, the chef page and picker, and in kitchens on Team Cook's and Kitchen Clash's bars (a cached sprite, no soft shadows; only the animal goes through the relay).
- **Fit check** (Jared, Dec 17: "Let's see everything, make sure everything fits properly"): every hat, clip, face piece, blush, pin and held item on all ten chefs (standing and as the kitchens' chef face), and every guest accessory on all ten animals in their three moods, in `docs/review/fit-check/` (`tools/test/fit-sheets.mjs`). Two fixes from it: hats on a head much wider than tall (the fox's cheek fluff, the hedgehog's spines, the frog's eyes on top) slid down over the eyes, so the head frame now sits no lower than a little past the eye line, and crowns sit on a short head's top; and glasses landed beside the eyes of a face turned a little, so each picture's eyes are now found by their colour (`EYES` in `tools/charpics.py`) and face pieces and blush go on them.
- **Fitted per character** (Jared, Dec 17, on the fit-check sheets: "Looks like you'll have to redo them all by character to properly sit them on there body's"): a fit table (`FIT` in `tools/charpics.py`, into `CHAR_ANCH`) for the 50 chef, hatless chef and guest pictures, each measured by eye on a fine grid: the hat seat (where a band meets the head on each side, so a hat is sized to that head and leans with it), the top of the skull, the ear sides, the clip spot and angle, both cheeks, the neckerchief's knot and the paw (with its angle and size). Hats are redrawn to sit down on the head: beanies, caps, Santa hats and nightcaps hug the dome with a cuff that wraps round it, small hats and crowns sit on the top, bows and flowers on its sides; headphones, earmuffs, heart boppers and bunny ears put their band behind the head, so it shows only above it. Glasses turn with a leaning head, stickers sit on the cheek, a bow tie is tied on the knot and a medal's ribbon meets there with the disc under it, and held items stand in the paw with the paw drawn again over the handle so the fingers wrap it (the balloon is bigger and floats out beside the head). Per animal: the frog's hats sit up on its eye bumps (and a little bigger), the hedgehog's on its spines between the ears, the bunny's, cat's, fox's, bear's and panda's across the bases of their ears, the cloud's on its fluffy top, and the penguin holds things in its flipper. Before and after: `docs/review/fit-check/before-after-chefs.jpg` and `before-after-guests.jpg`.
- **Drawn per animal** (Jared, Dec 17: "redesign each item for each set of character. Piece by piece"): every piece gets its own art for each animal in `src/art/wear/<animal>.svg` (built by `tools/wear.py` into `o_wear.js`), with the animal's ears drawn again through hats and its paw over held items; animals without art yet keep the shared drawings. **The bear is done** and waits for Jared's OK (`docs/review/wear/bear-*.jpg`); the other nine follow the [wear reference](STYLE-GUIDE.md#wear-reference) after that. The standing chef now fits its box from the worn pieces' real outline, and `fit-sheets.mjs` fails if anything leaves its box.
- Tests: `wardrobe.mjs` (61 checks, a v0.86 save included), the new screens in `layout-lint.mjs` (3 sizes, plus the 8 Chef Level screens, both hands, Kids), `progression.mjs` dresses through the new wardrobe. Pictures: `docs/review/chef-wardrobe/` (`wardrobe-shots.mjs`).
- **Painted wardrobe** (Jared, Dec 18: "use the plan … be sure it always looks the same"; the plan is `docs/research/reports/Dress up accessory fitting.md`): all 40 pieces repainted in the characters' own style (Figma), one painted picture per piece placed on all ten chefs by their fit points, glasses with see-through lenses on the eyes, the animal's own ears cut from its picture and drawn back over crowns and bands or hidden under beanies and brims, and its own paw drawn over every handle. Guests wear the same painted pieces, with their own ear layers cut from each mood picture, so a beanie hides a cat guest's ears and headphones sit on a bear guest's ears. The chef is one picture everywhere: the hatless chef with the toque painted on, so the card, Shop tiles, wardrobe preview, kitchen badge and kitchens all match. Numbers in `src/art/wear/paint.json`; how it works in STYLE-GUIDE "Painted wardrobe"; review sheets in `docs/review/paint/`.
- **Wardrobe UX pass** (Dec 18, from the review Jared passed on): every Shop and wardrobe tile names its item, with its price, its lock and rule ("Unlocks at Lv 30"), Owned or Equipped under it, and a big close-up of the piece on the chef's own animal (a blush is a swatch); tried on, worn, locked and owned each have their own shape, not only a colour. Try on, Buy and Wear it stay apart: Buy charges once (double-tap safe), never puts the piece on, and a failed save takes nothing; leaving drops the try-on and keeps a purchase; not enough coins is a gentle message. Get more opens the Shop's Chef tab on the same tab, and Back returns. Glasses and cheek stickers are separate slots (`ws`; old looks keep their sticker or glasses, Save & Sync carries it), clips move under hats that cover their spot, the chef card and kitchen badge are sized for the toque as well as the look worn (lining the two chef pictures up at eyes and feet is the wear builder's, on claude/chef-fit); the badge has room for tall hats and ears and never shows held things. Same items, prices, unlocks, coins and per-chef saves; prestige pieces still only earned. Tests: `wardrobe.mjs` (102 checks), plus layout-lint, progression, chef-levels, boutique, savesync, saves, lost-stars, coin-balance, navigation, my-cafe and smooth. Pictures: `docs/review/wardrobe-ux/` (`wardrobe-ux-shots.mjs`).
  - Needs a real device: the tile text at 568x320 is at the 11 px floor (TY.min); the dashed try-on outline and the badge (about 30 px across in Team Cook) at real size; a double tap on Buy with a finger (tested with a mouse double click); a failed save on a full iPhone (tested by making storage throw); Save & Sync of the sticker slot between two real devices (tested with the pretend cloud and a local relay only).

## v0.87 release

- New characters: all ten animals and Biscuit are the new Figma pictures, chefs and guests, in every kitchen and menu
- The chef's own screen from the title's chef button: Chef Level, Change name and Dress up
- Chef wardrobe: hats, glasses, cheek stickers, clips, pins, things to hold and card styles, bought with coins in the Shop's Chef tab
- Painted wardrobe: every piece painted in the characters' style and fitted to each animal, ears hidden under hats or shown in front of crowns, glasses on the eyes, held things in the paw; guests wear them too
- The chef looks the same everywhere: one chef picture with the chef hat painted on

## v0.86 release

- Coins come a little slower: less per order (Hard still pays the most, about 1.35× Normal a minute), half pay for replaying a level already 3-starred on that setting, or already finished on Relaxed, with a "Replay pay" tag on the results card. Smaller goal rewards for grown-ups. Stars are earned exactly as before
- My Café tidy: one place for the café's look (Sets, Colours or Pieces), even spacing, and the menus' corner buttons, title and coin pill on one header line
- Name changes reach the leaderboard: a "Grown-up: say yes" shortcut on the name card
- Layout audit: titles on the header line on the album, advent and Knockout screens; leaderboard tabs and Next inside their panels; even button rows on Goals, Save & Sync and the decor chips; the results card's unlock pill clear of the buttons
- Smoother menus: corner-button shadows are drawn once and reused

## Layout audit (v0.86)

- Jared (Dec 17): "Check for spacing errors and layout errors." Every screen was shot at iPhone 14 Pro Max (camera cutout on the left), 568x320 and iPad and looked at by eye: `tools/test/audit-shots.mjs` (97 screens) and `tools/test/contact-sheet.py`. Findings, ranked, with before crops and before/after sheets: `docs/review/layout-audit/FINDINGS.md`.
- Album, Dish albums, Critter friends, Advent calendar and Knockout titles sit on the header line (`menuTitle()`), 8–25 px higher on the iPhone. Their text is 11 px or more on 568x320, Knockout's Mix and chef count share one row with 88-tall taps, and the advent doors, album books and Knockout cards keep 8 px between taps.
- Leaderboard: the tabs span the panels (centred where they'd reach the Back button), Next sits inside the right panel (rows 56 apart), the loading message is centred. The YOUR CHEF panel is left to claude/chef-wardrobe.
- Decor collections: the shop chips span the panels; the set book stays centred and on the iPad's screen. New `rowFit()` (r_ui.js) narrows a row instead of sliding it off centre.
- Grown-up cards keep 8 px from the screen's edge (Family Settings and sign-up touched the top). Goals: Collect and Not yet one height, the two tabs one height. Save & Sync's Account and Family key pages: one column, shared edges, even gaps. The title's Save & Sync label clears the sign. The New Year garland sits inside its card, the join keypad's code row is on the keypad's columns, the Online-is-off card's notes clear its buttons.
- `layout-lint.mjs` checks rows and columns of buttons now (one height, even gaps, nothing poking out of its panel, rows centred over their panels) and measures the five screens above, a leaderboard page and the Family key page.
- Results card: the unlock pill ("9 more stars to open ...") keeps SP.m above the buttons on every size (it overlapped them on 568x320). - My Café Rewards: the cards keep SP.m from the panel's top. Not changed (other builders' screens, reported in FINDINGS): the studio's chip row, the results card's tab.

## Coin balance (v0.86)

- Jared (Dec 17): "fix the issue of coins being earned too fast. My wife is almost at 100k coins already and it's only been a day." Prices are unchanged, so saving up now takes longer. No save loses coins, and star goals and stars are unchanged.
- **Less per order:** Easy 0.72, Normal 0.85, Relaxed 0.85; Hard goes from 0.69 at level 1 to 1.1 at level 20 (its 3 extra guests matter most in short early shifts). End bonus +5% / +10% / +25%. A perfect shift pays about 35–40% less (Relaxed 29%), and Hard pays about 1.35× Normal a minute at every level (it was 1.9× at level 1).
- **Replay pay:** a level already 3-starred on the same setting pays half its shift and bonus. The results card says so with a soft gold "Replay pay" tag. First clears and levels not yet 3-starred pay in full. Relaxed too (Jared, Dec 17: "Make Relaxed replays pay half too"): a level already finished on Relaxed with a guest served pays half, so a Relaxed replay (about 76 a minute) no longer out-earns a Hard one (134). Not in Kids mode, Free Kitchen, Team Cook or the 2-player and online modes.
- **Stars didn't move:** orders still count their old value in a star tally (`P.score`, DIFFS `star`), and the star goals, kitchen star bar and results stars use it. The level card shows goals in coins.
- Goal rewards, the weekly bonus and "Earn N coins" targets ×0.62 for grown-ups (Kids mode unchanged; goals already picked keep their reward). Dish of the day +3 a dish and +15 at five. Café Town Quick play 10 an order, +20 with no mistakes, +5 a green turn.
- Tests: `coin-balance.mjs` (new: replay pay, first clears, 234 seeded shifts with the same stars under old and new pay, goal scaling, no negative or NaN coins); `coin-income.mjs` prints a summary per level with coins a minute and takes `--replay`; `layout-lint.mjs` adds the results card with Replay pay. Numbers and pictures: `docs/review/coin-balance/`.

## My Café tidy: one place for the look, and one header line (v0.86)

- Jared (Dec 17, iPhone screenshot of My Café): "Also fix the spacing here too and maybe the decor selection could be better as it has two options for changing the theme." He picked option A of two (`docs/review/mycafe-tidy/`).
- **One place:** Customize (the Shop studio) is gone from My Café. Decor's top row picks Sets, Colours or Pieces. Colours are the studio's walls, curtains & lamps and counter, with the same picture, Reset and Apply; tap a dot to pick a colour, or the tile to try the next. Same data as before (`save.rooms`), so old saves keep their colours and guests see the same look. The Shop's Decor tab button is now "Colours" and opens this section; Back returns to the Shop.
- **Spacing:** the café card alone, centred (arrows with more than one café); tabs, café row and panel share left and right edges; the Decor tab on the 8-point grid; badges inside their tiles (sets, the Inventory's New count). The panel is 16 px inside the screen on a 4:3 iPad too.
- **Header line, every menu:** the corner buttons, title and coin pill share one centre line (`hdrFit`). Phones draw the buttons smaller, with the same tap areas.
- Tests: `my-cafe.mjs` (colours: direct pick, next, covering pieces, Apply/Reset, the Shop's button, old colours), `navigation.mjs`, `town-ups.mjs`, and `layout-lint.mjs` (every My Café tab and Decor section on 8 screens, both hands; Kids mode has no My Café).

## Name changes reach the board (v0.86)

- Jared (Dec 17): "when you change the name it doesn't change on the leaderboards." The relay and the game were right (a changed name shows once a grown-up approves it), but the approval step in Family Settings was easy to miss.
- After a chef saves a new name, the name card stays open with "Saved! It shows on the leaderboard once a grown-up says yes." and a **Grown-up: say yes** button: the parent gate, then Family Settings opened at the name, where Approve name puts it on the board. "Later" closes the card.
- The board's chef panel says "Waffle7 waits for a grown-up" under the name still shown.
- Tests: `accounts.mjs` step 8 renames an approved chef through the shortcut and checks the board changes; `leaderboard.mjs` taps Later.

## v0.85 release

- Daily and weekly goals: three small goals a day and three bigger ones a week, only ones the chef can do, paid in coins that grow with Chef Level; a round teal Goals button under the title's gear
- New Year event: a "Party at midnight!" countdown and fireworks on Dec 31, a New Year look Jan 1–7, and a party (3 shifts by Jan 14) that wins a party garland and sticker; the party balloons sit under the Goals button

## New Year event (v0.85)

- Jared (Dec 17): yes to a New Year event so the holiday feel carries on after Christmas. Code in `src/zh_newyear.js`.
- **New Year's Eve (Dec 31, device clock):** the Christmas look stays. A ribbon over the awning reads "Party at midnight! 10 hours to go" (whole hours, then "Almost time!"), and after dark (6 pm to 6 am) the sky turns to night with fireworks over the café.
- **New Year look (Jan 1–7):** a new season, `newyear`. "Happy New Year 2027!" on the ribbon (the year comes from the clock), party bunting under the awning, balloons by the planters, confetti on the title and Food Street, fireworks on the title after dark. Kitchens only swap the Christmas garland for light party bunting in the same place. No stations, guests or tap areas move (kitchen-style and audit7).
- **The party (Dec 31 to Jan 14):** party balloons float under the title's Settings button and open a card. Three shifts of any kind (Kids mode's Snack Time too) win the **party garland** (gold tinsel with little party hats across the top of the kitchen window) and the **Happy New Year sticker**. The garland goes up in every café straight away, and My Café can take it down or put it back per café (Decor spot, Inventory). Missed days don't matter until Jan 14, the prizes are kept for good, and there are no coins or purchases. The Diamond set leaves the sticker out.
- Follows the Seasonal look setting like the advent calendar (Off or another season hides it all). Family Settings gains "New Year". Reduce motion keeps the fireworks still and slows the confetti. The firework sound is a soft puff on the effects volume and stays silent with Reduce motion.
- Light: the fireworks add about 30 shapes and 3 gradients a frame on the title and no soft shadows (`smooth.mjs` now measures the title on New Year's Eve, in the New Year look and Food Street with confetti). Memory unchanged.
- Tests: `new-year.mjs` (new); `layout-lint.mjs` adds the title on New Year's Eve and in the New Year look, the party card and My Café's garland page; `smooth.mjs` adds three New Year screens; `kitchen-style.mjs` takes `HOLIDAY=` and `PARTY=1`. Review pictures: `docs/review/new-year/`.

## Daily and weekly goals (v0.85)

- Jared approved (Dec 17): daily and weekly goals, a reason to come back each day.
- **Daily:** 3 small goals, new at local midnight. **Weekly:** 3 bigger goals, new on Monday. Picked by a seeded random from the date and the chef, kept in the chef's save (Save & Sync carries them).
- **Only goals the chef can do:** opened shops only, Hard after a Hard win, the Chef Challenge once open, nothing timed on Relaxed. Kids mode has its own gentle goals (Snack Time, Free Kitchen, Team Cook) in their own list.
- **Rewards:** coins sized against a shift's pay (a full day is about one early shift at Lv 1, a third of a late shift at Lv 34), growing ×1 to ×2 with Chef Level. All three weeklies pay a bonus, and the first time the Goal getter sticker (kept out of Diamond). Chef Level is unchanged.
- **Gentle:** no streaks, countdowns, notifications or network. A finished goal not collected before the day or week ends is paid anyway ("Kept for you!"). "Goal done!" shows on the results card or the next menu, never in a kitchen.
- **Where:** a round teal Goals button under the title's gear (with "!" when a reward is ready), and the Goals screen with Today and This week tabs, progress bars and Collect.
- Test: `goals.mjs`, plus the goals screens in `layout-lint.mjs`. Review: `docs/review/daily-goals/` (goal list, amounts and how they were sized).

## v0.84 release

- Chef Level fits every screen: a round level medal inside the title's chef button, and a roomier Food Street level bubble ("15 ★ to Lv 16")

## Chef Level fit (v0.84)

- Jared (Dec 17): "the level thing on the icon character doesn't fit right and the level bubble too doesn't fit the screen ... I need this to work with all screens."
- **Title chef button:** the sideways "Lv" tag is gone; the level is a round medal in the button's lower-left corner, inside its box and the safe area. The progress ring leaves a gap for the "+".
- **Food Street bubble:** 72 tall on the 8-pt grid: hat, "Lv 15 · Head Chef" and "15 ★ to Lv 16" on one row, a full-width bar under them. The cloud behind it moved clear.
- **Level-up and "Your Chef Level" cards** sit on the 8-pt grid and stay centred in the safe area; saving the level no longer flashes "Saved" on the card's edge.
- layout-lint checks all of it on 8 screens (iPhone SE, iPhone 14 Pro Max with the cutout on either side, two iPads, a small and a tall Android, 568x320), both hands and Kids mode. `chef-level-grid.mjs` draws the grids in `docs/review/chef-levels-fit/`.

## v0.83 release

- Save & Sync with a family key: a grown-up backs up every café to our own relay, encrypted on the device, and continues it on another phone or tablet with the 16-number key
- Grown-up accounts (email and password, behind the parent gate) that keep every chef in sync; the recovery key is the family key
- Usernames: letters and numbers only, a bad-word filter on the device and the relay, and a grown-up approves each name before it shows on the leaderboard ("Chef ####" until then); the pre-made nicknames are gone
- A welcome screen on a brand-new install: Play as a guest, or a grown-up signs in
- Online Clash codes are 4 numbers on a 0-9 keypad; ranked clashes keep decor sets up to 35
- Relay deployed by Jared on Dec 17 before this release (backups, accounts, names, number codes, decor cap)

## Grown-up accounts and usernames (v0.83)

- Jared (Dec 17): "Take out the pre-made usernames and allow them to be a guest when they first open the screen ... continue as guest or sign in with an email and password ... so that they can sync across all their phones." His answers: a grown-up signs in, never the child (COPPA: nothing collected from children); email and password only; usernames letters and numbers, filtered, approved by a grown-up. Design: `docs/review/accounts/DESIGN.md`; privacy policy draft: `docs/privacy.md` (for Jared to review before anything goes live).
- **First open:** a brand-new install shows a welcome: "Play as a guest" (the big default) and "Grown-ups: sign in or make an account" (parent gate first). Once, never for existing players or Kids mode, nothing blocks play, works offline.
- **Accounts:** an account is a locked box around the family key. The device turns email + password into an auth key and a box key (PBKDF2, 600,000 rounds); the relay keeps an HMAC of the email (never the address), scrypt hashes, and the family key encrypted with the box key. It can't read the password, the key or a café. Sync, conflicts and versions are the family key's, unchanged. Sessions are random tokens stored hashed (180 days unused). 5 wrong passwords lock for 15 minutes, doubling; an unknown email gets the same answer. No IPs or logs. Accounts unused for 12 months are deleted.
- **Signing in** backs up every chef on the device, fills a blank chef with the account's café, and adds the account's other cafés as new chefs while there's room (4), with a short summary ("1 café added from your account"). The rest wait in Continue my café; no chef with progress is written over or merged without the chooser.
- **Recovery key:** the family key, shown once at sign-up ("Keep this somewhere safe. Anyone with it can get into this account."). Forgot password: email, recovery key and a new password. Reset by email (Resend, a 6-digit code, no links) stays off until Jared sets `RESEND_API_KEY` and `MAIL_FROM` on Fly.
- **Account page** (Save & Sync, Account, behind the gate): Change password, Show recovery key, Sign out (cafés stay; syncing stops), Delete account (the account and every backup on it; cafés stay; offers to take the chefs off the leaderboard).
- **Usernames:** the pre-made nicknames are gone. A chef types a name on the leaderboard ("Pick a name"): letters and numbers, 3 to 12, at least 2 letters, at most 4 digits. It stays on the device until a grown-up approves it in Family Settings; until then the board shows "Chef" and the chef's number. One filter for the game and the relay (`server/names.js`): look-alikes and repeated letters, bad words inside a name, innocent words kept (Scunthorpe), names that pretend to be us. Word list LDNOOBW (CC BY 4.0). Unique on the board, case aside.
- **Numbers-only codes** (Jared, Dec 17): the family/recovery key is 16 numbers in groups of four, with a check digit that catches one wrong number or two swapped (about 50 bits, as before; testers' word keys still open). Online Clash codes are 4 numbers on a 1-0 keypad (10,000 codes, up from 4,096 food pictures); the relay still gives older games food codes.
- **Relay:** deploy with `cd server && fly deploy --ha=false` (same app and volume; `accounts.sqlite` appears beside the others; no secrets needed).
- Tests: `accounts.mjs`, `account-server.mjs` (local relay only), plus layout-lint on the welcome, account card, recovery key, name card, Account page and sign-in summary. Pictures: `docs/review/accounts/`.

## Save & Sync: family key (v0.83)

- Jared picked the family key (Dec 17): no email and no accounts. This is stage 2 of Save & Sync: a real cloud on our own relay.
- **Backing up:** "Back up this café" asks the grown-up number, then the device makes a family key: 16 numbers in groups of four, like "4821 0937 5560 2174" (five words and a number until Dec 17), shown big with "Write this down", a Copy button and "I wrote it down". The words come from 256 short, kid-safe words (food, animals, nature, things), with no two a typo apart. "We already have a family key" lets a second device back its café up into the family's key (it checks that key already holds a café, so a typo can't start a new backup by mistake).
- **Continuing:** "Continue my café" asks the grown-up number, then the key. Capitals, commas, dashes and one wrong, missing or swapped letter per word are all fine. The backed-up cafés show as before, and the one picked arrives as a new chef.
- **Family key page** (shown once a key is on the device): Show the family key, Forget this key on this device (cafés stay here; the backup stays for other devices) and Delete this backup (every café on that key leaves the cloud for good; they stay on the devices). After a delete, another device with the same key finds its café's backup gone and keeps it as a guest café: it doesn't quietly make it again.
- **Privacy:** the device turns the key into a lookup id and an encryption key (PBKDF2-SHA-256, 250,000 rounds). The relay gets only the lookup id and the café encrypted with AES-GCM, so it can't read a save or tie it to a person. It stores a hash of the lookup id, a random café slot, a version, the encrypted data and the day it was made and last used. No email, IPs, names or logs. Before a save leaves, anything with spaces or unusual characters is dropped (the game has nowhere a child types, so this only matters for a hand-edited save code). The key is about 50 bits and every guess costs the PBKDF2 work, so guessing keys is very slow even with a copy of the database.
- **Same rules as stage 1:** conflicts side by side with nothing mixed, an older device can't write over a newer backup (the relay checks the version), "Sync pending" offline, recovery copies, and gentle failure: if the relay can't be reached (or isn't updated yet) it says "Can't reach the cloud. Saved here, and it will keep trying." and does.
- **Relay:** `POST /backup` on the existing Fly.io relay (`server/backup.js`, its own SQLite file on the same disk). Only the game's own site, 40 requests a minute per IP (counted in memory and forgotten each minute), a save up to about 400 KB, 8 cafés per key, all backups under 700 MB, and backups unused for 12 months deleted twice a day.
- The released game now shows the full Save & Sync screen. It sends nothing until a grown-up backs up or continues. The pretend cloud stays for tests (`localStorage['pocketcafe.synctest'] = '1'`).
- Fixed a flaky check in `savesync.mjs` (about 1 run in 4 here, the whole save gone after a reload): the test's Playwright init script touched localStorage at the very start of the reloaded file:// page, which sometimes swapped in a fresh, empty storage area. The game wasn't at fault. The init script now only runs on the first load.
- Save & Sync's buttons and note are centred on the chef card (layout pass, commit d5e1fc2), and the screen joins the menu layout system (commit f0ae35b); both ship with the family key.
- Test: `savesync.mjs` (pretend cloud and a local relay), `backup-server.mjs`.
## v0.82 release

- New icons: simple solid symbols, white on the coloured buttons (Jared picked style D)

## Simple icons (v0.82)

- Jared (Dec 17): "Redesign the icons as I don't like the looks of them." Four styles were drawn (Sticker, Bold cartoon, Glossy candy, Simple glyphs), then B and D in the game; Jared: "D looks the best."
- **Simple glyphs** (`zp_icons.js`): one-colour symbols, white on coloured buttons and brown on light ones and the menu background, with details cut out in the button colour. Coin, star, heart and trophy keep their colour with a thin darker rim so they read on yellow and orange buttons. New music, sound and hand glyphs in Settings.
- Cut-outs are sturdier at 568x320 (map slits, book spine, keyhole, bulb). Brown glyphs on the light Settings and Leaderboard buttons are 5.2:1 to 5.8:1 contrast. Kitchen art keeps its own icons.
- Review: `docs/review/icons-v2/` (the four mockups) and `docs/review/icons-v2/final/` (before and after).

## v0.81 release

- Cleaner Soft buttons and redrawn icons across the menus (kitchens unchanged), HUD corner buttons 16 px from the side
- Chef Level from stars (34 levels), decor sets open at a level, and three prestige sets: Crystal, Platinum and Diamond

## Chef Level and prestige decor (v0.81)

- Jared (Dec 17): "Let's make a leveling system ... you have to have a certain amount of stars to open up the decor collection ... complete all the achievements, you get the diamond style."
- **Chef Level:** the 780 stars as 34 levels, easy early, steeper later. "Lv 17 · Master Chef" with a bar on Food Street and Chef records, a ring and "Lv 17" tag on the chef's button on the title. A level-up card the first time each level is reached, on the next menu after a shift (never in a kitchen), naming the decor set it opens with its emblem, or a new title, or what's next. Chefs from before get one "Your Chef Level" card.
- **Sets open at a level** instead of a star count ("Opens at Lv 23" with a bar). Every set opens at or before its old star total. Anything owned or started stays open. Solid Gold: Lv 33 and every other set.
- **Prestige sets** after Solid Gold (Mythic tag, own sheen, own sticker): Crystal (25 served in every shop's Chef Challenge), Platinum (every level of the first five shops on Hard), Diamond (every sticker that can be earned offline: 115 of 131). Hidden in Kids mode.
- **Relay:** nothing changes for the leaderboard (it never sends decor). Online Clash rooms carry set ids: older games show ids 33 to 35 as the plain café, and the relay's ranked check already caps decor ids at 24 (from before; raise it to 35 when the relay is next deployed).
- Test: `chef-levels.mjs`. Review: `docs/review/chef-levels/`.

## Cleaner buttons and icons (v0.81)

- Jared (Dec 17): "Redesign the buttons to look better and cleaner", then picked the Soft look and kept Fredoka: "I just want new icons now".
- **Soft by default** on every menu button, pill, chip, locked plate and corner button; white labels are bold with a soft shadow. Kitchen scenes keep their old drawing.
- **Icons** (`zp_icons.js`): every UI icon redrawn with thinner tinted outlines, soft fills and one highlight; button pictures are fitted to one visual size and centred by their ink.
- **HUD** Pause/Home and Hint sit 16 px from the side (top stays 10, so My Café's neon sign keeps its place). Fredoka preloads so "Saved on this device" never starts in the fallback font.
- Review: `docs/review/clean-buttons/`.

## v0.80 release

- Leaderboard stars: every opted-in chef's real totals now reach the leaderboard (Hard stars after Easy wins, stars from before opting in, retries when offline).

## Leaderboard stars fixed (v0.80)

- Jared (Dec 17): "Some of the stars still aren't showing up for some of the users... Just make sure the leaderboards work properly." Five causes were found and fixed in the game (`docs/review/board-stars/README.md`). No relay change.
- Every opted-in chef's true current totals are sent at start-up and whenever a save changes them, not only when the board opens or after a new best across all settings. Before, Hard stars on levels already won on Easy never reached the relay, nor did stars won before opting in or before the v0.67 save fix.
- Pocket Café's Chef Challenge best counts on the Chef Challenge boards.
- A send that fails is tried again: after 30 s (doubling up to 10 min), when the device comes back online and when the game comes back to the front.
- One refused answer no longer swaps the Easy, Normal and Hard boards for the old all-setting board for the rest of the visit.
- Nothing is sent for a Kids chef, or while a Kids chef is playing. Nothing new is stored. Test: `tools/test/board-stars.mjs` (local relay).

## v0.79 release

- One menu layout system from the usual design standards: 8-point spacing, one header on every menu, readable text sizes and well-spaced buttons.

## Menu layout system (v0.79)

- Jared (Dec 17): "Look online for a proper layout for spacing and any other type of layout format. Apply those."
- Standards used: an 8-point spacing scale (Material, IBM Carbon, Atlassian); space around a card never smaller than inside it (proximity); one consistent layout (Unity's mobile UI guide); 44 pt taps with 8 between them (Apple, Material); text no smaller than about 11 px on a small phone (Apple); safe areas (Apple HIG). Written up in STYLE-GUIDE 4.1.
- Every menu: Back or Home at top left with the coins beside it, the title centred at the same height, the same gaps down the screen.
- Text that was as small as 4 px is now at least 11 px on a 568x320 phone; taps are at least 44 px and 8 apart.
- Shop cards are bigger, 3x2 with a More card. My Café Decor, Equipment and Inventory show fewer, bigger tiles per page. Makeovers, the results card, Food Street's locked plates and the title's Save & Sync label are tidied.
- New test: `tools/test/layout-lint.mjs` (96 screen checks on iPhone, iPad and 568x320).
- Save & Sync's layout waits for the family-key release, since that screen changes with it.
- Pictures and the full list: docs/review/layout-standard/.

## v0.78 release

- A layout pass: Food Street's header and locked shops, the level map header, My Café's Inventory, Rewards and Equipment tabs, the Shop's Kitchen and Guests grids and the title's Save & Sync button are centred and no longer overlap.

## Layout pass (v0.78)

- Jared (Dec 17): "a lot of stuff isn't properly centered or layout isn't right on the app, go look and fix them".
- Food Street: the title sits alone and centred; the coins and Head Chef badge are a centred pair under it. A locked shop shows its whole reason on one greyed plate, and its opening price on the card.
- Level map: the coins and difficulty buttons are centred, clear of the top-right buttons.
- My Café: Inventory's right column is one centred stack; Rewards' buttons no longer run into the cards; a short Equipment list is centred with its Shop button.
- Shop: the bakery's 10 kitchen cards go four across and bigger, short last rows are centred, and the gaps are even on Kitchen and Guests.
- Title: the Save & Sync label no longer slides under the chef picture.
- Save & Sync's centred buttons wait for the family-key release, since that screen changes with it.
- Pictures and the full list: docs/review/layout-pass/.

## v0.77 release

- The last six bug-hunt finds fixed (online quit and stuck guest, Beat goal bar, chefs' outfits, full-phone copies, broken chef list), and a spacing and centring tidy of today's menus.

## The last bug-hunt finds fixed (v0.77)

- Jared (Dec 17): "make sure everything else is fixed." The six bugs the overnight hunt found but left open:
  - **Leaving an online match** goes back to Online (or the title if online play is off), not to 2 Players on this device.
  - **The online guest never gets stuck at 0:00.** If the host's end message is lost, 8 seconds past the clock the guest ends the match from its own numbers and says "No word from your friend's game, so this may differ". A late message from the host still decides, with no second award.
  - **Beat a score** shows the friend's target on the goal bar (with a trophy that lights up when beaten), not the 3-star bar.
  - **The Chefs screen** shows every chef's own outfit pieces, read from their save without changing it.
  - **A full phone** makes room for a new recovery copy by dropping that chef's oldest copies first, never another chef's while its own are left, and never the new copy.
  - **A broken chef list** is rebuilt from the saves on the device, so no chef's progress is orphaned. Their faces and Kids flags were in the lost list, so they come back with new critters.
- Test: `tools/test/bughunt.mjs` checks 14 to 19, each failing without its fix.

## Menu tidy: spacing and centring (v0.77)

- Jared kept today's menus (the redesign stays on `claude/menu-redesign`, unmerged) and asked for a light spacing and centring touch-up instead. Before/after pictures: `docs/review/menu-tidy/`.
- My Café: the panel is 10 wider each side and the Decor tab moves 11 left, so the right column no longer touches the edge (3 units of margin before, about 25 now). Set names get 86 units instead of 78. The second row has even 25-unit gaps. Equipment centres its tile rows and its Get more button.
- The Settings card is 680 wide outside Kids mode, so the toggles sit inside its stitched line. The Online-is-off card centres its two buttons.
- No layout, feature, colour or wording changes, and no tap area got smaller (`menu-shots.mjs` compares them). Kids mode and the kitchens are pixel-identical.

## v0.76 release

- Smoother kitchens (still pieces painted once) and in-game polish (Knockout bar and cards, Team Cook results, level intro tab).

## Smoother kitchens on iPhone and iPad (v0.76)

- Jared (Dec 17): "make sure the app looks amazing and nothing gets broken… everything run smooth and feel smooth." Measured first, at an iPhone 14 Pro Max (932×430 at 3x) and an iPad (1180×820 at 2x), with the CPU slowed 4× and 6× as a stand-in for older devices. The test browser paints canvases in software, like an iPhone's Safari does for a 2D canvas, so paint time is what matters.
- **What was slow:** the game's own code takes about 1 ms a frame; the rest is painting. Every kitchen frame repainted pieces that never move: the two worktops and the plate tray with their soft (blurred) shadows (the biggest single cost, about a quarter of a kitchen frame), the warm glow under each ceiling lamp, the booths and the counter rail, the decor set's flower pots and string of lights, and each Food Street cooker. Soft shadows are among the slowest things a canvas can paint, on iPhones most of all.
- **Fix:** these pieces are painted once into a small canvas lined up with the screen's own pixels and copied each frame (`paintOnce` in `c_art.js`). Each Food Street cooker is kept per look (empty, cooking, ready) and repainted only when a slot changes. Anything that moves (swaying lamps and bunting, twinkling lights, the aurora, glints, guests, food) is still drawn live, in the same order, so layering is unchanged. My Café's live preview draws directly as before.
- **Looks the same:** before-and-after screenshots of the same frames (title, map, a wipe, bakery, pizza, taco, all eight Food Street kitchens, Kitchen Clash, mixed decor sets, the Grand Bakery look left-handed, Solid Gold, Northern Lights, Candy Castle; both screen sizes) match exactly or differ by 1 to 4 colour steps out of 255 in soft edges and glows (rounding when a see-through layer is copied), plus at most about 130 edge pixels per screen by up to 38 steps where an outline's smoothing lands differently. Nothing that can be seen, but the pixels are not identical, so this waits for Jared's review before it ships (manager, Dec 17: only pixel-identical speed changes ship tonight). The bakery still matches the [bakery reference](STYLE-GUIDE.md#bakery-reference) (`kitchen-style.mjs`, at most 2 steps from before).
- **Numbers** (paint time of one frame, middle of 90 frames, iPhone size; lower is better): bakery 35 → 20 ms, Food Street 32 → 22, Dumpling Den 31 → 17, Solid Gold 37 → 23, Northern Lights 41 → 28, Candy Castle 36 → 22, Kitchen Clash 28 → 23, title 12 → 12. With the CPU slowed 4×: bakery 229 → 107, Food Street 159 → 90, Solid Gold 169 → 129, Candy Castle 164 → 121. Slowed 6×: bakery 212 → 153, Solid Gold 260 → 180, Candy Castle 259 → 169. The slowest frames (p95) dropped the same way (bakery 37 → 24, Solid Gold 46 → 24, Northern Lights 54 → 31). On the iPad size: bakery 26 → 20, Food Street 28 → 19, Solid Gold 35 → 26, Candy Castle 33 → 21, Kitchen Clash 34 → 25. Real phones paint faster than the test browser; what counts is that kitchens now take about a third less painting, and the decor-heavy ones up to 40% less.
- **Per frame**, which doesn't depend on the machine: soft-shadow paints in a kitchen went from 9 to 3 (bakery) and 11 to 3 (Food Street); Solid Gold went from about 1,130 shapes and 270 gradients a frame to about 600 and 170, Candy Castle from 930 to 320 shapes, Northern Lights from 570 to 260.
- **Checked, already fine:** the game runs on real time, not frames: patience, cook times, guests, springs and sparkles come out the same at 30, 60 and 120 frames a second (within one frame). Taps: the canvas has `touch-action: none`, a tap acts in the same frame it lands (no 300 ms delay, no double-tap zoom), and sound uses the low-latency audio setting. Safari keeps web pages at 60 frames a second on ProMotion screens unless the player changes a Safari setting, which the game handles either way.
- **Memory:** the new copies count toward the same drawing budget (`SPRITE_PX`); after touring every shop a 3x phone keeps about 100 MB of drawings (was 80, budget 108), an iPad stays at 48. No screen redraws a cache every frame (`memory.mjs`).
- **Not changed (ideas for later):** the first frame of a new screen builds its cached backgrounds, a one-off pause of about 70 to 100 ms in the test browser, hidden inside the wipe; the Northern Lights aurora is still the costliest live layer (wide glowing ribbons every frame); the ingredient stickers in order bubbles still use a small soft shadow each; taps during the 0.7 s screen wipe are ignored on purpose (so a double tap can't press something on the next screen); an opaque game canvas (`alpha: false`) could save a little more but risks the Sharp screen fix on Jared's iPhone.
- Test: `tools/test/smooth.mjs` reports paint times and what each frame asks the canvas to do on 12 key screens (title, map, a wipe, bakery, two Food Street kitchens, the three top decor sets, Kitchen Clash, Online Clash and Team Cook through a local relay), and fails if a screen goes over its budget of shapes, gradients or soft shadows, makes a canvas every frame, or paints over 3.5× slower than the title. `--slow` adds 4× and 6× slowed runs.

## In-game polish (v0.76)

- Jared (Dec 17): "Go through the app and fix anything you find off… make sure the app looks amazing and nothing gets broken." Every in-game screen was photographed on iPhone 14 Pro Max (932x430, 3x), iPad (1180x820, 2x) and a 568x320 phone, both hands for the kitchens and Kids mode too: shifts, hints, pause, level intro, results, shift report, challenge code, level maps, Food Street and Free Kitchen, Team Cook, Kitchen Clash, Knockout, Online Clash screens, albums, sticker book, leaderboard, dish of the day and beat-a-score. What looked off is fixed:
  - **Knockout score bar** is the same height as an ordinary shift's goal bar (it was 26 units taller), so it no longer covers the tops of the order bubbles and their photo badges. The countdown shade starts under the new bar.
  - **Knockout standings cards** (after each round and at the end) spread their rows over the card instead of bunching at the top over a big empty gap. Rows are a little taller and easier to read.
  - **Pause and hint buttons step aside** while a Knockout standings card is up, and Home and hint step aside on the Team Cook results card (they sat bright on top of the dimmed card, Home over its edge on small phones). Each card has its own Done / Next round buttons, as after a solo shift.
  - **Level intro:** the "+25% coins" difficulty tag sat squeezed against the card's left edge over the stitching. It's now a small tab centred on the card's top edge, clear of the title.
  - **Knockout bar after you're out** said "0th" (you're no longer in the ranking). It now says "Out" and "watching".
- Waiting for Jared to pick what ships (Dec 17): the screen changes are for him to see first.
- No rules, timing, prices or saves changed. Before/after pictures (same state, iPhone 932x430 at 3x and iPad 1180x820): `docs/review/polish/`.

## v0.75 release

- Overnight bug hunt: a finished decor set says "Bonus clock unlocked" (it said "Gold clock" for every set). Kids chefs stay on Relaxed, broken saves and copies handled gently, erase keeps a copy, and fixes in Dish of the day, Beat a score, Kitchen Clash, Online Clash and Knockout.

## Overnight bug hunt (v0.75)

Jared (Dec 17): "Go through the app and fix anything you find off… make sure the app looks amazing and nothing gets broken." Bots played every shop and Food Street kitchen on every difficulty in both hand modes (112 shifts), ran random taps over every screen on phones and iPads, Kids mode, 2 Players, Knockout, Team Cook and Online Clash through a local relay, rotated and resized mid-shift, and played 39 shifts in a row to watch memory (it stayed flat). Kitchens look exactly as before. Fixed:

- **Kids chefs always stay on Relaxed.** An erase, a save code, a recovery copy or an unreadable save could put a Kids mode chef on Normal or Hard (`kidsSafe` in `b_core.js`).
- **A chef whose save can't be opened isn't locked out.** Switching to another chef with a broken save used to refuse forever ("Staying here"). Now the broken save is kept as a recovery copy and that chef starts fresh, as at start-up. The start-up message now says what happened instead of "Check device storage".
- **Recovery copies that can't be opened** say so ("That copy can't be opened, so nothing was changed") instead of blaming storage, and a `null` copy no longer throws.
- **No copy, no change** (v0.73) now also covers an erase and opening a chef whose save is broken: both use the same verified recovery copy (`keptCopy`).
- **An erase keeps a recovery copy** ("Before an erase"), so a mistaken reset can be undone in Save & Sync.
- **Dish of the day** paid out in Chef Challenge and Team Cook (the check ran before those modes were marked). It's only for the chef's own levels now.
- **Beat a friend's score:** the pad starts empty each visit, and Back from a friend's card clears the code (it used to keep the old code and pop the old card back up). A friend's run no longer hands out stickers and sticker coins (the file already promised "no progress or coins"); winning still gives the Friendly rival sticker.
- **New album photos** were drawn over the 7th food of the Challenge-a-friend code.
- **Kitchen Clash:** a double tap on Next round started two rounds and skipped one (best of 3). Same guard on the online Play again.
- **Online Clash:** turning a phone upright mid-match froze only that kitchen while the other clock ran on. It now pauses for both, as hiding the app does. The guest's end card now shows the host's served count the host decided on (it could say "Bunny wins" with 45 to 45).
- **Knockout:** Pause and Hint stayed live over the round and final cards.
- `live-clash.mjs` can run through a local relay (`LOCAL_RELAY=1`), never the live one.
- Test: `tools/test/bughunt.mjs` (each check fails on the old code).

## v0.74 release

- Easy, Normal and Hard each open their levels one by one on their own wins. Relaxed and Kids mode keep best stars.

## Each difficulty is its own run (v0.74)

- Jared: "if they move to easy normal and hard they should have to do them over. So it properly tracks each difficulty." And (Dec 17): "when you switch difficulties the ones we haven't completed stay locked."
- **Easy, Normal and Hard each open level by level on their own wins.** A level opens once the level before it has stars on that same setting (`modeStarsAt`, so old stars placed by `zj_stars.js` and pre-v0.55 Hard wins still count). Level 1 is always open.
- **Relaxed and Kids mode keep the old rule** (best stars from any setting), so the littlest chefs never lose a level.
- **The map:** locked levels show the lock and empty stars. The yellow "next" level is the first one not won on this setting. Stars won on another setting show faint on open levels.
- **Every way into a level follows it:** map taps, the map hint, the next-level button after a win, the "Expert levels unlocked!" line and its Try it (now said on the first win of level 15 on each setting), and Food Street maps (taps, next level and the next-level button, which now also honours old pre-split access).
- **Left as they were, on purpose:** shops and kitchens opening (`save.open`, star gates); the Chef Challenge (opens from best stars, and its kitchen starts from the furthest level won on any setting, since it's one shop-wide game with its own per-setting bests); Food Street Quick play (one order at a time, no settings); old pre-split Food Street access (`legacyAccess`, open on every setting because its setting can't be told, like old stars); Beat-a-score codes (a friend's level on the code's own setting); recipe practice, Dish of the day, Team Cook, clashes and Knockout, which don't open map levels.
- **A small card, once per setting per chef,** the first time a chef switches to a setting where levels they've played lock again: "Hard has its own levels! Win each one on Hard to open the next." A tap puts it away (`zn_modelocks.js`, remembered in `save.modeTip`). Never in Kids mode, no timers.
- **Nothing in the save changes.** Stars, coins and records stay exactly as they are; switching back shows everything that was won.
- The shop's menu book follows the map, so a dish shows "Level N" with a lock until that level is open on the chosen setting.
- Test: `mode-locks.mjs` (with a folder, it saves the screenshots in `docs/review/mode-locks/`).

## v0.73 release

- Restore and sync never overwrite a save without a kept recovery copy.

## Restore never overwrites without a recovery copy (v0.73)

- Restore from code, bringing back a recovery copy, and every Save & Sync step that writes over a café now check the
  recovery copy was really kept first. If the device's storage refuses it, nothing is replaced and the grown-up sees
  "Couldn't keep a recovery copy, so nothing was changed." Found by an outside scan of v0.71 (a 437-coin chef was
  replaced by a 90-coin code while the copy failed). `savesync.mjs` now fills storage on purpose to check it.

## v0.72 release

Published overnight on Jared's go-ahead ("what happens tonight is all on you"). New chefs start on Normal (Kids mode switches a chef to Relaxed), and a save that can't be opened is kept as a recovery copy before a fresh one is used. No What's new card. `CACHE` is `pocket-cafe-v0.72`.

## A save that can't be opened is kept (v0.72)

- Jared (Dec 17) said his game reset. While looking for causes: if a stored save ever failed to open (broken JSON, or a shape `normalizeSave` can't read), `loadSave` started a fresh save, and its first write replaced the old one with no copy. Now the unreadable save is kept as a recovery copy first ("A save that could not be opened" in Save & Sync, Recovery copies). Checked with a broken save and with `null`.

## New chefs start on Normal (v0.72)

- Jared (Dec 17): "Start new chefs on Normal instead of Relaxed." A first install, a new chef and an erased chef start on Normal (`freshSave` in `b_core.js`). Existing chefs keep the difficulty they're on. Relaxed (no timers) is one tap away on every level map.
- Kid-safe: when a grown-up switches Kids mode on for a chef, that chef goes to Relaxed, so a little kid never meets timers by surprise. Switching Kids mode off leaves the difficulty as it is.
- `navigation.mjs`'s next-goal check now sets Relaxed itself: Normal pays more per shift, so a fresh chef could already afford the next item.

## v0.71 release

Jared (Dec 17): "Publish My Café and the gold decor together." My Café decorating (live preview, themed sets, mix / Apply / Reset, Inventory, Rewards with the neon sign and plate set) and the top decor sets (Solid Gold, Northern Lights and Candy Castle drawn as hero pieces, set-complete cards, higher prices for those three sets only). Sharp screen stays on. The family-key backup is still held back until the relay is updated. No What's new card. `CACHE` is `pocket-cafe-v0.71`.

## Solid Gold looks real, and the coolest sets cost more (v0.71)

- Jared (Dec 17): "The gold style for the decor needs to be better and way more expensive. I want the best cool styles to be super expensive."
- **Solid Gold looks like polished metal.** Every gold piece gets a soft metal sheen (bright streaks and a warm shadow band laid over each fill, in `fs()` while a gold piece draws), a richer gold inside the pieces, deep bronze outlines and a polished trophy badge. The wall paint stays the soft pale gold so food still stands out. Gentle twinkles come and go over the gold pieces in the kitchen and in every café preview; they're drawn just above the café's background, under every station, guest, order bubble and button. With Reduce motion the twinkles stay off (each piece keeps its painted sparkles).
- **Shop wording:** the set book's Solid Gold card is shiny gold with a light that slides across it, and has a gold **Legendary** tag. Candy Castle and Northern Lights get a purple **Premium** tag. The set page says "Legendary set" or "Premium set", the gold set's panel gets a gold frame, and the buy card shows the tag.
- **Prices, plain to coolest.** Prices only change for the top three sets; everything else is the same:

  | Style | Old price | New price | Late-game 3★ shifts, Normal / Easy |
  |---|---|---|---|
  | Shop Decor tab (6 pieces each shop) | 80–210 | same | under 1 |
  | Café makeovers (3 steps each shop) | 260–1,820 | same | 1–3 |
  | Shop studio paint | free | free | — |
  | Sets 1–24 (Cherry Picnic … Royal Garden) | 2,250–22,425 a set | same | 4–35 / 7–64 |
  | Sets 25–29 (Sunflower Farm … Pumpkin Patch) | 24,675–33,640 | same | 38–52 / 71–96 |
  | **Premium:** Candy Castle | 35,880 | **53,810** | 55 → **83** / 103 → **154** |
  | **Premium:** Northern Lights | 40,365 | **67,275** | 62 → **104** / 115 → **192** |
  | **Legendary:** Solid Gold | 44,850 | **134,550** | 69 → **207** / 128 → **384** |
  | Everything in every set | 477,645 | 612,175 | |

  Price tiers (`collections` in `v_boutique.js`): Candy Castle 16 → 24, Northern Lights 18 → 30, Solid Gold 20 → 60. One Solid Gold piece now costs 4,680 (Flags) to 23,400 (View).
- **Coins, measured with a bot** (`tools/test/coin-income.mjs`: a fresh chef plays shifts by tapping the hint ring; nothing is sent anywhere). A 3★ shift pays: Normal at a quick 0.5 s pace about 100 at level 1, 250 at level 5, 380 at level 10, 550 at level 15 and 700 at level 20 (2 minutes a shift); Easy at a slower 1 s pace about 60–100, 130–200, 200–250, 250–340 and 280–520; Hard up to 900–1,300 late on. A chef who can open Solid Gold has 720 stars, so they're replaying late levels: I used 650 a shift on Normal and 350 on Easy. Solid Gold is about 207 shifts on Normal, around 10 hours or 20 half-hour sessions, and about 38 sessions on Easy. That's a long-term goal, reachable by a kid who keeps playing. Pinned goals still show how close the next piece is after every shift.
- **Nothing taken away:** pieces already bought stay owned, saves aren't touched, and nothing is refunded or charged again. A price only applies when a piece is bought. The 720-star and "finish every other set" gates are unchanged. Coins still come only from playing.
- No What's new card (Jared asked for none).
- **Round 2: worth grinding for** (Jared, after the screenshots: "make them actually look really good in the game. Make them actually worth grinding for"; prices kept). The first gold look was yellow paint with small trophy stickers everywhere. Now the three top sets draw every one of their pieces themselves (`src/zm_luxe.js`), with fewer, bigger hero pieces, contrast and real metal shading:
  - **Solid Gold:** emerald velvet walls with a quiet damask, gilded crown moulding and picture rail, white marble wainscot with gold panels, crystal-and-gold chandeliers with candles, a gold-framed window with a marble sill, cream silk drapes with gold tiebacks under a scalloped gold pelmet with a gem crest, a twilight palace in the window, a sunburst clock, gold rope swags with rosettes and tassels, gold urns with topiary, tufted emerald booths, a gold rail with emerald studs, and a marble counter with gold inlay. No trophies on the walls, bunting or floor (the trophy stays as the set's badge in the shop).
  - **Northern Lights:** a starry night wall with a slow aurora across it and in the window, frosted drapes with icicles, star garlands, glowing orb lamps, snowy pines, midnight velvet booths and a frosted worktop.
  - **Candy Castle:** candy-stripe walls under a glossy frosting drip, hard-candy castle booths with lavender turrets, gumdrop lamps, a candy-cane rope with wrapped sweets, lollipop planters, a donut clock, cherry-topped frosting curtains and a frosted candy counter.
  - Glints are rarer and brighter: one spot in the room at a time, about every 2.5 seconds. With Reduce motion the aurora stands still and there are no glints.
  - **Earning it:** buying the last piece of a Premium or Legendary set opens a set-complete card ("Solid Gold café!", the café shown off with the whole set, Put it all up / View in My Café). The My Café café card gets the set's tag (and a gold rim for Solid Gold) when 8 or more of its 10 spots show one top set.
  - Everything is background: drawn under stations, guests, bubbles and buttons. `my-cafe.mjs` now also fills three kitchens with each top set whole, on 6 screens, both hands (54 kitchens a screen): tap areas unchanged, bubbles and corner buttons pixel-identical. Memory stays within budget; the live layers (aurora, glints) are drawn every frame and never redraw a cached layer.
- Review screenshots: `docs/review/gold-decor/` (before- is round 1, after- is now; iPhone 14 Pro Max at 3x and iPad 1180x820): bakery kitchen and My Café for all three sets, pizza and a Food Street kitchen for Solid Gold, the set-complete cards, and the gold shop pages.
- Tests: `gold-decor.mjs` (new: tiers, tags, prices, owners keep pieces, new buys at the new price, every top-set piece has its own art with real gold shading and nothing leaks onto other art, the aurora moves and stands still with Reduce motion, glints are rare and off with Reduce motion, the set-complete card opens for top sets only). `gold-shots.mjs <html> <outdir> [prefix]` saves the review pictures.

## v0.70 release

Sharp screen is on for everyone. Jared (Dec 17): "It's sharp now, turn it on for everyone." With the switch on, his iPhone 14 Pro Max showed the game sharp. The game now always draws on a fresh canvas (`swapCanvas` in `b_core.js`), unless a grown-up turns it off in Family Settings (stored as `pocketcafe.freshcv` = '0'). My Café, gold decor and the family-key backup are still held back. No What's new card. `CACHE` is `pocket-cafe-v0.70`.

## v0.69 release

The Sharp screen switch in Family Settings (test, off by default): the game draws on a fresh canvas, which stayed sharp on Jared's iPhone in the Sharpness test. My Café, gold decor and the family-key backup are still held back. No What's new card. `CACHE` is `pocket-cafe-v0.69`.

## v0.68 release

Sharpness test part 3 only (five fresh canvases, A to E, to find what makes Jared's iPhone soften the game canvas). My Café, gold decor and the family-key backup are still held back. No What's new card. `CACHE` is `pocket-cafe-v0.68`.

## v0.67 release

Stars that looked lost show again, on the setting they were won on, and the leaderboards agree with the map (one-time save fix, recovery copy first), and the Sharpness test gains part 2 (1 px lines in a small canvas, a picture and pixel mode). My Café decorating is not in this release: Jared asked to hold it while we fix things. No What's new card. `CACHE` is `pocket-cafe-v0.67`.

## Stars that looked lost (v0.67)

- Jared (Dec 17): on his wife's phone a shop read "60/60", but every level on its map showed 1 star.
- Cause: since v0.56 the map on Easy, Normal and Hard shows solid stars only from the per-setting record (`save.ms`), which v0.55 started keeping. Stars won before v0.55 were never in it, so they showed faint (they look empty on a phone). Old Hard wins showed 1 star (the "old Hard wins count one" rule), so a chef on Hard saw exactly 1 star per level. The totals (`shopStars`) add up the best stars (`save.levels`, `save.lv`), which were never lost. It affects every chef with stars from before v0.55, in all 13 shops, on any setting except Relaxed. Nothing else ever lowered stars: the one-time fixes, kitchens going to 20 levels, Save & Sync, restore and chef switching keep them.
- Fix: a one-time save fix (`placeOldStars` in `zj_stars.js`, flag `stars1`, recovery copy first) puts old stars back on the setting they were won on, in `save.ms`, so the map and the Easy, Normal and Hard leaderboards agree. `save.records` keeps each level's best coins per setting (since v0.42): those coins against the level's star goals on that setting give its stars there. A Hard win with no record gets the level's best stars on Hard (generous). Only a level with stars and no record at all (played before v0.42) can't be placed: its stars go in `save.oldStars` and show on every setting, but the boards don't count them. Stars won in Relaxed stay Relaxed stars, as before. Per-setting stars only go up; coins, best stars and Hard wins are unchanged. Second chefs, save codes and synced copies are fixed as they load.
- The reported save: Hard shows 3 stars on every level again (Pocket Café, Pizza, Pasta 20 each, Burger 16, Taco 6, plus Sushi Cove 3), 151 stars back on the Hard map, and the Hard board count goes from 104 to 246.
- Test: `tools/test/lost-stars.mjs` loads saves made by playing real v0.48, v0.54, v0.56 and v0.65 builds, and a synthetic save shaped like the reported one (`tools/test/fixtures/lost-stars-*.json`).

## My Café: each café's own look (v0.71)

- Jared asked (Phase 3): live previews, themed sets, mix / Apply / Reset, Inventory filters, decor that never hurts visibility, and two mastery rewards earned only by playing. Code in `src/zl_mycafe.js`, built on the `MYCAFE_TABS` tabs from v0.64.
- **Live preview:** everything picked in My Café shows in the café picture straight away, with a pink "Preview" tag. Nothing is kept until **Apply**. Tap the picture to see it big. Leaving My Café (or going to Customize, Get decor, the Shop or the sticker book) with a look not applied asks "Keep your new look?" with Apply or Leave it.
- **Themed sets:** three for each of the 13 cafés: Cozy, Party and one of the café's own (Sweet shop, Trattoria, Fiesta, Garden, Diner, Seaside, Sweet treats, Sunny, Tropical, Lantern, Sprinkles, Bamboo, Harvest). They're made only from the decor collections and paint colours that already exist, no new pieces. One tap puts up the set's colours and every piece of it the chef owns; each card says how many are yours ("4/7 yours"). Pieces not owned yet are bought as before, through Get decor.
- **Mix, Apply, Reset:** under the sets is every decor spot (Flags, Planters, Lights ... Clock). Tapping a spot swaps in the next piece you own for it, from any set, then back to empty. **Reset** goes back to the café's plain look. Pieces always stay owned, so nothing is ever lost.
- **Inventory:** New / Equipped / All filters over everything that can go up in this café (decor pieces and this café's rewards), with a "New" badge and count. Tapping one puts it in (or takes it out of) the Decor preview. Old saves: everything owned before this update counts as seen, so only new things say New.
- **Rewards tab** (new, fourth tab) shows both mastery rewards for the café and how close they are:
  - **Neon sign:** 3 clean rushes in that café. A clean rush is a timed shift of your own (not Relaxed, practice, Free Kitchen, Chef Challenge, Team Cook, clashes, online, Knockout or Beat-a-friend codes) that ends with at least one guest served and nobody walking off. It's a glowing sign of the café's own dish, standing on the right-hand wall shelf in place of the framed picture. In the bakery that frame shows the newest album photo; while the sign is up the photo isn't on the wall (it stays in the album).
  - **Plate set:** serve every recipe on the café's menu (each main dish, the drink, the side and the dessert; 6 to 8 per café). The plates get a trim in the café's colour, with the same shape and the working plate's orange ring on top.
  - Both are put up as soon as they're earned (the shift's card says "Pizza Place neon sign earned!"), and can be taken down or put back in My Café. In Kids mode progress is kept but nothing is put up by itself.
  - Old saves: the game had no record of clean rushes, so they start at zero. Recipes start with what the save can prove for one café: the bakery's frosting flavours and cookie, and a side that only one café sells (nachos) if its first-serve sticker is there.
  - They show only in the chef's own kitchen: never in Kitchen Clash, online games, Knockout or a friend's room. Nothing new is sent over the relay.
- **Visibility:** the sign measures the clear wall in every layout (the nearest guest's widest order bubble, the Holding shelf's tap area and the corner button) and shrinks to fit, so on a small phone or with the Holding shelf it's smaller. `tools/test/my-cafe.mjs` checks all 13 kitchens on 6 screens, both hands, with every decor spot filled: tap areas don't move, the sign is clear of every tap area, guest, bubble and corner button, and bubbles and corner buttons look pixel-for-pixel the same with and without decor. Default kitchens are unchanged (kitchen-style renders identical to before).
- Decision for Jared: the neon sign takes the right shelf's picture frame, so in the bakery it hides the album photo while it's up. The alternative is a smaller sign elsewhere; the wall has no other spot that stays clear on a 568x320 phone.
- Review screenshots: `docs/review/my-cafe/` (iPhone 14 Pro Max at 3x, iPad 1180x820).
- Test: `my-cafe.mjs`. `navigation.mjs` now finds Get decor on the Decor tab's second page.

## v0.66 release

Released Dec 17 (Jared: "Also publish it. Don't do any more what's new posts"). Adds the Sharpness test button in Family Settings (see the blurry iPhone section below). No What's new card: Jared asked for no more of them, so `WN_ITEMS` is empty from now on and `WN_VER` only names the version in Family Settings. `CACHE` is `pocket-cafe-v0.66`.
## v0.65 release

Released Dec 17 (Jared: "Yes publish"). Restore from code keeps a recovery copy first, and the Family Settings line shows the canvas's pixels, shown size, window and zoom, to track down the blur on Jared's iPhone. What's new card `WN_VER` v0.65: Safer restore (grown-up chefs only). `CACHE` is `pocket-cafe-v0.65`.

## Restore from code keeps a recovery copy (v0.65)

- Jared (Dec 17): Restore from code replaces the selected chef's progress, so on a new device pick an unused chef slot, or copy the current chef's save code first.
- Restore now keeps the chef's current progress as a recovery copy first ("Before a save code" in Save & Sync > Recovery copies, on this device only), so a mistaken restore can be undone. The Family Settings text and the confirm message say so, and tell you to pick an unused chef on a new device.
- Test: `savesync.mjs`.

## Blurry on Jared's iPhone: finding out why (v0.65)

- Jared (Dec 17): on his iPhone 14 Pro Max (Chrome and the Home Screen app) the game looks blurry, not as clean as early versions. His Family Settings line says "drawing at 3x (screen 3x)", so the game asks for full sharpness, but his screenshots carry far less fine detail than the same screen drawn at 3x here, while the page's own text in the same screenshot is crisp. So only the game's canvas is soft on his phone.
- The Family Settings line now also shows the canvas's real pixels, the size it's shown at, the window size and the page zoom, to see where the sharpness is lost on a real device.
- Jared's v0.65 line: "drawing at 3x (screen 3x) · picture 2796×1290 shown at 932×430 · window 932×430 · zoom 1". So the canvas is full size and shown 1:1, yet text drawn straight onto it ("Play") is soft in his screenshots. Next: a **Sharpness test** button in Family Settings draws 1, 2 and 3 pixel lines and text straight onto the screen's pixels, plus text and art through the game's stage, so one screenshot shows which kind of drawing his phone softens. (v0.66)
- Jared's Sharpness test screenshot (full 2796×1290): the 1 and 2 pixel lines come out flat grey (128) and the 3 pixel lines come out as a soft zig-zag that repeats every 12 pixels. The game draws them sharp, so the phone resamples the whole game canvas on its way to the screen, roughly as if it were half size and stretched back up. Nothing in our code or CSS scales it. Next: the test adds the same 1 pixel lines in a small separate canvas, in a picture and in a small canvas in pixel mode, laid over the game, to see whether the phone softens only the big canvas. (v0.67)
- Jared's part 2 screenshot: the small canvas, the picture and the pixel-mode lines are perfectly sharp (pure 255/0), while the game canvas stays flat grey. So his phone softens only the big game canvas. Part 3 adds five fresh see-through canvases over the game, each with 1 px lines on the right: A full screen, B right half, C bottom half, D full screen redrawn every frame, E drawn on a hidden full-size canvas and copied into a small one. Which of them go grey shows whether the trigger is the canvas's size or how the game uses it, and so which fix to build. (v0.68)
- Jared's part 3 screenshot: A to E are all perfectly sharp, even the full-screen canvas redrawn every frame. So size and redrawing are not the trigger: only the page's own game canvas (`#game`, in the HTML from the start and resized on the page) shows soft. New **Sharp screen** switch in Family Settings (test, off by default, reloads to switch): the game draws on a canvas made fresh in code and sized before it goes on the page, like A, and a new one replaces it whenever the screen size changes (`swapCanvas` in `b_core.js`; canvas listeners go through `cvOn` so they move with it). The Sharpness test and the version line say whether it's on. If Jared's phone shows the game sharp with it on, it becomes the default. (v0.69) Jared's phone was sharp with it on, so it's on for everyone from v0.70.

## v0.64 release

Released Dec 17 (Jared: "Publish"). The work of three builder chats, combined and tested together: finding your way around (title, Play, My Café, Shop states, next goal), the Extra prep tray, Holding shelf and Ticket rail, and the first part of Save & Sync. Jared picked the family key for Save & Sync (no email, no accounts), so the pretend cloud is hidden in this release: the Save & Sync screen shows the café's status and Recovery copies, and says backing up to another device is coming soon. What's new card `WN_VER` v0.64: Easier to find your way, Extra prep tray, Holding shelf, Ticket rail (grown-up chefs only). `CACHE` is `pocket-cafe-v0.64`. Family Settings now shows a small line at the bottom, "Version v0.64 · drawing at 3x (screen 3x)", so we can check on a phone that an update arrived and how sharply it draws (Jared said the v0.63 sharpness didn't show on his iPhone).

## Easier to find your way around (v0.64)

- Jared asked (Phase 2): make the game easy to find your way around, using the screens, coins and saves the game already has.
- **Title:** four big buttons: Play, My Café, Shop and Online. A small "Save & Sync" button sits next to the chef face at the top left. The gear at the top right now opens Settings.
- **Play:** three cards: Food Street (levels and stars), Free Kitchen (no timer) and 2 Players. I put Free Kitchen and 2 Players inside Play because they are both ways to play, and the title stays at four clear choices. 2 Players is only for two people on this device now; playing over the internet is only under Online, so the two never get mixed up.
- **Online:** if a grown-up hasn't switched on online play, the button has a little lock and opens a card: "Online play is off. A grown-up has to switch it on first." "Ask a grown-up" opens the grown-up number lock, then Family Settings. Once they switch it on and press Done, the game goes straight to Online. If our server can't be reached, the Online screen already says so and suggests trying again. Kids mode never shows Online.
- **Settings:** Music, Sounds and Left hand switches anyone can use, and a purple "Family Settings, for grown-ups" button behind the number lock. The grown-up page is now called Family Settings.
- **Save & Sync:** opens the Save & Sync screen and shows its status under the button. Not shown in Kids mode.
- **Standard mode first:** a new chef starts in the normal game, with Online on the title (still locked until a grown-up switches it on). A grown-up turns on Kids mode in Family Settings, and the number lock still guards turning it off. Old saves keep their Kids mode exactly as it was: Kids mode was always something a parent switched on, so there was nothing to guess.
- **My Café:** for using what you own. Pick a café with the arrows (every open shop, Food Street kitchens too), or tap Customize to change its colours. Three tabs: Decor (a picture of the café, Pick decor, Paint colours), Equipment (the upgrades it owns, and their level) and Inventory (coins, stars, stickers, decor pieces, café look, photos, and the sticker book). Each tab is its own piece, so live previews and themed decor sets can be added later without changing the rest.
- **Shop:** for getting new things. Each card now says Owned (part-way upgraded), Equipped (all done and working) or Locked. A shop that isn't open yet can be picked: its cards say Locked and a note says how to open it ("earn 9 more stars in Pizza Place, then open Taco Town on Food Street"). Open Food Street kitchens have their own pills (a "More" pill turns the page). Any new upgrade added to the game's upgrade list shows up by itself; with more than nine on a tab, the cards get a little smaller to fit.
- **After buying:** a card says "Bigger oven is yours!", shows it's Equipped, and offers "View in My Café" or "Keep shopping". A decor piece that isn't on show offers "Equip now". (Replaced Dec 19 by an "are you sure?" card before buying, with no card after.)
- **End of a shift:** one next goal under the stars, like "15 coins until the Fast juicer" (or a pinned decor piece, or the stars for the next shop). When something is ready or opens, a button opens that exact thing: "Get it" opens the Shop with that card glowing, "Try it" goes to Food Street with the new shop in view (or plays the first Expert level). "Next" is now "Next shift" and stays the last button on the right.
- Not changed: the cooking screens. Kids mode's title (Snack Time, Free Kitchen, Team Cook) is the same.
- Test: `navigation.mjs`, including every new button on a small phone, iPhone 14 Pro Max and iPads, both hands.

## Upgrades that change how you play (v0.64)

- Jared asked for upgrades that change how you play, not just make things faster. Each one is bought with coins from playing, in the same upgrade shop, and each shop buys its own. Kitchens without them play exactly as before.
- I checked whether each idea fits before building it:
  - **One more plate:** the plate tray already grows from 3 to 5 plates as levels go up. A sixth plate would be too small to tap on a small phone (5 plates are already at the 44-pixel minimum there). So the Extra prep tray adds one plate only up to 5. It helps in levels 1 to 9 of each shop (3 plates become 4, 4 become 5). From level 10 every kitchen already has 5, so it adds nothing there. The shop card says "+1 plate, up to 5".
  - **Insulated holding station:** food on a plate never cools or spoils in this game, and food left in the cooker burning is already what the Warming lamp slows down. A station that "keeps food warm longer" would be the Warming lamp again. So I built a **Holding shelf** instead: a little warm stand on the wall shelf that keeps one finished dish ready.
  - **Ticket rail:** customers already have a patience ring and an order bubble, so "pinning" means choosing one customer to look after first.
- **Extra prep tray** (Kitchen tab, 155 coins): one more plate, up to 5. For players who like to make lots at once.
- **Holding shelf** (Kitchen tab, 180 coins): the right-hand wall shelf gets a warm stand where one finished dish can wait. Tap it (or drag a finished plate onto it) to park a dish and free the plate. When someone wants that dish, tap the shelf (or drag from it to them) to hand it over; the hint ring points at it. If nobody wants it yet, a tap puts it back on a plate. Dishes that aren't finished can't go on it, and it can be dragged to the bin. For players who like to make dishes ahead. The small jar or plant on that shelf moves out to make room; the picture frame (and the bakery's album photo) stays.
- **Ticket rail** (Guests tab, 235 coins): tap a waiting customer to pin their order. A pin appears on their bubble, they wait twice as long, and the hints and plate taps serve them first. One pin at a time; tap them again to unpin, and the pin comes off when they're served or leave. For players who like to choose who to help first. The first three shifts after buying it say "Tap a guest to pin their order". It does nothing in Relaxed, where nobody waits.
- What each one does is shown before buying: the shop card has a moving picture (the new plate pulses in, the shelf's dish steams, the pinned ticket's wait ring empties half as fast as a plain one) and a short line.
- They work in your own shifts only (all 13 kitchens, both hands, and Beat-a-friend codes, like the other guest upgrades). They are off in Kitchen Clash (both halves on one iPad), online battles, Knockout, Chef Challenge, Team Cook, practice and Free Kitchen, so those stay equal. Kitchen Clash boosts are unchanged.
- The bakery's Kitchen tab now has 10 upgrades, more than nine, so the Shop shows it in four rows of three smaller cards (the navigation work's rule for any long tab).
- Balance: all three together cost about 570 coins in each shop. A 3-star shift pays about 45 coins at level 1, 90 to 185 at level 5 and 200 or more from level 10, so the prep tray is affordable while it still helps (levels 1 to 9), and the other two come within a few shifts. That adds about a tenth to what a shop's kitchen and guest upgrades cost.
- Later, with My Café: the mastery rewards (a neon sign for three clean rushes, a plate set for serving every recipe in a café) are decor and aren't built yet.
- Test: `play-upgrades.mjs`. `audit7.mjs` now also checks every kitchen with these upgrades on all 7 screen sizes, both hands.

## Save & Sync (v0.64)

- Jared (Dec 17): make progress portable. Guest stays the default, nothing needs an account or internet, and a grown-up can back up a café and continue it on a new phone or iPad.
- Stage 1 is built. Its "cloud" is pretend (it lives only in the open game), so the released game hides Back up and Continue and shows only Recovery copies, with "Backing up to another device is coming soon." Testers can try the pretend cloud with `localStorage['pocketcafe.synctest'] = '1'`. Jared picked the family key (Dec 17); that is being built next.
- The plan for a real cloud, its cost, and what you'd need to set up is in `docs/SAVE-SYNC-PROPOSAL.md`. Nothing paid or new is switched on until you say yes. It also changes the "no accounts" rule, so it's your call.
- Where it is: the "Save & Sync" button next to the chef face on the title (not in Kids mode). It shows the café's status under it ("Saved on this device", "Sync pending", "Synced").
- What a family sees:
  - Guests: "Saved on this device", and a plain note that the café won't follow them to a new device unless a grown-up backs it up.
  - "Back up this café" and "Continue my café" both ask the grown-up number first (every visit, Kids mode too), then a grown-up's email and a 6-digit code. No password, and nothing about the child.
  - On a new device, "Continue my café" shows the backed-up cafés with the café and level reached, stars, coins and when it was last played. The café arrives as a new chef, so nothing on that device is written over.
  - Playing offline keeps saving here and shows "Sync pending". It keeps trying and only says "Synced" once the cloud confirms.
  - If this device and the backup both changed, it shows both side by side and the grown-up picks one. The other is kept as a recovery copy. Coins and unlocks are never mixed together, and an older device can't write over a newer backup.
  - Signing out keeps every café on the device, warns first if something hasn't backed up yet, and the next grown-up who signs in sees none of the last one's cafés.
  - What syncs: coins, stars, open shops, upgrades, decor and each café's look, plus the chef's animal and outfit. Sound, controls, left-hand layout, Kids mode and leaderboard settings stay on each device.
- Recovery copies: before a game update changes an old save, before a backup comes in, and when a sync choice is made, the game keeps a copy on the device (3 per chef). "Recovery copies" on the Save & Sync screen brings one back.
- Test: `savesync.mjs`.

## v0.63 release

Released Dec 17 (Jared: "Publish now"). Knockout, sharper art on 3x iPhones and spacing fixes, the easier mixing bowl, Banquet removed, and Team Cook dish sharing (all below). What's new card `WN_VER` v0.63: Knockout, Team Cook together (grown-up chefs only; Team Cook only when online play is on), Easier mixing, Sharper on big phones. `CACHE` is `pocket-cafe-v0.63`.

## Mixing bowl, Banquet out, Team Cook together (v0.63)

- Jared (Dec 17): take the little icons off the mixing bowl, make the three stirs easier to understand, maybe float the icons over the bowl ("you decide"). Take Banquet out. Team Cook should show what each person is doing, so making orders is more of a team effort.
- Mixing bowl: the four little ingredient circles on the front of the bowl, and the three dots that counted scoops, are gone. What still needs to go in now floats above the bowl, gently bobbing, and each one disappears as you add it. The whisk only comes out once everything is in, as the cue to stir. Then an orange arrow circles the rim and three swirls float above the bowl: the next one pulses, and each stir fills one in while the heap visibly blends into batter. A ready bowl shows how much is left by its batter level. (The Mixer upgrade still means fewer stirs, and the swirls match.) I checked the other 12 kitchens mid-cook: no other bowl or plate carries icons like that. The frosting bottles keep their small flavour badges, since they tell the flavours apart by more than colour.
- Banquet is gone from Online Clash. The host now picks Battle or Team Cook, two bigger buttons. A new guest playing an older host's Banquet just gets normal Team Cook.
- Online Team Cook, together:
  - The top bar shows what each chef is doing right now: Making (with the dish on their plate), Cooking, Mixing, Juice, Serving!, or Ready. Your side on the left, your pal's on the right, the team's hearts in the middle, and a small count of who served how many.
  - Share a dish: drag a finished dish onto your pal's face and it flies over to one of their free plates ("From your pal!"). Unfinished dishes stay put, and if your pal's plates are full it says so and keeps your dish.
  - When your pal's customers want a dish you've already finished, their face glows and a "Pal needs" bubble shows it.
  - A one-time tip explains the drag at the start. Only dish data and counts are sent (the relay's 600-byte limit holds); nothing a pal sends is trusted: a dish this kitchen can't draw is dropped. A pal on an older version sends none of this, and the bar looks like before.
  - Team Cook on one iPad is unchanged: both chefs share one kitchen there, so the game can't tell whose finger is whose.
- Test: `teamcook.mjs`.

## Knockout: last chef cooking wins (v0.63)

- Jared (Dec 17): a king-of-the-hill / elimination mode for up to 10 players. Everyone cooks for points, slip-ups cost points, and the lowest score at the end of each round is knocked out until one chef is left.
- This first version is you against critter chefs, so it works offline on one device. It's on the 2 Players menu (a fourth card, "Knockout"); Kids mode never shows that menu.
- Setup: pick a shop (any of the first five) or switch on "New shop every round", and 4, 6, 8 or 10 chefs. Each critter is a different animal, and they get a bit better down the line, so the last few rounds are the hardest.
- Points: 10 for every dish handed over, +5 if the customer is still happy (quick), and a golden customer once a round pays double. A customer who walks off costs 15, burnt food costs 10. Points never go below zero.
- Rounds are 60 seconds (45 while more than six chefs are left, and the final is 45). A 3-2-1 countdown starts each one, and the top bar shows your points, your place, every chef's face in order with the lowest ringed red, and how many points the lowest has. When you're last it pulses "Danger!".
- End of round: the standings, who's out, and Next round. Knocked out, you get coins for your place and can watch the critters finish it in a moment ("See who wins"). The winner gets a crown, confetti and 30 extra coins. Coins: 5 for every chef you beat, plus 5.
- Stickers: "Knockout" (play one), "Last chef cooking" (win one) and "Top of ten" (win against nine critters).
- Kitchens are the Equal kitchen from Online Clash, so upgrades don't decide who wins. Pausing offers Again (start the whole Knockout over) and Map (asks first, then back to the 2 Players menu). Dish of the day, stars and level records stay out of it.
- Balance check with a bot that follows the hint rings (10 chefs, Normal): it finished 3rd to 6th of 10 in all five shops, so a careful player stays in and a fast one wins.
- Next: Online Knockout with up to 10 friends. That needs "party rooms" on our relay (it only knows two-player rooms today) and a server deploy by Jared. Same rules as Online Clash: off until a parent switches it on, never in Kids mode, only game numbers and the chef animal.
- Test: `knockout.mjs`.

## Sharper on iPhone Pro Max, and spacing fixes (v0.63)

- Jared (Dec 17): the game looked blurry on his iPhone 14 Pro Max. The game drew at most 2 pixels per point, and that phone has 3, so everything was stretched by half. It now draws at the screen's own sharpness, up to 3. 3x phones get a bigger drawing-memory budget to match (80 MB after touring every shop, against 48 MB on a 2x iPad); older iPads are 2x and unchanged. `memory.mjs` now checks both.
- Checked every screen at the iPhone 14 Pro Max home-screen size, with the space iOS keeps free beside the Dynamic Island. Fixed:
  - Online battle bar: it was lopsided (the clock sat right of centre, and only the friend's side said how many they'd fed, in tiny print). Now both sides mirror each other around a centred clock: face, hearts, rush meter, and dishes fed.
  - Online lobby: the Upgraded/Equal pill was squeezed between the two faces. The faces moved apart and the pill and its words are bigger, for host and guest.
  - "Pip is back!" for returning customers covered their order bubble. It now pops up below their face, like "Food critic!" and "Twins!".

## v0.62 release

Released Dec 17 (Jared: "Yes publish"). Christmas: advent calendar and gingerbread cookies (below). What's new card `WN_VER` v0.62: Advent calendar, Gingerbread cookies (both also in Kids mode). `CACHE` is `pocket-cafe-v0.62`.

## Christmas: advent calendar and gingerbread (v0.62)

- Jared (Dec 17): yes to a Christmas event. The Christmas look already reached all 13 kitchens (snowy window, garland, snowman, Santa hats, candy-cane sprinkles), so this adds things to do rather than more decoration.
- **Advent calendar.** In December a present sits on the café sidewalk, with a red "!" when a door is waiting. It opens a calendar of 25 doors, one per day from Dec 1. Each opened door shows a little picture (star, present, gingerbread, candy cane, bauble, snowflake) and pays +20 coins, +50 on every fifth door and +100 on the 25th (700 in all). Doors for later days stay shut and say when they open. Missed doors can be opened any time until New Year, so nobody loses out for not playing.
- Stickers: "Merry Christmas" for door 25, "Advent calendar" for all 25.
- It follows the Christmas look: a parent who switches the season off, or picks another one, hides it. It's in Kids mode too, with spoken "Yay! A present!". Each chef has their own calendar, and it starts fresh next December.
- **Gingerbread.** In the Christmas look the bakery's cookies are gingerbread men (oven, trays, orders, menu book, practice, Snack Time). Still made with the chocolate chips bag, so the recipe doesn't change, and the names say "Gingerbread cookie".
- I'd first suggested holiday dishes such as a peppermint shake. Adding a dish to a shop means another bowl or pot on the counter, which would break the matched kitchen layouts, so the cookie became gingerbread instead.
- Code in `src/zh_advent.js`. Test: `tools/test/advent.mjs`.

## v0.61 release

Released Dec 16 (Jared: "Yes publish"). Dish of the day, both clash players see the kitchens, and a memory limit for older devices (below). What's new card `WN_VER` v0.61: Dish of the day (also in Kids mode, where the special stays in the first five shops), See both kitchens (not in Kids mode). `CACHE` is `pocket-cafe-v0.61`.

## Dish of the day (v0.61)

- Each day one dish is the special: a shop the chef has open and a choice they've already unlocked there (Pesto pizza, Chocolate cupcake, Yogurt smoothie...). It's picked once a day for each chef and kept all day. It moves around the shops from day to day.
- The level card in that shop says "Dish of the day!" with the dish. About 4 in 10 customers there want it, and their bubbles get a small gold star. Its Food Street card gets a gently rocking gold star, which turns green with a tick once today's is done.
- Each special dish served puts +5 coins in the coin jar. The level's own score and stars are unchanged, so leaderboards and codes stay fair. Five in a day gives +25 more, and five days done gives the "Dish of the day" sticker.
- Works in every mode, Relaxed and Kids included, since it has no timer. A Kids chef's special is always in the first five shops, as Kids mode hides Food Street. It's off in practice, challenges, Team Cook, Kitchen Clash, online games, free play and score codes.
- Code in `src/zg_daily.js`. Test: `tools/test/daily.mjs`.

## Speed and memory check for older devices (v0.61)

- Measured with the CPU slowed 4× and 6× (a stand-in for older iPads and phones). The game opens in about 3 seconds there, under 1 second normally. Its own code takes under 1 ms a frame; the rest is painting pixels, which real devices do on the graphics chip. The test browser paints in software, so its frame rates are lower than a real device's. The download (5.5 MB, art already in WebP) is cached after the first visit.
- Found and fixed: the drawing caches had no limit. After visiting all 13 shops and the menus they held about 125 MB of canvases and kept growing, which risks Safari's canvas memory limit on older iPads (drawings go blank when it's hit). Small drawings now keep the most recently used ones within 48 MB (`SPRITE_PX`), and at most four full-screen backgrounds are kept (`BG_KEEP`), in `c_art.js`. No screen has to redraw its cache in steady play.
- Test: `tools/test/memory.mjs`.

## Both players see the clash kitchens (v0.61)

- The online guest's lobby shows the host's choice (Upgraded or Equal kitchens). It comes with the shop preview the host already sends, and changes when the host switches it.
- During the 3-2-1 countdown, each kitchen shows its boosts under the chef's name, on one iPad and online.

## v0.60 release

Released Dec 16 (Jared: "Yes"). Upgrades count in Kitchen Clash, and the Food Street machine pictures match their machines (below). What's new card `WN_VER` v0.60: Clash with your upgrades, Family chefs face off (both not in Kids mode, where Kitchen Clash isn't offered). `CACHE` is `pocket-cafe-v0.60`.

## Upgrades count in Kitchen Clash (v0.60)

- Before: a same-iPad clash gave both halves the bottom chef's upgrades. Online, each device brought its whole upgraded shop with no limit, so a maxed-out shop could win on machines alone.
- Now each clash kitchen has up to four boosts, five in the bakery: Faster cooker, Extra spot, Quick drinks, Comfy music, and Bakery tools. Each is the first level of that upgrade.
- **Upgraded** (the default) gives each player the boosts their own shop has bought. Owning more than one level still counts as one, so the most a kitchen can be ahead is those four or five first levels. **Equal** gives both kitchens every boost. The choice is remembered (`S().clashEqual`).
- Same iPad: the top player can be another family chef, who brings their own kitchen, or a visiting animal (no boosts in Upgraded). The setup screen shows each player's boosts next to their face, with Upgraded/Equal beside 1 round/Best of 3.
- Online: the host picks Upgraded or Equal in the lobby (a pill under "Your shop"). Each device builds its own kitchen and only a yes/no flag goes through the relay, so the relay is unchanged. Ranked tie-break matches are always Equal, and Team Cook keeps the whole shop.
- Shop makeovers no longer make clash customers come faster.
- Code: `clashKit`, `BOOSTS` and `drawBoostRow` in `l_battle.js`, and `KIT_BOOT`, `kitNow` and `upOf` in `d_game.js`. `startAny` drops a finished clash kitchen so nothing leaks into normal play. Test: `tools/test/clash-kit.mjs`.

## Machine pictures match the machines (v0.60)

- The small machine pictures for the Food Street kitchens (the "how to play" strip and the "next step" bubble) are now drawn from each kitchen's real machine. Sundae Bay's pink dome, Pancake Stack's grey griddle, Dumpling Den's red steamer and Skewer Shack's red grill pictures no longer show up next to machines that look different.

## v0.59 release

Released Dec 16 (Jared: "Yes"). Pancake Stack's griddle, Dumpling Den's steamer and a harder Hard (below). What's new card `WN_VER` v0.59: New kitchen machines, Hard is harder (not in Kids mode). `CACHE` is `pocket-cafe-v0.59`.

## Own machines for Pancake Stack and Dumpling Den (v0.59)

- Pancake Stack has a blueberry griddle with a cast-iron plate and a batter ring per slot that glows while a stack cooks. It used to borrow Burger Bar's grill.
- Dumpling Den has a bamboo-green steamer: a steel steam pot under each basket and bamboo poles along the base. It used to share Noodle bar's red-orange stove.
- Skewer Grill keeps Burger Bar's grill, which suits skewers.

## Hard keeps its edge (v0.59)

- Checked Hard after the 3-thing order limit. Hard was still harder than Normal, but the limit took more work off Hard (-23%) than off Normal (-11%). By levels 15–20 Hard orders were no bigger than Normal ones, so Hard's pace fell from 1.65× Normal to 1.44×.
- Hard only: one more customer per level (`more` 2 → 3), arrivals a bit sooner (`gap` 0.8 → 0.7) and a bit less patience (`pat` 0.78 → 0.74). Its pace is back to 1.65× Normal. Orders are worth 1.3× instead of 1.35×, so with the extra customer a Hard level pays about 7% more than before; Hard should pay more. Easy, Normal and Relaxed are unchanged.
- Bot check at human speed (0.65 s per tap): the new Hard still clears level 13 and Expert level 18 with 3 stars, losing about one customer where the old Hard usually lost none.
- `difficulty.mjs` now fails if Hard's pace drops below 1.5× Normal.

## v0.58 release

Released Dec 16 (Jared: "Yes and yes"). The coin balance, the phone check of all 13 shops and Beat a friend's score (below). What's new card `WN_VER` v0.58: Beat a friend's score (not in Kids mode), Clearer orders, Orders pay more. `CACHE` is `pocket-cafe-v0.58`. Jared approved deleting the six old branches already merged into main. This session isn't allowed to delete GitHub branches (the proxy refuses), so Jared deletes them on GitHub or from his PC (`backup/layout-polish-2026-12-15-4152113`, `claude/match-art`, `claude/project-thread-v66ci3`, `claude/review-fixes`, `claude/town-food`, `codex/food-mixture-review`). Kept, because each has a commit that never reached main: `claude/layout-pass`, `claude/project-thread-3dn8ps`, `claude/project-thread-wk6g14`.

## Coins, phone check and Beat a friend's score (v0.58)

- Coin balance after the order size rule. v0.57's smaller orders cut what a level can pay, across all 13 shops: Easy -4%, Normal and Relaxed -16%, Hard -27%. Star goals follow the orders, so stars stayed fair, but saving up got slower. Orders are now worth more per setting (`DIFFS[*].coin`: Easy 1.05, Normal 1.2, Hard 1.35; `RELAXED_COIN` 1.2, through `coinK()`), so each level pays within 2% of v0.56 again. Upgrade check: playing a shop's 20 levels at 3 stars pays for 40–65% of that shop's upgrades and makeovers. This is about the same as v0.56; the bakery moved from 36% to 41%. Prices are unchanged.
- `tools/test/order-size.mjs` now covers all 13 shops (14,160 orders), not just the first five.
- Phone check of all 13 shops (568 × 320 at 3× pixel density, busy counters and full orders). Fine: the pizza and pasta sauces, pancake stacks, skewers, the bakery and all shelf items. Fixed: three orders whose main choice was hidden or too small on a phone now start with a label, like Taco Town's filling. Burger Bar shows the patty (one patty, as in the burger, filling the label: beef, crispy chicken or veggie). Sushi Cove shows the roll filling (salmon, avocado or shrimp) and the noodle bar shows its choice (broccoli, tofu or chicken), each on a tinted circle. Test: `tools/test/district.mjs`.

- Beat a friend's score (offline codes, `zf_beat.js`). After a timed level (Easy, Normal or Hard, not Relaxed or Kids mode), the results card has a Challenge a friend button. It shows a code of 7 food pictures with "Beat my 340 coins!". The friend opens 2 Players, taps Beat a friend's score and types the 7 foods on the same picture keypad as Online play. They see the shop, level, setting and target, and play that level on that setting. The setting applies only during the run (`BEAT`/`playMode()`); the chef's own setting is never changed or saved. The kitchen shows "Beat 340" beside the coins, and the intro shows the target instead of star goals. The result shows both scores, "You beat it!" or "So close!", with Done and Again. A code run gives no stars, progress, coins or shift records. Beating a code earns the Friendly rival sticker. The code holds only the shop, level, setting and the score rounded down to 10, with a check that catches about 3 typos in 4. Nothing is sent anywhere, and there are no names. Shops keep fixed code numbers (`BEAT_SHOPS`); new shops go on the end. Test: `tools/test/beat.mjs`.

## v0.57 release

Released Dec 16 (Jared: "Yes"). The order size rule (below). What's new card `WN_VER` v0.57: one item, Easier to read orders, shown in Kids mode too because the rule covers the first five shops. `CACHE` is `pocket-cafe-v0.57`.

## Order size rule (v0.57)

- Order size rule (Jared, Dec 16: "keep a rule too on how many items can be from a customer as they get really small to see when more orders come in"). Before this, a customer could order 4 things, such as four loaded tacos, and the bubble shrank to fit, down to about a third of its size. On Hard, a third of all orders were drawn below 80%. Now a customer asks for at most 3 things, and the whole order has to fit its bubble at 80% size or more on the narrowest screen. An extra item that doesn't fit is left off. Critics keep their full dish first, and twins drop toppings until both copies fit. Regulars, golden guests, the daily challenge and Kitchen Clash's Big orders twist follow the same rule. Average order size on Hard went from 2.1 to 1.7 things, and on Normal from 1.9 to 1.65. Hard still serves more than Easy, with more customers, less patience and more toppings. Level goals follow the queue, so they adjust by themselves. Written into `STYLE-GUIDE.md` 9.4. Test: `tools/test/order-size.mjs` (5,520 orders, smallest bubble 80%).

## v0.56 release

Released Dec 16 (Jared: "Fix the dumplings too then publish"). Level map stars for each difficulty, Sundae Bay's freezer, and clearer Smoothie Bar and Dumpling orders with bigger order labels (below). What's new card `WN_VER` v0.56 (grown-up chefs only, since Kids mode has no kitchens or difficulty settings). `CACHE` is `pocket-cafe-v0.56`.

## Map stars, Sundae freezer and clearer orders (v0.56)

- Level map stars follow the difficulty (Jared, Dec 16: "start the new fixes"). On Easy, Normal and Hard the map and the kitchen levels page show the stars won on that setting (`save.ms`; old Hard wins count one star on Hard), so each setting is its own run to 3 stars. Stars won on another setting show faint. Relaxed shows the best from any setting. Which levels are open, and the node colours, still use the best stars, so nothing locks again. Test: `tools/test/difficulty.mjs`.
- Sundae Bay has its own freezer. It used to share Donut Dock's pink machine. Now it is an ice-blue freezer with an arched, frosted glass cabinet over each cone, frost along the cabinet floor, a snowflake on top and icicles under the lip. Donut Dock keeps the pink fryer. Checked with `tools/test/kitchen-style.mjs` at all four sizes, with one, two and three slots, empty and full.
- Smoothie Bar orders say which base they need (Jared, Dec 16: "it's really hard to tell what each smoothie needs and some things are really small to see on phones"). The order bubble now starts with a label for the milk, yogurt or orange juice. Each label has its own tint (blue, pink, orange), and the bottles are drawn tall enough to read. Order labels in every Food Street kitchen are about 20% bigger (39 instead of 33 game units), with bigger pieces inside. Checked on a 568 × 320 phone in all eight kitchens. Test: `tools/test/district.mjs`.
- Dumpling orders label their filling too (Jared: "Fix the dumplings too"). The cabbage, shrimp or mushroom only showed as a faint tint through the wrapper. Now each order starts with the filling on a tinted circle (green, pink or tan).

## v0.55 release

Released Dec 16 (Jared: "push it and i will deploy"). Easy, Normal and Hard leaderboards, decor sets that open with stars, 7 new sets and Solid Gold (below). What's new card `WN_VER` v0.55. `CACHE` is `pocket-cafe-v0.55`. Jared deployed the relay the same evening: the six difficulty boards answer, the old all-difficulty board kept its scores, old town requests are refused, and a live phone-vs-tablet Online Clash still works.

## Fair leaderboards and more decor (v0.55)

Jared (Dec 16): "have a leaderboard for easy normal and hard modes instead of just one leaderboard where someone could do easy and get the highest score. Also add more items ... you can only buy those when you buy the previous or ... a certain amount of stars. Also make one crazy gold type theme as the last one but make it incredibly hard to get."

- Leaderboards: Campaign stars and Chef Challenge each have an Easy, a Normal and a Hard board, picked with chili buttons on the board screen (it opens on the chef's own setting). Stars count on the board of the difficulty they were earned on (`save.ms`, best per level); Relaxed stars stay off the boards because Relaxed has no timers. Hard wins from before this change count one star each on Hard. Challenge bests are kept per difficulty (`save.chalM`); a challenge in Relaxed plays like Normal, so it counts there. Battle wins stay one board (battles are always Normal). The relay (`server/board.js`) has six new score columns, added on start without touching existing scores; older games keep using the old all-difficulty boards (tabs 0 and 1). If the game meets a relay without the new boards, it shows the old boards instead. Tie-break matches work on every board. Needs `fly deploy` (see `server/README.md`).
- Decor sets open with stars (all shops' stars together, as in chef ranks): set 1 and 2 are open, then 3, 6, 10 ... up to 320 stars for Royal Garden. Kids mode, with 300 stars in all, scales the numbers to match. A set with a piece already bought stays open, so nothing a chef started is locked. Locked sets show "Earn N more ★" in the set book and on the buy button; you can still preview them.
- 7 new sets (25-31): Sunflower Farm, Rainbow Bakery, Ocean Breeze, Strawberry Fields, Pumpkin Patch, Candy Castle and Northern Lights (350-600 stars, price tiers 11-18). 32 sets, 320 pieces; the set book has three pages.
- Solid Gold (set 32), the last one: needs every other set finished and 720 of the 780 stars, costs about 45,000 coins for all ten pieces (tier 20), and every piece sparkles. Finishing it earns the Solid gold sticker. Buying everything in every set costs 477,645 coins.
- What's new for v0.55 (`WN_VER` v0.55): Fair leaderboards (not in Kids mode), 7 new decor sets, Sets open with stars, Solid Gold.
- Relay Dockerfile no longer copies the removed `town.js`.

## v0.54 release

Released Dec 16 (Jared: "Yes publish"). Everything in the section below: Food Street kitchens with 20 levels, buttons polish, taco filling labels, no sauce pot icons, and a What's new card with a Kids mode version (`WN_VER` v0.54). `CACHE` is `pocket-cafe-v0.54`. The relay clean-up still needs `fly deploy`.

## Buttons, levels and clean-up (v0.54)

Jared (Dec 16): "Let's do those and also let's fix up the buttons a little" (Back/Cancel buttons, menu buttons' look, in-game buttons), plus the next ideas list.

- Sauce pots: the little round picture labels on the pizza and pasta sauce pots are gone (Jared: "can we take those out?"). The order bubbles' topping labels do that job now, and the sauces still differ by colour and texture. `sauceLabel` removed.
- Back buttons: every menu screen now leaves by the same round purple Back arrow, top left (`hudButtons` in `e_screens.js`). The recipe book and Decor collections lose their text "Back" pill; the wardrobe and shop studio lose Cancel (the arrow drops unsaved changes, as Cancel did), so "Wear it" sits alone and the studio has "Original colours" and "Save all". Decor collections' arrow closes a zoom, the buy card or the set book first. `decorBack` and `studioBack`.
- Menu buttons: `cafeButton` labels are white with an outline in a darker shade of the button colour, like the title buttons (style guide section 3), and a tapped button squashes, then springs back (`lastPress`, set in `onDown`; off with Reduce motion). The album and friends buttons that drew their own labels got the same outline. `fittedLabel` takes an optional outline colour.
- In-game buttons: the pause card, the results card and the Kitchen Clash pause card now have a short white label inside each square button (Map, Shop, Again, Next, Keep going, Home) under a slightly smaller icon (`cardIcon` in `e_screens.js`). The pause card's old pale labels under the buttons are gone and its buttons sit a little further apart (x 368, 500, 632). The practice Retry button in the corner matches the other round buttons.
- Taco filling label: Jared found the taco meat hard to tell apart, so taco orders show the filling as the first label, using the raw filling stickers that match the counter trays (`CHOICE_PIC`: `rawf_beef`, `rawf_chicken`, `rawf_beans`).
- Relay: the old town server code is removed (see Next ideas for the deploy).
- What's new, ready for v0.54 (`WN_VER` is already v0.54 on the branch): Taco fillings, Bouncy buttons, One Back button and 20 kitchen levels. Each card item now says whether Kids mode shows it (the fourth field in `WN_ITEMS`); Kids mode leaves out Food Street news, and a Kids chef with nothing to see skips the card without marking it seen, so a grown-up chef still gets it. An odd last item sits in the middle.
- Online Clash, phone against tablet (emulated): an iPhone 13 and an iPad Pro 11 in Chromium, both running this branch's game at the GitHub Pages address, played through the live relay (Dec 16). The phone hosted, the tablet joined by game number, both reached the lobby in 2.5s, the phone picked Sundae Bay and both started the same battle (same customer, same clock), no page errors. `tools/test/live-clash.mjs`. A match between two real devices still needs Jared.
- Kitchens get 20 levels: the eight Food Street kitchens now have 20 levels like the first five shops, 15 main levels and an Expert row (16-20) that opens after level 15, with the same patience, gaps and order sizes (`districtCount` is `LEVEL_N`). Kitchen and Quick play moved from the bar under the map to two buttons either side of the shop ribbon, so the map can show four rows; Quick play also has 20 levels. Totals read /60 stars and /20 Quick wins on the street cards and Chef records. The champion sticker needs the 15 main levels (as for the first five shops); finishing all 20 shows "<kitchen> complete!". Old saves keep their stars and carry on where they left off (level 11 after all ten). The old unused `districtMastered` is gone. Kitchen stars still stay off the 300-star leaderboard.

## v0.53 release

Released Dec 16 (Jared: "Yes"). Topping labels under each order (below). New What's new card (`WN_VER` v0.53). `CACHE` is `pocket-cafe-v0.53`.

## Topping labels under each order

Jared: on small screens it's hard to see which toppings an order wants without tapping it. Each order bubble now has a row of little round labels under the dish, one per topping. They copy the labels on the pasta sauce pots, which Jared liked: one piece on a small label. Only toppings get a label (Jared: the dish picture already shows the filling, sauce or frosting).

Jared then asked for them to match the game's design better. Each label is now a cream sticker (`#fff8f0`) with a soft shadow and a warm double rim. The pieces are the same Figma sticker pictures the dishes use (`pc_*` from `PIECE`, plus `sprinkles` and `pc_cherry` in the bakery); kitchens use `districtPiece`. The burger's dish pictures for tomato, pickle and onion are side-on layers, so Jared asked for single slices to match: `pc_btomato`, `pc_pickle` and `pc_onion` were made in Figma (file `0iXijUPkoTqS0VNJo0Kzfs`, node 17:2), saved as `art/sheets/p3_burger_slices.png` and cut into `o_artdata.js` by `tools/art/cut_slices.py`. `LABEL_PIC` in `d_game.js` uses them for the labels only; the burger itself is unchanged. If a picture hasn't loaded, a label falls back to the drawn piece (`plainTopBit`, kept in `p_items.js` before the sticker art replaces `topBit`). `orderParts(it)`, `partPic` and `drawPart` are in `d_game.js`. The bubble grows taller at the bottom only when a label row is needed, and served items fade their labels with the dish. Checked on phone (844x390) and iPad (1180x820).

## v0.52 release

Released Dec 16 (Jared: "Yes"). Online Clash in the kitchens, the kitchens continuing Food Street's line after Burger Bar, and the old Café Town code removed (all below). New What's new card (`WN_VER` v0.52). `CACHE` is `pocket-cafe-v0.52`.

## Kitchens continue Food Street's line

Jared (Dec 16): Sushi Cove started as if it were the first shop, and the kitchens should fit in with the first five. All 13 shops now open in one line: Pocket Café, Pizza Place, Taco Town, Pasta Palace, Burger Bar, then Sushi Cove through Skewer Shack. Each needs 9 stars in the shop before it plus coins. Kitchen prices continue the first five's steps: 1600, 2000, 2400, 2800, 3200, 3600, 4000, 4400 (`KITCHEN_COST` in `e_screens.js`; they were 0 to 1750). Sushi Cove gets an opening sticker like the rest. Old saves that played Sushi Cove while it was free, or bought any kitchen, keep it open (`moveKitchens`, save flag `up5`). Test: `node tools/test/gates.mjs index.html`

## Old Café Town code removed

Jared (Dec 16): remove the hidden town hub code. `w_plaza.js`, `x_market.js` and `y_social.js` are gone, and so are `tools/test/town.mjs` and the parent area's "Town friends" codes (they only showed the hidden town). What the game still uses moved to `src/w_town.js`: the screen that hosts each kitchen's levels, recipes and Quick play, the kitchen menus and dish art, the online reactions, and the chef outfits, pets and shop music older saves bought in the hub. Save fields are untouched, so nothing a player owns is lost. Quick play is the only town shift mode left. Old PR #1 (v0.34 layout pass) closed. About 540 fewer lines of game code.

## Online Clash in the kitchens

Jared: "The online clash could use more shops" (Dec 16). Online hosts can now pick any of the eight Food Street kitchens for Battle, Team Cook or Banquet, with arrows paging through them after the first five. The guest's game says it can play them (`kitchens:true` on its `teamReady` message); a guest on v0.51 or older never says so, and its host keeps the first five shops, so nobody is left waiting. No relay change. Test: `node tools/test/online-kitchens.mjs index.html`

## v0.51 release

Released Dec 16 (Jared: "Yes publish"). The Food Street kitchens on equal footing and stars to open shops (below). New What's new card (`WN_VER` v0.51). `CACHE` is `pocket-cafe-v0.51`.

## Food Street kitchens on equal footing

Jared asked for the eight Food Street kitchens to match the first five shops (Dec 16, "Yes"):
- Stickers: one for opening each kitchen and one for finishing its levels (15 new; since the 20-level change, its 15 main levels; `src/ze_equal.js`)
- Chef ranks count every kitchen's stars. The online leaderboard still counts only the first five (the 300-star board)
- Chef records has a Food Street kitchens page: dishes, stars, hard wins, Quick play and Challenge best
- Free Kitchen shows all 13 shops (Kids mode keeps the first five)
- Recipe book: a second row of tabs for the kitchens, and "Practice this recipe" works in all of them
- Chef Challenge: each kitchen card on Food Street has the Challenge button (after level 5), in place of Quick play, which stays on the kitchen's levels page. A kitchen's best counts toward the leaderboard's challenge score
- Team Cook and Kitchen Clash: the shop picker pages through the kitchens after the first five, and each kitchen has an arena twist. Online hosts still pick from the first five (see Next ideas)
- Test: `node tools/test/equal.mjs index.html`
- Stars to open shops (Jared, Dec 16, "Yes"): coins are no longer enough on their own. The next of the first five shops needs 9 stars in the shop before it, and the kitchens open in order, each needing 6 stars in the kitchen before it (changed after v0.51: see "Kitchens continue Food Street's line"). The locked card says how many more stars and where ("Earn 4 more ★ in Pocket Café"), and the results card says when a shop can be opened. Anything already open stays open. Numbers are `OPEN_STARS` and `KITCHEN_STARS` in `e_screens.js`. Test: `node tools/test/gates.mjs index.html`

## v0.50 release

Released Dec 16 (Jared: "Yes"). Fixes from the audit after v0.49: new and reset chefs no longer get their saves changed on the next launch, the fast-drink upgrade has two real levels (with coins back for the dead one), Food Street levels pages match the first five shops, and small layout and nickname fixes. No new What's new card (`WN_VER` stays v0.49). `CACHE` is `pocket-cafe-v0.50`.

## v0.49 release

Released Dec 16 (Jared: "If it matches the other ones then yes publish it"). Harder settings pay a coin bonus, every shop buys its own upgrades, there are new upgrades (Warming lamp, and a Guests tab with Snack bowl, Order bell and Lucky cat), the Food Street kitchens use the same upgrade screen as the first five shops, and prices are up 30%. What's new: Difficulty bonus, Every shop upgrades, Lucky cat, Snack bowl, Order bell, Warming lamp. `CACHE` is `pocket-cafe-v0.49`. Details are in the Dec 16 entries below.

## v0.48 release

Café Town is gone. Jared (Dec 16) asked for every shop on one screen: Food Street is now one strip you swipe through, with the five campaign shops first and the eight town kitchens after them. There is no pager bar: the next shops peek in at the edge. The town hub and its extras (daily goals, festivals, mystery, survival, weekly cups, town visits, pets, outfits, storefronts, jukebox, designs, trophies, leagues, races and banquets) are no longer reachable; their code is still in `w_plaza.js`, `x_market.js` and `y_social.js` if any come back. Kids mode and Free Kitchen still show just the five shops.

## v0.47 release

The town dishes are redrawn so toppings sit in the food, every new dish is kept in a Dish album, and ten critter friends visit, make wishes and send postcards. Sundae Bay, Donut Dock and the Smoothie Bar have new fruit-free menus. Details are under the v0.47 entries below.

## v0.46 release

Café Town adds 80 quick-order levels, daily goals, festivals, mystery orders, survival, weekly cups, town visits, cosmetic purchases, kitchen presets, prestige, leagues, four-chef races and cooperative banquets. All eight shops also have a full Kitchen mode. Their shelves use the bakery as the reference for filled bowls, trays and baskets.

## Done
- v0.12: Food Street (bakery, pizza, taco, pasta), 60 levels, more plates as levels go up, home-screen icon, offline play
- v0.13 Challenge update (Dec 14, ~10:40pm). Combined the planned v0.13, v0.14 and v0.15 into one release:
  - Relaxed / Easy / Normal / Hard (chili peppers); Hard gives +25% coins
  - Sides and desserts in every shop (levels 9 and 12): donuts and cocoa, garlic bread and cones, churros and nachos, breadsticks and gelato
  - 5th toppings: corn (tacos), peas (pasta)
  - Free Kitchen in all 4 shops (no coins needed)
  - Save backup code in the parent area
  - Chef Challenge (endless, 3 hearts) per shop, unlocking after level 5
  - Chef ranks on Food Street
  - Sticker book page 2: 60 stickers in all
  - STYLE-GUIDE.md
  - Tests:
    - Normal and Hard, expert bot: 3 stars on all 60 levels, 0 lost
    - Hard at an adult pace (1 tap/sec): 1–2 stars on late levels, which is the challenge we want
    - Monkey test: 0 errors

## Overnight plan
- [x] **v0.14 More life** (Dec 14, ~11:00pm)
  - Burger Bar: 5th shop, opens for 1,200 coins
    - Beef, crispy chicken and veggie patties on the grill
    - Cheese, lettuce, tomato, pickles and onion
    - Strawberry shake, fries and sundaes
    - 15 levels, Free Kitchen and Challenge
  - 4 new critters: cat, panda, fox, penguin
  - Music for each shop
  - Sticker page 3: 70 stickers
  - Tested:
    - Burger Bar, Normal (expert pace): 3 stars on all 15 levels
    - Burger Bar, Hard at adult pace: a real challenge
    - Audit: clean
    - Free Kitchen: works in all 5 shops
  - Known limit: tap targets are about 60px on iPhone SE / 360px-tall Android, because the kitchen grid is full
- [x] **v0.15 Polish** (Dec 14, ~11:10pm)
  - Every screen screenshotted on iPhone and iPad
  - Fixed: side and dessert names on level cards, the Challenge card layout, duplicate stickers (70 stickers now)
  - 4 new accessories: chef hat, sunglasses, scarf, headphones
  - Each shop's level map uses that shop's colours
- [x] **v0.16 More levels + makeovers** (Dec 14, ~11:30pm)
  - Expert row: levels 16–20 in every shop (100 levels in all)
    - Opens after level 15; purple nodes with a star cap
    - Bigger orders, less patience, more customers
  - Makeovers for every shop, 3 steps each, each step bringing 1 more customer:
    - Corner Pizzeria → Trattoria → Pizzeria Bella → Grand Pizzeria
    - Taco Stand → Taco Cantina → Fiesta Taqueria → Grand Taco Town
    - Noodle Nook → Pasta House → Pasta Palazzo → Grand Pasta Palace
    - Burger Shack → Burger Diner → Neon Diner → Grand Burger Bar
    - The Café tab has arrows to switch shops
  - New rank: Kitchen Legend (260 stars)
  - Tested:
    - Expert pizza on Normal (expert pace): 3 stars once upgraded
    - Expert bakery on Hard at adult pace: 1–2 stars, very hard
    - Monkey test: 0 errors
- [x] **v0.17 Family** (Dec 14, ~11:40pm)
  - Chef profiles: up to 4 chefs per device, each picked by a critter face, each with their own coins, levels and stickers
    - Jared's wife's existing save stays as chef 1
    - Settings are shared across chefs
  - The title shows the current chef's face; the chef in the shop door matches it
  - Cooking sounds: grills sizzle, pots bubble, ovens crackle
  - Critters stroll along the sidewalk on the title screen
  - The parent reset only clears the current chef
- [x] **v0.18 Life & variety** (Dec 15, ~12:35am)
  - The kitchen window shows the time of day: morning (levels 1–5), afternoon, sunset, then a starry night for the Expert row. Works with the Christmas look too.
  - Special guests:
    - Food Critic (beret and monocle, from level 7): wants a fully loaded dish, a bit impatient, tips triple
    - Twins (from level 5): come as a pair and order two of the same
  - Stickers: Food critic, Twins, Expert chef, Night shift, Expert of experts (75 in all)
  - Performance: about 1.2ms to draw a frame (about 6ms with the CPU slowed 4×)
  - Tested:
    - Pizza on Normal and bakery on Hard (expert bot): 3 stars on all 15 levels
    - Monkey test: 0 errors
- [x] **v0.19 Colourblind-friendly food** (Dec 15, ~12:30am)
  - Sauces differ by texture: pesto has leaf flecks, white/cream sauce has pepper dots, tomato is smooth and glossy (on dishes and buckets)
  - Taco fillings differ by shape: beef crumbles, chicken strips, beans
  - Veggie patties have seeds
  - Checked with a deuteranopia simulation
- [x] **v0.20 Discover & records** (Dec 15, ~12:55am)
  - The results card announces unlocks: "Chef Challenge unlocked on Food Street!", "Expert levels unlocked!", "You can open Taco Town!"
  - Chef records: the last page of the sticker book shows each shop's stars, Expert progress, Hard wins, best Challenge and dishes served, plus the chef's rank and total customers
- [x] **v0.21 Menu book** (Dec 15, ~12:55am)
  - Tap the shop name on a level map to open that shop's menu: every dish, topping, drink, side and dessert with its name
  - Locked items show the level that unlocks them
  - Tapping a waiting customer makes them giggle with little hearts
- [x] **v0.22 Full QA + small fixes** (Dec 15, ~2:25am)
  - Full regression: all 5 shops × 20 levels on Normal (bot), 3 stars everywhere, 0 errors
  - Monkey test: 7,500 random actions on 3 screen sizes, 0 errors
  - Every new screen checked on iPhone SE
  - Fix: on iPhone SE the Hard button was partly under the sticker book button, so the map's coin pill and difficulty row moved left
  - Christmas look: the bakery's cookies become gingerbread people
- [x] **v0.23 What's new** (Dec 15, ~3:20am)
  - Returning players see a one-time "What's new!" card on the title screen with the 6 biggest overnight additions; new players skip it
- [x] **v0.24 Kids mode, 2 players and seasons** (Dec 15, morning; Jared's answers: Same iPad first, 5 hearts and 3 minutes, Team Cook yes, Kids mode per chef)
  - Kids mode: a switch for each chef in the parent area. Two giant buttons on the title (Play goes to the Free Kitchen, plus Team Cook), hints show up by themselves after a few quiet seconds, every tap in the kitchen sparkles
  - Spoken hints: the phone's own offline voice reads the hint out ("Add the flour!", "Put it in the oven!"). On in Kids mode; parents can set Always or Off
  - 2 Players button on the title:
    - Team Cook: two cooks share one kitchen, no timers, feed 8 (Little chefs) or 12 (Big chefs) friends together, then a "Team win!" card
    - Kitchen Clash (iPad): split-screen battle, the top half turned around. 5 hearts each; a customer walking off or burnt food costs a heart. 3 minutes, then more hearts wins; if tied, sudden death (1 heart each, faster customers, 1 more minute)
    - Serving fills a Rush meter. Tap it to send the other kitchen a surprise: flour cloud, sleepy oven, hungry crowd or flipped kitchen
    - Power-ups float in: heart soup (+1 heart), freeze (customers wait), shield (blocks the next rush)
    - Arenas: bakery (no twist), pizza (bakes and burns fast), taco (hungrier critters), pasta (customers come faster), burger (bigger orders)
    - Win card with stats, Rematch, Arena and Home
  - Seasonal looks: Halloween (October), Valentine's (Feb 1-14), spring and summer join Christmas. Falling leaves, hearts, petals or bubbles, a hat for visitors, decorations outside the shop and on the window sill. Parents can pick a season or switch them off
  - Fireworks when you get 3 stars
  - 6 new stickers (81 in all): Team chefs, Kitchen Clash, Pumpkin party, Sweetheart, Spring bloom, Sunny days
  - "What's new" card updated for returning players
  - Tested:
    - Burger Bar on Normal (bot): 3 stars on all 15 levels, nothing lost
    - Bot battle (fast vs slow, real taps): the fast player won on hearts at 2:44
    - Battle monkey on 3 iPad sizes, all 5 arenas, through sudden death: 0 errors
    - Monkey test on 5 screen sizes with the new screens mixed in: 0 errors
- [x] **v0.25 Online Clash, battle extras, seasonal music, polish** (Dec 15, late morning)
  - Online Clash (Jared asked for it; the one exception to "offline"): a parent switches it on in the parent area. One player makes a code of 4 food pictures, a friend types it in on their own phone or iPad, and both play a full-screen kitchen with a bar showing both players' hearts, the clock and Rush. Never shown to Kids mode chefs; no names, chat or accounts
  - Relay server in `server/` for Fly.io (one machine in Toronto, sleeps when idle). Pairs devices and passes game numbers; stores and logs nothing; only the game's own site may connect
  - Kitchen Clash: best of 3 (2-minute rounds), two new Rush surprises (Bubble trouble: tap to pop; Lights out: a torch follows your finger), two new power-ups (Golden spatula fills Rush; Turbo oven)
  - Seasonal music: spooky ghost notes and a clock tick for Halloween, music-box notes for Valentine's, birdsong in spring, steel-drum and shaker in summer
  - Polish: the screen wipe now glides with a little cupcake in the middle; customers bounce more when they arrive
  - Fixed: the battle clock showed a minute less than it should (1:00 with 2:00 left)
  - New sticker: Long-distance chef (83 in all)
  - `APP-STORE.md`: what the App Store would take and which rules to check
  - Tested: a full online battle between two windows through a local relay (win, rematch, friend leaving), best of 3, new attacks, monkey test on 5 sizes: 0 errors
- [x] **v0.26 Snack Time and Biscuit the puppy** (Dec 15, afternoon; Jared asked for more to make it amazing)
  - Snack Time, for the 1 and 2 year olds: a hungry critter sits at a gingham table with 4 snacks on plates. Tap a snack (or drag it to them) and it flies into their mouth with munching sounds, crumbs and hearts. Nothing can go wrong
    - Sometimes a thought bubble shows the snack they'd love most; that one gets stars and "Yes! Thank you!"
    - 6 snacks fill the tummy hearts, then the friend dances, says thank you and walks off, and a new friend comes
    - The phone's own voice says the names ("Yummy pizza!"), and shows and says what to tap after a quiet moment
    - It's the first of three giant buttons on a Kids mode chef's title (Snack Time, Play, Team Cook)
  - Biscuit the café puppy sits on the sidewalk on the title screen. Tap for a trick: wag, spin, jump, roll over, sit up and beg. Wears the season's hat
  - Stickers: Snack time, Snack buddy (fill up 10 friends), Puppy pal (pet Biscuit 10 times)
  - The build is now `python3 build.py` then `python3 build_site.py` in `src/` (build_site.py is in the repo now)
  - Tested: every new screen on iPhone SE, iPhone Pro Max and iPad; 1,800 random taps and drags on 3 sizes: 0 errors
- [x] **v0.27 Clearer toppings and plates** (Dec 15, afternoon; Jared's asks: toppings were hard to see, and it was hard to tell which plate food goes on)
  - Every topping in the 4 Food Street shops is redrawn with more detail and sits in a real container (`p_items.js`): pickles in a glass jar, tomato, onion and pepper slices on cutting boards, shredded cheese in steel pans, sliced cheese stacked on a plate, ruffly lettuce leaves (burgers) or shredded lettuce (tacos) in bowls, guacamole in a stone molcajete with half an avocado, olives in a jar, mushrooms in a basket, meatballs in a skillet, basil in its pot, parmesan in a shaker
  - The pieces on the food match the containers (crinkle-cut pickles, seeded tomato slices, red onion rings, ruffled lettuce on burgers)
  - The plate you're working on glows gold with a bouncing arrow under it. Adding anything to a plate makes it the working plate, so the next topping goes to the same plate until you tap another one
  - Tested: all 5 shops on iPhone SE and iPad, 2,200 random taps and drags: 0 errors; scripted check that toppings follow the working plate
- [x] **v0.28 Easier to tell apart** (Dec 15, afternoon; Jared: "make it easier to tell the difference between everything")
  - Order bubbles draw Food Street dishes about a third bigger, so the filling and every topping on the wanted taco, burger, pizza or pasta can be seen (drinks and sides get a slightly narrower slot so bubbles stay the same width)
  - Burger patties: raw beef with marbling, golden breaded chicken, veggie patties with peas and corn. Taco fillings: beef crumbles, chicken strips with grill marks, kidney beans. All in steel pans
  - Sauce pots have a picture label: a tomato, a basil leaf, or a garlic bulb for white/cream sauce
  - Each drink has its own fruit on the rim (orange, lemon, lime, grapes), and the strawberry shake has whipped cream and a cherry
  - Tested: all 5 shops on phone and iPad, 2,200 random taps: 0 errors
- [x] **v0.29 Stay together after an online battle** (Dec 15; Jared: stay in the lobby instead of getting kicked out)
  - The result card keeps both players linked. The player who made the code gets Play again (same arena), Lobby (both go back to the lobby to pick another arena) and Done. The friend gets Lobby and Done, and jumps into the next battle when it starts
  - The link stays awake on the result card and in the lobby (a ping every 20 seconds)
  - If the friend leaves the lobby: "Your friend left. Make a new code to play again!"
  - Server: a linked pair now lasts 3 hours instead of 45 minutes. This needs a redeploy on Fly to take effect (`fly deploy --ha=false` in `server/`); until then the game still works, but long sessions end after 45 minutes
  - Tested with a local copy of the relay and two browser windows: battle, Lobby, new arena, guest Lobby then host Play again, host Done: all worked, 0 errors
- [x] **v0.30 All-new food art** (Dec 15; Jared: keep the cute look, redo all 5 shops at once, high quality)
  - 100 cute sticker pictures made with Figma's image tool (13 sheets), cut out and embedded in the game as WebP (`src/o_artdata.js`), so it still works offline
  - Every dish is still built layer by layer: pizza dough or crust, sauce, melted cheese, toppings; taco shell, filling, toppings, front lip; burger buns, patty and side-view layers (tall burgers shrink to fit); pasta bowl, sauce, toppings
  - New containers for every topping and sauce (bowls, jars, boards, baskets, pots, steel trays), new cupcakes (liner, batter, baked, burnt, frosting tiers, sprinkles, cherry), cookie, all 10 sides and all 5 drinks
  - If a picture fails to load, the old drawn art is used (`src/q_art.js`)
  - Order bubbles now draw above the top bar and move clear of the pause and hint buttons
  - Café tab in the shop has a row of shop pills (Café, Pizza, Taco, Pasta, Burger) so any shop's makeover can be bought from anywhere
  - Tests: 2,200 random taps in all 5 shops and 1,800 on the title and Snack Time, 0 errors; toppings-follow-plate flow test passed
  - Source sheets are kept in the project files (`art/sheets/`), with the cut and embed scripts in `tools/art/`
- [x] **v0.31 A fresh new look** (Dec 15; Jared: "make it look way better", keep the cute sticker style)
  - Menus: soft rounded checks with a gentle light in the middle and faint sprinkles, hearts and stars
  - Headings, the coin pill, tabs and difficulty buttons are glossy sticker pills with a stitched line inside
  - Cards (level, results, pause, upgrades, the level map panel) have a soft gradient and a stitched border
  - The map's shop name is a ribbon banner with folded tails
  - Food Street: rolling hills behind, and each shop sits on its own stitched card
  - Pause has labels under the buttons (Map, Again, Keep going)
  - HUD buttons grow a little on iPad so they match the bigger game
  - New helpers in `src/r_ui.js`: `pill`, `coinPill`, `ribbon`, `menuBg`, `stitch`, `hudB`
  - Tested: screenshots of 14 screens on iPhone SE, iPhone Pro Max and iPad; 2,400 random taps and drags on 4 sizes: 0 errors
- [x] **v0.32 Better tacos, pasta box, dough, spacing** (Dec 15; Jared: fix the tacos, pasta boxes and dough, spacing when placing items; keep the sticker look, everything must match it)
  - Tacos are now a side-view shell standing up, with the back of the shell behind the filling and toppings along the opening
  - New base stations in sticker art: dough ball on a floured board (pizza), box of spaghetti (pasta), taco rack (taco), bun basket (burger)
  - Toppings on pizza and pasta are spread evenly (sunflower pattern, toppings take turns) so pieces no longer pile up
  - Compared a chunky 3D game-model sample; Jared chose to keep the cute sticker look
- [x] **v0.33 Matching kitchens** (Dec 15; Jared: keep the sticker look, everything in the app has to match it)
  - Sticker art for the bakery ingredients (flour sack, egg basket, sugar jar, milk bottle, chocolate chips), frosting bottles (with flavour badges), sprinkle jar, cherry bowl and trash can
  - New bakery oven, flat-top grill and stove (the game still draws its own pots and food on them)
  - Still drawn the old way: the pizza brick oven, juicer, mixing bowl and side-station tubs (they show changing contents)
- [x] **v0.34 Kitchen and layout polish** (Dec 15)
  - Layered frosting, visible toppings as soon as they are added, and a short piping animation. Cooked food follows the selected empty plate.
  - Updated stove, oven, grill, press and mixing bowl. All five kitchens show side dishes in a toaster or display case with a cooking ring and remaining portions.
  - Order bubbles stay in separate columns. Kitchen Clash leaves room for orders above and below the clock.
  - Updated the map, shop, Makeovers, Food Street, profiles, multiplayer selectors, results, Sticker Book and parent controls.
- [x] **v0.34.1** Chocolate chip cookies in every season. The selected plate keeps its gold glow without an arrow.
- [x] **v0.35 Kitchen feedback and controls** (Dec 15)
  - Finish all three frosting layers before serving. In Free Kitchen, tap an unselected cupcake to select it, then tap the finished selection or drag to serve.
  - Repeating a cupcake topping leaves the other plates alone. Free Kitchen uses select-first controls for editable dishes across all five shops, including pizzas before baking. The bin removes burnt food before ready food or the selected plate.
  - Tap a dish in an order to see its ingredients. Added shop-specific shelves, contact shadows, oven light, grill sizzle, pasta bubbles and smoother food delivery.
- [x] **v0.36 Kitchen and menu alignment** (Dec 15)
  - Anchored the ingredients, press and bowl to continuous boards in all five kitchens. Aligned the plate sheet and lower shelf for three, four and five plates.
  - Rebuilt burger stacks, separated cooking indicators, and moved decorations clear of the shelves.
  - Adjusted menu cards, map stars, shop prices, rank badges, sticker descriptions, Snack Time plates, guest accessories and online food tiles.
- [x] **v0.37 Cooking and pickup** (Dec 15)
  - Tap or drag prepared food to cook. The preview, landing and resting food share the same position and scale for each slot.
  - Start cooking on arrival, collect the tapped portion and keep plates reserved during pickup across all five shops.
- [x] **v0.38 Review fixes** (Dec 15; from the v0.37 review. On branch `claude/review-fixes` until Jared OKs the screenshots)
  - Tapping a cooker slot that is still cooking takes the nearest ready portion (the bakery and pizza ovens used to do nothing, and the hint pointed there)
  - Cooker slot tap areas split the whole cooker into columns: 35 px on a 568x320 phone (was 22), 48 px on notch phones, 76 px on iPad
  - Plates on a 5-plate sheet are 45 px wide again; every kitchen tap area grows into empty counter (`growTargets()`)
  - iPad split-screen plays instead of showing the rotate card; Kitchen Clash asks for the full screen when the bar can't fit both Rush buttons
  - Kitchen upgrades switch with the shop: pills on the Kitchen tab pick a shop; each shop has its own cooker speed, bigger cooker, drink speed and drink shelf (`pizza_ovenSpeed`...). Old saves keep their levels in every shop (a shop with no level of its own uses the old shared one). Music and tip jar stay café-wide; mixer, bowl and piping bag are bakery only
  - Appliances match the sticker art: the pizza oven and the juicer use their sticker pictures (the glass sits on the press's drip tray and the press comes down as you squeeze); the mixer, piping bag, music and tip jar upgrade icons are redrawn with ink outlines and gloss
  - Tacos use new sticker pictures from Figma (`tc_empty`, `tc_beef`, `tc_chicken`, `tc_beans`; sheet t1_tacos), with toppings cut from the same bowl pictures as the counter (lettuce and cheese heaped along the edge, salsa, guacamole and corn as heaps on top); new sticker taco rack (sheet t2_taco_rack)
  - Layout test scripts in `tools/test/`
- [x] **v0.40 Cooking, touch and backup fixes**
  - Interrupted drags return food to its source. Fast drops use the release position and snap near an open cooking slot.
  - Order details show larger ingredients and the correct drink for each shop. Check marks show cooked portions, and timed modes warn before food burns.
  - Serving adds a star trail and a bouncing check mark when motion is enabled. The What's New card highlights the refreshed kitchens and food.
  - Restore confirms the exact code, preserves parent settings and checks the saved data. Failed copies offer manual copying.
  - Run `tools/test/interruptions.mjs` for gesture, cooking and backup regression checks. Two independent Chrome sessions finished a Burger Bar match through the live Fly relay and agreed on the winner.
- [x] **v0.41 Multiplayer recovery and chef saves**
  - Team Cook keeps the chosen kitchen and team size on retry. Kids return to their title screen. Multiplayer exits ask for confirmation.
  - Online Clash pauses both players when interrupted. The updated relay holds a seat for 30 seconds after a drop.
  - Verified saves, chef-specific reset and restore prompts, and independent character voice volume.
  - Deploy the relay first. Local regression checks live in `tools/test/recovery.mjs`.
- [x] **v0.42 Recipe book and regulars**
  - Free Kitchen and each menu open 31 illustrated recipes. Practice uses the normal cooking controls, one order at a time, without coins, timers or campaign progression.
  - Regulars have favourite orders. Perfect serves add two coins, golden guests bring an extra drink order and eight extra coins. Celebrate 3, 5 and 10 consecutive exact orders.
  - Shift reports track accuracy, popular dishes and personal records. Timed shifts also track fastest exact orders.
  - Undo the last frosting or topping while the plate is editable. New kitchen details include steam, browning, container motion, booths and tile trim. Choose hats, aprons and colours from the chef screen.
  - Prevent duplicate Next, purchase and new-chef actions. Respect Back during profile creation. Keep delayed results tied to their own shift. Preserve inherited upgrade tiers separately before bakery purchases.
  - Test with `node tools/test/progression.mjs index.html` after building. Includes hints for multiple cupcakes and pizzas.
- [x] **v0.43 World leaderboard** (local build)
  - Campaign stars, best single Chef Challenge and confirmed Online Clash wins. Equal scores share a rank.
  - Parent opt-in per chef, 144 approved nicknames, no free text. Kids mode disables sharing.
  - Deploy the SQLite relay with a persistent volume before the web update. See `server/README.md`.
- [x] **v0.44 Visiting kitchens** (local build)
  - Shop studio previews and saves separate wall, curtain and lamp, and counter colours. Guests see live previews and use the host's look without changing saves.
  - Online Team Cook combines two independent kitchens into one 12-customer goal. Local Team Cook remains available.
  - Opt-in tie challenges match two searching chefs at the same score and tie count. Verified wins only separate equal scores. Test using `node tools/test/visits.mjs index.html`.
- [x] **v0.45 Decor collections** (local build)
  - 24 themed sets of 10 coin purchases and one completion clock each. Collect all 240 for 162,150 coins. Pieces are permanent for the chef, with separate placements per shop.
  - Preview an item or a full set, enlarge the kitchen, confirm spending, or pin a savings goal. Level replays, Chef Challenge and Team Cook report progress toward the goal.
  - Existing shop colours and upgrades still work. Online guests see the equipped pieces. Deploy the relay update before the client so tie battles also show collections.
  - Run `node tools/test/boutique.mjs index.html` and `node tools/test/visits.mjs index.html` after building.
- [x] **v0.47 (released Dec 16): town food art and the Dish album** (built overnight Dec 15–16 on `claude/stoic-johnson-ab6mit`, on top of v0.46. PR #5's Food Street rewrite followed as v0.48)
  - Town food art: toppings are drawn into each finished dish and cut into layers, so combined dishes look made, not pasted. Wok piles in neat sections with tofu cubes, smoothie fruit under the dome, waffle syrup pool, cooked dumplings tinted by their filling with garnishes on the crowns. Commands are in `tools/art/illustrated-town.md`
  - Dish album: every new mix a chef serves becomes a polaroid with a fun name ("Super Cheesy Tomato Pizza"). One album per shop, a shelf from the title screen, stars at 5/10/25/50 photos, five stickers
  - The newest (or favourite) photo hangs in the kitchen wall frame; a new photo flashes, clicks and flies there
  - Mystery dishes fill empty slots as silhouettes. Cook it! opens that shop's Free Kitchen with the dish pinned up top; making it says Mystery solved!
  - Swipe between album pages, New! ribbons on unseen photos, and Kids mode reads names and mystery hints aloud with the device's offline voice
  - Ingredient pictures beside the names on every card, and on the Free Kitchen mystery card, for chefs who can't read yet
  - With a mystery pinned, the lightbulb hint leads to that exact dish in every shop (a hint-only bot cooks it everywhere)
  - The critter who first ate a dish peeks into its photo; Kids mode says "Bunny loved the Kiwi Strawberry Smoothie!"
  - Album complete: a cheer, a gold Complete! ribbon and a Full album sticker
  - Fixes found on the way: the bakery Free Kitchen never saved photos; one-flavour Free Kitchen cupcakes never matched their mystery; mixed-swirl cupcakes get their own names (Rainbow Cupcake)
  - Cooked dumplings show their filling through the wrapper and toppings on the crowns; eating crumbs take the dish's colours
  - Orders for a dish the album doesn't have yet wear a little camera badge, so chefs know a new photo is coming
  - Each album has a surprise dice that picks a random mystery; after solving one, the Free Kitchen offers Another mystery?, and tapping the mystery card says the question again
  - Album critters are drawn once and kept, so a full album page runs at 60 fps
  - Critter friends: a book on the album shelf with a card for each of the 10 critters. A critter becomes a friend by tasting a new dish first; its card counts those dishes, and its page shows them (tap one to open that album photo). Meeting all 10 gives the Best friends sticker
  - Cook for a friend: each friend page has a Cook for Bunny! button that opens the Free Kitchen at the friend's favourite shop, with the friend (and a bobbing heart) always in the middle of the counter
  - A friend's wish: the visiting friend asks for one of the dishes it tasted first. A card shows the dish and its ingredients (tap it to hear it), the lightbulb leads the way, and serving it says Wish come true! and pins a gold star on that photo in the friend's page. Three wishes give the Wish maker sticker
  - Friendship hearts: feeding the visiting friend earns one heart a visit. Friend cards show the count; five hearts make a best buddy, who wears a gold crown from then on (and gives the Best buddies sticker)
  - Critter choir: a Sing! button on the friends page turns every friend into a note, bear lowest to chick highest. Tap friends to make up songs (a note floats up and the critter sings); 30 notes give the Critter choir sticker. Play a song! lights up one friend at a time to play Twinkle Twinkle Little Star (other taps still just sing), with a Little star sticker at the end. Then the whole choir sings up and back down as a finale; in the evening (7pm to 6am) it's a lullaby instead, and the friends hum down the scale and doze off with little z's until you tap them awake. The friends page says whose birthday it is in Kids mode
  - Tap a critter in a big photo, or on its friend page, and it giggles and hops
  - Each critter giggles in its own voice (the chick squeaks, the bear chuckles), in kitchens too; friend pages say which shop each critter loves
  - Album slideshow: a play button shows every photo big, one after another, with its name (read aloud in Kids mode) and a giggle from its critter, then "The end!". A tap stops it
  - The end-of-day card pins the day's new album photos in its corner ("+2 photos!")
  - The build now stops if two files declare the same top-level function (a slideshow helper briefly replaced the game's own play icon, which broke the Next button on the end-of-day card; fixed)
  - Four more stickers fill the last sticker page: New friends (meet 5 critters), Tickle time, Movie night (watch a slideshow to the end) and Detective chef (solve 5 mysteries)
  - The Free Kitchen window follows the real clock: morning, afternoon, sunset, and stars with a moon in the evening (levels keep their own morning-to-night order)
  - Surprise visits: after three treats in an ordinary Free Kitchen, a friend sometimes drops by by itself (today's birthday friend does until its birthday has been celebrated), with its heart, wish and present like an invited visit
  - Thank-you postcards: after a visit, the friend mails a postcard to the friends book about the dish you made ("Thank you for the Syrupy Strawberry Butter Pancakes! Come visit me again! Love, Fox"). A mailbox on the friends page counts new ones and says You've got mail!; tap it to read them (read aloud in Kids mode). The 12 newest are kept. New mail puts the red dot on the title screen's album button and an envelope on the Critter friends book
  - Dress-up: a hanger button on each friend's page tries on 16 hats and things (bows, glasses, headphones, a witch hat, a nightcap...) one tap at a time (frogs: bows, flowers and scarves); best buddies can also wear their gold crown. The friend visits in its outfit
  - Birthday friend: each day one friend has a birthday (a party hat and a Birthday! ribbon on its card and on the Critter friends book). Cooking for it plays Happy Birthday with confetti and gives the Birthday party sticker. No streaks: the next day is simply another friend's turn
  - Cravings: in the Free Kitchen about a third of the critters show a thought bubble with one thing they'd love (a topping, a frosting, sprinkles or a cherry). Putting it in their treat gets "Just what I wanted!"; anything else is still a happy treat. Ten give the Mind reader sticker
  - Presents: a best buddy leaves a wrapped present on the counter after eating; tap it and it pops open with confetti and 15 coins
  - Free Kitchen milestones: at 10, 25, 50 and 100 happy critters the whole counter cheers (25 in one visit gives the Happy counter sticker)
  - The kitchen window is a toy: tap it and a bird flutters past (a robin in December), or a shooting star at night. Tap the dish photo on the wall to hear its name, or a hanging lamp to make it swing and chime (not with Reduce motion)
  - Sticker book header fits a three-digit count (104 stickers now, 19 of them from tonight)
  - Bedtime: in the evening Free Kitchen (7pm to 6am), some critters come in starry nightcaps and doze with their eyes closed while little z's float up; feeding one wakes it
  - Cold dishes (sushi, sundaes, smoothies) twinkle with frost when they come off the station instead of steaming
  - Sundae and smoothie sprinkles scatter over the whole scoop instead of sitting in one clump
  - Save size: a chef with every album complete (1,164 photos) would have a 168 KB backup code. Big saves now get a packed PC2 code instead (LZW, 40 KB for that chef); small saves keep the old PC1 code, and restore reads both and ignores line breaks
  - Polaroid tape follows the season: candy-cane stripes in December, orange in October, pink for Valentine's, mint in spring, yellow in summer
  - Review fixes: delayed celebrations stay in their own game, the present and heart pill hide under the pause card, the wish card yields to Another mystery?, a surprise visit never repeats a celebrated birthday, temporary hats and try-on outfits are not saved as a friend's look, and choir notes are saved
  - Old saves from main load cleanly (coins kept, every new screen opens without errors)
  - Test with `node tools/test/album.mjs $PWD/index.html <outdir>` after building
- [x] **v0.47 also: fruit-free Sundae Bay, Donut Dock and Smoothie Bar** (Jared's call, Dec 16)
  - Sundae Bay: five ice cream flavours (vanilla, strawberry, mint, chocolate, bubblegum) and three toppings (rainbow sprinkles, chocolate sprinkles, chocolate drizzle). Quick play's cherry is now sprinkles
  - Donut Dock: three doughs (classic, chocolate, strawberry) and five toppings (icing sugar, cinnamon sugar, chocolate, strawberry and vanilla glaze). The first glaze coats the donut and any others are drizzled across it; sugars dust the top
  - Smoothie Bar: pick milk, yogurt or orange juice, add any of five fruits, blend. No toppings; the glass takes the colour of the drink and fruit together
  - New ingredients are the bold sticker art recoloured in the game (`src/town_menu.js`, numbers from 100). Glazes are lifted from the painted glazed donuts so they fit any dough
  - Menus can have five choices and three toppings: the kitchen keeps the same eight bins after the base (five along the top, three below), so the bakery grid is unchanged
  - Old saves: album photos, critter friends, favourites, New! ribbons, wishes and postcards move to the nearest new dish (fruit and cherries dropped, a smoothie's fruit blended into milk, an iced donut keeps its icing as a glaze)
  - What's new card for v0.47: Dish album, Critter friends, Critter choir, ice cream flavours, donut glazes, Smoothie Bar
- [x] **v0.48 (Dec 16): PR #5's swipeable Food Street merged on top of v0.47** (Jared's call in PR #5's thread; see the v0.48 release note at the top). What's new: One Food Street, Dish album, Critter friends, Critter choir, New flavours, Smoothie Bar. `CACHE` is `pocket-cafe-v0.48`. Going back from a town kitchen's album now returns through its levels page, because the bare plaza screen forwards to Food Street. `tools/test/town.mjs` drives the hidden hub (old street pages, daily goals, outfits, races) and no longer runs; `tools/test/street.mjs`, `district.mjs` and `album.mjs` cover what players can reach. PR #6 (an earlier bold redraw of the town pieces) was closed: the released pieces are as bold, clearer, and the shelves and recoloured ingredients are built on them
- [x] **Difficulty check and bonuses** (Jared, Dec 16, on top of v0.48)
  - Checked every setting in the bakery, the Food Street shops and the town kitchens: each step up has more customers and food, less patience, quicker arrivals and faster burning, and a bot of the same speed loses more customers on Hard. Relaxed keeps no timers
  - Found: Relaxed paid more than Easy (Relaxed always gets the full tip), and Hard's only reward (+25% per order) was cancelled by star goals that rose with it
  - Now the harder the setting, the bigger the coin bonus at the end of a level: Easy +10%, Normal +25%, Hard +50% of the coins earned. It is added on top and doesn't move the star goals, so it is only ever a reward. None in Relaxed, practice, Team Cook, Chef Challenge or battles (always Normal)
  - Shown as a gold "+50%" tag under the chosen difficulty, a chili badge on the level card ("+50% coins") and a "Hard bonus +82" pill beside the coins on the results card
  - Test with `node tools/test/difficulty.mjs index.html`
- [x] **Every shop has its own upgrades** (Jared, Dec 16: "each one has to upgrade its stuff")
  - Comfy music (calmer guests), Tip jar (bigger tips) and the six decorations (party flags, window plants, fairy lights, walls, booths, tile trim) used to be bought once for every shop. Now each of the 13 shops buys its own, like the cooker and drink upgrades already were
  - Save keys are `<shop>_patience`, `<shop>_tips`, `<shop>_bunting` and so on; the bakery keeps the plain keys. `OWN_UPS` and `upKey`/`upLv` in `d_game.js`, `OWN_UP_LIST` in `e_screens.js`
  - The shop screen's Decor tab now has the shop pills too. Each Food Street kitchen's upgrades page has Kitchen and Decor tabs (red dot when the other tab has something you can buy)
  - Old saves: anything already bought is copied to every shop once (flag `up2`), so nobody loses an upgrade. Online visits show the host's decor for that shop. Decorator sticker: all four decorations in one shop
- [x] **More upgrades, and town kitchens match the first five shops** (Jared, Dec 16)
  - New per-shop upgrades: Warming lamp (Kitchen tab, 2 levels: food takes 1.4× then 1.8× as long to burn; hidden in the four cold kitchens where nothing burns), and a new Guests tab with Comfy music and Tip jar (now 2 levels each), Snack bowl (a guest about to give up nibbles a snack and gets 40% patience back, once), Order bell (2 levels: combo time 8s → 10s → 12s) and Lucky cat (2 levels: 8% then 15% chance a guest pays double). The four new ones are off in practice, Chef Challenge and battles (`perk()` in `d_game.js`)
  - The eight Food Street kitchens now use the same upgrade screen as the first five shops: the same picture cards, the same Kitchen, Guests, Decor and Makeovers tabs, the same prices, their own machine on the cooker cards, and the makeover preview. The old text-list page is gone. `townUps` in `e_screens.js` says which kitchen the screen is showing; Back goes to the kitchen's levels page, and the studio and decor buttons come back to it
  - Town drinks now have three levels like the first five shops (old saves at the old top level move to the new top level, flag `up3`). Town results show the upgrade-shop button when something is affordable, like the first five
  - Tests: `node tools/test/perks.mjs index.html` and `node tools/test/town-ups.mjs index.html`
- [x] **Prices up 30%** (Jared, Dec 16: "a little more challenging")
  - Every upgrade, makeover, decor-collection piece and town wardrobe item costs 30% more, rounded to 5 (Turbo oven 80/180/340, Comfy music 260/520, Grand Burger Bar 1820, decor pieces from 80). One setting, `PRICE_K` in `b_core.js`: base prices stay in the code and go through `coinCost`/`coinCosts`, so it's easy to tune
  - Unchanged: opening a shop or a town kitchen, what dishes pay, and anything already bought
  - With the difficulty bonus, Normal earns about 25% more per level, so Normal players save up a little slower than before; Easy and Relaxed save up noticeably slower; Hard about the same
- [x] **Audit after v0.49** (Jared, Dec 16: "see what needs to be fixed and what needs to be added"). Fixed on the branch, not yet released:
  - One-time save fixes (`menu2`, `up2`, `up3`) ran again on a new or reset chef's first reload, giving free upgrade copies and turning new-menu album photos back into plain dishes. New and reset chefs now start from `freshSave()` with the flags set, and `movePhoto` leaves new-menu dishes alone. Test: `tools/test/saves.mjs`
  - Fast drinks had a middle level that did nothing (2 presses, then 2). Now two real levels everywhere (2 presses, then 1); chefs who bought the dead level get the coins back once (flag `up4`)
  - Town upgrade screen: no hint at hidden shop pills, no makeover arrows for other shops
  - Town levels page drops its Paint, Decor and Upgrades buttons (the bag opens the same screen, like the first five); Quick play no longer promises the hidden Town Master trophy
  - "So close!" is readable, the New sticker toast clears the results title, the empty album banner clears the photos, and a new chef's leaderboard nickname is saved when picked
- [ ] **Next ideas**
  - Players challenge each other (Jared, Dec 16, "eventually"). Done so far: Online Clash (invite by game number, Team Cook, off until a parent switches it on), same-device Team Cook and Kitchen Clash, and Beat a friend's score codes (v0.58, no server). Upgrades count in Kitchen Clash since v0.60
  - Online Clash server is live on Fly (pocket-cafe-battle.fly.dev, region iad, deployed Dec 15). Emulated phone-to-tablet match passed through the live relay (Dec 16, `tools/test/live-clash.mjs`); a match on two real devices is still pending
  - App Store (see `APP-STORE.md`)
  - **Real-money purchases, later** (Jared, Dec 19: "add in some stuff for purchasing items with real money when we get the app looking better"). Not started. CLAUDE.md still says "no purchases", so that rule changes first, when Jared decides to build this. Things to settle then (check each against Apple's current rules):
    - Where: probably only in the App Store version, through Apple's In-App Purchase (required for digital items there). Apple handles payment and parents' approval, so the game never sees card details. The web version would need its own payment provider and server checks, so it could stay free.
    - Kids rules: every purchase behind the parent gate (Kids Category), nothing that collects a child's details, and no pop-ups pushing kids to buy.
    - What to sell: one-time unlocks such as premium decor or chef outfit packs, rather than coin packs or random boxes. Nothing that wins Online Clash or the leaderboards, so play stays fair.
    - Save & Sync: purchases restore on a new device (Apple's Restore Purchases) and stay with the chef that bought them.
- [x] **Battle mode mockup** for Jared, due in the morning (Jared's idea, 10:05pm). Done: a design canvas called Kitchen Clash battle mode mockup
  - Invite a friend by code, pick an arena (cooking style), Guitar Hero-style heart battle; last one standing wins
  - Extras: combos send "rush attacks" to the other player, power-ups, sudden death
  - Show two versions: online invite code (needs a server, so it breaks the offline/kid-safe rule; the COPPA and Kids Category rules have to be checked first) and same-device split screen (works offline)
  - Mockup only, not built: wait for Jared's go-ahead

## Notes for whoever picks this up
- Source lives in `src/`. Build with `python3 build.py` then `python3 build_site.py`, both run inside `src/`. That writes `index.html`.
- Bump `CACHE` in `sw.js` on every release so home-screen copies update.
- Read STYLE-GUIDE.md before changing art or layout.
