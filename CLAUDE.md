# Pocket Café: notes for Claude

- Read `STYLE-GUIDE.md` before changing art, layout or rules. Read `ROADMAP.md` for what's done and what's next.
- The game must stay kid-safe: offline, no ads, no tracking, no outside links, no purchases, gentle failure, Relaxed mode with no timers.
- Source is in `src/`. The built game is `index.html`, and that file is what GitHub Pages serves.
- On every release, bump `CACHE` in `sw.js`.
- Don't add GitHub Actions or other CI. Jared wants pushes fast, and testing happens before the push.
