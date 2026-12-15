# Pocket Café roadmap

Overnight build, Dec 14–15 2026. Jared asked for a self-directed night of content and polish, with every version pushed as it's ready.
Each version is tested with the bots (all shops, all difficulties) before it's pushed.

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
- [ ] **Next ideas**
  - Same-iPad battle mode (waiting for Jared's answer on the mockup)
  - Seasonal looks beyond Christmas
  - Makeovers and music for each shop
  - Animation polish
  - Screen-by-screen styling pass
- [ ] **v0.17 (stretch)**
  - 5th shop on Food Street
- [x] **Battle mode mockup** for Jared, due in the morning (Jared's idea, 10:05pm). Done: a design canvas called Kitchen Clash battle mode mockup
  - Invite a friend by code, pick an arena (cooking style), Guitar Hero-style heart battle; last one standing wins
  - Extras: combos send "rush attacks" to the other player, power-ups, sudden death
  - Show two versions: online invite code (needs a server, so it breaks the offline/kid-safe rule; the COPPA and Kids Category rules have to be checked first) and same-device split screen (works offline)
  - Mockup only, not built: wait for Jared's go-ahead

## Notes for whoever picks this up
- Source lives in `src/`. Build with `python3 build.py` (in /home/claude/cafe), then `python3 build_site.py`.
- Bump `CACHE` in `sw.js` on every release so home-screen copies update.
- Read STYLE-GUIDE.md before changing art or layout.
