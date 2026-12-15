// node tools/test/interruptions.mjs index.html
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(process.argv[2])).href);
  await page.evaluate(async () => {
    const check = (v, msg) => { if (!v) throw Error(msg); };
    const send = (type, pt) => {
      const s = toScreen(pt.x, pt.y);
      cv.dispatchEvent(new PointerEvent('pointer' + type, { pointerId: 7, clientX: s.x, clientY: s.y }));
    };
    for (const action of ['cancel', 'pause', 'resize', 'blur', 'fast', 'direct']) {
      screenName = 'play';
      startFree('bakery');
      trans = null;
      P.trays[0] = { k: 'dough' };
      const slot = ovenSlotPos(CL(), 0, P.oven.length);
      send('down', screen().targets().find(t => t.id === 'tray0'));
      if (action !== 'direct') {
        send('move', action === 'fast' ? { x: 500, y: 180 } : slot);
        check(P.drag, 'Drag did not start');
      }
      if (action === 'pause') P.paused = true;
      if (action === 'resize') resize();
      if (action === 'blur') window.dispatchEvent(new Event('blur'));
      send(action === 'cancel' ? 'cancel' : 'up', slot);
      const load = action === 'fast' || action === 'direct';
      check(!P.drag && !pointers.size && !!P.oven[0] === load && !!P.trays[0] !== load, action);
    }
    for (const shop of SHOP_LIST) for (const left of [false, true]) {
      S().leftHand = left;
      startFree(shop);
      const L = CL(), pt = { x: L.oven.x, y: L.oven.y - 120 };
      check(dropSlot(pt) >= 0 && hitCookerSlot(pt) < 0, shop + ' drag margin');
      check(dropSlot(L.trays[0]) === -1, shop + ' plate');
      P.oven.fill({ st: 'bake' });
      check(dropSlot(pt) === -1, shop + ' full');
    }
    const el = id => document.getElementById(id);
    const code = coins => { save.coins = coins; return saveCodeOf(); };
    const first = code(100), second = code(2);
    save.coins = 30;
    persist();
    const confirm = () => el('loadCode').click();
    el('saveCode').value = first;
    confirm();
    el('saveCode').value = second;
    confirm();
    check(save.coins === 30 && el('codeMsg').textContent.includes('2 coins'), 'Changed code');
    confirm();
    check(save.coins === 2 && loadSave().coins === 2, 'Restore');
    el('saveCode').value = first;
    Storage.prototype.setItem = () => { throw Error('Storage full'); };
    confirm(); confirm();
    check(save.coins === 2 && loadSave().coins === 2 && !el('codeMsg').textContent.includes('restored'), 'Failed restore');
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw Error('Denied'); } } });
    document.execCommand = () => false;
    el('copyCode').click();
    await new Promise(r => setTimeout(r, 0));
    check(el('codeMsg').textContent.includes('Select the code'), 'Failed copy');
  });
  if (errors.length) throw Error(errors.join('\n'));
  console.log('Gesture interruptions, cooker snapping and backup checks passed');
} finally {
  await browser.close();
}
