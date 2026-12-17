// node tools/test/char-shots.mjs <html> <outdir> [variants=now:,a:chars=a,b:chars=b,c:chars=c]
// Character review sheets (docs/review/characters): the sample cast drawn by the game's own functions, at kitchen size
// and at a large size. The player chef bunny, six customers in their moods (happy, waiting, upset), Biscuit the title
// puppy and a chef in a wardrobe outfit (hat and apron). A variant is name:query; it writes <name>-cast.png.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const [src = 'index.html', out = 'char-review', vs = 'now:,a:chars=a,b:chars=b,c:chars=c'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const SHEET = `((label) => {
  const W0 = 1500, H0 = 1250, k = 2, c = document.createElement('canvas'); c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS; RS = k; spriteCache.clear(); S().reduceMotion = true; T = 10;
  const CUST = [['panda', '#ffffff', 'none'], ['bear', '#c8915f', 'scarf'], ['chick', '#ffd84d', 'bow'], ['cat', '#ffb36b', 'glasses'], ['fox', '#ff9a4a', 'flower'], ['cloud', '#f6f3ff', 'none']];
  const MOODS = [['happy', 'happy'], ['idle', 'waiting'], ['sad', 'upset']];
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    for (let y = 0; y < H0; y += 50) for (let x = 0; x < W0; x += 50) if (((x + y) / 50) % 2 === 0) { rr(x + 3, y + 3, 44, 44, 12); g.fillStyle = '#ffeadf'; g.fill(); }
    txt('Characters: ' + label, 30, 36, 30, '#ff5a7a', 'left', 700, true, '#8a3a2e');
    const head = (t, y) => txt(t, 30, y, 20, '#8a5a4a', 'left', 700);
    const LOOKY = y => { LOOK = { x: 750, y: y + 200 }; };
    // kitchen size (a customer's r is about 36 in the kitchen)
    head('Kitchen size: the chef, six customers (happy / waiting / upset), Biscuit and a chef in an outfit', 84);
    LOOKY(200);
    drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'chefhat', mood: 'happy', blink: 0, arr: 1 }, 80, 190, 36);
    txt('chef', 80, 262, 14, '#8a5a4a', 'center', 600);
    CUST.forEach(([kind, col, acc], i) => MOODS.forEach(([mood, ml], j) => {
      const x = 190 + i * 168 + j * 52, y = 200; drawCritter({ kind, col, acc: j ? acc : 'none', mood, blink: 0, arr: i + j }, x, y, 22);
      txt(j === 1 ? kind : '', x, 262, 14, '#8a5a4a', 'center', 600); txt(ml, x, 240, 11, '#b08070', 'center', 600); }));
    ctx.save(); ctx.translate(1230, 205); drawPuppy(0, 0, 30, { mood: 'happy' }); ctx.restore(); txt('Biscuit', 1240, 262, 14, '#8a5a4a', 'center', 600);
    dressedChef({ kind: 'cat', col: '#cfcfd8', hat: 0, apron: 1, pattern: 1 }, 1400, 180, 36); txt('outfit', 1400, 262, 14, '#8a5a4a', 'center', 600);
    // large size
    head('Large size', 312);
    LOOKY(520);
    drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'chefhat', mood: 'happy', blink: 0, arr: 1 }, 120, 520, 78);
    CUST.forEach(([kind, col, acc], i) => { const x = 330 + (i % 3) * 210, y = 470 + Math.floor(i / 3) * 0; });
    [['panda', '#ffffff', 'none', 'happy'], ['bear', '#c8915f', 'scarf', 'idle'], ['chick', '#ffd84d', 'bow', 'sad'], ['cat', '#ffb36b', 'glasses', 'happy'], ['fox', '#ff9a4a', 'flower', 'idle'], ['cloud', '#f6f3ff', 'none', 'wow']]
      .forEach(([kind, col, acc, mood], i) => { const x = 330 + (i % 3) * 200, y = i < 3 ? 470 : 790; drawCritter({ kind, col, acc, mood, blink: 0, arr: i }, x, y, 62); txt(kind + ' · ' + ({ idle: 'waiting', sad: 'upset', wow: 'wow' }[mood] || mood), x, y + 112, 15, '#8a5a4a', 'center', 600); });
    ctx.save(); ctx.translate(1010, 560); drawPuppy(0, 0, 70, { mood: 'happy' }); ctx.restore(); txt('Biscuit', 1030, 690, 15, '#8a5a4a', 'center', 600);
    dressedChef({ kind: 'cat', col: '#cfcfd8', hat: 0, apron: 1, pattern: 1 }, 1330, 470, 78); txt('chef in an outfit', 1330, 630, 15, '#8a5a4a', 'center', 600);
    drawCritter({ kind: 'frog', col: '#8ad47a', acc: 'beanie', mood: 'giggle', blink: 0, arr: 4 }, 1030, 860, 52); txt('frog · giggle', 1030, 945, 15, '#8a5a4a', 'center', 600);
    drawCritter({ kind: 'penguin', col: '#4a5a7a', acc: 'phones', mood: 'happy', blink: 0, arr: 5 }, 1240, 860, 52); txt('penguin', 1240, 945, 15, '#8a5a4a', 'center', 600);
    drawPet(3, 1410, 880, 34); txt('pet', 1410, 945, 15, '#8a5a4a', 'center', 600);
    // on the counter, as in a kitchen: the counter's front edge over the bodies, then the paws (lift: eating)
    head('On the counter: paws by mood (happy, waiting, wow, upset, giggle while eating)', 1000);
    const CTR = [['bear', '#c8915f', 'happy', 0], ['cat', '#ffb36b', 'idle', 0], ['fox', '#ff9a4a', 'wow', 0], ['panda', '#ffffff', 'sad', 0], ['chick', '#ffd84d', 'happy', 0], ['bunny', '#fff3f6', 'giggle', 0.9], ['penguin', '#4a5a7a', 'wow', 0], ['frog', '#8ad47a', 'idle', 0]];
    LOOKY(1000); const cy = 1110, cr = 40, cx = i => 120 + i * 180;
    CTR.forEach(([kind, col, mood], i) => drawCritter({ kind, col, acc: 'none', mood, blink: 0, arr: i, state: 'wait' }, cx(i), cy, cr)); // as kitchen guests
    rr(40, cy + cr - 2, 1420, 64, 12); fs(vgrad(cy + cr, cy + cr + 62, '#f8e2c8', '#e6bc94'), 3, '#b07a5a');
    CTR.forEach(([kind, col, mood, lift], i) => { if (typeof drawPaws === 'function') drawPaws({ kind, col, acc: 'none', mood, blink: 0, arr: i }, cx(i), cy, cr, lift); txt(kind + ' · ' + ({ idle: 'waiting', sad: 'upset' }[mood] || mood) + (lift ? ', eating' : ''), cx(i), cy + cr + 40, 15, '#8a5a4a', 'center', 600); });
  });
  RS = rs; spriteCache.clear();
  return c.toDataURL('image/png');
})`;
const NAMES = { now: 'today (v0.82)', 1: '1 · Flat soft', 2: '2 · Soft outline', 3: '3 · Rounded sticker', a: 'A · Sparkly (round 2)', b: 'B · Dots', c: 'C · Chibi', a1: 'A+', a2: 'A++', c1: 'C+', c2: 'C++' };
const browser = await chromium.launch(), errors = [];
for (const v of vs.split(',')) {
  const [name, q] = v.split(':');
  const page = await browser.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(src)).href + (q ? '?' + q : ''));
  await page.waitForFunction(() => typeof drawCritter === 'function' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  const data = await page.evaluate(SHEET + `(${JSON.stringify(NAMES[name] || name)})`);
  await writeFile(join(out, `${name}-cast.png`), Buffer.from(data.split(',')[1], 'base64'));
  await page.close();
}
await browser.close();
console.log('page errors', JSON.stringify(errors));
process.exit(errors.length ? 1 : 0);
