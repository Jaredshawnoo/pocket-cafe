// node tools/test/wardrobe-shots.mjs <html> <outdir>
// Review pictures of the chef wardrobe (docs/review/chef-wardrobe): the chef screen (a name waiting for a grown-up, and
// Kids mode), each of the wardrobe's seven tabs, the Shop's Chef tab (an item tried on, a locked one), the dressed chef in
// a kitchen (online Team Cook's bar, made locally with no relay, and Kitchen Clash's bar on the iPad), the title and the
// animals in full outfits. On an iPhone 14 Pro Max (932x430 at 3x, with its safe areas), a 568x320 phone (2x) and an
// iPad (1180x820 at 2x). Fails on any page error.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir } from 'node:fs/promises';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3] || 'docs/review/chef-wardrobe';
await mkdir(out, { recursive: true });
const SIZES = [['iphone', 932, 430, '0px 59px 21px 59px', 3], ['small', 568, 320, null, 2], ['ipad', 1180, 820, '24px 0px 20px 0px', 2]];
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; navCard = null; navBought = null; if (typeof lvCard !== 'undefined') lvCard = null; popups.length = 0; screenName = id; screen().enter?.(); step(2); };
`;
// (Team Cook: ONLINE.ws is a stand-in that never connects, readyState 0, so onlineSend sends nothing)
// a chef part-way through: a few shops, Chef Level 13, some chef items bought, dressed up
const SEED = `(() => {
  ['bakery', 'pizza', 'taco', 'pasta'].forEach(k => save.open[k] = true); save.coins = 2480; save.mode = 'normal';
  for (let i = 0; i < 15; i++) levelsOf('bakery')[i] = 3; for (let i = 0; i < 12; i++) levelsOf('pizza')[i] = 3; for (let i = 0; i < 6; i++) levelsOf('taco')[i] = 2;
  save.ward = ['partyhat', 'sunhat', 'cap', 'bunnyband', 'starclip', 'cherryclip', 'shades', 'starcheek', 'monocle', 'blushPeach', 'bowtie', 'lollipop', 'balloon', 'cardStars', 'cardDots'];
  const pr = PROF.list[PROF.cur]; Object.assign(pr, lookFields({ ...lookOf(pr), hat: 'sunhat', clip: 'starclip', cheek: 'starcheek', blush: 'blushPeach', neck: 'bowtie', held: 'lollipop', card: 'cardDots' }));
  pr.uname = { want: 'Waffle7' }; saveProfiles(); persist();
  S().reduceMotion = true; Math.random = mulberry32(7); T = 10; curShop = 'bakery';
})()`;
const LOOKBOOK = `screens.__look = { draw() { drawMapBg(false); menuTitle('Every animal, dressed');
  const looks = [
    { hat: 'crown', face: 'diamondspecs', neck: 'medal', held: 'balloon' },
    { hat: 'tiara', face: 'pinkspecs', clip: 'pearlclip', neck: 'bowtie', held: 'flowerheld', blush: 'blushLilac' },
    { hat: 'cap', face: 'shades', neck: 'bowtie', held: 'goldwhisk' },
    { hat: 'witch', cheek: 'starcheek', held: 'lollipop', blush: 'blushPeach' },
    { hat: 'partyhat', cheek: 'heartcheek', clip: 'cherryclip', held: 'spoon', blush: 'blushCoral' },
    { hat: 'santa', face: 'glasses', neck: 'platmedal', held: 'whisk' },
    { hat: 'headband', face: 'monocle', held: 'nohold' },
    { hat: 'visor', face: 'shades', clip: 'starclip', held: 'balloon' },
    { hat: 'bunnyband', face: 'glasses', neck: 'bowtie', held: 'flowerheld' },
    { hat: 'starcrown', face: 'diamondspecs', neck: 'medal', held: 'whisk' }];
  const cards = ['cardPlain', 'cardDots', 'cardStripes', 'cardHearts', 'cardStars', 'cardSky', 'cardRainbow', 'cardGold', 'cardPlain', 'cardDots'];
  KINDS.forEach((k, i) => { const x = 500 + ((i % 5) - 2) * 184, y = 228 + ((i / 5) | 0) * 252;
    wardCard(cards[i], x - 84, y - 116, 168, 236, 20); drawChefLook({ ...lookOf({ kind: k.kind }), ...looks[i] }, x - 6, y - 8, 50); }); } };`;
const LIST = [
  ['chef-screen', `chefPick = false; at('chefs')`],
  ['chef-screen-kids', `PROF.list[PROF.cur].kids = true; chefPick = false; at('chefs')`],
  ...['hats', 'face', 'hold', 'card'].map((t, i) => ['wardrobe-' + t, `at('wardrobe'); WD.tab = ${i}; ${i === 0 ? "wardTap(WARD_BY.bunnyband, 'wardrobe', 0, 0)" : ''}`]),
  // the chef page on three animals, each in a different hat, face piece, pin and held item
  ...[['frog', { hat: 'witch', face: 'pinkspecs', neck: 'medal', held: 'balloon', clip: 'noclip', card: 'cardStars' }], ['panda', { hat: 'cap', face: 'shades', neck: 'bowtie', held: 'goldwhisk', clip: 'noclip', card: 'cardSky' }],
    ['fox', { hat: 'toque', face: 'monocle', neck: 'noneck', held: 'flowerheld', clip: 'cherryclip', card: 'cardHearts', blush: 'blushCoral' }]].map(([kind, w]) =>
    ['chef-page-' + kind, `{ const pr = PROF.list[PROF.cur], k0 = pr.kind; pr.kind = '${kind}'; Object.assign(pr, lookFields({ ...lookOf(pr), ...${JSON.stringify(w)} })); chefPick = false; at('chefs'); }`]),
  // each tab of the Shop's Chef section, an item tried on
  ...[['hats', 0, 'starcrown'], ['face', 1, 'monocle'], ['hold', 2, 'balloon'], ['card', 3, 'cardRainbow']].map(([t, i, id]) =>
    ['shop-chef-' + t, `backTo = 'title'; shopTab = 4; at('shop'); wardDraw('shop'); WD.tab = ${i}; WD.page = 0; wardTap(WARD_BY.${id}, 'shop', 0, 0)`]),
  ['shop-chef', `backTo = 'title'; shopTab = 4; at('shop'); wardDraw('shop'); WD.tab = 0; wardTap(WARD_BY.witch, 'shop', 0, 0)`],
  ['shop-chef-locked', `backTo = 'title'; shopTab = 4; at('shop'); wardDraw('shop'); WD.tab = 0; for (let pg = 0; pg < 12; pg++) { WD.page = pg; if (wardGrid('shop').tiles.some(t => t.it.id === 'crown')) break; } wardTap(WARD_BY.crown, 'shop', 0, 0)`],
  ['kitchen-team-cook', `PROF.list[PROF.cur].kind = 'bunny'; Object.assign(PROF.list[PROF.cur], lookFields({ ...lookOf(PROF.list[PROF.cur]), hat: 'sunhat', cheek: 'starcheek', neck: 'bowtie', held: 'lollipop' })); spriteCache.clear(); ONLINE.host = true; ONLINE.other = { kind: 'bear', col: '#c98a5a' }; ONLINE.ws = { readyState: 0, send() {}, close() {} }; startOnlineBattle('bakery', true); step(120); P.intro = false`],
  ['title', `at('title')`],
  ['leaderboard', `ranks.from = 'title'; at('board')`], // no name button: the name is changed on the chef screen
  ['lookbook', LOOKBOOK + `; at('__look')`],
];
const browser = await chromium.launch(); const errors = [];
for (const [name, w, h, pad, dpr] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; localStorage.setItem('pocketcafe.whatsnew', 'v9'); Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#saveStatus { display: none !important; }' });
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; spriteCache.clear(); bgCache.clear(); }, pad);
  await page.evaluate(HELPERS + SEED);
  const list = name === 'ipad' ? [...LIST, ['kitchen-clash', `duoP2 = 3; duoShop = 'bakery'; startBattle(); trans = null; screenName = 'battle'; step(120); BATTLE.state = 'play'; step(10)`]] : LIST;
  for (const [file, js] of list) {
    try { await page.evaluate(HELPERS + `PROF.list[PROF.cur].kids = false; P = null; BATTLE.on = false; ${js}; frame(last);`); }
    catch (e) { errors.push(`${name} ${file}: ${e.message.split('\n')[0]}`); continue; }
    await page.screenshot({ path: join(out, `${file}-${name}.png`) });
  }
  await page.close();
}
await browser.close();
console.log(errors.length ? 'page errors ' + JSON.stringify(errors) : `pictures in ${out}, page errors []`);
if (errors.length) process.exitCode = 1;
