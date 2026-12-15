// Plays a real shift through real pointer input, choosing each tap from the game's own hint.
// usage: node shift.mjs <html> <shop> <w> <h> <touch|mouse> <seconds> [left]
import { chromium } from 'playwright';
const [,, html, shop, w, h, how, secs, left] = process.argv;
const b = await chromium.launch(); const touch = how === 'touch';
const pg = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: touch });
await pg.addInitScript(() => { Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file://' + html); await pg.waitForTimeout(700);
await pg.evaluate(([s, l]) => { wnShow = false; S().leftHand = !!l; save.mode = 'normal'; Object.keys(SHOPS).forEach(k => save.open[k] = true); save.up.drinkSlot = 1; save.up.ovenSlot = 1; startAny(s, 12); go('play'); }, [shop, left]);
await pg.waitForTimeout(1200);
const tapAt = async (x, y) => { if (touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); };
const drag = async (a, c) => { await pg.mouse.move(a.x, a.y); await pg.mouse.down(); for (let i = 1; i <= 8; i++) { await pg.mouse.move(a.x + (c.x - a.x) * i / 8, a.y + (c.y - a.y) * i / 8); await pg.waitForTimeout(16); } await pg.mouse.up(); };
let taps = 0, drags = 0, miss = 0; const t0 = Date.now();
// intro card: tap Go
const go = await pg.evaluate(() => toScreen(500, 466)); await tapAt(go.x, go.y); await pg.waitForTimeout(500);
while (Date.now() - t0 < secs * 1000) {
  const st = await pg.evaluate(() => { if (!P || P.result) return { end: true }; if (P.intro) return { intro: toScreen(500, 466) };
    const sg = hintRing(); if (!sg) return {}; const s = toScreen(sg.x, sg.y);
    // a finished dish: also give the customer spot it should go to (for a drag)
    let to = null; if (sg.id && sg.id.startsWith('tray')) { const c = P.slots.find(c => c && c.state === 'wait'); if (c) to = toScreen(c.x, c.y - 40); }
    return { x: s.x, y: s.y, id: sg.id || '', to, before: P.served }; });
  if (st.end) break;
  if (st.intro) { await tapAt(st.intro.x, st.intro.y); await pg.waitForTimeout(400); continue; }
  if (st.x == null) { await pg.waitForTimeout(250); continue; }
  await tapAt(st.x, st.y); taps++; await pg.waitForTimeout(180);
  if (st.to) { const same = await pg.evaluate(id => { const s = hintRing(); return s && s.id === id; }, st.id); if (same) { await drag({ x: st.x, y: st.y }, st.to); drags++; await pg.waitForTimeout(200); } }
}
const r = await pg.evaluate(() => P ? { served: P.served, lost: P.lost, coins: P.coins, result: !!P.result } : {});
console.log(`${shop} ${w}x${h} ${how}${left ? ' left-hand' : ''}: ${taps} taps, ${drags} drags, served ${r.served}, lost ${r.lost}, ended ${r.result}, errors ${JSON.stringify(errs)}`);
await b.close();
