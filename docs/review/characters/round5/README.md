# Characters, round 5: the Figma pictures in the game (`?chars=pic`)

Jared compared the drawn full bodies (round 4, b3) with the Figma pictures pasted into the game and said the pictures "look way better". So the characters are now the pictures themselves. This replaces the earlier brief line "our own art only: no image files": Jared made the call. The characters follow the food's path (Figma pictures embedded in the build since v0.30); see STYLE-GUIDE, "Character pictures".
- `src/art/characters`: cut-out WebP, from `claude/stoic-johnson-ab6mit` (ac5459a), merged into this branch.
- What's there: 10 chefs; 10 customer kinds, each happy, waiting and upset; and Biscuit.

**Now the default (approved Dec 17):** the switch and the old drawing code (rounds 2–4 and the original drawn critters) are gone, and the second fur colour is dropped. The `?chars=` links and screenshots below record the review.

## How it's built
- `build.py` runs `tools/charpics.py` whenever a picture is newer than `src/o_charpics.js`, and builds that file into the game. Everything stays offline inside `index.html`: no network, no separate files.
  - **Size:** each picture is resized (chefs 420 px tall, customers 360, Biscuit 300) and saved as WebP q80 in base64.
  - **Head anchors:** each picture's head was measured by hand on a 10% grid. The table `HEAD` in `tools/charpics.py` gives the head's centre, width, top (under ears and hat), eye line and chin, plus the bottom of the shoes. `anchors-pictures.jpg` shows them over every picture.
- **index.html size,** on the v0.86 working branch (aaa98ec): 5,955,713 bytes before, 6,949,328 after: **+993,615 bytes** (0.99 MB). Of that, the pictures are 0.89 MB; the rest is this branch's character code from rounds 2–5, which goes when the old drawing is removed. They're sharp on an iPhone 14 Pro Max at 3×; a kitchen guest is drawn at about the picture's own pixel size there.
- **`drawCritter` with `?chars=pic` picks the picture:**
  - chefs (the toque, `dressedChef`, the player's chef): `chef-<kind>`
  - happy, giggle, wow and silly: `<kind>-happy`
  - waiting and eating: `<kind>-wait`
  - upset: `<kind>-upset`
  - Biscuit: `biscuit`
- **Three layouts:**
  - **At the counter (kitchen guests):** the head at about today's size, the chest above the counter edge, the rest hidden behind it. The old counter paws are gone.
  - **Standing:** chef cards, the chef picker, Pick your face, the title's walkers, Save & Sync. The whole figure fills the old box, from the top of the head at y − r to the feet at y + 1.45r.
  - **Head and shoulders:** small badges and avatars (r ≤ 30): the title's chef button, the clash and team avatars, the level card row, stickers.
  - The title's door-window chef shows from the waist up.
- **Motion:** each picture is drawn once per size into the fixed pool of canvases (never resized every frame). A frame copies it with breathing, a small sway, the critter's squash and stretch (`sq`), and a little bounce when the mood changes. Hop and bob come from the callers as before. The pictures have their own soft shadow under the feet.
- **On top:** the food critic's beret and monocle and the star guest's crown, at the measured head. Twins, eating crumbs and hearts are drawn by the kitchen as before.

## Choices to look at
- **Colours** (`fur-colour-dropped-vs-tint.jpg`): each picture has one look, so the second colour per kind (`KINDS` cols) can't show as it did.
  - **Dropped** (the default): both colours of a kind look the same, so two chefs of the same kind look the same.
  - **A gentle tint** (`?chars=pic&tint=1`): a wash of the second colour, baked into the picture once with the canvas `color` blend (which works on older iPads, unlike canvas filters). It tints the clothes as well as the fur: the frog's raincoat, the fox's hoodie and the chick's sweater go muddy, and the grey tabby turns brownish.
  - My recommendation: drop it.
- **Accessories:** the customers' small accessories (bow, glasses, beanie, flower, headphones, scarf) and the seasonal hats (Santa hats in December, Team Cook shows it) aren't drawn on the pictures, since the pictures have their own outfits. Hats could go back on at the head anchors if you want them.
- **Wardrobe (`claude/chef-wardrobe`):**
  - **Can sit on the pictures at the head anchors** (`chPicHead(c, x, y, r)` gives head centre, width, top, eye line, chin and feet in stage units): hats, face pieces and blush.
  - **Neck pieces** can sit at the chin.
  - **Can't fit a picture:** the outfits (apron, striped, dotty, heart, picnic and star aprons, sweater, overalls, chef coat), the fabric colours and the fur colours. Each picture already wears its own clothes and fur. These should show only as a badge on the chef card, or be hidden.
  - **Held items** (whisk, spoon, lollipop, flower, balloon) can't go in the picture's hands, which sit in different places in each pose. They could show beside the chef on the card.

## Pictures
- **iPhone 14 Pro Max (932×430 at 3×, full resolution):** `pic-<screen>-iphone14promax.jpg` for each of:
  - the title
  - the chef picker
  - Pick your face
  - the bakery with three guests: happy, waiting, upset (`kitchen-moods`)
  - a Food Street kitchen
  - Team Cook
  - the Knockout lobby
- **Today and the pictures, side by side, for the same screens:**
  - `compare-iphone3.jpg`
  - `compare-small.jpg` (568×320)
  - `compare-ipad.jpg`
- `kitchens-13-shops.jpg`: all 13 kitchens at 1000×625 with the pictures.
- `anchors-pictures.jpg`: every picture with its measured head box and eye line.

## Checks
- **smooth.mjs** passes on both builds. iPhone, per frame, shapes / gradients, today → pictures:

  | screen | today | pictures |
  |---|---|---|
  | title | 264 / 45 | 119 / 3 |
  | transition | 263 / 23 | 206 / 5 |
  | bakery | 201 / 43 | 149 / 23 |
  | Food Street | 181 / 38 | 129 / 21 |
  | Team Cook | 226 / 54 | 140 / 21 |
  | Kitchen Clash | 340 / 79 | 224 / 41 |
  | Online Clash | 218 / 54 | 132 / 21 |

  - Bakery paint p50: 19.6 ms vs 21.2 ms.
  - No new soft shadows, and no canvases made in steady frames.
- **kitchen-style with the pictures on:** passes in all 13 shops at 1000×625, 568×320 and 844×390 left-handed. The guests stay clear of order bubbles, patience rings and stations. Tall bunny ears tuck behind the order bubbles, which draw on top.
- **kitchen-style with the switch off:** all 13 kitchens at 1000×625 identical to the v0.86 working branch (aaa98ec).
- **layout-lint:** with the pictures on, the switch off and aaa98ec, all exit 0 with the same output.
- **navigation** and **my-cafe** with the pictures on: pass, no page errors.
