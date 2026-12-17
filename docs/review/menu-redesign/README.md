# Menu redesign: three directions to choose from

Jared asked (Dec 17): "I want to redesign the menu and where we can see the decor and upgrades for shops", with mockups for the new Home Screen and a rework of the decor, upgrades and other menus. This folder has the audit of today's menus and three ways to organise them. Each direction is built as real screens in the game, with the game's own art. It's behind a test flag, so players never see it.

**Look at these first (iPhone):** `before-mycafe-decor`, `before-shop-decor`, `before-decor-collections`, then `A-home`, `A-look`, `A-upgrades`, `B-home`, `B-shop-upgrades`, `C-home`, `C-decorate-preview` and `C-upgrades`.

Pictures are 1 CSS px per pixel, so iPhone 14 Pro Max is 932x430 (taken at 3x, with the notch and home-bar safe areas) and iPad is 1180x820 (taken at 2x). `-small` is a 568x320 phone. `X-kids-*` shows that Kids mode keeps its own title in every direction.

## 1. Audit: what's wrong today (v0.70 + My Café)

### Decor and upgrades are split across too many screens
- **How a café looks is spread over six screens, and they use three names.**
  - My Café > Decor has the themed sets, the decor spots and Apply/Reset.
  - My Café > Customize opens the paint screen. The Shop calls the same screen "Shop studio".
  - Shop > Decor has six "Happier guests" decor upgrades (Party flags, Window plants and so on).
  - Shop > Makeovers has the café look tiers.
  - Decor collections is where you try and buy pieces.
  - The set book is the Collections page.

  The Shop's "Party flags" and the Flags from Decor collections are two different things with nearly the same name.
- **Upgrades are in four places.**
  - Shop > Kitchen and Shop > Guests are where you buy them.
  - My Café > Equipment only lists what you own. Tapping a tile just wiggles it.
  - The decor bonus is in Shop > Decor.
  - Café Town kitchens keep their upgrades on the kitchen's own page.
- Makeovers are only in the Shop, on its fourth tab. My Café, where the café's look lives, has no way to reach them.

### Buttons look different from each other
- **The café picker comes in four styles.**
  - My Café uses purple arrows and a yellow card.
  - The Shop uses small white pills (Bakery, Pizza, Taco) with red dots.
  - Decor collections and the studio use dark-teal chips ("Pocket Café").
  - Makeovers uses mint arrows.
- **Tabs come in three styles.** The Shop has small dashed pills with red dots, My Café has large pills, and the leaderboard has brown glossy buttons.
- **No colour means "do it".**
  - Customize, Use free and Save all are teal.
  - Apply is mint, and Play and Go are green.
  - Pick decor and Decor collections are purple.
  - Show in my café is pink.
- **The corners of the title use three styles.** Save & Sync is a cloud with a label card, the leaderboard is a bare trophy and Settings is a gear. The Back button is a purple arrow on most screens, a house on Food Street and a storefront on the map.

### Things that are hard to find
- The set book is behind the small "All sets" button inside Decor collections.
- The leaderboard is only reachable from the trophy icon on the title.
- Rewards (the neon sign and the plate set) are only on My Café's fourth tab.
- To reach a café's upgrades from Play, you go to Food Street, then the map, then the small bag icon in the top right.
- Play needs a sentence to explain itself: "Online play with a friend far away is on the title, under Online."

### Crowded or empty screens
- **Crowded:**
  - My Café > Decor on iPhone fits a preview, 3 sets, 9 spot tiles, More, Reset and Apply into one panel, and labels like "Sweet shop" and "Wallpaper" touch the edges.
  - Decor collections on iPhone has ten tiny piece tiles with "Yours" written about 10 px tall.
  - Shop > Guests and the map's difficulty pills are cramped too.
- **Empty:**
  - My Café > Equipment shows three small tiles in a big panel.
  - The leaderboard, while sharing is off, is one big card with one sentence.
  - Play has three cards and a note.
  - The "Saved" toast sits over the bottom edge of the panels.

## 2. The three directions

Every direction uses one button (the glossy pill), one card (cream with a warm outline) and one café picker everywhere. Tabs are the same button: coloured and taller when open, cream with a brown label when not.

### A: Café hub ("your café is home")
**Pitch:** Home shows your café big and alive, with one giant Play button. Everything about a café (Look, Upgrades, Rewards) is in one My Café place.
- **Home** (`A-home`): the café's room with all its decor, the chef and two guests, its stars and how many decor spots are used. ‹ › switch café. Play goes straight to that café's levels (with the next level named). My Café and More games sit either side. In the corners: the chef (top left) and Settings (top right). Save & Sync and the trophy move off the title.
- **My Café > Look** (`A-look`): one tab for everything about how the café looks: themed sets, decor pieces, paint colours and the makeover (with its price). Each row opens the real screen.
- **My Café > Upgrades** (`A-upgrades`): every upgrade for that café on one list (Kitchen, Guests and Decor bonus, each tagged), with levels, Equipped or price. A card opens the real Shop at that upgrade.
- **My Café > Rewards** (`A-rewards`), **More games** (`A-more`: Food Street, Free Kitchen, 2 Players, Online, Sticker book, Leaderboard) and **Settings** (`A-settings`: Music, Sounds, Left hand, Save & Sync, Leaderboard, Family Settings).
- **Fixes:** decor and upgrades are in one place per café, makeovers sit next to decor, the title corners are calmer, and there's one café picker.
- **Downsides:**
  - The word "Shop" disappears. Buying happens inside Look and Upgrades, so decor collections need to say "bought once, yours in every café" (the Look tab does).
  - Food Street (all the cafés' levels) moves one tap deeper, into More games.
  - The Look tab is a text list. It could become picture tiles later.

### B: Tab bar
**Pitch:** A fixed row of four big tabs (Play, My Café, Shop, Me) on every menu screen, so you're never lost and everything is one tap away.
- **Play** (`B-home`): a "Keep cooking" card for your café with Go!, plus Food Street, Free Kitchen, 2 Players and Online.
- **My Café** (`B-mycafe`): what you own and what's on show (decor, paint, kitchen upgrades switched on, rewards, café look).
- **Shop** (`B-shop-upgrades`, `B-shop-decor`, `B-shop-makeovers`): three tabs instead of four. Kitchen and Guests become one Upgrades tab, Decor shows every set with its next piece's price, and Makeovers shows now → next.
- **Me** (`B-me`): the chef, Music, Sounds, Left hand, Sticker book, Leaderboard, Save & Sync and Family Settings.
- **Fixes:** findability (four fixed places), button consistency, and the title corners (they're gone: everything is a tab).
- **Downsides:**
  - It keeps the "own it in My Café, buy it in the Shop" split, which is half of the problem Jared named. Decor still lives in two tabs.
  - The bar takes about 100 stage units of a 430 px-tall phone, so lists page sooner (6 upgrades a page on iPhone instead of 9).
  - It feels like an app rather than a game.
  - There's no bar during play, so the game has two ways of getting around.

### C: Food Street home
**Pitch:** Home is the street. Under each café are three buttons, Play, Decorate and Upgrade, so you go to the café and do the thing.
- **Home** (`C-home`, `C-home-2`): the street with a Play Park stall first (Free Kitchen, 2 Players, Online), then every café with its stars. Locked cafés say how many stars they need. You swipe or page with the ‹ › buttons. Settings is a card over the street (`C-settings`).
- **Decorate** (`C-decorate`, `C-decorate-preview`): the café's room fills the screen with a pin on each decor spot. Tap the curtains to change the curtains. A tray shows the pieces you own for that spot, and tapping one previews it in the room (nothing is saved). Get more opens the real decor screen, and Paint opens the studio.
- **Upgrade** (`C-upgrades`): every upgrade stands on the café's kitchen shelves (Kitchen, Guests, Decor bonus tags), with its level and price.
- **Fixes:** this is the most direct for kids (see the café, tap it). It avoids abstract "My Café" and "Shop" words, puts every café's upgrades one tap from home, and decorating becomes touching the room.
- **Downsides:**
  - 13 cafés plus the park make 5 pages to swipe.
  - It needs 39 round buttons, and their labels are small on a phone (about 13 px).
  - The pins need real positions per café. The mockup uses one approximate grid.
  - The Pocket Café storefront and sign, the game's brand on today's title, goes away.

## 3. Recommendation: A, with C's "tap the thing to decorate" later
- A fixes exactly what Jared asked about. Each café has one place for its decor and its upgrades, and the makeover sits next to the decor instead of behind the Shop's fourth tab.
- Its home is the simplest for the 2- and 7-year-olds: one big green Play button and your own café.
- It changes the least about how the game plays: maps, kitchens, Food Street and the parent gate all stay as they are.
- It doesn't spend a strip of the 430 px phone on a tab bar.
- B is the safest for grown-ups but keeps the own-or-buy split. C is the most fun, but it's the most work and the most swiping. Its Decorate screen would make a great Look tab for A in a second step.
- **If Jared picks A, two follow-ups:**
  - turn A's Look rows into picture tiles;
  - make the upgrade cards bigger on phones (their text is about 14 px on iPhone).

## 4. Would a kid know where to go?
- **A:** yes. The big green Play button with a ▶, and "My Café" with a house. "More games" needs reading, but it has the two-critter picture.
- **B:** mostly. The four tabs have icons, and "Me" with the chef's face is clear. Kids may not tell My Café from Shop (it's the same problem as today).
- **C:** yes for Play. Decorate (brush) and Upgrade (arrow) are icons with small words under them, so a 2-year-old will tap them at random, which is harmless.

## 5. Rules checked
- **Test flag:** `localStorage['pocketcafe.menutest'] = 'A' | 'B' | 'C'`, then reload. Remove it to go back. With the flag off nothing is hooked in (`src/zn_menutest.js` only defines things).
- **Kids mode:** in all three directions a Kids chef keeps the Snack Time / Free Kitchen / Team Cook title, with no shop, decor or upgrades (`X-kids-*`).
- **Nothing changes saves, prices or what anything does.** Every number is read from the real save (coins, stars, upgrade levels, owned pieces, rewards). Nothing can be bought from a mockup: buy buttons open the real Shop or decor screen at that item. C's decorate preview isn't saved.
- **No new currency, ads, purchases or outside links.** Grown-up things (Save & Sync, Online, Family Settings) still go through the parent gate.
- **Tap areas:** `tools/test/menu-shots.mjs` checks every mockup screen on iPhone 932x430 (with safe areas), iPad 1180x820 and a 568x320 phone, both hands. All areas are 44 px or more, inside the safe area, with no overlaps and nothing under the corner buttons. It also taps through each direction's screens. Result: all OK, page errors [].
- **Left-hand mode:** the menus aren't mirrored today and the mockups don't mirror either. The audit runs with it on and off.

## Files
- `src/zn_menutest.js`: the three directions, plus `MT.shots()` and `MT.audit()` for the review script.
- `tools/test/menu-shots.mjs <html> <outdir> <before|A|B|C> [small]`: the pictures, the tap-area audit, the tap-through and the Kids check.
- `tools/test/menu-png.py <folder>`: shrinks the pictures to 1x and 256 colours.
