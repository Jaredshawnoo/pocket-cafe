# Characters, round 4: painted, with paws and hands (mockups)

Jared on round 3: "The characters look cute but can we make them a little more detailed. Like cute hands and maybe match the style we use."

Rounds 2 and 3 used flat fills, so the characters looked like stickers on a richer kitchen. Round 4 paints them in the same hand as the kitchen props in the bakery reference (the sprinkle jar, cocoa dome, oven, cupcakes and order bubbles). It starts from A++'s heads, in two versions:

- **P1** (`?chars=p1`): A++ heads, painted, with mitten paws on the counter.
- **P2** (`?chars=p2`): C++ chibi bodies, painted, with arms and hands.

**Mockups only:** without `?chars=` the game is unchanged (kitchen-style matches the branch head pixel for pixel). Rounds 2 and 3 still work (`?chars=a|b|c|a1|a2|c1|c2`).

## The painting
- **Shading:**
  - Heads, bodies, ears and paws use the props' soft 3D fill: lit from the top left, warmer and a little darker at the bottom.
  - A warm shade low on the head and a faint rim light on the right.
  - The jars' gloss: a soft band at the top left and a small bright dot.
  - Each part keeps a warm outline in its own hue.
  - Round 3's markings are drawn on top (tabby stripes, the fox's bib, the panda's patches, the frog's spots and so on).
- **Detail:**
  - Fur strokes inside the head's edge at the cheeks and jaw.
  - Inner ears shaded with a gradient.
  - A nose with a highlight.
  - A richer iris, plum at the bottom and deep at the top, with round 3's shines.
  - Blush as a soft gradient.
  - The accessories (bow, scarf, glasses, beanie, toque, crown) keep their glossy fills, with the warm outline.
  - The panda's eye patches are a little bigger, so they still show around the white rims.
- **Paws and hands:** two round mitten paws, with toe beans on the back and a pad with toes on the palm. The chick and penguin get wings, and the cloud gets little puffs. They pose by mood:

  | mood | pose |
  |---|---|
  | happy, giggling | one paw waves (moves; still with Reduce motion) |
  | wow | both paws up, palms out |
  | upset | paws held to the face |
  | waiting | paws tapping together on the counter |
  | eating | paws lifted to the mouth (as today) |

  - P1's paws sit on the counter edge in the kitchen.
  - P2's hands are at the end of soft fur arms from the shoulders, so they also show on the title, the chef picker and so on.
  - The chef gets hands too: two mittens at the apron's sides. On the title, one of them holds a whisk up (the chef in the door window, and the "outfit" chef on the cast sheets, which are drawn while the title is the current screen).

## Pictures
- `compare-cast.png`: today (v0.82), A++ (round 3), P1 and P2, one cast sheet each (single sheets: `<v>-cast.png`).
  - Kitchen size and large size, as in round 3.
  - A new bottom row, "On the counter", shows the paws by mood behind a counter edge, as in a kitchen.
- `compare-screens.png`: the title, the bakery, a Food Street kitchen and the chef picker (iPhone 932x430); one row per option, in the same order.
- `small-kitchen-crops.png`, `small-kitchen-street-crops.png`: the customers' strip at 568x320, one row per option. The eyes and moods still read.
- `bakery-closeup.png`: the bakery counter on iPad (the sprinkle jar, cherry bowl, oven and first guest): today, P1, P2. It shows the painted characters next to the props.

## Speed
Each character is drawn once into a picture, per kind, colour, accessory, mood, blink, size, glance (left, ahead or right) and screen density. Breathing and squash are applied when the picture is copied; only P2's waving arm is drawn live. The pictures live in their own pool of 80 canvases, all made the first time a character is drawn. The oldest picture's canvas is reused for a new one, so characters never make a canvas during play, and their memory has a fixed cap. Kitchens use no `shadowBlur` for them.

smooth.mjs, iPhone 14 Pro Max, per frame (today = this branch's default build):

| | title shapes / gradients | bakery shapes / gradients | Food Street | Team Cook | Kitchen Clash | bakery paint p50 |
|---|---|---|---|---|---|---|
| today | 265 / 48 | 207 / 45 | 187 / 40 | 229 / 55 | 340 / 79 | 23.3 ms |
| P1 | 202 / 16 | 162 / 27 | 143 / 25 | 143 / 22 | 224 / 41 | 21.2 ms |
| P2 | 229 / 22 | 168 / 28 | 149 / 26 | 161 / 26 | 242 / 45 | 21.8 ms |

- Both options draw less than today's characters: fewer shapes, about 40% fewer gradients and no new soft shadows.
- No canvases are made in steady frames.
- The soft-shadow draws (title 10, map 12, transition 11, bakery 5) are the same with the characters on or off. They come from the corner buttons. `claude/soft-shadow-cache` fixes that and isn't merged into this branch.

## Anchor points (for the wardrobe)
- `CH_ANCHOR` holds the points. `chAnchor(kind, version)` (version 1 = P1, 2 = P2) gives them in units of the critter's `r`, measured from the centre passed to `drawCritter`, with y pointing down:
  - `head {x, y, rx, ry}`
  - `eyeY` and `eyeX` (each eye's offset from the middle)
  - `mouthY`
  - `hatTop`
  - `neck`
  - `shoulders` (P2 only)
  - `hands {rest, tap, wave, up, face}`, each as `[[left], [right]]`
- Each kind's own face placement (the frog's raised eyes and so on) is folded in.
- The paws and arms are drawn from the same table (`CH_HANDS`), so the points always match the picture.

## Checks
- **kitchen-style** at 1000x625 with `?chars=` off: all 13 kitchens identical to the branch head.
- **navigation** and **my-cafe** with P1 and with P2 forced on: all pass, no page errors.
