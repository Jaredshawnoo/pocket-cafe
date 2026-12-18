# Practical pipelines for fitted, style-consistent accessories on AI-generated 2D raster characters (small team, HTML canvas, 2026)

Local context checked in the repo (not web-sourced): the chef pictures in `src/art/characters/` are RGBA WebP, roughly 245-456 px wide by 470-875 px tall, 24-53 KB each (`chef-*.webp` and `chefb-*.webp`, 20 files, 1.9 MB for the whole characters folder). The built `index.html` is about 7.2 MB.

## Option A: shared painted item sprites + per-character fit data + occlusion masks (and how masks are cut)

### Takeaway
This is the standard way rigid accessories are fitted everywhere (anchor or attachment points per body, plus front/back layer splitting), and it is the only option that works today with text-to-image only. The ear and paw "redraw in front" layers can be cut semi-automatically with a point-prompted segmenter (SAM 2) or BiRefNet-style matting, but for 10 flat cartoon characters a hand-drawn or hand-corrected mask per character is quick and the most reliable.

### Cited Findings
- Roblox's avatar system fits rigid accessories by attachment points: non-rendered markers on the body, with rigid accessories attached "according to the attachment points around the character's body"; layered clothing uses cage meshes that define the outer boundary clothing stretches over. Roblox also ships a tool that auto-adds attachment points to models that lack them. — [Roblox Creator Docs: Avatar](https://create.roblox.com/docs/art/avatar)
- An indie cosmetics guide says hats should use a head socket and, because "avatars have different head shapes", hats should be designed "slightly loose or have adjustable straps (visually) to minimize clipping". — [AeroBeat cosmetics guide](https://aerobeat-workouts.github.io/aerobeat-docs/guides/cosmetics)
- 2D paper-doll practice for things that must be both behind and in front of the body is to split the item into two layers, "one that is drawn before the body and one that is drawn after the body" (LPC cape example). — [LPC / OpenGameArt](https://lpc.opengameart.org/node/147710)
- For "ears in front of a hat" in Don't Starve modding, the suggested fix was to draw the ears into the hair/hat art rather than as a separate layer; another suggestion was to treat the hat as a hair-style variant, or put the hair below the hat in a separate child sprite with lower sort order. — [Klei forums thread 141514](https://forums.kleientertainment.com/forums/topic/141514-character-hat-and-hairear-displaying/)
- SAM 2 takes point prompts and returns a mask for the object at that point; negative points (`positive: False`) carve away unwanted regions; masks can be exported as polygons and decoded to a binary mask. — [Roboflow SAM 2 docs](https://docs.roboflow.com/models/supported-models/sam2); [Roboflow: What is SAM 2](https://blog.roboflow.com/what-is-segment-anything-2/); [SAM 2 paper](https://arxiv.org/pdf/2408.00714.pdf)
- No source found evaluating SAM 2 on cartoon characters or on sub-parts like ears; results on stylized art need manual checking and possibly several positive/negative points for thin shapes. — (absence noted from the same searches)
- BiRefNet (ZhengPeng7/BiRefNet, MIT) is a high-resolution dichotomous segmentation / background-removal model; a lite Swin-tiny variant exists; it loads via Hugging Face `AutoModelForImageSegmentation` with `trust_remote_code=True`; ComfyUI nodes and fal.ai host it. RMBG-2.0, built on the same architecture, is CC-BY-NC-4.0 (non-commercial). ToonOut fine-tunes BiRefNet for anime-style background removal. — [BiRefNet GitHub](https://github.com/ZhengPeng7/BiRefNet); [Hugging Face model card](https://huggingface.co/ZhengPeng7/BiRefNet); [BiRefNet_lite](https://huggingface.co/ZhengPeng7/BiRefNet_lite); [ToonOut arXiv 2509.06839](https://www.arxiv.org/pdf/2509.06839)
- Gemini's newest image model (listed as `gemini-nano-banana-3`) is documented as offering object segmentation and layer decomposition (raster PNG layers), which could output part masks directly. — [Google AI Studio image generation docs](https://aistudio.google.com/docs/image-generation)
- Qwen-Image-Layered (open weights, Dec 2025, CVPR 2026) decomposes one RGB image into a chosen number of RGBA layers (3-8; default 4), recommended at 640 px, with a Gradio app exporting PSD/zip and a ComfyUI workflow; a third-party tutorial warns official examples are often cherry-picked. — [arXiv 2512.15603](https://arxiv.org/abs/2512.15603); [Hugging Face card](https://huggingface.co/Qwen/Qwen-Image-Layered); [GitHub](https://github.com/QwenLM/Qwen-Image-Layered); [ComfyUI docs](https://docs.comfy.org/tutorials/image/qwen/qwen-image-layered); [DataCamp tutorial](https://www.datacamp.com/tutorial/qwen-image-layered)

### Inferences
- The "pasted on" look for ears is a layering problem, not a drawing problem: a hat must be split into a back part (behind the head/ears, e.g. the inside of a brim or crown back) and a front part, and the character's ears (and paws for held items) must be redrawn on top where they should overlap. For tall-eared animals (bunny, fox, cat) a hat normally sits between or in front of the ears, so the ear mask is drawn over the hat's lower edge; for round-eared ones (bear, panda) the hat brim sits over the ears instead. This should be per-character per-slot data ("ears over hat: yes/no"), not one rule.
- Mask cutting, in order of practicality for 10 characters: (1) hand-paint ear and paw masks at the character picture's own resolution in any editor (Figma/Photopea): 20-30 masks total, minutes each, fully controllable; (2) use SAM 2 point clicks (e.g. via a hosted demo or a small local script) to get a first cut, then hand-correct; (3) for "ear" masks a cheap automatic heuristic is alpha plus a horizontal cut line: everything opaque above the head-top line and outside the skull circle is ear. BiRefNet is a whole-object matting tool, so it is useful for cleaning item sprite edges (painted on a plain background), less for ear parts.
- Fit data per character per slot should be: anchor point (e.g. head-top centre, eye-line centre, right-paw grip point), scale, rotation, plus an optional "hat width" target taken from the measured head width; this mirrors Roblox attachment points in 2D.
- Making hats "slightly loose" visually (wide brims, soft bands that cover the head-top edge) hides small mis-fits, per the indie guidance.
- Held items need the same trick as ears: a paw/finger mask redrawn over the item handle gives the "gripped" look; otherwise items always look stuck on top.

### Gaps
- No published case study found of an indie team doing exactly this (AI raster characters + shared AI item sprites + ear masks). The technique is assembled from 3D avatar docs and 2D paper-doll forum practice.
- No benchmark found of SAM 2, BiRefNet or Qwen-Image-Layered on flat chibi characters; quality on ears/paws is unverified.

## Option B: generate the character wearing the item with an editing / inpainting model, then extract the item layer

### Takeaway
Editing models in late 2026 can put a hat on a character while largely keeping identity, but most (OpenAI's gpt-image family included) treat masks as guidance only and may change pixels outside the mask, so "difference against the original" extraction is noisy. Google's newest Nano Banana model documents a hard binary mask that preserves unmasked pixels, plus native transparency and layer decomposition, which makes it the most promising route if access is available. All of these need access the developer does not have today (an edit API or Figma Weave).

### Cited Findings
- OpenAI image docs: "Masking with GPT Image is entirely prompt-based"; "The model uses the mask as guidance, but may not follow its exact shape with complete precision"; with multiple input images the mask applies to the first one. The mask must have an alpha channel and match the image's format and size (<50 MB). Edits accept multiple reference images. — [OpenAI image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- OpenAI docs list current Image API models as `gpt-image-2.5-sunburst` (precision editing) and `gpt-image-2.5-flare` (fast), and also refer to 2.6 versions; naming on the page is inconsistent. `input_fidelity` applies to earlier models; for `gpt-image-2` every input is processed at high fidelity automatically. Docs warn the model "may occasionally struggle to maintain visual consistency for recurring characters". Transparent output via `background: "transparent"` with PNG/WebP. Historical GPT-Image-2 pricing ~ $0.006 / $0.053 / $0.211 per 1024x1024 image (low/medium/high). — [OpenAI image generation guide](https://developers.openai.com/api/docs/guides/image-generation)
- `input_fidelity` "controls how much effort the model exerts to match the style and features, especially facial features, of input images" (edits endpoint). — [OpenAI API reference: images.edit](https://developers.openai.com/api/reference/python/resources/images/methods/edit/); [Cookbook: high input fidelity](https://developers.openai.com/cookbook/examples/generate_images_with_high_input_fidelity)
- Community reports (anecdotal): gpt-image-2 ignored input transparency (transparent areas came back white) and produced content outside the mask; gpt-image-1.5 filled a mask area with black and returned a fake checkerboard instead of transparency; gpt-image-1 "completely disobeys mask hinting"; with `input_fidelity` high plus a mask, the model deviates more inside the mask. — [OpenAI forum: masks and transparency (May 2026)](https://community.openai.com/t/understanding-how-gpt-image-models-on-edits-see-mask-and-transparency/1381752); [Mask ignored thread](https://community.openai.com/t/mask-is-completely-ignored-in-the-image-edit-api/1350867/2); [GPT Image 2 masking issue](https://community.openai.com/t/gpt-image-2-masking-issue/1379510)
- Google Gemini image docs (Nano Banana family): text-prompted add/remove/modify edits, multi-turn editing, up to 14 reference images. On `gemini-nano-banana-3`: "hard mask-based editing restricts edits to the white region of a binary PNG mask while keeping unmasked black pixels preserved" (PNG only, same size as base image, white >127 editable); transparent RGBA PNG output via `response_format.background: "transparent"`; alpha-preserving edits of existing transparent PNGs; object segmentation and layer decomposition. Prompt cues like "checkerboard" or "white background" reduce transparent edge quality. All outputs carry a SynthID watermark. Model list also includes Nano Banana 2.1, Nano Banana 2, Nano Banana Pro (`gemini-3-pro-image`) and legacy `gemini-2.5-flash-image`. — [Google AI Studio image generation docs](https://aistudio.google.com/docs/image-generation)
- At the 2025 Nano Banana (2.5 Flash Image) preview launch, "character consistency reliability" was listed as a known limitation. — [Vercel AI Gateway model page](https://vercel.com/ai-gateway/models/gemini-2.5-flash-image); Google's launch post: [Introducing Gemini 2.5 Flash Image](https://developers.googleblog.com/en/introducing-gemini-25-flash-image/)
- FLUX.1 Kontext's paper claims strong character preservation over multiple iterative edits (KontextBench has a character-reference category). BFL's prompting guide: name what must stay fixed; vague transformations wipe identity, narrow "change only the clothing" edits keep it. A gateway FAQ reports artifacts creep in after about six chained edit turns. — [Kontext paper arXiv 2506.15742](https://arxiv.org/html/2506.15742v2); [BFL Kontext prompting guide](https://docs.bfl.ai/guides/prompting_guide_kontext_i2i); [Vercel Kontext FAQ](https://vercel.com/ai-gateway/models/flux-kontext-pro/faq); [BFL character consistency (FLUX.2 multi-reference)](https://docs.bfl.ai/guides/usecases_editing_character_consistency)
- Scenario's outfit-consistency guide uses "Edit with Prompts" (character as reference + outfit as additional image, GPT Image model) or "Style Reference" mode with a fixed outfit prompt and a varied character description; it notes newer models (Nano Banana Pro, Seedream 5.0 Pro) need fewer steps. It does not cover extracting item layers. — [Scenario help: Generate Highly Consistent Outfits](https://help.scenario.com/articles/6412500128-generate-highly-consistent-outfits)
- LayerDiffuse ("latent transparency") can generate a transparent foreground layer conditioned on a given background (SDXL; Forge extension offers background+blended→foreground models); LASAGNA (2026) does background-conditioned foreground generation in one framework. — [LayerDiffuse arXiv 2402.17113](https://arxiv.org/html/2402.17113v4); [sd-forge-layerdiffusion](https://github.com/bathula7036/sd-forge-layerdiffusion); [LASAGNA arXiv 2601.15507](https://arxiv.org/pdf/2601.15507v1)
- Figma Weave (Figma's acquisition of Weavy) is a node-based image/video tool with Nano Banana (incl. Nano Banana Pro), FLUX.2, Ideogram and Seedream nodes, plus editing nodes such as masking; Weavy's own help lists "Flux Kontext Multi Image" and "Flux Kontext LoRA" edit nodes. Weave plans are separate from Figma plans: free tier 150 credits/month; paid plan prices differ between third-party sources ($19-24/month Starter); top-ups $10 per 1,000-1,200 credits; API workflow runs Enterprise only. — [Figma blog: Introducing Figma Weave](https://www.figma.com/blog/welcome-weavy-to-figma/); [Figma blog: Nano Banana Pro in Weave](https://www.figma.com/blog/creativity-meets-precision-with-gemini-3-pro-with-nano-banana/); [Figma blog: Weave TL;DR](https://www.figma.com/blog/the-tldr-on-figma-weave/); [Weave pricing](https://weave.figma.com/pricing); [Weavy help: plans](https://help.weavy.ai/en/articles/12267070-weavy-s-subscription-plans); [Wireflow pricing summary](https://www.wireflow.ai/blog/figma-weave-pricing); [Banani pricing summary](https://www.banani.co/blog/figma-pricing-and-credits)

### Inferences
- Extraction approaches, from most to least reliable: (1) ask the model for the item alone on transparency while giving the dressed character as reference ("same hat, isolated, transparent background"), then place it with Option A fit data; (2) hard-mask edit (Nano Banana 3) restricted to the hat region, then `item = edited pixels where |edited - original| > threshold` inside the mask, cleaned with a small erode/feather; (3) prompt-only edit then difference matte over the whole image: fails when the model shifts or recolours the character, which OpenAI's own docs say can happen.
- Differencing has a built-in ear problem: where the hat covers an ear, the difference shows hat; where the ear is in front of the hat, the difference shows nothing; that is actually the desired "ears in front" result, so a hard-masked edit followed by differencing gives a correctly occluded item for that one character only. It is not reusable on other characters, so Option B per character per item means 10 x 40 = 400 edits and reviews.
- Best use of Option B for this project is as a reference generator: dress each character once per hat family to see how the hat should sit over that animal's ears, then use that to set Option A's anchor, scale and ear-over/under flag, and to paint ear masks.
- The Figma MCP connected in this coordinator's session exposes `weave_*` tools (e.g. run model, list tools). Whether the developer's Figma account can run Weave edit models through it is unverified, but it is worth one test before paying for another API.

### Gaps
- No independent measurement found of how often each 2026 editing model leaves unmasked pixels bit-identical; Google's hard-mask claim is from its own docs only.
- Could not fetch Weavy's edit-model comparison page (HTTP 403), so the exact Weave edit node list and mask support is unconfirmed.
- OpenAI model names (`gpt-image-2.5-sunburst`/`flare`, 2.6) come from a long docs page whose naming is inconsistent; verify before use.

## Option C: pre-rendered full pictures per character per hat

### Takeaway
Pre-rendering every character with every hat gives the best fit but costs 200 extra pictures per pose (10 x 20) and several MB, and still needs the same identity-preserving edit access as Option B. A hybrid (pre-render only "head tops", or only the few hats that interact with ears) is cheaper.

### Cited Findings
- 2D modders sometimes treat a hat as a hair-style variant, i.e. a pre-drawn combined head piece, rather than a free layer. — [Klei forums thread 141514](https://forums.kleientertainment.com/forums/topic/141514-character-hat-and-hairear-displaying/)
- MDN recommends pre-rendering repeated or static parts once to an offscreen canvas and copying with one `drawImage()` per frame; converting unchanging results to an `ImageBitmap` is faster. — [MDN: Optimizing canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

### Inferences
- Size estimate from the repo's own files: chef pictures average roughly 33 KB each. Full pictures: 10 chefs x 20 hats x ~35 KB ≈ 7 MB per pose (14 MB if both `chef-` and `chefb-` sets are needed), which alone exceeds a "few MB" budget and would double `index.html`.
- Head-crop variant: storing only the top third of each picture (head + hat, ~300 x 250 px) as a patch drawn over the base picture might cut that to roughly 10-15 KB each, about 2-3 MB for 200 patches; still large and still requires an edit model.
- Option A's cost is tiny by comparison: 40 shared item sprites at a few KB each plus 10-20 small ear/paw masks (single-channel shapes compress very well) is likely well under 1 MB, plus a few KB of JSON fit data.

### Gaps
- No external benchmark found for WebP sizes of this exact art; the numbers above are estimates from the repo's current files.

## Keeping many AI-generated items consistent in style, scale and perspective

### Takeaway
Consistency comes from fixing everything but the item: one reference image (ideally one of the existing chefs or an approved item) used as a style reference, one fixed prompt template, items generated in batches on one sheet at a fixed view, then normalised in post (crop to alpha bounds, scale to a target width in "head units").

### Cited Findings
- Scenario: keeping the prompt identical "ensures consistency in colours and style"; Style Reference mode uses an image as a style guide rather than recreating it; custom style models trained on roughly 15-50 reference images match a studio style; ControlNet plus Style Reference is used to reskin whole sets consistently. — [Scenario: training custom style for inventory items](https://scenario.com/post/training-custom-style-for-inventory-items); [Scenario: Match-3 icons](https://help.scenario.com/articles/4516993982-designing-icons-for-a-match-3-game); [Scenario: reskin isometric assets](https://www.scenario.com/blog/reskin-game-assets-ai-isometric-art); [Datastudios review](https://www.datastudios.org/post/scenario-custom-trained-ai-game-asset-generation-style-consistency-and-pricing-explained)
- Wild Blueberry Games used shapes as reference and ControlNet modes to craft armour sets "while maintaining consistency in style and quality". — [Scenario case study](https://www.scenario.com/case-studies/wild-blueberry-games)
- Google's prompting guide says the model analyses the original image's style, lighting and perspective to keep edits natural and consistent across a series. — [Google: How to prompt Gemini 2.5 Flash Image](https://developers.googleblog.com/zh-hans/how-to-prompt-gemini-2-5-flash-image-generation-for-the-best-results/)
- Snap's Lens Studio accessory generator advises keeping designs consistent across all variations. — [Snap Lens Studio: Face ML generation](https://developers.snap.com/lens-studio/features/genai-suite/face-ml-generation)
- Gemini accepts up to 14 reference images per request. — [Google AI Studio image generation docs](https://aistudio.google.com/docs/image-generation)

### Inferences
- With text-to-image only (Figma today), the levers are: one sheet per item family (all hats on one sheet, same "front view, slight 3/4 from above, flat cel shading, 3 px dark brown outline, soft top-left light" wording copied verbatim from the chef prompts), one item per grid cell, plain flat background, and re-rolling outliers rather than accepting them. The chef hat that "doesn't match" is the classic outlier and should be re-rolled on a sheet together with already-approved hats so the model sees the target style in the same image.
- With reference-image access (Weave, Gemini, gpt-image edits), pass an approved hat plus a chef picture as references for every new item: this matters more than seeds, which are not exposed by most hosted 2026 models.
- Post-normalisation should be scripted: trim to alpha bounds, record the item's "fit line" (e.g. hat inner-band bottom edge, glasses bridge centre, handle grip point) once per item, and scale to a target fraction of each character's measured head width.

### Gaps
- No source found quantifying seed reproducibility for gpt-image or Nano Banana; not documented in the pages read.

## Canvas compositing techniques

### Takeaway
Everything needed is in standard Canvas 2D: draw back layer, character, item, then redraw the ear/paw mask layer on top (or clip the item with `destination-out`), and bake each finished look once to an offscreen canvas or ImageBitmap.

### Cited Findings
- `globalCompositeOperation` definitions: `source-over` draws on top (default); `source-in` draws only where new and existing overlap, everything else transparent; `source-atop` draws the new shape only where it overlaps existing content; `destination-in` keeps existing content only where it overlaps the new shape; `destination-out` keeps existing content where it does not overlap the new shape; `destination-over` draws new shapes behind existing content. — [MDN: globalCompositeOperation](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation)
- MDN canvas optimisation: pre-render to an offscreen canvas and copy with one `drawImage()`; use `ImageBitmap` for unchanging images; cache sizes instead of scaling in `drawImage()`; round coordinates to avoid sub-pixel anti-aliasing work; layer multiple canvases for static vs changing content. — [MDN: Optimizing canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

### Inferences
- Draw order for one chef card: (1) item back parts (hat back, cape, held item's far half); (2) character picture; (3) item front parts with anchor/scale/rotation; (4) occluder layer = the character's ear (or paw) pixels, made by drawing the character picture into a scratch canvas then `destination-in` with that character's ear mask; draw it over the item. Equivalent alternative: draw the item into a scratch canvas, `destination-out` the ear mask, then draw it.
- `source-atop` with the character as destination is useful for things that must stay on the body (stickers, pins, face paint): the item is clipped to the character's silhouette automatically, so a pin can't hang off the apron edge.
- Bake each combined look (character + chosen items) once into an offscreen canvas or ImageBitmap when the outfit changes, and draw that bitmap per frame; this keeps per-frame cost at one `drawImage` regardless of how many layers.
- Size budget suggestion: items stored in one or two WebP atlases (one per slot family) plus masks stored as small alpha-only WebP or packed into one atlas; fit data as a JSON table in source.

### Gaps
- None beyond needing device testing for older iPads (not researched here).

## Verification: automated checks and review sheets

### Takeaway
No ready-made tool for this was found; the practical approach is a small Node/Playwright script that renders every character x every item into a contact sheet and computes simple pixel metrics (item bounds inside the card, overlap with an eye/face zone, ear mask coverage), which the repo's existing style-test approach can host.

### Cited Findings
- Roblox's avatar tooling validates and auto-adds attachment points and cages for models that lack them, i.e. fit is data-driven and checkable. — [Roblox Creator Docs: Avatar](https://create.roblox.com/docs/art/avatar)
- An AI avatar tool's troubleshooting notes clothes clip with extreme body shapes and suggests increasing a clothing-scale setting. — [AeroBeat cosmetics guide](https://aerobeat-workouts.github.io/aerobeat-docs/guides/cosmetics)

### Inferences
- Useful automatic checks per (character, item): (a) item alpha bounding box fully inside the card / canvas; (b) overlap of item alpha with a per-character "face keep-out" box (eyes, mouth) below a threshold, except glasses which must overlap the eye box; (c) hat bottom edge within N px of the character's head-top line at the anchor (no floating gap, no deep sinking); (d) for held items, grip point within the paw mask; (e) ear-over-hat characters: percentage of ear mask pixels visible after compositing above a threshold. Store per-character face box, head-top line, ear mask and paw mask once, alongside fit data.
- Review sheet: a grid of 10 characters x N items at game size and at 2x, plus a "random outfit" grid of all slots combined, rendered headlessly and inspected before sign-off (same habit as the repo's kitchen-style comparison).

### Gaps
- No published automated fit-check tooling for 2D AI-generated cosmetics was found; the checks above are proposals.

## Recommended practical pipeline (synthesis of the above)

### Takeaway
Use Option A as the shipping format now, with ear/paw occlusion masks and two-part hats; use any editing access (Weave via Figma, or Gemini/OpenAI edit APIs) only to produce reference fittings and isolated items, not shipped per-character pictures.

### Cited Findings
- Supported by: attachment-point fitting ([Roblox](https://create.roblox.com/docs/art/avatar)); two-layer front/back items ([LPC](https://lpc.opengameart.org/node/147710)); masks as guidance only in OpenAI editing ([OpenAI guide](https://developers.openai.com/api/docs/guides/image-generation)); hard masks, transparency and segmentation in Nano Banana 3 ([Google docs](https://aistudio.google.com/docs/image-generation)); compositing ops and pre-rendering ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)).

### Inferences
- Step 1 (now, no new access): for each character, mark head-top line, head width, eye/face box, two paw grip points; hand-paint (or SAM-assist then hand-fix) ear and paw masks. 
- Step 2 (now): regenerate items in family sheets with the exact chef prompt style; split each hat into back and front parts by hand where the brim wraps the head; record each item's fit line.
- Step 3 (now): per character per slot, store anchor offset, scale (as fraction of head width), rotation, and "ears over / under" flag; composite with the draw order above; bake per outfit.
- Step 4 (now): headless contact sheet + automated checks; fix outliers by data, not by redrawing.
- Step 5 (optional, needs access): with Weave/Gemini/OpenAI edits, dress each character once per hat family to get a reference fit, or produce isolated items with a chef as style reference; consider Option C patches only for a handful of hero hats that interact heavily with ears.
