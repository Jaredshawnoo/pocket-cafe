/* =====================================================================
   STORY MODE: Grandma's lost recipe book (Jared, Dec 19 2026: "We need to add a story mode. My wife is almost
   already done all of the shops". Picked: the lost recipe book, 10 chapters of about 35 levels, special goals, and
   every reward kind: a story-only decor set, chef outfit pieces, trophies and stickers, coins.)
   - A big wind blows Grandma Hazel's recipe book away and its pages land all over Food Street. Each chapter visits one
     kitchen, meets its critter, and wins back a page; the last page is Grandma's secret recipe.
   - Play > Story opens the chapter map (screens.story). A chapter opens when the one before it is done, so the story is
     its own path: it doesn't need the shop opened on Food Street, and it never changes a level's stars or records.
   - Each level is a kitchen shift with one special goal (STORY_GOALS): serve the chapter's critter (VIP), a picky
     eater, rush hour, giant orders, nothing burnt, everyone happy, or beat the rival chef's coins. Relaxed has no
     timers, so its goals are the gentle ones there (nobody walks off, nothing burns). A missed goal is "So close!" and
     a free try again; the shift's coins are kept either way.
   - Finishing a chapter: coins, one piece of the Grandma's Kitchen decor set (collections, story: true, never sold),
     the chapter's sticker, and on chapters 2, 4, 6, 8 and 10 a chef wardrobe piece (WARD gate { story }). The Trophy
     room has a Story book trophy that turns gold with all ten pages.
   - Kept in the save as save.story = { lv: { 'c.l': 1 }, seen: { c: 1 }, got: { c: 1 } }, so Save & Sync carries it.
   - Not in Kids mode (its title has no Play screen) and never online. Kids mode hides the Grandma's Kitchen set too,
     unless the chef already has a piece of it.
   ===================================================================== */
const GRAN = { kind: 'bunny', col: '#fff3f6', acc: 'glasses', name: 'Grandma Hazel' };
const RIVAL = { kind: 'cat', col: '#cfcfd8', acc: 'shades', name: 'Chef Crumble' };
// Chef Crumble is a chef, so he's drawn like one: a grey cat in a beret, sunglasses and a bow tie (Lola is a cat too)
let RIVAL_L = null;
const RIVAL_LOOK = () => RIVAL_L || (RIVAL_L = lookOf({ kind: 'cat', col: '#cfcfd8', wh: 'beret', wf: 'shades', wn: 'bowtie' }));
// the goals: icon, the short name on the level tile, and the line on the level card
const STORY_GOALS = {
  serve: { name: 'Serve the street', card: n => `Serve ${n} hungry guests.` },
  vip: { name: h => 'Serve ' + h.name, card: (n, h) => `${h.name} is coming! Make sure ${h.name} gets served.` },
  picky: { name: 'Picky eater', card: () => 'A picky eater wants a big order, exactly right.' },
  rush: { name: 'Rush hour!', card: n => `${n} guests, coming fast. Keep up!` },
  giant: { name: 'Giant orders', card: () => 'Everyone is extra hungry today: bigger orders!' },
  noburn: { name: 'Nothing burnt', card: () => 'Cook everything without burning a thing.' },
  happy: { name: 'Everyone happy', card: () => 'Serve every guest. Nobody walks away.' },
  rival: { name: 'Beat Chef Crumble', card: () => 'Chef Crumble wants a contest! Earn more coins.' }
};
// [goal, the kitchen's level (what's on the menu), guests]
const STORY = [
  { shop: 'bakery', title: 'The Big Wind', host: { kind: 'chick', col: '#ffd84d', name: 'Pip' }, page: 'Cupcake page', coins: 150,
    levels: [['serve', 0, 5], ['vip', 1, 6], ['happy', 2, 6], ['noburn', 3, 6]],
    tell: [['gran', 'Whoosh! A big wind blew my recipe book right out of my paws!'], ['gran', 'Its pages flew all over Food Street.'],
      ['host', 'I saw one land on the café roof! Bake with me and we can get it down.'], ['you', 'Let\'s find every page, Grandma!']],
    done: 'The Cupcake page! Grandma\'s first recipe is home.' },
  { shop: 'pizza', title: 'Pizza Puzzle', host: { kind: 'fox', col: '#ff9a4a', name: 'Rico' }, page: 'Pizza page', coins: 200, ward: 'pageclip',
    levels: [['serve', 2, 6], ['picky', 3, 6], ['rush', 4, 8]],
    tell: [['host', 'A page flew into my pizza oven door! It smells like tomato sauce.'], ['gran', 'That\'s my Pizza page! Is it all right?'],
      ['host', 'Safe and sound. Help me with the lunch crowd and it\'s yours.'], ['you', 'Pizza time!']],
    done: 'The Pizza page, only a little floury.' },
  { shop: 'taco', title: 'Taco Fiesta', host: { kind: 'cat', col: '#ffb36b', name: 'Lola' }, page: 'Taco page', coins: 250,
    levels: [['giant', 3, 6], ['vip', 4, 7], ['rival', 5, 7], ['happy', 6, 7]],
    tell: [['host', 'Today is the Taco Fiesta! Everyone is SO hungry.'], ['host', 'And look what blew onto my piñata: a recipe page!'],
      ['rival', 'That page is mine if I sell more tacos than you!'], ['you', 'Oh no you don\'t, Chef Crumble!']],
    done: 'The Taco page, won fair and square.' },
  { shop: 'pasta', title: 'Noodle Knot', host: { kind: 'bear', col: '#c8915f', name: 'Bruno' }, page: 'Pasta page', coins: 300, ward: 'grannyspecs',
    levels: [['noburn', 4, 7], ['picky', 5, 7], ['rush', 6, 8]],
    tell: [['host', 'My noodles got tangled around something papery...'], ['gran', 'My Pasta page! Careful, it\'s very old.'],
      ['host', 'Cook with me while I untangle it. Gently, nothing burnt!'], ['you', 'Gently does it.']],
    done: 'The Pasta page, untangled at last.' },
  { shop: 'burger', title: 'Burger Bonanza', host: { kind: 'panda', col: '#ffffff', name: 'Benny' }, page: 'Burger page', coins: 350,
    levels: [['serve', 5, 7], ['rival', 6, 7], ['giant', 7, 7], ['vip', 8, 7]],
    tell: [['host', 'The Burger page is stuck on my sign, way up high!'], ['rival', 'Ha! I\'ll get it first. Rematch!'],
      ['gran', 'Don\'t let Chef Crumble rattle you, dear.'], ['you', 'Burgers coming up!']],
    done: 'Halfway there! The Burger page is home.' },
  { shop: 'district0', title: 'Lost at Sea', host: { kind: 'penguin', col: '#4a5a7a', name: 'Pebble' }, page: 'Sushi page', coins: 400, ward: 'cardRecipe',
    levels: [['happy', 3, 7], ['picky', 4, 7], ['rush', 5, 8]],
    tell: [['host', 'A page floated into Sushi Cove on a little wave.'], ['host', 'It\'s drying in the sun. Busy day though!'],
      ['gran', 'Keep every guest smiling and the sun will do the rest.'], ['you', 'Let\'s roll!']],
    done: 'The Sushi page, dry and crinkly.' },
  { shop: 'district1', title: 'Sundae Surprise', host: { kind: 'frog', col: '#8ad47a', name: 'Ferdie' }, page: 'Sundae page', coins: 450,
    levels: [['giant', 3, 7], ['vip', 4, 7], ['happy', 5, 7], ['rival', 6, 8]],
    tell: [['host', 'Ribbit! A page landed on my biggest sundae!'], ['rival', 'Not this time! The best sundae chef keeps it.'],
      ['gran', 'Show them how it\'s done, sweetheart.'], ['you', 'Extra sprinkles!']],
    done: 'The Sundae page, a tiny bit sticky.' },
  { shop: 'district2', title: 'Breakfast Rush', host: { kind: 'hedgehog', col: '#c99a6b', name: 'Hugo' }, page: 'Pancake page', coins: 500, ward: 'recipebook',
    levels: [['rush', 4, 8], ['noburn', 5, 7], ['picky', 6, 7]],
    tell: [['host', 'Good morning! The page is in my pancake batter jar.'], ['host', 'But the breakfast rush is starting!'],
      ['gran', 'Pancakes first, page second.'], ['you', 'Flip, flip, hooray!']],
    done: 'The Pancake page, smelling of syrup.' },
  { shop: 'district4', title: 'Wok and Roll', host: { kind: 'cloud', col: '#f6f3ff', name: 'Nimbus' }, page: 'Noodle page', coins: 550,
    levels: [['vip', 5, 7], ['rival', 6, 8], ['giant', 7, 7]],
    tell: [['host', 'I floated up and caught a page before it blew away!'], ['rival', 'Hmph. One last contest, then.'],
      ['gran', 'Only one page left after this one!'], ['you', 'Woks ready!']],
    done: 'The Noodle page. Just one more to find!' },
  { shop: 'district5', title: 'The Last Page', host: GRAN, page: 'Secret recipe', coins: 800, ward: 'storymedal',
    levels: [['happy', 6, 8], ['rush', 7, 9], ['picky', 8, 8], ['vip', 9, 8]],
    tell: [['gran', 'The last page blew all the way to Donut Dock.'], ['rival', 'I found it... and I\'m sorry I was so grumpy.'],
      ['rival', 'Here, Grandma. It\'s your secret recipe.'], ['gran', 'Thank you! Now let\'s cook it together, everyone.']],
    done: 'The secret recipe! Grandma\'s book is complete.' }
];
const STORY_N = STORY.length;
STORY.forEach((C, c) => C.levels = C.levels.map(([g, lvl, n]) => ({ g, lvl, n })));
// storyS() is for writing (it makes save.story); reading never changes the save
const storyS = () => { const s = save.story && typeof save.story === 'object' ? save.story : (save.story = {}); s.lv ||= {}; s.seen ||= {}; s.got ||= {}; return s; };
const storyR = k => (save.story && typeof save.story === 'object' && save.story[k]) || {};
const storyLvDone = (c, l) => !!storyR('lv')[c + '.' + l];
const storyChDone = c => c >= 0 && c < STORY_N && STORY[c].levels.every((_, l) => storyLvDone(c, l));
const storyChOpen = c => c === 0 || storyChDone(c - 1);
const storyLvOpen = (c, l) => storyChOpen(c) && (l === 0 || storyLvDone(c, l - 1));
const storyPages = () => STORY.filter((_, c) => storyChDone(c)).length;
const storyLevelsDone = () => STORY.reduce((n, C, c) => n + C.levels.filter((_, l) => storyLvDone(c, l)).length, 0);
const STORY_LEVELS = STORY.reduce((n, C) => n + C.levels.length, 0);
const storyGoalName = (L, C) => { const f = STORY_GOALS[L.g].name; return typeof f === 'function' ? f(C.host) : f; };
// the story's decor set: the last of the collections (zz: v_boutique.js has the row)
const storySet = () => collections.find(c => c.story);

/* ---------- a story level ---------- */
let storyBoot = false;
function storyPotential(q) {
  const g = P.g; return q.reduce((a, c) => a + c.items.reduce((b, it) => b + (it.t === 'main' && g ? g.price + 2 * it.tops.length : itemPrice(it)), 0), 0) * 1.45 * starK();
}
function startStory(c, l) {
  const C = STORY[c], L = C.levels[l];
  storyBoot = true; try { startAny(C.shop, L.lvl); } finally { storyBoot = false; }
  const sp = { ...P.sp, n: L.n, newItem: null };
  if (L.g === 'giant') sp.maxItems = Math.min(4, sp.maxItems + 1);
  if (L.g === 'rush') sp.gap *= 0.62;
  P.sp = sp;
  const q = P.g ? genCustomersG(sp) : genCustomers(sp);
  q.forEach(g => { g.vip = false; if (L.g === 'picky') g.critic = false; });
  const k = Math.min(q.length - 1, Math.max(1, (q.length / 2) | 0));
  if (L.g === 'vip') { const H = C.host; q[k] = { ...q[k], kind: H.kind, col: H.col, acc: H.acc || 'none', vip: true, critic: false, twin: false, storyHost: true, name: H.name }; }
  if (L.g === 'picky') storyPicky(q[k], sp);
  P.queue = q;
  const r5 = v => Math.max(5, Math.round(v / 5) * 5), pot = storyPotential(q);
  P.goals = [r5(pot * 0.4), r5(pot * 0.6), r5(pot * 0.78)];
  P.story = { c, l, g: L.g, n: L.n, need: L.n - (relaxed() ? 0 : 2), hostOk: false, hostGone: false, rival: goalCoins(P.goals[relaxed() ? 0 : 1]) };
  P.intro = true; P.introT = 0;
}
// the picky eater: the shop's main dish with every topping on the menu so far (as the critic orders), and nothing else
function storyPicky(c, sp) {
  c.storyHost = true; c.picky = true; c.critic = false; c.twin = false; c.acc = 'glasses';
  const it = c.items.find(x => x.t === 'main' || x.t === 'cup') || c.items[0];
  if (it.t === 'main') { const g = SHOPS[sp.shop], have = g.tops.filter(t => sp.have.includes(t.id)).map(t => t.id); it.tops = have.slice(0, Math.min(have.length, relaxed() ? 3 : 4)).sort(); }
  else if (it.t === 'cup') { if (sp.have.includes('spr')) it.spr = true; if (sp.have.includes('cherry')) it.cherry = true; }
  c.items = fitOrder([it], SHOPS[sp.shop] || null);
}
function storyWon() {
  const s = P.story;
  if (s.g === 'vip' || s.g === 'picky') return s.hostOk;
  if (s.g === 'noburn') return !P.burnt && P.served > 0;
  if (s.g === 'happy') return P.lost === 0 && P.served > 0;
  if (s.g === 'rival') return P.coins >= s.rival;
  return P.served >= s.need;
}
// the goal right now: true (done), false (missed) or null (still going)
function storyState() {
  const s = P.story;
  if (s.g === 'vip' || s.g === 'picky') return s.hostOk ? true : s.hostGone ? false : null;
  if (s.g === 'noburn') return P.burnt ? false : P.ended ? true : null;
  if (s.g === 'happy') return P.lost ? false : P.ended ? true : null;
  if (s.g === 'rival') return P.coins >= s.rival ? true : P.ended ? false : null;
  return P.served >= s.need ? true : P.served + (P.sp.n - P.spawned) + P.slots.filter(Boolean).length < s.need ? false : null;
}
function finishStory() {
  const s = P.story, won = storyWon(), S0 = storyS(), key = s.c + '.' + s.l, first = won && !S0.lv[key];
  if (won) S0.lv[key] = 1;
  const chapter = first && storyChDone(s.c) && !S0.got[s.c];
  save.coins += P.coins;
  if (chapter) storyReward(s.c);
  if (persist()) goalNotice();
  P.result = { t: 0, story: true, won, first, chapter, stars: 0, snd: [false, false, false] };
  if (won) { sfx.fanfare(); burst(500, 100, 40, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 }); } else sfx.aww();
}
// A chapter's rewards, once: coins, its piece of Grandma's Kitchen, its sticker. Its wardrobe piece is owned from now on
// (wardOwns reads storyChDone). The map shows the reward card next time it opens.
function storyReward(c) {
  const S0 = storyS(), set = storySet(); S0.got[c] = 1;
  save.coins += STORY[c].coins;
  if (set) { const mask = ((save.stock?.[set.id] || 0) & 1023) | (1 << c); save.stock = { ...save.stock, [set.id]: mask === 1023 ? 2047 : mask }; }
  award('story_' + (c + 1));
  if (c === STORY_N - 1) award('story_all');
  storyUI.reward = c;
}

/* ---------- hooks into the kitchen ---------- */
{ const wg = welcomeGuest; welcomeGuest = function (c) { if (P?.story && c.storyHost) return; return wg(c); }; }
{ const sc = spawnCustomer; spawnCustomer = function () {
    const n = P.arrN, ok = sc(); if (!ok || !P.story) return ok;
    const c = P.slots.find(q => q && q.arr === n);
    if (c?.storyHost) later(0.6, () => { if (P?.slots.includes(c)) { sfx.star(); popup(c.x, c.y + 24, c.picky ? 'Picky eater!' : c.name + '!', '#ffd23d', 30); } });
    return ok; }; }
{ const pc = payCustomer; payCustomer = function (c) { const r = pc(c); if (P?.story && c.storyHost) P.story.hostOk = true; return r; }; }
{ const up = screens.play.update; screens.play.update = function (dt) {
    up.call(this, dt);
    if (P?.story && !P.story.hostOk) for (const c of P.slots) if (c?.storyHost && c.state === 'leave' && c.mood === 'sad') P.story.hostGone = true; }; }
{ const fl = finishLevel; finishLevel = function () { if (P.story && !P.practice) return finishStory(); return fl(); }; }
{ const rb = resultButtons; resultButtons = function () {
    if (!P.result?.story) return rb();
    const s = P.story, C = STORY[s.c], a = [{ id: 'map', c: '#c3a2f2' }, { id: 'retry', c: '#ffc23d' }];
    if (P.result.won && !P.result.chapter && s.l < C.levels.length - 1) a.push({ id: 'next', c: '#4fcf7a' });
    a.forEach((b, i) => { b.x = 500 + (i - (a.length - 1) / 2) * CARD_SQ_STEP; b.y = RESULT_BY; });
    return a; }; }
{ const dr = drawResult; drawResult = function () { if (P.result?.story) return drawStoryResult(); return dr(); }; }
{ const rd = resultDown; resultDown = function (p) {
    if (!P.result?.story) return rd(p);
    const r = P.result; if (r.t < 0.5 || r.chosen) return true;
    for (const b of resultButtons()) if (inBox(p.s, b.x, b.y, 128, RESULT_TAP_H)) {
      stS('b' + ['map', 'retry', 'next'].indexOf(b.id)).kick(-5); sfx.pop(1.1); buzz(); r.chosen = true;
      const { c, l } = P.story;
      later(0.15, () => { if (P?.result !== r || trans) return;
        if (b.id === 'map') { storyUI.ch = r.chapter ? -1 : c; go('story'); }
        else if (b.id === 'retry') { startStory(c, l); Snd.setMood(relaxed() ? 'calm' : 'rush'); }
        else startStory(c, l + 1); });
      return true;
    }
    return true; }; }
{ const pd = pauseDown; pauseDown = function (p) {
    if (!P?.story) return pd(p);
    const hit = x => inBox(p.s, x, 380, 128, 104);
    if (hit(500 - CARD_SQ_STEP)) { sfx.pop(); P.paused = false; storyUI.ch = P.story.c; go('story'); }
    else if (hit(500)) { sfx.pop(); startStory(P.story.c, P.story.l); }
    else if (hit(500 + CARD_SQ_STEP)) { sfx.pop(); P.paused = false; lastInteract = T; }
    return true; }; }
{ const hud = drawPlayHud; drawPlayHud = function () { if (P.story && !P.practice) return drawStoryHud(); return hud(); }; }
{ const di = drawIntro; drawIntro = function () { if (P.story) return drawStoryIntro(); return di(); }; }

/* ---------- pictures ---------- */
// a recipe page: cream paper, a folded corner, lines and a red heart
function storyPage(x, y, k = 1, rot = -0.08, found = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  softShadow(-30, -38, 60, 76, 6, 8, 4, 0.2);
  ctx.beginPath(); ctx.moveTo(-30, -38); ctx.lineTo(18, -38); ctx.lineTo(30, -26); ctx.lineTo(30, 38); ctx.lineTo(-30, 38); ctx.closePath();
  fs(found ? vgrad(-38, 38, '#fffaf0', '#f6e6c8') : '#efe4da', 2.5, found ? '#a8743a' : '#c4b2a4');
  ctx.beginPath(); ctx.moveTo(18, -38); ctx.lineTo(18, -26); ctx.lineTo(30, -26); fs(found ? '#ead2a8' : '#ddd0c4', 2, found ? '#a8743a' : '#c4b2a4');
  for (let i = 0; i < 4; i++) line(-20, 4 + i * 9, 20, 4 + i * 9, 2, found ? 'rgba(168,116,58,.35)' : 'rgba(150,130,120,.3)');
  if (found) { heartPath(-4, -14, 10); fs(glow(-6, -16, 10, '#ff5a7a'), 2, '#9a1a3a'); } else lockIcon(0, -10, 0.6);
  ctx.restore();
}
// Grandma's recipe book: a red cover with a gold heart
function storyBook(x, y, k = 1, open = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  softShadow(-34, -42, 68, 84, 8, 10, 5, 0.25);
  rr(-34, -42, 68, 84, 8); fs(vgrad(-42, 42, '#e0505a', '#a82a3a'), 3, '#6a1420');
  rr(-28, -42, 6, 84, 2); fs('rgba(0,0,0,.18)', 0);
  rr(-16, -30, 42, 60, 6); fs(null, 2, 'rgba(255,214,90,.7)');
  heartPath(5, -4, 13); fs(glow(2, -8, 14, '#ffd65a'), 2, '#9a6a0a');
  if (open) for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(38 + i * 6, -10 - i * 12); ctx.rotate(0.3 + i * 0.25); rr(-10, -13, 20, 26, 3); fs('#fffaf0', 1.5, '#a8743a'); ctx.restore(); }
  ctx.restore();
}
function storyWho(who, C) { return who === 'gran' ? GRAN : who === 'rival' ? RIVAL : who === 'host' ? C.host : null; }
function storySpeaker(who, C, x, y, r, mood = 'happy') {
  if (who === 'you') { const pr = PROF.list[PROF.cur]; if (pr) drawChefLook(lookOf(pr), x, y, r, { mood }); return; }
  if (who === 'rival') { drawChefLook(RIVAL_LOOK(), x, y, r, { mood }); return; }
  const H = storyWho(who, C); drawCritter({ kind: H.kind, col: H.col, acc: H.acc || 'none', mood, blink: 0, arr: 3 }, x, y, r);
}
const storyName = (who, C) => who === 'you' ? (PROF.list[PROF.cur]?.name || 'You') : storyWho(who, C).name;
// the goal's little picture (HUD, level tiles, the level card)
function storyGoalIcon(g, x, y, k, C) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (g === 'vip') drawCritter({ kind: C.host.kind, col: C.host.col, acc: C.host.acc || 'none', mood: 'happy', blink: 0, vip: true }, 0, 4, 20);
  else if (g === 'picky') drawCritter({ kind: 'cat', col: '#cfcfd8', acc: 'glasses', mood: 'happy', blink: 0 }, 0, 4, 20);
  else if (g === 'rival') drawChefLook(RIVAL_LOOK(), 0, 4, 20, { mood: 'happy' });
  else if (g === 'rush') { circ(0, 0, 22, '#ffffff', 3.5, '#8a5a4a'); line(0, 0, 0, -14, 4, INK); line(0, 0, 11, 4, 4, INK); circ(0, 0, 3, INK, 0); for (const sg of [-1, 1]) line(sg * 26, -14, sg * 34, -20, 4, '#ff8a3a'); }
  else if (g === 'giant') { ell(0, 14, 26, 6, '#ffffff', 3, '#8a5a4a'); drawCupcake({ frost: 'straw', spr: true, cherry: true, state: 'baked' }, 0, 14, 0.42); txt('+', 22, -14, 26, '#ff5a7a', 'center', 700, true, '#8a1a3a'); }
  else if (g === 'noburn') { ctx.beginPath(); ctx.moveTo(0, -24); ctx.quadraticCurveTo(20, -4, 14, 12); ctx.quadraticCurveTo(0, 26, -14, 12); ctx.quadraticCurveTo(-20, -4, 0, -24); fs(glow(0, 0, 22, '#ffb03a'), 3, '#a8480a'); line(-22, 22, 22, -22, 6, '#ff5a5a'); }
  else if (g === 'happy') { heartIcon(0, 2, 22, true); }
  else { miniFace(0, 0, 22, 2); }
  ctx.restore();
}

/* ---------- the level card, HUD and results ---------- */
function drawStoryIntro() {
  dim(); const k = easeOutBack(Math.min(1, P.introT * 3)), s = P.story, C = STORY[s.c], L = C.levels[s.l];
  ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(560, 420);
  fittedLabel(`Chapter ${s.c + 1}  /  Level ${s.l + 1}`, 500, 150, 460, TY.body, '#8a5a4a', 700);
  fittedLabel(storyGoalName(L, C), 500, 194, 460, 40, '#ff5a7a', 700, '#8a3a2e');
  const rv = s.g === 'rival', dy = rv ? -14 : 0;
  storyGoalIcon(L.g, 500, 266 + dy, rv ? 1.7 : 2.0, C);
  wrapLabel(STORY_GOALS[L.g].card(s.n, C.host), 500, 350 + dy, 460, TY.body, INK, 600, 2, 29);
  if (rv) { ctx.font = `700 ${TY.body}px ${FONT}`; const t = `${RIVAL.name}: ${s.rival}`, tw = ctx.measureText(t).width, x0 = 500 - (30 + tw) / 2; coinIcon(x0 + 12, 380, 12); txt(t, x0 + 30, 381, TY.body, '#9a6a0a', 'left', 700); }
  ctx.save(); ctx.translate(500, 466); const gk = stS('go').v * (1 + Math.sin(T * 4) * 0.03); ctx.scale(gk, gk); button(0, 0, 230, 96, '#4fcf7a'); txt('Go!', 0, -4, 46, '#ffffff', 'center', 700, true, '#1f7a3e'); ctx.restore();
  ctx.restore();
}
function drawStoryHud() {
  const s = P.story, C = STORY[s.c], st = storyState();
  pill(318, 10, 364, 54, '#ffffff', '#c9a896');
  const ck = stS('coins').v; ctx.save(); ctx.translate(350, 37); ctx.scale(ck, ck); coinIcon(0, 0, 16); ctx.restore();
  fittedLabel(String(P.coins), 392, 38, 46, 26);
  storyGoalIcon(s.g, 446, 37, 0.62, C);
  let label;
  if (s.g === 'serve' || s.g === 'rush' || s.g === 'giant') label = `${Math.min(P.served, s.need)} / ${s.need} served`;
  else if (s.g === 'rival') label = `${Math.min(P.coins, s.rival)} / ${s.rival}`;
  else label = storyGoalName(C.levels[s.l], C);
  fittedLabel(label, 548, 38, 156, 22, st === false ? '#c0443a' : INK, 700);
  if (st === true) selectionMark(650, 37); else if (st === false) { line(641, 28, 659, 46, 5, '#d0453a'); line(659, 28, 641, 46, 5, '#d0453a'); }
  if (s.g === 'rival') { rr(470, 52, 160, 6, 3); fs('#f3e3d8', 0); rr(470, 52, 160 * clamp(P.coins / s.rival, 0, 1), 6, 3); fs('#ffb020', 0); }
}
function drawStoryResult() {
  const r = P.result, s = P.story, C = STORY[s.c], L = C.levels[s.l]; dim(); const k = easeOutBack(Math.min(1, r.t * 3));
  ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  drawCard(600, 466);
  txt(r.won ? (r.chapter ? 'Page found!' : 'Well done!') : 'So close!', 500, 135, 42, r.won ? '#ff5a7a' : '#ff9a3a', 'center', 700, true, '#8a3a2e');
  fittedLabel(`Chapter ${s.c + 1}  /  ${storyGoalName(L, C)}`, 500, 186, 500, TY.body, '#8a5a4a', 700);
  if (r.won) { const pk = easeOutBack(Math.min(1, Math.max(0, r.t - 0.3) * 3)); if (pk > 0) { if (!r.snd[0]) { r.snd[0] = true; sfx.star(); burst(500, 262, 16, { shape: 'star', colors: ['#ffd23d', '#ffffff'], speed: 300, g: 300, size: 10 }); }
      if (r.chapter) storyPage(500, 262, 1.15 * pk, -0.1); else storyGoalIcon(L.g, 500, 262, 1.9 * pk, C); } }
  else storySpeaker(s.g === 'rival' ? 'rival' : 'host', C, 500, 262, 46, 'happy');
  { ctx.font = `700 36px ${FONT}`; const tw = ctx.measureText(`+${P.coins}`).width, x0 = 500 - (48 + tw) / 2; coinIcon(x0 + 20, 340, 20); txt(`+${P.coins}`, x0 + 48, 342, 36, INK, 'left', 700); }
  const line2 = r.won ? (r.chapter ? C.done : s.l < C.levels.length - 1 ? 'On to the next level!' : 'Chapter done!') : storyMissLine();
  wrapLabel(line2, 500, 392, 520, TY.min, r.won ? '#237049' : '#8a5a4a', 700, 2, 26);
  ctx.restore();
  resultButtons().forEach(b => { ctx.save(); ctx.translate(b.x, b.y); const bk = stS('b' + ['map', 'retry', 'next'].indexOf(b.id)).v; ctx.scale(k * bk, k * bk); button(0, 0, CARD_SQ, 92, b.c); cardIcon(b.id, 0, 0, b.c, { map: 'Story', retry: 'Again', next: 'Next' }[b.id]); ctx.restore(); });
}
function storyMissLine() {
  const s = P.story, C = STORY[s.c];
  if (s.g === 'vip') return C.host.name + ' had to go. Try again, you can do it!';
  if (s.g === 'picky') return 'The picky eater had to go. Try again!';
  if (s.g === 'noburn') return 'Something got burnt. Tap food out of the oven sooner!';
  if (s.g === 'happy') return 'A guest walked away. Try again!';
  if (s.g === 'rival') return RIVAL.name + ' won this time. Try again!';
  return 'Nearly! Try again, you can do it!';
}

/* ---------- the chapter map ---------- */
const storyUI = { ch: -1, tell: null, reward: -1, secret: false };
const SN_X = [160, 330, 500, 670, 840], SN_Y = [236, 438], SN_W = 150, SN_H = 176;
// chapters 1-5 left to right on the top row, 6-10 right to left under them (a snake, like the level map)
const storyNode = c => ({ x: SN_X[c < 5 ? c : 9 - c], y: SN_Y[c < 5 ? 0 : 1] });
const SC_W = 800, SC_H = 470, SC_TILE = 170, SC_TY = 318;
const storyTiles = c => { const n = STORY[c].levels.length; return STORY[c].levels.map((L, l) => ({ l, x: 500 + (l - (n - 1) / 2) * (SC_TILE + SP.m), y: SC_TY })); };
const storyNext = c => { const L = STORY[c].levels; for (let l = 0; l < L.length; l++) if (!storyLvDone(c, l)) return l; return 0; };
function storyPlay(c, l) { storyUI.ch = c; later(0.15, () => { startStory(c, l); go('play'); }); }
function storyTell(c, end = false) { storyUI.tell = { c, i: 0, t: 0, end }; sfx.paper(); }
screens.story = {
  enter() { Snd.setMood('menu'); storyUI.tell = null; if (storyUI.reward < 0 && storyUI.ch >= 0 && !storyChOpen(storyUI.ch)) storyUI.ch = -1; },
  update(dt) {
    for (let c = 0; c < STORY_N; c++) bS('sn' + c).update(dt);
    ['stRead', 'stPlay', 'stOk', ...[0, 1, 2, 3].map(l => 'st' + l)].forEach(id => bS(id).update(dt));
    if (storyUI.tell) storyUI.tell.t += dt;
  },
  targets() {
    const u = storyUI;
    if (u.tell || u.reward >= 0 || u.secret) return [];
    if (u.ch >= 0) {
      const c = u.ch, by = cardBtnY(SC_H);
      return [...storyTiles(c).map(t => ({ id: 'st' + t.l, press: 'st' + t.l, x: t.x, y: t.y, w: SC_TILE, h: 180, fn: () => { if (storyLvOpen(c, t.l)) { sfx.pop(1.2); storyPlay(c, t.l); } else { sfx.no(); buzz(8); } } })),
        { id: 'stRead', press: 'stRead', x: 500 - 140 - SP.s, y: by, w: 280, h: 88, label: 'Read the story', col: '#9969b9', fn: () => storyTell(c) },
        { id: 'stPlay', press: 'stPlay', x: 500 + 140 + SP.s, y: by, w: 280, h: 88, label: storyChDone(c) ? 'Play again' : 'Play level ' + (storyNext(c) + 1), col: '#36ae79', fn: () => { sfx.pop(1.2); storyPlay(c, storyNext(c)); } }];
    }
    return STORY.map((C, c) => ({ id: 'sn' + c, press: 'sn' + c, ...storyNode(c), w: SN_W, h: SN_H, fn: () => storyOpenCh(c) }));
  },
  draw() {
    drawMapBg(false);
    menuTitle('Story', '#b64a48', null, [storyPages() + '/' + STORY_N, 64]); menuCoins();
    // the path between the chapters
    ctx.save(); ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(138,90,74,.4)'; ctx.beginPath();
    for (let c = 0; c < STORY_N; c++) { const p = storyNode(c); if (c === 5) ctx.quadraticCurveTo(960, (SN_Y[0] + SN_Y[1]) / 2, p.x, p.y - 20); else if (c) ctx.lineTo(p.x, p.y - 20); else ctx.moveTo(p.x, p.y - 20); }
    ctx.stroke(); ctx.restore();
    STORY.forEach((C, c) => this.node(c));
    fittedLabel(storyPages() === STORY_N ? 'Every page is home. Thank you, chef!' : 'Find Grandma\'s lost recipe pages all over Food Street!', 500, 586, 820, TY.min, '#8a5a4a', 600);
    const u = storyUI;
    if (u.ch >= 0 && !u.tell && u.reward < 0 && !u.secret) this.chapter(u.ch);
    if (u.tell) this.tell();
    else if (u.reward >= 0) this.reward(u.reward);
    else if (u.secret) this.secret();
    drawParts();
  },
  node(c) {
    const C = STORY[c], p = storyNode(c), open = storyChOpen(c), done = storyChDone(c), k = bS('sn' + c).v, y = p.y - 20;
    ctx.save(); ctx.translate(p.x, y); ctx.scale(k, k); ctx.translate(-p.x, -y);
    circ(p.x, y, 60, open ? glow(p.x, y - 20, 70, done ? '#fff1a8' : '#ffffff') : '#efe4da', 5, done ? '#c98a1a' : open ? '#c98b6a' : '#c4b2a4');
    if (open) storySpeaker('host', C, p.x, y + 6, 34); else { ctx.save(); ctx.globalAlpha = 0.35; storySpeaker('host', C, p.x, y + 6, 34); ctx.restore(); lockIcon(p.x, y + 8, 0.9); }
    // the chapter number on a tab at the top left; a found page at the top right
    circ(p.x - 46, y - 42, 20, open ? '#ff8fb3' : '#c9b8ac', 3, open ? '#a8406a' : '#9a8a80'); txt(String(c + 1), p.x - 46, y - 41, TY.min, '#ffffff', 'center', 700, true, open ? '#7a2048' : '#6a5a50');
    if (done) storyPage(p.x + 48, y - 40, 0.42, 0.18);
    ctx.restore();
    fittedLabel(C.title, p.x, p.y + 62, SN_W, TY.min, open ? INK : '#9a8a80', 700);
    const n = C.levels.filter((_, l) => storyLvDone(c, l)).length;
    fittedLabel(done ? 'Page found!' : open ? n + ' of ' + C.levels.length + ' levels' : SHOP_NAME(C.shop), p.x, p.y + 88, SN_W, TY.min, done ? '#257449' : '#8a5a4a', 600);
  },
  chapter(c) {
    const C = STORY[c]; dim(); drawCard(SC_W, SC_H);
    const top = 320 - SC_H / 2;
    fittedLabel('Chapter ' + (c + 1) + '  /  ' + SHOP_NAME(C.shop), 500, top + 52, 600, TY.body, '#8a5a4a', 700);
    fittedLabel(C.title, 500, top + 94, 660, TY.title, '#ff5a7a', 700, '#8a3a2e');
    const T0 = this.targets();
    storyTiles(c).forEach(t => {
      const L = C.levels[t.l], open = storyLvOpen(c, t.l), done = storyLvDone(c, t.l), k = bS('st' + t.l).v;
      ctx.save(); ctx.translate(t.x, t.y); ctx.scale(k, k);
      rr(-SC_TILE / 2, -82, SC_TILE, 164, 22); fs(done ? '#f1fbe8' : open ? '#ffffff' : '#efe4da', 3, done ? '#5aa86a' : open ? '#e0c0b0' : '#cdbcb0');
      ctx.save(); if (!open) ctx.globalAlpha = 0.4; storyGoalIcon(L.g, 0, -26, 1.35, C); ctx.restore();
      if (!open) lockIcon(0, -20, 0.8);
      wrapLabel(storyGoalName(L, C), 0, 40, SC_TILE - 2 * SP.m, TY.min, open ? INK : '#9a8a80', 700, 2, 24);
      circ(-SC_TILE / 2 + 20, -62, 16, open ? '#ffc23d' : '#c9b8ac', 2.5, open ? '#9a6a0a' : '#9a8a80'); txt(String(t.l + 1), -SC_TILE / 2 + 20, -61, 18, '#ffffff', 'center', 700, true, open ? '#7a4a0a' : '#6a5a50');
      if (done) selectionMark(SC_TILE / 2 - 20, -62);
      ctx.restore();
    });
    T0.filter(t => t.label).forEach(navBtn);
  },
  tell() {
    const u = storyUI.tell, C = STORY[u.c], lines = u.end ? STORY_END : C.tell, ln = lines[Math.min(u.i, lines.length - 1)], who = ln[0];
    fillView('rgba(64,29,33,.62)');
    const k = S().reduceMotion ? 1 : easeOutBack(Math.min(1, u.t * 4));
    ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
    boardPanel(80, 104, 840, 440);
    // the scene: the shop through a window behind the speaker
    ctx.save(); rr(116, 140, 300, 230, 24); ctx.clip(); ctx.fillStyle = vgrad(140, 370, '#dff2ff', '#fff4e4'); ctx.fillRect(116, 140, 300, 230);
    blit(C.shop === 'bakery' ? storeMini(cafeTier(), frontLook()) : shopMini(C.shop), 266, 246, 300, C.shop === 'bakery' ? 200 : 230, 0.82); ctx.restore();
    rr(116, 140, 300, 230, 24); fs(null, 4, '#c98b6a');
    ell(266, 470, 96, 14, 'rgba(100,54,27,.2)', 0);
    storySpeaker(who, C, 266, 380, 82, 'happy');
    // the speech bubble, its tail towards the speaker
    rr(448, 168, 440, 230, 30); fs('#ffffff', 4, '#c98b6a');
    ctx.beginPath(); ctx.moveTo(452, 300); ctx.lineTo(404, 330); ctx.lineTo(452, 330); ctx.closePath(); fs('#ffffff', 0);
    ctx.beginPath(); ctx.moveTo(450, 298); ctx.lineTo(404, 330); ctx.lineTo(450, 332); ctx.lineWidth = 4; ctx.strokeStyle = '#c98b6a'; ctx.stroke();
    fittedLabel(storyName(who, C), 668, 210, 380, TY.body, who === 'rival' ? '#6a5a8a' : '#c0507a', 700);
    wrapLabel(ln[1], 668, 290, 380, TY.label, INK, 600, 3, 36);
    // which picture of how many, and how to go on
    for (let i = 0; i < lines.length; i++) circ(668 + (i - (lines.length - 1) / 2) * 24, 430, 7, i <= u.i ? '#ff8fb3' : '#ead8cc', 0);
    fittedLabel(u.i < lines.length - 1 ? 'Tap to go on' : u.end ? 'Tap to see the recipe' : 'Tap to start', 668, 478, 380, TY.min, '#8a5a4a', 600);
    ctx.restore();
  },
  reward(c) {
    const C = STORY[c], set = storySet(); dim(); drawCard(SC_W, SC_H);
    const top = 320 - SC_H / 2;
    txt('You found a page!', 500, top + 66, TY.title, '#ff5a7a', 'center', 700, true, '#8a3a2e');
    fittedLabel(C.page + '  /  Chapter ' + (c + 1) + ' done', 500, top + 112, 640, TY.body, '#8a5a4a', 700);
    const items = storyRewards(c), w = 160, x0 = 500 - ((items.length - 1) * (w + SP.m)) / 2;
    items.forEach((it, i) => {
      const x = x0 + i * (w + SP.m), y = 300, pk = S().reduceMotion ? 1 : easeOutBack(clamp((T - (storyUI.rewardT || 0) - 0.2 - i * 0.15) * 3, 0, 1));
      ctx.save(); ctx.translate(x, y); ctx.scale(pk, pk);
      rr(-w / 2, -76, w, 152, 20); fs('#ffffff', 3, '#e0c0b0');
      it.pic(0, -20);
      wrapLabel(it.label, 0, 46, w - 2 * SP.m, TY.min, INK, 700, 2, 24);
      ctx.restore();
    });
    cafeButton(500, cardBtnY(SC_H), 280, c === STORY_N - 1 ? 'Read the ending' : 'Hooray!', '#36ae79', 88);
  },
  secret() {
    dim(); drawCard(SC_W, SC_H); const top = 320 - SC_H / 2;
    txt('Grandma\'s secret recipe', 500, top + 66, TY.title, '#ff5a7a', 'center', 700, true, '#8a3a2e');
    fittedLabel('Friendship Cake', 500, top + 112, 600, TY.label, '#9a6a0a', 700);
    starPath(500, 288, 62, 10, 0.75, T * 0.3); fs('#fff1a8', 0);
    drawCupcake({ frost: 'straw', tf: ['vanilla', 'straw', 'choc'], spr: true, cherry: true, state: 'baked' }, 500, 322, 0.8);
    [['gran', STORY[0], 330], ['rival', STORY[0], 670]].forEach(([w, C, x]) => storySpeaker(w, C, x, 304, 36));
    wrapLabel('The secret ingredient? Cooking with friends. Thank you for finding every page!', 500, 388, 640, TY.body, INK, 600, 2, 28);
    cafeButton(500, cardBtnY(SC_H), 280, 'The end', '#36ae79', 88);
  },
  down(p) {
    const u = storyUI, s = p.s;
    if (u.tell) {
      const t = u.tell, lines = t.end ? STORY_END : STORY[t.c].tell;
      if (t.t < 0.25) return true;
      if (t.i < lines.length - 1) { t.i++; t.t = 0.25; sfx.paper(); return true; }
      storyS().seen[t.c] = 1; persist();
      u.tell = null; if (t.end) { u.secret = true; sfx.fanfare(); } else sfx.pop();
      return true;
    }
    if (u.reward >= 0) {
      if (T - (u.rewardT || 0) < 0.6) return true;
      if (inBox(s, 500, cardBtnY(SC_H), 288, 88)) { const c = u.reward; u.reward = -1; sfx.pop(1.2); if (c === STORY_N - 1) storyTell(c, true); else { u.ch = -1; } }
      return true;
    }
    if (u.secret) { if (inBox(s, 500, cardBtnY(SC_H), 288, 88)) { u.secret = false; u.ch = -1; sfx.pop(); } return true; }
    if (u.ch >= 0) {
      if (navTap(this.targets(), s)) return true;
      if (!inBox(s, 500, 320, SC_W, SC_H)) { u.ch = -1; sfx.pop(0.9); }
      return true;
    }
    return navTap(this.targets(), s);
  },
  hint() {
    const u = storyUI; if (u.tell || u.reward >= 0 || u.secret) return;
    if (u.ch >= 0) { const t = storyTiles(u.ch)[storyNext(u.ch)]; showHint({ type: 'tap', x: t.x, y: t.y }); return; }
    let c = 0; while (c < STORY_N - 1 && storyChDone(c)) c++; const p = storyNode(c); showHint({ type: 'tap', x: p.x, y: p.y - 20 });
  }
};
function storyOpenCh(c) {
  if (!storyChOpen(c)) { sfx.no(); buzz(8); popup(storyNode(c).x, storyNode(c).y - 100, 'Finish chapter ' + c + ' first', '#ffffff', 26); return; }
  pressBtn('sn' + c); storyUI.ch = c;
  if (!storyR('seen')[c]) storyTell(c);
}
// the reward card's tiles: coins, the decor piece, the sticker, the wardrobe piece
function storyRewards(c) {
  const C = STORY[c], set = storySet(), out = [];
  out.push({ label: '+' + C.coins + ' coins', pic: (x, y) => { coinIcon(x, y, 30); } });
  if (set) out.push({ label: 'Decor: ' + pieces[c], pic: (x, y) => decorThumb(set, c, x, y) });
  const st = STICKERS.find(q => q.id === 'story_' + (c + 1));
  if (st) out.push({ label: 'Sticker: ' + st.name, pic: (x, y) => { circ(x, y, 40, st.bg, 3, '#e0c0b0'); ctx.save(); ctx.translate(x, y); st.draw(40); ctx.restore(); } });
  const it = C.ward && WARD_BY[C.ward];
  if (it) out.push({ label: it.name, pic: (x, y) => { const L = { ...lookOf(PROF.list[PROF.cur]) }; putOn(L, it); const cv = wardThumb(it, L, 84, 84); if (cv) { ctx.save(); rr(x - 42, y - 44, 84, 84, 16); ctx.clip(); blit(cv, x, y - 2, 84, 84); ctx.restore(); } } });
  return out;
}
const STORY_END = [['gran', 'My recipe book is whole again, every single page!'], ['host', 'And look who came to help: all of Food Street!'],
  ['rival', 'Can I cook with you all next time?'], ['gran', 'Of course! There\'s always room in our kitchen.']];
{ const en = screens.story.enter; screens.story.enter = function () { en.call(this); if (storyUI.reward >= 0) storyUI.rewardT = T + 0.7; }; }

/* ---------- the Back button ---------- */
{ const hud = hudButtons;
  hudButtons = function () {
    if (screenName !== 'story') return hud();
    const B = hudB(), m = 14, u = storyUI;
    if (u.tell || u.reward >= 0 || u.secret) return [];
    return fitHud([{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => { if (u.ch >= 0) { u.ch = -1; sfx.pop(0.9); } else go('playhub'); } }]);
  };
}

/* ---------- stickers: one for each chapter, and one for the whole book ---------- */
STORY.forEach((C, c) => STICKERS.push({ id: 'story_' + (c + 1), name: C.page, how: 'Finish chapter ' + (c + 1) + ' of the Story', bg: '#fff1dc',
  draw: r => { storyPage(r * 0.28, r * 0.22, r / 70, 0.15); drawCritter({ kind: C.host.kind, col: C.host.col, acc: C.host.acc || 'none', mood: 'happy', blink: 0 }, -r * 0.14, r * 0.06, r * 0.4); } }));
STICKERS.push({ id: 'story_all', name: 'Recipe book', how: 'Find every page in the Story', bg: '#ffe4e4', draw: r => storyBook(0, 0, r / 56, true) });
['story_all', ...STORY.map((_, c) => 'story_' + (c + 1))].forEach(id => DIAMOND_SKIP.add(id));

/* ---------- Play: the Story card ---------- */
PLAY_CARDS.unshift({ id: 'pStory', title: 'Story', sub: 'Find Grandma\'s lost recipes', bg: '#fff0d6', go: () => { storyUI.ch = -1; go('story'); } });
// online rooms: a set the relay doesn't know yet (Grandma's Kitchen) is sent as no piece
const RELAY_SETS = 35;
const relayRoom = room => Array.isArray(room) ? room.map((n, i) => i >= 5 && n > RELAY_SETS ? 0 : n) : room;
