// node tools/test/daily.mjs index.html
// Dish of the day: one open shop and a flavour the chef already has, kept all day (and across a reload);
// customers there ask for it more often; each one banks +3 coins (DAILY_EACH) outside the level's score; five in a day
// pays +15 more; the sticker after five such days. Never in challenges, practice, friends' codes or battles.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
  await page.goto(url);
  await page.waitForFunction(() => typeof dailyToday === 'function');
  const a = await page.evaluate(() => {
    const fails = [], check = (ok, msg) => { if (!ok) fails.push(msg); };
    wnShow = false; save.mode = 'normal';
    STICKERS.forEach(q => { if (q.id !== 'daily_chef') save.stickers[q.id] = true; }); // first-serve stickers pay coins of their own
    // a new chef only has the bakery and strawberry frosting
    let d = dailyToday();
    check(d.shop === 'bakery' && d.flavor === 'straw', 'new chef: strawberry cupcakes in the bakery, got ' + JSON.stringify(d));
    // open the first five shops with some progress, then pick again on a new day
    SHOP_LIST.forEach(s => { save.open[s] = true; for (let i = 0; i < 6; i++) levelsOf(s)[i] = 3; });
    const shops = new Set();
    for (let k = 0; k < 40; k++) {
      d = dailyPick(dayNum() + k);
      check(dailyShopOpen(d.shop) && dailyFlavours(d.shop).includes(d.flavor), 'pick is an open shop and a flavour the chef has');
      shops.add(d.shop);
    }
    check(shops.size >= 4, 'specials move around the shops: ' + [...shops].join());
    // a Kids chef never gets a Food Street kitchen, which Kids mode hides
    { const kid = PROF.list[PROF.cur], was = kid.kids, vil = save.village;
      save.village = { ...(vil || {}), buildings: {} }; TOWN_IDS.forEach(id => { save.village.buildings[SHOPS[id].index + 5] = 1; levelsOf(id)[0] = 3; });
      let town = 0; for (let k = 0; k < 40; k++) if (SHOPS[dailyPick(dayNum() + k).shop]?.district) town++;
      check(town > 0, 'grown-up chefs get Food Street specials once a kitchen is open');
      kid.kids = true;
      for (let k = 0; k < 40; k++) check(!SHOPS[dailyPick(dayNum() + k).shop]?.district, 'Kids special stays in the first five shops');
      kid.kids = was; save.village = vil; TOWN_IDS.forEach(id => delete levelsOf(id)[0]); }
    // today's special, kept all day
    save.daily = null; d = dailyToday(); const again = dailyToday();
    check(d.shop === again.shop && d.flavor === again.flavor, 'same special all day');
    // a level in today's shop: about 4 in 10 customers want it
    let want = 0, all = 0;
    for (let lvl = 3; lvl < 6; lvl++) {
      trans = null; startAny(d.shop, lvl); check(!!P.daily, 'special is on in a normal level');
      const key = d.bakery ? 'frost' : 'choice';
      P.queue.forEach(c => { all++; if (c.daily) want++; if (c.daily) check(c.items.some(x => x[key] === d.flavor), 'starred customers want the special'); });
    }
    check(want / all >= 0.3 && want / all <= 0.8, 'about 4 in 10 want the special: ' + want + '/' + all);
    // serving pays DAILY_EACH per special dish straight into the coin jar, not into the level's score
    trans = null; startAny(d.shop, 4); P.intro = false; screenName = 'play';
    const key = d.bakery ? 'frost' : 'choice';
    const c = P.queue.find(x => x.daily); const n = c.items.filter(x => x[key] === d.flavor).length;
    Object.assign(c, { x: 500, y: 300, state: 'wait', pat: 30, patMax: 30, t: 1, sq: new Spring(1), arr: 0 });
    const jar = save.coins, lvlBefore = P.coins; payCustomer(c);
    check(save.coins - jar === DAILY_EACH * n, 'coin jar +' + DAILY_EACH + ' per special dish: ' + (save.coins - jar));
    check(P.daily.coins === DAILY_EACH * n, 'level keeps its own score apart');
    const paidLevel = P.coins - lvlBefore;
    // the same customer without the star pays the level the same
    c.daily = false; const lvl2 = P.coins; P.lastPay = -99; payCustomer(c);
    check(Math.abs((P.coins - lvl2) - paidLevel) <= paidLevel * 0.6, 'level score is not raised by the special');
    // five in a day finishes it: +15, one day counted; the fifth day gives the sticker
    const st = dailyState(); st.n = DAILY_GOAL - 1; st.done = false; st.days = DAILY_DAYS - 1; delete save.stickers.daily_chef;
    c.daily = true; const before = save.coins; payCustomer(c);
    check(save.stickers.daily_chef && st.done && st.days === DAILY_DAYS && save.coins - before === DAILY_EACH * n + DAILY_DONE + 10, 'done today: +' + DAILY_DONE + ', a day counted, sticker (+10)');
    check(!!save.stickers.daily_chef, 'sticker after five days');
    // a new day starts fresh but keeps the days
    st.day = dayNum() - 1; const fresh = dailyState();
    check(fresh.n === 0 && !fresh.done && fresh.days === DAILY_DAYS, 'new day: fresh count, days kept');
    // never in challenges, practice, friends' codes or battles
    d = dailyToday();
    trans = null; startAny(d.shop, 4); P.practice = true; dailyMark();
    BEAT = { mode: 'normal', target: 100 }; startAny(d.shop, 4); check(!P.daily, 'not in a friend\'s code run'); BEAT = null;
    chalBoot = true; KIT_BOOT = clashKit(d.shop, save, true); startAny(d.shop, 7); KIT_BOOT = null; chalBoot = false; check(!P.daily, 'not in a clash kitchen');
    P = null; save.daily.shop = d.shop; save.daily.flavor = d.flavor; persist();
    return { fails, special: d };
  });
  assert.deepEqual(a.fails, []);
  // kept across a reload
  await page.reload();
  await page.waitForFunction(() => typeof dailyToday === 'function');
  const b = await page.evaluate(() => dailyToday());
  assert.equal(b.shop, a.special.shop); assert.equal(b.flavor, a.special.flavor);
  assert.deepEqual(errors, []);
  console.log(`Dish of the day passed: open shop and known flavour, same all day and after reload, ~4 in 10 customers, +3 each outside the score, +15 at five, sticker after five days, not in codes or clashes`);
} finally { await browser.close(); }
