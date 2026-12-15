// close-ups of cooking states. usage: node zoom.mjs <html> <out-prefix>
import { chromium } from 'playwright';
const [,, html, out] = process.argv;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
await pg.goto('file://' + html); await pg.waitForTimeout(900);
const errs = []; pg.on('pageerror', e => errs.push(e.message));
for (const s of ['bakery', 'burger', 'taco', 'pizza', 'pasta']) {
  await pg.evaluate(s => { wnShow = false; save.mode = 'normal'; Object.keys(SHOPS).forEach(k => save.open[k] = true); save.up.ovenSlot = 1; save.up.drinkSlot = 1; trans = null; P = null; screenName = 'title'; startAny(s, 14); go('play'); }, s);
  await pg.waitForTimeout(1000);
  await pg.evaluate(s => { P.intro = false; P.nextSpawn = 1e9; P.slots = P.slots.map(() => null);
    if (s === 'bakery') { P.oven = P.oven.map((o, i) => ({ what: ['cup', 'cookie', 'cup'][i % 3], st: ['bake', 'done', 'burnt'][i % 3], t: 0.5 }));
      P.trays = P.trays.map((_, i) => [{ k: 'cup', frost: 'straw', tiers: 1 }, { k: 'cup', frost: 'straw', tiers: 2 }, { k: 'cup', frost: 'straw', tiers: 3 }, { k: 'cup', frost: 'choc', tf: ['choc', 'vanilla', 'straw'], tiers: 3, spr: true, cherry: true }, { k: 'batter', fill: 2 }][i % 5]); }
    else { const g = SHOPS[s], c = g.choices.map(x => x.id), t = g.tops.map(x => x.id);
      P.oven = P.oven.map((o, i) => g.cooker === 'oven' ? { what: 'g', item: { k: 'g', choice: c[i % 3], tops: t.slice(0, 2 + i) }, st: ['bake', 'done', 'burnt'][i % 3], t: 0.5 } : g.cooker !== 'grill' ? { what: 'base', st: ['bake', 'done', 'burnt'][i % 3], t: 0.5 } : { what: 'fill', id: c[i % 3], st: ['bake', 'done', 'burnt'][i % 3], t: 0.5 });
      P.trays = P.trays.map((_, i) => ({ k: 'g', choice: i ? c[i % 3] : null, tops: t.slice(0, i), cooked: i > 0 })); }
  }, s);
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: `${out}_${s}.png`, clip: { x: 0, y: 380, width: 420, height: 400 } });
}
console.log(errs); await b.close();
