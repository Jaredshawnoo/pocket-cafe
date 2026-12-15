import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[568, 320], [844, 390], [1024, 768], [1920, 1080]]) {
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.goto('file:///home/claude/pocket-cafe/index.html'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { wnShow = false; const out = [];
    for (const s of ['bakery', 'pizza', 'taco', 'pasta', 'burger']) { Object.keys(SHOPS).forEach(k => save.open[k] = true); startAny(s, 14); go('play'); P.intro = false;
      const L = CL(); const mk = n => ({ items: Array.from({ length: n }, (_, i) => (i < n - 1 ? (P.g ? { t: 'main' } : { t: 'cup' }) : { t: 'juice' })) });
      P.slots = L.spots.map((sp, i) => ({ ...mk(3), x: sp.x, y: sp.y, slot: i, state: 'wait' })); const bs = P.slots.map(bubbleLayout);
      for (let i = 0; i + 1 < bs.length; i++) { const gap = (bs[i + 1].bx - bs[i + 1].w / 2) - (bs[i].bx + bs[i].w / 2); out.push(s + ' gap' + i + '=' + gap.toFixed(0)); }
      out.push(s + ' leftEdge=' + (bs[0].bx - bs[0].w / 2 - VX0).toFixed(0) + ' rightEdge=' + (VX1 - bs[2].bx - bs[2].w / 2).toFixed(0)); }
    return out.join(' '); });
  console.log(w, r); await pg.close();
}
await b.close();
