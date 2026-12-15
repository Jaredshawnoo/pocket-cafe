// draws every kitchen tap area (and the cooker's slot columns) over the busy pizza kitchen. usage: node zones.mjs <html> <out> <w> <h>
import { chromium } from 'playwright';
const [,, html, out, w, h] = process.argv;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
await pg.goto('file://' + html); await pg.waitForTimeout(800);
await pg.evaluate(() => { wnShow = false; Object.keys(SHOPS).forEach(k => save.open[k] = true); save.up.ovenSlot = 1; save.up.drinkSlot = 1; startAny('pizza', 14); trans = null; screenName = 'play'; P.intro = false; P.nextSpawn = 1e9; initSides && initSides(); });
await pg.waitForTimeout(600);
await pg.evaluate(() => { const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:9;pointer-events:none`; document.body.appendChild(c); const g = c.getContext('2d'); g.scale(2, 2);
  const T = screens.play.targets(), L = CL(), n = P.oven.length;
  T.forEach((t, i) => { const x = OX + (t.x - t.w / 2) * SC, y = OY + (t.y - t.h / 2) * SC; g.fillStyle = `hsla(${i * 47 % 360},90%,55%,.28)`; g.fillRect(x, y, t.w * SC, t.h * SC); g.strokeStyle = '#222'; g.lineWidth = 1; g.strokeRect(x, y, t.w * SC, t.h * SC); });
  const ow = typeof hitCookerSlot === 'function' && hitCookerSlot.toString().includes('Math.floor') ? 192 * L.KX : 0;
  for (let i = 0; i < n; i++) { let x0, x1; if (ow) { x0 = L.oven.x - ow / 2 + i * ow / n; x1 = x0 + ow / n; } else { const s = ovenSlotPos(L, i, n); x0 = s.x - s.width / 2; x1 = s.x + s.width / 2; }
    const sy = ovenSlotPos(L, i, n).y, y0 = ow ? L.oven.y - 112 : sy - 68, y1 = ow ? L.oven.y + 112 : sy + 18;
    g.strokeStyle = '#d0006f'; g.lineWidth = 2.5; g.setLineDash([5, 3]); g.strokeRect(OX + x0 * SC, OY + y0 * SC, (x1 - x0) * SC, (y1 - y0) * SC); g.setLineDash([]);
    g.fillStyle = '#d0006f'; g.font = 'bold 12px sans-serif'; g.fillText(`slot ${i + 1}: ${((x1 - x0) * SC).toFixed(0)}px`, OX + x0 * SC + 2, OY + y0 * SC - 3 + i * 13); } });
await pg.waitForTimeout(200); await pg.screenshot({ path: out }); await b.close();
