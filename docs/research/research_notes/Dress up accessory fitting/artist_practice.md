# Artist practice for wearable items on 2D characters

Scope: how illustrators and character artists make hats, glasses, props and other wearables look worn instead of pasted on, turned into checkable rules for Pocket Café's 10 painted chibi animal chefs (3/4 front view, one paw on hip, one hanging; 30 px badges up to large cards).

Source quality warning: the web material I could reach is mostly short how-to tutorials (Dummies, Dessindigo, DrawingForAll, PoseMy.art, MediBang, Clip Studio, Wacom/Etherington Brothers) plus game-UI blog posts. Several promising pages (the Clip Studio glasses article, the Tuts+ dress-up doll tutorial) carry their key advice in images, or were blocked (HTTP 403). I found no professional write-up from a dress-up or avatar game studio that describes its fitting process. Rules in the "Inferences" sections draw on the cited points plus standard construction practice (head as a 3D form, ellipses in perspective, overlap). They are labelled as inferences and need to be checked by eye against the game's art.

## 1. Making a hat sit on a head (construction, angle, ears)

### Takeaway
Professionals build the hat around the head as a 3D form. They draw the fitted shape first (crown opening as an ellipse slightly larger than the skull at that height), then add brim and details on ellipses that share that centre and tilt. Fit and overlap sell it, and so does the cast shadow, more than surface detail. None of the sources I found cover animal ears directly. The only game precedent (Animal Crossing) treats headwear as a separate layer so that ears stay visible.

### Cited Findings
- "draw a shape that fits around the head before adding brims, textures, and accessories" — [Dessindigo, How to Draw a Hat](https://dessindigo.com/en/blog/drawing-tutorial/how-draw-hat); same principle in [Dummies, How to draw fashionable hats](https://www.dummies.com/article/how-to-draw-fashionable-hats-205046)
- "Map out the crown of the hat close to the head." For snug caps: "Map out the shape of the cap right along the head and over the ears." Hats that rise above the head should rise only slightly above it. — [Dummies](https://www.dummies.com/article/how-to-draw-fashionable-hats-205046)
- Placement landmarks: a trapper hat's curved front edge sits slightly above the eyebrows, covering the forehead, and joins the sides of the hat. A thief cap curves "right above the eyes", covering hair and ears. Warm caps come down over the ears, near the eyes. — [Dummies](https://www.dummies.com/article/how-to-draw-fashionable-hats-205046)
- Brims are ovals that go around the back of the head: "Sketch a wide oval that extends around the back of the head for the brim of a sunhat." A small hat's brim is "a small oval slightly wider than the hat". — [Dummies](https://www.dummies.com/article/how-to-draw-fashionable-hats-205046)
- Fedora construction: an ellipse is centred on each of two axes, and the axes are not parallel (the upper leans slightly one way, the lower more steeply). The front of the crown sits slightly higher than the back, and the brim is wider at the front. Top hat: two ellipses of the same size at the base guide the ribbon or band. — [Dessindigo](https://dessindigo.com/en/blog/drawing-tutorial/how-draw-hat)
- The seam where crown meets brim is a circle in real life, so it becomes an ellipse in perspective. The outer brim is a larger ellipse sharing the crown base's centre. The crown opening should be slightly larger than the skull it covers. Depending on eye level, the brim's curve "smiles" or "frowns". — search-result summaries of tutorials ([Dessindigo](https://dessindigo.com/en/blog/drawing-tutorial/how-draw-hat), [Art in Context](https://artincontext.org/how-to-draw-a-hat)); I could not confirm the "slightly larger than the skull" and "smile/frown" wording on a fetched page, so treat as secondary.
- "Make sure your character's head actually fits inside hats or helmets — try not to draw them too small." Clothes are layers: each piece should look like it sits on top of the one beneath, and garments are built by stacking simple shapes. — [Etherington Brothers, Comics Crash Course 3, Wacom Community](https://community.wacom.com/en-ca/etherington-bros-comics-crash-course-3-character-design-and-costumes)
- Baseball cap: the bottom edge sits just above the ear. Drawing it over the top of the ear makes the hat look too big. — search-result summary of a cap tutorial (low-quality source; [result page](https://library.peoplespharmacy.com/draw-baseball-cap)); treat as anecdotal.
- Avoid perfect symmetry: slight tilts or dents keep a hat from looking like clip-art. — search-result summary of [Art in Context](https://artincontext.org/how-to-draw-a-hat) (not fetched).
- Animal ears: ears sit on the line dividing the front and back of the head, sized against face length (cat ears roughly one third of face length). — [MediBang Paint, characters with animal ears](https://medibangpaint.com/en/use/2022/07/how-to-characters-having-animal-ears); [MediBang, cute animal ears](https://medibangpaint.com/en/use/2023/05/cute-animal-ears)
- Ears plus hat: Anime Outline's cat-ear hat tutorial sketches the hat top with the ears jutting out to the sides, then erases the head and hair the hat covers. — search-result summary of [Anime Outline, How to Draw Anime Hats & Head Ware](https://animeoutline.com/?p=6992) (not fetched)
- Game precedent: in Animal Crossing, headwear became its own clothing category in Wild World, which "allow[ed] the characters' hair and ears to be seen for the first time". In New Horizons some ear-style hats can be worn by the player or any villager. — search-result summary of Animal Crossing wiki pages ([Nookipedia](https://nookipedia.com/wiki/Item:Flashy_Round-Ear_Animal_Hat_(New_Horizons)), [StrategyWiki headwear](https://strategywiki.org/wiki/Animal_Crossing:_New_Horizons/Headwear)); secondary, not fetched.
- Asset pipelines that layer items split a piece into a "behind" part and a "front" part when it must be partly behind and partly in front of the body (example: sword_behind / sword_front). Avatar systems draw layers back-to-front in a fixed order (one listed stack: Back, Body, Cloth, Mask, Hair, Hat, Hand, Effect). — [itch.io forum posts via search](https://itch.io/post/13473456); [UO paperdoll reference](https://uowiki.vercel.app/reference/paperdoll/). Hobbyist sources; describes a common practice, not a studio standard.

### Inferences
Checkable hat rules, for review by eye:
- H1 Fit line: the hat's bottom edge (headband) is an ellipse wrapped round the head at that height, with the same 3/4 turn as the face. On a 3/4 view facing the viewer's left, the ellipse's front centre sits on the face's centre line (muzzle line), not the image centre. The ellipse is narrower on the far side.
- H2 Same tilt: the band ellipse's minor axis is parallel to the head's vertical centre line. If the head tilts, the hat tilts with it (plus any deliberate jaunty extra tilt).
- H3 Opening size: the band is slightly wider than the head at that height, so the head's outline disappears into it. The head outline should never show above or through the band, and the band should never float with a gap.
- H4 Overlap: the hat's front edge overlaps the forehead (it is drawn in front). The back of the band disappears behind the skull. Only the front half of the band ellipse is visible, and the back half is implied.
- H5 Height: the band sits around brow-top to mid-forehead (just above the eyebrows/eye tops for caps, a little higher for chef toques). It sits on the head, not on the ear tips. Chibi heads have huge foreheads, so the band usually covers more of the head top than on a human.
- H6 Bands, stripes, pleats and text on a hat follow ellipses parallel to the band, never straight horizontal lines. Vertical pleats on a toque converge in the same perspective as the head (the far ones are closer together).
- H7 Brim ellipse shares the band's centre and tilt. It is wider at the front and wraps behind the head at the back.
- H8 Ears (from the Animal Crossing and Anime Outline precedents): choose one of four treatments per hat per animal and draw it deliberately.
  - (a) Sits between the ears: band ellipse fits inside the ear bases, ears overlap the hat's sides. Suited to small hats, berets and clips, and to bear/cat/fox/panda.
  - (b) Ears through slits: the hat is drawn with openings and the ear base is overlapped by a fabric lip.
  - (c) Hat in front, ears behind: ears are hidden by the hat or peek out from behind it. Needs a "back" layer for ears and a "front" layer for the hat.
  - (d) Floppy or long ears (bunny) come out under or through the hat and hang in front of it.
  This needs front/back splits per animal, just like the sword_behind/sword_front practice.
- H9 Per-head variants: with 10 differently shaped heads (round bear, tall-eared bunny, cloud with no ears, beakless/beaked birds), one hat drawing cannot fit all. Professional avatar games either redraw or adjust a hat per head, or design hats that avoid the ear zone. Budget a per-character fit pass (anchor point, scale, rotation, and an ear treatment from H8).

### Gaps
- No professional source found that documents how dress-up or avatar games (Animal Crossing, Toca Boca, Pokémon avatars) handle hats with animal ears in production, for example per-species variants versus masks.
- I could not fetch the Loomis or Proko "head as sphere, hat on top" material. The ellipse-and-centre-line rules above (H1, H2, H4) are standard construction practice stated as inference, not quoted.
- Exact band height for chibi proportions is not given in any source. It needs testing on the game's art.

## 2. Glasses on stylized faces

### Takeaway
Treat the glasses front as a flat plane (a rectangle) floating just in front of the face sphere and turned with the head. The near lens and temple are larger and stronger, the far ones smaller, lighter and closer to the face edge. Goggles, unlike glasses, wrap the face's curve.

### Cited Findings
- Practise "placing a rectangle in space in front of a sphere", then apply it to simple head shapes, "always keeping the rectangle flat". Frame designs are fitted into that rectangle. — [Etherington Brothers, How To Draw Glasses & Goggles, Clip Studio](https://www.clipstudio.net/how-to-draw/archives/167309)
- "Goggles, unlike most glasses, fit to the form of the face." Flat-lensed goggles that sit further from the face: "just extend the cylinders." — [Clip Studio / Etherington Brothers](https://www.clipstudio.net/how-to-draw/archives/167309)
- "the parts closer to the viewer should appear slightly larger than those farther away"; "Make sure the farther temple is drawn slightly smaller than the one closer to the viewer"; "make the lines thinner and lighter as they recede"; "make the closer parts slightly darker and the farther ones a bit lighter"; shade "the inner parts of the frame and the lower edges". — [DrawingForAll, How to Draw Glasses](https://www.drawingforall.net/how-to-draw-glasses/)
- Tinted lenses: "use even shading across the lenses to make them dark while leaving a few light lines to represent highlights". Reflections: several soft strokes "all drawn in one direction". — [DrawingForAll](https://www.drawingforall.net/how-to-draw-glasses/)
- An angle-study exercise: draw the same glasses front, 3/4 and profile, working from real glasses or photos. — search-result summary of [SkyRye Design glasses guide](https://skyryedesign.com/?p=112819) (not fetched)
- In 3/4 views the face features shift off-centre, with the nose at the three-quarter point. — search-result summary of Walter Foster, *Drawing: How to Draw 1* ([O'Reilly](https://www.safaribooksonline.com/library/view/drawing-how-to/9781560100119/xhtml/ch17.html))

### Inferences
Checkable glasses rules:
- G1 Plane: the line through both lens centres is parallel to the line through both eye centres, with the same tilt.
- G2 Centring: each lens is centred on its eye. The bridge sits on the muzzle/snout centre line (the 3/4 centre line, not the image centre), at or just above the eye-top line where a snout begins.
- G3 Far lens: in 3/4 the far lens is narrower (foreshortened, as an ellipse or squashed shape) and sits close to or slightly overlapping the far face edge. It must not stick out past the cheek silhouette into empty space unless the frame is deliberately oversized. The near lens is full width.
- G4 Temples: the near temple runs back along the side of the head toward the ear base and disappears behind the ear or into fur. The far temple is mostly hidden behind the head; at most a short stub shows. Temples never cross in front of an ear that is closer to the viewer than the head side.
- G5 Tint: tinted lenses are semi-transparent at a low enough opacity that the eye shapes and highlights still read. Add one-direction glare strokes in the light's direction. Fully opaque only for a deliberate "cool shades" item.
- G6 Ears and snout: on animals with long snouts (fox), the bridge rests where the snout meets the forehead. On beaked birds (chick, penguin), the bridge rests above the beak base. This is an inference from G2 and needs per-species checks.
- G7 Line: near frame line is thicker and darker than the far frame (DrawingForAll), matching the character's own near/far line weight.

### Gaps
- The Clip Studio article's guidance on placement, 3/4 view and temple routing sits in diagrams I could not read. No written source found on glasses for animal or snouted chibi faces specifically.

## 3. Paws and hands holding props

### Takeaway
The prop decides the grip. Fingers (or the mitten paw's front edge) must visibly wrap around and overlap the handle, with the thumb opposing. The object must make contact and show weight through the wrist angle. "Floating" props, where every finger does the same thing, are the named failures.

### Cited Findings
- Grip types. Power grip: "fingers wrap firmly, knuckles form a curved arc, the thumb locks over or against the fingers, and the palm makes strong contact"; a weak-looking power grip usually means the fingers don't wrap far enough. Precision grip: fingertips do the work and "Precision grips are selective". Support grip: fingers hook, the wrist angles against the weight, and "Support grips look wrong when the wrist stays neutral." — [PoseMy.art, Drawing hand holding object guide](https://posemy.art/blog/drawing-hand-holding-object-guide/)
- Contact: "Real fingers press, wrap and slightly compress against whatever they're touching"; without contact the object looks like it is floating. — [PoseMy.art](https://posemy.art/blog/drawing-hand-holding-object-guide/)
- Workflow: place the object near the hand first, then fit the hand to it. Set the thumb first, then decide which fingers are active or support. "Avoid perfect symmetry. Let the object dictate the grip." Common mistakes: object floating, every finger the same, thumb not participating, palm flat, wrist neutral under load. — [PoseMy.art](https://posemy.art/blog/drawing-hand-holding-object-guide/)
- Proko's lesson covers the hand and fingers wrapping objects, and skin/fat pads compressing to show grabbing. A comment advises "have the fingers wrap around the whole cylinder". — [Proko, Hands Holding Stuff N Things](https://www.proko.com/course-lesson/hands-holding-stuff-n-things/notes) (lesson body is video; written notes are thin)
- A palm supporting an object should conform around it. Fingers can angle diagonally instead of sitting perpendicular to the object. — search-result summary of [Clip Studio Tips](https://tips.clip-studio.com/fr-fr/articles/3251?org=1) (not fetched)
- Strain drawn into a bag handle conveys the weight inside it. — search-result summary of [Pencil Kings](https://www.pencilkings.com/?p=2685) (not fetched)

### Inferences
Checkable rules for mitten paws (chibi):
- P1 Overlap: the handle passes behind the paw's front (finger) edge and emerges on both sides, or above and below. At least one finger bump or the paw outline crosses in front of the handle. A prop drawn fully on top of the paw reads as pasted on.
- P2 Thumb: a small thumb bump on the opposite side of the handle from the fingers (visible on the near side in a 3/4 view) is the cheapest way to show grip on a mitten paw.
- P3 Axis: the handle's long axis runs diagonally across the paw, roughly along the line from the inner palm towards the base of the little finger. It should not be vertical or exactly parallel to the arm, and the prop's centre of mass sits on the side that makes sense for its weight.
- P4 Weight by prop: a light whisk or spoon gets a precision/power grip near the handle end, head up and tilted outward. A lollipop or flower is held upright with a slight outward lean. A balloon uses a support/hook grip on the string, the string runs taut upward from the paw, and the balloon floats above the head line without covering the face.
- P5 Contact shadow: a small, soft, darker shape where the paw overlaps the handle, plus the paw's shadow on the prop. This puts both in one light.
- P6 Hanging arm vs hip arm: props go in the hanging paw (the hip paw is occupied). The paw may need redrawing as a closed or curled mitten instead of the relaxed open one. This is an art-asset change, not just placement, and supports making a "holding" paw variant per character.
- P7 Scale: the prop is sized to the character (chibi props are oversized relative to realism, but the grip area matches paw width so the paw can close round it).

### Gaps
- No source found specific to chibi or mitten-paw grips, or to game avatars swapping held items on a fixed pose. P1 to P7 are inferences from the general grip guidance.

## 4. Style matching (line, light, shading, palette, contact shadows)

### Takeaway
An accessory looks worn when it obeys the same rendering rules as the character: one light direction, the same outline treatment, the same shading steps and saturation range. It also needs cast and contact shadows where it touches the body. The shadow under a hat edge is singled out as what gives a hat "physical presence".

### Cited Findings
- Cast shadow: the part of a cast shadow closest to the object is usually the darkest value. Shadow length depends on light angle (side light gives longer shadows, front light shorter). — search-result summaries of [Dummies, Drawing light and shadows](https://dummies.com/article/drawing-light-and-shadows-200446) and [Creative Bloq, facial shadows](https://www.creativebloq.com/digital-art/3-top-tips-mastering-facial-shadows-81516089) (not fetched)
- Hat brim shadow: identify the light source first. Brim width and curvature control shadow length. Hard light gives crisp edges, soft light blurred edges. Smooth skin gets a consistent, slightly soft edge, and textured hair or fur gets short uneven edge strokes. — search-result summary of [cypaint, how to paint shadow under a hat](https://cypaint.com/article/how-to-paint-shadow-under-a-hat) (low-to-medium quality)
- Without "that sharp, aggressive line of shadow cast by the brim across the eyes, the hat has no physical presence" — search-result quote of a low-quality page ([Penumbra Zone](https://status.penumbra.zone/reviews/this-simple-cowboy-hat-drawing-technique-saves-artists-hourssee-how-6348568)). Treat cautiously: same idea as the item above.
- Shadows on hats follow the edges' movement. Shade the hollow inside a crown and the inside of the hat. — [Dessindigo](https://dessindigo.com/en/blog/drawing-tutorial/how-draw-hat)
- Glasses: shade inner frame parts and lower edges; near parts darker and far parts lighter. — [DrawingForAll](https://www.drawingforall.net/how-to-draw-glasses/)
- Keep a consistent visual style across all icons and the UI. — [Game Developer, Icon design rules you should know (Iuliana U, 2020)](https://gamedeveloper.com/design/icon-design-rules-you-should-know)

### Inferences
Checkable style rules:
- S1 Outline: same stroke width (scaled to the same on-screen size) and same colour logic as the character. Pocket Café uses warm, same-hue darker outlines, so a white hat gets a warm grey-brown outline, not black or pure grey. The outer silhouette line is slightly thicker than internal lines, as on the character.
- S2 Light: one light direction for all items, the same as the characters (identify it from the existing chef art, e.g. top-left). Highlights and shadows on the hat, lens glare and prop are on the same sides as the character's.
- S3 Shading steps: the same number of tone steps and the same edge softness as the character's fur.
- S4 Saturation and value: item colours stay inside the character palette's saturation range. Accessory brights should not out-saturate the character's brightest colour unless the item is meant to pop. Avoid pure white or pure black fills.
- S5 Contact shadow: a soft, darker band on the forehead or fur directly under the hat band. It is darkest at the edge, follows the band's ellipse, and is offset away from the light. The same applies under glasses frames (a faint line on the cheek), under clips and pins, and where a paw overlaps a handle.
- S6 Occlusion both ways: the item darkens the body where it touches, and the item's own underside (inside of brim, lower lens rims, inner crown) is darker too.
- S7 Fur interaction: where fur meets the hat edge, a few fur strands or a soft fur edge overlap the band at the sides (cheek fluff, ear-base tufts). This hides the hard seam, the same trick as "erase the head and hair the hat covers, then redraw edges" (Anime Outline approach).

### Gaps
- No professional source found giving numeric line-weight or shadow-opacity values for game accessory art. Values need to be set from the existing chef art.

## 5. Readability at small sizes (30 px badges to big cards)

### Takeaway
Small sizes are carried by silhouette, simplification and contrast, not detail. Design at large size, test at the real small sizes, and simplify or make a separate small version when an item turns into a blob.

### Cited Findings
- "An icon should be easy to distinguish from all others by it's shape alone." "The more elements an icon has, the less contrast there is, the more time and effort it requires to be identified." Design for small size: icons "are there to be useful first and look beautiful second"; fine details become "a jumbled mess". "shape must still be the first thing that people notice." — [Game Developer, Iuliana U](https://gamedeveloper.com/design/icon-design-rules-you-should-know)
- Silhouette test: fill the icon solid black; if items are still distinguishable, the set reads fast. Hairline details vanish at small sizes; use chunky shapes and bold outlines. Design at large size, then check at 64×64 and 32×32, and simplify if it becomes a blob. — search-result summaries of game-icon guides ([Pixune](https://pixune.com/blog/how-to-design-game-icons/), [GamineAI](https://gamineai.com/blog/creating-game-icons-and-logos-design-principles-game-branding)); pixel thresholds are rules of thumb.
- "If your icon doesn't communicate its idea clearly at 60×60 pixels, it's too complicated." — search-result summary ([Mobilegamer.biz](https://mobilegamer.biz/how-to-make-an-iconic-icon/))
- Test on white, dark grey and black backgrounds. — search-result summary of a game-icon guide (same set as above)
- Photo-level detail doesn't work at small sizes. — [Apple HIG, App icons](https://developer-rno.apple.com/design/human-interface-guidelines/foundations/app-icons) (via search summary)
- Small icon sizes need unnecessary details removed and strokes aligned to pixels. — search-result summary (icon design article, [Wikipedia: Icon design](https://www.wikipedia.org/wiki/Icon_design))

### Inferences
- R1 At 30 px, a worn item should still change the chef's silhouette (hat height, glasses as a dark band across the face, held item sticking out past the body). Items that don't change the silhouette (tiny pins, cheek stickers) will not read at badge size; accept that, or exaggerate them for badges.
- R2 Make a separate simplified badge version for items with fine detail (drop pleats, glare strokes and small shading; keep outline, main colour and one shadow). Alternatively, render the full chef card large and downscale with good resampling, then check whether the item survives.
- R3 Exaggerate: chibi items can be 1.2 to 1.5 times "realistic" size, especially held props and glasses rims, to survive downscaling. This is an inference consistent with chunky-shape guidance, and the exact factor needs testing.
- R4 Test every item on every chef at 30 px, 64 px and card size on light and dark backgrounds before sign-off.

### Gaps
- No source specific to wearable items on small character badges (as opposed to standalone icons).

## 6. Common mistakes that make dress-up items look pasted on

### Takeaway
The recurring failures across sources are: hats not fitted to the head's 3D form (too small, straight-edged, floating), no overlap or occlusion, no contact or cast shadow, props floating in paws, symmetry and stiffness, and style mismatch (lines, light, detail level) between item and character.

### Cited Findings
- Hats drawn too small for the head. — [Etherington Brothers / Wacom](https://community.wacom.com/en-ca/etherington-bros-comics-crash-course-3-character-design-and-costumes)
- Hats not built from a fitted shape around the head first. — [Dessindigo](https://dessindigo.com/en/blog/drawing-tutorial/how-draw-hat); [Dummies](https://www.dummies.com/article/how-to-draw-fashionable-hats-205046)
- Perfect symmetry makes a hat look like clip-art. — search-result summary of [Art in Context](https://artincontext.org/how-to-draw-a-hat)
- Cap edge drawn over the ear top makes the hat look too big. — anecdotal search-result summary ([result page](https://library.peoplespharmacy.com/draw-baseball-cap))
- Missing brim shadow means "no physical presence". — low-quality source ([Penumbra Zone](https://status.penumbra.zone/reviews/this-simple-cowboy-hat-drawing-technique-saves-artists-hourssee-how-6348568))
- Held objects floating, every finger identical, thumb idle, palm flat, wrist neutral under load. — [PoseMy.art](https://posemy.art/blog/drawing-hand-holding-object-guide/)
- Far temple and lens drawn the same size as the near ones (no perspective). — [DrawingForAll](https://www.drawingforall.net/how-to-draw-glasses/)
- Inconsistent style across a set of icons or UI. — [Game Developer](https://gamedeveloper.com/design/icon-design-rules-you-should-know)

### Inferences
A pasted-on checklist for reviewing each chef × item combination (Pocket Café specific):
1. Is the hat band a curved ellipse matching the head's turn (H1, H2), or a straight or frontal shape?
2. Does the head outline vanish cleanly into the hat, with no gap, no skull line through the hat, and no hat wider than the head by a visible margin (H3)?
3. Is there a soft contact shadow under the band, offset away from the light (S5)?
4. Are the ears handled deliberately (H8), with no ear cut off by a hard edge and no hat floating on the ear tips?
5. Glasses: centred on the eyes, far lens smaller and tucked toward the far face edge, temples going back toward the ears (G1 to G4)?
6. Held item: does the paw overlap the handle and is a thumb shown (P1, P2)? Is the item angled with weight, not vertical and floating (P3, P4)?
7. Same outline colour and weight, light side, shading steps and saturation as the chef (S1 to S4)?
8. Is it still readable at 30 px (R1 to R4)?
9. Does one item drawing reused across all 10 heads with only a moved anchor look right on each? If not, this is the expected outcome: per-character fit variants (or front/back layer splits) are the professional norm for differently shaped heads (H9, and the layer-split practice in section 1).
- About the chef hat: a set-consistency inference from the Game Developer "consistent visual style" rule and S1 to S4. If one hat (the chef toque) was drawn at a different rendering level, outline treatment or light direction from the other painted items, it will read as off even if well placed. Redraw it under the same S-rules, not just reposition it.

### Gaps
- No interviews or postmortems found from dress-up or avatar game artists (for example Animal Crossing, Toca Boca, Pokémon avatars, Pet Society) describing their accessory fitting QA. A targeted search of GDC Vault talks or ArtStation breakdowns, outside the budget of this pass, may yield them.
