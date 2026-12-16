# Pocket Café food mockups

These eight finished Quick play orders were captured from the local game. Use them to check how ingredients sit together. Kitchen orders can use different combinations.

![Eight Quick play dishes](Pocket-Cafe-Food.png)

## What to check in each shop

| Shop | Full-size PNG | Check during assembly |
| --- | --- | --- |
| Sushi Cove | [Salmon avocado rolls](Salmon-Avocado-Rolls.png) | Keep the rice ring visible around the cut filling. Check that every ingredient appears across the rolls. |
| Sundae Bay | [Berry fudge sundae](Berry-Fudge-Sundae.png) | Follow the scoop with the fudge and fruit. Keep the cone supported in the stand. |
| Sunrise Diner | [Sunrise stack](Sunrise-Stack.png) | Seat the butter, egg and bacon on the pancake. Check that the syrup follows its edge. |
| Smoothie Bar | [Mixed fruit smoothie](Mixed-Fruit-Smoothie.png) | Keep fruit inside the cup during assembly. Check that the blend reflects the chosen fruit. |
| Wok Express | [Vegetable noodles](Vegetable-Noodles.png) | Tuck vegetables between noodles and behind the front rim. Compare the bowl's contact shadow with Pasta Palace. |
| Donut Dock | [Berry sprinkle donut](Berry-Sprinkle-Donut.png) | Keep the center open throughout glazing. Place individual pieces along the icing. |
| Dumpling Den | [Steamed dumplings](Steamed-Dumplings.png) | Check open wrappers, each fold and the finished basket. Keep the front bamboo rim visible. |
| Skewer Shack | [Chicken skewers](Chicken-Skewers.png) | Thread pieces along continuous sticks. Leave space at both ends on the grill and plate. |

## Review in the game

Start with the [bakery reference](../bakery-reference.png) and [kitchen rules](../../STYLE-GUIDE.md#bakery-reference). Compare the same order during assembly, in the cooker, on the serving plate and on the ticket. Include simple orders and fully loaded ones. Check both hands on a phone.

The shared dish artwork is in [town_kitchen.js](../../src/town_kitchen.js). [z_district.js](../../src/z_district.js) places Kitchen portions and ticket ingredients. [x_market.js](../../src/x_market.js) draws Quick play cooking stages. The [kitchen comparison test](../../tools/test/kitchen-style.mjs) captures all thirteen shops.
