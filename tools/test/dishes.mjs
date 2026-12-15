// close-ups of every dish at each build step, all shops. usage: node dishes.mjs <html> <out.png>
import { chromium } from 'playwright';
const [,, html, out] = process.argv;
const b = await chromium.launch(); const errs = [];
const pg = await b.newPage({ viewport: { width: 1000, height: 625 }, deviceScaleFactor: 2 });
await pg.addInitScript(() => Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }));
pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file://' + html); await pg.waitForTimeout(800);
await pg.evaluate(() => {
  wnShow = false; Object.keys(SHOPS).forEach(k => save.open[k] = true);
  const c = document.createElement('canvas'); c.width = 2000; c.height = 1250; c.style = 'position:fixed;left:0;top:0;width:1000px;height:625px;z-index:99;background:#fff8f0'; document.body.appendChild(c);
  const g = c.getContext('2d'); g.scale(2, 2);
  withCtx(g, () => {
    const rows = [];
    for (const s of ['pizza', 'taco', 'pasta', 'burger']) {
      startAny(s, 11); const G = SHOPS[s], ch = G.choices.map(x => x.id), tp = G.tops.map(x => x.id);
      const steps = [{ k: 'g', tops: [] }, { k: 'g', choice: ch[0], tops: [] }, { k: 'g', choice: ch[1], tops: tp.slice(0, 1) }, { k: 'g', choice: ch[2], tops: tp.slice(0, 3) }, { k: 'g', choice: ch[0], tops: tp.slice(0, 5) }, { k: 'g', choice: ch[1], tops: tp.slice(1, 4), cooked: true }];
      rows.push([s, steps.map(o => () => G.draw(o, 0, 30, 1))]);
    }
    startAny('bakery', 11);
    rows.push(['bakery', [() => drawCupcake({ state: 'raw' }, 0, 0, 1), () => drawCupcake({ state: 'baked' }, 0, 0, 1), () => drawCupcake({ state: 'baked', frost: 'straw', tiers: 1 }, 0, 0, 1), () => drawCupcake({ state: 'baked', frost: 'choc', tiers: 2 }, 0, 0, 1), () => drawCupcake({ state: 'baked', frost: 'vanilla', tiers: 3, spr: true, cherry: true }, 0, 0, 1), () => drawCookie(0, 10, 1.2)]]);
    rows.forEach(([n, fs], r) => { ctx.fillStyle = INK; ctx.font = '16px sans-serif'; ctx.fillText(n, 8, 60 + r * 120); fs.forEach((f, i) => { ctx.save(); ctx.translate(150 + i * 140, 60 + r * 120); try { f(); } catch (e) { ctx.fillText('ERR ' + e.message, -40, 0); } ctx.restore(); }); });
  });
});
await pg.waitForTimeout(300); await pg.screenshot({ path: out }); console.log(errs); await b.close();
