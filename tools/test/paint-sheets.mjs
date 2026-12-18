// node tools/test/paint-sheets.mjs <html> <outdir> [animal=bear]
// Review sheets for one animal's wardrobe art (the wear reference, STYLE-GUIDE.md), drawn large by the game's own
// functions: every hat on the hatless chef standing; face pieces and blush, clips, pins and held items on both chefs;
// full looks; the guest accessories on the three mood pictures at the counter; and the places the chef is seen (the chef
// card, a Shop Chef tile, the kitchens' badge). JPEG, to keep the repo small. Fails on any page error.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const [src = 'index.html', out = 'docs/review/paint', animal = 'bear'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
// cells: [label, look patch, how]; how: 'stand' (hatless, drawChefIn), 'toque' (the toque chef, drawChefIn), 'guest:<mood>'
// (the counter), 'card' (the chef card), 'tile:<itemId>' (a Shop Chef tile), 'badge' (the kitchens' chef face)
const SHEET = `((title, cells, cols, cw, ch, kind) => {
  const lh = 30, top = 70, rows = Math.ceil(cells.length / cols), W0 = cols * cw + 40, H0 = top + rows * (ch + lh) + 30, k = 1.5;
  const c = document.createElement('canvas'); c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS, sn = screenName; RS = k; screenName = '__wear'; spriteCache.clear(); S().reduceMotion = true; T = 10;
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    txt(title, 24, 38, 28, '#ff5a7a', 'left', 700, true, '#8a3a2e');
    cells.forEach(([label, patch, how], i) => {
      const x0 = 20 + (i % cols) * cw, y0 = top + ((i / cols) | 0) * (ch + lh);
      rr(x0 + 4, y0 + 4, cw - 8, ch - 8, 16); fs(i % 2 ? '#ffe7d6' : '#fff8f0', 1.5, '#ecd0bc');
      txt(label, x0 + cw / 2, y0 + ch + 10, 15, '#6a4a3a', 'center', 700);
      const L = { ...lookOf({ kind }), hat: 'nohat', ...patch };
      if (how === 'stand') drawChefIn(L, x0 + 14, y0 + 14, cw - 28, ch - 28);
      else if (how === 'toque') drawChefIn({ ...L, hat: 'toque' }, x0 + 14, y0 + 14, cw - 28, ch - 28);
      else if (how.startsWith('guest:')) { const kd = KINDS.find(q => q.kind === kind); drawCritter({ kind, col: kd.cols[0], acc: patch.acc, mood: how.slice(6), blink: 0, arr: 0, state: 'wait' }, x0 + cw / 2, y0 + ch * 0.5, Math.min(cw, ch) * 0.3); }
      else if (how === 'card') { wardCard(L.card, x0 + (cw - 208) / 2, y0 + (ch - 280) / 2, 208, 280); drawChefIn(L, x0 + (cw - 208) / 2 + 16, y0 + (ch - 280) / 2 + 16, 176, 248); }
      else if (how.startsWith('tile:')) { const it = WARD_BY[how.slice(5)], tw = 188, th = 170; WD.draft = L; WD.sel = null; wardTile({ it, x: x0 + cw / 2, y: y0 + ch / 2 }, tw, th, 'shop'); }
      else if (how === 'badge') { const pr = { kind, ...lookFields(L) }; circ(x0 + cw / 2, y0 + ch / 2, 34, '#ffffff', 4, '#3f8fd8'); chefFace(pr, x0 + cw / 2, y0 + ch / 2 + 3, 24); }
    });
  });
  RS = rs; screenName = sn; spriteCache.clear();
  return c.toDataURL('image/jpeg', 0.86);
})`;
const browser = await chromium.launch(), errors = [];
const page = await browser.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
page.on('pageerror', e => errors.push(e.message));
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
await page.goto(pathToFileURL(resolve(src)).href);
await page.waitForFunction(() => typeof drawChefIn === 'function' && Object.keys(ART).every(n => artOK(n))
  && Object.values(CH_PIC_ART).every(a => a.im.complete && a.im.naturalWidth) && Object.values(PAINT_ART).every(a => paintReady(a.im)) && Object.values(PAINT_LAY).every(l => [...l.ears, l.paw].every(q => !q || paintReady(q.im) && (!q.hole || paintReady(q.hole)))), null, { polling: 50 });
await page.evaluate(() => document.fonts.ready);
const items = await page.evaluate(() => WARD.filter(it => it.slot !== 'card').map(it => [it.id, it.slot, it.name]));
const guestAcc = await page.evaluate(() => Object.keys(PIC_ACC));
const of = (slots, how) => items.filter(([, s]) => slots.includes(s)).map(([id, s, name]) => [name, { [s]: id }, how]);
const LOOKS = [['Crown look', { hat: 'crown', face: 'diamondspecs', neck: 'medal', held: 'balloon', clip: 'pearlclip' }],
  ['Witch look', { hat: 'witch', face: 'pinkspecs', neck: 'bowtie', held: 'lollipop', clip: 'starclip' }],
  ['Star crown look', { hat: 'starcrown', face: 'monocle', neck: 'platmedal', held: 'goldwhisk', clip: 'cherryclip' }],
  ['Bunny ears look', { hat: 'bunnyband', face: 'shades', neck: 'bowtie', held: 'flowerheld', blush: 'blushLilac' }],
  ['Beanie look', { hat: 'beanie', face: 'glasses', neck: 'medal', held: 'whisk', blush: 'blushPeach' }],
  ['Chef look', { hat: 'toque', face: 'starcheek', neck: 'bowtie', held: 'spoon', clip: 'cherryclip' }]];
const SHEETS = [
  ['hats', 'Hats on the ' + animal + ' (hatless chef)', of(['hat'], 'stand'), 6, 250, 330],
  ['face-blush', 'Face and blush (hatless chef, then the toque chef)', [...of(['face', 'cheek', 'blush'], 'stand'), ...of(['face', 'cheek', 'blush'], 'toque')], 6, 250, 330],
  ['clips-pins-held', 'Clips, pins and things to hold (hatless chef, then the toque chef)', [...of(['clip', 'neck', 'held'], 'stand'), ...of(['clip', 'neck', 'held'], 'toque')], 6, 250, 330],
  ['full-looks', 'Full looks', LOOKS.map(([n, p]) => [n, p, 'stand']), 6, 250, 330],
  ['guests', 'Guests: accessories on each mood', ['happy', 'idle', 'sad'].flatMap(m => [['(none) ' + m, { acc: 'none' }, 'guest:' + m], ...guestAcc.map(a => [a + ' ' + m, { acc: a }, 'guest:' + m])]), 7, 220, 240],
  ['in-game', 'Where the chef is seen: chef card, Shop Chef tile, kitchen badge', [
    ...LOOKS.map(([n, p]) => [n + ' card', p, 'card']),
    ...['beanie', 'crown', 'witch', 'headband', 'glasses', 'balloon'].map(id => [id + ' tile', {}, 'tile:' + id]),
    ...LOOKS.map(([n, p]) => [n + ' badge', p, 'badge'])], 6, 250, 330],
];
for (const [file, title, cells, cols, cw, ch] of SHEETS) {
  const data = await page.evaluate(SHEET + `(${JSON.stringify(title)}, ${JSON.stringify(cells)}, ${cols}, ${cw}, ${ch}, ${JSON.stringify(animal)})`);
  await writeFile(join(out, animal + '-' + file + '.jpg'), Buffer.from(data.split(',')[1], 'base64'));
  console.log('wrote', animal + '-' + file);
}
await browser.close();
console.log('page errors', JSON.stringify(errors));
process.exit(errors.length ? 1 : 0);
