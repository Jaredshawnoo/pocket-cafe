# Techniques pro 2D games use to fit accessories: attachment points, layering, masking, held items

Scope note: sources are official tool docs (Spine, Live2D, Unity), shipped-game breakdowns (Stardew Valley, Terraria, Starbound, LPC, Celeste, Habbo, via a long technical write-up that cites decompiled source and modding wikis), dress-up tool docs (Ren'Py sprite creator), and forum/dev-log posts. Many game-internal details come through one secondary source (Blake Crosley's write-up) that cites modding wikis and a third-party decompilation; treat those as well-sourced but secondary. I found no GDC talk or postmortem specifically on hats over animal ears in 2D.

## 1. Attachment points, sockets and bones (Spine, Live2D, Unity, others) and per-character variation

### Takeaway
Every pro tool solves "swap a hat" the same way: the character is a stack of named slots (each a fixed position in the draw order, parented to a bone/anchor), and a wardrobe item is just "which picture goes in which slot". Per-character fit is handled either by per-character offset tables owned by the body (Stardew), by per-character art variants (one item drawn per head type), or by per-skin bone/constraint adjustments plus mesh weights (Spine). None of them fit a hat by overlaying it on a single flat picture.

### Cited Findings
- Spine skins "allow a skeleton's animations to be reused with different sets of attachments." A skin placeholder under a slot is "just a placeholder for the actual attachment that will be used"; the real attachment comes from whichever skins are active. Each skin holds one attachment per placeholder. — [Spine User Guide: Skins](https://esotericsoftware.com/spine-skins)
- Mix-and-match outfitting in Spine: each skin can be one item or body part and "multiple skins are made visible at once to outfit the skeleton"; at runtime you create one skin and add several skins to it. Placeholders should be named for what they represent (e.g. `head`), not for the skin. — [Spine: Skins](https://esotericsoftware.com/spine-skins)
- Skin bones and skin constraints: a bone or constraint can belong to skins and is active only when one of those skins is active; skin constraints can move bones so one skeleton and its animations can serve characters "with different proportions." — [Spine: Skins](https://esotericsoftware.com/spine-skins)
- Spine linked meshes: instead of duplicating an attachment per skin, a linked mesh with "Inherit deform" shares the deform keys of the source mesh. Vertices weighted to an inactive bone "are invalid and are set to world 0,0" (i.e. weighted meshes must only use bones active in that skin). — [Spine: Skins](https://esotericsoftware.com/spine-skins)
- Spine attachments carry their own x,y offset relative to their bone (so the same hat image can sit at a different spot per skin). — reported in search results for [Spine JSON export format](http://esotericsoftware.com/spine-json-format) (not fetched directly)
- In spine-unity, skins/attachments are shared SkeletonData objects across all instances; editing them at runtime affects every instance. — search summary of [Attachments and Attachment Tools in spine-unity](http://esotericsoftware.com/spine-unity-attachments-and-attachmenttools)
- Unity 2D Animation Sprite Swap: a Sprite Library Asset maps Category + Label pairs to sprites; a Sprite Library component points a GameObject at an asset; a Sprite Resolver "requests a Sprite registered to the Sprite Library Asset by referring to the Category and Label value". For skeletal characters "both sprites that are swapped must have an identical skeleton" (bone data copied between sprites in the Skinning Editor). — [Unity 2D Animation: Sprite Swap intro](https://docs.unity3d.com/Packages/com.unity.2d.animation@10.1/manual/SpriteSwapIntro.html)
- Stardew Valley (farmer): hat placement lives in code, not art: `featureXOffsetPerFrame` and `featureYOffsetPerFrame` (126 entries each, one per body frame) plus a 16-entry `hairstyleHatOffset`. Hats are 20x20 sprites drawn per facing (4 per hat), not per frame. — [Blake Crosley, Pixel-Art People](https://blakecrosley.com/blog/pixel-art-characters-on-iphone) (citing Stardew modding wiki and decompiled FarmerRenderer.cs)
- Mana Seed (commercial paper-doll pack): clothes, hair and tools are separate sheets with identical layouts, so they swap at runtime with no offsets; "the cost moves into the art": every garment is drawn for every frame. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone); [Mana Seed Farmer Sprite System](https://seliel-the-shaper.itch.io/farmer-base)
- Cross-game rule summarised in the same write-up: "Small rigid pieces are drawn per facing and placed by a table the body owns"; every layer sheet shares one grid. The author's own system ships head, hand, face and feet anchors in a manifest, plus a per-category shift table (hair/hats move 3 rows, face pieces 5, etc.). — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Fashion Sense (Stardew mod) exposes `HeadPosition` and per-frame `Offset` fields for accessories. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Habbo encodes an outfit as a figure string split into parts (`hd`, `hr`, `ch`, `lg`, `sh`...) each with type, set id and colour ids. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Toontown Rewritten (20 species): clothing must work on all body types; "long body types stretch the detail to the top, wide body types will stretch the same detail to the sides", and the 3D model for each body + garment combination is different. A community post notes a mask accessory would need its shape/size adjusted per species because of different snouts/beaks. — [TTR: Backstage, moving fashion forward](https://www.toontownrewritten.com/news/item/287/backstage-moving-fashion-forward); [r/Toontown post](https://lr.eu.psf.lt/r/Toontown/comments/xa4vfq/heres_how_i_would_improve_toon_customization_in)

### Inferences
- The data structure that recurs everywhere is: `character -> { slots[] in draw order, anchors{head, face, hand...} }` and `item -> { slot, art (per facing / per variant), offset/scale per character, hair/ear rule }`. Pocket Café's 10 chefs have one pose each, so "per frame" collapses to "per character": a small table of 10 anchor entries per slot (head-top, brow line, eye line, cheek L/R, chest pin, ear-clip, paw grip) is the Stardew-style equivalent.
- With a single pose per character, the cheapest pro-grade route is Stardew/Toontown style: offset/scale/rotation per (item, character), plus per-head-shape art variants where a shared art cannot fit (e.g. hats over bunny ears vs. round bear ears). Mesh warping (Spine/Live2D) only pays off if the characters are animated.

### Gaps
- Godot Skeleton2D / Bone2D attachment and Unity's bone-parented sprite approach were not researched in depth (no fetch).
- The Spine forum thread on customizable character workflow failed to load ([forum link](https://en.esotericsoftware.com/forum/d/26745-customizable-character-workflow)); no staff advice captured.
- No source found giving per-species hat offsets for an animal game (Toontown, Animal Jam etc.).

## 2. Layer ordering for items in front of AND behind the head; ears vs hats; masks and "hat hair"

### Takeaway
Pros split anything that wraps around the head into a back part and a front part, keep ears on their own layer, and attach a per-hat rule that decides what happens to the hair/ears under it (show / trim with a mask / hide / swap to a flattened variant). Clipping masks (Spine clipping attachments, Live2D clipping IDs, Starbound hat masks) cut the body parts, not the hat.

### Cited Findings
- Ren'Py sprite creator full stack, back to front: back (tails/wings) > coat_back > hat_back (back of hat, set automatically) > hair_back > ears (cat/bunny ears; one set at a time) > body > head > iris > eye_shape > mouth > eyebrows > socks/gloves/shoes > top > bottom > necklace > torso_dec > coat > chest > front > nose > facial_hair > face_dec (glasses, freckles) > hair_middle > hair_front > hat. All images share one 428x1200 canvas. — [Guide to the Ren'Py Sprite Creator](https://spiralatlas.github.io/guide-to-the-renpy-sprite-creator/)
- Stardew farmer draw order bottom to top: body (head/torso/boots) > pants > shirt > accessories > hair > hat > arms (arms on top). — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Stardew hat-hair rule: a three-value flag per hat: show real hair, change the hairstyle to fit the hat, or hide; a lookup maps many hairstyles to a few under-brim shapes. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Terraria splits the player into named draw layers, e.g. `HairBack` and `HeadBack` behind the skin, `ArmOverItem` and `HandOnAcc` in front. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Terraria hides hair under head items by default; listed items show either the full hairstyle or a variant that flattens the hair to fit under headgear (hair under hats added in Desktop 1.1.1). — [Terraria wiki: Hair](https://terraria.wiki.gg/wiki/Hair); [Avalon mod wiki: Vanity items](https://terrariamods.wiki.gg/wiki/Avalon/Vanity_items); [Terraria wiki: Snow Hat](https://terraria.wiki.gg/wiki/Snow_Hat)
- Starbound: each hat has a `mask.png`; white lets hair show, transparent hides it; the mask affects only hair. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone) (citing Starbounder wiki, Modding:Items/Armors)
- LPC: each layer has a z-position and one item can have two entries, e.g. a tail at layer_1 z=85 (in front) and layer_2 z=5 (behind), so one item draws both under and over the body. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Kiradex hat rule as data: `show` (hat draws over hair), `trim` (hat sheet carries eraser pixels above the brim; composer clears hair only where the hat plane says erase), `hide` (hair omitted). 13-layer stack: hair back, back-under (pack, cape), body, shoes, bottom, top, neck, back-over (straps), eyes, face (glasses), hair front, hat, held. Rule of thumb: "Anything that hangs has a back part and a front part." — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Celeste draws Madeline without hair; hair is added in real time behind the sprite except the bangs, which draw on top; each animation carries metadata for where to render hair. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone) (citing Noel Berry)
- Spine clipping attachment: "a polygon used to clip the rendering of region and mesh attachments"; clipping applies to all slots in draw order from the clipping attachment's slot to the chosen End slot inclusive; clipped ranges cannot overlap; it "can be a very expensive operation"; use 3 vertices / convex where possible. — [Spine: Clipping](https://esotericsoftware.com/spine-clipping)
- Live2D clipping: a clipped ArtMesh references mask ArtMeshes by ID (comma-separated for several); classic example is the eye white masking the iris; inverted masks show the object only where the mask is absent; translucent mask edges pass opacity to the clipped mesh (can leave a white rim; fix by duplicating/enlarging the mask at 0% opacity); limits of 36 masks per model (Native/Web), 64 per scene (Unity). — [Live2D: Clipping Mask](https://docs.live2d.com/en/cubism-editor-manual/clipping-mask/); [Live2D: Inverted Mask](https://docs.live2d.com/en/cubism-editor-manual/invert-mask/)
- Paper-doll practice for items that move between front and back: change sorting layer (via animation events) at the frames where the item passes behind. — summarised from [Paper Doll for Unity (DirePixel) discussion](https://direpixel.itch.io/paper-doll-for-unity)

### Inferences
- A workable stack for a single-pose animal chef, consistent with the Ren'Py and Kiradex stacks: (1) back accessory / hat_back (rear brim, back of beanie band) > (2) back ear (the far ear in 3/4 view) > (3) body + far arm > (4) held item > (5) near arm/paw > (6) head (face, muzzle) > (7) face decals (cheek stickers, blush) > (8) glasses > (9) near ear (or both ears if the hat sits behind them) > (10) hat front > (11) hair clips / ear-clips > (12) paw-over-prop fingers. Whether ears go above or below the hat is a per-hat flag, exactly like Stardew's show/trim/hide.
- For animal ears the analogue of "hat hair" is a per-hat ear rule: `ears: over` (hat sits behind/between ears: beret, small chef toque on a bunny), `ears: through` (draw hat, then redraw ears on top, optionally clipped), `ears: tucked` (swap to a flattened/hidden-ear head variant, like Terraria's flattened hair), `ears: hidden` (beanie). This requires ears to exist as separate layers.
- Masks should clip the character parts (ears/hair) by the hat, as in Starbound and Kiradex `trim`, not the hat by the head.

### Gaps
- No primary source found on how animal-character games specifically (Animal Crossing, Toontown, Animal Jam, Neko Atsume-style) layer hats with long ears.

## 3. Held items: how the hand grips the handle

### Takeaway
Shipped games put the item on its own layer between the arm/body and a hand (or arm) layer drawn on top, and place it with a grip point on the item matched to a hand anchor on the character. No source describes a single overlay working without a hand-over layer.

### Cited Findings
- Terraria has dedicated draw layers named `ArmOverItem` and `HandOnAcc` in front of the held item. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Stardew draws arms as the top layer (above hat and hair). — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Kiradex draws its held card as the final "held" layer and ships a hand anchor in its manifest. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Grip Sheet (dev tool) sets a hand anchor per sprite frame, since a weapon aligned on idle can drift across an animation. — [Grip Sheet devlog](https://lee-dongjin.itch.io/homepung-grip-sheet/devlog/1828222/grip-sheet-is-available-keep-a-weapon-in-the-characters-hand)
- Typical data: a grip point per item (e.g. a 32x32 sprite with grip at (16, 26)) plus per-frame fist coordinates, angle and front/behind flag; mirror when facing left. — [jo-game PR #8](https://github.com/Kittisayst/jo-game/pull/8) (hobby project; illustrative only)
- Simplest approach from LibGDX forum: character and weapon on separate same-size images with a shared origin. — [JVM Gaming thread](https://jvm-gaming.org/t/libgdx-draw-item-in-players-hand-2d-top-down-view/54518)
- Live2D illustration prep separates arms into upper arm, forearm and hand. — [Live2D: Illustration Processing](https://docs.live2d.com/en/cubism-editor-tutorials/psd/)

### Inferences
- For Pocket Café: each prop needs a `grip` point (where the fingers close) and an angle; each chef needs a `paw` anchor and a "paw front" cut-out (the fingers/top of the paw) drawn over the prop. Since the hanging paw is open, not curled, a dedicated holding-paw sprite per species (one curled paw, redrawn) is likely needed; overlaying a straight handle under an open paw will still read as "beside the paw".

### Gaps
- No authoritative (GDC/postmortem) source on hand-over-prop for painted (non-pixel) 2D characters; findings are from pixel games and forums.

## 4. Many species/head shapes in one wardrobe

### Takeaway
Three patterns appear: (a) identical template/grid so art needs no offsets but every item is drawn for every body (Mana Seed), (b) shared item art placed by per-body offset tables plus a few shape variants (Stardew hairstyle-to-under-brim lookup), (c) deformation of shared art onto each body (Spine skin constraints and weighted meshes; Toontown's per-body-type 3D models). Per-species masks handle the occlusion.

### Cited Findings
- Mana Seed: identical sheet layouts, no runtime offsets; cost is drawing every garment for every frame; may need "as many as 20" layers. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone); [Mana Seed](https://seliel-the-shaper.itch.io/farmer-base)
- Stardew: shared hat art + per-frame and per-hairstyle offset tables + a lookup that maps many hairstyles to a few under-brim shapes. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)
- Spine: skin constraints relocate/scale bones for different proportions; linked meshes share deform keys. — [Spine: Skins](https://esotericsoftware.com/spine-skins)
- Unity sprite swap requires identical skeletons across swapped sprites. — [Unity Sprite Swap](https://docs.unity3d.com/Packages/com.unity.2d.animation@10.1/manual/SpriteSwapIntro.html)
- Toontown: same detail stretches differently on long vs wide bodies; separate model per body + garment; mask accessories would need per-species shape changes. — [TTR blog](https://www.toontownrewritten.com/news/item/287/backstage-moving-fashion-forward); [r/Toontown](https://lr.eu.psf.lt/r/Toontown/comments/xa4vfq/heres_how_i_would_improve_toon_customization_in)
- Starbound uses one mask per hat (not per character) because hair sits in a common area on a common grid. — [Blake Crosley](https://blakecrosley.com/blog/pixel-art-characters-on-iphone)

### Inferences
- Pocket Café's heads differ more than any human paper-doll (bunny long ears, cat/fox pointed ears, bear/panda round ears, frog/penguin/chick/cloud no ears). A practical split: group chefs into 3-4 "head families" (tall ears, pointed ears, round ears, earless) and author each hat once per family, with per-chef offset/scale/rotation and a per-chef ear mask. That mirrors Stardew's "many hairstyles -> few under-brim shapes" lookup.
- Painted (non-pixel) art can be gently warped (scale/skew or a mesh warp) to fit a head curve, but Toontown's "a round button must look round on all of them" warns against heavy distortion of recognisable details.

### Gaps
- No source quantified how many head-family variants commercial animal games author per hat.

## 5. Small display sizes (icons, ~30 px badges)

### Takeaway
Practice is to design for silhouette, test at actual size (64/32 px) and simplify or draw separate icon art when the item becomes a blob; I found no source on accessory-specific LOD.

### Cited Findings
- Reduce the icon to its silhouette first; design large then check at 64x64 and 32x32, simplify if it turns into a blob. — [Pixune: How to design game icons](https://pixune.com/blog/how-to-design-game-icons/)
- At small sizes "fine detail disappears, and what stays is shape"; icons sharing a silhouette cause misclicks; back colour cues with shape. — summarised from search results incl. [Game Developer: Icon design rules](https://gamedeveloper.com/design/icon-design-rules-you-should-know) and [itch.io forum](https://itch.io/t/7311447/designing-perk-tiers-and-pixel-art-icons-for-apocalypse-island) (not fetched directly)
- Toontown: "all details have to be big and clear enough" to read at distance. — [TTR blog](https://www.toontownrewritten.com/news/item/287/backstage-moving-fashion-forward)

### Inferences
- For 30 px badges, show the item alone (shop icon) or a head-and-hat crop, not the full chef with tiny accessories; cheek stickers and pins likely need bigger, simplified badge versions.

### Gaps
- No primary source on how dress-up games render worn accessories on tiny avatar badges (LOD or separate art).

## 6. Retrofitting onto characters that are one flattened picture

### Takeaway
Every pro pipeline starts from separated parts with the hidden areas painted in (Live2D's rule). Retrofitting means cutting each chef into at least back ear / head / front ear / far arm / near paw layers and repainting what was behind them; AI layer decomposition (See-through, 2026) can draft this but explicitly struggles with chibi proportions.

### Cited Findings
- Live2D illustration prep: hair split into bangs/sides/back; "do not forget to add the parts that were hidden in the source image"; the face outline is painted so "the area hidden by the hair is also painted and only the skin color is used"; ears separate from the contour; neck drawn larger; arms split into upper arm, forearm, hand; line art and fill merged per part; saved as PSD. — [Live2D: Illustration Processing](https://docs.live2d.com/en/cubism-editor-tutorials/psd/)
- Hidden parts become visible when parts move, so drawing extra area is recommended. — search summary of [Live2D template tutorial](https://docs.live2d.com/en/cubism-editor-tutorials/template/)
- See-through (arXiv 2602.03749): decomposes one anime illustration into ~19 semantic, fully inpainted RGBA layers with inferred draw order, trained on data bootstrapped from commercial Live2D models. — [arXiv: See-through](https://arxiv.org/abs/2602.03749)
- Hands-on test: 23-layer PSD incl. front hair, back hair, face, ears, headwear, handwear, head (inpainted), tail, objects; ~14 GB models, run on a 96 GB GPU, ~2 min inference; listed struggles include "Heavy chibi-style deformation / broken human anatomy" and "Hands or props overlapping the face"; non-human (kemono) characters untested. — [lilting.ch hands-on](https://lilting.ch/en/articles/see-through-anime-layer-decomposition)
- Reviewers caution AI layer tools are a starting point, to be checked by hand. — search summary of [Live2D community / LlamaGen pages](https://community.live2d.com/discussion/2379/seeking-feedback-on-layer-prep-tool-for-live2d-setup)
- Spine/Unity both assume the character is already parts on a rig (identical skeletons for swaps). — [Spine: Skins](https://esotericsoftware.com/spine-skins); [Unity Sprite Swap](https://docs.unity3d.com/Packages/com.unity.2d.animation@10.1/manual/SpriteSwapIntro.html)

### Inferences
- Minimum retrofit per chef for Pocket Café (single pose, canvas): extract (1) far ear, (2) near ear, (3) head-top area under the ears repainted (so a hat can sit there and ears can be removed/tucked), (4) near paw cut out, plus a curled "holding" paw redraw, (5) an ear mask per chef. Store anchors (head-top centre + tilt, eye line, cheek points, paw grip) in a per-chef JSON. Render order at draw time follows the stack in section 2.
- Because the chefs are AI-generated, regenerating each chef "in layers" (ears, head, body, paw as separate transparent PNGs on one canvas, with the head painted under the ears) is likely more reliable than auto-decomposition, given See-through's stated chibi weakness. The separate "chef hat version" picture breaks consistency because it is a new generation; a layered base fixes this by drawing the same head with a different ear layer.

### Gaps
- No data found on AI decomposition quality for animal/chibi characters specifically.
- No source on painting-style (soft vector) retrofits as opposed to anime/pixel art.
