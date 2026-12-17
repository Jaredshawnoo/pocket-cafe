# Chef Level fit (title medal, Food Street pill, level cards)

Jared (Dec 17, iPhone 14 Pro Max, home-screen app, landscape): "the level thing on the icon character doesn't fit right and the level bubble too doesn't fit the screen."

Pictures: iPhone 932x430 with the notch and home-bar safe area applied (59 px left and right, 21 px bottom, as layout-lint uses), iPad 1180x820 (24 / 20 px), and a 568x320 phone. 2x, colours reduced to keep the folder small.

## Every screen (Jared: "I need this to work with all screens, not just my iPhone 14 Pro Max")

One grid per screen: a row per screen size, columns for right hand, left hand and Kids mode, at Lv 19 (Food Street Star, the longest title). The dashed line is the safe area. Made by `tools/test/chef-level-grid.mjs <html> <outdir> grid`.

Sizes: iPhone SE 667x375; iPhone 14 Pro Max 932x430 with the camera cutout on the left (59 px) and on the right; iPad 1024x768 and iPad Pro 1366x1024 (24 / 20 px status and home bar); Android 640x360; tall Android 915x412 with a 32 px cutout on the left; 568x320.

- ![Title: the chef button](grid-title.png) (top-left corner, cropped so the medal can be judged)
- ![Food Street: the level pill](grid-food-street.png) (header band; Kids mode opens Free Kitchen, which has no pill)
- ![The level-up card](grid-level-up.png)
- ![The "Your Chef Level" card](grid-intro.png)

Left-hand mode doesn't move the title or Food Street header (only kitchens mirror), so the left-hand column matches; it's checked anyway. On the Kids title the corner buttons keep their own 14 px margin (as before), and the medal stays inside the button.

`layout-lint.mjs` runs the same matrix: 8 screens x 2 hands x Kids on/off x 3 levels (Lv 15, 19, 34) = 96 chef-level checks:
- medal inside the chef button, inside the safe area (16 px, or the Kids title's 14), number 11 px or more;
- pill 16 inside the safe area, 8 or more above the shop cards, labels 8 or more apart, 11 px or more;
- both cards inside the safe area, centred within 4 px, their buttons inside the card and 44 px or taller, text 11 px or more.

## What changed

- **Title chef button:** the "Lv 15" tag that stuck out past the left of the avatar is now a round medal with the number in the button's lower-left corner, opposite the "+", inside the button's own box (so it keeps the safe-area margin the button has). The progress ring sits on the button's edge and leaves a gap for the "+", so the badge stays whole; the progress runs over the visible ring.
- **Food Street pill:** 72 tall on the 8-point grid, SP.m (16) padding. Row 1: hat, "Lv 15 · Head Chef" (TY.body 24) and, right-aligned, "15 ★ to Lv 16" (TY.min 22). Row 2: the bar, the full inside width. The pill is opaque, at least 440 wide and grows with the title. The cloud that sat under it moved right (812, 182), clear of the pill and the cards.
- **Level-up and "Your Chef Level" cards:** rows on the 8-point grid (heading 32 under the card top, medal, title, what opens, the set row, buttons); the emblem and name are centred together. Both stay centred in the safe area at every size.
- **Saved quietly:** reaching a level no longer flashes the "✓ Saved" toast, which sat on the card's bottom edge on short screens (a failed save still shows its error). The toast can still appear for 1.3 s if something else saves at the same moment, such as a rank sticker; it sits just below the card.
- **layout-lint:** the chef-level checks above, on all 8 screens, both hands and Kids mode.

### title

| | iPhone (59 px safe area) | iPad | 568x320 |
|---|---|---|---|
| before | ![](before-title-iphone.png) | ![](before-title-ipad.png) | ![](before-title-small.png) |
| after | ![](after-title-iphone.png) | ![](after-title-ipad.png) | ![](after-title-small.png) |

### title-max

| | iPhone (59 px safe area) | iPad | 568x320 |
|---|---|---|---|
| before | ![](before-title-max-iphone.png) | ![](before-title-max-ipad.png) | ![](before-title-max-small.png) |
| after | ![](after-title-max-iphone.png) | ![](after-title-max-ipad.png) | ![](after-title-max-small.png) |

### food-street

| | iPhone (59 px safe area) | iPad | 568x320 |
|---|---|---|---|
| before | ![](before-food-street-iphone.png) | ![](before-food-street-ipad.png) | ![](before-food-street-small.png) |
| after | ![](after-food-street-iphone.png) | ![](after-food-street-ipad.png) | ![](after-food-street-small.png) |

### food-street-long

| | iPhone (59 px safe area) | iPad | 568x320 |
|---|---|---|---|
| before | ![](before-food-street-long-iphone.png) | ![](before-food-street-long-ipad.png) | ![](before-food-street-long-small.png) |
| after | ![](after-food-street-long-iphone.png) | ![](after-food-street-long-ipad.png) | ![](after-food-street-long-small.png) |

### levelup

| | iPhone (59 px safe area) | iPad | 568x320 |
|---|---|---|---|
| before | ![](before-levelup-iphone.png) | ![](before-levelup-ipad.png) | ![](before-levelup-small.png) |
| after | ![](after-levelup-iphone.png) | ![](after-levelup-ipad.png) | ![](after-levelup-small.png) |

### levelup-intro

| | iPhone (59 px safe area) | iPad | 568x320 |
|---|---|---|---|
| before | ![](before-levelup-intro-iphone.png) | ![](before-levelup-intro-ipad.png) | ![](before-levelup-intro-small.png) |
| after | ![](after-levelup-intro-iphone.png) | ![](after-levelup-intro-ipad.png) | ![](after-levelup-intro-small.png) |

`title` and `food-street`: 105 stars (Lv 15). `title-max`: 780 stars (Lv 34, full ring). `food-street-long`: 185 stars (Lv 19, Food Street Star). `levelup`: Lv 16 → 17. `levelup-intro`: a chef from before levels.

## Tests

layout-lint (207 screen checks, 0 problems, including the 96 chef-level checks above), chef-levels (133 checks; the title check now looks for the medal's number, and the card saves without the toast), navigation, my-cafe and audit7 (page errors []).
