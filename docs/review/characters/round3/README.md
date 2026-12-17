# Characters, round 3: more detail (mockups)

Jared on round 2: "Maybe a little more detailed?" Round 3 keeps round 2's cute proportions, moods and thin warm outline and adds detail. It is based on **A · Sparkly** and **C · Chibi**, each at two levels: **A+ / A++** and **C+ / C++** (`?chars=a1`, `a2`, `c1`, `c2`; round 2's `?chars=a|b|c` still work). **Mockups only: the game doesn't change** without `?chars=`.

## What the detail adds
All of it is flat layers: no `shadowBlur`, no gradient objects and no dark-brown or black outlines.
- **Eyes**: a two-tone iris (darker at the top), the big and small shines, lashes at the outer corner when upset or surprised. ++ adds a faint rose ring in the iris.
- **Shading**: the soft shade under the head, a faint rim light on the right side and a tiny glossy dot by the highlight. ++ adds a second, deeper tone low on the head. The chibi bodies get a soft shade where the head meets them.
- **Fur and markings**:
  - small tufts on the head (bear, bunny, fox, hedgehog, Biscuit); cheek tufts at ++ (bear, fox)
  - the cat's tabby stripes, with cheek stripes at ++
  - the fox's dark ear tips and white chest bib (chibi)
  - the bear's light muzzle and belly patch (chibi)
  - the panda's eye patches as soft teardrops with their tips drooping outward (gentle, never cross)
  - the chick's feather tuft and little wings
  - the bunny's inner ears shaded pink and a round tail (chibi)
  - the frog's cheek spots
  - the penguin's white tummy with a soft edge (chibi)
  - the cloud's inner puffs with a gentle shade
  - spike lines on the hedgehog at ++
- **Little extras**: a tooth when giggling, and the tear when upset. At ++, two sparkles when happy (still when Reduce motion is on) and a sweat drop when upset.
- **The chef's toque**: fold lines and a stitched band. **The apron**: a fold line and a stitched hem.

## Pictures (iPhone 932x430, deviceScaleFactor 2)
- `compare-cast.png`: today (v0.82), round 2 A, then A+, A++, C+, C++, one cast sheet each. Kitchen size: the chef bunny; panda, bear, chick, cat, fox and cloud happy / waiting / upset; Biscuit; a chef in an outfit. Large size adds frog, penguin and a pet. Single sheets: `<v>-cast.png`.
- `compare-screens.png`: title, bakery, a Food Street kitchen and the chef picker; one row per option, in the same order.
- `small-kitchen-crops.png`, `small-kitchen-street-crops.png`: the customers' strip of each kitchen at 568x320, one row per option. The eyes and moods still read at A++ and C++.

## Checks
- **kitchen-style** (1000x625 and 568x320, 52 pictures each run):
  - Switch off: the build matches the working branch head everywhere except `district3` at 568x320.
  - A++ or C++ forced on with the characters hidden: matches the working branch with the characters hidden everywhere except `district3`/`district7` at 568x320.
  - Those vary run to run on the same build, so only the characters change.
- **smooth.mjs** with each option forced on (iPhone 14 Pro Max):

  | | soft shadows (bakery) | gradients (bakery) | shapes (bakery) | shapes (title) |
  |---|---|---|---|---|
  | default | 5 | 45 | 207 | 265 |
  | round 2 A | 5 | 25 | 208 | 235 |
  | A++ | 5 | 25 | 222 | 269 |
  | C++ | 5 | 25 | 244 | 312 |

  - The characters add no soft shadows, use fewer gradients than today's, and add at most 37 shapes a frame (C++ in the bakery).
  - **smooth.mjs fails on the default build too**, and the characters don't cause it: title 10, map 12 and transition 11 soft-shadow draws a frame (budget 0), and bakery, Solid Gold and Northern Lights 5 (budget 4). With `?chars=` off this build draws as the working branch does, so this already happens there. It is reported separately.
- Sprites: like today's characters, they're drawn each frame (they breathe, blink and look round), and none of the new detail makes a canvas.
