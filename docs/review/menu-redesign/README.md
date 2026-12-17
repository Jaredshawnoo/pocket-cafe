# Menu redesign: home screen and one place per café

Jared asked (Dec 17): "I want to redesign the menu and where we can see the decor and upgrades for shops." Three mockup directions were drawn first (A Café hub, B Tab bar, C Food Street home; see the git history, commit cec6bde). Then Jared said to build the best one for real, so this is **direction A, built into the game**. It's not behind a flag.

Pictures: `before-*` is v0.74 (the current working branch) and `after-*` is this branch. Each is on an iPhone 14 Pro Max (`-iphone`, 932x430 taken at 3x with the notch and home-bar safe areas), an iPad (`-ipad`, 1180x820 taken at 2x) and a small phone (`-small`, 568x320 taken at 2x). The PNGs are saved at 1 CSS px per pixel with 256 colours, to keep the folder small.

Screens that look the same before and after aren't pictured: Food Street, the level map, the set book and Save & Sync. `after-kids-title` shows the Kids title is unchanged.

The B and C mockups are kept for comparison in `alternatives/` (pictures only).

**Look at these first:** `before-title-iphone` → `after-title-iphone`, `before-mycafe-equipment-iphone` → `after-mycafe-equipment-iphone`, `before-settings-iphone` → `after-settings-iphone`, and `before-play-iphone` → `after-play-iphone`.

## 1. What was wrong (audit of v0.72)

### Decor and upgrades are split across too many screens
- **How a café looks is spread over six screens, and they use three names.**
  - My Café > Decor has the themed sets, the decor spots and Apply/Reset.
  - My Café > Customize opens the paint screen. The Shop calls the same screen "Shop studio".
  - Shop > Decor has six "Happier guests" decor upgrades.
  - Shop > Makeovers has the café look tiers.
  - Decor collections is where you try and buy pieces.
  - The set book is the Collections page.

  The Shop's "Party flags" and the collections' "Flags" are two different things.
- **Upgrades are in four places.**
  - Shop > Kitchen and Shop > Guests are where you buy them.
  - My Café > Equipment only lists what you own. Tapping a tile just wiggles it.
  - The decor bonus is in Shop > Decor.
  - Café Town kitchens keep their upgrades on the kitchen's own page.
- Makeovers are only on the Shop's fourth tab.

### Buttons look different from each other
- **The café picker comes in four styles.**
  - My Café uses purple arrows and a yellow card.
  - The Shop uses white pills.
  - Decor collections and the studio use dark-teal chips.
  - Makeovers uses mint arrows.
- **Tabs come in three styles.** The Shop has small dashed pills, My Café has big pills and the leaderboard has brown glossy buttons.
- **The corners of the title use three styles.** Save & Sync is a cloud with a label card, the leaderboard a bare trophy and Settings a gear.

### Things that are hard to find
- **Rewards:** only on My Café's fourth tab.
- **Set book:** behind "All sets".
- **A café's upgrades from Play:** Play, then Food Street, then the map, then the small bag icon.
- **The leaderboard:** only from the trophy.
- **Online:** Play needed a sentence to say Online is elsewhere.

### Crowded or empty screens
- **Crowded:** My Café > Decor and Decor collections on iPhone (labels about 10 px tall).
- **Empty:**
  - My Café > Equipment shows 3 small tiles in a big panel.
  - The Play screen has 3 cards and a note.
  - The leaderboard, while sharing is off, is one card.

## 2. What changed

### Home (`after-title`)
- **Your café, big and alive,** seen through its own shop window: the café's wall colour, an awning in its colour, its name on a ribbon, its room with every piece of decor, the chef and two guests. A star chip and a "decor spots used" chip sit on top. Tap the room to open My Café > Decor.
- **‹ › switch café.** Play and My Café follow the café that's showing.
- **Four buttons:**
  - **My Café** (pink);
  - **Play** (big, green, pulsing; says "Level 13") goes straight to that café's levels;
  - **Shop** (gold) opens on that café;
  - **More** (blue).

  On wide phones they grow by up to a quarter.
- **Corners:** the chef and a **Food Street** button with its name under it (top left; it's the same storefront button the level map uses), and the trophy and the gear (top right). Save & Sync moved into Settings.
- **Kept where they were:**
  - Biscuit the puppy sits at the left end of the sidewalk and the advent present at the right, inside the safe area.
  - Walkers, seasonal effects and What's new.

### More (`after-play`, was "Play")
- Food Street, Free Kitchen, 2 Players, Online, Sticker book and Leaderboard, as six cards.
- Online, while a grown-up hasn't switched it on, opens the same "Online play is off / Ask a grown-up" card as before (`after-play-online-off`). After the grown-up switches it on, Done goes straight to the online lobby.

### Settings (`after-settings`, was a small card)
- A page of its own: Music, Sounds, Left hand, **Save & Sync** (with its status), **Leaderboard** and **Family Settings** (behind the parent gate).
- Save & Sync and the leaderboard come back to Settings.
- Kids mode keeps the small Settings card (Music, Sounds, Left hand, Family Settings), so a kid never sees Save & Sync or the leaderboard.

### My Café: one place per café (`after-mycafe-*`)
- **Tabs:** Decor, **Upgrades**, **My things** (was Inventory) and Rewards, in the shared tab look with an icon each.
- **My things** shows picture tiles: the piece big, its name under it and the set's badge in the corner.
- **Upgrades** (was Equipment, which only listed things) now shows every upgrade the café has: Kitchen, Guests and Decor bonus (each tagged), and the café's makeover.
  - Each card shows the level, Equipped or the price, and **buys right there**. It's the same `buyTier()` purchase as the Shop, with the same stickers and sounds.
  - The makeover card opens the Shop's before/after page.
  - There are four big cards to a page, with ‹ › to turn and page dots. Every word on a card is 18.6 px or more on a 932x430 iPhone (checked for all 13 cafés).
- **Paint** (was "Customize") is the paint screen, with a brush icon.

### One look for tabs, café pickers and "do it"
- Green means "do it" (Play, Apply, Show in my café, Play this café, Done). The other colours mark places (pink My Café, gold Shop, blue More, teal Paint).
- Every redesigned screen leaves by the same round purple Back button, top left.
- Every tab (Shop, My Café, leaderboard) is the same glossy pill:
  - the open tab is in its colour, a little taller, with a white label;
  - the others are cream with a brown label.
- The red "something to buy" dot stays on the Shop's tabs.
- Every café picker in the Shop, Decor collections and Shop studio is the same chip: yellow with a tick for the one showing, white for the rest, faded with a lock when it's locked. The dark-teal chips are gone.
- Tap areas didn't move.

### Not changed
- Saves, prices, rules, kitchens, maps and Food Street.
- The Shop's contents and its card after buying.
- Decor collections and the set book.
- Kids mode's title.
- The parent gate.

## 3. Is it better?

**Yes, clearly for these points:**
- A café's look and all its upgrades are reachable from one place (My Café), and upgrades can be bought there.
- Home shows the thing kids care about, their own café with its decor, and one big Play button.
- Settings, Save & Sync and the leaderboard are tidy, and Online sits with the other ways to play.
- The tabs and café pickers match.

**Honest downsides:**
- **Food Street is no longer a big button.** It's the small labelled button beside the chef on home, and the first card in More. Play goes straight to the café that's showing.
- **The home window is smaller on a 430 px-tall phone** than the old storefront art. The room is 690 stage units wide on every screen.
- **The old bakery storefront and the big "Pocket Café" sign aren't on the home screen** outside Kids mode. They're still on the Kids title.
- **Upgrades take more paging:** four bigger cards a page, so the bakery's 23 upgrades are 6 pages.
- **Not everything is one style yet.** Decor collections' inner buttons (Use free, All sets, Try set) and the set book's page buttons are still their old colours, and the Shop's grid is the same as before.
- **The makeover still opens the Shop** rather than being bought inside My Café, to keep its before/after page and receipts.

## 4. Rules checked
- **No changes to saves, prices or game rules.** Buying in My Café calls the Shop's own `buyTier()`, and a locked or unaffordable card says so and does nothing.
- **Kids mode:** the three-button title is unchanged. Kids mode has no Shop, My Café, More, Online, Save & Sync or leaderboard, and its gear opens the small card with Family Settings behind the gate.
- **Tap areas:** `tools/test/menu-shots.mjs` checks the home, More (with and without the Online card), Settings, every My Café tab, the Shop, Decor collections, the studio and the leaderboard on iPhone 932x430 (safe areas), iPad 1180x820 and 568x320, in both hands. Every area is 44 px or more, inside the safe area, with no overlaps and nothing under the corner buttons. `navigation.mjs` checks 228 menu tap areas on four screens, in both hands.
- **The live leaderboard is never written to.** The tests use a local relay.

## Tests (all pass on this branch)
- **Updated for the new places, with every old check kept:**
  - `navigation.mjs`: 228 menu tap areas on 4 screens, both hands, 0 problems.
- **Passing as they were (re-run after merging v0.74):**
  - `my-cafe.mjs`
  - `mode-locks.mjs` (142 checks)
  - `boutique.mjs`
  - `play-upgrades.mjs`
  - `saves.mjs`
  - `recovery.mjs`
  - `savesync.mjs`
  - `leaderboard.mjs`
  - `teamcook.mjs` (all against a local relay)
  - `audit7.mjs` (page errors [])
- **`kitchen-style.mjs`:** all 13 kitchens render pixel-identical to v0.74.
- **New, `menu-shots.mjs`:** tap areas OK, Kids mode OK, page errors [].

## Files
- `src/zo_home.js` (new): home backdrop, shared menu pieces (`menuBtn`, `menuTab`, `cafeChip`, `menuCard`), the Settings page and My Café's Upgrades cards.
- `src/zk_nav.js`: the home buttons, More, the Settings gear, and My Café's tabs and Upgrades tab.
- `src/e_screens.js`: the title draws the home outside Kids mode, plus the Shop tabs and café chips.
- `src/n_snack.js` and `src/zh_advent.js`: puppy and present positions.
- `src/u_studio.js`, `src/v_boutique.js` and `src/t_board.js`: café chips and tabs.
- Tests:
  - `tools/test/navigation.mjs`: updated for the new places, keeping every check;
  - `tools/test/menu-shots.mjs`: before/after pictures plus the tap-area and Kids checks;
  - `tools/test/menu-png.py`: shrinks the pictures.
