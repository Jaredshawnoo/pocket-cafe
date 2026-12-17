# Layout audit: findings (Dec 17 2026)

Jared: "Check for spacing errors and layout errors." Every screen was shot at three sizes and looked at by eye:
iPhone 14 Pro Max (932 x 430 CSS px, 3x, camera cutout on the **left**, home bar 21), a 568 x 320 phone and an iPad
(1180 x 820). Pictures: `tools/test/audit-shots.mjs index.html <dir>` (97 screens x 3 sizes), side by side with
`tools/test/contact-sheet.py <dir> <out>`. Before crops are in `before/`; full contact sheets are in `sheets-before/` and
`sheets-after/`, and `before-after-1.png` / `before-after-2.png` put the main fixes side by side.

Numbers are CSS px on screen unless they say "stage" (the game's 1000 x 625 units). On the iPhone 1 stage unit is
0.654 px, on 568 x 320 it is 0.512 px, on the iPad 1.18 px.

Ranked by how visible each one is on Jared's iPhone. **Scope** marks the ones another builder owns: they are
reported here and left alone.

## Top 10

### 1. Five screens' titles sit below the header line (iPhone, all sizes)
**Fixed** (1c61f04): `menuTitle()` on all five; the album's dice and count sit beside it on the line. Bringing them into the lint also fixed text under 11 px, Knockout's short taps (Mix and Chefs now share one 88-tall row) and taps closer than 8 px (advent doors spread to 114 x 116).
Album, Dish albums, Critter friends, Advent calendar and Knockout still draw their own old title pill instead of
`menuTitle()`, so the title isn't on the Back button's centre line (one centre line, Dec 17).

| screen | title centre (stage) | header line | off on iPhone | off on 568 x 320 |
|---|---|---|---|---|
| Dish albums | 95 | 56 | 25.5 px low | 20 px |
| Album (one shop) | 95, count pill 62–138 | 56 | 25.5 px | 20 px |
| Critter friends | 95 | 56 | 25.5 px | 20 px |
| Advent calendar | 81 | 56 | 16 px | 13 px |
| Knockout | 69 | 56 | 8.5 px | 6.7 px |

The subtitles under Advent and Knockout also crowd the old pill (4 px apart on the iPhone).

![albums](before/f01-header-albums.png) ![friends](before/f01-header-friends.png) ![advent](before/f01-header-advent.png)

### 2. Leaderboard: Next pokes through the panel's bottom border (all sizes)
**Fixed** (bd3202d): rows 56 apart (were 58), page row at 546, Next 10 inside the border. The left panel is untouched (claude/chef-wardrobe re-spaces it).
The page row is at stage 566; Next (48 tall plus its 4-unit base) reaches 594 while the panel ends at 584, so the
button's bottom crosses the border by about 10 stage (6.5 px on the iPhone). "Page 1 of 3" ends 7 stage (4.6 px)
above the border.

![next](before/f02-board-next.png)

### 3. Leaderboard tabs don't line up with the panels under them (568 x 320, iPad)
**Fixed** (354954d): `rowFit()` keeps the row centred and narrows it; on the iPhone the tabs span the panels exactly.
The three tabs (866 wide) slide right to clear the Back button, the panels (57–943) stay centred.
568 x 320: tabs 103–969 stage, so 46 stage (24 px) inside the panel on the left and 26 stage (13 px) past it on the
right. iPad: 111–977, so 54 stage (64 px) in, 34 stage (40 px) out. iPhone is fine (67–933).

![tabs](before/f03-board-tabs-small.png)

### 4. Decor collections set book: grid cut off on the iPad, off-centre on 568 x 320
**Fixed** (2e503d8): on screen and centred on the iPad. On 568x320 the cards can't narrow further without text under 11 px, so it is 18 px off centre (was 30).
The 4 x 3 grid (912 stage wide) slides right to clear the Back button. iPad: 111–1023 on a 1000-wide screen, so the
right column loses 23 stage (27 px) off the screen edge. 568 x 320: left gap 81 px, right gap 20 px.

![setbook ipad](before/f04-setbook-ipad.png) ![setbook small](before/f04-setbook-small.png)

### 5. Family Settings and the sign-up card touch the top of the screen (iPhone)
**Fixed** (0ec941d): the overlay keeps `max(8px, safe area)`; a card is never taller than what's left.
The HTML cards are `max-height: 95vh` inside an overlay already padded by the safe area, so on a 430-tall phone they
fill it top to bottom: the card's top edge is 0–2 px from the top of the screen.

![family](before/f06-family-top.png) ![signup](before/f06-signup-top.png)

### 6. Goals: Collect and Not yet are different heights in one column (all sizes)
**Fixed** (02b03ad, 371b57d): both 56 tall; the Today / This week tabs (64 and 60) are both 56 too.
Collect is drawn 80 stage tall (52 px on the iPhone), Not yet 52 (34 px), in the same column of rows.

![goals](before/f07-goals-heights.png)

### 7. Save & Sync account page: the button pair is wider than the column above; text crowds the first button
**Fixed** (3117308): the pair is two 222s sharing the column's edges; rows start SP.l under the text, 104 apart. Same rows on the Family key page, whose note is one line now.
Change password and Show recovery key are 301 px wide; Sign out + Delete account below span 419 px, so the rows share
no edge. The "Every chef on this device syncs" line sits 5 px above Change password on the iPhone, 2 px on
568 x 320, while the buttons are 25 px apart.

![account](before/f08-sync-account.png) ![account small](before/f08-sync-account-small.png)

### 8. Decor collections (and the studio): the shop chips stick out past the panels (568 x 320, iPad)
**Fixed for Decor collections** (2e503d8). The studio keeps its own row (scope; listed by the lint as `(scope*)`).
Same slide as 3: on 568 x 320 the chip row starts 37 px inside the left panel's edge and ends 7 px past the right
one; on the iPad 48 px in and 6 px out. (The studio uses the same chip row.)

![chips](before/f05-boutique-chips-small.png)

### 9. Title: the Save & Sync label runs under the logo (568 x 320, iPad)
**Fixed** (9d158c2): the label slides left just enough to keep SP.s from the sign; iPhone unchanged.
The "Save & Sync / Saved on this device" label under the cloud button overlaps the Pocket Café sign by about 20 px
on 568 x 320 and 15 px on the iPad. Fine on the iPhone (30 px clear).

![title](before/f09-title-label-small.png)

### 10. Save & Sync main page: the chef card and the button column don't share a top; footer crowds the card
**Left as designed**: the code centres the button group on the chef card on purpose (zk_sync.js). The footer gap is unchanged.
The column starts 17 px lower than the card on the iPhone. The "Backups are locked" line is 10 px under the card on
the iPhone and 4 px on 568 x 320.

![sync](before/f10-sync-main-small.png)

## More (smaller, or less visible on the iPhone)

11. **New Year party**: the party garland picture crosses its card's left border (2–3 px). **Fixed** (d23f277). ![](before/f11-newyear-garland.png)
12. **Join keypad**: the 4 code boxes + delete key don't sit on the keypad's columns (boxes 65 wide on a 73 pitch,
    keys 70 on 86; the row's left edge is 65 px right of the keypad's). **Fixed** (27181f6). ![](before/f12-join-row.png)
13. **Pause card (568 x 320)**: "Keep going" fills its 120-wide tile edge to edge (2 px each side). **Open**: more padding takes it under 11 px; it needs a shorter word ("Play"?) or wider tiles. Jared's call. ![](before/f13-pause-label-small.png)
14. **Online lobby (568 x 320)**: shop names ("Sweet & steady") touch their card edges (3 px). **Open**, same reason as 13. ![](before/f14-lobby-labels-small.png)
15. **Online is off card (568 x 320)**: the last body line is 3 px above the buttons. **Fixed** (878537b): content 12 higher, both buttons 260. ![](before/f15-online-off-small.png)
16. **Leaderboard loading/offline**: the trophy and message sit in the top half of the panel, 90 px empty below on
    the iPhone. **Fixed** for loading (354954d); offline/off have a button and were already centred. ![](before/f16-board-loading.png)
17. **Results card**: the Shift report / Challenge a friend tab is tucked under the card on purpose (e_screens.js),
    but its label sits 4 px under the card's edge. Left alone: the results card belongs to claude/coin-balance.
    ![](before/f18-results-tabs.png)
18. **Bakery kitchen** (with the bunting upgrade): the bunting runs behind the Pause and Hint buttons. Kitchen art,
    bakery reference: left alone. ![](before/f17-bakery-bunting.png)
19. **Level card, level-up card**: Go! / Hooray! sit 10–15 px above the card's bottom (the style guide's 4 and 4.1
    disagree: "Go button at (500, 466)" vs `cardBtnY`). Left as the guide's section 4 says.
20. **Map and Café Town levels**: difficulty chips are different widths (Relaxed has its leaf beside the word, the
    others a chili above it), and the "+25%/+50%" tag under the picked one nearly touches the shop ribbon (5 px).
21. **Badges outside their tiles** (red dots on Shop tabs and chips, the 0/10 on Critter friends, the tick on a picked
    Knockout shop): these follow the style guide (badges sit outside the box, top right). No change.
22. **2 Players / Play hub**: the footnote floats 50–65 px under the cards. Minor.

23. **Results card, unlock pill** (from the manager, Dec 17): on a Relaxed replay with New best and Replay pay, the
    "9 more stars to open Pizza Place" pill overlapped the top of Map / Get it / Again / Next shift on 568 x 320.
    **Fixed**: the buttons sit SP.m under the pill and SP.xl above the card's bottom (stage 472, was 460), their taps
    are 96 tall (the buttons are 92) and the Shift report tab moves to 580, so the taps stay SP.m apart. The card
    didn't need to grow. ![](before-after-results.png)

## Scope: seen, reported, not changed

- **My Café** (merged into claude/stoic-johnson-ab6mit, Dec 17; in scope after that): Rewards cards touching the panel's top: **fixed** (16 from the edge now). Equipment's empty band: already gone on the merged tidy (row and button centred in the panel). Inventory's right column: left as it is.
- *(as first reported)* **My Café** (claude/mycafe-tidy): Equipment tab leaves a 40 px empty band under "Get more in the Shop" inside a
  panel sized for the other tabs ![](before/f19-mycafe-equipment.png); Rewards cards touch the panel's top border on
  568 x 320; Inventory's right column (count, arrows, Sticker book) doesn't line up with the tiles' rows.
- **Shop studio** (studio colours, claude/mycafe-tidy): chip row slides off the panels like 8 (its chips come from
  the boutique's row helper, so fix 8 moves them too; nothing in `u_studio.js` changed).
- **Chefs screen** (claude/chef-wardrobe): fine at all three sizes.
- **Leaderboard YOUR CHEF name button**: being removed; not looked at.
- **What's new**: the card showed no items in the shots (the list is filled at release); not touched.

## New lint rules

`layout-lint.mjs` measures the drawn buttons (`button()`, `offPill()`) on every menu: one height per row and per
column of one width, even gaps in a row of three or more, nothing poking out of the panel it sits on, and a row of
three or more centred over the panels under it. Run on the build before this audit it finds the Goals heights, the
leaderboard's Next and tabs and the Decor collections chips; on this build it passes. It also measures the five
screens of finding 1, a leaderboard page with scores and the Family key page now.

## Not a bug (found while looking)

- The HTML cards looked 30 px off-centre on the iPhone at first: headless Chromium has no `env(safe-area-inset-*)`.
  On a phone the overlay's padding centres them. `audit-shots.mjs` now gives the overlays the same insets.
- Confetti and a stray level card in early shots came from the previous shot; the script clears them now.

## Tests on this branch

Pass: layout-lint (iPhone, iPad, 568x320, plus the chef-level matrix), mode-locks, progression, goals, new-year,
accounts, savesync, leaderboard, audit7, kitchen-style, knockout, advent, album, boutique.
After merging claude/stoic-johnson-ab6mit (the finished My Café tidy) `navigation.mjs` and `my-cafe.mjs` pass too;
on c359b44 alone they had failed, looking for My Café taps the tidy had renamed.
