// Cooker load and slot pickup check with real taps and drags. usage: node cook.mjs <html> <label> <w> <h> [left] [notch]
import { chromium } from 'playwright';
const [,, html, label, w, h, left, notch] = process.argv;
const b = await chromium.launch(); const touch = true;
const pg = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true, deviceScaleFactor: 2 });
await pg.addInitScript(() => { Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); let a = 777; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file://' + html); await pg.waitForTimeout(800);
if (notch === 'notch') await pg.evaluate(() => { safeProbe.style.padding = '0px 47px 21px 47px'; resize(); });
const scr = (x, y) => pg.evaluate(([x, y]) => toScreen(x, y), [x, y]);
const tapS = async (x, y) => { const p = await scr(x, y); await pg.touchscreen.tap(p.x, p.y); await pg.waitForTimeout(120); };
const dragS = async (a, c) => { const p = await scr(a.x, a.y), q = await scr(c.x, c.y); await pg.mouse.move(p.x, p.y); await pg.mouse.down(); for (let i = 1; i <= 10; i++) { await pg.mouse.move(p.x + (q.x - p.x) * i / 10, p.y + (q.y - p.y) * i / 10); await pg.waitForTimeout(16); } await pg.waitForTimeout(80); await pg.mouse.up(); await pg.waitForTimeout(120); };
const st = () => pg.evaluate(() => ({ oven: P.oven.map(o => o ? `${o.st}:${o.what}${o.id ? '/' + o.id : ''}${o.item ? '/' + o.item.choice : ''}` : '-'), trays: P.trays.map(p => p ? (p.k === 'g' ? `g:${p.choice || '-'}${p.cooked ? '+c' : ''}${p.arriving ? '*' : ''}` : p.k + (p.arriving ? '*' : '')) : '-'), sel: P.sel }));
const cookAll = () => pg.evaluate(() => P.oven.forEach(o => { if (o && o.st === 'bake') o.t = P.bakeTime - 0.05; }));
const slot = i => pg.evaluate(i => { const s = ovenSlotPos(CL(), i, P.oven.length); return { x: s.x, y: s.y - 20, w: 192 * CL().KX / P.oven.length * SC, k: s.k }; }, i);
const out = [];
const log = (shop, step, ok, detail) => out.push(`${ok ? 'PASS' : 'FAIL'} ${label} ${shop}: ${step}${detail ? ' (' + detail + ')' : ''}`);
for (const shop of ['bakery', 'pizza', 'taco', 'pasta', 'burger']) {
  await pg.evaluate(([s, l]) => { wnShow = false; S().leftHand = !!l; save.mode = 'normal'; Object.keys(SHOPS).forEach(k => save.open[k] = true); save.up.ovenSlot = 1; save.up.drinkSlot = 1; trans = null; P = null; screenName = 'title'; startAny(s, 14); trans = null; screenName = 'play'; P.intro = false; P.nextSpawn = 1e9; P.slots = P.slots.map(() => null); P.trays = P.trays.map(() => null); P.sel = -1; }, [shop, left === 'left']);
  await pg.waitForTimeout(300);
  const n = await pg.evaluate(() => P.oven.length), s0 = await slot(0);
  log(shop, `cooker has ${n} slots, each slot's tap column ${s0.w.toFixed(0)} px wide`, s0.w >= 44, s0.w < 44 ? 'under 44 px' : '');
  const g = await pg.evaluate(() => P.g ? { mode: P.g.mode, ch: P.g.choices.map(c => c.id) } : null);
  // 1. load: tap one, drag one into the LAST slot
  if (!g || g.mode === 'whole') {
    await pg.evaluate(() => { const raw = P.g ? i => ({ k: 'g', choice: P.g.choices[i].id, tops: [], cooked: false }) : i => (i ? { k: 'dough' } : { k: 'batter', fill: 2 }); P.trays[0] = raw(0); P.trays[1] = raw(1); });
    const t0 = await pg.evaluate(() => { const t = CL().trays[0]; return { x: t.x, y: t.y - 10 }; });
    await tapS(t0.x, t0.y); await pg.waitForTimeout(450);
    let s = await st(); log(shop, 'tap a prepared plate: it goes into the first empty slot', s.oven[0].startsWith('bake') && s.trays[0] === '-', s.oven.join(' '));
    const t1 = await pg.evaluate(() => { const t = CL().trays[1]; return { x: t.x, y: t.y - 10 }; }), last = await slot(n - 1);
    await dragS(t1, last); await pg.waitForTimeout(450);
    s = await st(); log(shop, `drag a prepared plate onto slot ${n}: it lands in slot ${n}`, s.oven[n - 1].startsWith('bake') && s.trays[1] === '-', s.oven.join(' '));
  } else if (g.mode === 'fill') {
    const c = await pg.evaluate(() => CLG().choice.map(q => ({ x: q.x, y: q.y })));
    await tapS(c[0].x, c[0].y); await pg.waitForTimeout(150); await tapS(c[1].x, c[1].y); await pg.waitForTimeout(450);
    const s = await st(); log(shop, 'tap two fillings: they go into slots 1 and 2', s.oven[0].includes(g.ch[0]) && s.oven[1].includes(g.ch[1]), s.oven.join(' '));
  } else {
    const bse = await pg.evaluate(() => ({ x: CLG().base.x, y: CLG().base.y }));
    await tapS(bse.x, bse.y); await pg.waitForTimeout(150); await tapS(bse.x, bse.y); await pg.waitForTimeout(450);
    const s = await st(); log(shop, 'tap the pasta box twice: two pots start', s.oven[0].startsWith('bake') && s.oven[1].startsWith('bake'), s.oven.join(' '));
  }
  await cookAll(); await pg.waitForTimeout(250);
  let s = await st(); const doneSlots = s.oven.map((o, i) => o.startsWith('done') ? i : -1).filter(i => i >= 0);
  log(shop, 'cooked portions show as ready', doneSlots.length >= 2, s.oven.join(' '));
  // 2. reserve a plate, then collect the LAST ready portion by tapping its slot
  if (g && g.mode === 'fill') { const bse = await pg.evaluate(() => ({ x: CLG().base.x, y: CLG().base.y })); await tapS(bse.x, bse.y); await pg.waitForTimeout(400); }
  else { const t3 = await pg.evaluate(() => { const t = CL().trays[3]; return { x: t.x, y: t.y - 10 }; }); await pg.evaluate(() => { P.sel = 3; }); }
  const before = await st(), pick = doneSlots[doneSlots.length - 1], other = doneSlots[0], want = before.oven[pick].split(':')[1], keep = before.oven[other];
  const ps = await slot(pick); await tapS(ps.x, ps.y);
  const mid = await st(); // during the flight
  await pg.waitForTimeout(500); s = await st();
  const landed = before.sel, tray = s.trays[landed] || '';
  log(shop, `tap ready slot ${pick + 1}: that slot empties and the other ready one stays`, s.oven[pick] === '-' && s.oven[other] === keep, `${before.oven.join(' ')} -> ${s.oven.join(' ')}`);
  const right = !g ? tray.startsWith(want === 'cookie' ? 'cookie' : 'cup') : tray.startsWith('g:') && (g.mode !== 'fill' ? true : tray.includes(want.split('/')[1]));
  log(shop, `the right portion lands on the reserved plate ${landed + 1}`, landed >= 0 && right, `plates ${before.trays.join(' ')} -> ${s.trays.join(' ')}, sel ${before.sel}->${s.sel}`);
  log(shop, 'plate stays reserved while the food is flying', (mid.trays[landed] || '').includes('*') || (mid.trays[landed] || '') !== '-', `mid-flight plates ${mid.trays.join(' ')}`);
  // 3. a second pickup straight after must not take the same plate
  await cookAll(); await pg.waitForTimeout(200); const s2 = await st(); const nxt = s2.oven.findIndex(o => o.startsWith('done'));
  if (nxt >= 0) { const q = await slot(nxt); await tapS(q.x, q.y); await pg.waitForTimeout(500); const s3 = await st();
    log(shop, 'a second pickup goes to a different plate', s3.trays[landed] === s.trays[landed] && s3.trays.filter(t => t !== '-').length > s.trays.filter(t => t !== '-').length, `${s.trays.join(' ')} -> ${s3.trays.join(' ')}`); }
  await pg.screenshot({ path: `/home/claude/rev/out/cook_${label}_${shop}.png` });
}
console.log(out.join('\n')); console.log('errors', JSON.stringify(errs)); await b.close();
