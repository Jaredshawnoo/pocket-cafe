# Pocket Café: notes for Claude

- Read `STYLE-GUIDE.md` before changing art, layout or rules. Read `ROADMAP.md` for what's done and what's next.
- For kitchen work, follow the [bakery reference](STYLE-GUIDE.md#bakery-reference). Run `tools/test/kitchen-style.mjs` and inspect the comparison before signing off. Preserve the reference unless the bakery design itself is intentionally revised.
- Making a new shop? Follow the playbook in `STYLE-GUIDE.md` section 9.
- The game must stay kid-safe: offline, no ads, no tracking, no outside links, no purchases, gentle failure, Relaxed mode with no timers.
- The one exception to offline is Online Clash (Jared's call, Dec 15 2026): off until a parent switches it on, never shown in Kids mode, no names/chat/accounts, only game numbers and the chef animal go through our own relay (`server/`, on Fly.io), which stores nothing.
- Source is in `src/`. The built game is `index.html`, and that file is what GitHub Pages serves.
- On every release, bump `CACHE` in `sw.js`.
- Don't add GitHub Actions or other CI. Jared wants pushes fast, and testing happens before the push.
