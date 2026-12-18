# Fitting a chef’s hats

Each chef has one portrait and one set of head measurements. Changing chefs keeps the selected item and changes its fit. The game reads the measurements packed into the build. It never scans a player or uses the camera.

## Add or replace a portrait

1. Register the transparent `chefb-<kind>.webp` in `src/art/wear/studio.json` with its dimensions, head and paw locations. Set the face landmarks in `paint.json`. The scanner uses the existing eye points as starting positions and follows the dark connected pixels around each eye.
2. Add the character’s name to `src/art/wear/head-guides.json`. Start with an empty object for a smooth head. For ears, give two closed SVG paths in portrait pixels, near ear first. Trace the root where each ear meets the forehead. The portrait supplies the exact outer edges. Use `curl` for a tuft that should peek through an open band.
3. Check the forehead. The scanner traces visible pixels in a coordinate system rotated to the eye line. The origin is the crown landmark from the pose. When an ear or curl hides that point, `dome` gives the vertical offset of the skull in portrait pixels. Positive values move down. Use `fluff` for a soft or spiky outer layer and `raisedEyes` for eyes that extend above the skull.
4. Rebuild and open the review page. Select **Show bare heads** and **Scan guides**. Check that the eye ovals match the pupils, the blue guide clears the eyes and the ear shading stops at the roots. Choose a chef to inspect all the items. The blue line is the starting position. Each style has its own depth, including the separately approved chef hats.

## Rebuild and review

Run from the repository root with Python, Pillow with WebP support, Node, Playwright and Chromium available. The existing art exporters also use NumPy and SciPy when rebuilding the older artwork.

After changing the frog drawing in `src/art/wear/studio/chefb-frog.svg`, run `node tools/frog-portrait.mjs` first. This compiles the vector drawing into the WebP used by both the scanner and the game.

```sh
python -X utf8 tools/scan_heads.py
cd src
python -X utf8 build.py
python -X utf8 build_site.py
cd ..
python -X utf8 tools/scan_heads.py --check
node tools/test/wardrobe-fit.mjs
node tools/test/head-review.mjs
```

Open `kitchen-review/headwear/index.html` for the offline review. Commit the generated `src/art/wear/heads.json` and rebuilt `index.html` with the artwork. The build checks the input fingerprint and regenerates stale measurements. Only a rescan needs Pillow for this step.

## How the fit works

- The scan measures head tilt, the visible outline, temple span, ear tips and eye bounds. It samples the bottom edge of each painted hat in 64 strips. On first use the game computes the lift needed to clear both eyes and reuses that distance at every display size.
- Closed hats tuck both ears inside. For a new eared chef, trace the head beneath the ears with an open `tuck` path in `head-guides.json`. Start on the left edge below the ear, follow the forehead and end beyond the right ear. The renderer closes this path below the feet and redraws the outline only where it meets fur. Visors, bands and small accessories keep the original ears. Chef hats keep their hand-fitted cuffs and ear openings.
- The frog chef has a shallow notch in the forehead. The cuff rests across both brows. The frog guest has raised eyes, so full hats go behind the portrait and the heart band passes between the eyes. The fit test checks that wide brims touch the chef's forehead at the left, centre and right and that each clip clears the eyes.
- The chef sun hat and witch hat use two paths each in `WIDE_BRIM`. The underside is drawn behind the chef and the front edge casts a shadow on the forehead. Both layers and the clip share the same placement from `studioWideBrim`. Check the space above the glasses and the visible underside at each temple when adjusting these paths.
- The scan cannot recover hidden anatomy or choose where a decorative patch belongs. Inspect new styles on the bunny, fox and frog first. Use `STUDIO_PIN` in `src/zt_studio.js` to attach decorative clips to visible fabric clear of the eyes.

## Wearing several pieces together

- Pass the current look to `paintPlace` and `paintBox` when fitting a full outfit. The near lens determines where the cheek sticker sits. Two-handed items move medals to the sleeve. A bow stays at the collar and changes where the paws grip the item.
- The chef headband, heart boppers and bunny ears follow each chef’s forehead curve in `BAND_ARCS`. On Bunny the band frames the existing ears and carries a bow.
- Guest hats share the chef patterns. `guestPattern` uses each expression's forehead and eye line. `guestTuck` clips the ear silhouette once per portrait. Check all three expressions and a busy kitchen with ingredient rows on the order tickets.
- Run `node tools/test/wardrobe-fit.mjs index.html` after rebuilding. The test compares the opaque pixels of each pin and sticker against the finished outfit, and checks the grip and eye positions.
