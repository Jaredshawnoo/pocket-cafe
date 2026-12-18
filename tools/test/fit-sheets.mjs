// node tools/test/fit-sheets.mjs <html> <outdir>
// Fit check for the chef wardrobe and the guests' accessories (docs/review/fit-check): every wearable piece on every
// animal, drawn by the game's own functions. Chef sheets: each hat, clip, face piece, blush, pin and held item on all ten
// chefs, standing (drawChefIn, as the chef card and the Shop draw them) and as the kitchen's chef face (chefFace). Guest
// sheet: each guest accessory on all ten animals in their three mood pictures, as they stand at the counter.
// (Drawn off the title screen: there the chef stands in the window, a bust.) Fails on any page error, and on any
// standing chef that draws outside its box (the box check at the end).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const [src = 'index.html', out = 'docs/review/fit-check'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
// rows: [label, look patch]; mode 'stand' (full chef in a cell), 'face' (the kitchen's chef face), 'guest' (counter, 3 moods)
const SHEET = `((title, rows, mode) => {
  const kinds = KINDS.map(k => k.kind), guest = mode === 'guest';
  const cw = guest ? 96 : 150, ch = mode === 'stand' ? 210 : guest ? 120 : 150, lw = 150, top = 70;
  const cols = guest ? kinds.length * 3 : kinds.length, W0 = lw + cols * cw + 20, H0 = top + 30 + rows.length * ch + 20, k = 1.25;
  const c = document.createElement('canvas'); c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS, sn = screenName; RS = k; screenName = '__fit'; spriteCache.clear(); S().reduceMotion = true; T = 10;
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    txt(title, 24, 38, 28, '#ff5a7a', 'left', 700, true, '#8a3a2e');
    kinds.forEach((kd, i) => { const x = lw + (guest ? i * 3 + 1.5 : i + 0.5) * cw; txt(kd, x, top + 14, 16, '#8a5a4a', 'center', 700);
      if (guest) ['happy', 'waiting', 'upset'].forEach((m, j) => txt(m, lw + (i * 3 + j + 0.5) * cw, top + 32, 11, '#b08070', 'center', 600)); });
    rows.forEach(([label, patch], ri) => {
      const y0 = top + 40 + ri * ch;
      txt(label, 20, y0 + ch / 2, 16, '#6a4a3a', 'left', 700);
      for (let i = 0; i < cols; i++) {
        const x0 = lw + i * cw;
        rr(x0 + 4, y0 + 4, cw - 8, ch - 8, 14); fs(((ri + (guest ? (i / 3) | 0 : i)) % 2) ? '#ffe7d6' : '#fff8f0', 1.5, '#ecd0bc');
        if (mode === 'stand') drawChefIn({ ...lookOf({ kind: kinds[i] }), ...patch }, x0 + 10, y0 + 10, cw - 20, ch - 20);
        else if (mode === 'face') { const pr = { kind: kinds[i], ...lookFields({ ...lookOf({ kind: kinds[i] }), ...patch }) }; circ(x0 + cw / 2, y0 + ch * 0.55, 34, '#ffffff', 4, '#3f8fd8'); chefFace(pr, x0 + cw / 2, y0 + ch * 0.55 + 3, 24); } // (as the kitchens' top bar: r 19 to 26)
        else { const kd = KINDS.find(q => q.kind === kinds[(i / 3) | 0]), mood = ['happy', 'idle', 'sad'][i % 3];
          drawCritter({ kind: kd.kind, col: kd.cols[0], acc: patch.acc, mood, blink: 0, arr: i, state: 'wait' }, x0 + cw / 2, y0 + ch * 0.42, 30); }
      }
    });
  });
  RS = rs; screenName = sn; spriteCache.clear();
  return c.toDataURL('image/jpeg', 0.8);
})`;
const browser = await chromium.launch(), errors = [];
const page = await browser.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
page.on('pageerror', e => errors.push(e.message));
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
await page.goto(pathToFileURL(resolve(src)).href);
await page.waitForFunction(() => typeof drawChefIn === 'function' && Object.keys(ART).every(n => artOK(n))
  && Object.values(CH_PIC_ART).every(a => a.im.complete && a.im.naturalWidth), null, { polling: 50 });
await page.evaluate(() => document.fonts.ready);
const items = await page.evaluate(() => WARD.filter(it => it.slot !== 'card').map(it => [it.id, it.slot, it.name]));
const guestAcc = await page.evaluate(() => Object.keys(PIC_ACC));
const of = slots => items.filter(([, s]) => slots.includes(s)).map(([id, s, name]) => [name, { [s]: id }]);
const hats = of(['hat']), half = Math.ceil(hats.length / 2);
const SHEETS = [
  ['chef-hats-1', 'Chef hats (1 of 2)', hats.slice(0, half), 'stand'],
  ['chef-hats-2', 'Chef hats (2 of 2)', hats.slice(half), 'stand'],
  ['chef-face-blush', 'Face pieces and blush', of(['face', 'blush']), 'stand'],
  ['chef-clips-pins-held', 'Hair clips, pins and things to hold', of(['clip', 'neck', 'held']), 'stand'],
  ['chef-full-looks', 'Full looks (hat, clip, face, pin, held)', [
    ['Crown look', { hat: 'crown', face: 'diamondspecs', neck: 'medal', held: 'balloon', clip: 'pearlclip' }],
    ['Witch look', { hat: 'witch', face: 'pinkspecs', neck: 'bowtie', held: 'lollipop', clip: 'starclip' }],
    ['Star crown look', { hat: 'starcrown', face: 'monocle', neck: 'platmedal', held: 'goldwhisk', clip: 'cherryclip' }],
    ['Bunny ears look', { hat: 'bunnyband', face: 'shades', neck: 'bowtie', held: 'flowerheld', blush: 'blushLilac' }]], 'stand'],
  ['kitchen-chef-face-1', 'Kitchen chef face, hats (1 of 2)', hats.slice(0, half), 'face'],
  ['kitchen-chef-face-2', 'Kitchen chef face, hats (2 of 2)', hats.slice(half), 'face'],
  ['kitchen-chef-face-other', 'Kitchen chef face, face pieces, clips and pins', of(['face', 'clip', 'neck', 'blush']), 'face'],
  ['guests', 'Guests: accessories on every animal and mood', [['(none)', { acc: 'none' }], ...guestAcc.map(a => [a, { acc: a }])], 'guest'],
];
for (const [file, title, rows, mode] of SHEETS) {
  const data = await page.evaluate(SHEET + `(${JSON.stringify(title)}, ${JSON.stringify(rows)}, ${JSON.stringify(mode)})`);
  await writeFile(join(out, file + '.jpg'), Buffer.from(data.split(',')[1], 'base64'));
  console.log('wrote', file);
}
// Box check: every standing chef (every hat, clip, face piece, blush, pin and held item, and the full looks, on all ten
// animals) drawn by drawChefIn into boxes the size of the sheet's cells, the chef card and the wardrobe preview, on a clear
// canvas with room around the box; any drawn pixel outside the box fails (Dec 17: tall hats left the box on the hedgehog).
const outside = await page.evaluate(`((rows) => {
  const kinds = KINDS.map(k => k.kind), boxes = [[130, 190], [176, 248], [240, 300], [120, 120]], k = 2, m = 60, bad = [];
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const rs = RS, sn = screenName; RS = k; screenName = '__fit'; spriteCache.clear(); S().reduceMotion = true; T = 10;
  for (const [bw, bh] of boxes) {
    c.width = (bw + 2 * m) * k; c.height = (bh + 2 * m) * k;
    for (const [label, patch] of rows) for (const kind of kinds) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      withCtx(g, () => { g.scale(k, k); drawChefIn({ ...lookOf({ kind }), ...patch }, m, m, bw, bh); });
      const D = g.getImageData(0, 0, c.width, c.height).data, x0 = m * k - 1, y0 = m * k - 1, x1 = (m + bw) * k + 1, y1 = (m + bh) * k + 1; let n = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if ((x < x0 || x >= x1 || y < y0 || y >= y1) && D[(y * c.width + x) * 4 + 3] > 24) n++;
      if (n) bad.push(kind + ' ' + label + ' in ' + bw + 'x' + bh + ': ' + n + ' px outside');
    }
  }
  RS = rs; screenName = sn; spriteCache.clear();
  return bad;
})(${JSON.stringify([...items.filter(([, s]) => s !== 'card').map(([id, s, name]) => [name, { [s]: id }]), ...SHEETS.find(q => q[0] === 'chef-full-looks')[2]])})`);
console.log('box check:', outside.length ? outside.length + ' outside\n  ' + outside.join('\n  ') : 'every standing chef inside its box');
await browser.close();
console.log('page errors', JSON.stringify(errors));
process.exit(errors.length || outside.length ? 1 : 0);
