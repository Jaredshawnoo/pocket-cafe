# World leaderboard: missing and wrong stars

Jared (Dec 17): "I need the leaderboards fixed. Some of the stars still aren't showing up for some of the users... Just make sure the leaderboards work properly." An earlier report, from his wife's save, said her Hard stars weren't showing properly.

Branch `claude/board-stars`. **The fix is all in the game. No relay change, nothing to deploy on Fly.io.**

## Bugs found and fixed

### 1. Scores were only sent at a few moments, so many totals never reached the relay

- **How it showed:** a chef's stars on the board were stuck below what their map showed. Stars won before a grown-up switched on global scores, before an update (the v0.67 save fix that put old Hard stars back on Hard, for example), or on a second chef weren't counted. They only reached the relay when that chef opened the World leaderboard. Other players never saw them. This is the most likely cause of the Hard stars report: the save fix raised her Hard count on the device, but the relay only got it if she opened the board on that chef afterwards.
- **Root cause:** the game sent a chef's scores only when the board was opened or after a level that beat the level's best across all settings (bug 2). Nothing sent the true current totals at start-up.
- **Fix (`src/t_board.js`, `boardSync`):** the relay is sent each chef's true current totals, worked out from the save, never a running count:
  - at start-up, for every opted-in chef on the device;
  - whenever a save changes a total (`persist`, debounced 1.5 s). This covers levels, challenges, one-time save fixes, restored save codes and synced cafés;
  - when the board opens, as before.

  What the relay last confirmed is kept in memory for this visit only, so nothing is sent when nothing changed. Nothing new is stored on the device or the relay.

### 2. Stars won on another setting after a better one were never sent

- **How it showed:** a level already won with 3 stars on Easy, then won on Hard, raised the Hard board on the device but not on the relay. The same happened on Normal after Hard, and so on. The Hard board was the one hit most, since players usually win on Easy or Normal first.
- **Root cause:** `finishLevel` (`src/e_screens.js`) only sent when `stars > prev`. Here `prev` is the level's best across **all** settings (`levelsOf`), but the boards are per setting (`save.ms`) since v0.55 and the mode locks. `finishChallenge` (`src/h_challenge.js`) had the same check against the all-setting challenge best.
- **Fix:** both now call `boardSync()`, which compares every board total with what the relay last confirmed.

### 3. Pocket Café's Chef Challenge best never counted

- **How it showed:** a chef whose best challenge was in Pocket Café (the bakery) had 0 or a lower kitchen score on every Chef Challenge board.
- **Root cause:** `boardProfile` and `modeChal` only counted shops where `SHOPS[shop]` exists. `SHOPS` has every shop and Food Street kitchen except the bakery, so `save.chal.bakery` and `save.chalM[mode].bakery` were thrown away.
- **Fix:** `boardShop(shop)` accepts `'bakery'` as well as any `SHOPS` id.

### 4. A send that couldn't reach the relay was dropped

- **How it showed:** stars won while offline, while the relay was waking up, or during a relay error never arrived. The only retry ran if the board screen itself was showing "Could not connect" when the browser fired `online`.
- **Root cause:** sends from `finishLevel` / `finishChallenge` went through `refreshBoard`, which sets the board screen's state and nothing else. A failed send left no record that anything was still waiting to go.
- **Fix:** a failed send (from `boardSync` or the board screen) schedules a full re-sync of every opted-in chef. It tries again after 30 s, doubling each time up to 10 min. It also tries at once when the device comes back `online` and when the game comes back to the front (`visibilitychange`, since phones often resume a web app without an `online` event).

### 5. One refused answer swapped in the old all-setting board for the rest of the visit

- **How it showed:** after a single relay hiccup, the board lost its Easy / Normal / Hard chips. It showed the old all-difficulty board instead, which counts Relaxed and Easy stars together. This lasted until the game was restarted, so it looked like the wrong setting and the wrong numbers.
- **Root cause:** any `{error:true}` on a difficulty tab set `ranks.legacy = true`, which was never reset. That fallback was meant only for a relay older than v0.55.
- **Fix:** the game asks the difficulty board once more before deciding the relay is old. If the old board also fails, `legacy` is cleared, and it is always cleared when the board opens again. The existing old-relay fallback check in `leaderboard.mjs` still passes.

## Checked and working as intended (no change)

- **Per-setting totals** (`modeStars`): best stars per level on that setting (`save.ms`). Hard wins from before v0.55 count one star on Hard. Relaxed and Kids stars stay off the boards, since `finishLevel` only writes `save.ms` on Easy, Normal and Hard. Free play, battles and Beat-a-score runs don't count. Stars with no known setting (`save.oldStars`, from before v0.42) stay off the boards, as decided in v0.67.
- **Food Street kitchens:** their stars stay off the stars boards. The boards are the 300-star boards of the first five shops (decided in v0.51 and v0.54; the board says "all 100 levels"). Their Chef Challenge bests do count, on every board. Counting kitchen stars would be a design change, and the relay cap would have to go from 300 to 780 first.
- **Relay caps and checks** (`server/board.js`) against the game's real maximums: stars 300 = 5 shops × 20 levels × 3 on each board, and on the old board (best across settings). The Hard-win bonus is `max`, not added, so it can't pass 3 a level. Challenge 99999, nickname 0-143. The largest board message is about 220 bytes, under the 600-byte `maxPayload`. The 250 ms per-connection limit can't trip, because each request uses its own connection. `eligible()` only gates tie-break matches. Honest totals are never refused or clipped.
- **Identity:** the key stays on the chef's profile across chef switches, recovery copies, save codes and Save & Sync continue onto an existing chef, so stars only go up on the same entry. On purpose (v0.55 and the Save & Sync rules), a reset or switching off global scores deletes the entry, and a café that arrives as a new chef on a new device has global scores off until a grown-up switches them on. It then gets a new entry with the full totals at once (bug 1), and the old device's entry keeps its last scores until it is removed there.
- **Display:** ties share a place across pages, and a chef outside the shown page sees "Rank N" under their chef. Nicknames come only from the fixed word list. Nothing is filtered out except Kids chefs (never sent) and zero scores (not ranked). Numbers fit their boxes with `fittedLabel`.
- **Kid safety:** opt-in only, as before. Nothing is sent for a Kids chef, nothing at all while a Kids chef is playing, and nothing while a removal is pending. No new data is stored on the device or the relay.

## Tests

`tools/test/board-stars.mjs index.html [outdir]` runs against a local relay (`server/server.js` with a temporary SQLite file) and reads the relay's database directly. It never touches the live relay. Each case was real:

| Case | Before (v0.79 build) | After |
| --- | --- | --- |
| 1a start-up sends the current chef's totals | fail (no entry) | ok |
| 1b start-up sends another opted-in chef | fail | ok |
| 2a Hard stars on levels already 3-starred on Easy | fail | ok |
| 2b Normal stars on a level 3-starred elsewhere | fail | ok |
| 3a/3b/3c Pocket Café challenge best on the boards | fail (board shows 0) | ok |
| 4a retried when the game comes back to the front | fail | ok |
| 4b retried when the device comes back online | fail | ok |
| 5 one refused answer keeps the Hard board | fail (old board, Easy stars counted) | ok |
| 6a/6b/6c Kids chef never sent; nothing sent while a Kids chef plays | ok | ok |

The before run cascades: with no start-up sync there is no entry, so the later cases have nothing to update. Cases 3c and 5 show their bugs on their own (challenge board 0; `legacy` true, showing 30 Easy stars on the stars board).

## Relay

No change. `server/` is untouched, so there is nothing for Jared to deploy. Games already out there keep working as before.
