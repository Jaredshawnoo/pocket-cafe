# Pocket Café: notes for Claude

- Read `STYLE-GUIDE.md` before changing art, layout or rules. Read `ROADMAP.md` for what's done and what's next.
- For kitchen work, follow the [bakery reference](STYLE-GUIDE.md#bakery-reference). Run `tools/test/kitchen-style.mjs` and inspect the comparison before signing off. Preserve the reference unless the bakery design itself is intentionally revised.
- Making a new shop? Follow the playbook in `STYLE-GUIDE.md` section 9.
- The game must stay kid-safe: offline, no ads, no tracking, no outside links, no purchases, gentle failure, Relaxed mode with no timers.
- The exceptions to offline both use our own relay (`server/`, on Fly.io):
  - Online Clash (Jared's call, Dec 15 2026): off until a parent switches it on (making a grown-up account counts: it switches Online play on for that device's chefs, Jared's call Dec 19 2026), never shown in Kids mode, no chat, and no names except grown-up-approved usernames on the leaderboard; only game numbers and the chef animal go through the relay, which stores nothing of a match. (Opt-in leaderboard scores are kept as before.)
  - Save & Sync and grown-up accounts (Jared's call, Dec 17 2026): every player starts as a guest. Only a grown-up, behind the parent gate (asked every visit, Kids mode too), can make an account or sign in, with an email and password; children never type an email or anything personal. The relay keeps a keyed hash of the email (never the address), a scrypt hash of a key made from the password, and the family's cafés encrypted on the device (it can't read them); no names, IPs, logs, analytics or tracking. Usernames are letters and numbers only, pass the shared filter (`server/names.js`) on the device and the relay, and reach the leaderboard only after a grown-up approves them; until then the board shows "Chef ####". Accounts and backups unused for 12 months are deleted, and a grown-up can delete the account and its cloud data any time. Reset email is off until Jared adds a mail key; the recovery key always works.
- Source is in `src/`. The built game is `index.html`, and that file is what GitHub Pages serves.
- On every release, bump `CACHE` in `sw.js`.
- Don't add GitHub Actions or other CI. Jared wants pushes fast, and testing happens before the push.
