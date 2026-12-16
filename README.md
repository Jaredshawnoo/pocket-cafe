# Pocket Café

A cozy cooking game for our family. Runs in the browser on iPhone, iPad and Android, and works offline.

**Play:** https://jaredshawnoo.github.io/pocket-cafe/

**Add it to your home screen (iPhone/iPad):** open the link in Safari, tap Share, then **Add to Home Screen**.

## Café Town in v0.46

Choose **Play > Food Street > Café Town** outside Kids mode. The original campaign still has 300 stars.

- **Explore** has eight quick-order kitchens with ten levels each. Start at Sushi Cove, then use coins to open Sundae Bay, Sunrise Diner, Smoothie Bar, Wok Express, Donut Dock, Dumpling Den and Skewer Shack. Tap ingredients in order, then finish the dish.
- Daily goals reset at midnight UTC. Try mystery orders, rotating festivals, three-heart survival or a 90-second weekly cup. Open the cup the following week to claim a top-three pennant.
- **Create** lets each chef dress up, adopt pets, change music, landscape five blocks and decorate storefronts. Save three kitchen designs per original shop. Earn 60 stars in a shop to unlock its optional gold look.
- **Together** offers four-chef races by private code, battle leagues and a two-chef banquet. Choose Banquet in the online host lobby. Serve 24 total with at least eight per chef.
- For town visits, enable online play and scores in Parent area. Exchange a single-use code privately between grown-ups and approve the request. Opening Friends shares the latest layout. Remove a friend under Check requests.

## What you can play
- 5 shops on Food Street, 100 levels, 4 difficulties (Relaxed to Hard), Free Kitchen and a Chef Challenge in each shop
- Up to 4 chefs per device, each with their own save. Kids mode (parent area) makes it simple for little ones and reads hints out loud
- 2 Players: Team Cook (cook together), Kitchen Clash (a split-screen battle on one iPad) and Online Clash (two devices, switched on by a parent)
- Tap the trophy to pick an approved nickname. A grown-up can enable global scores for each chef in Parent area. Turning sharing off removes the listing and online wins when connected.
- Choose **Shop / Decor / Decor collections** to preview and buy 240 pieces with earned coins. Tap the kitchen preview to enlarge it. Complete a set of ten to unlock its matching clock. Pin a piece you cannot afford and see the remaining cost after a shift.
- Purchases belong to one chef and can be used across all five shops. Each shop remembers its own look. Changing colours or removing a decoration keeps the item in your collection.
- Open Decor in the shop and tap Shop studio to change each kitchen. In Online play, the code maker hosts a battle or a shared 12-customer Team Cook shift.
- With global scores, online play and tie challenges enabled, tied chefs can both tap Break tie and search for one bakery battle. This can match unfamiliar players. Kids mode keeps it off.
- Seasonal looks for Christmas, Halloween, Valentine's, spring and summer

## What's in here
- `index.html` — the whole game in one file
- `sw.js`, `manifest.webmanifest`, `icon-*.png` — home-screen icon and offline play
- `src/` — the game's source parts; `src/build.py` joins them into the game file
- `server/` — the Online Clash relay and opt-in SQLite leaderboard on Fly.io

## Kid-safe
No ads, no accounts, no tracking, no in-app purchases, no outside links. Saves stay on the device.
Solo play works offline. Online games, score sharing and town visits use the internet. The server stores enabled leaderboard records, friend links, hearts and shared layout choices. Players use preset names and reactions.
The parent area is behind a grown-up gate.

The Fredoka font is used under the SIL Open Font License (see `FONT-LICENSE.txt`).
