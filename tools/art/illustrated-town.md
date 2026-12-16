# Illustrated Town food

The built-in imagegen tool produced three transparent sheets using the existing Pocket Cafe game artwork as the style reference. The reference showed the donut, cone, sundae, cocoa, mushroom basket, meatball pan, cherries, egg basket, cookie, taco, bun basket and pasta bowl from `src/o_artdata.js`.

The game uses 66 individual WebP sprites embedded in `src/town_food.js`. The game loads them through `src/q_art.js` with the Food Street art. `src/town_art.js` supplies the canvas fallback and the appliances. Use `src/town_kitchen.js` for ingredient placement and Quick mode, and `src/z_district.js` for Kitchen mode.

## Sprite index

Rows are listed from top to bottom. Each number is the suffix of a `town` key. A dash indicates an unused illustration. The first 48 menu slots include shared pictures for the cone, rice, plain ring, carrot and bakery milk. Keep the aliases in `townPicture` in sync.

| Sheet | Row 1 | Row 2 | Row 3 | Row 4 |
| --- | --- | --- | --- | --- |
| Bases | 48 49 50 51 52 | 53 54 55 56 57 | 58 34 60 61 62 | 7 8 9 76 11 |
| Sweet and sushi | 0 1 2 3 4 5 | 12 13 14 15 16 17 | 19 20 21 22 23 10 | 31 32 33 35 - - |
| Savoury | 25 26 27 28 29 36 | 37 38 39 41 43 44 | 45 46 47 42 77 78 | 72 73 74 75 79 63 |

## Generation prompts

Each call used the shared instruction followed by one sheet description.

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
