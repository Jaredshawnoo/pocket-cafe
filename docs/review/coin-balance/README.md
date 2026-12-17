# Coin balance (not released yet)

Jared, Dec 17 2026: "fix the issue of coins being earned too fast. My wife is almost at 100k coins already and it's only been a day. I know hard gives a lot but it should be a little harder or coins not to be earned as much."

No prices changed (upgrades, decor and makeovers cost what they did). No save loses a coin, and star goals, star counts and the leaderboards are unchanged.

## What changed

| lever | before | after |
|---|---|---|
| Order value (`DIFFS` coin, `b_core.js`) | Easy 1.05, Normal 1.2, Hard 1.3 | Easy 0.72, Normal 0.85, Hard 0.69 at level 1 rising to 1.1 at level 20 |
| End-of-shift bonus (`DIFFS` bonus) | +10% / +25% / +50% | +5% / +10% / +25% |
| Relaxed (`RELAXED_COIN`, Team Cook too) | 1.2 | 0.85 |
| **Replay pay** (new, `REPLAY_PAY`) | full | a level already 3-starred on that same setting pays half its shift and half its bonus |
| Goal rewards, weekly bonus, "Earn N coins" targets (`zq_goals.js`) | as sized in `docs/review/daily-goals` | ×0.62 (`GOAL_PAY_K`) for grown-ups; Kids mode unchanged; goals already picked keep their reward |
| Dish of the day (`zg_daily.js`) | +5 a dish, +25 at five | +3 a dish, +15 at five |
| Café Town Quick play (`w_town.js`) | 24 an order, +50 no mistakes, +10 a green turn | 10, +20, +5 (it has no clock, so a fast grown-up could earn faster there than anywhere) |

**Why Hard's order value climbs with the level:** Hard brings 3 extra guests. In a short early shift that's 7 guests to Normal's 4, so Hard paid 1.9× Normal a minute at level 1 but only 1.2× at level 20. The value now goes from 0.69 to 1.1 so Hard stays about 1.35× Normal at every level.

**Stars stay the same:** each order still adds its old value to a star tally, `P.score` (the `star` values in `DIFFS`: 1.05 / 1.2 / 1.3, Relaxed 1.2). The star goals, the star bar in the kitchen and the stars on the results card all use that tally. The shift's coins are `round(P.score × coin ÷ star)`, worked out once from the total, so rounding never adds up. The level card shows each goal in coins (`goalCoins`). The coin-flyer animation still counts star points, so the game draws the same random numbers as before and the same play gives exactly the same shift.

**Replay pay** applies only on Easy, Normal and Hard, and only to a level whose stars on *that* setting (`save.ms`) were already 3 before the shift. A level not yet 3-starred, the shift that first earns 3 stars, and the same level on another setting all pay in full. Relaxed, Kids mode, Free Kitchen, practice, Team Cook, Kitchen Clash, Knockout, online play and the Chef Challenge keep their own rules. The results card shows a soft gold **Replay pay** tag beside the guests served, with no warning colours.

**Left as they were:** the Tip jar (max +25% of a tip, so at most +17% of an order) and the Lucky cat (15% chance of ×2, so +15%) already add at most about +34% together. Friends' presents (15), the advent calendar (20/50/100 a door), stickers (+10), Knockout (5–80) and prices are unchanged too.

## Numbers

`node tools/test/coin-income.mjs index.html <mode> 0.5`: a fresh chef with no upgrades plays by the hint ring, one tap every 0.5 s, in 8 shops (the five Food Street shops and three Café Town kitchens), with a seeded `Math.random`. Each figure is a shift's coins with its bonus, averaged over the shops; coins a minute are total coins ÷ total shift time. This is near-perfect play: nearly every shift gets 3 stars. "Before" is the build at `42a84ef`.

| setting | level 1 | level 10 | level 20 | coins a minute, all levels | change |
|---|---|---|---|---|---|
| Relaxed | 94 → **67** (132 → 94/min) | 297 → **210** (190 → 134/min) | 601 → **426** (275 → 195/min) | 213 → **151** | −29% |
| Easy | 90 → **59** (127 → 83/min) | 251 → **165** (184 → 120/min) | 577 → **378** (268 → 176/min) | 201 → **132** | −34% |
| Normal | 111 → **69** (158 → 98/min) | 363 → **226** (270 → 168/min) | 774 → **483** (398 → 248/min) | 302 → **188** | −38% |
| Hard | 339 → **150** (299 → 132/min) | 642 → **364** (443 → 251/min) | 990 → **698** (483 → 341/min) | 422 → **253** | −40% |
| Hard ÷ Normal, a minute | 1.89 → **1.35** | 1.64 → **1.49** | 1.21 → **1.38** | 1.40 → **1.35** | |

Replaying levels already 3-starred (`--replay`), in coins a minute: Easy 199 → **66**, Normal 304 → **95**, Hard 428 → **134**. That's what a chef who has cleared everything earns by going back over levels, now about a third of before.

The Chef Challenge (perfect bot, Normal) went from 89–269 to **63–191** a minute. That's below a first-clear Normal shift, so it isn't a coin farm. With every upgrade bought, Normal went from 396 to **247** a minute and Hard from 593 to **370**.

Relaxed went down less, as asked. It has no Replay pay, so a grown-up replaying in Relaxed (151 a minute) earns more than replaying on Hard (134). That's a choice for Jared: Replay pay in Relaxed would be a stricter rule there.

## Proof that stars didn't move

`node tools/test/coin-balance.mjs index.html [before.html]` plays 234 seeded shifts: 13 shops × Easy, Normal and Hard × levels 1, 10 and 20 × a quick player and a slow one (0/1/2/3 stars: 19/17/13/185). Each is played with today's pay, then again with pay set back to the star values (the old economy). Stars, served, lost and star points are identical in all 234, and the old run's coins equal the new run's star points. With the build from before the balance as the second argument, the same 234 shifts give the same stars, served and lost there, and its coins equal today's star points. The test also checks Replay pay, that first clears pay in full, the goal scaling, and that no shift pays negative or NaN coins.

## Picture

![Results card with Replay pay, 568x320](results-replay-568x320.png)

`results-replay-568x320.png` (568x320 phone, 2x) and `results-replay-ipad.png` (iPad 1180x820) are made by `coin-balance.mjs`.

Also fixed: the "You can get the …" / "N coins until …" line under the results card drew at 20 units, under 11 CSS px on a 568x320 phone. It now uses `TY.min`. layout-lint found it through the new results-with-Replay-pay case, because a replaying chef often has that line showing.
