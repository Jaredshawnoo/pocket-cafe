# Chef Level fit (title medal, Food Street pill, level cards)

Jared (Dec 17, iPhone 14 Pro Max, home-screen app, landscape): "the level thing on the icon character doesn't fit right and the level bubble too doesn't fit the screen."

Pictures: iPhone 932x430 with the notch and home-bar safe area applied (59 px left and right, 21 px bottom, as layout-lint uses), iPad 1180x820 (24 / 20 px), and a 568x320 phone. 2x, colours reduced to keep the folder small.

## What changed

- **Title chef button:** the "Lv 15" tag that stuck out past the left of the avatar is now a round medal with the number in the button's lower-left corner, opposite the "+", inside the button's own box (so it keeps the safe-area margin the button has). The progress ring sits on the button's edge and leaves a gap for the "+", so the badge stays whole; the progress runs over the visible ring.
- **Food Street pill:** 72 tall on the 8-point grid, SP.m (16) padding. Row 1: hat, "Lv 15 · Head Chef" (TY.body 24) and, right-aligned, "15 ★ to Lv 16" (TY.min 22). Row 2: the bar, the full inside width. The pill is opaque, at least 440 wide and grows with the title. The cloud that sat under it moved right (812, 182), clear of the pill and the cards.
- **Level-up and "Your Chef Level" cards:** rows on the 8-point grid (heading 32 under the card top, medal, title, what opens, the set row, buttons); the emblem and name are centred together. Both stay centred in the safe area at every size.
- **layout-lint:** new "chef-level" rows at Lv 15, Lv 19 (Food Street Star, the longest title) and Lv 34, on all three sizes: the medal inside the chef button and 16 inside the safe area, its number 11 px or more; the pill 16 inside the safe area, 8 or more above the shop cards, its two labels 8 or more apart, its small label 11 px or more.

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

layout-lint (120 screen checks, 0 problems, with the new chef-level checks), chef-levels (133 checks; the title check now looks for the medal's number), navigation, my-cafe and audit7 (page errors []).
