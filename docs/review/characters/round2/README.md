# Characters, round 2: redrawn to be cuter (mockups)

Jared on round 1: "Redesign the characters to look cuter and better." None of round 1's options was picked. Round 1 mostly changed outlines and shading; this round **redraws the animals**. **Mockups only: the game doesn't change.** Without `?chars=a|b|c` the build is pixel-identical to the working branch (kitchen-style below). The round-1 options (`?chars=1|2|3`) are replaced; their pictures stay in `../` for the record.

## What changed in the drawing (all three options)
- **Proportions**: a bigger, rounder head (slightly wider than tall). The face sits lower, with the eyes further apart and lower and a small mouth.
- **Eyes and moods**:
  - happy and giggle squint (^^)
  - waiting looks up, with small lifted brows
  - upset has droopy brows and a tear at the outer corner
  - wow has big round eyes and a small "o" mouth
  - silly winks with a tongue
  - Never angry. The panda's eyes get white lines and a white rim, so they read on its dark patches.
- **Details**:
  - soft round blush ovals and tiny noses
  - an "ω" mouth while waiting, a small open smile when happy
  - pink ear insides; the bear's light muzzle, the fox's white cheeks and dark ear tips, the penguin's heart-shaped face
  - smooth curves: the hedgehog's spikes are even round scallops
- **Finish**: flat fills, a thin warm outline (each fill's own shade mixed with warm brown, never the old dark brown), one soft highlight and one gentle shade at the bottom.
- **Accessories**: today's (bow, flower, scarf, glasses, beanie, toque, crown, beret…) are drawn with the same thin warm outline. Glasses and shades moved down to the new eyes.
- **Biscuit** is chibi in all three: a big round head, a short round body, tiny legs, floppy ears and a wagging tail. His tricks move as before.
- **Paws on the counter**: small round paws with pink toe dots.

## The options
- **A · Sparkly** (`a-*`): big eyes with a large dark iris, two white shines (one big, one small) and a soft lower-lid glow.
- **B · Dots** (`b-*`): small dot eyes with one shine, a wider head, eyes set wider apart and big soft blush.
- **C · Chibi** (`c-*`): A's sparkly eyes on a slightly smaller head with a short round body and tiny paws. In the kitchen the body peeks over the counter; on the title and in the chef picker you see all of it.

## Pictures (iPhone 932x430, deviceScaleFactor 2; today's characters first)
- `compare-cast.png`: the cast sheets, today then A, B, C.
- `compare-screens.png`: title, bakery kitchen, a Food Street kitchen and the chef picker; one row each for today, A, B, C.
- `<v>-cast.png` (`now`, `a`, `b`, `c`):
  - **Kitchen size**: the chef bunny in its toque, then panda, bear, chick, cat, fox and cloud, each happy / waiting / upset. Then Biscuit and a chef in an outfit (toque and striped apron).
  - **Large size**: the same with frog (giggle), penguin and a pet added.
- `<v>-<screen>-iphone.png`: `title`, `kitchen` (bakery), `kitchen-street` (a Food Street kitchen) and `chef-picker`.
- `<v>-kitchen-small.png`, `<v>-kitchen-street-small.png`: the two kitchens at 568x320, the smallest screen, where a customer is small. The eyes and moods still read there in all three.

## Kitchens (bakery reference)
`kitchen-style.mjs` at 1000x625 and 568x320 (26 kitchens each, 52 pictures):
- **Switch off**: this build with no `?chars=` matches the working branch head everywhere except `district3` and `district5` at 568x320. The accessory code moved into `critterAcc()` unchanged.
- **Each option with the characters hidden**: A, B or C forced on, and the character functions drawing nothing. Each matches the working branch with the characters hidden everywhere except `district5`/`district7` at 568x320.
- Those district kitchens vary run to run on the same build (as in every earlier pass), so only the characters change.

## How it's wired
`src/zr_chars.js` replaces `drawCritter`, `drawPaws` and `drawPuppy` with the redrawn ones (`chCritter`, `chPaws`, `chPuppy`) only when `?chars=` is set. `dressedChef` and `drawPet` draw through them. The kinds, colours, moods and accessories are the same data as today, so the chosen option drops straight in.

Made with `node tools/test/char-shots.mjs index.html <out>` and `node tools/test/btn-shots.mjs index.html <out> "now:,a:chars=a,b:chars=b,c:chars=c" iphone,small title,kitchen,kitchen-street,chef-picker`, then `python3 tools/test/menu-png.py <out>`.
