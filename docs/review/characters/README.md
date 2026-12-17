# Characters: three looks to match the new style (mockups)

**Round 2 is in `round2/`** (Jared: "look cuter and better"): the animals are redrawn, and `?chars=a|b|c` replaces the round-1 switch below. These round-1 pictures stay for the record.

Jared: "Update the characters too, they have to match our style now." The UI is now Soft buttons and simple flat glyphs. These are three directions for the characters: the chef animals, the customers, Biscuit the title puppy and the pets. **Mockups only: the game doesn't change.** Without `?chars=1|2|3` the build is pixel-identical to the working branch (kitchen-style below).

## The directions
All three keep each character's own drawing code (`drawCritter`, `drawFace`, `drawPaws`, `drawPuppy`, `drawPet`, `dressedChef`), its shapes, colours, moods and accessories. While a character draws, `CHAR_ON` is set and the shared helpers draw it differently (`src/zr_chars.js`, with small hooks in `fs()`, `line()`, `glow()`, `gloss()` and `drawCritter`'s body in `src/c_art.js`). So the chosen one drops straight in.
- **1 · Flat soft** (`1-*`): flat fills (no gradient shading), a thin outline tinted from each fill (about 2.8% of the body's size), one soft highlight, simple dot eyes with one shine, thin brows and mouth, a light flat blush. Closest to the D icons.
- **2 · Soft outline** (`2-*`): a warmer, slightly thicker outline (each fill's own shade mixed with warm brown, never the old dark brown), flat fills with one gentle shade at the bottom, and bigger, simpler eyes with two shines.
- **3 · Rounded sticker** (`3-*`): style 1 inside a white sticker border (the character's silhouette grown by about 9% of its size) with a soft drop shadow, like the icon sheet's A row. The paws on the counter get their own small stickers.

Today's look (`now-*`) has thick dark outlines, gradient shading, gloss, gradient eyes and a heavy radial blush.

## Pictures (iPhone 932x430, deviceScaleFactor 2)
- `compare-cast.png`: the four cast sheets one above the other, today then 1, 2, 3.
- `compare-screens.png`: title, bakery kitchen, a Food Street kitchen and the chef picker; one row each for today, 1, 2, 3.
- `<v>-cast.png` (`now`, `1`, `2`, `3`): the sample cast, drawn by the game's own functions:
  - **Kitchen size**: the chef bunny (with its toque), six customers (panda, bear, chick, cat, fox, cloud) each happy / waiting / upset, Biscuit, and a chef in a wardrobe outfit (toque and striped apron).
  - **Large size**: the same with frog, penguin and a pet added.
- `<v>-<screen>-iphone.png`: `title` (the chef button, the walkers and Biscuit), `kitchen` (the bakery with customers and paws on the counter), `kitchen-street` (a Food Street kitchen) and `chef-picker`.

## Kitchens (bakery reference)
`kitchen-style.mjs` at 1000x625 and 568x320 (26 kitchens each, 52 pictures):
- **Switch off**: this branch with no `?chars=` matches the working branch head (a9458c6) everywhere, except `district5` at 568x320.
- **Each style with the characters hidden**: style 1, 2 or 3 forced on, and the character functions drawing nothing. It matches the working branch with the characters hidden everywhere, except `district3` and `district7` at 568x320.
- Those district kitchens vary run to run on the same build (seen in every earlier pass), so in the mockups only the characters change; nothing else in a kitchen moved.

## How to see them
Add `?chars=1`, `?chars=2` or `?chars=3` to the game's address. Made with `node tools/test/char-shots.mjs index.html <out>` (the cast sheets) and `node tools/test/btn-shots.mjs index.html <out> "now:,1:chars=1,2:chars=2,3:chars=3" iphone title,kitchen,kitchen-street,chef-picker`, then `python3 tools/test/menu-png.py <out>`. When one is picked, its hooks become the only look and `?chars=` goes.
