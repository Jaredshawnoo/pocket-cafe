# Illustrated Town food

The built-in imagegen tool produced the first four transparent sheets using the existing Pocket Cafe game artwork as the style reference. The reference showed the donut, cone, sundae, cocoa, mushroom basket, meatball pan, cherries, egg basket, cookie, taco, bun basket and pasta bowl from `src/o_artdata.js`.

The game uses 76 WebP sprites for dishes and ingredients in `src/town_food.js` and 40 complete shelf illustrations in `src/town_supplies.js`. The game loads them through `src/q_art.js` with the Food Street art. `src/town_art.js` supplies the canvas fallback and the appliances. Use `src/town_kitchen.js` for ingredient placement and Quick mode, and `src/z_district.js` for Kitchen mode.

## Sprite index

Rows are listed from top to bottom. Each number is the suffix of a `town` key. A dash indicates an unused illustration. The first 48 menu slots include shared pictures for the cone, rice, plain ring, carrot and bakery milk. Keep the aliases in `townPicture` in sync.

| Sheet | Row 1 | Row 2 | Row 3 | Row 4 |
| --- | --- | --- | --- | --- |
| Bases | 48 49 50 51 52 | 53 54 55 56 57 | 58 34 60 61 62 | 7 8 9 76 11 |
| Sweet and sushi | 0 1 2 3 4 5 | 12 13 14 15 16 17 | 19 20 21 22 23 10 | 31 32 33 35 - - |
| Savoury | 25 26 27 28 29 36 | 37 38 39 41 43 44 | 45 46 47 42 77 78 | - - - - - 63 |
| Prepared cuts | 19 20 21 22 | 23 26 27 29 | 28 37 38 39 | 41 - 81 - |

The prepared cuts replace 13 of the original pictures. The additional sheet below supplies individual bites. A shelf, ticket and cooked dish share the recipe ID. For example, 26 shows a full bowl on the shelf, a few carrot sticks on the ticket and a single baton (86) in a stir-fry.

## Generation prompts

The first three calls used the shared instruction followed by one sheet description.

### Shared instruction

Use the uploaded Pocket Cafe game icons as a STYLE REFERENCE. Make a new transparent landscape game sprite atlas, 3:2 aspect ratio. Match the style of that exact children's game. Big bold playful plump shapes, thick uniform dark warm chocolate outlines, a few thinner warm inner marks, warm saturated colors, gentle shaded cartoon volume, soft handpainted highlights and little clean white gloss dabs. Slightly elevated front view. Extremely readable silhouettes even at 40px. Simple and sweet, no 3D rendering, no photographic texture. Each isolated sprite fills about 80% of an identical cell, precisely centered with generous transparent margins all around. Absolutely no text, faces, white stickers, grids, shadows on ground, or backgrounds. Arrange in strict equal rows and columns without visible grid lines. No plates or props unless specified.

### Sheet 1

Exactly 20 standalone game sprites, FIVE columns by FOUR rows. Count five per row.

Row 1: one upright cylinder maki sushi roll with ONLY glossy black nori and plain white rice top with a tiny empty dimple for filling; an empty golden waffle ice cream cone with a visible round opening and pointed bottom; stack of three plump golden fluffy pancakes plain WITHOUT syrup or butter; two stacked plain round Belgian waffles; pink smoothie in a clear cup with domed lid and a pink striped straw.

Row 2: red ceramic bowl overflowing with plain golden curly stir fry noodles with no toppings; same red bowl full of white rice; plain round unglazed donut ring; round bamboo steamer basket EMPTY open top no lid with woven base inside; one plump white crescent shaped pleated Asian steamed dumpling with six distinct pinches, warm cream folds.

Row 3: single flat round dough wrapper; small loose bunch of rainbow sprinkles; strawberry pink glazed donut ring with thick drippy icing NO sprinkles; dark chocolate glazed donut ring with thick drippy icing NO sprinkles; yellow lemon glazed donut ring with thick drippy icing NO sprinkles. All donuts same angle and clear central holes.

Row 4: single pale vanilla scoop of ice cream with ruffly lower edge; same single pink strawberry scoop; same mint green scoop with dark chips; glossy chocolate fudge cap with drips below (isolated topping like a small dome over a scoop); two shiny cherries with stems.

### Sheet 2

Exactly 24 individual ingredient sprites. SIX columns and FOUR rows. All are loose ingredients, no plates no containers.

Row 1: small mound of sticky white rice; a single dark green nori sheet; a thick slice of coral salmon sashimi with cream marbling; one avocado crescent; one cooked curled shrimp with orange tail; little pile of golden toasted sesame seeds.

Row 2: single fluffy golden pancake; one round golden waffle; one sunny side up fried egg with golden yolk; two wavy crispy bacon strips; a thick square pat of yellow butter; small glass jug of maple syrup.

Row 3: one ripe strawberry; three mango cubes; round kiwi slice; three round banana slices; three blueberries; small glossy chocolate sauce squeeze bottle with red nozzle.

Row 4: one tall chocolate icing swirl; one pink berry icing swirl; one lemon yellow icing swirl; three chocolate chip morsels; one crescent of sliced red apple; two green mint leaves.

### Sheet 3

Exactly 24 individual ingredient sprites. SIX columns by FOUR rows. All are loose ingredients, no plates or containers.

Row 1: small nest of curly golden noodles; three round bright orange carrot coins; one broccoli floret; three white tofu cubes; three strips of red bell pepper; stack of round pale cream dumpling wrappers.

Row 2: small cluster of green cabbage leaves; one curled pink shrimp; small bunch of cut green chive stalks; one small brown mushroom with stem; single grilled juicy golden chicken chunk with seared stripes; one glossy red bell pepper square.

Row 3: single thick rounded purple onion wedge; one triangular chunk of pineapple; one round slice of zucchini; three plain bamboo skewers; one uncooked chicken chunk; one scallion ring.

Row 4: empty woven wicker ingredient basket in the style of the mushroom basket in the reference with no food; an empty white ceramic ingredient bowl in the style of the noodle bowl with no food; empty shallow silver rectangular kitchen tray; thick oval wooden chopping board; small empty teal utensil crock; one round white dinner plate with pale blue rim.


### Prepared cuts

The fourth sheet used the same game reference and this standalone prompt. Prep references were [vegetable yakisoba](https://www.superhealthykids.com/one-pot-veggie-yakisoba/), [mango banana smoothie](https://www.mygingergarlickitchen.com/mango-banana-smoothie/) and [mushroom dumplings](https://foodandtravel.com/food/recipes/fried-mushroom-dumplings). Use the photos to judge how the food is cut and arranged. Match the bakery for lighting, outlines and proportions.

```text
Create a new SQUARE transparent sprite sheet of exactly 16 individual illustrated cooking ingredients for the same Pocket Cafe children's game. The uploaded image is the STYLE REFERENCE ONLY. Match its warm chocolate dark brown thick smooth outlines, thinner interior strokes, cute plump simple forms, saturated pastel colors, gentle shaded cartoon volume, a few creamy gloss dabs. Slightly elevated front view. Crisp readable at 40px. No 3D, no realism. These are tidy little loose heaps of freshly CUT FOOD designed to go in bowls. No containers, dishes, bowls, baskets, shadows on ground, text, faces, borders or other props. Each heap must be compact with pieces touching, bold and easy to read. All pieces in a heap are the SAME ingredient. Use a precise 4 columns by 4 rows square grid, equal cells with invisible grid lines. Center each icon in its own cell, about 75 percent of cell width, transparent generous spacing between all icons. Strict order from left to right:
Row 1: (1) three bright red strawberry halves, showing pink cut centers, seeds, no green or leaves. (2) four juicy golden mango cubes. (3) three green kiwi quarter wedges with black seeds around pale centers, peeled. (4) three creamy yellow banana coin slices, little star centers.
Row 2: (1) three ripe navy blueberries. (2) small stack of five short bright orange matchstick carrot batons. (3) two little bright green broccoli florets, short stems. (4) three narrow slightly curved red bell pepper strips.
Row 3: (1) three white tofu cubes with lightly golden fried faces. (2) tiny fluffy mound of shredded light green and white cabbage ribbons. (3) three bite size chunks of chopped cooked shrimp striped coral pink and white. (4) small pile of chopped green scallion rings with pale green hollow centers.
Row 4: (1) three sliced brown mushrooms with ivory flesh. (2) three thin purple onion crescent slivers. (3) small heap of three glossy pitted dark red cherry halves without stems. (4) three small chunks of golden brown grilled chicken breast, with gentle toasted sear marks.
Every icon isolated on transparency. No large whole fruits or vegetables. All 16 cells must contain only their specified food.
```


## Shelf and serving art

The last three sheets use two references, a contact sheet of original Food Street ingredients from `src/o_artdata.js` and `docs/bakery-reference.png`. The first two sheets contain complete supplies. The final sheet replaces bowls 53 and 54 and supplies single pieces. Use the built-in imagegen tool with transparency enabled.

| File and key prefix | Row 1 | Row 2 | Row 3 | Row 4 |
| --- | --- | --- | --- | --- |
| town_supplies.js supply | 0 1 2 3 4 | 5 6 7 8 9 | 10 12 13 14 15 | 16 17 19 20 21 |
| town_supplies.js supply | 22 23 26 27 28 | 29 30 31 32 33 | 36 37 38 39 42 | 43 44 45 46 47 |
| town_food.js town | 53 54 83 84 | 85 86 87 88 | 89 90 91 92 | 93 94 95 96 |

### Shared prompt for the two shelf sheets

```text
Create a TRANSPARENT landscape 5-column by 4-row game sprite sheet with exactly 20 separate icons. The first uploaded picture is the original Pocket Cafe ingredient artwork. Match it precisely. The second shows the actual bakery. Draw ONLY isolated new ingredients as specified below. No scenery, no text, no tiles, no borders or grid, no ground shadows. A regular invisible grid, equal sized cells, center each sprite in its own cell with ample transparent space on ALL sides, no touching. Keep all 5 columns in each row. This is for a mobile cooking game seen at 55 pixels. Copy the first image's gently elevated FRONT view, simple smooth warm dark chocolate contours with lighter thin inner marks, flat soft pastel shading on lower right, creamy white gloss dabs top left. Softly rounded, very clean, no photorealism, no heavy textures, no tiny detail or noise.
Each icon is ONE complete unified illustration of a FULL container WITH the food inside it. Like the eggs, cherries and cut vegetables in the first picture. Fill each opening completely from side to side and rear to front. Each mound should nest snugly down inside with a continuous curved front rim clearly drawn IN FRONT of the food hiding its lower part, a slight contact shadow inside the vessel. Food overlaps naturally like real pieces, never identical repeated stamps. Several large simple readable pieces, no overhang, no spills. White ceramic bowls have a cool blue underside like the pasta bowl in the reference. Glass bowls have a visible pale blue rim like the cherries. The trays are little silver rounded rectangular pans with a visible raised front lip EXACTLY like the original chicken trays in the bottom row. All objects have solid bottoms sitting level. Absolutely follow this list left to right:
```

### Sushi, ice cream, breakfast and fruit

```text
Row 1: (1) white bowl of fluffy cooked white rice with just a few rice marks, (2) short thick neat stack of rectangular dark green nori sheets on a small wooden cutting board, (3) four salmon sashimi slices with pale stripes leaning on one another fanned on wooden cutting board, (4) five pale green avocado slices with dark green edges fanned in a white bowl, (5) glass bowl filled with pink curled cooked shrimp.
Row 2: (1) clear squat glass jar with yellow lid full of fine golden toasted sesame seeds like the bakery sprinkle jar, (2) three nested empty waffle cones all upright in one little mint green round ceramic holder, (3) shallow silver tray full of three big round vanilla ice cream scoops, (4) identical silver tray full of three big round pink strawberry ice cream scoops, (5) identical silver tray full of three big round pale green mint ice cream scoops with a few chunky chocolate chips.
Row 3: (1) plump shiny chocolate sauce squeeze bottle with pointed red cap, (2) short golden fluffy pancake stack on small wooden board without syrup, (3) short stack of round golden grid waffles on a wooden board, (4) two sunny fried eggs on a small blue-rimmed white plate both yolks visible, (5) four wavy crispy bacon strips lying flat and overlapping on a small wooden board.
Row 4: (1) two chunky yellow butter pats on a pale blue butter dish, (2) round glass pitcher of maple syrup, (3) glass bowl filled with red sliced strawberry halves, no leaves, (4) glass bowl full of diced yellow mango cubes, (5) glass bowl filled with green kiwi quarter wedges with just a few black seeds.
```

### Fruit, wok, donut, dumpling and skewer supplies

```text
Row 1: (1) glass bowl full of creamy yellow banana coins with tiny star centers, (2) squat clear glass blueberry jar with lavender lid packed with round navy blueberries, (3) white bowl full of bright orange short carrot matchsticks, (4) round woven basket filled with three or four green broccoli florets with short stems, (5) little silver tray packed with six white tofu cubes with light toasted golden faces.
Row 2: (1) white bowl filled with bright red bell pepper strips, (2) short stack of two plain golden ring donuts on a small wooden cutting board, holes visible and no icing, (3) white bowl brimful of glossy smooth chocolate icing with a low swirl, (4) identical white bowl brimful of glossy smooth pink strawberry icing with a low swirl, (5) identical white bowl brimful of glossy yellow lemon icing with a low swirl.
Row 3: (1) short stack of thin round ivory dumpling wrapper discs lying flat on a little bamboo board, (2) woven basket filled with shredded pale green cabbage ribbons, (3) shallow silver tray full of small pieces of chopped coral and white shrimp, (4) white bowl overflowing with chopped green chive rings, (5) small mint ceramic utensil crock filled with slender bamboo skewers, blunt ends visible at top.
Row 4: (1) shallow silver tray filled with chunky grilled chicken cubes with brown grill marks, (2) white bowl full of shiny plump red pepper squares for skewers, (3) white bowl full of purple onion wedges, (4) small wooden board with four chunky juicy golden pineapple wedges arranged like dominoes, (5) shallow silver tray packed with thick zucchini rounds with dark green peel, overlapping like a row of coins.
```

### Serving bowls and individual bites

```text
Make a square TRANSPARENT 4 by 4 atlas of 16 isolated new Pocket Cafe game sprites. Match the uploaded original ingredient artwork, especially the original pasta bowl. Second image shows the actual bakery game scale for style only. Cute simple rounded shapes, strong smooth chocolate outlines, minimal broad shading from upper left, small white dab of gloss. Slight elevated front view. No photorealism, no tiny texture, no decorations, no faces or text, no ground shadows, no background. Exactly four columns and four rows, equally sized square cells. Center each sprite, generous transparent margins on all sides, invisible grid.
Row 1: (1) the pasta bowl from the reference redesigned as a glossy warm coral red ceramic bowl with thin dark brown rim, brimful of plain pale golden noodles, several curled individual overlapping strands, visible front rim going ACROSS IN FRONT of noodles and hiding the bottom. No vegetables. (2) Identical coral bowl filled with a gentle low mound of fluffy white rice. (3) ONE small bite sized green broccoli floret with short stem. (4) ONE bite sized toasted cream golden tofu cube.
Row 2: (1) ONE slightly curved glossy narrow red bell pepper strip. (2) ONE slim orange carrot baton. (3) ONE brown mushroom slice. (4) ONE curved sliver of purple onion.
Row 3: (1) ONE cube of golden grilled chicken, two sear lines. (2) ONE little cube of orange salmon sashimi with two pale white stripes. (3) ONE small light green avocado cube with dark green edge. (4) ONE small coral striped curled pink shrimp.
Row 4: (1) ONE ripe strawberry half with cut center no leaves, (2) ONE kiwi quarter wedge, (3) ONE golden banana coin, (4) ONE navy blueberry.
Each piece of food is a single individual chunk, with absolutely no plates or containers other than the two red bowls, no stray marks or unrelated objects.
```

## Bold dish layers

The dishes served in all eight kitchens are built from their own layer set: `src/town_dishes.js`, keys `td_<name>`. Shelves, tickets and ingredient icons keep the sprites above. The style follows the first shops' sticker sheets (pizza and taco). Jared approved the bold direction (Figma file `0iXijUPkoTqS0VNJo0Kzfs`, sample node 10:2). Sheets are nodes 11:4 and 11:8 to 11:13, made with Figma `generate_image` (1536 x 1024, transparent). Download each `image.url` with curl as `sushi.png`, `sundae.png`, `diner.png`, `fruit.png`, `wok.png`, `donut.png` and `steam.png`. Then run `python3 tools/art/cut_dishes.py <folder> [preview.png]`. It cuts each cell, clears the faint glow and shortens the two rolls to real maki proportions.

`stallDish` in `src/town_kitchen.js` stacks the layers in real-life order:

- Sushi: plate, roll (`maki` with nori, `uramaki` before the nori, rice outside), then fillings clipped to the hollow. Sesame coats an inside-out roll and dusts the top of a nori roll.
- Sundae: cone, scoops, fudge over the top scoop, cherry last.
- Diner: plate, pancake or waffle stack, syrup pool, butter on top. Egg and bacon sit beside the stack.
- Smoothie: the pink cup is retinted to the blend and fruit slices sit on the rim.
- Wok: bowl, then bites clipped above the front rim.
- Donut: plate, ring or glazed ring, then sprinkles and chips.
- Dumpling: steamer, open wrappers with filling or closed dumplings, then the near wall of the steamer again so it covers their bottoms.
- Skewer: stick, then raw pieces. Grilled pieces get char lines.

`dishBites` maps every recipe id to its bite, so ingredients borrowed from other shops in Kitchen mode use the same art. `prepPiece` falls back to the older cut pictures for ids that have no bite.

### Shared style words

Each prompt opened with: `Game sprite sheet of 8 separate food sprites for a kids cooking game, in a strict invisible grid of 4 columns and 2 rows, each sprite centered in its own cell with wide empty space between all sprites, nothing touching. Style: very thick dark warm brown outlines, simple chunky rounded shapes, few details, flat bright colors with one soft gradient, one white shine dab at top left, like simple mobile game icons, front three-quarter view, real-life proportions, plain flat light grey background. No text, no shadows on the ground.` The rows came next, in the order listed in `SHEETS` in the cutter. Ask for empty containers and single pieces, such as "one EMPTY golden waffle cone" or "one small cube of orange salmon", so the layers can stack.

## Loaded dishes

Toppings drawn one by one and stacked looked pasted on, so the dishes with toppings in a bowl or on a plate are drawn whole first. Each finished drawing is cut into a plain base plus one layer per topping. A topping keeps its place in the drawing, so it sits in the food at the size, angle and outline weight the artist gave it. Toppings go in neat sections, like a poke bowl.

| File | Figma node | What it is |
|---|---|---|
| `wok.png` | 12:2 | noodle bowl with all eight Kitchen toppings in sections |
| `noodles.png` | 12:4 | plain noodle bowl, warped into the loaded bowl for the base |
| `rice.png` | 12:5 | plain rice bowl (only its grain colours are used) |
| `ricebowl.png` | 14:2 | rice bowl with broccoli, pepper, carrot and tofu |
| `diner2.png` | 13:2 | pancake stack with syrup, butter and fruit, bacon and egg beside it |
| `sundae.png` | 15:2 | scoop with fudge, sprinkles, chips, blueberries and a cherry |
| `donut.png` | 15:3 | pink donut with cherry halves, strawberry slices and blueberries |

Prompts follow the shared style words above, ask for "neat separate groups well INSIDE the edge", and say no plate, no table and no shadow. Download each `image.url` into one folder, then run, from `tools/art/loaded`:

```
for f in wok_layers diner_layers rice_layers sd_layers; do python3 $f.py <images> <layers>; done
python3 keep_regions.py tofu <layers>/wok_tofu.png
python3 keep_regions.py kiwi <layers>/sm_kiwi.png
python3 pack_loaded.py <layers>
```

That writes `src/town_loaded.js` (keys `tl_<set>_<layer>`, with `loadedBoxes`). The cutters need `opencv-python-headless` and `scipy`. The pile outlines (`ZONES`) are hand-placed for these exact drawings; a new drawing needs new zones.

- Bowls: the cutter warps the plain noodles into the bowl for the base. On the noodle base, the stretch of back rim at the top left is redrawn along a curve fitted to the bowl's clean edge, because two strands from the plain bowl crossed it. Each pile drops colours that belong to other piles (onion purple, pepper red, green flecks). `keep_regions.py tofu` trims the noodle tofu to its cubes: the GrabCut zone also caught mushroom stems, noodle curls and a toasted patch. Rice pile spots are refilled with rice bumps, and the back rim the broccoli hid is rebuilt from the clean rim on each side.
- Pancakes: the bare top is a smooth golden gradient with one shine dab. The syrup pool is refilled smoothly where fruit sat. Waffles have no drawing of their own, so `waffleSyrup` draws a glossy maple pool with a drip over the front edge (the pancake syrup is the same orange as the waffle, and its ragged shape came from the fruit around it), and `waffleToppings` lays the pancake toppings a little smaller on top.
- Sundae and donut: only the toppings are used (the base box is a reference, marked `!` in `pack_loaded.py`). They sit on the top scoop, over the fudge and under the cherry, and on the donut glaze over the sprinkles.
- `stallDish` falls back to the older bites for any ingredient without a layer.
- Smoothie: `smoothie.png` (node 16:2) is a domed cup with a row of fruit resting on the smoothie. Each fruit is cut by its own colour within its stretch of the row. `keep_regions.py kiwi` then drops the mango, banana and smoothie bits caught around the kiwi. In the game the row sits under the dome of the tinted cup (`smoothieRow`). The berry scoop floats in the drink behind the fruit (its underside hidden under a ring of the drink's colour), sprinkles land on the scoop or the drink, and the cherry crowns the scoop or rests on the drink, all under the dome.
