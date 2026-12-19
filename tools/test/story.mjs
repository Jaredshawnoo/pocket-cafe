// node tools/test/story.mjs index.html
// Story mode (zz_story.js): Play's Story card, the chapter map, the picture story, every one of the 35 levels starting
// (Normal and Relaxed) with its goal set up, winning and missing a goal, a chapter's rewards (coins, the Grandma's
// Kitchen decor piece, the sticker, the wardrobe piece), the decor set never being sold, the Trophy room's Story book,
// the relay never being sent the new set, and every overlay drawing with no errors.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 }, hasTouch: true });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(url);
  await page.waitForFunction("typeof startStory==='function' && typeof navMain==='function'", null, { polling: 50 });
  const r = await page.evaluate(`(() => {
    const out = {}; wnShow = false;
    const step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); if (screenName === 'play' && P && P.result) P.result.t += .05; } };
    const at = id => { trans = null; screenName = id; screen().enter?.(); step(2); };
    const tap = (x, y) => { screen().down({ s: { x, y }, s0: { x, y } }); step(8); };
    const draw = () => { screen().draw(); };
    // a story scene (zz_scenes.js), tapped through to the end: each tap finishes the line, then goes on
    const readScene = () => { for (let i = 0; i < 120 && screenName === 'scene'; i++) { if (SCN) { SCN.lt = 9; if (SCN.titleT >= 0) SCN.titleT = 1; if (SCN.line?.choice) { scPick(0); continue; } } draw(); tap(500, 600); } step(20); };
    save.mode = 'normal'; save.coins = 0; delete save.story; save.tut = 2; // (Grandma's lesson is tutorial.mjs)
    // --- Play: the Story card first, four cards that keep SP.m between their tap areas
    at('playhub'); const pt = screens.playhub.targets().filter(t => t.id !== 'pHow'); // (How to play: tutorial.mjs)
    out.cards = pt.map(t => t.id).join(',');
    out.cardGap = Math.min(...pt.slice(1).map((t, i) => (t.x - t.w / 2) - (pt[i].x + pt[i].w / 2)));
    draw(); tap(pt[0].x, pt[0].y); step(30); out.prologue = screenName + ':' + SCN?.ids.join(); readScene(); out.toStory = screenName + ':' + scSeen('pro');
    // --- the map: chapter 1 open, chapter 2 locked
    draw(); const nodes = screens.story.targets();
    out.nodes = nodes.length; out.open = [storyChOpen(0), storyChOpen(1)].join(',');
    tap(nodes[1].x, nodes[1].y); out.lockedCh = storyUI.ch;
    tap(nodes[0].x, nodes[0].y); step(10); out.tellOn = screenName === 'scene' && SCN.ids.join() === 'a0'; readScene();
    out.tellDone = screenName === 'story' && storyUI.ch === 0 && !!storyS().seen[0] && scSeen('a0');
    draw(); const ct = screens.story.targets(); out.chTargets = ct.map(t => t.id).join(',');
    out.minTapH = Math.min(...ct.map(t => t.h));
    // locked level 2 does nothing; level 1 starts
    const t1 = ct.find(t => t.id === 'st1'); tap(t1.x, t1.y); out.locked2 = screenName;
    const t0 = ct.find(t => t.id === 'st0'); tap(t0.x, t0.y); step(30);
    out.started = screenName + ':' + (P.story && P.story.c) + '.' + (P.story && P.story.l) + ':' + P.sp.n + ':' + P.queue.length;
    screen().draw(); P.intro = false; screen().draw(); step(10); screen().draw();
    // --- a win: every guest served
    const win = () => { P.intro = false; P.served = P.sp.n; P.spawned = P.sp.n; P.story.hostOk = true; P.lost = 0; P.burnt = 0; P.coins = Math.max(P.coins, P.story.rival); finishLevel(); step(20); screen().draw(); };
    const lose = () => { P.intro = false; P.served = 1; P.spawned = P.sp.n; P.lost = P.sp.n - 1; P.story.hostOk = false; P.burnt = 1; P.coins = 0; finishLevel(); step(20); screen().draw(); };
    win(); out.win1 = P.result.won + ':' + storyLvDone(0, 0) + ':' + resultButtons().map(b => b.id).join('/');
    // Next goes to level 2
    { const b = resultButtons().find(q => q.id === 'next'); P.result.t = 2; screen().down({ s: { x: b.x, y: b.y } }); step(10); out.beat = screenName + ':' + SCN?.ids.join(); readScene(); out.next = screenName + ':' + P.story.c + '.' + P.story.l + ':' + !P.result; }
    // level 2: the chapter's critter comes as a VIP; missing them is "So close!", nothing saved
    out.vipHost = P.queue.filter(q => q.storyHost && q.vip).map(q => q.kind + ':' + q.name).join(',');
    lose(); out.lose = P.result.won + ':' + storyLvDone(0, 1) + ':' + resultButtons().map(b => b.id).join('/');
    // serving the host counts
    startStory(0, 1); { const h = P.queue.find(q => q.storyHost); payCustomer({ ...h, items: h.items.map(it => ({ ...it })), pat: 9, patMax: 9, sq: new Spring(1), x: 500, y: 254, slot: 1, arr: 9 }); out.hostOk = P.story.hostOk; }
    win();
    const coins0 = save.coins, set = storySet();
    startStory(0, 2); win(); startStory(0, 3); win();
    out.chapter = P.result.chapter + ':' + storyChDone(0) + ':' + resultButtons().map(b => b.id).join('/');
    out.reward = (save.coins - coins0 >= STORY[0].coins) + ':' + hasPiece(set, 0) + ':' + !!save.stickers.story_1 + ':' + storyUI.reward;
    // Story button: back to the map with the reward card
    { const b = resultButtons().find(q => q.id === 'map'); P.result.t = 2; screen().down({ s: { x: b.x, y: b.y } }); step(10); out.finale = screenName + ':' + SCN?.ids.join(); readScene(); out.back = screenName + ':' + storyUI.reward; draw(); }
    T += 2; draw(); tap(500, cardBtnY(SC_H)); out.rewardClosed = storyUI.reward + ':' + storyUI.ch + ':' + storyChOpen(1);
    // --- every level starts, in Normal and Relaxed, with its goal ready
    const bad = [];
    for (const mode of ['normal', 'relaxed']) { save.mode = mode;
      STORY.forEach((C, c) => C.levels.forEach((L, l) => { try {
        startStory(c, l); screen().draw(); P.intro = false; step(5); screen().draw();
        const s = P.story;
        if (P.shop !== C.shop && !(C.shop === 'bakery' && P.shop === 'bakery')) bad.push(c + '.' + l + ' shop ' + P.shop);
        if (P.queue.length !== L.n) bad.push(c + '.' + l + ' guests ' + P.queue.length);
        if ((L.g === 'vip' || L.g === 'picky') && P.queue.filter(q => q.storyHost).length !== 1) bad.push(c + '.' + l + ' host');
        if (L.g === 'rival' && !(s.rival > 0)) bad.push(c + '.' + l + ' rival');
        if (L.g === 'noburn' && P.g?.cold) bad.push(c + '.' + l + ' noburn in a cold kitchen');
      } catch (e) { bad.push(c + '.' + l + ' ' + e.message); } })); }
    save.mode = 'normal';
    out.bad = bad.join(' | '); out.levels = STORY_LEVELS;
    // --- finish the whole story: every page, the secret recipe
    STORY.forEach((C, c) => C.levels.forEach((L, l) => { if (!storyLvDone(c, l)) { startStory(c, l); win(); } }));
    out.pages = storyPages() + ':' + setCount(set) + ':' + !!save.stickers.story_all + ':' + storyUI.reward;
    at('story'); T += 2; draw(); tap(500, cardBtnY(SC_H)); step(10); out.ending = screenName === 'scene' && SCN.ids.join() === 'end'; readScene();
    draw(); out.secret = storyUI.secret; tap(500, cardBtnY(SC_H)); out.secretClosed = !storyUI.secret; draw();
    // --- the decor set is never sold; its owned pieces are
    out.setRank = set.rank + ':' + set.id + ':' + setOpen(set) + ':' + setNeedText(set);
    { const before = save.coins; save.stock = { ...save.stock, [set.id]: 1 }; save.coins = 1e7;
      Object.assign(decorStore, { id: 'bakery', set: set.id - 1, slot: 4 }); out.buy = decorCommit('buy') + ':' + decorCommit('buyall') + ':' + hasPiece(set, 4);
      Object.assign(decorStore, { slot: 0 }); out.useOwned = decorCommit('toggle'); save.coins = before; }
    out.lock = lockInfo(set).text; out.grades = [0, 1, 2, 3].map(g => trGemSets(g).includes(set)).join(',');
    out.goldSkip = otherSetsDone(collections.find(c => c.gold)) === collections.every(o => o.gold || o.prestige || o.story || setCount(o) === 10);
    out.fronts = typeof frontSets === 'function' && !frontSets().includes(set);
    // --- wardrobe pieces from the story
    out.ward = ['pageclip', 'grannyspecs', 'cardRecipe', 'recipebook', 'storymedal'].map(id => { const it = WARD_BY[id]; return id + ':' + wardOwns(it) + ':' + wardOpen(it); }).join(',');
    delete save.story; out.wardLocked = wardOwns(WARD_BY.pageclip) + ':' + wardLockText(WARD_BY.pageclip);
    // --- the relay never gets set 36; Diamond still counts the same stickers
    out.relay = relayRoom([1, 2, 3, 4, 5, 36, 35, 0, 36, 1, 1, 1, 1, 1, 1, 1]).join(',');
    out.diamond = diamondIds().length;
    // --- Kids mode: no Story, so its set stays hidden until a piece is owned; the trophy line doesn't point to Play
    { const pr = PROF.list[PROF.cur], st = save.stock[storySet().id]; pr.kids = true; save.stock[storySet().id] = 0;
      const hid = !shownSets().includes(storySet()); save.stock[storySet().id] = 1; const own = shownSets().includes(storySet());
      out.kids = hid + ':' + own + ':' + !trStoryLine().includes('Play'); pr.kids = false; save.stock[storySet().id] = st; }
    // --- trophy room
    at('trophies'); draw(); out.trophy = trSpots().filter(s => s.kind === 'story').length + ':' + trAll();
    screens.trophies.down({ s: { x: trSpots().find(s => s.kind === 'story').x, y: 500 } }); draw(); out.trBig = trBig && trBig.kind;
    return out;
  })()`);
  console.log(r);
  assert.equal(r.cards, 'pStory,pStreet,pFree,pDuo');
  assert.ok(r.cardGap >= 16, 'Play cards keep SP.m apart: ' + r.cardGap);
  assert.equal(r.prologue, 'scene:pro', 'the prologue plays the first time');
  assert.equal(r.toStory, 'story:true');
  assert.equal(r.nodes, 10); assert.equal(r.open, 'true,false');
  assert.equal(r.lockedCh, -1, 'a locked chapter does not open');
  assert.ok(r.tellOn && r.tellDone, 'the picture story plays once, then the chapter card');
  assert.equal(r.chTargets, 'st0,st1,st2,st3,stRead,stPlay');
  assert.ok(r.minTapH >= 86);
  assert.equal(r.locked2, 'story', 'a locked level does not start');
  assert.equal(r.started, 'play:0.0:5:5');
  assert.equal(r.win1, 'true:true:map/retry/next');
  assert.equal(r.beat, 'scene:b0.0', 'a first win plays its little scene');
  assert.equal(r.next, 'play:0.1:true');
  assert.equal(r.vipHost, 'chick:Pip');
  assert.equal(r.lose, 'false:false:map/retry');
  assert.equal(r.hostOk, true);
  assert.equal(r.chapter, 'true:true:map/retry');
  assert.equal(r.reward, 'true:true:true:0');
  assert.equal(r.finale, 'scene:f0', 'the chapter finale');
  assert.equal(r.back, 'story:0');
  assert.equal(r.rewardClosed, '-1:-1:true');
  assert.equal(r.bad, '', r.bad);
  assert.equal(r.levels, 35);
  assert.equal(r.pages, '10:10:true:9');
  assert.ok(r.ending && r.secret && r.secretClosed, 'the ending and the secret recipe');
  assert.equal(r.setRank, 'Story:36:false:Found in Story mode');
  assert.equal(r.buy, 'false:false:false', 'Grandma\'s Kitchen is never sold');
  assert.equal(r.useOwned, true);
  assert.match(r.lock, /^Pages \d+\/10$/);
  assert.equal(r.grades, 'false,false,false,false');
  assert.ok(r.goldSkip); assert.ok(r.fronts);
  assert.equal(r.ward, 'pageclip:true:false,grannyspecs:true:false,cardRecipe:true:false,recipebook:true:false,storymedal:true:false');
  assert.equal(r.wardLocked, 'false:Finish Story chapter 2');
  assert.equal(r.relay, '1,2,3,4,5,0,35,0,0,1,1,1,1,1,1,1');
  assert.equal(r.diamond, 115);
  assert.equal(r.kids, 'true:true:true', 'Kids mode: story set hidden unless owned');
  assert.ok(r.trophy.startsWith('1:'));
  assert.equal(r.trBig, 'story');
  assert.deepEqual(errors, []);
  console.log('story: ok');
} finally { await browser.close(); }
