# Battle relay

A tiny Node server that links two devices for an online Kitchen Clash.

- A player makes a code (4 food pictures), the other types it in, and the server passes small game messages between them: hearts, scores and Rush attacks.
- There are no accounts, names or chat. Nothing is written to disk or logged. Rooms live in memory and are thrown away when someone leaves, after 10 minutes unjoined, or 3 hours linked.
- When both clients opt into recovery, each receives its own temporary reconnect key. Unexpected disconnections reserve that seat for 30 seconds. Leaving explicitly closes the room immediately. Earlier clients continue using the original protocol.
- Deploy this relay before publishing v0.41 so both clients can resume a match. Run `node tools/test/recovery.mjs index.html` from the repository root with Playwright and server dependencies installed to exercise two browser sessions against a local relay.
- Only connections from the game's own site are accepted (`ALLOWED_ORIGINS`).
- Hosted on Fly.io as one small machine that sleeps when nobody is playing and wakes in a few seconds. Keep it to one machine: codes live in that machine's memory.

## Deploy (Fly.io)
```
cd server
fly apps create pocket-cafe-battle   # first time only
fly deploy --ha=false
```
If the app name is taken, use another one and change `app` in `fly.toml` and `ONLINE_HOST` in `src/m_online.js`.

Run locally: `npm install`, then `PORT=10555 ALLOWED_ORIGINS=http://localhost:8000 node server.js`.
