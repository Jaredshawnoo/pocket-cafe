// node tools/test/taco.mjs [index.html] [taco_play.png]
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const [html, out] = process.argv.slice(2);
const b = await chromium.launch(); const errs = [];
const pg = await b.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
await pg.addInitScript(() => Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }));
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(html ? pathToFileURL(html).href : new URL('../../index.html', import.meta.url).href); await pg.waitForTimeout(800);
await pg.evaluate(async () => {
  await Promise.all(Object.keys(ART).filter(n => /^(tc_|pc_)/.test(n)).map(n => ART[n].im.decode()));
  const c = document.createElement('canvas'); c.width = 124; c.height = 96;
  const g = c.getContext('2d', { willReadFrequently: true });
  const render = (choice, tops) => {
    g.clearRect(0, 0, c.width, c.height);
    withCtx(g, () => SHOPS.taco.draw({ choice, tops }, 62, 86, 1));
    return new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer);
  };
  const ids = SHOPS.taco.tops.map(t => t.id);
  for (const { id: choice } of SHOPS.taco.choices) {
    const images = [];
    for (let mask = 0; mask < 1 << ids.length; mask++) {
      const tops = ids.filter((_, i) => mask & (1 << i));
      const image = images[mask] = render(choice, tops);
      const reverse = render(choice, [...tops].reverse());
      if (image.some((v, j) => v !== reverse[j])) throw Error('Tap order changed ' + choice + ' ' + tops);
      for (let i = 0; i < ids.length; i++) {
        if (!(mask & (1 << i))) continue;
        const without = images[mask ^ (1 << i)];
        const visible = image.reduce((count, v, j) => count + (v !== without[j]), 0);
        if (visible < 120) throw Error(ids[i] + ' obscured on ' + choice + ' ' + tops + ' (' + visible + ' pixels)');
      }
    }
  }
});
await pg.evaluate(() => { wnShow = false; save.open.taco = true; trans = null; screenName = 'title'; startAny('taco', 11); go('play'); });
await pg.waitForTimeout(1200);
await pg.evaluate(() => { P.intro = false; const g = P.g, c = g.choices.map(x => x.id), t = g.tops.map(x => x.id);
  P.trays = P.trays.map((_, i) => [{ k: 'g', tops: [] }, { k: 'g', choice: c[0], tops: [] }, { k: 'g', choice: c[1], tops: t.slice(0, 2) }, { k: 'g', choice: c[2], tops: t.slice(0, 4) }, { k: 'g', choice: c[0], tops: [t[2], t[4]] }][i % 5]);
  for (let i = 0; i < 3; i++) spawnCustomer(); });
await pg.waitForTimeout(3500); await pg.evaluate(() => { stickerToasts.length = 0; });
await pg.screenshot({ path: out || 'taco_play.png' });
await b.close();
if (errs.length) throw Error(errs.join('\n'));
console.log('Taco combinations and tap order passed');
