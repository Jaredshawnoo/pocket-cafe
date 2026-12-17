# Characters, round 4: little full bodies (mockups)

Jared, asked what was off with the looks so far, picked "just round balls", "don't match the kitchen" and "too babyish". He wants **little full bodies**: cute animals with a real little body, arms and legs, standing at the counter in outfits, like small plush toys. The manager turned that into two Figma concept sheets (`docs/review/figma-characters` on `claude/stoic-johnson-ab6mit`, commit e047a45). Round 4 draws them in canvas, fitted to the sheets by drawing over them at 30% (`tools/test/char-overlay.mjs`).

There is one version, `?chars=b3`. Earlier tries are in git history: b1/b2 at 0bf96dd, and the P1/P2 painted heads at 670684f.

**Mockups only:** without `?chars=` the game is unchanged.

## The look (measured from the sheets)
- **Head:**
  - A matte bun, about 1.2 times wider than tall and about 46% of the figure's height.
  - Domed on top and fullest at the cheeks.
  - The ears are set into the outline.
- **Fur:**
  - Matte: a soft radial, light at the top left with a warm darker rim at the bottom, a crown tuft and cheek strokes.
  - No gloss on fur. Gloss is only on the eyes, nose, buttons and shoes.
- **Outlines:** thin, in a warm brown of each part's own hue.
- **Faces:**
  - Eyes about 17% of the head's width each, their centres about 40% of the head's width apart, about 52–55% down the head.
  - A dark upper lid line, one big highlight and a tiny one.
  - Short soft brows, and blush just outside and below the eyes.
  - Cream muzzles on the bear, cat and Biscuit; the fox's white face mask; the bunny's white cheeks; the panda's tilted teardrop patches.
  - Beaks for the chick and penguin.
  - The frog's big eye bumps on top, with an open smile.
- **Body:**
  - A chubby pear, hips wider than shoulders, with the head over the shoulders (no neck).
  - Short tapered arms with round mittens.
  - Short legs and rounded brown shoes, with a soft shadow under the feet.
- **Chefs:**
  - A cream-white jacket shading to a cool grey-blue, with a fold line and its own cloth edge, and two gold buttons.
  - A neckerchief knot with two tails.
  - An apron on the lower half with a pocket and a side tie.
  - A toque with a puffy top and a band.
- **Customers, as on the sheet:**
  - the tabby's striped sweater and satchel
  - the frog's raincoat, boots and backpack
  - the penguin's long red scarf and book
  - the hedgehog's jacket and bag, with a cream face and spines round the back and top
  - Biscuit's bandana
  - the lumpy cloud holding its cocoa
  - Not on the sheets: a vest for the bear, overalls for the panda, a pinafore for the bunny, a bow tie for the chick and a hoodie for the fox.
  - Today's head accessories still fit, and the scarf becomes a real neck scarf.
- **Poses:**
  - standing at rest: hands on the hips, elbows out
  - happy: a wave
  - wow: both arms up
  - upset: hands to the cheeks, with a tear
  - waiting: tapping
  - eating: hands to the mouth
- **Layouts:**
  - **Kitchen guests** stand behind the counter, showing the upper body with the hands on the counter edge.
  - **Standing full-length:** the chef picker, Save & Sync and everything else drawn through `dressedChef` (so the chef page and wardrobe preview on `claude/chef-wardrobe` too), the title's walking guests, and Biscuit.
  - **From the waist up:** the title's door-window chef, and small badges and avatars (r ≤ 30).

## Pictures
- `lineup-vs-figma-b3.png`: for each sheet, three panels:
  1. the concept
  2. the game's drawing at the same positions and figure height
  3. the drawing over the concept at 30%
- `compare-cast.png`: today and b3 (single sheets: `now-cast.png`, `b3-cast.png`). Each has:
  - the chef, six customers in three moods, Biscuit and a chef in an outfit
  - a large size
  - "On the counter", showing the poses behind a counter edge
- `compare-screens.png`: the title, the bakery, a Food Street kitchen and the chef picker (iPhone), today and b3.
- `screens-b3.png`: the title and the bakery at 568x320 (top) and on iPad (bottom).
- `small-kitchen-crops.png`, `small-kitchen-street-crops.png`: the customers' strip at 568x320. The eyes and moods read.
- `bakery-closeup.png`: the bakery counter on iPad next to the sprinkle jar, cherry bowl and oven, today and b3.
- `anchors-b3.png`: the anchor points over a standing bunny and a bear at the counter.

## Anchors (for the wardrobe on claude/chef-wardrobe)
- `chAnchor(kind, 'stand' | 'counter')` gives each point in units of `r`, from the point passed to `drawCritter` (y down):
  - `head {x, y, r, rx}`
  - `eyeY`, `eyeX`
  - `cheek {dx, y}`
  - `mouthY`
  - `hatTop`
  - `neck {y, w}`
  - `shoulders [[l], [r]]`
  - `torso {x, y, w, h}`: the chest box an outfit wraps; at the counter its lower part is behind the counter
  - `waist`: where an apron ties
  - `hands [[l], [r]]`: resting
  - `feet [[l], [r]]`: standing only
- `CH_ANCHOR.body` holds the shape.
- The figure is drawn from the same numbers, so the points always match.
- `zs_wardrobe.js` uses its own `chefAnchors()` today. Switching it to `chAnchor()` lets an apron, coat, overalls or sweater wrap the torso.

## Speed
Each figure is drawn once into a cached picture, per kind, colour, accessory, outfit, mood, blink, layout, size, glance and screen density. The pictures live in a fixed pool of 80 canvases, made the first time a character is drawn. A frame copies one picture per character, applies breathing and squash, and draws only the waving arm live. Kitchens use no `shadowBlur` for them. The smooth.mjs numbers are below under Checks.

## Checks
**smooth.mjs** with b3 forced on, iPhone 14 Pro Max, per frame, shapes / gradients (today = this branch's default build, from earlier runs on the same machine):

| | title | bakery | Food Street | Team Cook | Kitchen Clash |
|---|---|---|---|---|---|
| today | 265 / 48 | 207 / 45 | 187 / 40 | 229 / 55 | 340 / 79 |
| b3 | 153 / 14 | 172 / 30 | 152 / 29 | 163 / 28 | 248 / 49 |

- No new soft shadows, and no canvases made in steady frames.
- Paint p50 in the bakery: 17.5 ms (23.3 ms today).
- smooth.mjs still exits 1 on this branch, with the characters on or off, because of the corner buttons' soft shadows (title 10, map 12, bakery 5). `claude/soft-shadow-cache` (b04c4d5) fixes that.

**kitchen-style:**
- With the switch off, at 1000x625: all 13 kitchens are identical to the round 4 head (670684f).
- With b3 forced on, at 1000x625 and 568x320: the layout checks pass in all 13 shops. The figures sit under their order bubbles, clear of the patience rings and stations.

**navigation** and **my-cafe** with b3 forced on: pass, no page errors.

## Differences from the sheets that remain
- The cloud's white arms barely show against its white body.
- The fur has less texture than the paintings.
- Biscuit's ears are shorter.
- The bunny and fox have no eyelashes.
- In the game a happy character waves where the sheet's chefs pose.
