# Battle relay

Node relay for two-chef games (Kitchen Clash and Team Cook) and optional rankings.

- A player makes a code (4 food pictures), the other types it in, and the server passes small game messages between them: hearts, scores and Rush attacks.
- There are no accounts, names or chat. Only opt-in scores persist. Two-player rooms live in memory and are thrown away when someone leaves, after 10 minutes unjoined, or 3 hours linked.
- When both clients opt into recovery, each receives its own temporary reconnect key. Unexpected disconnections reserve that seat for 30 seconds. Leaving explicitly closes the room immediately. Earlier clients continue using the original protocol.
- Deploy this relay before publishing v0.41 so both clients can resume a match. Run `node tools/test/recovery.mjs index.html` from the repository root with Playwright and server dependencies installed to exercise two browser sessions against a local relay.
- Only connections from the game's own site are accepted (`ALLOWED_ORIGINS`).
- Hosted on Fly.io as one small machine that sleeps when nobody is playing and wakes in a few seconds. Keep it to one machine: codes live in that machine's memory.

## Global scores

Use Node 22.13 or later. The relay uses built-in SQLite. Local runs write `server/leaderboard.sqlite` by default. Set `BOARD_DB=:memory:` for temporary tests. Production uses the mounted file in `fly.toml`.

- The server stores a hash of the chef key, an integer nickname choice, a chef number and campaign, challenge and battle scores. These scores also rely on local saves. The private key stays out of save codes and opponent messages. No free text is displayed.
- Stars and Chef Challenge bests come from local saves. Range checks cannot verify offline play. A win requires a linked round, a host result and a guest acknowledgement. Older guests cannot confirm wins. A pair of cooperating clients could still submit false results.
- Removing a chef deletes their record including wins. A failed removal stays pending on the device. Retry from Parent area while connected before clearing browser data.
- Boards (the protocol's `tab` number): 0 all-difficulty stars and 1 all-difficulty challenge (kept for games older than v0.55), 2 battle wins, 3-5 stars on Easy, Normal and Hard, 6-8 Chef Challenge on Easy, Normal and Hard. Games from v0.55 send `modes: {stars:[e,n,h], challenge:[e,n,h]}` with each sync; older games leave it out and their difficulty scores stay as they were. New columns are added on start, so existing scores are kept. A game that meets a relay without these boards falls back to the old ones.
- Run `node tools/test/leaderboard.mjs index.html` from the repository root with Playwright and relay dependencies installed.

## Hosted kitchens and tie challenges

A food-code host sends a shop id and five base cosmetic numbers, optionally followed by eleven equipped collection IDs (0 to 32 since v0.55; older games show sets past 24 as plain). Coins, ownership and savings goals stay on the device. The guest previews the kitchen and uses it for that round. Team Cook combines served counts and awards no battle wins.

Tie challenges use a separate 60-second queue. The game requires parent opt-in for global scores, online play and tie searches. Both chefs must search on the same board with the same positive score and tie count. There is no player directory for invitations or free-text messaging. The first chef hosts one bakery round. The server checks the tie again before crediting a confirmed win. A new personal best clears tie wins for that score. On the wins board the battle win itself separates players.

Run `node tools/test/visits.mjs index.html` to check both modes against a local temporary database.

## Deploy (Fly.io)

Before publishing the v0.46 client, attach one persistent volume to the existing single machine. Check `fly volumes list` before creating it. Keep the volume across deployments. Verify the relay and retained scores before publishing the client.

```
cd server
fly apps create pocket-cafe-battle   # first time only
fly volumes create cafe_scores --region iad --size 1   # only if missing
fly deploy --ha=false
```
If the app name is taken, use another one and change `app` in `fly.toml` and `ONLINE_HOST` in `src/m_online.js`.

Run locally: `npm install`, then `PORT=10555 ALLOWED_ORIGINS=http://localhost:8000 node server.js`.

## Old town tables

The old Café Town features (four-chef races, friend codes, hearts, town visits and weekly cups) were removed in Dec 2026; the game stopped using them in v0.52. On start the relay drops their tables (`events`, `towns`, `pals`), so nothing is kept that a chef can no longer see or remove.
