# Grown-up accounts and usernames: design

Jared, Dec 17: everyone starts as a guest; a grown-up can sign in with email and password (behind the parent gate) so every chef syncs across the family's devices; children pick a username (letters and numbers, filtered), which appears on the leaderboard only once a grown-up approves it. The pre-made nicknames go.

Built on `claude/accounts` (from `claude/stoic-johnson-ab6mit`: v0.79 plus the unreleased family key). Nothing is published from here.

## 1. The idea in one paragraph

**An account is a locked box around the family key.** Sync stays exactly as the family-key work built it: a family key makes a lookup id and an AES-GCM key on the device, and the relay sees only the lookup id and encrypted cafés (`backup.js`, unchanged). The account adds one thing: the relay keeps the family key **encrypted with a key made from the grown-up's password**, so typing email and password on a new phone gets the family key back, and with it every café. The relay never sees the password, the family key or a café. The family key becomes the **recovery key** the grown-up writes down at sign-up.

## 2. First open

- **Who sees it:** a brand-new install only: no chef list (`pocketcafe.profiles`) and no saves at start, and no `pocketcafe.welcomed` flag. Existing players, Kids mode chefs and anyone who has dismissed it never see it. It draws over the title with no timers and needs no internet.
- **Screen** (`screens.welcome`, menu layout system 4.1: `menuTitle`, `drawCard`, buttons 88 tall `SP.m` apart):
  - Title "Welcome to Pocket Café!" with the chef critter.
  - **Play as a guest** (big, green, the default; also what Back/Home does). One line under it: "Your café saves on this device."
  - **Grown-ups: sign in or make an account** (smaller, purple). Opens the parent gate, then the account card (section 4).
  - Tapping either sets `pocketcafe.welcomed` = 1. Closing the account card or failing the gate lands on the title as a guest. Nothing blocks play: offline, the account card says "Can't reach the cloud right now. You can play as a guest and sign in later."
- **Later:** the same account card opens from Save & Sync ("Grown-up account", behind the gate as today), so existing players can sign in any time.

## 3. Account server (`server/account.js`, `POST /account`)

Same shape as `backup.js`: its own SQLite file (`ACCOUNT_DB`, `/data/accounts.sqlite` on the existing volume), the game's own origin only, JSON in and out, built-in Node only (`node:crypto`, `node:sqlite`): no new packages.

**Tables**
```
accounts(id INTEGER PK, email TEXT UNIQUE   -- HMAC-SHA-256(pepper, normalized email), never the address
         auth TEXT, salt TEXT                -- scrypt of the device's auth key, and its random salt
         rec TEXT, rsalt TEXT                -- scrypt of the recovery proof (the family key's lookup id)
         box TEXT                            -- the family key, AES-GCM-encrypted on the device; NULL after an email reset
         fails INTEGER, locked INTEGER, lockN INTEGER, made INTEGER, used INTEGER)  -- days, not times
sessions(hash TEXT PK, account INTEGER, made INTEGER, used INTEGER)   -- SHA-256 of the token
resets(account INTEGER PK, code TEXT, until INTEGER, tries INTEGER)    -- only when email is set up
meta(k TEXT PK, v TEXT)                                                -- the pepper, made once at first start
```

**Passwords.** On the device: `PBKDF2-SHA-256(password, "pocket-cafe account v1|" + email, 600,000 rounds)` → 64 bytes; the first 32 are the **auth key** (sent), the last 32 the **box key** (never leaves). On the relay: `scrypt(auth key, 16-byte random salt, N=2^15, r=8, p=1, 32 bytes)`, compared with `timingSafeEqual`. At most 2 scrypt jobs at once (256 MB machine). So a stolen database costs a guesser 600k PBKDF2 rounds plus a 32 MB scrypt for every guess, and even a right guess opens only the box, which holds a key to data we don't have the password for anyway.
- Password rules: 8 to 128 characters, not the email, not in a short built-in list of the 100 most common passwords. Gentle wording: "Pick a longer password: 8 letters or more."

**Email.** Trimmed and lowercased, 6 to 254 characters, exactly one `@`, a dot in the domain, no spaces. We store **only** `HMAC-SHA-256(pepper, email)` to find the account. The pepper is 32 random bytes made on first start and kept in `meta`, so it can never be lost by forgetting a secret. A reset email goes to the address the grown-up types, after its HMAC matches: we never need to keep the address.
- No confirmation email in this version (it would make sign-up depend on the mail service). When a mail key is set, sign-up asks for a 6-digit code first (section 6); until then accounts are unconfirmed.

**Sessions.** 32 random bytes (base64url) returned at sign-in, kept in the device's sync state (not in a save). The relay stores only SHA-256 of it. Expires after 180 days unused (sliding: `used` is today's day number). At most 10 per account; the oldest goes. Sign out deletes it; a password change or recovery deletes all of them.

**Rate limits and lockout.**
- Per IP, in memory only and forgotten every minute or hour, as `backup.js`: 20 `/account` requests a minute; 5 sign-ups an hour; 5 reset emails an hour.
- Per account, in the table: 5 wrong passwords lock sign-in for 15 minutes, doubling each time up to 24 hours (`lockN`); a right password resets it. The answer is the same for an unknown email and a wrong password ("That email and password don't match."), and a locked account says "Too many tries. Try again in 15 minutes." Recovery with a wrong key counts as a wrong password.

**No IPs or logs.** IPs are only held in the in-memory counters. No request logging; errors log only "Account store unavailable" as the leaderboard does. Stored days, not times.

**Ops** (`{op, ...}`):
| op | sends | does |
|---|---|---|
| `caps` | | `{mail: bool}`: whether reset by email is available |
| `signup` | email, auth, rec, box | makes the account and a session → `{token}`; `409 taken` if the email has one |
| `signin` | email, auth | → `{token, box}` (box may be null: section 5) |
| `me` | token | → `{box, mail}` and touches `used` |
| `signout` | token | deletes that session |
| `password` | token, auth, newAuth, newBox | checks the old password; replaces auth and box; signs out other devices |
| `recover` | email, rec, newAuth, newBox | forgotten password with the recovery key (section 5) |
| `rebox` | token, rec, box | after an email reset, a device that still holds the family key puts it back in the box |
| `resetStart` / `resetFinish` | email / email, code, newAuth | email reset (section 6) |
| `delete` | token, auth, lid | deletes the account, its sessions and every backup on its family key (`backup.js` wipe by lid) |

`rec` is the family key's lookup id (64 hex), the same id `backup.js` already receives; storing scrypt of it lets the relay check "this person holds the family key" without being able to make it.

**Delete my account and data.** Save & Sync → Grown-up account → "Delete account and cloud data": the password again, then a plain warning: "This deletes your account and every café backed up in it. The cafés stay on this device." Done in one request (account, sessions, backups). It also offers to take each chef on this device off the leaderboard (the existing removal).

**The 12-month rule.** Accounts unused for 366 days (no sign-in, `me` or sync with a session) are deleted with their sessions, swept twice a day like backups. Every sync touches both, so an active family keeps both; an abandoned account's backups expire on their own rule at about the same time. Reset codes expire in 30 minutes.

## 4. Sync with an account

- **Sign-up (behind the gate):** email, password twice, the privacy note (section 8), "Make account". The device uses the family key already on it, or makes one. It sends `auth`, `rec` and `box = AES-GCM(box key, family key)`. Then a **recovery key** card: the family key, big, "Write this down. If you forget your password, this gets your cafés back. We can't." with Copy and "I wrote it down" (the existing key card).
- **Sign-in on another device:** email and password → the box → the family key → `syncUseKey()`. The device then does what Jared asked for, "all the family's chefs sync to every device":
  - every chef on this device is backed up into the family key (`syncBackUp` for each, as now);
  - every café in the account that isn't on this device arrives as a new chef while there's room (4 chefs); the rest are listed in Save & Sync as "More cafés in your account" to swap in with the existing chooser.
  - Conflicts, versions, "Sync pending" offline, recovery copies and gentle failure are all the family key's, unchanged.
- **Signed in** (Save & Sync → Grown-up account): "Signed in as j•••@g•••.com" (the device keeps the address so it can show this; it is not synced), Sign out (cafés stay here; nothing is deleted), Change password, Show recovery key, Delete account and cloud data.
- **Family-key users** (testers only: the family key isn't released): a device that already has a key and makes an account boxes **that** key, so nothing moves and other devices with the key keep syncing. Signing in to an account whose key differs from the device's: "This device's cafés are backed up with a different key. Move them into your account?" Yes backs each linked café up into the account's key and forgets the old key on this device (the old backup stays until deleted or 12 months). "Continue with a recovery key" stays as a small link on the account card, for a family without an account.

## 5. Forgotten password

- **With the recovery key (always works, no email needed):** "Forgot password?" → email, recovery key, new password. The device derives `rec` from the key and sends `recover`; the relay checks it against `rec` and puts in the new auth and box, signing out every device. Because the box holds the same family key, every café is still there.
- **No recovery key, but a signed-in device:** that device's grown-up can use Change password (it still holds the family key).
- **Neither:** the cafés are still on each device (they always are), but the cloud copies stay locked. The card says so plainly before sign-up and on the recovery-key card.

## 6. Password reset email (optional, off until Jared adds a key)

- **Provider:** [Resend](https://resend.com), free tier 3,000 emails a month (100 a day), one HTTPS call with `fetch`, no package. Brevo (300 a day free) is the fallback. **I won't sign up for anything.**
- **Switch:** Fly secrets `RESEND_API_KEY` and `MAIL_FROM` (e.g. `Pocket Café <noreply@your-domain>`, a domain Resend has verified). Without them `caps` says `mail: false`, the game hides "Email me a code", and the recovery key is the only route.
- **Flow:** "Email me a code" → `resetStart {email}`: if the HMAC matches an account, a 6-digit code goes to that address (always the same answer, so nobody learns whether an address has an account). The email is plain text, no links or images: "Your Pocket Café code is 123456. It works for 30 minutes. If you didn't ask, ignore this." The code is stored hashed, 5 tries, 30 minutes. `resetFinish` sets the new password and clears the box (the old box needs the old password). Then the cafés come back when either a device that still holds the family key signs in (it sends `rebox` with `rec` as proof) or the grown-up types the recovery key. Until then sign-in works and Save & Sync says "Sign in on a device that still has your cafés, or type your recovery key, to unlock the cloud copies."
- With mail on, sign-up also sends a 6-digit code to confirm the address belongs to the grown-up.

## 7. Usernames

**Rules.** `^[A-Za-z0-9]{3,12}$`, at least 2 letters, at most 4 digits (so no phone numbers, birthdays or addresses), shown as typed, unique case-insensitively on the board. Kids mode has no username (it has no leaderboard).

**Where it's typed.** The leaderboard's "YOUR CHEF" panel: "Edit name" (replacing the nickname picker) opens an HTML input card (like the family-key card, so the keyboard works): one line, `maxlength=12`, `autocapitalize=none`, letters and numbers only (other keys are ignored as they're typed). Feedback as they type, kindly and without saying why a word is blocked: "3 to 12 letters and numbers", "Try a different name". Saved on the device as `pr.uname = {name, ok: false}`. **A name that isn't approved never leaves the device.**

**Approval (behind the parent gate).** Family Settings shows, for the current chef: "Leaderboard name: **Pancake42** (waiting)" with Approve and Not this one. The grown-up sees one line: "Only approve a name that isn't your child's real name." Approve sends `{t:'board', op:'name', key, name}`; the relay runs the same filter and the uniqueness check and saves it, or answers `taken` / `blocked` ("Someone already has that name. Ask your chef to pick another."). Not this one clears it. Changing an approved name goes back to waiting (the old one stays shown until the new one is approved).

**What the board shows.** An approved name, or else **"Chef 1234"**, where 1234 is the chef's row number on the relay (stable for that chef, already shown today as `#1234`). The pre-made nicknames ("Maple Kitten") and the picker are removed; every existing player shows as "Chef ####" until a name is approved. The critter face on a row comes from the row number instead of the nickname number. (Old game versions keep sending `alias`, which the relay keeps accepting and returning, so they still work until they update.)

**The filter** (`server/names.js`: one CommonJS-and-browser file, built into the game by `build.py` and required by the relay, so the device and the relay run the same code):
1. Lowercase. Fail the rules above → "3 to 12 letters and numbers".
2. **Look-alikes:** each banned word becomes a pattern where every letter also matches its look-alikes and repeats: a→[a4@], b→[b8], e→[e3], g→[g96], i→[i1l!], l→[l1i], o→[o0], s→[s5$z], t→[t7+], plus `+` after each so "fuuuuck" matches. (`@`, `$`, `!` and `+` can't be typed, but are matched anyway.) Also checked with the digits removed ("f2u2c2k").
3. **Inside a name:** strong words match anywhere ("xxfuckxx"). Short, ambiguous words ("ass", "tit", "cum", "hoe") match only the whole name or its start or end ("bigass", "ass99") so "class", "title", "cucumber" survive.
4. **Scunthorpe:** before step 3, innocent words that contain a banned piece are blanked out: scunthorpe, class, grass, glass, bass, pass, mass, brass, compass, assassin, title, petite, cucumber, cocktail, peacock, hancock, cockatoo, shiitake, hello, shell, dickens, analyst, therapist, sussex, essex, and so on. The test table grows this list.
5. **Impersonation:** admin, administrator, moderator, pocketcafe (and "pocket" + "cafe"), official, staff, support, system, owner, developer, root, claude, anthropic, jared anywhere; "mod", "dev" and "gm" as the whole name or with digits ("mod1").
- **Word list:** [LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) English list, **CC BY 4.0** (credit added to the game's credits/licence file next to the font licence). Kept to single words of 3 to 12 letters, split into strong and short, plus a few kid-specific additions (toilet-humour words stay allowed). Stored ROT13 in `names.js` so the words don't sit readable in the game's page. Checked on the device as the child types and again on the relay at approval.

## 8. Privacy

**Note on the sign-up card (behind the gate):**
> **For grown-ups.** An account lets your family's cafés follow you to every phone and tablet.
> - We keep: a scrambled form of your email (to find your account and send a reset code), a scrambled form of your password, and your cafés, locked on your device with your password so we can't read them.
> - We never ask your child for anything. Children only pick a username, which shows on the leaderboard after you approve it.
> - No ads, no tracking, no analytics, nothing sold or shared. We don't keep IP addresses or logs.
> - Delete it any time: Save & Sync, Grown-up account, Delete account. Accounts unused for 12 months are deleted.

**Privacy policy page draft:** `docs/review/accounts/PRIVACY-DRAFT.md` (written in phase 2, for Jared to host or link from the store listing; the game itself has no outside links). Sections: who we are; what the game keeps on the device; what our server keeps (accounts, encrypted backups, leaderboard scores and approved usernames, online match relay that keeps nothing); what we never collect (children's personal information, location, contacts, IPs, ad IDs, analytics); children (COPPA: accounts are for parents only, behind the parent gate; usernames are filtered and parent-approved); how long (12 months unused); deleting (in the game, and by email to Jared for anything else); email (only reset codes, only if you ask); changes; contact.

**CLAUDE.md:** the Save & Sync line is replaced with:
> - Save & Sync and grown-up accounts (Jared's call, Dec 17 2026): every player starts as a guest. Only a grown-up, behind the parent gate (asked every visit, Kids mode too), can make an account or sign in, with an email and password; children never type an email or anything personal. The relay keeps a keyed hash of the email (never the address), a scrypt hash of a key made from the password, and the family's cafés encrypted on the device (it can't read them); no names, IPs, logs, analytics or tracking. Usernames are letters and numbers only, pass the shared filter (`server/names.js`) on the device and the relay, and reach the leaderboard only after a grown-up approves them; until then the board shows "Chef ####". Accounts and backups unused for 12 months are deleted, and a grown-up can delete the account and its cloud data any time. Reset email is off until Jared adds a mail key; the recovery key always works.

The Online Clash line's "no names/chat/accounts" becomes "no chat, and no names except grown-up-approved usernames on the leaderboard".

## 9. Plan

**Files**
- Relay (own commits): new `server/account.js`, `server/names.js`; `server/server.js` (route `/account`; `board` op `name`); `server/board.js` (`name` column, unique case-insensitive index, rows return `name`); `server/backup.js` (export a wipe-by-lid for account delete); `server/Dockerfile` (copy the new files); `server/fly.toml` (`ACCOUNT_DB`); `server/README.md`.
- Game: new `src/zp_account.js` (welcome screen, account card, sign-in sync, approval); `src/zk_sync.js` (Grown-up account button and page; the family key becomes the recovery key in the wording); `src/t_board.js` (nicknames and picker out, username card, "Chef ####"); `src/j_family.js` or the parent area in `a_head.html` / `e_screens.js` (approval row); `src/a_head.html` (account and username cards, CSS); `src/build.py` (add `zp_account.js` and `../server/names.js`); `index.html` rebuilt.
- Docs: `ROADMAP.md`, `STYLE-GUIDE.md` code map, `CLAUDE.md` (section 8 wording), `docs/review/accounts/` (this, privacy draft, screenshots), a credits line for LDNOOBW.
- Not touched: `sw.js` CACHE, `WN_VER`, What's new.

**What Jared deploys** (once, before the game that uses it is published): `cd server && fly deploy --ha=false`. Same app, same volume, a new `accounts.sqlite` appears on it. No secrets needed. Later, to turn reset email on: make a Resend account, verify a sending domain, `fly secrets set RESEND_API_KEY=… MAIL_FROM="Pocket Café <noreply@…>"`.

**Tests** (local relay on a spare port with `:memory:` databases and `ALLOWED_ORIGINS=null`, as `savesync.mjs` does; never the live relay or board):
- New `tools/test/accounts.mjs`: sign up, sign in, sign out; wrong password and lockout (and same answer for an unknown email); two devices sync through an account; recovery with the key; change password signs others out; delete account removes backups; guest first-open (and not shown to existing players or after dismissal); Kids mode untouched (no welcome, no username, title the same); username rules and filter with a table of good and bad names including look-alikes and Scunthorpe words, run against both the game's copy and the relay; approval flow; the board shows "Chef ####" before approval and the name after; unapproved names never sent; reset email unavailable without a key.
- Also run: recovery, savesync, backup-server, leaderboard, navigation, my-cafe, mode-locks, progression, audit7 ("page errors []") and layout-lint (on the new screens too).

## Questions for the manager

1. OK to add "at least 2 letters, at most 4 digits" to the username rules (keeps phone numbers and birthdays off the board)?
2. Auto-add the account's other cafés as new chefs on sign-in (while there's room), or only list them?
3. OK that the recovery key is the family key itself (one thing to write down), and that anyone holding it can reset the password?

## Phase 2: what was decided and built

- Manager's answers: usernames need at least 2 letters and at most 4 digits ("Use mostly letters, like Chef4Life."); on sign-in the account's cafés are added as chefs while there's room with a short summary, the rest listed in Continue my café, nothing overwritten or merged without asking; the recovery key is the family key, with "Keep this somewhere safe. Anyone with it can get into this account."
- Jared (Dec 17, mid-build): **numbers-only codes.** The family/recovery key is 16 numbers in groups of four (15 random and a Damm check digit: one wrong number or two swapped neighbours are caught; about 50 bits, as the words were). Testers' word keys still open. Online Clash codes are 4 numbers (10,000 codes) on a 1-0 keypad; the relay still gives games older than this food-picture codes (0 to 7) until they update.
- The Account button sits in Save & Sync's header (top right), so the main page's four buttons are unchanged.
- A chef that has never been played is "blank": on sign-in it takes the account's first café instead of adding an empty café to the account (a new phone opens straight into the family's café).
- The welcome checks `navigator.webdriver` so automated test browsers keep starting on the title; `accounts.mjs` asks for it with `localStorage['pocketcafe.welcometest'] = '1'`.
- Privacy policy draft: `docs/privacy.md`. Before/after pictures (iPhone, iPad, small phone): this folder.
