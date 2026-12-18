# Battle relay

Node relay for two-chef games (Kitchen Clash and Team Cook), Knockout parties of up to 10 chefs and optional rankings.

- A player makes a code (4 numbers, 0 to 9: 10,000 codes; games before Dec 2026 send no `digits` and get 4 food pictures, 0 to 7), the other types it in, and the server passes small game messages between them: hearts, scores and Rush attacks.
- There is no chat, and children have no accounts or typed names. What persists: opt-in scores (with a username only once a grown-up approves it), encrypted family-key backups, and grown-up accounts that hold the family key locked with their password. Two-player rooms live in memory and are thrown away when someone leaves, after 10 minutes unjoined, or 3 hours linked.
- When both clients opt into recovery, each receives its own temporary reconnect key. Unexpected disconnections reserve that seat for 30 seconds. Leaving explicitly closes the room immediately. Earlier clients continue using the original protocol.
- Deploy this relay before publishing v0.41 so both clients can resume a match. Run `node tools/test/recovery.mjs index.html` from the repository root with Playwright and server dependencies installed to exercise two browser sessions against a local relay.
- Only connections from the game's own site are accepted (`ALLOWED_ORIGINS`).
- Hosted on Fly.io as one small machine that sleeps when nobody is playing and wakes in a few seconds. Keep it to one machine: codes live in that machine's memory.

## Global scores

Use Node 22.13 or later. The relay uses built-in SQLite. Local runs write `server/leaderboard.sqlite` by default. Set `BOARD_DB=:memory:` for temporary tests. Production uses the mounted file in `fly.toml`.

- The server stores a hash of the chef key, an integer nickname choice (kept for games older than the usernames), a grown-up-approved username or none, a chef number and campaign, challenge and battle scores. These scores also rely on local saves. The private key stays out of save codes and opponent messages. No free text is displayed.
- Stars and Chef Challenge bests come from local saves. Range checks cannot verify offline play. A win requires a linked round, a host result and a guest acknowledgement. Older guests cannot confirm wins. A pair of cooperating clients could still submit false results.
- Removing a chef deletes their record including wins. A failed removal stays pending on the device. Retry from Parent area while connected before clearing browser data.
- Boards (the protocol's `tab` number): 0 all-difficulty stars and 1 all-difficulty challenge (kept for games older than v0.55), 2 battle wins, 3-5 stars on Easy, Normal and Hard (every kitchen from game v0.90, up to 1200 each; tab 0 keeps the first five shops, up to 300), 6-8 Chef Challenge on Easy, Normal and Hard. Games from v0.55 send `modes: {stars:[e,n,h], challenge:[e,n,h]}` with each sync; older games leave it out and their difficulty scores stay as they were. New columns are added on start, so existing scores are kept. A game that meets a relay without these boards falls back to the old ones.
- Run `node tools/test/leaderboard.mjs index.html` from the repository root with Playwright and relay dependencies installed.

## Hosted kitchens and tie challenges

A food-code host sends a shop id and five base cosmetic numbers, optionally followed by eleven equipped collection IDs (0 to 35; Chef Levels adds 33 to 35 in v0.81; older games show sets they lack as plain). Ranked tie rounds pass the same ids, capped at 35 (`node tools/test/ranked-room.mjs`). Coins, ownership and savings goals stay on the device. The guest previews the kitchen and uses it for that round. Team Cook combines served counts and awards no battle wins.

Tie challenges use a separate 60-second queue. The game requires parent opt-in for global scores, online play and tie searches. Both chefs must search on the same board with the same positive score and tie count. There is no player directory for invitations or free-text messaging. The first chef hosts one bakery round. The server checks the tie again before crediting a confirmed win. A new personal best clears tie wins for that score. On the wins board the battle win itself separates players.

Run `node tools/test/visits.mjs index.html` to check both modes against a local temporary database.

## Knockout parties (game v0.90)

A party room holds 2 to 10 chefs on one 4-number code. The host sends `phost` (with its chef animal and colour) and gets `proom` with the code and seat 0. Friends type the code into Join a friend; games from v0.90 send `party: true` with `join` and get `pjoined` with their seat (the lowest free one, 0 to 9) and the players. Older games typing a party code hear "no one has that code". The room answers `pfull` once ten chefs are in or the cooking has started.

Inside the party only these messages pass, rebuilt from fixed fields (anything else is dropped, so no names or text get through): `pick` (host: shop id and Mix), `go` (host: round 1-20, shop, 10-90 seconds, the seats still cooking), `sc` (anyone: round, points up to 9999, slip-ups up to 99, finished), `res` (host: round, seat out, champion, everyone's points) and `lobby` (host: back to the party for another game). Each goes to everyone else with the sender's seat. When a chef leaves or drops, the others get `pleft` and that chef is out; when the host leaves, the room closes and everyone gets `left` with reason `host`. Nothing is stored: a party not started is thrown away after 10 minutes with fewer than two chefs, and any party after 3 hours. Run `node tools/test/online-knockout.mjs index.html` from the repository root.

## Usernames (Dec 2026)

- A child types a username on the device (letters and numbers, 3 to 12, at least 2 letters, at most 4 digits). It never leaves the device until a grown-up approves it behind the parent gate. Then the game sends `{t:'board', op:'name', name, ...profile}` (the chef's scores, as a sync); `name: null` takes it off.
- `names.js` is the one filter: the game builds it in (`src/build.py`) and the relay checks every name again. Look-alikes and repeats, banned words inside a name, innocent words that hold one (Scunthorpe), and names that pretend to be us. Word list: LDNOOBW (CC BY 4.0), stored ROT13.
- Unique case aside (`chefs_name`, a unique index on `lower(name)`). Replies: `{named}`, or `{named:false, why:'taken'|'blocked'}`. Rows carry `name` (or null: the game shows "Chef" and the row number). Removing a chef frees the name.

## Grown-up accounts (Save & Sync)

`POST /account` (`account.js`). Only a grown-up reaches it, behind the parent gate. An account is a locked box around the family key: the device turns email + password into an auth key (PBKDF2-SHA-256, 600,000 rounds) and a box key; it sends the auth key and the family key encrypted with the box key (the box). Backups stay as below.

- Stored: an HMAC-SHA-256 of the email with a random pepper made on first start and kept in the database (never the address), scrypt (N=2^15, r=8, p=1, random salt) of the auth key and of the recovery proof (the family key's lookup id), the box, a wrong-password count and lock, and the day made and last used. Sessions: SHA-256 of a random 32-byte token, expiring after 180 days unused, 10 per account. No names, IPs or logs. Its own SQLite file: `ACCOUNT_DB` (`/data/accounts.sqlite` on Fly).
- Ops: `caps`, `signup {email, auth, rec, box[, code]}`, `signin {email, auth}`, `me {token}`, `signout {token}`, `password {token, auth, newAuth, newBox}` (signs other devices out), `recover {email, rec, newAuth, newBox}` (forgot the password, has the recovery key), `resetStart {email}` and `resetFinish {email, code, newAuth}` (email, if set up; clears the box), `rebox {token, rec, box}` (a device with the family key refills it), `delete {token, auth, lid}` (the account, its sessions and every backup on its family key).
- Limits: the game's origin only; 20 requests a minute per IP, 5 sign-ups and 5 reset emails an hour per IP (in memory, forgotten); 5 wrong passwords lock for 15 minutes, doubling each time up to a day; an unknown email gets the same answer as a wrong password. Accounts unused for 366 days are deleted on start and every 12 hours.
- Email (optional, off until set): `fly secrets set RESEND_API_KEY=... MAIL_FROM="Pocket Café <noreply@your-domain>"` (Resend, free tier, a domain verified there). With it, sign-up and reset send a 6-digit code (plain text, no links), 30 minutes, 5 tries. Without it the recovery key is the only way back in. `MAIL_TEST_DIR` is for tests only (writes the email to a file).
- Test: `node tools/test/account-server.mjs` and `node tools/test/accounts.mjs index.html`.

## Family-key backups (Save & Sync)

`POST /backup` (`backup.js`), opt-in by a grown-up behind the parent gate. The game turns a family key (five words and a number) into a lookup id and an AES-GCM key on the device, and sends only the lookup id and the encrypted café. The relay can't read a save or tie it to a person.

- Stored per café: a SHA-256 hash of the lookup id, a random slot, a version, the encrypted head and body, and the day it was made and last used. No IPs, names or logs. Its own SQLite file: `BACKUP_DB` (`/data/backups.sqlite` on Fly, on the same volume as the scores).
- Ops (JSON body): `list {id}`, `head {id, slot}`, `pull {id, slot}`, `push {id, slot, base, head, body}` (409 with the current version if `base` is not it, so an older device can't write over a newer backup), `wipe {id}` (delete every café on that key).
- Limits: the game's own origin only (`ALLOWED_ORIGINS`, as the relay), 40 requests a minute per IP (`BACKUP_RATE`; counted in memory, forgotten every minute), a body up to 400 KB and head up to 4 KB, 8 cafés per key, 700 MB for all backups. Backups unused for 366 days are deleted on start and every 12 hours.
- Test: `node tools/test/backup-server.mjs` and `node tools/test/savesync.mjs index.html` from the repository root.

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
