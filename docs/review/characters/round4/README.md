# Characters, round 4: little full bodies (mockups)

Jared, asked what was off with the looks so far, picked "just round balls", "don't match the kitchen" and "too babyish". He wants **little full bodies**: cute animals with a real little body, arms and legs, standing at the counter in outfits, like small plush toys. The manager turned that into two Figma concept sheets (`docs/review/figma-characters` on `claude/stoic-johnson-ab6mit`, commit e047a45). Round 4 draws them in canvas as closely as canvas allows.

There are three proportions: `?chars=b1` (plush), `?chars=b2` (storybook) and `?chars=b3` (in between, the closest to the sheets).

**Mockups only:** without `?chars=` the game is unchanged. The earlier round 4 tries are still there behind `?chars=p1|p2` (painted heads with paws, painted chibis); their pictures are in git at 670684f.

## The look
- **Body:**
  - About two heads tall (the sheets' figures measure about 2, though their notes say 2.5).
  - A real torso, short rounded arms with mitten hands, and short legs with rounded brown shoes.
  - The frog wears yellow boots; the penguin has orange feet.
  - A soft shadow under the feet.
  - Ears and tails sized to the animal: the fox's bushy tail with a white tip, the tabby's striped tail, the bunny's puff, Biscuit's little tail.
- **Faces:**
  - Snouts and muzzles: the bear's and Biscuit's muzzles, the cat's white muzzle and pink nose, the fox's white cheeks.
  - Beaks for the chick and penguin, and a wide mouth for the frog.
  - Tiny brows, big glossy brown eyes with one big highlight and a small one, and rosy cheeks.
  - Each silhouette is its own: tall ears, round ears, pointed ears, a spiky mane, floppy ears, the frog's eye bumps, the cloud's puffs.
- **Painted like the kitchen:**
  - The props' soft 3D gradient fills, the jars' gloss band, and warm outlines in each part's own hue (never black).
  - A soft shade under the head on the torso, and fur strokes at the cheeks.
- **Chefs:**
  - A white jacket with two gold buttons.
  - A coloured neckerchief with a knot, and an apron with a pocket and ties, in the chef's apron colour (patterns too).
  - A tall toque, sized so the ears show beside it.
- **Customers:**
  - As on the sheet: the cat's striped sweater and satchel, the frog's raincoat with its hood and boots, the penguin's red scarf and book, the hedgehog's jacket and bag, Biscuit's blue bandana with a paw print, the cloud's cocoa held in both hands.
  - The others: a knitted vest for the bear, overalls for the panda, a pinafore for the bunny, a bow tie for the chick and a hoodie for the fox, in varied colours.
  - Today's accessories (bow, glasses, beanie, flower, headphones, the critic's beret, the star guest's crown) still go on the head. The scarf becomes a real neck scarf.
- **Poses by mood:**
  - happy: one arm waves (moving; still with Reduce motion)
  - wow: both arms up
  - upset: hands to the cheeks, with a tear
  - waiting: tapping together
  - eating: hands to the mouth
- **Where each layout shows:**
  - **At the counter** (kitchen guests): a bigger head and the upper body above the counter edge, with the hands resting on it. The counter hides the legs.
  - **Standing:** the chef picker, Save & Sync and anything that draws the chef with `dressedChef`, the title's walking guests, and Biscuit.
  - **From the waist up:** the chef in the title's door window, and small badges and avatars (r ≤ 30: the title's chef button, the clash avatars).
  - The chef page and wardrobe preview live on `claude/chef-wardrobe`; they draw through `dressedChef`, so they get the standing figure.

## Pictures
- `lineup-vs-figma-b1.png`, `-b2.png`, `-b3.png`: the concept sheets on the left, and the same chefs and customers drawn by the game on the right.
- `compare-cast.png`: today, b1, b2 and b3 (single sheets: `<v>-cast.png`). Each sheet has:
  - the chef, six customers in three moods, Biscuit and a chef in an outfit
  - a large size
  - "On the counter", showing the poses behind a counter edge
- `compare-screens.png`: the title, the bakery, a Food Street kitchen and the chef picker (iPhone); one row per option.
- `screens-b1.png`, `-b2.png`, `-b3.png`: the title and the bakery at 568x320 (top) and on iPad (bottom).
- `small-kitchen-crops.png`, `small-kitchen-street-crops.png`: the customers' strip at 568x320, one row per option. The eyes and moods read.
- `bakery-closeup.png`: the bakery counter on iPad next to the sprinkle jar, cherry bowl and oven: today, b1, b2, b3.
- `anchors-b3.png`: the anchor points drawn over a standing bunny and a bear at the counter.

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
- `CH_ANCHOR.body` holds the variant's shape (`shape`, `geo(kind)`, `at`).
- The figure is drawn from the same numbers, so the points always match it (see `anchors-b3.png`).
- `zs_wardrobe.js` uses its own `chefAnchors()` today. Switching it to `chAnchor()` lets an apron, coat, overalls or sweater wrap the torso instead of sitting under a ball.

## Speed
Each figure is drawn once into a cached picture, per kind, colour, accessory, outfit, mood, blink, layout, size, glance and screen density. The pictures live in round 4's fixed pool of 80 canvases, made the first time a character is drawn; old pictures are redrawn into recycled canvases. A frame copies one picture per character, applies breathing and squash, and draws only the waving arm live. Kitchens use no `shadowBlur` for them.

smooth.mjs, iPhone 14 Pro Max, per frame, shapes / gradients (today = this branch's default build):

| | title | bakery | Food Street | Team Cook | Kitchen Clash |
|---|---|---|---|---|---|
| today | 265 / 48 | 207 / 45 | 187 / 40 | 229 / 55 | 340 / 79 |
| b1, b2, b3 (each) | 157 / 14 | 174 / 30 | 154 / 29 | 165 / 28 | 250 / 49 |

- No new soft shadows, and no canvases made in steady frames.
- Paint p50 in the bakery is 20 to 21.5 ms against 23.3 ms today, measured on a busy machine.
- smooth.mjs still exits 1 on this branch because of the corner buttons' soft shadows (title 10, map 12, bakery 5), the same with the characters on or off. `claude/soft-shadow-cache` (b04c4d5) fixes that.

## Checks
- **kitchen-style with the switch off,** against the round 4 head (670684f):
  - 1000x625: all 13 kitchens identical.
  - 568x320: identical apart from `district5` and `district7`, which differ between two runs of the same build too.
- **With b1, b2 and b3 forced on:** kitchen-style passes its layout checks in all 13 shops at 1000x625. In all of them the figures sit under their order bubbles, clear of the patience rings and stations.
- **navigation** and **my-cafe** with b1 and with b3 forced on: pass, no page errors.

## Differences from the sheets that remain
- The sheets' chefs rest their hands on their hips. In the game a happy character waves, so the lineup shows waves.
- The sheets' heads are a touch bigger and their fur more textured.
- The frog's backpack and the hedgehog's bag badge are left out.
- The penguin's scarf is shorter.
