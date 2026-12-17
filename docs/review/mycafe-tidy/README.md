# My Café tidy: one place for the look

Jared (Dec 17, iPhone screenshot of My Café, Decor): "Also fix the spacing here too and maybe the decor selection could be better as it has two options for changing the theme." He picked **option A** (Colours inside Decor) of the two options shown earlier (option B, a Colours tab, is in this folder's git history).

![Today and after](sheet-final.png)

## What changed

- **One place for the look.** Customize is gone from My Café. Decor's top row picks a section:
  - **Sets:** the café's three themed sets, plus Get more decor.
  - **Colours:** walls, curtains & lamps and counter (the old Shop studio's colours). Each tile shows its six colours as dots: tap a dot to pick it, or the tile to try the next. Choosing a colour takes down the piece that covers it (wallpaper, curtains and lamps, counter); the piece stays owned. Same picture, Reset and Apply as the rest of Decor.
  - **Pieces:** every decor spot, the rewards and More, as before.
  Same data as the studio (`save.rooms`), so old saves keep their colours and guests see the same look when you host. The Shop's Decor tab button is now **Colours** and opens this section (Back returns to the Shop); a café not open yet still gets the studio.
- **Spacing.** The café card alone, centred, with arrows only when there's more than one café. Tabs, café row and panel share the same left and right edges. Inside the panel: 16 padding, the picture with Reset and Apply on the left, three rows of 160 x 86 tiles 16 apart on the right. Badges sit inside their tiles (the sets' emblems, the Inventory's New count). The panel stays 16 px inside the screen on a 4:3 iPad.
- **Header line (every menu, its own commit).** The corner buttons, the title and the coin pill share one centre line. On phones the round buttons are drawn smaller (never under 40 px) with the same tap areas; on tablets they come down to the header. `header-before-*` / `header-after-*`.

## Pictures

`today-*` and `after-*`: decor (Sets), decor-colours, decor-pieces, decor-two (two cafés, arrows), equipment, inventory; iphone (932x430 with the notch safe area), small (568x320), ipad (1180x820).

## Tests

layout-lint (376 screen checks, 0 problems: every My Café tab and Decor section on 8 screens, both hands; Kids mode has no My Café, checked), my-cafe, navigation, town-ups, mode-locks, play-upgrades, gold-decor, boutique, progression, chef-levels, memory, audit7 (page errors []), kitchen-style (all 13 kitchens byte-identical to 42a84ef). `visits.mjs` fails the same way on 42a84ef (not from this work).
