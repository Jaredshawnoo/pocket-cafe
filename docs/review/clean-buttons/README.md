# Clean buttons, icons and fonts: the directions (phase 1)

Jared: "Redesign the buttons to look better and cleaner", then "The icons and fonts as well." He picks the look. This folder shows three cleaner directions for the buttons and icons, and three candidate fonts, next to today's look. Nothing is the default yet. The game still looks exactly as it does today unless the address has `?btn=a|b|c` and/or `?font=nunito|baloo|quicksand` (both for testing only).

## How it works
One switch, `BTN_STYLE` in `src/b_core.js` (`now`, `a`, `b` or `c`). Each button kind draws itself from it, so no screen draws its own look:
- `button()` and its face, `btnFace()`, in `src/c_art.js`. This covers the title's four buttons, menu and card buttons, square card tiles, selected tabs and chips, picked difficulty, page arrows, grey (can't afford) buttons and Kids mode's giant buttons.
- `pill()` in `src/r_ui.js`: white tabs, title and coin pills, and the goal bar.
- `roundBtn()` and `roundLight()`: the round corner buttons (Back, Home, Street, sticker book, Shop, Pause, Hint) and the light ones (Settings, Leaderboard, Photo albums).
- `offPill()` (an unpicked difficulty) and `lockPlate()` (the grey plate on a locked card).
- Labels: `txt()` sends a white label with a coloured outline (every button label) to `btnLabel()`. A kitchen scene's own outlined text is left alone (`BTN_LBL`), so the kitchens don't change.

The button and pill sprite keys include the style, so the cache never mixes looks. No tap area or button centre moved. Text sizes are the same. A squashed button (menu buttons, the title's and Kids mode's big buttons) also gets a pressed-in face in A, B and C (`BTN_DOWN`). The game drawn with `now` is pixel-identical to the build before this change: all 11 screens below at iPhone and 568x320 match exactly.

## Icons
While a UI icon draws in A, B or C, `ICON_ON` is set (`iconic()` in `src/zp_icons.js` wraps coinIcon, starIcon, lockIcon, heartIcon, playIcon, retryIcon, mapIcon, bookIcon, homeIcon, shopIcon, cardIcon, trophyIcon, wifiIcon, shieldIcon, albumIcon, hangerIcon, showPlayIcon, cloudIcon, deviceIcon and boostIcon, and drawHud sets it for the corner buttons' glyphs: Back, Street, Pause, Hint, Settings). Then:
- Every stroke is at most `ICON_LW` (2.25 units). Near-black INK outlines become a tint of the fill, or of the button behind the icon (`ICON_TINT`), or a soft brown. The white "outlined line" glyphs (Back arrow, Home roof, bag handle, Retry, Wi-Fi) share one helper, `inkStroke()`, so their outline is the same 2.25 each side.
- `glow()` fills become a gentle top-to-bottom tint in A, a candy tint (lighter top) in B and flat colour in C. `gloss()` is a smaller highlight in A and B and none in C.
- Food, dish and kitchen pictures are never wrapped, and nothing changes inside a kitchen scene (`BTN_LBL`) or in `now`. The chef's critter on its corner button keeps its look.

The three directions differ only a little in icons (B's outline is a lighter tint and its fills are candy-lit; C has no highlight). That keeps one family under any button look.

## Fonts
Three rounded, kid-friendly fonts under the SIL Open Font License, from npm `@fontsource/*` 5.3.1, Latin subset (é included), embedded as base64 woff2 the same way as Fredoka. They are in `src/a_head.html`, in their own commit. `?font=` switches the canvas font (`FONT_NAME` in `src/c_art.js`); the parent screens' HTML stays Fredoka.

| Font | Weights embedded (used for the game's 500/600 and 700) | Bytes added to index.html | layout-lint (96 checks) |
|---|---|---|---|
| Fredoka (today) | 500, 600, 700 | (65,254 already there) | 0 problems |
| Nunito | 800 as 500/600, 900 as 700 | 44,536 | 3: "Pasta Palace" 10.9 px (Decor collections and Shop studio title, 568x320), "Keep going" 10.5 px (pause card, 568x320) |
| Baloo 2 | 600, 700 | 52,186 | 0 problems |
| Quicksand | 600, 700 | 41,598 | 3: "Pasta Palace" 10.7 px, "Keep going" 10.6 px (same places) |

The three problems are labels that `fittedLabel()` shrinks to fit their box because Nunito and Quicksand are wider than Fredoka. Nothing wraps to more than 2 lines and no text crosses a border in any font. All four fonts have page errors []. Quicksand is the lightest and thinnest on the screens; Baloo 2 is the closest to Fredoka's width and weight.

Found on the way and left as it is: on today's build the title's "Saved on this device" line first draws in the fallback system font, because only Fredoka 700 is loaded up front. Loading 500 and 600 too would fix it, but it would change today's pixels, so it isn't in this change. The candidate fonts load all their weights.

## The directions
- **A, Soft** (`a-*`): a flat colour with a gentle top-to-bottom tint, a thin 2-unit rim one shade darker, a slim 4-unit press base and a small soft shadow. No gloss. Labels are bold white with a soft shadow in the button's dark shade instead of a thick outline. White pills get a soft fill and a hairline edge, with no stitched line.
- **B, Candy** (`b-*`): a jelly button. A lighter top face sits over a darker 8-unit bottom lip, with no outline and one soft highlight across the top. Labels are white with a light outline in the button's own dark shade (thinner than today's, and one stroke). White pills are a white face on a cream lip.
- **C, Sticker** (`c-*`): a flat colour with a 3-unit white sticker border and a soft shadow. No gloss and no base. Labels are bold white with a small crisp drop in the button's dark shade. White pills are plain white stickers with a soft shadow.

In all three, each button keeps its colour meaning: green go, yellow buy, pink, purple, mint for tabs, grey when you can't afford it, and the difficulty colours.

## Pictures
- `icons-sheet.png`: today, A, B and C side by side (one per quarter). Each quarter is `<style>-icons.png`: every icon at 48 units and at 96 (twice the size), plus the round corner buttons drawn by the game's own `drawHud()`.
- `fonts-sheet.png`: title, Food Street, Shop (Kitchen), the results card and a kitchen HUD (rows) in Fredoka, Nunito, Baloo 2 and Quicksand (columns), all in direction C. Single pictures: `c-<font>-<screen>-iphone.png`.
- `<style>-<screen>-iphone.png`: iPhone 14 Pro Max, 932x430 with the notch and home-bar safe areas, taken at 2x and saved at 1 CSS px per pixel with 256 colours. `now-*` is today's look. The screens are title, play, food-street, map, mycafe-decor, shop-kitchen, results, pause, settings, kids-title and kitchen (mid-shift, with Pause, Hint and the goal bar).
- `<style>-sheet.png`: a close-up of every button kind in its normal, pressed (squashed) and disabled (grey) states.
- Made with `node tools/test/btn-shots.mjs index.html <out> now,a,b,c iphone` and `... c+nunito,c+baloo,c+quicksand iphone title,food-street,shop-kitchen,results,kitchen`, then `python3 tools/test/menu-png.py <out>`.

## Not covered yet (same in every style for now)
- Icons are not yet resized to one visual size in a 48-unit box; they keep today's sizes and centres. A few strokes set by hand rather than through `fs()`/`line()` (the trophy's handles) keep their width.
- Other kitchens (Food Street plaza, Online Clash, Snack Time) don't turn `BTN_LBL` off yet, so their HUD icons and any white outlined labels in them would follow the style. Phase 2 checks them with kitchen-style.
- Some custom-drawn chips and plates keep their look: the Shop's shop chips (Bakery, Pizza and so on), the map's level circles, My Café's spot tiles, the "Normal +25%" tag and the unlock badge. If a direction is chosen, phase 2 moves them onto the same helpers.

## Checks
- `layout-lint.mjs index.html`: 96 screen checks, 0 problems, page errors []. The fonts are in the table above.
- Today's look (`now`) is pixel-identical to the build before this change (afec817) on all 11 screens at iPhone and 568x320, with the new icon and font code in.
- `btn-shots.mjs`: page errors [] in every variant.
