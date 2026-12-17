# Figma character concepts (Dec 17 2026)

Made in Figma ("Pocket Café characters": https://www.figma.com/design/9Ri0SmXuKzaQDY6TQT8e1y) from Jared's notes on the old look: "just round balls, don't match the kitchen, too babyish", so the direction is little full bodies.

- `a-chefs.png`: the chefs. Bunny, panda, bear, chick and fox in white jackets with a colored neckerchief and apron.
- `b-customers.png`: the customers. Tabby cat, frog, penguin, hedgehog, Biscuit the puppy and the cloud.

What to keep when drawing them in canvas:
- About 2.5 heads tall.
- Small rounded arms with mitten hands; short legs with rounded brown shoes.
- Real snouts and muzzles, tiny brows, big glossy eyes with one highlight, rosy cheeks.
- Painted soft shading: gradient fills, a gloss on top, warm same-hue outlines (never black), and a soft shadow under the feet.

These are concept pictures only. The game still draws its characters in canvas code, with no images.

## The cast as pictures (Jared, Dec 17: the code-drawn versions "look kind of ugly"; the Figma pictures in the game "look way better")

- `sheets/`: the Figma sheets. `chefs2` has the cat, frog, penguin, hedgehog and cloud chefs; each animal's sheet shows it happy, waiting and upset as a customer.
- `src/art/characters/`: every character cut out, as see-through WebP, ready to build into the game:
  - `chef-<kind>`: the 10 chefs
  - `<kind>-happy|wait|upset`: the 10 customers in three moods
  - `chefb-<kind>`: the 10 chefs without the chef hat (jacket, neckerchief and apron), for a chef wearing another hat or none
  - `biscuit`: the puppy
- `full-cast.jpg`: all of them on one page.
