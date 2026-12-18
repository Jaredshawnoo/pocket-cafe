// node tools/test/paint-grid.mjs <html> <out.jpg> [cols=toque,beanie,...] [cell=200]
// One overview of the painted wardrobe: a row per animal, a column per look, drawn by the game's own drawChefIn.
// For the review habit in STYLE-GUIDE.md ("Wear reference"): every animal with the same pieces side by side.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
const [src = 'index.html', out = 'paint-grid.jpg', colsArg, cellArg = '200'] = process.argv.slice(2);
const COLS = (colsArg || 'nohat,toque,beanie,santa,sunhat,witch,crown,headband,hearts,bunnyband,glasses,shades,monocle,starcheek,whisk,balloon,medal,cherryclip,LOOK').split(',');
const browser = await chromium.launch(), errors = [];
const page = await browser.newPage({ viewport: { width: 932, height: 430 } });
page.on('pageerror', e => errors.push(e.message));
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
await page.goto(pathToFileURL(resolve(src)).href);
await page.waitForFunction(() => typeof drawChefIn === 'function' && Object.keys(ART).every(n => artOK(n))
  && Object.values(CH_PIC_ART).every(a => a.im.complete && a.im.naturalWidth) && Object.values(PAINT_ART).every(a => paintReady(a.im))
  && Object.values(PAINT_LAY).every(l => [...l.ears, l.paw].every(q => !q || paintReady(q.im) && (!q.hole || paintReady(q.hole)))), null, { polling: 50 });
await page.evaluate(() => document.fonts.ready);
const data = await page.evaluate(([cols, cw]) => {
  const kinds = ['bear', 'bunny', 'cat', 'chick', 'cloud', 'fox', 'frog', 'hedgehog', 'panda', 'penguin'], ch = cw * 1.25, lw = 90, top = 40, k = 1.5;
  const W0 = lw + cols.length * cw, H0 = top + kinds.length * ch;
  const c = document.createElement('canvas'); c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS, sn = screenName; RS = k; screenName = '__wear'; spriteCache.clear(); S().reduceMotion = true; T = 10;
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    cols.forEach((id, i) => txt(id === 'LOOK' ? 'full look' : WARD_BY[id]?.name || id, lw + i * cw + cw / 2, 24, 13, '#6a4a3a', 'center', 700));
    kinds.forEach((kind, r) => {
      txt(kind, 8, top + r * ch + ch / 2, 15, '#6a4a3a', 'left', 700);
      cols.forEach((id, i) => {
        const x0 = lw + i * cw, y0 = top + r * ch;
        rr(x0 + 3, y0 + 3, cw - 6, ch - 6, 10); fs((i + r) % 2 ? '#ffe7d6' : '#fff8f0', 1, '#ecd0bc');
        const it = WARD_BY[id], L = { ...lookOf({ kind }), hat: 'nohat', ...(id === 'LOOK' ? { hat: 'crown', face: 'glasses', neck: 'bowtie', held: 'whisk', clip: 'starclip' } : it ? { [it.slot]: id } : {}) };
        drawChefIn(L, x0 + 8, y0 + 8, cw - 16, ch - 16);
      });
    });
  });
  RS = rs; screenName = sn; spriteCache.clear();
  return c.toDataURL('image/jpeg', 0.85);
}, [COLS, +cellArg]);
await writeFile(out, Buffer.from(data.split(',')[1], 'base64'));
await browser.close();
console.log('wrote', out, 'page errors', JSON.stringify(errors));
process.exit(errors.length ? 1 : 0);
