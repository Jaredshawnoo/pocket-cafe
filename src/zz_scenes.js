/* =====================================================================
   STORY SCENES (Jared, Dec 19 2026: "the story should be a long story with great visuals. Look at how other apps make
   story lines and make ours the best.")
   What the research found (Homescapes, Good Pizza Great Pizza, Overcooked, Cooking Diary, Animal Crossing, Toca Boca,
   picture books) and how it's done here:
   - Many short scenes, not walls of text: a prologue told as comic panels, an arrival scene for each chapter (with a
     title card), one to three bubbles after each first win (a reward, never before a level), a finale with a
     "page found" ceremony, a hook to the next shop, and an epilogue party with a group photo. About 12 words a bubble.
   - The painted characters act through motion and emotes (hop, shake, droop, spin, float, tumble; ! ? hearts, sweat,
     notes, zzz, sparkles), on their shop's kitchen or on Food Street, between letterbox bars.
   - Typewriter text with a little voice blip at each speaker's own pitch; the first tap finishes the line, the next goes on.
   - Every critter has a running joke and a payoff; Chef Crumble goes from show-off to friend (the shades gag, eating
     alone, giving the Sushi page back, helping at breakfast, saying sorry, baking the Friendship Cake).
   - Small choices that change nothing but come back at the end. Skip always works; everything can be read again in
     the Recipe Book.
   Scenes are kept in save.story.sc (seen) and save.story.pick (choices). Nothing here is ever sent anywhere.
   ===================================================================== */
const SC_CAST = { gran: GRAN, rival: RIVAL, pip: STORY[0].host, rico: STORY[1].host, lola: STORY[2].host, bruno: STORY[3].host, benny: STORY[4].host,
  pebble: STORY[5].host, ferdie: STORY[6].host, hugo: STORY[7].host, nimbus: STORY[8].host };
const SC_HOST = ['pip', 'rico', 'lola', 'bruno', 'benny', 'pebble', 'ferdie', 'hugo', 'nimbus', 'gran'];
const SC_COL = { gran: '#c0507a', rival: '#6a5a8a', pip: '#b8860a', rico: '#d0601e', lola: '#c8702e', bruno: '#8a5a3a', benny: '#4a4a52', pebble: '#3a4a7a',
  ferdie: '#2f8a3a', hugo: '#9a6a3a', nimbus: '#6a6ab8', you: '#2f8a5a', nar: '#8a5a4a' };
const scChef = () => PROF.list[PROF.cur] || {};
const scName = id => id === 'you' ? (scChef().name || 'You') : SC_CAST[id] ? SC_CAST[id].name : '';
const scPitch = id => critterPitch(id === 'you' ? scChef().kind : SC_CAST[id] && SC_CAST[id].kind);
// the critter facts and sayings for the Recipe Book
const SC_CARD = {
  pip: ['Practises flapping every morning.', 'Peep peep hooray!'], rico: ['Knows 100 pizza jokes. Maybe 101.', 'That\'s a pizza my heart!'],
  lola: ['Hums when she thinks nobody is listening.', 'I can do it!'], bruno: ['Can nap standing up.', 'Mmm... noodles...'],
  benny: ['Has counted every burger he ever made.', 'That\'s number ninety-nine!'], pebble: ['Checks the weather twelve times a day.', 'Is it dry yet?'],
  ferdie: ['Every song he sings is about sundaes.', 'Ribbit and sprinkle it!'], hugo: ['Wakes up before the sun.', 'Rise and shine, it\'s pancake time!'],
  nimbus: ['Makes a rainbow when happy.', 'Floaty-wonderful!'], gran: ['Has baked for sixty years.', 'A pinch of patience!'],
  rival: ['Now loves cooking with friends.', 'Crumble-tastic!'] };

/* ---------- the script ----------
   A scene: { bg, title (chapter scenes), fx (all the time), cast: ['id@x', '+id@x' (comes on later)], lines }.
   A line: [who, text, 'options'] where who is a cast id, 'you' or 'nar', and options are words like
   e:! (emote on the speaker), ex:pip:heart (on someone else), a:hop (action), ax:pip:shake, in:pip, out:pip,
   fx:confetti (a burst), sfx:boing, zoom, quake. {you} is the chef's name; {cb:key} picks the line a choice left.
   Other lines: { panels: [...] }, { choice: key, opts: [[icon, label, [who, reply, options]], ...] },
   { banner, sub }, { page: chapter or 'crumble' }, { photo: true }. */
const SC_CB = {
  pro: ['You said "Of course!" right away. I knew you\'d do it.', 'You said "Let\'s go!" so bravely. And off we went!'],
  b4: ['When I ate alone, you said hi. I never forgot.', 'When I ate alone, you shared a cupcake. I never forgot.'],
  b8: ['And you said we could be friends. Best day ever.', 'And that hug! My shades still get misty.'] };
const SCENES = {
  pro: { bg: 'bakery', cast: ['gran@330', '+you@700'], lines: [
    { panels: [{ bg: 'bakery', cast: [['gran', 0.5]], cap: 'One sunny morning at Pocket Café...' },
      { bg: 'sky', cast: [['gran', 0.3]], cap: 'A big wind blew, and blew, and BLEW!', big: 'WHOOSH!', fx: 'wind', book: true },
      { bg: 'street', cap: 'Grandma\'s recipe pages flew all over Food Street!', fx: 'pages' }] },
    ['gran', 'Oh dear, oh dear! My recipe book!', 'e:sweat a:shake fx:pages'],
    ['gran', 'Sixty years of recipes, blown all over the street!', 'e:sweat'],
    ['you', 'Grandma! Are you all right?', 'in:you e:! a:hop'],
    ['gran', 'I\'m fine, dear. But my pages are gone.', 'a:droop'],
    ['gran', 'Without them, I can\'t bake my secret recipe.', 'e:dots'],
    ['you', 'What secret recipe?', 'e:?'],
    ['gran', 'That\'s the secret! It\'s on the very last page.', 'e:sparkle a:hop'],
    ['gran', 'Will you help me find them all?', 'e:heart'],
    { choice: 'pro', opts: [['heart', 'Of course!', ['gran', 'Oh, thank you! I knew I could count on you.', 'e:heart a:hop']],
      ['star', 'Let\'s go!', ['gran', 'What a brave little chef! Off we go!', 'e:sparkle a:hop']]] },
    ['gran', 'Pip saw the first page land on our café roof.', 'e:idea'],
    { banner: 'Find all 10 pages!', sub: 'Each chapter, help a shop and win a page back.' }] },
  // 1. The Bakery: Pip learns to fly
  a0: { bg: 'bakery', title: 0, cast: ['gran@250', '+pip@500', 'you@760'], lines: [
    ['gran', 'This is Pip. He helps me at the café.', 'e:heart'],
    ['pip', 'Peep peep hooray! Hello, chef!', 'in:pip a:hop e:heart'],
    ['pip', 'I saw a page land way up on the roof!', 'e:!'],
    ['you', 'How do we get it down?', 'e:?'],
    ['pip', 'I could fly up there! I mean... I\'ve never flown before.', 'e:sweat a:droop'],
    ['gran', 'One step at a time, Pip. First, let\'s bake.', 'e:heart'],
    ['pip', 'Guests are coming! Let\'s serve them together!', 'a:hop e:!']] },
  'b0.0': { bg: 'bakery', cast: ['pip@380', 'you@700'], lines: [
    ['pip', 'We did it! Five happy guests!', 'a:hop fx:confetti'],
    ['pip', 'Could you bake a cupcake for me next? I\'m sooo hungry!', 'e:heart']] },
  'b0.1': { bg: 'bakery', cast: ['gran@250', 'pip@500', 'you@760'], lines: [
    ['pip', 'Yum! So that\'s how a good cupcake tastes.', 'e:sparkle'],
    ['pip', 'Ah... ah... ACHOO!', 'a:shake fx:flour sfx:boing'],
    ['pip', 'Oops. Flour everywhere.', 'e:sweat'],
    ['gran', 'Every baker gets floury, dear.', 'e:heart']] },
  'b0.2': { bg: 'bakery', cast: ['pip@380', 'you@700'], lines: [
    ['pip', 'Everyone smiled today. I feel braver!', 'a:hop e:sparkle'],
    ['pip', 'One more shift, then I\'ll try to fly.', 'e:!']] },
  f0: { bg: 'bakery', cast: ['gran@250', 'pip@500', 'you@760'], lines: [
    ['pip', 'Okay. Deep breath. Flap, flap, flap...', 'a:shake e:sweat'],
    ['pip', 'I\'m flying! I\'m really flying!', 'a:fly e:heart fx:sparkle sfx:boing'],
    { page: 0 },
    ['gran', 'My Cupcake page! Thank you, Pip!', 'e:heart a:hop'],
    ['pip', 'Peep peep hooray! I flew!', 'a:hop fx:confetti'],
    ['gran', 'Look! Another page is blowing toward the Pizza Place.', 'e:!']] },
  // 2. The Pizza Place: Rico and his puns
  a1: { bg: 'pizza', title: 1, cast: ['gran@250', '+rico@500', 'you@760'], lines: [
    ['gran', 'Last time, Pip flew! Now, the Pizza Place.', 'e:sparkle'],
    ['rico', 'Welcome! You look like you knead some dough!', 'in:rico a:spin e:sparkle'],
    ['gran', 'Oh, Rico. Your jokes are so cheesy.', 'e:sweat'],
    ['rico', 'A page flew into my oven door. It\'s safe, don\'t worry!', 'e:!'],
    ['rico', 'Help me with the lunch crowd first. They\'re very saucy!', 'a:hop'],
    ['you', 'Pizza time!', 'a:hop e:heart']] },
  'b1.0': { bg: 'pizza', cast: ['rico@380', 'you@700'], lines: [
    ['rico', 'Nice work! You\'re on a roll. A pizza roll!', 'a:hop e:sparkle'],
    ['you', 'Rico!', 'e:sweat'],
    ['rico', 'Uh-oh. A picky eater is coming. A very picky one.', 'e:sweat']] },
  'b1.1': { bg: 'pizza', cast: ['rico@380', 'you@700'], lines: [
    ['rico', 'The picky eater loved it! You\'re grate. Like cheese!', 'e:sparkle'],
    ['rico', 'Now the dinner rush. Hold on to your hats!', 'e:! quake']] },
  f1: { bg: 'pizza', cast: ['gran@250', 'rico@500', 'you@760'], lines: [
    ['rico', 'What a day! Here, the oven is cool now.', 'e:heart'],
    { page: 1 },
    ['gran', 'My Pizza page, only a little floury!', 'e:heart a:hop'],
    ['gran', 'Here\'s one for you, Rico. You\'re a-dough-rable!', 'e:sparkle'],
    ['rico', 'Ha! Grandma wins!', 'a:spin fx:confetti'],
    ['rico', 'I saw paper flutter over Taco Town. Go, go!', 'e:!']] },
  // 3. Taco Town: shy Lola, and Chef Crumble arrives
  a2: { bg: 'taco', title: 2, fx: 'fiesta', cast: ['gran@230', '+lola@490', 'you@770'], lines: [
    ['gran', 'Two pages found! Now, Taco Town is having a party.', 'e:sparkle'],
    ['lola', 'H-hello. I\'m Lola.', 'in:lola a:droop e:sweat'],
    ['lola', 'Today is the Taco Fiesta. Everyone is extra hungry.'],
    ['lola', 'And a page landed right on top of my piñata.', 'e:!'],
    ['you', 'Let\'s knock it down!', 'a:hop e:!'],
    ['lola', 'I\'m too shy to swing in front of everyone...', 'a:droop e:dots'],
    ['gran', 'Let\'s cook first. Maybe you\'ll feel braver.', 'e:heart']] },
  'b2.0': { bg: 'taco', fx: 'fiesta', cast: ['lola@380', 'you@700'], lines: [
    ['lola', 'Those were giant orders! You didn\'t even blink.', 'e:sparkle'],
    ['lola', 'Could you make my favourite taco? I\'ll... watch.', 'e:heart']] },
  'b2.1': { bg: 'taco', fx: 'fiesta', cast: ['lola@250', '+rival@500', 'you@760'], lines: [
    ['lola', 'Delicious! I feel a tiny bit braver.', 'a:hop e:heart'],
    ['rival', 'Make way! The great Chef Crumble is here!', 'in:rival a:spin e:sparkle sfx:boing'],
    ['rival', 'That page will be mine. I\'ll sell more tacos than you!', 'e:anger'],
    ['you', 'Oh no you don\'t, Chef Crumble!', 'e:anger a:hop'],
    ['rival', 'Prepare to be... Crumble-tastic!', 'a:spin']] },
  'b2.2': { bg: 'taco', fx: 'fiesta', cast: ['lola@250', 'rival@500', 'you@760'], lines: [
    ['rival', 'Impossible! I lost?', 'a:shake e:!'],
    ['rival', 'Hmph! I\'ll be back. My shades are all wobbly.', 'a:tumble e:sweat'],
    ['lola', 'You won! Now let\'s make every guest happy.', 'out:rival a:hop e:heart']] },
  f2: { bg: 'taco', fx: 'fiesta', cast: ['gran@250', 'lola@500', 'you@760'], lines: [
    ['lola', 'Okay. Everyone is watching. Here I go!', 'e:sweat a:shake'],
    ['lola', 'Hi-YAH!', 'a:hop fx:confetti sfx:boing quake'],
    { page: 2 },
    ['lola', 'I did it! I wasn\'t shy at all!', 'a:hop e:heart'],
    ['gran', 'So brave, Lola! The Taco page is home.', 'e:heart'],
    ['gran', 'Hmm, I smell noodles. Pasta Palace is next!', 'e:idea']] },
  // 4. Pasta Palace: sleepy Bruno
  a3: { bg: 'pasta', title: 3, cast: ['gran@250', 'bruno@500', 'you@760'], lines: [
    ['gran', 'Three pages! Next stop, Pasta Palace.', 'e:sparkle'],
    ['bruno', 'Mmm... noodles... zzz...', 'e:zzz a:droop'],
    ['you', 'Bruno? Wake up!', 'e:! a:hop'],
    ['bruno', 'Huh? Oh! Hello! I was just resting my eyes.', 'a:hop e:sweat'],
    ['bruno', 'A page got tangled in my noodles. Very tangled.'],
    ['gran', 'Careful, it\'s very old. Cook gently, nothing burnt!', 'e:!'],
    ['bruno', 'Gently. Like a nap. I can do gently.', 'e:heart']] },
  'b3.0': { bg: 'pasta', cast: ['bruno@380', 'you@700'], lines: [
    ['bruno', 'Nothing burnt! And I didn\'t fall asleep once.', 'a:hop e:sparkle'],
    ['bruno', 'Well... maybe once. Just a little.', 'e:zzz'],
    ['bruno', 'Uh-oh. Here comes a very picky eater.', 'e:sweat']] },
  'b3.1': { bg: 'pasta', cast: ['bruno@380', 'you@700'], lines: [
    ['bruno', 'The picky eater loved it. Now, the big rush!', 'e:!'],
    ['bruno', 'I\'ll untangle the page while we cook. Wide awake!', 'a:hop']] },
  f3: { bg: 'pasta', cast: ['gran@250', 'bruno@500', 'you@760'], lines: [
    ['bruno', 'Wiggle... jiggle... got it! It\'s free!', 'a:shake fx:sparkle'],
    { page: 3 },
    ['gran', 'My Pasta page, untangled at last!', 'e:heart a:hop'],
    ['bruno', 'That was hard work. Time for a nap.', 'e:zzz a:droop'],
    ['gran', 'Benny at the Burger Bar sent a note. Come quick!', 'e:!']] },
  // 5. The Burger Bar: Benny counts, Crumble eats alone
  a4: { bg: 'burger', title: 4, cast: ['gran@230', 'benny@490', 'you@770'], lines: [
    ['gran', 'We\'re almost halfway! Let\'s see Benny.', 'e:sparkle'],
    ['benny', 'Hello! You are visitor number 1,024 today!', 'a:hop e:sparkle'],
    ['benny', 'The page is stuck on my sign. Way, way up high.', 'e:sweat'],
    ['you', 'How will we reach it?', 'e:?'],
    ['benny', 'A burger tower! I\'ll need about... 99 burgers.', 'e:idea'],
    ['gran', 'Then let\'s start counting, Benny!', 'a:hop e:heart']] },
  'b4.0': { bg: 'burger', cast: ['benny@250', '+rival@500', 'you@760'], lines: [
    ['benny', 'That\'s 30 burgers! Only 69 to go.', 'e:sparkle'],
    ['rival', 'Not so fast! I want a rematch!', 'in:rival a:hop e:anger'],
    ['rival', 'This time I\'ll be Crumble-tastic for real!', 'a:spin']] },
  'b4.1': { bg: 'burger', cast: ['benny@250', 'rival@500', 'you@760'], lines: [
    ['rival', 'I lost AGAIN? My shades are spinning!', 'a:tumble e:sweat'],
    ['benny', '60 burgers! The tower is getting taller!', 'out:rival a:hop'],
    ['benny', 'Next, extra-big orders. Extra-big burgers!', 'e:!']] },
  'b4.2': { bg: 'burger', cast: ['gran@250', '+rival@520', 'you@770'], lines: [
    ['gran', '98 burgers! Oh, look over there, dear.', 'e:dots'],
    ['gran', 'Chef Crumble is eating all by himself.', 'e:dots'],
    ['rival', '...I don\'t need anyone. I\'m fine.', 'in:rival a:droop e:dots'],
    { choice: 'b4', opts: [['wave', 'Say hi', ['rival', 'Oh. Um. Hi. Hello.', 'e:heart']],
      ['cupcake', 'Share a cupcake', ['rival', 'For me? ...Thank you.', 'e:heart']]] },
    ['rival', 'Don\'t tell anyone I said that.', 'out:rival e:sweat']] },
  f4: { bg: 'burger', cast: ['gran@250', 'benny@500', 'you@760'], lines: [
    ['benny', 'Burger 99... and burger 100! The tower is done!', 'a:hop fx:confetti'],
    ['benny', 'Up I go... got it!', 'a:fly'],
    { page: 4 },
    ['gran', 'Five pages! We\'re halfway there!', 'e:heart a:hop'],
    ['benny', 'A seagull said a page went to Sushi Cove!', 'e:!']] },
  // 6. Sushi Cove: impatient Pebble, and the twist
  a5: { bg: 'district0', title: 5, cast: ['gran@230', 'pebble@490', '+rival@490', 'you@770'], lines: [
    ['gran', 'Halfway done! Now, Sushi Cove by the sea.', 'e:sparkle'],
    ['pebble', 'Hello! Is it dry yet? Oh, sorry. Hello!', 'a:hop e:sweat'],
    ['pebble', 'A page floated in on a wave. It\'s drying in the sun.', 'out:pebble'],
    ['rival', 'Actually... I picked it up first.', 'in:rival a:droop e:sweat'],
    ['you', 'Chef Crumble?!', 'e:! a:hop'],
    ['rival', 'I wanted to cook from it. Nobody ever taught me a family recipe.', 'a:droop e:dots'],
    ['gran', 'Oh, Crumble. You only had to ask.', 'e:heart'],
    ['rival', 'I\'ll give it back... if every guest leaves happy today.', 'e:sparkle']] },
  'b5.0': { bg: 'district0', cast: ['pebble@250', 'rival@500', 'you@760'], lines: [
    ['pebble', 'Every guest was happy! Is it dry yet?', 'e:?'],
    ['rival', 'Not yet. Penguins are so impatient.', 'e:sweat'],
    ['pebble', 'I\'m not impatient! ...Is it dry now?', 'a:hop e:?'],
    ['rival', 'A picky eater is next. Show me how you do it.', 'e:sparkle']] },
  'b5.1': { bg: 'district0', cast: ['gran@250', 'rival@500', 'you@760'], lines: [
    ['rival', 'You\'re good at this. Really good.', 'e:sparkle'],
    ['gran', 'You could cook with us too, you know.', 'e:heart'],
    ['rival', 'Me? Hmph. ...Maybe.', 'a:droop e:dots']] },
  f5: { bg: 'district0', cast: ['pebble@250', 'rival@500', 'you@760'], lines: [
    ['pebble', 'Is it... it\'s DRY! It\'s finally dry!', 'a:hop e:! fx:confetti'],
    ['rival', 'Here. I\'m sorry I kept it.', 'e:dots'],
    { page: 5 },
    ['pebble', 'That was very kind, Chef Crumble.', 'e:heart'],
    ['rival', 'Kind? Me? Don\'t tell anyone.', 'e:sweat'],
    ['pebble', 'Brr! A chilly breeze from Sundae Bay. Something papery too!', 'e:!']] },
  // 7. Sundae Bay: Ferdie sings, a friendly contest
  a6: { bg: 'district1', title: 6, fx: 'snow', cast: ['gran@230', 'ferdie@490', 'you@770'], lines: [
    ['gran', 'Six pages! Bundle up, Sundae Bay is chilly.', 'e:sparkle'],
    ['ferdie', 'Ribbit! Welcome, welcome, to Sundae Bay!', 'a:hop e:note'],
    ['ferdie', 'A page landed on my biggest sundae. La la la!', 'e:note'],
    ['you', 'Can we have it back?', 'e:?'],
    ['ferdie', 'Serve with me first! Ribbit and sprinkle it!', 'a:spin e:note']] },
  'b6.0': { bg: 'district1', fx: 'snow', cast: ['ferdie@380', 'you@700'], lines: [
    ['ferdie', 'Giant sundaes, giant smiles! La la la!', 'e:note a:hop'],
    ['ferdie', 'Make me a sundae? I sing better with sprinkles.', 'e:heart']] },
  'b6.1': { bg: 'district1', fx: 'snow', cast: ['gran@250', 'ferdie@500', 'you@760'], lines: [
    ['ferdie', 'Yum! My song is getting longer!', 'e:note a:hop'],
    ['gran', 'Everyone is singing along. How lovely!', 'e:heart']] },
  'b6.2': { bg: 'district1', fx: 'snow', cast: ['ferdie@250', '+rival@500', 'you@760'], lines: [
    ['rival', 'Ahem. One more contest? The best sundae chef keeps the page.', 'in:rival e:sparkle'],
    ['rival', 'But a friendly contest. Is that a thing?', 'e:?'],
    ['you', 'It is! May the best sundae win!', 'a:hop e:heart']] },
  f6: { bg: 'district1', fx: 'snow', cast: ['ferdie@250', 'rival@500', 'you@760'], lines: [
    ['rival', 'You win again. Even my shades are frozen!', 'a:shake e:sweat'],
    ['ferdie', 'Then let\'s all sing the sundae song!', 'a:hop e:note fx:confetti'],
    { page: 6 },
    ['ferdie', 'The Sundae page, only a tiny bit sticky!', 'e:note'],
    ['rival', 'Hugo at the diner needs help tomorrow. I heard him.', 'e:idea']] },
  // 8. Sunrise Diner: early-bird Hugo, Crumble helps
  a7: { bg: 'district2', title: 7, fx: 'motes', cast: ['gran@230', 'hugo@490', '+rival@490', 'you@770'], lines: [
    ['gran', 'Seven pages! It\'s so early. The sun isn\'t even up.', 'e:zzz'],
    ['hugo', 'Rise and shine, it\'s pancake time!', 'a:hop e:sparkle'],
    ['hugo', 'The page fell into my batter jar. Sticky, but safe!'],
    ['hugo', 'And here comes the breakfast rush. Hold on!', 'e:! out:hugo'],
    ['rival', 'I came to help. If... that\'s okay?', 'in:rival e:sweat'],
    ['gran', 'Of course it\'s okay, Crumble!', 'e:heart a:hop']] },
  'b7.0': { bg: 'district2', fx: 'motes', cast: ['hugo@250', 'rival@500', 'you@760'], lines: [
    ['hugo', 'What a rush! Crumble caught a falling pancake stack!', 'e:sparkle'],
    ['rival', 'It was nothing. Just Crumble-tastic reflexes.', 'a:spin e:heart'],
    ['hugo', 'Hug time! Oh... careful, I\'m a bit prickly.', 'e:sweat'],
    ['hugo', 'Next, pancakes nice and golden. Nothing burnt!', 'e:!']] },
  'b7.1': { bg: 'district2', fx: 'motes', cast: ['hugo@250', 'rival@500', 'you@760'], lines: [
    ['hugo', 'Nothing burnt! Now a picky eater wants a perfect stack.', 'e:!'],
    ['rival', 'I\'ll flip. You stack. Teamwork!', 'a:hop e:sparkle']] },
  f7: { bg: 'district2', fx: 'motes', cast: ['hugo@250', 'rival@500', 'you@760'], lines: [
    ['hugo', 'The jar is empty. Here\'s the page!', 'a:hop'],
    { page: 7 },
    ['rival', 'Hugo? Could I have a careful hug?', 'e:heart'],
    ['hugo', 'A careful hug for a kind chef!', 'a:hop fx:hearts'],
    ['hugo', 'Look up! Nimbus is waving from the sky!', 'e:!']] },
  // 9. Wok Express: Nimbus, and Crumble says sorry
  a8: { bg: 'district4', title: 8, cast: ['gran@230', 'nimbus@490', 'you@770'], lines: [
    ['gran', 'Eight pages! Nimbus floats above Wok Express.', 'e:sparkle'],
    ['nimbus', 'Hello down there! I caught a page in the sky!', 'a:fly e:sparkle'],
    ['nimbus', 'I\'ll float it down after a bowl of noodles.', 'e:heart'],
    ['you', 'Noodles coming right up!', 'a:hop']] },
  'b8.0': { bg: 'district4', cast: ['nimbus@250', '+rival@500', 'you@760'], lines: [
    ['nimbus', 'Floaty-wonderful noodles! Thank you!', 'e:heart fx:sparkle'],
    ['rival', 'Chef... can we have one last contest?', 'in:rival e:dots'],
    ['rival', 'Not for the page. I just like cooking with you.', 'e:heart']] },
  'b8.1': { bg: 'district4', cast: ['nimbus@250', 'rival@500', 'you@760'], lines: [
    ['rival', 'You won. And I don\'t even mind!', 'a:hop e:heart'],
    ['rival', 'I was grumpy because I was lonely. I\'m sorry.', 'a:droop e:dots'],
    { choice: 'b8', opts: [['heart', 'Let\'s be friends', ['rival', 'Friends? Really? Crumble-tastic!', 'a:hop e:heart']],
      ['hug', 'Give a hug', ['rival', 'A hug! My shades are getting misty.', 'e:heart']]] },
    ['nimbus', 'Aww! I\'m so happy I could rain!', 'e:sweat fx:rain']] },
  f8: { bg: 'district4', cast: ['gran@250', 'nimbus@500', 'you@760'], lines: [
    ['nimbus', 'Here comes the page, floating down gently...', 'a:fly'],
    { page: 8 },
    ['gran', 'The Noodle page. Just one more to find!', 'e:! a:hop'],
    ['nimbus', 'A rainbow for all of you!', 'e:sparkle fx:rainbow'],
    ['gran', 'The last page went to Donut Dock. I can feel it.', 'e:idea']] },
  // 10. Donut Dock: everyone comes to help
  a9: { bg: 'district5', title: 9, cast: ['gran@260', '+rival@500', 'you@760'], lines: [
    ['gran', 'Nine pages! The last one is here somewhere.', 'e:dots'],
    ['rival', 'Grandma! I found it on the dock!', 'in:rival a:hop e:!'],
    ['rival', 'Here. Your secret recipe. It\'s yours.', 'e:heart'],
    ['gran', 'Thank you, Crumble. Will you bake it with us?', 'e:heart'],
    ['rival', 'Me? Really?', 'e:! a:hop'],
    ['gran', 'It needs a big kitchen and lots of friends.', 'e:sparkle'],
    ['you', 'Let\'s call everyone on Food Street!', 'a:hop e:!']] },
  'b9.0': { bg: 'district5', cast: ['+pip@250', '+rico@500', 'you@760'], lines: [
    ['pip', 'Peep peep hooray! I flew all the way here!', 'in:pip a:fly e:heart'],
    ['rico', 'And I brought my best jokes. You\'re welcome!', 'in:rico a:spin e:sparkle'],
    ['you', 'Everyone\'s coming!', 'a:hop e:heart']] },
  'b9.1': { bg: 'district5', cast: ['+lola@250', '+bruno@500', '+benny@760'], lines: [
    ['lola', 'I\'ll cheer the loudest! Go, chefs, go!', 'in:lola a:hop e:heart'],
    ['bruno', 'I\'m awake for this. Totally awake. Zzz...', 'in:bruno e:zzz'],
    ['benny', 'That\'s guest number 500 today!', 'in:benny a:hop e:sparkle']] },
  'b9.2': { bg: 'district5', cast: ['+pebble@200', '+ferdie@400', '+hugo@600', '+nimbus@800'], lines: [
    ['pebble', 'Is the cake ready yet?', 'in:pebble e:?'],
    ['ferdie', 'Not yet! Here\'s a song while we wait.', 'in:ferdie e:note'],
    ['hugo', 'I brought pancakes, just in case!', 'in:hugo a:hop'],
    ['nimbus', 'One last guest, then the cake. It\'s Grandma!', 'in:nimbus a:fly e:sparkle']] },
  f9: { bg: 'district5', cast: ['rival@250', 'gran@500', 'you@760'], lines: [
    ['gran', 'Now, the secret recipe. The Friendship Cake!', 'e:sparkle'],
    ['gran', 'Everyone adds one thing. Crumble, you first.', 'e:heart'],
    ['rival', 'Me? Um... a pinch of patience?', 'e:?'],
    ['gran', 'Perfect! That\'s exactly right.', 'a:hop e:heart'],
    { page: 9 },
    ['gran', 'My book is whole again. Every single page!', 'e:heart fx:confetti']] },
  // the epilogue: a party on Food Street
  end: { bg: 'sunset', fx: 'lights', cast: ['gran@300', 'you@500', 'rival@700'], lines: [
    ['gran', 'What a day. What an adventure!', 'e:heart'],
    ['rival', 'Grandma... thank you for not giving up on me.', 'e:heart'],
    ['gran', '{cb:pro}', 'e:sparkle'],
    ['rival', '{cb:b4}', 'e:heart'],
    ['rival', '{cb:b8}', 'a:hop'],
    ['gran', 'Crumble, I wrote a new page. Just for you.', 'e:sparkle'],
    { page: 'crumble' },
    ['rival', 'My very own family recipe? Crumble-tastic!', 'a:spin e:heart fx:confetti'],
    ['you', 'Group photo, everyone!', 'a:hop e:sparkle'],
    { photo: true },
    { banner: 'The End', sub: 'Thank you for finding every page, {you}!' }] }
};
// every scene of a chapter, in order (the Recipe Book's Read again, the chapter card's Read the story)
const scChapter = c => [...(c === 0 ? ['pro'] : []), 'a' + c, ...STORY[c].levels.map((_, l) => 'b' + c + '.' + l), 'f' + c];
const scSeen = id => !!storyR('sc')[id];

/* ---------- the player ---------- */
let SCN = null;
// play the scenes in ids that exist, then call then() (on the scene screen, after the last one or Skip)
function playScenes(ids, then, opts = {}) {
  ids = ids.filter(id => SCENES[id]);
  if (!ids.length) { then(); return; }
  for (const k in SC_SHOTS) delete SC_SHOTS[k]; // the room may have changed since the last scene
  SCN = { ids, k: 0, then, reread: !!opts.reread }; scLoad();
  const show = () => trans ? later(0.1, show) : go('scene'); show(); // go() is dropped mid-wipe
}
const SC_BAR = 56, SC_R = 88, SC_FEET = 556;
function scLoad() {
  const sc = SCENES[SCN.ids[SCN.k]];
  Object.assign(SCN, { sc, li: -1, t: 0, lt: 0, bar: 0, out: 0, cam: { z: 1, x: 500 }, fx: [], burst: [], rainbow: 0, flash: 0, act: {}, line: null, titleT: sc.title != null ? 0 : -1 });
  sc.cast.forEach((s, i) => { const hid = s[0] === '+', [id, x] = s.replace('+', '').split('@'); SCN.act[id] = { id, home: +x, x: hid ? (+x < 500 ? -160 : 1160) : +x, vis: !hid, i, a: null, at: 0, e: null, et: 0, flip: +x > 560 && id !== 'you' }; });
  if (SCN.titleT < 0) scNext();
}
// the text of a line, with the chef's name and the choices' callbacks filled in
function scText(s) {
  return String(s).replace(/\{you\}/g, scName('you')).replace(/\{cb:(\w+)\}/g, (m, k) => SC_CB[k][(storyR('pick')[k] | 0) ? 1 : 0]);
}
function scApply(opts, who) {
  for (const w of String(opts || '').split(/\s+/).filter(Boolean)) {
    const [k, a, b] = w.split(':'), act = id => SCN.act[id];
    if (k === 'in' && act(a)) { const q = act(a); q.vis = true; q.x = q.home < 500 ? -160 : 1160; q.walk = 0; sfx.pop(0.9); }
    else if (k === 'out' && act(a)) { const q = act(a); q.leave = true; }
    else if (k === 'e' && act(who)) { act(who).e = a; act(who).et = 0; later(0.08, () => sfx.pop(a === '!' ? 1.4 : a === 'heart' ? 1.2 : 1)); }
    else if (k === 'ex' && act(a)) { act(a).e = b; act(a).et = 0; }
    else if (k === 'a' && act(who)) { act(who).a = a; act(who).at = 0; if (a === 'hop' || a === 'fly') later(0.05, () => sfx.boing(1.2)); }
    else if (k === 'ax' && act(a)) { act(a).a = b; act(a).at = 0; }
    else if (k === 'fx') scBurst(a);
    else if (k === 'sfx' && sfx[a]) sfx[a]();
    else if (k === 'zoom') SCN.cam.zt = 1;
    else if (k === 'quake') SCN.quake = 0.4;
  }
}
function scNext() {
  const sc = SCN.sc;
  if (SCN.li >= sc.lines.length - 1) return scDone();
  SCN.li++; SCN.lt = 0; SCN.typed = 0; SCN.reveal = 0; SCN.phase = 0;
  const L = sc.lines[SCN.li];
  if (Array.isArray(L)) { SCN.line = { who: L[0], text: scText(L[1]) }; scApply(L[2], L[0]); SCN.cam.zt = /\bzoom\b/.test(L[2] || '') ? 1 : 0; }
  else { SCN.line = { ...L }; if (L.banner) { sfx.fanfare(); scBurst('confetti'); } if (L.panels) sfx.paper(); if (L.page != null) sfx.whoosh(); if (L.photo) scBurst('sparkle'); }
}
// the chosen reply becomes the line on screen
function scPick(i) {
  const L = SCN.line, o = L.opts[i], S0 = storyS(); S0.pick ||= {}; S0.pick[L.choice] = i; persist();
  sfx.pop(1.2); SCN.line = { who: o[2][0], text: scText(o[2][1]) }; SCN.lt = 0; SCN.typed = 0; scApply(o[2][2], o[2][0]);
}
function scDone() {
  if (!SCN.reread) { const S0 = storyS(); S0.sc ||= {}; S0.sc[SCN.ids[SCN.k]] = 1; persist(); }
  if (SCN.k < SCN.ids.length - 1) { SCN.k++; scLoad(); sfx.paper(); return; }
  SCN.out = 0.0001;
}
function scSkip() {
  if (!SCN || trans) return;
  if (!SCN.reread) { const S0 = storyS(); S0.sc ||= {}; for (let k = SCN.k; k < SCN.ids.length; k++) S0.sc[SCN.ids[k]] = 1; persist(); }
  sfx.pop(0.9); scFinish();
}
function scFinish() { const f = SCN.then; SCN = null; Voice.stop(); f(); }

/* ---------- effects ---------- */
// a burst: confetti, hearts, sparkle, flour, rain; rainbow stays for the rest of the scene
function scBurst(kind) {
  const B = SCN.burst, rm = S().reduceMotion;
  if (kind === 'rainbow') { SCN.rainbow = 0.0001; sfx.star(); return; }
  if (kind === 'pages') { for (let i = 0; i < 7; i++) B.push({ k: 'page', x: -60 - i * 90, y: rnd(120, 420), vx: rnd(380, 520), vy: rnd(-40, 40), r: rnd(0, 6), vr: rnd(-3, 3), life: 0, max: 3.2 }); sfx.whoosh(); return; }
  const n = rm ? 8 : kind === 'confetti' ? 46 : 22;
  for (let i = 0; i < n; i++) {
    if (kind === 'confetti') B.push({ k: 'conf', x: rnd(80, 920), y: rnd(-80, -10), vx: rnd(-40, 40), vy: rnd(160, 300), r: rnd(0, 6), vr: rnd(-6, 6), c: pick(['#ff7aa0', '#ffd23d', '#7fd6c2', '#9a7aff', '#ff9a4a']), life: 0, max: 3 });
    else if (kind === 'hearts') B.push({ k: 'heart', x: rnd(250, 750), y: rnd(420, 560), vx: rnd(-30, 30), vy: rnd(-160, -90), life: 0, max: 2, s: rnd(10, 18) });
    else if (kind === 'sparkle') B.push({ k: 'spark', x: rnd(150, 850), y: rnd(160, 520), life: -rnd(0, 0.8), max: 1.2, s: rnd(8, 16) });
    else if (kind === 'flour') B.push({ k: 'puff', x: 500 + rnd(-260, 260), y: rnd(330, 520), vx: rnd(-60, 60), vy: rnd(-60, -10), life: 0, max: 1.4, s: rnd(18, 40) });
    else if (kind === 'rain') B.push({ k: 'drop', x: rnd(120, 420), y: rnd(-40, 160), vx: 0, vy: rnd(300, 420), life: 0, max: 1.6 });
  }
}
// the scene's weather, always on: snow, fiesta confetti, morning motes, party lights; pages and wind in the prologue
function scWeather(dt) {
  const f = SCN.sc.fx, F = SCN.fx, rm = S().reduceMotion; if (!f || rm) return;
  const rate = { snow: 14, fiesta: 6, motes: 5, lights: 0 }[f] || 0;
  if (Math.random() < rate * dt) F.push(f === 'snow' ? { k: 'snow', x: rnd(-50, 1050), y: -10, vx: rnd(-20, 10), vy: rnd(40, 80), s: rnd(3, 7), life: 0, max: 12 }
    : f === 'fiesta' ? { k: 'conf', x: rnd(0, 1000), y: -10, vx: rnd(-20, 20), vy: rnd(60, 110), r: rnd(0, 6), vr: rnd(-3, 3), c: pick(['#ff7aa0', '#ffd23d', '#7fd6c2', '#ff9a4a']), life: 0, max: 9 }
    : { k: 'mote', x: rnd(0, 1000), y: rnd(150, 560), vx: rnd(-8, 8), vy: rnd(-16, -6), s: rnd(3, 6), life: 0, max: 4 });
}
function scStepFx(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.life += dt; if (p.life > p.max) { list.splice(i, 1); continue; } if (p.life < 0) continue;
    p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.vr) p.r += p.vr * dt; if (p.k === 'heart' || p.k === 'puff') p.vy *= 0.98; }
}
function scDrawFx(list) {
  for (const p of list) {
    if (p.life < 0) continue; const a = clamp(Math.min(p.life * 4, (p.max - p.life) * 2), 0, 1);
    ctx.save(); ctx.globalAlpha *= a;
    if (p.k === 'conf') { ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-6, -3.5, 12, 7); }
    else if (p.k === 'heart') heartIcon(p.x, p.y, p.s, true);
    else if (p.k === 'spark') { const s = Math.sin(p.life / p.max * Math.PI); starPath(p.x, p.y, p.s * s + 1, 4, 0.25); fs('#fffbe0', 0); }
    else if (p.k === 'puff') circ(p.x, p.y, p.s * (0.6 + p.life), 'rgba(255,255,255,.75)', 0);
    else if (p.k === 'drop') { ctx.strokeStyle = 'rgba(120,170,230,.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + 14); ctx.stroke(); }
    else if (p.k === 'snow') circ(p.x + Math.sin(p.life * 2 + p.s) * 10, p.y, p.s, 'rgba(255,255,255,.9)', 0);
    else if (p.k === 'mote') circ(p.x, p.y, p.s, 'rgba(255,240,190,.7)', 0);
    else if (p.k === 'page') { ctx.globalAlpha = a; storyPage(p.x, p.y + Math.sin(p.life * 5) * 20, 0.55, p.r); }
    ctx.restore();
  }
}
// wind streaks across a box (the prologue's second panel, and scenes with fx: 'wind')
function scWind(x0, y0, w, h, t) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const y = y0 + (i + 0.5) * h / 9, sp = 0.7 + (i * 37 % 5) * 0.15, x = x0 + ((t * 420 * sp + i * 173) % (w + 260)) - 130;
    ctx.lineWidth = 3 + (i % 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 60, y - 10, x + 120, y + 2); ctx.stroke(); }
  ctx.restore();
}

/* ---------- backdrops ---------- */
// a kitchen as a stage: the room the chef has decorated, without its level's guests (kitchenShot keeps save.lv as it was)
const SC_SHOTS = {};
function scShot(id) {
  if (SC_SHOTS[id]) return SC_SHOTS[id];
  const lv = save.lv, had = lv && Object.prototype.hasOwnProperty.call(lv, id);
  const pic = kitchenShot(id, shopRoom(id), 1000);
  if (lv && !had && lv[id] && !Object.keys(lv[id]).length) delete lv[id];
  // a soft-focus copy: drawn small, then smoothed up when it's drawn, so the room reads as a stage behind the cast
  const sm = document.createElement('canvas'); sm.width = 270; sm.height = Math.round(270 * pic.height / pic.width);
  const g = sm.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, sm.width, sm.height);
  return (SC_SHOTS[id] = sm);
}
// Food Street from the pavement: the shop fronts in a row under a sky (sunset for the party)
function scStreet(sunset) {
  return sprite('scStreet|' + (sunset ? 1 : 0) + '|' + cafeTier() + '|' + JSON.stringify(frontLook()), 1000, 640, (cx, cy) => {
    ctx.save(); ctx.translate(cx - 500, cy - 320);
    ctx.fillStyle = sunset ? vgrad(0, 640, '#ffb38a', '#ffe6c4') : vgrad(0, 640, '#9fd8ff', '#fff4e0'); ctx.fillRect(0, 0, 1000, 640);
    circ(sunset ? 820 : 150, sunset ? 250 : 110, sunset ? 70 : 48, sunset ? glow(820, 250, 80, '#ffe08a') : glow(150, 110, 60, '#fff6b0'), 0);
    for (const [x, y, k] of [[260, 120, 1], [640, 80, 0.8], [900, 150, 0.7]]) { ctx.save(); ctx.globalAlpha = 0.85; ell(x, y, 70 * k, 22 * k, '#ffffff', 0); ell(x - 34 * k, y - 10 * k, 36 * k, 22 * k, '#ffffff', 0); ell(x + 30 * k, y - 14 * k, 42 * k, 26 * k, '#ffffff', 0); ctx.restore(); }
    ell(500, 470, 760, 90, sunset ? '#e0a090' : '#bfe0a8', 0);
    blit(storeMini(cafeTier(), frontLook()), 140, 352, 300, 200, 0.7);
    ['pizza', 'taco', 'pasta', 'burger'].forEach((id, i) => blit(shopMini(id), 330 + i * 190, 348, 300, 230, 0.62));
    ctx.fillStyle = vgrad(430, 640, sunset ? '#e8c0a8' : '#f2dcc0', sunset ? '#c99a88' : '#d8b898'); ctx.fillRect(0, 430, 1000, 210);
    ctx.strokeStyle = 'rgba(140,90,60,.18)'; ctx.lineWidth = 2; for (let x = 0; x <= 1000; x += 80) { ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x - 60, 640); ctx.stroke(); }
    for (const y of [470, 530, 600]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke(); }
    // the bunting across the street
    ctx.strokeStyle = '#8a5a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 40); ctx.quadraticCurveTo(500, 110, 1000, 40); ctx.stroke();
    for (let i = 1; i < 20; i++) { const x = i * 50, y = 40 + 70 * (1 - Math.pow((x - 500) / 500, 2)) * 0.98; ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 22); ctx.closePath(); fs(['#ff8fb3', '#ffd23d', '#7fd6c2', '#9a7aff'][i % 4], 0); }
    if (sunset) { ctx.fillStyle = 'rgba(255,140,90,.14)'; ctx.fillRect(0, 0, 1000, 640); }
    ctx.restore();
  });
}
// draw a backdrop to cover the box (x, y, w, h); t pans it slowly
function scBg(bg, x, y, w, h, t, pan = true) {
  ctx.save(); rr(x, y, w, h, 0); ctx.clip();
  if (bg === 'sky') {
    ctx.fillStyle = vgrad(y, y + h, '#8fd0ff', '#e8f6ff'); ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 5; i++) { const cx = x + ((i * 230 + t * 40) % (w + 300)) - 150, cy = y + h * (0.2 + (i % 3) * 0.22), k = (0.6 + (i % 2) * 0.4) * h / 640; ell(cx, cy, 80 * k, 26 * k, 'rgba(255,255,255,.9)', 0); ell(cx + 30 * k, cy - 16 * k, 44 * k, 28 * k, 'rgba(255,255,255,.9)', 0); }
  } else if (bg === 'street' || bg === 'sunset') {
    const s = Math.max(w / 1000, h / 640) * (pan ? 1.04 + 0.02 * Math.sin(t * 0.15) : 1);
    ctx.drawImage(scStreet(bg === 'sunset'), x + w / 2 - 500 * s, y + h / 2 - 320 * s, 1000 * s, 640 * s);
  } else {
    // the kitchen: tall enough to fill, panning slowly across
    const pic = scShot(bg), s = Math.max(w / 1000, h / 426) * (pan ? 1.04 : 1), dw = 1000 * s, dh = 426 * s, room = dw - w;
    const px = pan ? room * (0.5 + 0.45 * Math.sin(t * 0.12)) : room / 2;
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(pic, x - px, y + (h - dh) * 0.3, dw, dh);
  }
  ctx.restore();
}

/* ---------- the cast on stage ---------- */
function scActorDraw(q, r, x, y, speaking, t) {
  // the action: hop, shake, droop, spin, fly, tumble (each a second or so, then back to standing)
  const at = q.at, rm = S().reduceMotion; let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1;
  if (!rm && q.a) {
    const k = clamp(at, 0, 9);
    if (q.a === 'hop') { if (k < 0.9) dy = -Math.abs(Math.sin(k * Math.PI * 2.2)) * 34 * (1 - k / 0.9); }
    else if (q.a === 'shake') { if (k < 0.8) dx = Math.sin(k * 40) * 10 * (1 - k / 0.8); }
    else if (q.a === 'droop') { const d = Math.min(1, k * 4); sy = 1 - 0.06 * d; dy = 10 * d; }
    else if (q.a === 'spin') { if (k < 0.7) sx = Math.cos(k / 0.7 * Math.PI * 2); }
    else if (q.a === 'fly') { dy = -Math.min(1, k * 1.5) * 70 + Math.sin(t * 3) * 8; }
    else if (q.a === 'tumble') { if (k < 1.2) { rot = Math.sin(Math.min(1, k * 2) * Math.PI * 0.5) * 1.3 * (k < 0.9 ? 1 : (1.2 - k) / 0.3); dy = Math.abs(rot) * 30; } }
  }
  // the speaker breathes and stands a little taller; the others wait a touch smaller
  const bob = speaking && !rm ? Math.sin(t * 6) * 3 : 0, sc = speaking ? 1 : 0.95;
  ell(x, y + 2, r * 0.75 * (1 - Math.min(0.4, -dy / 200)), r * 0.14, speaking ? 'rgba(80,40,20,.28)' : 'rgba(80,40,20,.2)', 0);
  ctx.save(); ctx.translate(x + dx, y + dy + bob); ctx.rotate(rot); ctx.scale(sx * sc * (q.flip ? -1 : 1), sy * sc);
  const cy = -r * 1.32;
  if (q.id === 'you') drawChefLook(lookOf(scChef()), 0, cy, r, { mood: 'happy' });
  else if (q.id === 'rival') drawChefLook(RIVAL_LOOK(), 0, cy, r, { mood: 'happy' });
  else drawCritter({ ...SC_CAST[q.id], acc: SC_CAST[q.id].acc || 'none', mood: 'happy', blink: 0, arr: q.i + 1 }, 0, cy, r);
  ctx.restore();
  return { x: x + dx, top: y + dy + bob - r * 2.62 * sc };
}
// an emote balloon over a head
function scEmote(e, x, y, t) {
  const k = S().reduceMotion ? 1 : easeOutBack(clamp(t * 4, 0, 1)), fade = clamp((3.2 - t) * 2, 0, 1); if (fade <= 0) return;
  ctx.save(); ctx.globalAlpha *= fade; ctx.translate(x, y); ctx.scale(k, k);
  if (e !== 'zzz' && e !== 'note' && e !== 'sparkle') { circ(0, 0, 28, '#ffffff', 3.5, '#8a5a4a'); ctx.beginPath(); ctx.moveTo(-8, 24); ctx.lineTo(-16, 40); ctx.lineTo(4, 26); ctx.closePath(); fs('#ffffff', 0); }
  const wob = S().reduceMotion ? 0 : Math.sin(T * 6) * 3;
  if (e === '!') txt('!', 0, 2, 40, '#ff4a5a', 'center', 700, true, '#8a1a2a');
  else if (e === '?') txt('?', 0, 2, 40, '#3a8ad8', 'center', 700, true, '#1a4a7a');
  else if (e === 'heart') { heartPath(0, -4 + wob * 0.5, 15); fs('#ff5a7a', 2, '#9a1a3a'); }
  else if (e === 'sweat') { ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(14, 4, 0, 12); ctx.quadraticCurveTo(-14, 4, 0, -16); fs('#8fd0ff', 2.5, '#2a6aa8'); }
  else if (e === 'anger') { ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = '#ff4a5a'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const d = Math.atan2(-b, -a); ctx.beginPath(); ctx.arc(a * 15, b * 15, 11, d - 0.75, d + 0.75); ctx.stroke(); } }
  else if (e === 'dots') for (let i = -1; i <= 1; i++) circ(i * 11, 2, 4, '#8a5a4a', 0);
  else if (e === 'idea') { circ(0, -4, 11, '#ffe066', 2.5, '#9a6a0a'); rr(-5, 6, 10, 8, 2); fs('#c9b8ac', 2, '#6a5a50'); }
  else if (e === 'zzz') ['z', 'z', 'Z'].forEach((z, i) => txt(z, i * 14 - 10, -i * 14 + wob, 20 + i * 6, '#6a6ab8', 'center', 700, true, '#ffffff'));
  else if (e === 'note') { ctx.save(); ctx.rotate(wob * 0.05); txt('♪', -8, 0, 34, '#2f8a3a', 'center', 700, true, '#ffffff'); txt('♫', 16, -14, 26, '#ff8fb3', 'center', 700, true, '#ffffff'); ctx.restore(); }
  else if (e === 'sparkle') for (const [sx, sy, s] of [[-10, 4, 14], [12, -12, 10], [14, 12, 7]]) { starPath(sx, sy, s * (1 + wob * 0.05), 4, 0.25); fs('#ffe066', 2, '#c98a1a'); }
  ctx.restore();
}

/* ---------- drawing a scene ---------- */
function scDraw() {
  const sc = SCN.sc, t = SCN.t, X0 = VX0, X1 = VX1, Y0 = VY0, Y1 = VY1, cam = SCN.cam;
  const qk = SCN.quake > 0 && !S().reduceMotion ? Math.sin(T * 60) * 6 * SCN.quake : 0;
  ctx.save(); ctx.translate(qk, 0);
  // the camera leans in on the speaker for a zoom line
  const sp = SCN.line && SCN.act[SCN.line.who]; if (cam.z > 1.001) { const fx = sp ? sp.x : 500; ctx.translate(fx, 420); ctx.scale(cam.z, cam.z); ctx.translate(-fx, -420); }
  scBg(sc.bg, X0 - 20, Y0 - 20, X1 - X0 + 40, Y1 - Y0 + 40, t);
  // a soft light at the floor so the cast stands out from the room
  ctx.fillStyle = vgrad(Y1 - 260, Y1, 'rgba(255,240,225,0)', 'rgba(255,236,215,.55)'); ctx.fillRect(X0, Y1 - 260, X1 - X0, 260);
  if (SCN.rainbow) { ctx.save(); ctx.globalAlpha = Math.min(1, SCN.rainbow * 1.5) * 0.7; ['#ff6a6a', '#ffb04a', '#ffe066', '#7fd67f', '#6ab8ff', '#a07aff'].forEach((c, i) => { ctx.beginPath(); ctx.arc(500, 520, 420 - i * 16, Math.PI, 0); ctx.lineWidth = 16; ctx.strokeStyle = c; ctx.stroke(); }); ctx.restore(); }
  if (sc.fx === 'lights') for (let i = 0; i < 18; i++) { const x = 30 + i * 56, y = 46 + 70 * (1 - Math.pow((x - 500) / 500, 2)), on = 0.6 + 0.4 * Math.sin(T * 3 + i); circ(x, y + 18, 7, `rgba(255,${200 + (i % 3) * 20},120,${on})`, 0); circ(x, y + 18, 14, `rgba(255,220,140,${on * 0.25})`, 0); }
  scDrawFx(SCN.fx);
  // the cast: left to right
  const heads = {};
  Object.values(SCN.act).filter(q => q.vis).sort((a, b) => a.x - b.x).forEach(q => {
    const speaking = SCN.line && SCN.line.who === q.id;
    heads[q.id] = scActorDraw(q, q.id === 'nimbus' || q.id === 'pip' ? SC_R * 0.96 : SC_R, q.x, SC_FEET + (Y1 - 640) * 0.5, speaking, t);
  });
  scDrawFx(SCN.burst);
  for (const [id, h] of Object.entries(heads)) { const q = SCN.act[id]; if (q.e) scEmote(q.e, h.x + 58, h.top + 6, q.et); }
  ctx.restore();
  // letterbox bars
  const bh = SC_BAR * easeOut(clamp(SCN.bar, 0, 1)) * (1 - clamp(SCN.out * 3, 0, 1));
  ctx.fillStyle = '#2a1a1e'; ctx.fillRect(X0, Y0, X1 - X0, bh + (0 - Y0)); ctx.fillRect(X0, Y1 - bh - (Y1 - 625), X1 - X0, bh + (Y1 - 625));
  if (SCN.titleT >= 0) return scDrawTitle(heads);
  const L = SCN.line; if (!L) return;
  if (L.panels) scDrawPanels(L);
  else if (L.choice) { scDrawSay({ who: 'you', text: 'What do you say?' }, heads, true); scDrawChoice(L); }
  else if (L.banner) scDrawBanner(L);
  else if (L.page != null) scDrawPage(L);
  else if (L.photo) scDrawPhoto();
  else scDrawSay(L, heads);
  if (SCN.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${SCN.flash})`; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
}
// the speech box at the top, its tail towards the speaker's head
const SC_BOX = { x: 110, y: 74, w: 780, h: 150 };
function scDrawSay(L, heads, still) {
  const B = SC_BOX, col = SC_COL[L.who] || '#8a5a4a', k = S().reduceMotion ? 1 : easeOutBack(clamp(SCN.lt * 5, 0, 1)), h = heads[L.who];
  ctx.save(); ctx.translate(500, B.y + B.h / 2); ctx.scale(1, 0.9 + 0.1 * k); ctx.translate(-500, -B.y - B.h / 2);
  shadowOn(14, 6, 0.25); rr(B.x, B.y, B.w, B.h, 28); fs('#fffaf3', 0); shadowOff();
  if (h && L.who !== 'nar') { const tx = clamp(h.x, B.x + 70, B.x + B.w - 70); ctx.beginPath(); ctx.moveTo(tx - 22, B.y + B.h - 2); ctx.lineTo(tx + (h.x - tx) * 0.3, Math.min(h.top - 6, B.y + B.h + 46)); ctx.lineTo(tx + 22, B.y + B.h - 2); ctx.closePath(); fs('#fffaf3', 0); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke(); ctx.fillStyle = '#fffaf3'; ctx.fillRect(tx - 20, B.y + B.h - 8, 40, 8); }
  rr(B.x, B.y, B.w, B.h, 28); fs(null, 4, col);
  if (h && L.who !== 'nar') { const tx = clamp(h.x, B.x + 70, B.x + B.w - 70); ctx.fillStyle = '#fffaf3'; ctx.fillRect(tx - 20, B.y + B.h - 6, 40, 8); }
  if (L.who !== 'nar') { ctx.font = `700 ${TY.body}px ${FONT}`; const nw = Math.min(360, ctx.measureText(scName(L.who)).width + 40); rr(B.x + 30, B.y - 20, nw, 40, 20); fs(col, 3, '#ffffff'); fittedLabel(scName(L.who), B.x + 30 + nw / 2, B.y - 1, nw - 24, TY.body, '#ffffff', 700); }
  const n = Math.floor(SCN.typed), full = L.text, shown = still ? full : full.slice(0, n);
  // the whole line is laid out first, so words don't jump to the next line as they type
  scWrapTyped(full, shown, 500, B.y + B.h / 2 + 4, B.w - 80, TY.label);
  if (!still && n >= full.length && !S().reduceMotion) { const b = Math.sin(T * 6) * 4; ctx.beginPath(); ctx.moveTo(B.x + B.w - 46, B.y + B.h - 30 + b); ctx.lineTo(B.x + B.w - 30, B.y + B.h - 30 + b); ctx.lineTo(B.x + B.w - 38, B.y + B.h - 20 + b); ctx.closePath(); fs(col, 0); }
  ctx.restore();
}
function scWrapTyped(full, shown, cx, cy, w, size) {
  ctx.font = `600 ${size}px ${FONT}`; const words = full.split(' '), lines = []; let cur = '';
  for (const wd of words) { const tr = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tr).width > w && cur) { lines.push(cur); cur = wd; } else cur = tr; }
  if (cur) lines.push(cur);
  const lh = size * 1.25, y0 = cy - (lines.length - 1) * lh / 2; let left = shown.length;
  lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1; const lw = ctx.measureText(ln).width; if (part) txt(part, cx - lw / 2, y0 + i * lh, size, INK, 'left', 600); });
}
// a chapter's title card: a swinging sign over the kitchen
function scDrawTitle(heads) {
  const c = SCN.sc.title, C = STORY[c], t = SCN.titleT, k = S().reduceMotion ? 1 : easeOutBack(clamp(t * 2.5, 0, 1)), sw = S().reduceMotion ? 0 : Math.sin(t * 4) * 0.08 * Math.exp(-t * 1.2);
  ctx.save(); ctx.translate(500, 120); ctx.rotate(sw); ctx.scale(k, k);
  line(-150, -70, -120, 40, 4, '#8a5a4a'); line(150, -70, 120, 40, 4, '#8a5a4a');
  shadowOn(16, 8, 0.3); rr(-280, 40, 560, 230, 30); fs(vgrad(40, 270, '#c98a5a', '#9a6a40'), 0); shadowOff();
  rr(-280, 40, 560, 230, 30); fs(null, 5, '#6a4028'); rr(-262, 58, 524, 194, 22); fs('#fff6e6', 3, '#e0b080');
  fittedLabel('Chapter ' + (c + 1), 0, 92, 460, TY.body, '#8a5a4a', 700);
  fittedLabel(C.title, 0, 148, 480, TY.title + 8, '#ff5a7a', 700, '#8a3a2e');
  fittedLabel(SHOP_NAME(C.shop), 0, 206, 460, TY.body, '#77432d', 600);
  ctx.restore();
  fittedLabel('Tap to start', 500, VY1 - 28, 400, TY.min, '#ffe6d6', 600);
}
// comic panels: up to three across, each its own little scene, revealed one tap at a time
function scDrawPanels(L) {
  const n = L.panels.length, gap = 18, w = (900 - gap * (n - 1)) / n, top = 86, h = 470;
  L.panels.forEach((pn, i) => {
    if (i > SCN.reveal) return;
    const x = 50 + i * (w + gap), k = S().reduceMotion ? 1 : easeOutBack(clamp((i === SCN.reveal ? SCN.lt : 9) * 4, 0, 1)), rot = [-0.02, 0.015, -0.01][i % 3];
    ctx.save(); ctx.translate(x + w / 2, top + h / 2); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-x - w / 2, -top - h / 2);
    shadowOn(14, 8, 0.35); rr(x - 8, top - 8, w + 16, h + 16, 14); fs('#ffffff', 0); shadowOff();
    ctx.save(); rr(x, top, w, h, 8); ctx.clip();
    scBg(pn.bg, x, top, w, h, SCN.t + i * 3, false);
    if (pn.fx === 'wind') scWind(x, top, w, h, SCN.t);
    if (pn.fx === 'pages' || pn.book) for (let j = 0; j < 6; j++) { const pt = (SCN.t * 0.5 + j / 6) % 1; storyPage(x + pt * (w + 80) - 40, top + 150 + Math.sin(pt * 9 + j) * 60 + j * 40, 0.5, pt * 6 + j); }
    (pn.cast || []).forEach(([id, fx]) => { const q = { id, a: pn.fx === 'wind' ? 'shake' : null, at: (SCN.t % 1), i: 2, flip: false }; scActorDraw(q, 70, x + w * fx, top + h - 30, false, SCN.t); });
    if (pn.book) { ctx.save(); ctx.translate(x + w * 0.72, top + 200 + Math.sin(SCN.t * 4) * 16); ctx.rotate(Math.sin(SCN.t * 3) * 0.5); storyBook(0, 0, 0.9, true); ctx.restore(); }
    ctx.restore();
    rr(x, top, w, h, 8); fs(null, 5, '#3a2a2a');
    if (pn.cap) { rr(x + 10, top + 10, w - 20, 92, 10); fs('#fff6d8', 3, '#3a2a2a'); wrapLabel(pn.cap, x + w / 2, top + 56, w - 44, TY.min, INK, 700, 3, 25); }
    if (pn.big) { ctx.save(); ctx.translate(x + w / 2, top + h - 110); ctx.rotate(-0.12); const bk = 1 + (S().reduceMotion ? 0 : Math.sin(SCN.t * 8) * 0.04); ctx.scale(bk, bk); txt(pn.big, 0, 0, 54, '#ffe066', 'center', 700, true, '#3a2a2a'); ctx.restore(); }
    ctx.restore();
  });
  fittedLabel(SCN.reveal < n - 1 ? 'Tap for the next picture' : 'Tap to go on', 500, VY1 - 28, 500, TY.min, '#ffe6d6', 600);
}
function scChoiceBtns(L) { return L.opts.map((o, i) => ({ i, x: 500 + (i - (L.opts.length - 1) / 2) * 336, y: 330, w: 316, h: 96 })); }
function scDrawChoice(L) {
  scChoiceBtns(L).forEach(b => {
    const o = L.opts[b.i], k = S().reduceMotion ? 1 : easeOutBack(clamp(SCN.lt * 4 - b.i * 0.3, 0, 1));
    ctx.save(); ctx.translate(b.x, b.y); ctx.scale(k, k);
    button(0, 0, b.w, b.h - 8, b.i ? '#9a7aff' : '#ff8fb3');
    const ix = -b.w / 2 + 46; circ(ix, -4, 28, '#ffffff', 0);
    if (o[0] === 'heart' || o[0] === 'hug') { heartPath(ix, -8, 15); fs('#ff5a7a', 2, '#9a1a3a'); if (o[0] === 'hug') { heartPath(ix + 12, -16, 9); fs('#ff9ab5', 2, '#9a1a3a'); } }
    else if (o[0] === 'star') starIcon(ix, -4, 20, true);
    else if (o[0] === 'wave') txt('👋', ix, -2, 30, INK, 'center', 400);
    else if (o[0] === 'cupcake') drawCupcake({ frost: 'straw', spr: true, cherry: true, state: 'baked' }, ix, 10, 0.32);
    fittedLabel(o[1], 26, -6, b.w - 120, TY.label, '#ffffff', 700, shade(b.i ? '#9a7aff' : '#ff8fb3', -0.5));
    ctx.restore();
  });
}
function scDrawBanner(L) {
  const k = S().reduceMotion ? 1 : easeOutBack(clamp(SCN.lt * 3, 0, 1));
  ctx.save(); ctx.translate(500, 300); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(42,26,30,.35)'; ctx.fillRect(-600, -110, 1200, 220);
  ctx.beginPath(); ctx.moveTo(-380, -60); ctx.lineTo(380, -60); ctx.lineTo(420, 0); ctx.lineTo(380, 60); ctx.lineTo(-380, 60); ctx.lineTo(-420, 0); ctx.closePath(); fs(vgrad(-60, 60, '#ff8fb3', '#e0507a'), 5, '#8a2a4a');
  fittedLabel(scText(L.banner), 0, -4, 700, TY.title + 6, '#ffffff', 700, '#8a2a4a');
  for (const [x, s] of [[-450, 22], [450, 22], [-330, 14], [330, 14]]) { starPath(x, -84 + (s === 14 ? 20 : 0), s, 5, 0.45, T * 0.6); fs('#ffe066', 2.5, '#c98a1a'); }
  if (L.sub) wrapLabel(scText(L.sub), 0, 96, 760, TY.body, '#ffffff', 700, 2, 30);
  ctx.restore();
  if (SCN.lt > 0.6) fittedLabel('Tap to go on', 500, VY1 - 28, 400, TY.min, '#ffe6d6', 600);
}
// The page ceremony: it flutters down, a tap catches it, it opens to show its recipe, then flies into Grandma's book.
function scPageArt(pg, x, y, k) {
  if (pg === 9) drawCupcake({ frost: 'straw', tf: ['vanilla', 'straw', 'choc'], spr: true, cherry: true, state: 'baked' }, x, y + 20 * k, 0.9 * k);
  else if (pg === 'crumble') drawCupcake({ frost: 'choc', tf: ['choc', 'choc', 'vanilla'], spr: true, cherry: true, state: 'baked' }, x, y + 20 * k, 0.9 * k);
  else { const C = STORY[pg]; recipeArt(C.shop, recipes(C.shop)[0].item, x, y, (C.shop === 'bakery' ? 0.8 : 1) * k); }
}
function scDrawPage(L) {
  const t = SCN.lt, ph = SCN.phase, pg = L.page, rm = S().reduceMotion, cx = 500;
  ctx.fillStyle = 'rgba(42,26,30,.35)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
  if (ph === 0) { // falling, swaying
    const f = clamp(t / 1.6, 0, 1), y = 60 + 300 * easeOut(f), x = cx + (rm ? 0 : Math.sin(t * 3) * 120 * (1 - f));
    storyPage(x, y, 1.6, rm ? 0 : Math.sin(t * 4) * 0.4);
    if (f >= 1) fittedLabel('Tap to catch it!', 500, 500, 500, TY.label, '#ffffff', 700, '#8a3a2e');
    return;
  }
  if (ph === 1) { // open: the recipe on a big page with light behind
    const k = rm ? 1 : easeOutBack(clamp(t * 3, 0, 1));
    ctx.save(); ctx.translate(cx, 320); ctx.scale(k, k);
    ctx.save(); ctx.rotate(T * 0.3); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -330); ctx.lineTo(40, -330); ctx.closePath(); fs('rgba(255,236,160,.22)', 0); } ctx.restore();
    shadowOn(18, 8, 0.3); rr(-190, -220, 380, 440, 18); fs(vgrad(-220, 220, '#fffaf0', '#f6e6c8'), 0); shadowOff(); rr(-190, -220, 380, 440, 18); fs(null, 4, '#a8743a');
    for (let i = 0; i < 4; i++) line(-140, 120 + i * 18, 140, 120 + i * 18, 2, 'rgba(168,116,58,.3)');
    const name = pg === 'crumble' ? 'Crumble\'s Cake' : pg === 9 ? 'Friendship Cake' : STORY[pg].page;
    fittedLabel(name, 0, -176, 330, TY.head, '#c0507a', 700);
    scPageArt(pg, 0, -30, 1.15);
    fittedLabel(pg === 'crumble' ? 'A brand-new page!' : 'Page ' + (pg + 1) + ' of ' + STORY_N, 0, 86, 330, TY.body, '#8a5a4a', 700);
    ctx.restore();
    if (t > 0.7) fittedLabel('Tap to put it in the book', 500, VY1 - 28, 500, TY.min, '#ffe6d6', 600);
    return;
  }
  // flying into the book
  const f = clamp(t / 0.8, 0, 1), e = easeOut(f), bx = 170, by = 470;
  storyBook(bx, by, 1.6, true);
  if (f < 1) { const x = cx + (bx - cx) * e, y = 320 + (by - 330 - 320) * e - Math.sin(f * Math.PI) * 120; storyPage(x, y, 1.6 - 1.1 * e, f * 6); }
  else { starPath(bx + 20, by - 70, 26 * (1 + Math.sin(T * 8) * 0.1), 5, 0.45, T); fs('#ffe066', 2.5, '#c98a1a'); }
}
// the group photo: everyone in two rows, a flash, and a frame
function scDrawPhoto() {
  const t = SCN.lt, k = S().reduceMotion ? 1 : easeOutBack(clamp((t - 0.3) * 3, 0, 1));
  ctx.fillStyle = 'rgba(42,26,30,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
  ctx.save(); ctx.translate(500, 320); ctx.rotate(-0.03); ctx.scale(k, k);
  shadowOn(18, 10, 0.35); rr(-410, -250, 820, 500, 10); fs('#ffffff', 0); shadowOff();
  ctx.save(); rr(-390, -230, 780, 400, 6); ctx.clip(); scBg('sunset', -390, -230, 780, 400, 0, false);
  const back = ['pip', 'rico', 'lola', 'bruno', 'benny', 'pebble', 'ferdie', 'hugo', 'nimbus'], front = ['rival', 'gran', 'you'];
  back.forEach((id, i) => scActorDraw({ id, a: null, at: 0, i, flip: false }, 42, -340 + i * 85, 64, false, 0));
  front.forEach((id, i) => scActorDraw({ id, a: null, at: 0, i, flip: false }, 60, -170 + i * 170, 164, false, 0));
  ctx.restore();
  rr(-390, -230, 780, 400, 6); fs(null, 2, '#e0d0c0');
  fittedLabel('Food Street, together', 0, 210, 600, TY.head, '#8a5a4a', 700);
  ctx.restore();
  if (t > 1) fittedLabel('Tap to go on', 500, VY1 - 28, 400, TY.min, '#ffe6d6', 600);
}

/* ---------- the scene screen ---------- */
screens.scene = {
  enter() { Snd.setMood('menu'); },
  update(dt) {
    if (!SCN) return;
    SCN.t += dt; SCN.lt += dt; SCN.bar = Math.min(1, SCN.bar + dt * 3);
    if (SCN.titleT >= 0) { SCN.titleT += dt; if (SCN.titleT > 2.8) { SCN.titleT = -1; scNext(); } }
    if (SCN.out) { SCN.out += dt; if (SCN.out > 0.4) return scFinish(); }
    if (SCN.quake > 0) SCN.quake = Math.max(0, SCN.quake - dt);
    if (SCN.flash > 0) SCN.flash = Math.max(0, SCN.flash - dt * 2);
    if (SCN.rainbow) SCN.rainbow += dt;
    SCN.cam.z += ((SCN.cam.zt ? 1.08 : 1) - SCN.cam.z) * Math.min(1, dt * 4);
    for (const q of Object.values(SCN.act)) {
      q.at += dt; q.et += dt;
      if (q.vis && q.x !== q.home && !q.leave) { const d = q.home - q.x, st = Math.sign(d) * Math.min(Math.abs(d), dt * 900); q.x += st; }
      if (q.leave) { q.x += (q.home < 500 ? -1 : 1) * dt * 900; if (q.x < -200 || q.x > 1200) { q.vis = false; q.leave = false; } }
    }
    // typing, with a voice blip every other letter at the speaker's pitch
    const L = SCN.line;
    if (L && L.text && SCN.titleT < 0) {
      const was = Math.floor(SCN.typed); SCN.typed = Math.min(L.text.length, SCN.typed + dt * (S().reduceMotion ? 999 : 40)); const now = Math.floor(SCN.typed);
      if (now > was && now % 2 === 0 && L.text[now - 1] && /\w/.test(L.text[now - 1])) Snd.tone(560 * scPitch(L.who) * (0.92 + Math.random() * 0.16), 0.045, { bus: 'character', type: 'square', lp: 1500, vol: 0.045 });
    }
    if (L && L.page != null && SCN.phase === 2 && SCN.lt > 1.3) scNext();
    if (L && L.photo && SCN.lt > 0.3 && !SCN.shot) { SCN.shot = true; SCN.flash = 0.9; sfx.shutter(); }
    if (!L || !L.photo) SCN.shot = false;
    scWeather(dt); scStepFx(SCN.fx, dt); scStepFx(SCN.burst, dt);
  },
  draw() { if (SCN) scDraw(); else fillView('#2a1a1e'); },
  down(p) {
    if (!SCN || SCN.out) return true;
    if (SCN.titleT >= 0) { if (SCN.titleT > 0.4) { SCN.titleT = -1; sfx.pop(); scNext(); } return true; }
    const L = SCN.line; if (!L) return true;
    if (L.choice) { const b = scChoiceBtns(L).find(q => inBox(p.s, q.x, q.y, q.w + 8, q.h + 8)); if (b && SCN.lt > 0.4) scPick(b.i); return true; }
    if (L.panels) { if (SCN.lt < 0.3) return true; if (SCN.reveal < L.panels.length - 1) { SCN.reveal++; SCN.lt = 0; sfx.paper(); } else scNext(); return true; }
    if (L.banner) { if (SCN.lt > 0.6) scNext(); return true; }
    if (L.page != null) { if (SCN.phase === 0 && SCN.lt > 0.5) { SCN.phase = 1; SCN.lt = 0; sfx.fanfare(); scBurst('sparkle'); } else if (SCN.phase === 1 && SCN.lt > 0.6) { SCN.phase = 2; SCN.lt = 0; sfx.paper(); } return true; }
    if (L.photo) { if (SCN.lt > 1) scNext(); return true; }
    if (SCN.lt < 0.2) return true;
    if (SCN.typed < L.text.length) { SCN.typed = L.text.length; return true; }
    scNext(); return true;
  },
  hint() {}
};
// Skip, in the top bar
{ const hb = hudButtons; hudButtons = function () {
  if (screenName !== 'scene') return hb();
  if (!SCN) return [];
  const B = hudB(), m = 14, w = B * 1.7;
  return [{ id: 'scSkip', x: W - safe.r - m - w, y: safe.t + 10, w, h: B, tap: scSkip,
    draw: () => { button(0, 0, 92, 46, '#8a6a7a'); fittedLabel(SCN.reread ? 'Close' : 'Skip', 0, -3, 70, 24, '#ffffff', 700, '#3a2a30'); } }];
}; }

/* ---------- into the story ---------- */
// Read the story: the prologue (chapter 1), the arrival and every scene seen so far; the first time a chapter opens it
// plays its arrival. The ending is the party, then the secret recipe card.
storyTell = function (c, end = false) {
  const ids = end ? ['end'] : !scSeen('a' + c) ? ['a' + c] : scChapter(c).filter(id => id[0] === 'a' || scSeen(id));
  playScenes(ids, () => { const S0 = storyS(); S0.seen[c] = 1; persist(); if (end) { storyUI.secret = true; sfx.fanfare(); } go('story'); }, { reread: !end && ids.every(scSeen) });
};
// Play > Story: the prologue first, once
{ const card = PLAY_CARDS.find(q => q.id === 'pStory'), g0 = card.go;
  card.go = () => scSeen('pro') ? g0() : playScenes(['pro'], () => { storyUI.ch = -1; go('story'); }); }
// After a level's first win, whatever button is tapped: the level's little scene, and the finale when the chapter is done
{ const rd = resultDown; resultDown = function (p) {
    const r = P?.result; if (!r?.story || !r.won || !r.first || r.t < 0.5 || r.chosen) return rd(p);
    const { c, l } = P.story, last = l === STORY[c].levels.length - 1;
    const ids = [...(last ? [] : ['b' + c + '.' + l]), ...(r.chapter ? ['f' + c] : [])].filter(id => SCENES[id] && !scSeen(id));
    if (!ids.length) return rd(p);
    const b = resultButtons().find(q => inBox(p.s, q.x, q.y, 128, RESULT_TAP_H)); if (!b) return true;
    stS('b' + ['map', 'retry', 'next'].indexOf(b.id)).kick(-5); sfx.pop(1.1); buzz(); r.chosen = true;
    later(0.15, () => { if (P?.result !== r || trans) return;
      playScenes(ids, () => {
        if (b.id === 'map') { storyUI.ch = r.chapter ? -1 : c; go('story'); }
        else { startStory(c, b.id === 'retry' ? l : l + 1); go('play'); }
      }); });
    return true; }; }
// the living map: a page flutters over the chapter you're on
{ const nd = screens.story.node; screens.story.node = function (c) {
    nd.call(this, c);
    if (!storyChOpen(c) || storyChDone(c)) return;
    const p = storyNode(c), t = S().reduceMotion ? 0 : T + c;
    storyPage(p.x + 52 + Math.sin(t * 1.7) * 6, p.y - 92 + Math.sin(t * 2.3) * 6, 0.42, -0.2 + Math.sin(t * 2) * 0.25);
  }; }

/* ---------- the Recipe Book: every page found, its friend, and its scenes to read again ---------- */
const RB = { sel: -1, t: 0 };
const rbSlot = c => ({ x: SN_X[c % 5], y: c < 5 ? 236 : 438 });
const RB_W = 150, RB_H = 186, RB_CW = 800, RB_CH = 470;
screens.storybook = {
  enter() { RB.sel = -1; },
  update(dt) { RB.t += dt; for (let c = 0; c < STORY_N; c++) bS('rb' + c).update(dt); ['rbRead', 'rbOk'].forEach(id => bS(id).update(dt)); },
  targets() {
    if (RB.sel >= 0) { const by = cardBtnY(RB_CH);
      return [{ id: 'rbRead', press: 'rbRead', x: 500 - 140 - SP.s, y: by, w: 280, h: 88, label: 'Read again', col: '#9969b9', fn: () => rbRead(RB.sel) },
        { id: 'rbOk', press: 'rbOk', x: 500 + 140 + SP.s, y: by, w: 280, h: 88, label: 'Close', col: '#36ae79', fn: () => { RB.sel = -1; sfx.pop(0.9); } }]; }
    return STORY.map((C, c) => ({ id: 'rb' + c, press: 'rb' + c, ...rbSlot(c), w: RB_W, h: RB_H, fn: () => { if (storyChDone(c)) { RB.sel = c; RB.t = 0; sfx.paper(); } else { sfx.no(); buzz(8); popup(rbSlot(c).x, rbSlot(c).y - 100, 'Not found yet', '#ffffff', 26); } } }));
  },
  draw() {
    drawMapBg(false);
    menuTitle('Recipe Book', '#b64a48', null, [storyPages() + '/' + STORY_N, 64]); menuCoins();
    STORY.forEach((C, c) => {
      const p = rbSlot(c), got = storyChDone(c), k = bS('rb' + c).v, rot = ((c * 7) % 5 - 2) * 0.025;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); ctx.rotate(got ? rot : 0);
      if (got) {
        shadowOn(10, 5, 0.25); rr(-RB_W / 2, -RB_H / 2, RB_W, RB_H, 12); fs(vgrad(-RB_H / 2, RB_H / 2, '#fffaf0', '#f6e6c8'), 0); shadowOff();
        rr(-RB_W / 2, -RB_H / 2, RB_W, RB_H, 12); fs(null, 3, '#c9a070');
        rr(-22, -RB_H / 2 - 10, 44, 20, 3); fs('rgba(255,230,160,.85)', 0); // a strip of tape
        scPageArt(c, 0, -20, 0.62);
        fittedLabel(C.page, 0, 58, RB_W - 16, TY.min, '#c0507a', 700);
      } else {
        ctx.save(); ctx.setLineDash([8, 8]); rr(-RB_W / 2, -RB_H / 2, RB_W, RB_H, 12); fs('rgba(255,255,255,.45)', 3, '#c9b8ac'); ctx.restore();
        txt('?', 0, -16, 56, '#c9b8ac', 'center', 700);
        fittedLabel('Page ' + (c + 1), 0, 58, RB_W - 16, TY.min, '#9a8a80', 700);
      }
      ctx.restore();
    });
    fittedLabel(storyPages() ? 'Tap a page to meet its friend and read the story again.' : 'Pages you find in the Story are kept here.', 500, 586, 820, TY.min, '#8a5a4a', 600);
    if (RB.sel >= 0) this.card(RB.sel);
    drawParts();
  },
  // a page's card: its friend with a fact and a saying, and the recipe
  card(c) {
    const C = STORY[c], id = SC_HOST[c], [fact, say] = SC_CARD[id]; dim(); drawCard(RB_CW, RB_CH);
    const top = 320 - RB_CH / 2, k = S().reduceMotion ? 1 : easeOutBack(clamp(RB.t * 4, 0, 1));
    fittedLabel('Chapter ' + (c + 1) + '  /  ' + C.title, 500, top + 52, 640, TY.body, '#8a5a4a', 700);
    ctx.save(); ctx.translate(310, 246); ctx.scale(k, k);
    circ(0, -8, 88, glow(0, -30, 100, '#fff1d6'), 4, '#e0b080');
    scActorDraw({ id, a: null, at: 0, i: c, flip: false }, 50, 0, 58, false, 0);
    ctx.restore();
    fittedLabel(scName(id), 310, 372, 300, TY.label, SC_COL[id], 700);
    wrapLabel(fact, 640, 186, 380, TY.body, INK, 600, 2, 30);
    rr(450, 232, 380, 60, 22); fs('#fff6e6', 3, '#e0b080'); fittedLabel('"' + say + '"', 640, 261, 350, TY.body, SC_COL[id], 700);
    ctx.save(); ctx.translate(640, 358); ctx.rotate(0.03); rr(-110, -54, 220, 108, 10); fs(vgrad(-54, 54, '#fffaf0', '#f6e6c8'), 3, '#c9a070');
    scPageArt(c, -50, -8, 0.5); fittedLabel(C.page, 40, -2, 120, TY.min, '#c0507a', 700); ctx.restore();
    this.targets().forEach(navBtn);
  },
  down(p) {
    if (RB.sel >= 0) { if (RB.t < 0.3) return true; if (navTap(this.targets(), p.s)) return true; if (!inBox(p.s, 500, 320, RB_CW, RB_CH)) { RB.sel = -1; sfx.pop(0.9); } return true; }
    return navTap(this.targets(), p.s);
  },
  hint() {}
};
function rbRead(c) {
  const ids = [...scChapter(c), ...(c === STORY_N - 1 && scSeen('end') ? ['end'] : [])];
  sfx.pop(1.2); playScenes(ids, () => go('storybook'), { reread: true });
}
{ const hud = hudButtons; hudButtons = function () {
    if (screenName === 'storybook') { const B = hudB(); return fitHud([{ id: 'back', x: safe.l + 14, y: safe.t + 10, w: B, h: B, tap: () => { if (RB.sel >= 0) { RB.sel = -1; sfx.pop(0.9); } else go('story'); } }]); }
    const a = hud();
    if (screenName !== 'story') return a;
    const u = storyUI; if (u.tell || u.reward >= 0 || u.secret || u.ch >= 0) return a;
    const B = hudB(); return [...a, { id: 'book', x: W - safe.r - 14 - B, y: safe.t + 10, w: B, h: B, tap: () => go('storybook') }];
  }; }
