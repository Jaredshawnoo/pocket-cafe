// node tools/test/advent.mjs index.html
// Advent calendar: shown in December with the Christmas look (and in Kids mode), hidden when a parent picks
// another season or switches it off. One door a day; missed doors stay open until New Year, future ones
// don't open. +20 a door, +50 every fifth, +100 and a sticker on the 25th, a sticker for all 25. Kept after
// a reload, fresh the next December. Cookies are gingerbread in the Christmas look, with matching names.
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
  await page.waitForFunction(() => typeof advOpen === 'function');
  const a = await page.evaluate(() => {
    const fails = [], check = (ok, msg) => { if (!ok) fails.push(msg); };
    const at = (m, d, y = 2026) => { advDate = () => new Date(y, m, d, 12); };
    wnShow = false; S().holiday = 'auto'; save.advent = null;
    STICKERS.forEach(q => { if (!['xmas_day', 'advent_all'].includes(q.id)) save.stickers[q.id] = true; });
    delete save.stickers.xmas_day; delete save.stickers.advent_all;
    // November: nothing. Note season() reads the real clock, so pin the Christmas look for the dates below
    at(10, 30); check(!adventOn(), 'no calendar in November');
    S().holiday = 'xmas'; at(11, 17);
    check(adventOn() && advReady(), 'calendar on in December, a door waiting');
    // the present on the title screen opens it
    screenName = 'title'; const p = advSpot(); check(screens.title.down({ s: { x: p.x, y: p.y } }) === true, 'tapping the present is caught');
    wnShow = true; wnT = 0; const tn = timers.length; screens.title.down({ s: { x: p.x, y: p.y - 6 } });
    check(wnShow && timers.length === tn, 'What\'s new card comes first'); wnShow = false;
    screenName = 'advent'; screens.advent.enter();
    // a future door stays shut; past and today's doors open
    let c0 = save.coins; screens.advent.down({ s: advPos(20) });
    check(!advState().open.includes(20) && save.coins === c0, 'door 20 stays shut on Dec 17');
    screens.advent.down({ s: advPos(3) }); check(advState().open.includes(3) && save.coins - c0 === 20, 'missed door 3 opens: +20');
    c0 = save.coins; screens.advent.down({ s: advPos(3) }); check(save.coins === c0 && advState().open.length === 1, 'an open door pays once');
    c0 = save.coins; screens.advent.down({ s: advPos(15) }); check(save.coins - c0 === 50, 'every fifth door: +50');
    c0 = save.coins; screens.advent.down({ s: advPos(17) }); check(save.coins - c0 === 20, 'today\'s door: +20');
    // doors sit apart: every door is tapped where it's drawn, and taps don't reach a neighbour
    for (let d = 1; d < 25; d++) { const q = advPos(d), r = advPos(d + 1); if (Math.abs(q.x - r.x) < 98 && Math.abs(q.y - r.y) < 100) check(false, 'doors overlap: ' + d); }
    // Christmas Day: door 25 gives +100 and the sticker (+10)
    at(11, 25); c0 = save.coins; advOpen(25);
    check(save.coins - c0 === 110 && !!save.stickers.xmas_day, 'door 25: +100 and the Merry Christmas sticker');
    // after Christmas, missed doors still open; all 25 gives the second sticker
    at(11, 29); for (let d = 1; d <= 25; d++) if (advCanOpen(d)) advOpen(d);
    check(advState().open.length === 25 && !!save.stickers.advent_all && !advReady(), 'all 25 opened, Advent calendar sticker');
    const total = save.advent.open.reduce((s, d) => s + advGift(d), 0); check(total === 700, 'calendar pays 700 in all: ' + total);
    // parents decide: another season or off hides it; Kids mode keeps it
    S().holiday = 'off'; check(!adventOn() && cookieName() === 'Chocolate chip cookie', 'season off: no calendar, chocolate chip cookies');
    S().holiday = 'halloween'; check(!adventOn(), 'Halloween look: no calendar');
    S().holiday = 'xmas'; check(cookieName() === 'Gingerbread cookie' && NEW_INFO.cookie === 'Gingerbread cookies', 'gingerbread names');
    const kid = PROF.list[PROF.cur]; kid.kids = true; check(adventOn(), 'Kids mode has the calendar'); kid.kids = false;
    persist();
    return { fails, open: save.advent.open.length };
  });
  assert.deepEqual(a.fails, []);
  // kept across a reload, fresh next December
  await page.reload();
  await page.waitForFunction(() => typeof advOpen === 'function');
  const b = await page.evaluate(() => { advDate = () => new Date(2026, 11, 30, 12); const n = advState().open.length;
    advDate = () => new Date(2027, 11, 2, 12); return [n, advState().open.length]; });
  assert.deepEqual(b, [25, 0]);
  assert.deepEqual(errors, []);
  console.log('Advent calendar passed: December only, parents\' season choice, future doors shut, missed doors open, +20/+50/+100 (700 in all), two stickers, kept after reload, fresh next year, gingerbread names');
} finally { await browser.close(); }
