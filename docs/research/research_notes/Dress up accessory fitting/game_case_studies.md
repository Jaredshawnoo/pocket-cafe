# How dress-up and avatar games make wearables fit many species and head shapes: game case studies

Scope note: about 20 searches and fetches. Several key sources (Jellyneo Wardrobe item pages, Bulbapedia, Neopets support) returned HTTP 403 to the fetch tool, so some details come only from search-result summaries of those pages; they are marked as such. Games I could not find usable sources for are listed under Gaps rather than guessed at.

## Q1. How do specific multi-species games structure wearable art (separate art per species, per pose, per view, or one art with offsets)?

### Takeaway
The best-documented multi-species game, Neopets, draws **every universal wearable separately for every species body** (54 bodies in 2007, 57 by 2008). Because pets were redrawn into one standard pose per species, a single drawing then fits every colour of that species. Games that sell character-specific outfits (Pokémon Café ReMix, Cookie Run: Kingdom) avoid fitting altogether: each outfit belongs to one character and is drawn as part of that character. Habbo and Club Penguin get by with one shared body template, and Habbo draws every item per facing direction and action.

### Cited Findings

**Neopets (about 54-57 species, 2D paper-doll layers)**
- When Customisation launched (2007), "every colour of every Neopet [was] redrawn so that different colours of Neopet had similar poses," so that "an item only had to be drawn once for each species in order to be applied to any colour variant." — [NeoDex: Neopet Customisation](http://pinkpt.com/neodex/index.php?title=Neopet_Customisation)
- An official Neopian Times editorial (2007) said an item released for all species "will have to be drawn 54 times by our poor artists," because "there are already 54 different body types." It said Mutant, Maraquan and Baby pets don't fit the shared species mould and would get their own items. — [Neopian Times Editorial, week 289](https://www.neopets.com/ntimes/index.phtml?section=editorial&week=289)
- A later official editorial (issue 336, March 2008): "it can take up to a few days to draw 57 versions of a complex item." Turnaround depends on whether the item looks similar across many pets or needs a full redraw for each species. — [Neopian Times Editorial, week 338](https://www.neopets.com/ntimes/index.phtml?section=editorial&week=338)
- "A few colours - Mutant, Baby, Maraquan, and fruit and vegetable Chias - may not be able to wear most clothing items because of how different their body shapes are." — [NeoDex: Neopet Customisation](http://pinkpt.com/neodex/index.php?title=Neopet_Customisation)
- Neopets wearables use named **zones** (30 listed), including separate **Hat Front** and **Hat Back**, Glasses, Collar, Necklace, Earrings 1/2, **Left-hand Item**, **Right-hand Item Front** and **Right-hand Item Back**, Foreground/Background Item, and Wings. Each item has "affected" zones (where it draws) and "restricted" zones (other zones it blocks or hides). Restricted zones differ by species because "some bodies have more zones than others" (example: a Jubjub is "mostly just a head with feet"). — [The Daily Neopets: Zones of Wearables](https://thedailyneopets.com/customization-wearables/zones)
- The fan database Jellyneo Wardrobe notes that "sometimes, the zone restrictions for an item differ by species," and runs a player "modeling" programme where players put items on the species the database still lacks. This implies the art (and its fit) is distinct per species, not one image with an offset. — [Jellyneo Wardrobe: modeling](https://wardrobe.jellyneo.net/modeling/) (search summary; the page itself returned 403)
- Newer NC "Pet Styles" (whole-look styles) "can only be applied to a specific pet species that the style was made for." — [Neopets support: What are NC Pet Styles](https://classic.support.neopets.com/hc/en-us/articles/23405274375821-What-are-NC-Pet-Styles-and-how-do-they-work) (search summary)
- Individual items list who can wear them, for example "wearable by all species, except Vandagyre," or only Baby-painted pets. — [The Daily Neopets item database, example item](https://items.thedailyneopets.com/items/polka-dot-baby-jumpsuit) (search summary)

**Habbo (one human body template, isometric pixel sprites)**
- Avatar assets are split into part types: `hd` (head/body), `hr` (hair), `ha` (hat), `ch` (shirt), `lg` (trousers), `sh` (shoes). Each asset image is named by action (`std`, `wlk`, `sml`...), direction ("the position, which can vary from 0 to 7 rotation clock-wise"), and frame. So each item is drawn per direction and per action frame. A code comment based on figuredata says "hrb is used when the avatar is using a hat," meaning a separate cut-down hair sprite is drawn for wearing under hats. — [DEV Community: Habbo Avatar Rendering Basics](https://dev.to/trickstival/habbo-avatar-rendering-basics-4cg6)
- Hat sets in `figuredata.xml` can carry `<hiddenlayers>`. A private-server modder reports that after adding it, "your hair will now be under the hat and don't come out of the backside." A Go library for Habbo game data describes the field as "layers to be hidden when this part set is worn." — [RageZone: 6 New Clothes](https://forum.ragezone.com/threads/6-new-clothes.1091461/); [pkg.go.dev: himalayo/nx/gamedata](https://pkg.go.dev/github.com/himalayo/nx/gamedata) (search summaries)

**Club Penguin (one penguin body shape)**
- Clothing is a "paper doll" overlay on one shared penguin avatar: clicking an inventory item places it on the penguin. — [Club Penguin Wiki: Clothes](https://clubpenguin.fandom.com/wiki/Clothes); [video "How We Made The Club Penguin Avatar" (chapter "The Paper Doll")](https://yt.dorper.me/v/yt/vO8HlVwaZw4) (search summaries; video comments are not primary sources)
- Viewers of that video claim that items with special animations (miner's helmet, instruments) only played them when no other clothing was worn, which would avoid drawing every other item for those extra animations. This is viewer speculation, not documented. — [same video page](https://yt.dorper.me/v/yt/vO8HlVwaZw4)

**Pokémon Café ReMix (closest analogue to Pocket Café: café-staff Pokémon in uniforms)**
- Outfits belong to one Pokémon and are unlocked by levelling that Pokémon. Each has a "Standard" uniform plus nine colour outfits (Bulbasaur Green, Pikachu Yellow... Gothorita Black). Special themed outfits (Chef's Whites, Super Chef, Pastry Chef, Sushi Chef, Fancy Tux, Halloween...) carry per-Pokémon image files, for example `001-celebratorycrown.png` (dex number 001). — [Serebii: Café ReMix Outfits](https://serebii.net/cafemix/outfits.shtml)
- Standard outfits "have to be obtained individually by each Pokémon" and aren't shared with that Pokémon's Shiny form. — [Bulbapedia: List of outfits in Pokémon Café ReMix](https://bulbapedia.bulbagarden.net/wiki/List_of_outfits_in_Pok%C3%A9mon_Caf%C3%A9_ReMix) (search summary; page returned 403)

**Cookie Run: Kingdom**
- A costume is equipped from a specific cookie's Costume tab and "can then be put on that designated cookie". Costumes are bought per cookie, not shared across the roster. — [Cookie Run Wiki: Costumes (Kingdom)](https://cookierun.wiki/w/Costumes_(Kingdom)); [Game Rant: Cookie Run Kingdom costumes](https://gamerant.com/cookie-run-kingdom-costumes-unlock-equip-how/) (search summaries)

**Gacha Club / Gacha-style editors (player-placed offsets)**
- Parts and accessories are positioned by the player with X/Y offset, X/Y scale and rotation (example: "Front Hair 268/323 – Adjustment: X+2; Y+6; X-Scale 1/20; Y-Scale 1/20; Rotation 1/30"). — [Touch Tap Play: Gacha Club hairstyles](https://www.touchtapplay.com/how-to-make-cute-gacha-club-hairstyles/) (search summary; article over four years old)

**Animal Jam Classic (many animal species, 2D)**
- A fan guide notes some clothing sits awkwardly on certain animals (elephants, rhinos, monkeys, lions) and that "different clothes look contrastive on different animals." — [Animal Jam Archives: How to be trendy](https://www.animaljamarchives.com/home//how-to-be-trendy-in-animal-jam-classic) (search summary)
- A wiki user proposed adding a section to each item page showing every animal wearing it, because "some items are fitted stranger on some animals than others." — [Animal Jam Classic Wiki discussions](https://animaljam.fandom.com/f?catId=1912274746867975154&sort=latest) (search summary; a proposal, not a feature)

### Inferences
- (Inferred) Neopets' most important cost trick was not the item art but **standardising the base**: one fixed pose per species, shared by every colour. Items are drawn against that fixed silhouette. For Pocket Café, 10 fixed chef pictures are the equivalent, so a per-character drawing of each item (10 versions) is the Neopets approach at about one-fifth of the Neopets workload.
- (Inferred) Neopets' item art differs per species, with species-specific zone restrictions. Together with the "57 versions" quote, this strongly suggests Neopets never relied on one image plus per-species offsets for universal items.
- (Inferred) The Pokémon Café ReMix and Cookie Run model ("the outfit is a whole new picture of that character") is the commercial-game answer for characters whose shapes differ a lot. That matches the user's complaint, though: Pocket Café's chef-hat look already is a separate picture and no longer matches. If whole-character pictures are used, every costume must be redrawn from the same master pose so the face and proportions match.

### Gaps
- Animal Jam Classic: no source found on whether each clothing item is drawn per animal species or shared with offsets. Only player comments about bad fit.
- No usable sources found for Webkinz, Moshi Monsters, Toca Life World, Pou, My Talking Tom/Angela, Tamagotchi (Uni), Hello Kitty games, Bitmoji, Line/Kakao games, Sanrio games or Neko Atsume within the search budget.
- No official Neopets statement found on how hats are drawn around species ears specifically (see Q2 for the indirect evidence).
- Pokémon Sleep, Pokémon UNITE holowear: not researched.

## Q2. How do hats deal with ears (ears through holes, ears hidden, ears in front, alternate ears)?

### Takeaway
Three documented mechanisms: (1) **split the hat into front and back layers** so the head and ears sit between them (Neopets "Hat Front" / "Hat Back" zones); (2) **hide or replace the body part under the hat** (Habbo `hiddenlayers` and the special `hrb` under-hat hair; Neopets hats restricting "Hair Front/Back" and "Head Transient Biology"; ACNH fan rigs with removable ears); (3) **design the hat to sit between the ears** (Animal Crossing villager hats, per players).

### Cited Findings
- Neopets has separate **Hat Front** and **Hat Back** zones, plus Hair Front / Hair Back and Earrings zones. — [The Daily Neopets: Zones](https://thedailyneopets.com/customization-wearables/zones)
- Neopets hats restrict head zones. The Daring Adventurer Hat's restricted zones include "Earrings, Glasses, Hair Back, Hair Front, Head Drippings, Head Transient Biology," and its per-species breakdown shows some bodies (Peophin) don't get the Head Transient Biology restriction while others do. The Light Pointy Gnome Hat and Wig restricts Hair Back, Hair Front and Head Transient Biology across many species. — [Jellyneo Wardrobe: Daring Adventurer Hat](https://wardrobe.jellyneo.net/preview/?id=24664); [Light Pointy Gnome Hat and Wig](https://wardrobe.jellyneo.net/preview/?id=54315) (search summaries; pages returned 403)
- Habbo: hats hide hair layers via `hiddenlayers` ("layers to be hidden when this part set is worn") and use a dedicated hair-under-hat part (`hrb`). — [DEV Community](https://dev.to/trickstival/habbo-avatar-rendering-basics-4cg6); [pkg.go.dev gamedata](https://pkg.go.dev/github.com/himalayo/nx/gamedata); [RageZone](https://forum.ragezone.com/threads/6-new-clothes.1091461/)
- Animal Crossing: New Horizons players observe that hats generally sit **between** a villager's ears. Some hats fit certain heads well ("The wide-brim straw hat works perfectly"), and some cover the ears ("The terry cloth nightcaps fit their heads but cover up their ears"; "The knit hat, but it hides their cute little ears"). Species differ: "dogs look good in any hat and deers will never cover their ears." — [Bell Tree Forums: hats that fit perfectly villager's head](https://www.belltreeforums.com/threads/hats-that-fit-perfectly-villagers-head.532419/) and [page 2](https://www.belltreeforums.com/threads/hats-that-fit-perfectly-villagers-head.532419/page-2) (player observation, not official)
- Fan modders porting ACNH villagers to Garry's Mod and Source Filmmaker: "Some hats and hair clip with the ears, so you can individually disable each ear when necessary," and "Added removable ears for hats." — [Steam guide: Custom Villagers for GMod](https://steamcommunity.com/sharedfiles/filedetails/?id=2373073437); [Steam guide: Custom Villagers for SFM](https://steamcommunity.com/sharedfiles/filedetails/?id=2342493347); [SFM changelog](https://steamcommunity.com/sharedfiles/filedetails/changelog/2273619079) (fan sources)
- Animal Crossing: Wild World made headwear its own clothing category, so player characters' hair and ears became visible for the first time. — [Nookipedia (search summary of villager/player pages)](https://nookipedia.com/wiki/Cyrano)

### Inferences
- (Inferred) For a painted raster character, the Neopets front/back split translates directly: draw each hat as two images, a **back piece** drawn behind the character (brim back, inside of the crown) and a **front piece** drawn over it. Ears then sit between the two naturally. This avoids cutting ear holes into a single hat image.
- (Inferred) The Habbo and ACNH-mod "hide the body part" approach needs the character split into layers (separate ear or hair sprites). Pocket Café's chefs are single flattened pictures, so it would need either re-exported layered chefs (body, ears) or per-character hat art drawn to cover or frame the ears.
- (Inferred) The ACNH player evidence suggests a design rule: hats sit **between** the ears and are sized to the gap. Long-eared species (deer there; bunny here) are not expected to have their ears covered. For Pocket Café's bunny, a hat drawn between or in front of the ear bases, with the ears left showing, follows that convention.

### Gaps
- No primary (developer) source found on Nintendo's or Neopets' rules for drawing hats around ears. The evidence is zone data, player observation and fan rigs.
- No source found on games cutting literal "ear holes" in hats in 2D.

## Q3. How are held items drawn in the hand?

### Takeaway
Neopets gives held items their own hand zones, including a split **Right-hand Item Front / Right-hand Item Back** so the paw can sit between the two parts of the object. Since items are drawn per species against a fixed pose, each held item is drawn into that species' paw position. No other game's approach was documented in the sources found.

### Cited Findings
- Neopets zones include "Left-hand Item," "Right-hand Item Back" and "Right-hand Item Front," plus "Foreground Item," "Lower Foreground Item" and "Higher Foreground Item." — [The Daily Neopets: Zones](https://thedailyneopets.com/customization-wearables/zones)
- Neopets universal items are drawn once per species against that species' standard pose. — [NeoDex](http://pinkpt.com/neodex/index.php?title=Neopet_Customisation); [Neopian Times wk 289](https://www.neopets.com/ntimes/index.phtml?section=editorial&week=289)
- Club Penguin item/animation note (speculative, see Q1): items with special animations reportedly played them only when nothing else was worn. — [video page](https://yt.dorper.me/v/yt/vO8HlVwaZw4)

### Inferences
- (Inferred) The front/back split for held items is the 2D equivalent of a grip. The handle's back part is drawn behind the paw and the part the fingers wrap over is drawn in front. For Pocket Café, a held item needs a per-character **anchor at the paw** (and ideally a "paw-front" overlay, or a front/back item split) rather than one shared offset.
- (Inferred) Since Neopets pets share one pose per species, a held item's position is fixed per species. That is the same as storing one hand anchor per chef in Pocket Café.

### Gaps
- No sources found on held items in Animal Jam, Pokémon Café ReMix, Toca Life or Talking Tom.

## Q4. How many art variants per item; any known numbers?

### Takeaway
Neopets: one drawing per species for universal items (54 in 2007, 57 in 2008), taking "up to a few days" per complex item. Colours share the species drawing. Odd body types (Mutant, Baby, Maraquan) get separate items or are excluded. Habbo: per direction (8 rotations) × per action frame. Café ReMix and Cookie Run: one outfit = one character.

### Cited Findings
- 54 drawings per universal item (2007) — [Neopian Times wk 289](https://www.neopets.com/ntimes/index.phtml?section=editorial&week=289)
- "up to a few days to draw 57 versions of a complex item" (2008) — [Neopian Times wk 338](https://www.neopets.com/ntimes/index.phtml?section=editorial&week=338)
- One drawing per species covers all colours — [NeoDex](http://pinkpt.com/neodex/index.php?title=Neopet_Customisation)
- Habbo assets vary by direction 0-7 and by action/frame — [DEV Community](https://dev.to/trickstival/habbo-avatar-rendering-basics-4cg6)
- Café ReMix: 10 standard outfits (Standard plus 9 colours) per Pokémon, plus per-Pokémon special outfits — [Serebii](https://serebii.net/cafemix/outfits.shtml)

### Inferences
- (Inferred) Applying the Neopets rate to Pocket Café: about 20 wearables + 6 held items × 10 chefs = about 260 per-chef item drawings at most. Neopets shows that some items "look similar on multiple" bodies and can be lightly adapted rather than fully redrawn. Pocket Café could group chefs by head type (for example round-eared: bear, panda, cat, fox, hedgehog; special: bunny, frog, chick, penguin, cloud) to reduce full redraws.

### Gaps
- No per-item variant counts found for Animal Jam, Webkinz, Toca or Gacha.

## Q5. Notable fit failures or complaints, and fixes

### Takeaway
Documented fixes are exclusion and special-casing rather than magic fitting: Neopets bars odd body shapes from most items and lists restrictions per item. Animal Jam players complain that items fit some animals strangely, with no documented developer fix. ACNH players accept that some hats hide ears; modders added removable ears.

### Cited Findings
- Neopets: Mutant, Baby, Maraquan and fruit/vegetable Chias "may not be able to wear most clothing items because of how different their body shapes are." Unconverted pets can't wear clothes at all. Many players disliked the forced redraw of pets into standard poses, though some owners could keep their old pets unconverted. — [NeoDex](http://pinkpt.com/neodex/index.php?title=Neopet_Customisation); [Neocolours forum thread on the beta](https://www.neocolours.me.uk/forum/viewtopic.php?t=6221&start=60) (search summary; player forum)
- Neopets support lists body types that cannot wear most clothing: Maraquan, mutant, baby, invisible, fruit and vegetable Chias, "unless specified in item details." — [Neopets support: Why can't my pet wear some items](https://classic.support.neopets.com/hc/en-us/articles/17736143340429-Why-can-t-my-pet-wear-some-of-the-items-in-my-closet) (search summary; page returned 403)
- Animal Jam Classic: "some items are fitted stranger on some animals than others" (player). — [AJ Classic Wiki discussions](https://animaljam.fandom.com/f?catId=1912274746867975154&sort=latest)
- ACNH: knit hat and nightcaps hide villagers' ears (player complaint). Modders added per-ear disabling and removable ears. — [Bell Tree Forums](https://www.belltreeforums.com/threads/hats-that-fit-perfectly-villagers-head.532419/); [Steam GMod guide](https://steamcommunity.com/sharedfiles/filedetails/?id=2373073437)

### Inferences
- (Inferred) Shipping "this item is not for this chef" (Neopets-style restriction) is an accepted, documented practice. It is better than shipping a visibly broken fit, and it is a valid fallback for the hardest pairs (for example tall hats on the bunny or the cloud).

### Gaps
- No developer postmortem found describing a specific clipping bug and its fix in a 2D dress-up game.

## Q6. How did small teams or shared-template games keep costs down?

### Takeaway
Documented levers: (1) standardise the base pose so one item drawing serves many variants (Neopets); (2) use one shared body for all players (Club Penguin, Habbo); (3) restrict items to bodies that fit and special-case or exclude odd bodies (Neopets); (4) make costumes character-specific instead of universal (Café ReMix, Cookie Run); (5) let the player adjust offset and scale themselves (Gacha-style editors).

### Cited Findings
- Standard pose per species, so one drawing per species covers all colours — [NeoDex](http://pinkpt.com/neodex/index.php?title=Neopet_Customisation)
- Odd bodies get their own items or none — [Neopian Times wk 289](https://www.neopets.com/ntimes/index.phtml?section=editorial&week=289)
- Item turnaround depends on whether it "looks similar on multiple Neopets" or must be fully redrawn — [Neopian Times wk 338](https://www.neopets.com/ntimes/index.phtml?section=editorial&week=338)
- Single shared avatar body: Club Penguin paper doll — [Club Penguin Wiki: Clothes](https://clubpenguin.fandom.com/wiki/Clothes); Habbo part types and hidden layers — [DEV Community](https://dev.to/trickstival/habbo-avatar-rendering-basics-4cg6)
- Character-locked costumes — [Serebii Café ReMix](https://serebii.net/cafemix/outfits.shtml); [Cookie Run Wiki](https://cookierun.wiki/w/Costumes_(Kingdom))
- Player-adjusted X/Y/scale/rotation — [Touch Tap Play Gacha Club](https://www.touchtapplay.com/how-to-make-cute-gacha-club-hairstyles/)

### Inferences
- (Inferred) For Pocket Café (10 fixed chef pictures, about 26 items), the transferable recipe from these case studies is:
  - one fixed **anchor set per chef** (crown top, ear bases, eye line, paw), like Neopets' standard poses;
  - hats split into **back and front layers** so ears pass between them (Neopets Hat Back / Hat Front);
  - per-chef variants or per-chef adjustments for items that cannot share one shape;
  - **restricting** an item from chefs where it can't look right;
  - drawing any whole-character "chef look" from the same master picture so it still matches the other chefs.
- (Inferred) Player-adjusted offsets (Gacha) don't suit a kids' game aimed at young children, and wouldn't fix shape mismatch, only position.

### Gaps
- No interviews or GDC talks found from Neopets, Animal Jam (WildWorks), Toca Boca or Habbo (Sulake) artists describing their wearable pipelines.
