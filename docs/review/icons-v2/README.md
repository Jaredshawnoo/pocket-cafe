# Icons v2: four directions (mockups)

**Jared picked D · Simple glyphs.** It is built in as the only icon style, and the `?icons=` switch and the A/B/C painters are gone: see `final/`. The pictures below were made while the switch existed.

Jared, after seeing the v0.81 icons in the game: "Redesign the icons as I don't like the looks of them." He didn't say what he dislikes, so these are four clearly different directions to choose from. **Mockups only: the game doesn't change.** Without `?icons=a|b|c|d` in the address the build is pixel-identical to the shipped working branch (title, Food Street, results, kitchen, pause and map compared). Fredoka and the Soft button shapes stay; only the icons change.

## The directions
All four share one geometry per icon, drawn in canvas code in a 48-unit box (`ICON2` in `src/zq_icons2.js`). Only the painting differs (`icon2Paint()`), so the chosen one drops straight into `zp_icons.js`. There are no image files and no outside icon sets.
- **A · Sticker** (`a-*`): solid flat shapes in bright colours with no outline, a white sticker border with a soft shadow, and one small shine. Cute and simple.
- **B · Bold cartoon** (`b-*`): thick dark outlines (INK) round chunky shapes in stronger colours, dark lines on the details too, and a shine. A cleaner, rounder take on the pre-v0.81 look, like a polished mobile cooking game.
- **C · Glossy candy** (`c-*`): rich top-to-bottom gradients, a soft darker rim, a strong glossy shine across the top and a soft shadow underneath, so they look 3D and squishy.
- **D · Simple glyphs** (`d-*`): one-colour rounded symbols, like a phone's system icons. They are white on a coloured button and soft brown elsewhere (and on the light Settings and Leaderboard buttons), with details cut out in the button's colour. Coin, star, heart and trophy keep their colour.

The set: coin, star, star off, lock, heart, trophy, map, book, home, shop, play, retry, Wi-Fi, cloud, house, shield, album, hanger, pause, back, hint (bulb), settings (gear) and new chef (plus), plus the Street shopfront for the map's corner button.

## Pictures (iPhone 932x430, deviceScaleFactor 2, saved at 1 CSS px per pixel)
- `compare-icons.png`: the side-by-side sheet, today's v0.81 icons then A, B, C and D.
- `compare-screens.png`: title, Food Street, the results card and the kitchen HUD, one row each for v0.81, A, B, C and D.
- `<v>-icons.png` (`v081`, `a`, `b`, `c`, `d`): every icon at 48 units on the menu background, at 48 on Soft round buttons (tinted by the button, as in the game), and at 96. Below them are the corner buttons drawn by the game's own `drawHud()`: Back, Home, Street, sticker book, Shop, Pause, Hint, chef with the new-chef badge, Retry, Settings and Leaderboard. White icons are meant for buttons, so they are faint on the plain background in A and C.
- `<v>-<screen>-iphone.png`:
  - `title`: the 4 big buttons, the corner buttons and the sync cloud.
  - `food-street`: Home, coins, sticker book, Shop, the Challenge chips, stars and locks.
  - `results`: stars, coins and the Map / Get it / Again / Next shift tiles.
  - `kitchen`: the HUD (Pause, Hint, goal bar coin and stars).
  - `pause`: the pause card.
  - `map`: Street, the coin pill, level locks, sticker book and Shop.

## How it's wired (for the mockups)
- `src/zq_icons2.js` reads `?icons=`. Only then does it replace the icon functions (coinIcon, starIcon, lockIcon, heartIcon, trophyIcon, mapIcon, bookIcon, homeIcon, shopIcon, playIcon, retryIcon, wifiIcon, cloudIcon, deviceIcon, shieldIcon, albumIcon, hangerIcon, navCloud) and the button glyphs (`GLYPHS`) with the new ones. They keep their signatures.
- Inside a kitchen scene (`BTN_LBL` off) the old functions draw, so kitchen art is untouched in every direction.
- `src/e_screens.js` has one line for the chef button's new-chef badge.
- Made with `node tools/test/icon-shots.mjs index.html <out>` (the icon sheets) and `node tools/test/btn-shots.mjs index.html <out> "v081:,a:icons=a,b:icons=b,c:icons=c,d:icons=d" iphone title,food-street,results,kitchen,pause,map`, then `python3 tools/test/menu-png.py <out>`.

When one is picked, its painter and the geometry move into `zp_icons.js` as the only look, and `?icons=` goes. The kitchen-style, menu-shots and layout-lint checks then run as in the clean-buttons pass.
