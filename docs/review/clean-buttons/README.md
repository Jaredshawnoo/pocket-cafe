# Clean buttons: three directions (phase 1)

Jared: "Redesign the buttons to look better and cleaner." He picks the look. This folder shows three cleaner directions next to today's buttons. Nothing is the default yet: the game still draws today's buttons unless the address has `?btn=a`, `?btn=b` or `?btn=c` (for testing only).

## How it works
One switch, `BTN_STYLE` in `src/b_core.js` (`now`, `a`, `b` or `c`). Each button kind draws itself from it, so no screen draws its own look:
- `button()` and its face, `btnFace()`, in `src/c_art.js`. This covers the title's four buttons, menu and card buttons, square card tiles, selected tabs and chips, picked difficulty, page arrows, grey (can't afford) buttons and Kids mode's giant buttons.
- `pill()` in `src/r_ui.js`: white tabs, title and coin pills, and the goal bar.
- `roundBtn()` and `roundLight()`: the round corner buttons (Back, Home, Street, sticker book, Shop, Pause, Hint) and the light ones (Settings, Leaderboard, Photo albums).
- `offPill()` (an unpicked difficulty) and `lockPlate()` (the grey plate on a locked card).
- Labels: `txt()` sends a white label with a coloured outline (every button label) to `btnLabel()`. A kitchen scene's own outlined text is left alone (`BTN_LBL`), so the kitchens don't change.

The button and pill sprite keys include the style, so the cache never mixes looks. No tap area or button centre moved. Text sizes are the same. A squashed button (menu buttons, the title's and Kids mode's big buttons) also gets a pressed-in face in A, B and C (`BTN_DOWN`). The game drawn with `now` is pixel-identical to the build before this change: all 11 screens below at iPhone and 568x320 match exactly.

## The directions
- **A, Soft** (`a-*`): a flat colour with a gentle top-to-bottom tint, a thin 2-unit rim one shade darker, a slim 4-unit press base and a small soft shadow. No gloss. Labels are bold white with a soft shadow in the button's dark shade instead of a thick outline. White pills get a soft fill and a hairline edge, with no stitched line.
- **B, Candy** (`b-*`): a jelly button. A lighter top face sits over a darker 8-unit bottom lip, with no outline and one soft highlight across the top. Labels are white with a light outline in the button's own dark shade (thinner than today's, and one stroke). White pills are a white face on a cream lip.
- **C, Sticker** (`c-*`): a flat colour with a 3-unit white sticker border and a soft shadow. No gloss and no base. Labels are bold white with a small crisp drop in the button's dark shade. White pills are plain white stickers with a soft shadow.

In all three, each button keeps its colour meaning: green go, yellow buy, pink, purple, mint for tabs, grey when you can't afford it, and the difficulty colours.

## Pictures
- `<style>-<screen>-iphone.png`: iPhone 14 Pro Max, 932x430 with the notch and home-bar safe areas, taken at 2x and saved at 1 CSS px per pixel with 256 colours. `now-*` is today's look. The screens are title, play, food-street, map, mycafe-decor, shop-kitchen, results, pause, settings, kids-title and kitchen (mid-shift, with Pause, Hint and the goal bar).
- `<style>-sheet.png`: a close-up of every button kind in its normal, pressed (squashed) and disabled (grey) states.
- Made with `node tools/test/btn-shots.mjs index.html <out> now,a,b,c iphone`, then `python3 tools/test/menu-png.py <out>`.

## Not covered yet (same in every style for now)
- The icons inside the buttons keep their ink outlines (Back arrow, Home, Play triangle, map). They are pictures, not the button.
- Some custom-drawn chips and plates keep their look: the Shop's shop chips (Bakery, Pizza and so on), the map's level circles, My Café's spot tiles, the "Normal +25%" tag and the unlock badge. If a direction is chosen, phase 2 moves them onto the same helpers.

## Checks
- `layout-lint.mjs index.html`: 96 screen checks, 0 problems, page errors [].
- `btn-shots.mjs`: page errors [] in all four styles.
