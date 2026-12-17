# Save & Sync: what a real cloud would need

> Update, Dec 17: Jared picked the family key (no email, no accounts, no email service or domain needed). What was built is in ROADMAP.md, "Save & Sync: family key". The email parts below were not built.

For Jared. Written Dec 17, 2026. Nothing here is switched on yet. The game has a working Save & Sync screen, but it talks to a pretend cloud that lives only in the open game, so nothing leaves the device. This page covers what it would take to make it real, so you can decide.

## The decision first

Today the rules say "no accounts". Save & Sync needs one small grown-up account. That's your call. If you say no, guests keep everything as it is now, and the save code in the parent area still moves a café by hand.

## My suggestion: add it to the server we already have

We already run one small server on Fly.io for Online Clash and the leaderboard. It already has a small disk with a database on it. Save & Sync would be a few more parts on that same server:

- one table of grown-up accounts
- one table of backed-up cafés
- four requests: send a code, check the code, list cafés, save a café

No new company holds the children's game data. It's the smallest change, and the cheapest.

The other choice is a hosted service like Firebase or Supabase. They're quick to start, but they add another company's code to the game and another company that stores data about a kids' game. Apple's and Google's kids rules make that harder to explain. I don't recommend it.

## How a grown-up signs in

1. On the Save & Sync screen, they tap "Back up this café" or "Continue my café".
2. The grown-up number appears (the same check as the parent area). This happens every visit, Kids mode too.
3. They type their email and tap "Send code".
4. An email arrives with a 6-digit code. They type it in. There's no password.
5. Done. The device stays signed in until they tap "Sign out".

The child never types anything, and nothing asks for the child's name, age or email.

There's also a simpler option with no email at all: the game makes a long "family key" that the grown-up writes down or saves in Notes, and types on the new device. It stores nothing personal, but if the key is lost, the backup is lost too. The save code in the parent area already works much like this, so email seemed more useful. I can build either one.

## What gets stored

On our server, for each grown-up:
- A scrambled form of the email (a "hash"). The real email is used once to send the code, then thrown away. The server can still recognise the same email next time, but nobody reading the database can see it.
- A random account number.

For each backed-up café:
- The game progress: coins, stars, levels, open shops, upgrades, decor and the café's look.
- The chef's animal and outfit.
- A version number, so an older device can't write over a newer backup.
- When it was last played.

Nothing else is stored: no names, no photos, no location and no tracking. Sound, controls, left-hand layout, Kids mode and leaderboard settings never leave the device.

A grown-up should also be able to delete their account and every backup from the parent area. I'd build that before we go live.

## Privacy for children

- Only the grown-up signs in, behind the parent gate. The child's play data is linked to the grown-up's account, not to the child.
- The email is used only to send sign-in codes. No newsletters and no marketing.
- The privacy policy and the App Store and Google Play answers need a short new paragraph: "If a grown-up turns on Save & Sync, game progress and a scrambled form of their email are kept on our server so they can continue on another device. You can delete it at any time."
- COPPA and Canadian rules both treat this as data linked to the parent. Keeping it this small, and deletable, is the safe path. Please check the wording with the official sources before release; I haven't checked it with a lawyer.
- On the App Store, Apple asks apps that use third-party logins (like Google) to also offer Sign in with Apple. Email codes are our own sign-in, so I don't believe that applies, but it's worth checking when you submit.

## Monthly cost (honest estimate)

| Piece | What it is | Cost |
|---|---|---|
| Server | The same Fly.io machine we already pay for. It still sleeps when nobody's playing. | About $0 extra. The machine is about $2 a month either way. |
| Storage | A café backup is usually under 100 KB. 1,000 families with 4 chefs each is about 400 MB, which fits on the disk we already have (1 GB). | About $0 extra (Fly lists disks at about $0.15 per GB a month). |
| Sign-in emails | An email service such as Resend. Its free plan sends 3,000 emails a month, up to 100 a day. | $0 to start. About $20 a month if we ever need more than 100 sign-ins a day. |
| A domain name | Email services need a domain we own to send from. GitHub Pages addresses can't be used. | About $12 a year, if you don't already own one. |

So it's about **$1 a month** to start (mostly the domain), and $20 more only if it gets busy. Prices change, so check the live pages before signing up.

## What you'd need to do

1. Say yes or no to accounts for Save & Sync (email codes, or the family key instead).
2. If it's email: buy a domain (or use one you have), make a free Resend account, and add the 3 lines Resend gives you to the domain's settings, so its emails don't land in spam.
3. Put the Resend key on the server with one command: `fly secrets set RESEND_KEY=...` (I'll give you the exact line).
4. After I build the server part, run `fly deploy` from the `server/` folder as usual. The disk and leaderboard stay as they are.
5. Read and approve the new privacy paragraph.

## What I'd build once you say yes

- Server: the two tables, the four requests, a limit on how often a code can be asked for (so nobody can spam an inbox), codes that expire after 10 minutes, and "delete my account".
- Game: switch Save & Sync from the pretend cloud to our server (the screen and the sync rules are already built and tested), move the button from the parent area to the main menu, and add "Delete my account and backups".
- Tests against a local copy of the server, the same way Online Clash is tested.

Sources for prices: [Fly.io pricing](https://fly.io/docs/pricing/), [Fly.io 2026 pricing update](https://fly.io/pricing-update/), [Resend pricing](https://resend.com/pricing), [Resend free plan limits](https://resend.com/docs/knowledge-base/what-is-resend-pricing).
