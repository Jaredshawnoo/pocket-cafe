# Chef Level and prestige decor

Jared (Dec 17): "Let's make a leveling system ... You have to have a certain amount of stars to open up the decor collection to unlock the next set ... Say you complete all the achievements, you get the diamond style or theme."

Every screenshot is the same seeded chef with 152 of the 780 stars (Lv 17, Master Chef) unless noted. 2x, colours reduced to keep the folder small. Kitchens are unchanged: `kitchen-style.mjs` gives byte-identical pictures before and after for all 13 shops.

## Chef Level

34 levels over the 780 stars: 3 to 5 stars a step at first, 40 to 60 at the top. The steps sit on the star totals that opened each decor set before and on the rank totals, so most levels open one set and the rank names are titles across bands of levels. Every set opens at or before its old star total (only Coral Reef moves, 140 to 135 stars). Kids mode scales the stars to its 300, as the sets did. Rank stickers still go by stars, as their text says.

| Level | Stars | Kids mode stars | Title | Opens |
|---|---|---|---|---|
| 1 | 0 | 0 | Kitchen Helper | Cherry Picnic, Honeycomb |
| 2 | 3 | 2 | Kitchen Helper | Blue Lagoon |
| 3 | 6 | 3 | Kitchen Helper | Rose Tea |
| 4 | 10 | 4 | Kitchen Helper | Lemon Grove |
| 5 | 15 | 6 | **Junior Chef** | Forest Walk |
| 6 | 20 | 8 | Junior Chef | Cloud Nine |
| 7 | 25 | 10 | Junior Chef | Berry Basket |
| 8 | 30 | 12 | Junior Chef | Daisy Meadow |
| 9 | 40 | 16 | Junior Chef | Campfire |
| 10 | 45 | 18 | **Chef** | – |
| 11 | 50 | 20 | Chef | Panda Pantry |
| 12 | 60 | 24 | Chef | Cotton Candy |
| 13 | 75 | 29 | Chef | Maple Lodge |
| 14 | 90 | 35 | **Head Chef** | Peach Orchard |
| 15 | 105 | 41 | Head Chef | Snow Day |
| 16 | 120 | 47 | Head Chef | Lucky Clover |
| 17 | 135 | 52 | **Master Chef** | Coral Reef (was 140 ★) |
| 18 | 160 | 62 | Master Chef | Cocoa Club |
| 19 | 180 | 70 | **Food Street Star** | Lavender Lane |
| 20 | 200 | 77 | Food Street Star | Kitten Corner |
| 21 | 230 | 89 | Food Street Star | Ruby Palace |
| 22 | 260 | 100 | **Kitchen Legend** | Midnight Sky |
| 23 | 290 | 112 | Kitchen Legend | Shooting Stars |
| 24 | 320 | 124 | Kitchen Legend | Royal Garden |
| 25 | 350 | 135 | Kitchen Legend | Sunflower Farm |
| 26 | 390 | 150 | Kitchen Legend | Rainbow Bakery |
| 27 | 430 | 166 | Kitchen Legend | Ocean Breeze |
| 28 | 470 | 181 | Kitchen Legend | Strawberry Fields |
| 29 | 510 | 197 | Kitchen Legend | Pumpkin Patch |
| 30 | 550 | 212 | Kitchen Legend | Candy Castle |
| 31 | 600 | 231 | Kitchen Legend | Northern Lights |
| 32 | 660 | 254 | Kitchen Legend | – |
| 33 | 720 | 277 | Kitchen Legend | Solid Gold + every other set |
| 34 | 780 | 300 | Kitchen Legend | – |


The level-up card shows the first time each level is reached, on the title, Food Street, the level map or Play after a shift that earned stars. Never in a kitchen. A chef from before levels sees one "Your Chef Level" card after their next shift. Kids mode keeps its own level record (its scale is different) and has no See decor button.

## Prestige sets (Mythic)

After Solid Gold in the list (ids 33 to 35), each opened by a feat instead of stars, each with its own sheen and sticker:

| Set | Rule | Locked card | Tier (set price) |
|---|---|---|---|
| Crystal | Serve 25 in the Chef Challenge of all 13 shops | Challenges 12/13 | 60 (134,550) |
| Platinum | Win all 20 levels of the first five shops on Hard (100 wins). The Hard records also cover Café Town, but 260 wins would be too long a grind | Hard wins 99/100 | 66 (148,015) |
| Diamond | Every sticker that can be earned offline, alone, on any day: 115 of the 131 | Stickers 97/115 | 72 (161,460) |

**Diamond: stickers left out, and why.** Each of the other 115 needs only this device and play (Team Cook, Kitchen Clash and Knockout work on one device; Beat a friend's score works with your own code):
- Season or date: `snow` (Christmas café), `season_halloween`, `season_valentine`, `season_spring`, `season_summer`, `xmas_day` and `advent_all` (the advent calendar is December only), `birthday` (a critter's birthday), `daily_chef` (5 different days of Dish of the day).
- Online: `online_play` (Online Clash).
- Kids mode only: `snack_first`, `snack_buddy`, `pup_pal` (Snack Time is on the Kids title only).
- The prestige stickers themselves: `crystal_set`, `platinum_set`, `diamond_set`.
None needs the leaderboard or money. Solid Gold's own sticker counts, so Diamond comes after Solid Gold.

**Kids mode: hidden.** A kids chef can't play Hard or reach most of the stickers (no Play, Shop or Chef Challenge on the Kids title), so a kids-sized rule would mean three new goals. The sets are left out of the set book and the arrows, unless a kids chef already owns a piece (then it shows).

**Solid Gold** keeps its gate: Lv 33 (720 stars) and every other set finished, where "every other set" never includes the prestige sets.

## Rules kept

- **Old saves:** set ids 1 to 32 and `save.stock` bits are unchanged; the new sets are appended. `boardNumber(n, collections.length)` accepts 33 to 35 for fitted pieces. Nothing owned or started locks: a set with a piece bought stays open (tested with Solid Gold, Northern Lights, Royal Garden and Diamond pieces at 4 stars, after a reload). New save fields: `chefLv`, `chefLvK`. Save & Sync backs up the whole save, so nothing changes there.
- **Leaderboard and relay:** the leaderboard never sends decor, so nothing changes. Online Clash sends set ids in the room: an older game shows 33 to 35 as the plain café (its `cleanRoom` uses its own `collections.length`). The relay's ranked check (`rankedAction` in `server/server.js`) already capped decor ids at 24 before this work, so sets 25 to 35 show as set 24 in ranked clashes. Raise it to 35 when the relay is next deployed. Not changed here.

## Pictures

### Food Street badge

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| before | ![](before-food-street-iphone.png) | ![](before-food-street-ipad.png) | ![](before-food-street-small.png) |
| after | ![](after-food-street-iphone.png) | ![](after-food-street-ipad.png) | ![](after-food-street-small.png) |

### Title (level ring and tag on the chef)

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| before | ![](before-title-iphone.png) | ![](before-title-ipad.png) | ![](before-title-small.png) |
| after | ![](after-title-iphone.png) | ![](after-title-ipad.png) | ![](after-title-small.png) |

### Decor collections: a locked set

"Opens at Lv 23", with a bar and "You’re Lv 17 / 138 more ★".

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| before | ![](before-decor-locked-iphone.png) | ![](before-decor-locked-ipad.png) | ![](before-decor-locked-small.png) |
| after | ![](after-decor-locked-iphone.png) | ![](after-decor-locked-ipad.png) | ![](after-decor-locked-small.png) |

### Decor collections: an open set

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| before | ![](before-decor-open-iphone.png) | ![](before-decor-open-ipad.png) | ![](before-decor-open-small.png) |
| after | ![](after-decor-open-iphone.png) | ![](after-decor-open-ipad.png) | ![](after-decor-open-small.png) |

### Set book, page 2

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| before | ![](before-setbook-1-iphone.png) | ![](before-setbook-1-ipad.png) | ![](before-setbook-1-small.png) |
| after | ![](after-setbook-1-iphone.png) | ![](after-setbook-1-ipad.png) | ![](after-setbook-1-small.png) |

### Set book, last page (locked prestige sets)

Before: 32 sets. After: the three prestige sets with their rule and count.

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| before | ![](before-setbook-2-iphone.png) | ![](before-setbook-2-ipad.png) | ![](before-setbook-2-small.png) |
| after | ![](after-setbook-2-iphone.png) | ![](after-setbook-2-ipad.png) | ![](after-setbook-2-small.png) |

### Set book, prestige sets finished

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| after | ![](after-prestige-owned-iphone.png) | ![](after-prestige-owned-ipad.png) | ![](after-prestige-owned-small.png) |

### Level-up card (Lv 17: a new title and a set)

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| after | ![](after-levelup-iphone.png) | ![](after-levelup-ipad.png) | ![](after-levelup-small.png) |

### Level-up card (Lv 18)

160 stars.

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| after | ![](after-levelup-set-iphone.png) | ![](after-levelup-set-ipad.png) | ![](after-levelup-set-small.png) |

### "Your Chef Level" (a chef from before levels)

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| after | ![](after-levelup-intro-iphone.png) | ![](after-levelup-intro-ipad.png) | ![](after-levelup-intro-small.png) |

### Crystal

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| after | ![](after-crystal-iphone.png) | ![](after-crystal-ipad.png) | ![](after-crystal-small.png) |

### Platinum

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| after | ![](after-platinum-iphone.png) | ![](after-platinum-ipad.png) | ![](after-platinum-small.png) |

### Diamond

| | iPhone 14 Pro Max (932x430) | iPad (1180x820) | 568x320 |
|---|---|---|---|
| after | ![](after-diamond-iphone.png) | ![](after-diamond-ipad.png) | ![](after-diamond-small.png) |


## Tests

`chef-levels.mjs` (new), and boutique, gold-decor, my-cafe, mode-locks, progression, navigation, recovery, savesync, audit7 and layout-lint (new screens: a locked set, a prestige set, the set book's last page, the level-up and intro cards). `boutique.mjs` and `gold-decor.mjs` now find Solid Gold by its flag instead of as the last set, and check the prestige sets' tiers and tag.
