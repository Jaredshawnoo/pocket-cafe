# Wardrobe UX pass (Dec 18)

Before and after pictures of the chef wardrobe and the Shop's Chef tab. Made by
`node tools/test/wardrobe-ux-shots.mjs <html> docs/review/wardrobe-ux <before|after>`, with "before" from the build
at `cd744d3` (claude/chef-fit). Each scene is shot at 568x320, a notched landscape iPhone (852x393 with its safe
areas) and an iPad (1180x820), right and left hand: `<scene>-<size>-<hand>-<before|after>.jpg`.

| Scene | What to look at |
|---|---|
| `shop-tiles` | Shop, Chef, Hats. Santa hat **Equipped** (tick and gold frame), Headphones **Owned**, the witch hat **tried on** (dashed purple outline, its price still showing, Buy 900), Beret and Gold crown **locked** with their rule ("Serve a critic", "Unlocks at Lv 30"). Before: unowned tiles had only a price or "Lv 30" / "Sticker", and the tried-on hat wore the same tick as a worn one. |
| `ward-face` | The wardrobe's Face tab. Glasses Equipped, sunglasses "Trying on", and on the new build the star sticker worn with them (its own slot now). |
| `chef-card` | The chef screen in the stress-test outfit: star crown, cherry clip, monocle, gold whisk. Full body with the held whisk. |
| `badge` | Online Team Cook's bar with the same chef as the kitchen badge (top left of the bar): face and headwear only, no whisk. |
| `busy-moods` (after only) | A busy bakery shift with the same fox in dark sunglasses three times: happy, waiting, upset. The eyes are hidden, but the mouth (smile, flat, frown) and the patience face under each guest (green, yellow, red with a drop) still say how each feels. Guests didn't change, so there's no before. |
| `toque-steady` | All ten animals in the toque and in a beanie side by side, with the hatless chef's eye line (red) and feet (blue). Before: the toque picture's eyes sat up to a quarter of a head higher. After: the same eye line and feet. |
| `badges` | The kitchen badge (r 20, zoomed 1.6x) for five animals in the toque, witch hat, bunny ears, party hat, the stress outfit, Santa hat with a balloon, sun hat with diamond specs and star sticker, heart boppers. Before: the toque face jumped bigger and higher, and witch tips, party hats and the bunny's ears were cut flat. After: no jump, nothing cut, nothing held. |

Still to check on a real device: see the notes in ROADMAP ("Wardrobe UX pass").
