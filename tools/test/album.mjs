// Dish album: photos are kept per shop, once per mix, survive a reload, and every screen draws.
// usage: node tools/test/album.mjs index.html [out folder]
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const [html = 'index.html', out = 'album-review'] = process.argv.slice(2);
const file = 'file://' + path.resolve(html);
await mkdir(out, { recursive: true });
const b = await chromium.launch(); const errs = [];
const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
const pg = await b.newPage({ viewport: { width: 1000, height: 625 } });
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(file); await pg.waitForFunction(() => Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
const shops = await pg.evaluate(() => ['bakery', 'pizza', 'taco', 'pasta', 'burger', ...[0, 1, 2, 3, 4, 5, 6, 7].map(districtId)]);
// Serve every shop's dishes through the real hook, twice, in a started level.
const counts = await pg.evaluate(shops => {
  const got = {};
  for (const s of shops) {
    startAny(s, 0); P.intro = false;
    const G = SHOPS[s];
    for (let rep = 0; rep < 2; rep++) for (let i = 0; i < 6; i++) {
      const it = s === 'bakery' ? { t: 'cup', frost: ['straw', 'choc', 'vanilla'][i % 3], tiers: 3, spr: i > 2, cherry: i % 2 === 1 }
        : { t: 'main', choice: G.choices[i % G.choices.length].id, tops: G.tops.filter((t, j) => (i + 1) >> j & 1).map(t => t.id).reverse() };
      stickerServed(it);
    }
    got[s] = albumCount(s);
  }
  P.practice = true; stickerServed({ t: 'main', choice: SHOPS.pizza.choices[0].id, tops: SHOPS.pizza.tops.map(t => t.id) });
  got.practice = albumCount('pizza');
  return got;
}, shops);
const stk = await pg.evaluate(() => ['album_first', 'album_10', 'album_25', 'album_shops'].map(id => !!save.stickers[id]));
if (stk.join() !== 'true,false,false,true') fail(`album stickers wrong: ${stk}`);
for (const s of shops) if (counts[s] !== 6) fail(`${s}: ${counts[s]} photos, expected 6 (one per mix, repeats and order ignored)`);
if (counts.practice !== 6) fail('practice serves should not add photos');
await pg.reload(); await pg.waitForFunction(() => Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
const kept = await pg.evaluate(() => albumCount('district4'));
if (kept !== 6) fail(`album not kept after reload (${kept})`);
for (const s of shops) {
  await pg.evaluate(s => { openAlbum(s); }, s); await pg.waitForTimeout(800);
  await pg.mouse.click(200, 262); await pg.waitForTimeout(300);
  if (s === 'district2') {
    // the heart on the big view picks the photo for the kitchen wall, and a second tap takes it back
    const by = await pg.evaluate(() => { const h = 112 + albumNames(albumShop, save.album[albumShop][albumBig]).length * 38; return 322 - h / 2 + h + 46; });
    await pg.mouse.click(762, by); await pg.waitForTimeout(400);
    const fav = await pg.evaluate(() => !!albumFav('district2') && albumFav('district2') === save.album.district2[albumBig]);
    if (!fav) fail('heart did not pick a favourite');
  }
  if (s === 'district2' || s === 'pizza') await pg.screenshot({ path: `${out}/${s}-big.png` });
  await pg.mouse.click(200, 262); await pg.waitForTimeout(100);
  if (s === 'district2' || s === 'pizza' || s === 'bakery') await pg.screenshot({ path: `${out}/${s}.png` });
}
// Mystery dishes fill the empty slots with dishes not made yet, and open a hint card.
const myst = await pg.evaluate(() => { const m = albumMysteries('district5'), have = new Set(save.album.district5.map(albumSig)); return { n: m.length, clash: m.some(p => have.has(albumSig(p))) }; });
if (myst.n !== 3 * 32 - 6 || myst.clash) fail(`mystery dishes wrong: ${JSON.stringify(myst)}`);
await pg.evaluate(() => openAlbum('district5')); await pg.waitForTimeout(1000);
await pg.screenshot({ path: `${out}/mystery.png` });
{ const p = await pg.evaluate(() => albumSpot(7)); await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(300); }
if (await pg.evaluate(() => albumBig) !== 7) fail('tapping a mystery dish should open its hint card');
await pg.screenshot({ path: `${out}/mystery-big.png` });
// Cook it! opens the Free Kitchen with the dish pinned up top; making it solves the mystery.
{
  const p = await pg.evaluate(() => { const m = albumMysteries('district5')[7 - save.album.district5.length], h = 112 + albumNames('district5', m).length * 38; return { x: 762, y: 322 + h / 2 + 46 }; });
  const goal = await pg.evaluate(() => albumSig(albumMysteries('district5')[7 - save.album.district5.length]));
  await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(1200);
  const at = await pg.evaluate(() => [screenName, P.free, P.shop, albumGoal && albumGoal.sig]);
  if (at[0] !== 'play' || !at[1] || at[2] !== 'district5' || at[3] !== goal) fail(`Cook it! should open the district5 Free Kitchen with the goal: ${JSON.stringify(at)}`);
  await pg.screenshot({ path: `${out}/mystery-goal.png` });
  await pg.evaluate(() => stickerServed({ t: 'main', ...albumGoal.photo }));
  await pg.waitForTimeout(3000); await pg.screenshot({ path: `${out}/mystery-solved.png` }); await pg.waitForTimeout(1000); await pg.screenshot({ path: `${out}/mystery-next.png` });
  const done = await pg.evaluate(() => [albumGoal, !!save.stickers.album_mystery, screenName]);
  if (done[0] || !done[1]) fail(`making the mystery dish should solve it: ${JSON.stringify(done)}`);
  // Another mystery? pins a new dish in the same kitchen.
  await pg.mouse.click(500, 104); await pg.waitForTimeout(300);
  const again = await pg.evaluate(() => albumGoal && [albumGoal.shop, albumGoal.game === P]);
  if (!again || again[0] !== 'district5' || !again[1]) fail(`Another mystery? should pin a new dish: ${JSON.stringify(again)}`);
  await pg.screenshot({ path: `${out}/mystery-again.png` });
  // The bakery Free Kitchen takes photos too.
  const bk = await pg.evaluate(() => { startFree('bakery'); const n = albumCount('bakery'); stickerServed({ t: 'cup', frost: 'vanilla', tiers: 2, spr: true, cherry: false }); return [P.shop, albumCount('bakery') - n]; });
  if (bk[0] !== 'bakery' || bk[1] !== 1) fail(`the bakery Free Kitchen should add photos: ${JSON.stringify(bk)}`);
  await pg.evaluate(() => openAlbum('district5')); await pg.waitForTimeout(1000);
}
// The sticker book page with the album stickers, and a fuller album's stars.
await pg.evaluate(() => { const i = STICKERS.findIndex(s => s.id === 'album_first'); stkPage = (i / 30) | 0; go('book'); });
await pg.waitForTimeout(900); await pg.screenshot({ path: `${out}/book.png` });
await pg.evaluate(() => { const G = SHOPS.pizza; for (let i = 0; i < 12; i++) albumSnap('pizza', { t: 'main', choice: G.choices[i % 3].id, tops: G.tops.filter((t, j) => (i + 7) >> j & 1).map(t => t.id) }); openAlbum('pizza'); });
await pg.waitForTimeout(800); await pg.screenshot({ path: `${out}/stars.png` });
if (!(await pg.evaluate(() => save.stickers.album_10))) fail('10 photos in one album should give the Photo chef sticker');
// Swiping turns the page; a short tap still opens a photo.
{
  const p0 = await pg.evaluate(() => albumPage), pages = await pg.evaluate(() => albumPages());
  const drag = async (x0, x1) => { await pg.mouse.move(x0, 300); await pg.mouse.down(); for (let j = 1; j <= 6; j++) await pg.mouse.move(x0 + (x1 - x0) * j / 6, 304); await pg.mouse.up(); await pg.waitForTimeout(150); };
  if (!(await pg.evaluate(() => albumHasNew('pizza')))) fail('new photos should wear a New! ribbon');
  await drag(750, 350);
  if (await pg.evaluate(p0 => save.album.pizza.slice(p0 * ALBUM_PAGE, p0 * ALBUM_PAGE + ALBUM_PAGE).some(p => albumIsNew('pizza', p)), p0)) fail('turning the page should mark its photos as seen');
  const p1 = await pg.evaluate(() => [albumPage, albumBig]);
  if (pages < 2 || p1[0] !== (p0 + 1) % pages || p1[1] !== -1) fail(`swipe left should turn to the next page: ${p0} -> ${p1}`);
  await pg.waitForTimeout(80); await pg.screenshot({ path: `${out}/swipe.png` });
  await drag(350, 750);
  if (await pg.evaluate(() => albumPage) !== p0) fail('swipe right should turn back');
  await pg.waitForTimeout(500);
}
// The album shelf: a title button once there are photos, every cover opens its album, back returns to the shelf.
await pg.evaluate(() => go('title')); await pg.waitForTimeout(900);
const tb = await pg.evaluate(() => hudButtons().find(b => b.id === 'albums'));
if (!tb) fail('no album button on the title screen'); else {
  await pg.mouse.click(tb.x + tb.w / 2, tb.y + tb.h / 2); await pg.waitForTimeout(900);
  if (await pg.evaluate(() => screenName) !== 'albums') fail('album button did not open the shelf');
  await pg.screenshot({ path: `${out}/shelf.png` });
  for (const [i, s] of shops.entries()) {
    const p = await pg.evaluate(i => shelfSpot(i), i);
    await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(1000);
    const at = await pg.evaluate(() => screenName + ':' + albumShop);
    if (at !== 'album:' + s) fail(`cover ${i} opened ${at}, expected ${s}`);
    await pg.evaluate(() => leaveAlbum()); await pg.waitForTimeout(1000);
    if (await pg.evaluate(() => screenName) !== 'albums') fail('back from an album should return to the shelf');
  }
}
// The favourite hangs on the wall instead of the newest photo.
const favWall = await pg.evaluate(() => { startAny('district2', 0); screenName = 'play'; const w = wallLatest('district2'); const ok = w === albumFav('district2') && w !== save.album.district2.at(-1); go('title'); return ok; });
if (!favWall) fail('the favourite should hang on the kitchen wall');
await pg.waitForTimeout(900);
// The new-photo card over a kitchen.
await pg.evaluate(() => { startAny('district4', 2); go('play'); });
await pg.waitForTimeout(1200);
await pg.evaluate(() => { P.intro = false; P.lastFed = { kind: 'bear', col: '#c8915f', acc: null }; stickerServed({ t: 'main', choice: SHOPS.district4.choices[2].id, tops: SHOPS.district4.tops.map(t => t.id) }); });
if ((await pg.evaluate(() => albumWho('district4', albumPop.photo)))?.kind !== 'bear') fail('the critter who ate a new dish should be in its photo');
await pg.waitForTimeout(500); await pg.screenshot({ path: `${out}/pop.png` });
await pg.waitForTimeout(1500); await pg.screenshot({ path: `${out}/pop-land.png` });
await pg.waitForTimeout(900); await pg.screenshot({ path: `${out}/wall.png` });
// The newest photo hangs in the frame, and old walls are let go.
const walls = await pg.evaluate(() => [...bgCache.keys()].filter(k => k.includes('|ph')).length);
if (walls !== 1) fail(`expected one photo wall in the cache, found ${walls}`);
await pg.evaluate(() => { startAny('bakery', 3); go('play'); });
await pg.waitForTimeout(1200);
await pg.evaluate(() => { P.intro = false; stickerServed({ t: 'cup', frost: 'choc', tiers: 3, spr: true, cherry: true }); });
await pg.waitForTimeout(2600); await pg.screenshot({ path: `${out}/wall-bakery.png` });
// A Free Kitchen cupcake notes each swirl; one flavour all the way up is the same photo as a plain one.
if (await pg.evaluate(() => albumSig(albumPhoto('bakery', { t: 'cup', frost: 'choc', tf: ['choc', 'choc', 'choc'], tiers: 3, spr: true, cherry: false })) !== albumSig({ t: 'cup', frost: 'choc', tiers: 3, spr: true, cherry: false })))
  fail('a one-flavour Free Kitchen cupcake should match the plain photo');
// In the Free Kitchen, following the lightbulb hints cooks the mystery dish.
for (const shop of ['pizza', 'district4', 'bakery']) {
  await pg.evaluate(shop => { const m = albumMysteries(shop); cookMystery(shop, m[Math.min(m.length - 1, 20)]); }, shop);
  await pg.waitForTimeout(1500);
  let solved = false;
  for (let i = 0; i < 50 && !solved; i++) {
    const h = await pg.evaluate(() => { if (!albumGoal) return 'solved'; const s = suggest(); return s && { x: s.x, y: s.y }; });
    if (h === 'solved') solved = true; else { if (h) await pg.mouse.click(h.x, h.y); await pg.waitForTimeout(h ? 450 : 700); }
  }
  if (!solved) fail(`${shop}: following the hints should cook the mystery dish`);
}
// Orders for dishes with no photo yet wear a camera badge; a photographed dish doesn't.
{
  const nd = await pg.evaluate(() => [albumNewDish('bakery', { t: 'cup', frost: 'choc', spr: true, cherry: true }), albumNewDish('district2', save.album.district2[0])]);
  if (nd[0] || nd[1]) fail(`photographed dishes should not wear the new-dish badge: ${nd}`);
}
// The dice picks a surprise mystery dish and opens its Free Kitchen.
await pg.evaluate(() => openAlbum('district6')); await pg.waitForTimeout(1000);
{ const q = await pg.evaluate(() => toScreen(albumDiceX(albumTitleW()), HDR.y)); await pg.mouse.click(q.x, q.y); } await pg.waitForTimeout(1200);
{ const d = await pg.evaluate(() => [screenName, P.free, P.shop, albumGoal && albumGoal.shop]); if (d.join() !== 'play,true,district6,district6') fail(`the surprise dice should open a mystery to cook: ${d}`); }
// Making every cupcake completes the bakery album: a sticker, a gold ribbon and a cheer.
{
  const done = await pg.evaluate(() => {
    startAny('bakery', 3); screenName = 'play'; P.intro = false;
    for (const frost of ['straw', 'choc', 'vanilla']) for (const spr of [false, true]) for (const cherry of [false, true]) stickerServed({ t: 'cup', frost, tiers: 3, spr, cherry });
    return [albumComplete('bakery'), !!save.stickers.album_full, albumMysteries('bakery').length];
  });
  if (!done[0] || !done[1] || done[2]) fail(`a full bakery album should be complete: ${JSON.stringify(done)}`);
  await pg.evaluate(() => go('albums')); await pg.waitForTimeout(1000); await pg.screenshot({ path: `${out}/shelf-complete.png` });
}
// Tapping the critter in a big photo makes it giggle; the photo stays open.
{
  await pg.evaluate(() => { startAny('district4', 2); screenName = 'play'; P.intro = false; P.lastFed = { kind: 'cat', col: '#f4a6b8', acc: null };
    stickerServed({ t: 'main', choice: SHOPS.district4.choices[0].id, tops: SHOPS.district4.tops.slice(0, 3).map(t => t.id) }); go('album'); openAlbum('district4'); });
  await pg.waitForTimeout(1000);
  const hop = await pg.evaluate(() => { const list = save.album.district4; albumBig = list.findIndex(ph => albumWho('district4', ph)); screens.album.tap({ x: 432, y: 370 }); return [albumBig, albumHop.photo === list[albumBig]]; });
  await pg.waitForTimeout(200); await pg.screenshot({ path: `${out}/critter-giggle.png` });
  if (!(await pg.evaluate(() => !!save.stickers.album_tickle))) fail('making a photo critter giggle should give the Tickle time sticker');
  if (hop[0] < 0 || !hop[1]) fail(`tapping the critter in a big photo should make it giggle and keep the photo open: ${hop}`);
}
// Critter friends: a book on the shelf, a card per critter met, and a sticker for meeting all ten.
{
  await pg.evaluate(() => { albumBig = -1; go('albums'); }); await pg.waitForTimeout(1000);
  await pg.mouse.click(...await pg.evaluate(() => { const p = shelfSpot(ALBUM_SHOPS().length); return [p.x, p.y]; })); await pg.waitForTimeout(1000);
  const fr = await pg.evaluate(() => { const d = friendsMemo, i = KINDS.findIndex(q => d[q.kind]); const p = friendSpot(i); screens.friends.down({ s: p }); return [screenName, friendsMet(d), friendBig === i, d.bear && d.bear.n]; });
  await pg.waitForTimeout(400); await pg.screenshot({ path: `${out}/friends-big.png` });
  if (fr[0] !== 'friends' || fr[1] < 2 || !fr[2] || !fr[3]) fail(`the Critter friends book should list the critters met: ${fr}`);
  const all = await pg.evaluate(() => { startAny('district5', 2); screenName = 'play'; P.intro = false; const G = SHOPS.district5;
    KINDS.forEach((q, i) => { P.lastFed = { kind: q.kind, col: q.cols[0] }; stickerServed({ t: 'main', choice: G.choices[i % G.choices.length].id, tops: G.tops.filter((t, j) => (i + 3) >> j & 1).map(t => t.id) }); });
    return [friendsMet(friendsData()), !!save.stickers.album_friends && !!save.stickers.album_friends5]; });
  if (all[0] !== 10 || !all[1]) fail(`meeting every critter should give the Best friends sticker: ${all}`);
  await pg.evaluate(() => { friendBig = -1; go('friends'); }); await pg.waitForTimeout(1000); await pg.screenshot({ path: `${out}/friends.png` });
}
// The slideshow plays every photo, ends by itself, and a tap stops it.
{
  await pg.evaluate(() => { openAlbum('district5'); }); await pg.waitForTimeout(1000);
  await pg.mouse.click(150, 586); await pg.waitForTimeout(400);
  const on = await pg.evaluate(() => !!albumShow && albumShow.i === 0);
  await pg.waitForTimeout(1200); await pg.screenshot({ path: `${out}/slideshow.png` });
  const n = await pg.evaluate(() => { const s = albumShow; for (let k = 0; k < 2000 && albumShow; k++) screens.album.update(0.05); return [s.i + 1, save.album.district5.length, albumShow]; });
  if (!on || n[0] !== n[1] || n[2]) fail(`the slideshow should play every photo and close: ${on} ${n}`);
  if (!(await pg.evaluate(() => !!save.stickers.album_show))) fail('watching a slideshow to the end should give the Movie night sticker');
  await pg.mouse.click(150, 586); await pg.waitForTimeout(300); await pg.mouse.click(700, 300); await pg.waitForTimeout(200);
  if (await pg.evaluate(() => albumShow || albumBig >= 0)) fail('a tap should stop the slideshow without opening a photo');
  await pg.mouse.click(150, 586); await pg.waitForTimeout(300); await pg.evaluate(() => leaveAlbum()); await pg.waitForTimeout(900);
  if (await pg.evaluate(() => albumShow || screenName !== 'album')) fail('back should stop the slideshow first');
}
// The end-of-day card counts the day's new photos.
{
  await pg.evaluate(() => { startAny('district7', 2); go('play'); }); await pg.waitForTimeout(1500);
  const n = await pg.evaluate(() => { P.intro = false; const G = SHOPS.district7;
    for (let i = 0; i < 2; i++) { P.lastFed = { kind: 'fox', col: '#ff9a4a' }; stickerServed({ t: 'main', choice: G.choices[i].id, tops: G.tops.slice(0, 3 + i).map(t => t.id) }); }
    P.served = 2; P.coins = 20; finishLevel(); return P.dayPhotos && P.dayPhotos.length; });
  await pg.waitForTimeout(2500); await pg.screenshot({ path: `${out}/day-photos.png` });
  if (n !== 2) fail(`the end-of-day card should count the day's new photos: ${n}`);
}
// Cook for a friend: its favourite shop's Free Kitchen, with the friend in the middle of the counter.
{
  await pg.evaluate(() => { friendVisit({ kind: 'penguin', col: '#4a5a7a' }, 'district2'); }); await pg.waitForTimeout(3500);
  const v = await pg.evaluate(() => [screenName, P.free, P.shop, P.slots[1] && P.slots[1].kind, P.slots[1] && P.slots[1].friend]);
  await pg.screenshot({ path: `${out}/friend-visit.png` });
  if (v.join() !== 'play,true,district2,penguin,true') fail(`a friend's visit should put the friend at the counter: ${v}`);
}
// Feeding the visiting friend earns one friendship heart a visit; five make a best buddy with a crown.
{
  const one = await pg.evaluate(() => { const c = P.slots[1], it = { t: 'main', choice: P.g.choices[0].id, tops: [] };
    onFed(c, it, false); onFed(c, it, false); return friendHearts('penguin'); });
  await pg.waitForTimeout(1500); await pg.screenshot({ path: `${out}/friend-heart.png` });
  if (one !== 1) fail(`feeding a visiting friend should give exactly one heart a visit: ${one}`);
  await pg.evaluate(() => { save.friendHearts.penguin = 4; friendVisit({ kind: 'penguin', col: '#4a5a7a' }, 'district2'); }); await pg.waitForTimeout(3500);
  const five = await pg.evaluate(() => { const c = P.slots[1]; onFed(c, { t: 'main', choice: P.g.choices[0].id, tops: [] }, false); return [friendHearts('penguin')]; });
  await pg.waitForTimeout(1500);
  const vip = await pg.evaluate(() => !!P.slots[1].vip); five.push(await pg.evaluate(() => !!save.stickers.best_buddy)); await pg.screenshot({ path: `${out}/best-buddy.png` });
  if (five.join() !== '5,true' || !vip) fail(`five hearts should make a best buddy with a crown and a sticker: ${five} ${vip}`);
  await pg.evaluate(() => { go('friends'); }); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { friendBig = KINDS.findIndex(q => q.kind === 'penguin'); }); await pg.waitForTimeout(400);
  await pg.screenshot({ path: `${out}/friend-hearts.png` });
}
// Critter choir: Sing! turns friend cards into notes instead of opening them.
{
  // After 7 pm the choir sings a longer bedtime lullaby instead, so check the daytime finale at noon.
  await pg.evaluate(() => { friendBig = -1; Date.prototype.getHours = () => 12; }); await pg.waitForTimeout(200);
  await pg.mouse.click(862, 96); await pg.waitForTimeout(250);
  const p = await pg.evaluate(() => friendSpot(KINDS.findIndex(q => q.kind === 'penguin')));
  const before = await pg.evaluate(() => save.stats.sung || 0);
  await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(250);
  const r = await pg.evaluate(b => [friendSing, friendBig, (save.stats.sung || 0) - b], before);
  await pg.screenshot({ path: `${out}/choir.png` });
  if (r.join() !== 'true,-1,1') fail(`Sing! should make a tapped friend sing instead of opening its page: ${r}`);
  await pg.mouse.click(500, 598); await pg.waitForTimeout(200);
  for (let n = 0; n < 14; n++) { const q = await pg.evaluate(() => singSong && friendSpot(KINDS.findIndex(k => k.kind === songSinger(TWINKLE[singSong.i])))); if (!q) break; await pg.mouse.click(q.x, q.y); await pg.waitForTimeout(60); }
  await pg.waitForTimeout(700);
  if (!(await pg.evaluate(() => !!save.stickers.song_twinkle))) fail('following the glowing friends should play the whole song');
  const sung0 = await pg.evaluate(() => save.stats.sung); await pg.waitForTimeout(3600);
  if (await pg.evaluate(s => save.stats.sung !== s || singSong !== null, sung0)) fail('the finale should sing by itself without counting toward the choir sticker, then end');
  // Lullaby (the evening ending): the friends doze off one by one, and a tap wakes one with a yawn.
  const met = await pg.evaluate(() => { const met = SING_ORDER().filter(k => friendsMemo[k]); singSong = { i: TWINKLE.length, done: true }; lullaby(met, singSong); return met; });
  await pg.waitForTimeout(2600 + met.length * 420);
  const zz = await pg.evaluate(() => [friendsAsleep.size, singSong]);
  const q = await pg.evaluate(k => friendSpot(KINDS.findIndex(x => x.kind === k)), met[0]); await pg.mouse.click(q.x, q.y); await pg.waitForTimeout(150);
  const woke = await pg.evaluate(() => friendsAsleep.size);
  if (zz[0] !== met.length || zz[1] !== null || woke !== met.length - 1) fail(`the lullaby should send every friend to sleep and a tap should wake one: ${zz} ${woke}`);
  await pg.screenshot({ path: `${out}/lullaby.png` });
  await pg.mouse.click(862, 96); await pg.waitForTimeout(250);
}
// Thank-you postcards: a visit leaves a postcard in the friends book; the mailbox opens it and marks it read.
{
  const before = await pg.evaluate(() => (save.postcards || []).length);
  await pg.evaluate(() => { const d = friendsData(), k = Object.keys(d)[0]; friendVisit(d[k].who, friendShop(d[k])); }); await pg.waitForTimeout(3500);
  await pg.evaluate(() => { const c = P.slots.find(c => c && c.friend), shop = P.g ? P.shop : 'bakery', ph = save.album[shop][0]; P.friendWish = null; onFed(c, { ...ph }, false); onFed(c, { ...ph }, false); });
  const pc = await pg.evaluate(() => [save.postcards.length, !!save.postcards[0].p, postUnread()]);
  if (pc[0] !== Math.min(12, before + 1) || !pc[1] || !pc[2]) fail(`one fed visit should mail exactly one postcard about the dish: ${pc}`);
  await pg.evaluate(() => go('friends')); await pg.waitForTimeout(900);
  await pg.mouse.click(190, 96); await pg.waitForTimeout(400);
  const open = await pg.evaluate(() => [postOpen, postUnread()]);
  await pg.screenshot({ path: `${out}/postcard.png` });
  await pg.mouse.click(500, 610); await pg.waitForTimeout(200);
  if (open.join() !== '0,0' || (await pg.evaluate(() => postOpen)) !== -1) fail(`the mailbox should open the newest postcard and a tap outside should close it: ${open}`);
}
// Dress-up: the hanger tries on outfits (a best buddy starts in its crown), and the friend visits wearing one.
{
  await pg.evaluate(() => { friendBig = KINDS.findIndex(q => q.kind === 'penguin'); }); await pg.waitForTimeout(300);
  await pg.mouse.click(372, 352); await pg.waitForTimeout(200); await pg.mouse.click(372, 352); await pg.waitForTimeout(200);
  const w = await pg.evaluate(() => friendWear('penguin')); await pg.screenshot({ path: `${out}/dress-up.png` });
  await pg.evaluate(() => { friendVisit({ kind: 'penguin', col: '#4a5a7a' }, 'district2'); }); await pg.waitForTimeout(3500);
  const v = await pg.evaluate(() => [P.slots[1].acc, !!P.slots[1].vip, !!save.stickers.dress_up]);
  if (w !== 'bow' || v.join() !== 'bow,false,true') fail(`dress-up should go crown, nothing, bow and be worn on visits: ${w} ${v}`);
  await pg.evaluate(() => { go('friends'); }); await pg.waitForTimeout(1200);
}
// A friend's wish: the visit asks for a dish the friend tasted first; serving it to the friend makes it come true.
{
  await pg.evaluate(() => { const d = friendsData(), k = Object.keys(d).find(k => d[k].photos.length); friendVisit(d[k].who, friendShop(d[k])); }); await pg.waitForTimeout(3500);
  const r = await pg.evaluate(() => { const w = P.friendWish; if (!w) return ['no wish'];
    const hint = w.photo.t === 'main' ? !!freeSuggestG() : !!freeSuggest(), before = save.wishes | 0;
    onFed(P.slots[1], { ...w.photo }, false); return [hint, !P.friendWish, (save.wishes | 0) - before]; });
  await pg.waitForTimeout(800); await pg.screenshot({ path: `${out}/wish.png` });
  if (r.join() !== 'true,true,1') fail(`a friend's wish should have a hint and come true when served: ${r}`);
}
// A best buddy leaves a present that opens with coins; Free Kitchen milestones cheer; the window and wall photo answer taps.
{
  await pg.evaluate(() => { const d = friendsData(), k = Object.keys(d).find(k => d[k].photos.length); save.friendHearts[k] = 5; friendVisit(d[k].who, friendShop(d[k])); }); await pg.waitForTimeout(3500);
  await pg.evaluate(() => { stickerToasts.length = 0; onFed(P.slots[1], { t: 'cookie' }, false); }); await pg.waitForTimeout(4800);
  const pr = await pg.evaluate(() => P.present && [P.present.x, P.present.y, save.coins]);
  if (!pr) fail('a best buddy should leave a present');
  else { await pg.mouse.click(pr[0], pr[1] - 6); await pg.waitForTimeout(300);
    const got = await pg.evaluate(c => save.coins - c, pr[2]); await pg.screenshot({ path: `${out}/present.png` });
    if (got !== await pg.evaluate(() => PRESENT_COINS)) fail(`opening the present should give its coins: ${got}`); }
  await pg.evaluate(() => { P.fedTotal = 25; onFed(P.slots[0], { t: 'cookie' }, false); }); await pg.waitForTimeout(1600);
  if (!(await pg.evaluate(() => !!save.stickers.free_25))) fail('25 happy critters in one Free Kitchen visit should give the Happy counter sticker');
  await pg.evaluate(() => { P.friendWish = null; }); await pg.waitForTimeout(100);
  await pg.mouse.click(470, 95); await pg.waitForTimeout(200);
  if (!(await pg.evaluate(() => !!winFx))) fail('tapping the kitchen window should send something past it');
  await pg.mouse.click(750, 35); await pg.waitForTimeout(150);
  if (!(await pg.evaluate(() => !!lampTaps[750]))) fail('tapping a hanging lamp should swing it');
}
// Today's birthday friend wears a party hat on its visit, and feeding it plays Happy Birthday.
{
  await pg.evaluate(() => { const d = friendsData(), k = birthdayKind(); friendVisit(d[k].who, friendShop(d[k])); }); await pg.waitForTimeout(3500);
  const v = await pg.evaluate(() => [P.birthday, P.slots[1].vip ? 'partyhat' : P.slots[1].acc]);
  await pg.evaluate(() => onFed(P.slots[1], { t: 'cookie' }, false)); await pg.waitForTimeout(1400);
  if (v.join() !== 'true,partyhat' || !(await pg.evaluate(() => !!save.stickers.birthday))) fail(`the birthday friend should visit in a party hat and get a song: ${v}`);
}
// Cravings: a thought bubble names one topping; a treat with it counts toward the Mind reader sticker.
{
  await pg.evaluate(() => { startFree('district5'); go('play'); }); await pg.waitForTimeout(2500); // a shop with toppings (the birthday friend may live at the bakery)
  const r = await pg.evaluate(() => { const c = P.slots[0], g = P.g; c.crave = g.tops[0].id; const before = save.stats.crave || 0;
    onFed(c, { t: 'main', choice: g.choices[0].id, tops: [g.tops[1].id] }, false); const miss = (save.stats.crave || 0) - before;
    c.crave = g.tops[0].id; onFed(c, { t: 'main', choice: g.choices[0].id, tops: [g.tops[0].id] }, false); return [miss, (save.stats.crave || 0) - before, c.crave]; });
  if (r.join() !== '0,1,') fail(`a craving should only count when the treat has it: ${r}`);
}
// Surprise visit: after three treats in an ordinary Free Kitchen, today's birthday friend drops by (until its birthday has been celebrated).
{
  await pg.evaluate(() => { save.bdayDone = 0; startFree('district3'); go('play'); }); await pg.waitForTimeout(2500);
  const r = await pg.evaluate(() => { for (let i = 0; i < 3; i++) { P.fedTotal++; onFed(P.slots[0], { t: 'cookie' }, false); } P.slots[1] = null; P.respawn[1] = 0.05; return P.friendDay && P.friendDay.kind === birthdayKind(); });
  await pg.waitForTimeout(1500);
  const v = await pg.evaluate(() => [P.surprise, !!(P.slots[1] && P.slots[1].friend)]);
  if (!r || v.join() !== 'here,true') fail(`the birthday friend should drop by an ordinary Free Kitchen: ${r} ${v}`);
}
// A save with big albums gets the short packed backup code, and it restores exactly.
{
  const r = await pg.evaluate(() => { for (const s of ALBUM_SHOPS().slice(0, 6)) for (const m of albumMysteries(s).slice()) albumSnap(s, m);
    const code = saveCodeOf(), back = readSaveCode(code), plain = 'PC1:' + btoa(unescape(encodeURIComponent(JSON.stringify(save))));
    return [code.slice(0, 4), code.length < plain.length / 2, JSON.stringify(back) === JSON.stringify(save), JSON.stringify(readSaveCode(plain)) === JSON.stringify(save)]; });
  if (r.join() !== 'PC2:,true,true,true') fail(`big saves should get a short PC2 backup code that restores exactly: ${r}`);
}
if (errs.length) fail(errs.join('\n'));
console.log(process.exitCode ? 'Album test failed' : `Album passed: ${shops.length} shops, 6 photos each, kept after reload, practice skipped. Screens in ${out}/`);
await b.close();
