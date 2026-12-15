# Battle relay

A tiny Node server that links two devices for an online Kitchen Clash.

- A player makes a code (4 food pictures), the other types it in, and the server passes small game messages between them: hearts, scores and Rush attacks.
- There are no accounts, names or chat. Nothing is written to disk or logged. Rooms live in memory and are thrown away when someone leaves, after 10 minutes unjoined, or 45 minutes linked.
- Only connections from the game's own site are accepted (`ALLOWED_ORIGINS`).
- Hosted on Render (free plan: it sleeps after 15 quiet minutes, so the first battle after a break takes about a minute to connect).

Run locally: `npm install`, then `PORT=10555 ALLOWED_ORIGINS=http://localhost:8000 node server.js`.
