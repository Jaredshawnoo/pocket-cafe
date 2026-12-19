// node tools/test/tutorial.mjs index.html
// Grandma's lesson (zz_tutorial.js): a new chef's first tap on the Bakery's level 1 starts it; Grandma's pages and the
// arrow; the guided cupcake and drink; nothing counts while it runs; the first-time coins and sticker (once); Let's
// cook goes on to level 1; Skip from Story goes on to chapter 1; Settings > How to play replays it from the title;
// chefs with stars never get it by themselves; Kids mode's pages; every moment draws with no errors.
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
  await page.waitForFunction("typeof startTutorial==='function' && typeof navMain==='function'", null, { polling: 50 });
  const ev = s => page.evaluate(s);
  await ev(`(() => {
    wnShow = false;
    window.step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); if (screenName === 'play' && P && P.result) P.result.t += .05; } };
    window.at = id => { trans = null; screenName = id; screen().enter?.(); step(2); };
    window.tap = (x, y) => { screen().down({ s: { x, y }, s0: { x, y } }); step(8); };
    // the guided steps: tap what the ring shows until Grandma talks again (or the lesson ends)
    window.cook = () => { for (let k = 0; k < 400 && P && P.tut && !P.tut.beat && !P.result; k++) { const sg = practiceStep(), t = sg && screens.play.targets().find(q => q.id === sg.id); if (t) tap(t.x, t.y); else step(6); } };
    window.talk = () => { let n = 0; while (P && P.tut && P.tut.beat && n < 9) { step(10); tap(500, 300); n++; } return n; };
    save.mode = 'normal'; save.coins = 0; delete save.tut; delete save.stickers.lesson;
    allShops().forEach(id => { const l = levelsOf(id); for (let i = 0; i < 20; i++) l[i] = 0; });
  })()`);
  const r = {};
  // --- a new chef taps the Bakery's level 1 on the map: the lesson starts
  Object.assign(r, await ev(`(() => {
    const o = {}; o.due = tutDue(); curShop = 'bakery'; at('map'); const n = nodePos(0); tap(n.x, n.y); step(10);
    o.started = screenName + ':' + !!(P && P.tut) + ':' + (P && P.tut && P.tut.beat) + ':' + (P && P.tut && P.tut.from.kind);
    o.seen = save.tut === undefined; o.practice = !!P.practice; o.skip = hudButtons().map(b => b.id).join(',');
    return o; })()`));
  Object.assign(r, await ev(`(() => {
    const o = {}; o.helloPages = talk();
    // the kitchen stands still while Grandma talks; the guest arrives after
    for (let k = 0; k < 60 && !P.tut.beat; k++) step(2);
    o.orderBeat = P.tut.beat; o.bubblePoint = !!tutPages('order')[0].point(); screen().draw(); drawHud(0);
    return o; })()`));
  Object.assign(r, await ev(`(() => { const o = {}; step(10); tap(500, 300); o.ringPoint = !!tutPages('order')[1].point(); screen().draw(); return o; })()`));
  Object.assign(r, await ev(`(() => {
    const o = {}; const frozen = P.t; step(20); o.frozen = P.t === frozen; tap(500, 300);
    const c0 = save.coins; cook(); o.coinsBeat = P.tut.beat; o.served1 = P.tut.servedN; o.noCoins = save.coins === c0 && !P.coins;
    return o; })()`));
  Object.assign(r, await ev(`(() => {
    const o = {}; talk(); for (let k = 0; k < 120 && !P.tut.beat; k++) step(2); o.drinkBeat = P.tut.beat; screen().draw(); return o; })()`));
  Object.assign(r, await ev(`(() => { const o = {}; talk(); cook(); o.tipsBeat = P.tut.beat; screen().draw(); o.served2 = P.tut.servedN; return o; })()`));
  Object.assign(r, await ev(`(() => {
    const o = {}; o.tipsPages = tutPages('tips').length; talk(); for (let k = 0; k < 80 && !P.result; k++) step(2);
    o.result = !!(P.result && P.result.tut) + ':' + P.result.gift; o.gift = save.tut + ':' + save.coins + ':' + !!save.stickers.lesson;
    o.stars = totalStars(); o.buttons = tutDoneButtons().map(b => b.label).join('/'); step(20); screen().draw(); return o; })()`));
  Object.assign(r, await ev(`(() => {
    const o = {}; const b = tutDoneButtons().find(q => q.id === 'go'); tap(b.x, b.y); step(10);
    o.cook = screenName + ':' + P.shop + ':' + P.lvl + ':' + !!P.practice + ':' + !!P.tut;
    // a chef who has had the lesson goes straight to the level
    o.due2 = tutDue(); at('map'); const n = nodePos(0); tap(n.x, n.y); step(10); o.straight = !!P && !P.tut && !P.practice;
    // replaying gives nothing more
    startTutorial({ kind: 'title' }); o.again = tutGift(); return o; })()`));
  // --- Skip: from Story chapter 1, a chef with no lesson yet goes on to the chapter's first level
  Object.assign(r, await ev(`(() => {
    const o = {}; delete save.tut; P = null; at('story'); storyPlay(0, 0); step(30);
    o.storyFrom = P && P.tut && P.tut.from.kind; const sk = hudButtons().find(b => b.id === 'tutSkip'); sk.tap(); step(30);
    o.skipped = screenName + ':' + !!(P && P.story) + ':' + (P && P.story && P.story.c + '.' + P.story.l) + ':' + save.tut + ':' + tutDue();
    return o; })()`));
  // --- Settings > How to play, from the title; Skip goes back to the title
  Object.assign(r, await ev(`(() => {
    const o = {}; P = null; at('title'); navCard = 'settings'; drawNavCard(); const t = navCardTargets(); o.settings = t.map(q => q.id).join(',');
    const h = t.find(q => q.id === 'howto'), f = t.find(q => q.id === 'family'); o.rowGap = (f.x - f.w / 2) - (h.x + h.w / 2);
    h.fn(); for (let k = 0; k < 40 && screenName !== 'play'; k++) step(1); o.midWipe = !!trans + ':' + (hudButtons().find(b => b.id === 'tutSkip').tap(), screenName + ':' + !!P); step(30); o.howto = screenName + ':' + (P.tut && P.tut.from.kind);
    hudButtons().find(b => b.id === 'tutSkip').tap(); step(30); o.back = screenName;
    return o; })()`));
  // --- chefs with stars never get the lesson by themselves; Kids mode's pages
  Object.assign(r, await ev(`(() => {
    const o = {}; navCard = null; delete save.tut; levelsOf('bakery')[0] = 1; o.starsDue = tutDue(); levelsOf('bakery')[0] = 0;
    const pr = PROF.list[PROF.cur]; pr.kids = true; startTutorial({ kind: 'title' }); o.kidsTips = tutPages('tips').length; o.kidsHelp = tutPages('tips').some(p => p.pic === 'help');
    screen().draw(); drawHud(0); pr.kids = false; P = null; at('title'); return o; })()`));
  console.log(r);
  assert.equal(r.due, true);
  assert.equal(r.started, 'play:true:hello:map', 'the first tap on level 1 starts the lesson');
  assert.equal(r.seen, true, 'starting the lesson writes nothing'); assert.equal(r.practice, true); assert.equal(r.skip, 'tutSkip');
  assert.equal(r.helloPages, 2);
  assert.equal(r.orderBeat, 'order'); assert.ok(r.bubblePoint, 'the arrow finds the order bubble'); assert.ok(r.ringPoint, 'the arrow finds the ring');
  assert.ok(r.frozen, 'the kitchen stands still while Grandma talks');
  assert.equal(r.coinsBeat, 'coins'); assert.equal(r.served1, 1); assert.ok(r.noCoins, 'no coins from the lesson shift');
  assert.equal(r.drinkBeat, 'drink');
  assert.equal(r.tipsBeat, 'tips'); assert.equal(r.served2, 2); assert.equal(r.tipsPages, 3);
  assert.equal(r.result, 'true:true'); assert.equal(r.gift, '2:60:true', 'first time: 50 coins and the sticker (which pays its usual 10)');
  assert.equal(r.stars, 0, 'the lesson wins no stars'); assert.equal(r.buttons, 'Again/Let\'s cook!');
  assert.equal(r.cook, 'play:bakery:0:false:false', 'Let\'s cook starts level 1');
  assert.equal(r.due2, false); assert.ok(r.straight, 'after the lesson level 1 starts straight away');
  assert.equal(r.again, false, 'the gift is given once');
  assert.equal(r.storyFrom, 'story'); assert.equal(r.skipped, 'play:true:0.0:1:false', 'Skip goes on to Story chapter 1');
  assert.equal(r.settings, 'tmusic,tsfx,tleft,howto,family,done'); assert.ok(r.rowGap >= 16);
  assert.equal(r.midWipe, 'true:play:true', 'Skip waits for the wipe'); assert.equal(r.howto, 'play:title'); assert.equal(r.back, 'title');
  assert.equal(r.starsDue, false, 'a chef with stars is not sent to the lesson');
  assert.equal(r.kidsTips, 2); assert.equal(r.kidsHelp, false);
  assert.deepEqual(errors, []);
  console.log('tutorial: ok');
} finally { await browser.close(); }
