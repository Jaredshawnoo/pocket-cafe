// Album slideshow: the play button shows every photo big, one after another, oldest first,
// with its name (read aloud in Kids mode) and a giggle from the critter who tasted it.
// Nothing to do but watch; a tap anywhere stops it.
const SHOW_STEP = 3.4;
let albumShow = null;
const showBtn = { x: 150, y: 586 };
function startShow() {
  const list = save.album?.[albumShop] || [];
  if (list.length < 2) return;
  albumBig = -1; albumShow = { i: 0, t: 0, shop: albumShop, n: list.length, end: false };
  sfx.pop(1.3); showSay();
}
function stopShow() { if (!albumShow) return; albumShow = null; Voice.stop(); sfx.pop(0.9); }
function showSay() {
  const s = albumShow, ph = save.album[s.shop][s.i]; if (!ph) return;
  sfx.paper(); later(0.3, () => { if (albumShow === s) Voice.say(albumTitle(s.shop, ph).join(' ')); });
  const who = albumWho(s.shop, ph);
  if (who) later(1.6, () => { if (albumShow === s && save.album[s.shop][s.i] === ph) { albumHop = { photo: ph, t: T }; sfx.giggle(critterPitch(who.kind) * 0.95); } });
}
function showPlayIcon(x, y, k, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  circ(0, 0, 36, glow(0, 0, 36, on ? '#ffe9f0' : '#fff5e7'), 4, '#ac6f51');
  ctx.beginPath(); ctx.moveTo(-9, -15); ctx.lineTo(16, 0); ctx.lineTo(-9, 15); ctx.closePath(); fs('#ff5a7a', 3, '#b02a50');
  ctx.restore();
}
function drawShow() {
  const s = albumShow, list = save.album?.[s.shop] || [], mo = S().reduceMotion;
  ctx.fillStyle = 'rgba(45,22,16,.72)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
  if (s.end) {
    const k = mo ? 1 : easeOut(Math.min(1, s.t / 0.4));
    ctx.save(); ctx.translate(500, 300); ctx.scale(k, k);
    pill(-210, -60, 420, 120, '#fff8ee');
    fittedLabel('The end!', 0, -14, 360, 44, '#ff5a7a');
    fittedLabel(list.length + ' yummy dishes', 0, 30, 360, 22, '#9a7262');
    ctx.restore();
    return;
  }
  const ph = list[s.i]; if (!ph) return;
  const inK = mo ? 1 : easeOut(Math.min(1, s.t / 0.45)), zoom = mo ? 0 : s.t / SHOW_STEP * 0.08;
  // A photo with its name written in the white strip, as on the album page.
  const card = (photo, x, a, k) => {
    const [t1, t2] = albumTitle(s.shop, photo);
    ctx.save(); ctx.translate(x, 300); ctx.rotate(a); ctx.scale(k, k);
    polaroid(s.shop, photo, 0, 0, 1);
    fittedLabel(t1, 0, 63, 146, 18, '#c2456e', 700); fittedLabel(t2, 0, 81, 146, 15, '#9a7262', 700);
    ctx.restore();
  };
  if (!mo && s.i > 0 && s.t < 0.45) {
    // the last photo slides away to the left
    ctx.save(); ctx.globalAlpha *= 1 - inK; card(list[s.i - 1], 500 - inK * 600, s.i % 2 ? 0.03 : -0.03, 2.4); ctx.restore();
  }
  card(ph, 500 + (1 - inK) * 600, s.i % 2 ? -0.03 : 0.03, 2.4 + zoom);
  // how far along: a row of dots, or a count for big albums
  if (list.length <= 16) for (let j = 0; j < list.length; j++) circ(500 + (j - (list.length - 1) / 2) * 18, 32, j === s.i ? 6 : 4, j === s.i ? '#ffd23d' : 'rgba(255,255,255,.5)', 0);
  else fittedLabel((s.i + 1) + ' / ' + list.length, 500, 34, 160, 22, '#ffffff');
  // a stop button where the play button was
  ctx.save(); ctx.translate(showBtn.x, showBtn.y); circ(0, 0, 36, '#fff5e7', 4, '#ac6f51'); rr(-12, -12, 24, 24, 4); fs('#ff5a7a', 3, '#b02a50'); ctx.restore();
}
{
  const A = screens.album, draw = A.draw, update = A.update, up = A.up, tap = A.tap, enter = A.enter;
  A.enter = function () { albumShow = null; return enter.apply(this, arguments); };
  A.update = function (dt) {
    update.apply(this, arguments);
    const s = albumShow; if (!s) return;
    if (screenName !== 'album' || s.shop !== albumShop) { albumShow = null; return; }
    s.t += dt;
    if (s.end) { if (s.t > 2.4) albumShow = null; return; }
    if (s.t > SHOW_STEP) {
      const list = save.album[s.shop] || [];
      if (s.i + 1 < list.length) { s.i++; s.t = 0; showSay(); }
      else { s.end = true; s.t = 0; award('album_show'); sfx.fanfare(); burst(500, 300, 26, { shape: 'star', colors: ['#ffd23d', '#ff7aa0', '#7fd6c2', '#ffffff'], speed: 380, g: 260, size: 12, life: 1.1 }); Voice.say('The end!'); }
    }
  };
  A.draw = function () {
    draw.apply(this, arguments);
    const list = save.album?.[albumShop] || [];
    if (!albumShow && albumBig < 0 && list.length >= 2) showPlayIcon(showBtn.x, showBtn.y, bS('albPlay').v, false);
    if (albumShow) { drawShow(); drawParts(); }
  };
  A.up = function (p) {
    if (albumShow) { if (p.data.album) stopShow(); albumDrag = 0; return; }
    return up.apply(this, arguments);
  };
  A.tap = function (s) {
    if (albumShow) { stopShow(); return true; }
    const list = save.album?.[albumShop] || [];
    if (albumBig < 0 && list.length >= 2 && Math.hypot(s.x - showBtn.x, s.y - showBtn.y) < 44) { bS('albPlay').kick(-6); startShow(); return true; }
    return tap.apply(this, arguments);
  };
}
{
  const leave = leaveAlbum;
  leaveAlbum = function () { if (albumShow) { stopShow(); return; } return leave.apply(this, arguments); }; // back stops a slideshow first
}
