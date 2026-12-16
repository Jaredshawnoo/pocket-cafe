// every Café Town dish at each build step. usage: node tdish.mjs <html> <out.png> [scale]
import { chromium } from 'playwright';
const [,, html, out, sc = '1'] = process.argv;
const b = await chromium.launch(); const errs = [];
const pg = await b.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });
await pg.addInitScript(() => { window.requestAnimationFrame = () => 0; });
pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file://' + html); await pg.waitForFunction(() => Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
await pg.evaluate((sc) => {
  const c = document.createElement('canvas'); c.width = 2000; c.height = 2000; c.style = 'position:fixed;left:0;top:0;width:1000px;height:1000px;z-index:99;background:#fff8f0'; document.body.appendChild(c);
  const g = c.getContext('2d'); g.scale(2, 2);
  withCtx(g, () => {
    for (let r = 0; r < 8; r++) {
      const id = districtId(r), G = SHOPS[id]; startAny(id, 9);
      const ch = G.choices.map(x => x.id), tp = G.tops.map(x => x.id);
      const steps = [{ k: 'g', tops: [] }, { k: 'g', choice: ch[0], tops: [] }, { k: 'g', choice: ch[1], tops: tp.slice(0, 1) }, { k: 'g', choice: ch[2], tops: tp.slice(0, 3) }, { k: 'g', choice: ch[0], tops: tp.slice(0, 5) }, { k: 'g', choice: ch[1], tops: tp.slice(1, 4), cooked: true }, { k: 'g', choice: ch[2], tops: tp.slice(0, 5), cooked: true }];
      ctx.fillStyle = INK; ctx.font = '13px sans-serif'; ctx.fillText(G.name + ' (' + G.mode + ')', 6, 20 + r * 122);
      steps.forEach((o, i) => { ctx.save(); ctx.translate(90 + i * 130, 78 + r * 122); ctx.scale(+sc, +sc); try { G.draw(o, 0, 30, 1); } catch (e) { ctx.fillText('ERR ' + e.message, -40, 0); } ctx.restore(); });
    }
  });
}, sc);
await pg.screenshot({ path: out }); console.log(errs); await b.close();
