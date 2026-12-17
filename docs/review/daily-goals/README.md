# Daily and weekly goals (review)

Jared approved daily and weekly goals that give players a reason to come back each day. Code: `src/zq_goals.js`. Test: `tools/test/goals.mjs`.

## Where it is

- A round teal **Goals** button (white clipboard glyph, style D) sits under the Settings gear on the title, in Kids mode too. The title's four main buttons don't change. On a 568x320 phone the gap between the sign and the trophy is too narrow for another button, but the sky under the gear is clear on every size.
- A red "!" on the button means a reward is ready to collect.
- **Goals screen:** Back and coins in the header, with **Today** and **This week** tabs in the header band (like the Shop's tabs). Each tab has a red dot when it has something to collect. The panel holds three goal rows: a picture, the words, a bar with "7 / 12", the reward, then **Collect**, "Not yet" or a tick with "Collected". Under the weekly goals is the bonus row; under the daily goals is a gentle note ("New goals every day. Skipping a day is fine: nothing is lost.").
- **"Goal done!" note:** shown on the results card once the stars have landed, or on the next menu (title, Food Street, map, Play). It never shows in a kitchen during play, in Snack Time or in Free Kitchen. It waits for any sticker note and the level-up card to finish first.

## Rules

- **Daily:** 3 goals, new at local midnight by the device clock (`dayNum()`). **Weekly:** 3 goals, new on Monday (`weekNum`).
- Goals are picked by `mulberry32` from the date and the chef's id. They are picked once and kept in the chef's save (`save.goals`, or `save.goalsK` for Kids mode), so they stay the same all day and Save & Sync carries them. Old saves start with today's goals. A broken goals field is replaced.
- **Nothing is lost:** a goal finished but not collected before the day or week changes is paid at the rollover, with a "Kept for you! +N coins" note. The same goes for a weekly bonus that was ready. There are no streaks, no countdowns, no notifications and no network.
- **Only goals the chef can do** (decided when the goals are picked):
  - Shop goals use only shops the chef has opened (Food Street and Café Town kitchens).
  - "Win a level in N different shops" needs 3 open shops (N is at most 4 and at most the number open).
  - Hard goals only after the chef has a Hard win. Chef Challenge goals only once a challenge is open.
  - On Relaxed, nothing timed: no wins on a setting, no combos, no challenges.
  - **Kids mode** gets its own gentle goals from what a kids chef can play: Snack Time, Free Kitchen and Team Cook. They are kept in a separate list, so switching Kids mode on or off loses nothing.
- **What counts:** the chef's own shifts (levels and Chef Challenges). Practice, a friend's Beat-a-score code, Free Kitchen (for grown-ups), Team Cook (for grown-ups), Kitchen Clash, Knockout and online play don't count. Chef Level is untouched: it is still built from stars only, with no new XP.

## Goal list and rewards

Coins grow with Chef Level, from ×1 at Lv 1 to ×2 at Lv 34, rounded to 5. Amounts below are Lv 1 → Lv 34.

**Daily** (3 different kinds picked from these):

| Goal | Size | Coins |
|---|---|---|
| Serve 12 customers | 12 | 30 → 60 |
| Serve 8 customers in *an open shop* | 8 | 35 → 70 |
| Win 2 levels | 2 | 35 → 70 |
| Win 2 levels on Easy / Normal / Hard (not on Relaxed; Hard only after a Hard win) | 2 | 40 → 80 (Hard 50 → 100) |
| Earn N coins in shifts | 150 at Lv 1, about 350 at Lv 14, 650 at Lv 34 | 30 → 60 |
| Get 3 stars on a level | 1 | 35 → 70 |
| Play a Chef Challenge (once one is open, not on Relaxed) | 1 | 40 → 80 |
| Get a ×3 combo (not on Relaxed) | 1 | 30 → 60 |
| Serve the dish of the day 3 times | 3 | 30 → 60 |

**Weekly:**

| Goal | Size | Coins |
|---|---|---|
| Earn 15 stars (stars won on results cards, replays included, so it works late in the game too) | 15 | 120 → 240 |
| Serve 150 customers | 150 | 120 → 240 |
| Win a level in 4 different shops (3 or more open) | 3–4 | 140 → 280 |
| Earn 8 × the daily coin goal in shifts | 1,200 → 5,200 | 110 → 220 |
| Win 10 levels | 10 | 120 → 240 |
| Win 3 levels on Hard (after a Hard win, not on Relaxed) | 3 | 160 → 320 |
| Play 3 Chef Challenges (once open, not on Relaxed) | 3 | 140 → 280 |
| Finish the dish of the day on 3 days | 3 | 110 → 220 |
| **Bonus: finish all three** | | **100 → 200**, plus the **Goal getter** sticker the first time (stickers pay their usual +10) |

**Kids mode** (no Chef Level scaling):

| Goal | Daily | Weekly |
|---|---|---|
| Feed snacks in Snack Time | 8 → +20 | 40 → +60 |
| Fill up friends in Snack Time | 1 → +25 | 5 → +70 |
| Feed friends in Free Kitchen | 6 → +20 | 30 → +60 |
| Serve friends in Team Cook | 4 → +25 | 15 → +70 |
| Bonus | | +60 and the sticker |

## How the rewards were sized

Pricing was made harder on purpose (`PRICE_K` 1.3, Premium and Legendary decor), so goals are a small top-up, not a second income. From ROADMAP's bot measurements, a 3★ Normal shift pays about 100 coins at level 1, 250 at level 5, 380 at level 10, 550 at level 15 and 700 at level 20. A chef far enough for Solid Gold earns about 650 a shift.

- **A full day of goals** is worth about 105 coins at Lv 1 (about one early shift) and about 210 at Lv 34 (a third of a late shift). Each goal takes one to three shifts, so goals add roughly 20 to 35% on the days they're played early on, and under 10% late.
- **A full week** (three weeklies and the bonus) is about 440 to 520 at Lv 1 and about 880 to 1,040 at Lv 34, roughly 1.5 late shifts.
- **The most a week can pay** (every daily and the weekly bonus) is about 1,350 at Lv 1 and about 2,700 at Lv 34. Against the shop that's small: the first upgrades cost 65 to 195, a café makeover 260 to 1,820, a plain decor set 2,250 to 33,640, and Solid Gold 134,550. At most, goals bring Solid Gold about 4 shifts closer per week.
- Kids' coins aren't scaled: a kids chef has no Shop on their title.
- The scale uses Chef Level as it is (`chefLevel()`, from stars). Nothing new is earned towards levels.

## Pictures

`before-*` (from v0.82 as built) and `after-*`, each at `iphone` (932x430 with its safe areas, 2x), `ipad` (1180x820, 2x) and `small` (568x320, 2x):

- `title`: the title with the Goals button under the gear (`after-title-badge-*` shows the "!" and a "Goal done!" note).
- `kids-title`: the Kids title with the button.
- `results`: the results card (`after-results-goal-*` shows the "Goal done!" note on the card).
- `after-goals-today-*`, `after-goals-week-*`, `after-goals-bonus-*` (bonus ready) and `after-goals-kids-*`.

## Tests

- `tools/test/goals.mjs` (new, 55 checks), with a faked clock:
  - Three goals a day, the same all day and after a reload, picked by date and chef.
  - New goals after local midnight, and a finished goal left uncollected is paid once.
  - The weekly reset on Monday only, including a ready bonus paid at the rollover.
  - Eligibility over 300 seeded days: no Hard before a Hard win, no Chef Challenge before it's open, only opened shops, nothing timed on Relaxed. Kids mode has its own list and the grown-up list stays untouched.
  - Progress from real shifts, the real `payCustomer`, a Chef Challenge and Snack Time. Practice, a friend's code and Free Kitchen count nothing.
  - No note during play; it shows on the results card.
  - Real taps on Collect: paid once, the bonus and sticker once, and the sticker stays out of Diamond.
  - Kept after a reload; an old v0.48 save and a broken goals field load fine; the Kids title has the button.
- `tools/test/layout-lint.mjs` now also measures `goals-today`, `goals-week`, `goals-week-open` and `goals-kids` on all three sizes.
