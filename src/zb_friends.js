// Critter friends: a page for every kind of critter, from the album's notes of who tasted each dish first.
// Met critters show how many dishes they tried first and those photos; the rest wait as shadows.
const friendName = k => critterName(k);
let friendsMemo = null, friendBig = -1, friendHop = -9, friendReturn = -1;
function friendsData() {
  const out = {};
  for (const shop of ALBUM_SHOPS()) {
    const m = save.albumWho?.[shop], list = save.album?.[shop];
    if (!m || !Array.isArray(list)) continue;
    for (const ph of list) {
      const w = m[albumKey(ph)]; if (!Array.isArray(w) || !w[0]) continue;
      const f = out[w[0]] = out[w[0]] || { n: 0, who: null, photos: [] };
      f.n++; f.who = { kind: w[0], col: w[1], acc: w[2] || null }; f.photos.push([shop, ph]);
    }
  }
  return out;
}
// The shop where a friend tasted the most new dishes.
function friendShop(f) {
  const n = {}; for (const [shop] of f.photos) n[shop] = (n[shop] || 0) + 1;
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0];
}
// A photo drawn once and kept, for views that show several small ones at a time.
function polaroidStill(shop, photo) {
  return sprite('polS|' + shop + '|' + albumKey(photo), 170, 210, (cx, cy) => { const t = T; T = 0; try { polaroid(shop, photo, cx, cy - 3, 1); } finally { T = t; } });
}
// They're let go when a friend's page closes, so browsing every friend doesn't pile them up.
function dropStills() { for (const k of [...spriteCache.keys()]) if (k.startsWith('polS|')) spriteCache.delete(k); }
const friendsMet = d => KINDS.filter(k => d[k.kind]).length;
// A critter facing the chef, drawn once and kept.
function friendPic(who, size, mood = 'happy') {
  if (typeof bestBuddy === 'function' && bestBuddy(who.kind) && !who.dressed) who = { ...who, vip: true }; // best buddies wear a crown
  return sprite('friend|' + who.kind + '|' + who.col + '|' + (who.acc || '') + '|' + (who.vip ? 'v' : '') + '|' + size + '|' + mood, size, size * 1.1, (cx, cy) => {
    const look = LOOK; LOOK = { x: cx, y: cy + size }; // looking out at the chef
    try { drawCritter({ ...who, arr: 2, blink: mood === 'sleep' ? 1 : 0, mood: mood === 'sleep' ? 'idle' : mood }, cx, cy + size * 0.12, size * 0.33); } finally { LOOK = look; }
  });
}
// A shadow for a critter not met yet.
function friendShadow(kind, size) {
  return sprite('friendSh|' + kind + '|' + size, size, size * 1.1, (cx, cy) => {
    const look = LOOK; LOOK = { x: cx, y: cy + size };
    try { drawCritter({ kind, col: '#d8c4b8', acc: null, arr: 2, blink: 0, mood: 'idle' }, cx, cy + size * 0.12, size * 0.33); } finally { LOOK = look; }
    ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = '#d9c3b5'; ctx.fillRect(0, 0, size, size * 1.1); ctx.globalCompositeOperation = 'source-over';
  });
}
// Where a friend's photos sit in its big view: centred, up to 3 across and 2 down.
const friendPhotoSpot = (j, n) => { const rows = Math.ceil(n / 3), r = (j / 3) | 0, inRow = Math.min(3, n - r * 3);
  return { x: 644 + ((j % 3) - (inRow - 1) / 2) * 124, y: 290 + (r - (rows - 1) / 2) * 164 }; };
const friendSpot = i => ({ x: 500 + (i % 5 - 2) * 178, y: 262 + ((i / 5) | 0) * 214 });

// The shelf gets one more book, after the shop albums.
function friendsCover(x, y) {
  const d = friendsMemo || (friendsMemo = friendsData()), met = friendsMet(d), col = '#b48be8';
  ctx.save(); ctx.translate(x, y); const k = bS('albFriends').v; ctx.scale(k, k);
  if (!met) ctx.globalAlpha *= 0.5;
  softShadow(-74, -64, 148, 118, 14, 8, 4, 0.2, 3.5); rr(-74, -64, 148, 118, 14); fs(vgrad(-64, 54, shade(col, 0.42), shade(col, 0.12)), 3.5, shade(col, -0.45));
  rr(-74, -64, 20, 118, 10); fs(shade(col, -0.08), 0); line(-54, -60, -54, 50, 2.5, shade(col, -0.35));
  circ(10, -6, 42, '#fff8ee', 3, shade(col, -0.35));
  const bday = met && typeof birthdayKind === 'function' ? birthdayKind() : null; // today's birthday friend is on the cover
  const first = (bday && d[bday]) || KINDS.map(q => d[q.kind]).filter(Boolean).sort((a, b) => b.n - a.n)[0];
  if (first) blit(friendPic(first.who, 120), 10, -4, 74, 81);
  else txt('?', 10, -4, 50, shade(col, -0.3), 'center', 700);
  heartIcon(-34, 34, 9, true); heartIcon(54, 30, 7, true);
  if ((save.postcards || []).some(pc => pc.u)) { // new mail waits inside
    ctx.save(); ctx.translate(-50, -52); ctx.rotate(-0.12); rr(-22, -15, 44, 30, 5); fs('#ffffff', 3, '#e05a80');
    ctx.beginPath(); ctx.moveTo(-21, -13); ctx.lineTo(0, 3); ctx.lineTo(21, -13); ctx.lineWidth = 2.5; ctx.strokeStyle = '#e05a80'; ctx.stroke(); ctx.restore(); }
  if (bday && d[bday]) { ctx.save(); ctx.translate(-12, 38); ctx.rotate(-0.08); rr(-44, -13, 88, 26, 13); fs('#ff6f93', 3, '#9a2a5a'); fittedLabel('Birthday!', 0, 0, 76, 15, '#ffffff'); ctx.restore(); }
  ctx.restore();
  // the count sits in the label (a badge poking out of the cover's corner was too small to read on a small phone)
  fittedLabel('Friends ' + met + '/' + KINDS.length, x, y + 72, 172, TY.min, met ? INK : '#a58a7e');
}
{
  // Make room for the friends book and draw it after the covers.
  const drawShelf = screens.albums.draw, downShelf = screens.albums.down, enterShelf = screens.albums.enter;
  screens.albums.enter = function () { friendsMemo = null; later(0.4, () => { if (screenName === 'albums') Voice.say((save.postcards || []).some(pc => pc.u) ? 'Dish albums! There is mail in the Critter friends book!' : 'Dish albums! Tap a book.'); }); return enterShelf.apply(this, arguments); };
  screens.albums.draw = function () {
    drawShelf.apply(this, arguments);
    const p = shelfSpot(ALBUM_SHOPS().length); friendsCover(p.x, p.y);
  };
  screens.albums.down = function (e) {
    const p = shelfSpot(ALBUM_SHOPS().length);
    if (inBox(e.s, p.x, p.y, 168, 141)) { // the same tap area as the album books
      const met = friendsMet(friendsMemo || (friendsMemo = friendsData()));
      if (met) { bS('albFriends').kick(5); sfx.pop(1.1); go('friends'); } else { bS('albFriends').kick(-4); sfx.tap(0); }
      return true;
    }
    return downShelf.apply(this, arguments);
  };
}

screens.friends = {
  enter() { Snd.setMood('menu'); dropStills(); friendsMemo = friendsData(); friendBig = friendReturn; friendReturn = -1; if (friendBig < 0) later(0.4, () => { const b = typeof birthdayKind === 'function' && birthdayKind(); Voice.say('Critter friends! ' + (b ? 'It\'s ' + friendName(b) + '\'s birthday today!' : 'Tap a friend to say hi.')); }); },
  update() {},
  draw() {
    drawMapBg(false);
    const d = friendsMemo || (friendsMemo = friendsData()), met = friendsMet(d), mo = S().reduceMotion;
    menuTitle('Critter friends', '#8a5ae0', null, [met + '/' + KINDS.length, 64]);
    KINDS.forEach((q, i) => {
      const p = friendSpot(i), f = d[q.kind], k = bS('fr' + q.kind).v, bob = mo ? 0 : Math.sin(T * 2 + i) * 2;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
      softShadow(-80, -98, 160, 196, 18, 8, 4, 0.18, 3.5, f ? 1 : 0.6); rr(-80, -98, 160, 196, 18); fs(f ? '#fff8ee' : 'rgba(255,248,238,.6)', 3.5, f ? '#c98b6a' : '#dcc4b6');
      if (f) {
        circ(0, -26, 58, '#ffe9f0', 0);
        blit(friendPic(f.who, 120), 0, -26 + bob, 120, 132);
        fittedLabel(friendName(q.kind), 0, 54, 140, 24, '#c2456e');
        const words = f.n === 1 ? '1 dish' : f.n + ' dishes'; ctx.font = `700 18px ${FONT}`; const tw = Math.min(110, ctx.measureText(words).width);
        heartIcon(-tw / 2 - 4, 80, 10, true); fittedLabel(words, 12, 80, 110, 18, INK);
        const fh = friendHearts(q.kind);
        if (fh) { heartIcon(56, -74, 17, true); txt(String(fh), 56, -73, 17, '#ffffff', 'center', 700, true, '#9a1a3a'); }
      } else {
        blit(friendShadow(q.kind, 120), 0, -26, 120, 132);
        txt('?', 0, -22, 40, '#ffffff', 'center', 700, true, '#b9a092');
        fittedLabel('Not met yet', 0, 66, 140, TY.min, '#a58a7e');
      }
      ctx.restore();
    });
    if (!friendSing) fittedLabel('Each critter who tastes a new dish first becomes your friend!', 500, 592, 760, TY.min, '#8a6a5a');
    if (friendBig >= 0) this.drawBig(d);
    drawParts();
  },
  // One friend up close, with the dishes they tasted first.
  drawBig(d) {
    const q = KINDS[friendBig], f = d[q.kind]; if (!f) return;
    ctx.fillStyle = 'rgba(60,30,20,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
    softShadow(110, 100, 780, 468, 30, 12, 6, 0.22, 4); rr(110, 100, 780, 468, 30); fs('#fff8ee', 4, '#c98b6a');
    const hk = Math.max(0, 1 - (T - friendHop) / 0.9), jump = hk && !S().reduceMotion ? Math.abs(Math.sin((1 - hk) * Math.PI * 2)) * 18 * hk : 0;
    circ(270, 270, 112, '#ffe9f0', 0);
    blit(friendPic(f.who, 240, hk ? 'giggle' : 'happy'), 270, 270 - jump, 240, 264);
    fittedLabel(friendName(q.kind), 270, 418, 260, 34, '#c2456e');
    fittedLabel(f.n === 1 ? 'Tasted 1 new dish first!' : 'Tasted ' + f.n + ' new dishes first!', 270, 458, 300, 20, INK);
    fittedLabel('Loves ' + SHOP_NAME(friendShop(f)) + '!', 270, 486, 300, 18, '#8a6a5a');
    heartRow(270, 524, friendHearts(q.kind), 15, 36);
    const ph = f.photos.slice(-6);
    ph.forEach(([shop, photo], j) => {
      const { x, y } = friendPhotoSpot(j, ph.length);
      ctx.save(); ctx.translate(x, y); ctx.rotate((j % 2 ? 1 : -1) * 0.04); blit(polaroidStill(shop, photo), 0, 3, 170 * 0.66, 210 * 0.66);
      if ((save.wished?.[q.kind] || []).includes(albumSig(photo))) { starPath(46, -56, 15, 5, 0.5); fs(glow(46, -60, 15, '#ffd23d'), 2.5, '#9a6a0a'); } // a wish that came true
      ctx.restore();
    });
    if (f.photos.length > 6) fittedLabel('and ' + (f.photos.length - 6) + ' more!', 644, 462, 300, 18, '#8a6a5a');
    // Invite this friend over: the Free Kitchen at its favourite shop, with the friend at the counter.
    const bk = bS('frCook').v; ctx.save(); ctx.translate(644, 518); ctx.scale(bk, bk);
    button(0, 0, 300, 60, '#5cc98a'); fittedLabel('Cook for ' + friendName(q.kind) + '!', 0, -3, 260, 24, '#ffffff', 700, '#2a7a4a'); ctx.restore();
  },
  down({ s }) {
    const d = friendsMemo || (friendsMemo = friendsData());
    if (friendBig >= 0) {
      const f = d[KINDS[friendBig].kind];
      if (f && Math.hypot(s.x - 270, s.y - 270) < 110) {
        if (T - friendHop > 0.5) { friendHop = T; award('album_tickle'); sfx.giggle(critterPitch(f.who.kind) * (0.95 + Math.random() * 0.1)); burst(270, 180, 7, { shape: 'heart', colors: ['#ff6f93', '#ffb3c6'], speed: 180, g: -60, size: 12, life: 0.8 }); Voice.say(pick(['Hello, chef!', 'Yum yum!', 'Hee hee!', 'Cook me something new!'])); }
        return true;
      }
      if (f && inBox(s, 644, 518, 310, 70)) { bS('frCook').kick(-5); friendVisit(f.who, friendShop(f)); return true; }
      // A photo opens its album, right at that dish.
      const ph = f ? f.photos.slice(-6) : [];
      for (let j = 0; j < ph.length; j++) {
        const { x, y } = friendPhotoSpot(j, ph.length);
        if (!inBox(s, x, y, 110, 128)) continue;
        const [shop, photo] = ph[j], list = save.album[shop], n = list.indexOf(photo), back = friendBig;
        if (n < 0) break;
        openAlbum(shop, () => { friendReturn = back; go('friends'); });
        albumPage = Math.floor(n / ALBUM_PAGE); albumBig = n;
        return true;
      }
      friendBig = -1; dropStills(); sfx.pop(0.9); return true;
    }
    for (let i = 0; i < KINDS.length; i++) {
      const p = friendSpot(i);
      if (!inBox(s, p.x, p.y, 160, 196)) continue;
      const f = d[KINDS[i].kind];
      if (f) { bS('fr' + KINDS[i].kind).kick(5); friendBig = i; friendHop = -9; sfx.pop(1.2); Voice.say(friendName(KINDS[i].kind) + (f.n === 1 ? ' tasted 1 new dish' : ' tasted ' + f.n + ' new dishes') + ', and loves ' + SHOP_NAME(friendShop(f)) + '!' + (bestBuddy(KINDS[i].kind) ? ' Best buddies!' : '')); }
      else { bS('fr' + KINDS[i].kind).kick(-4); sfx.tap(i); Voice.say('Not met yet! Serve a new dish to meet more friends.'); }
      return true;
    }
    return false;
  },
  hint() {}
};
{
  const hud = hudButtons;
  hudButtons = function () {
    if (screenName === 'friends') {
      const B = hudB(), m = 14;
      return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => { if (friendBig >= 0) { friendBig = -1; dropStills(); sfx.pop(0.9); } else go('albums'); } }];
    }
    return hud();
  };
}
// Stickers for the album's extras: meeting critters, tickling them, watching a slideshow, solving mysteries.
STICKERS.push(
  { id: 'album_friends5', name: 'New friends', how: 'Meet 5 critter friends', bg: '#ffe6d6', draw: r => {
    for (const x of [-0.36, -0.16]) { ctx.beginPath(); ctx.ellipse(r * x, -r * 0.28, r * 0.07, r * 0.2, x * 0.8, 0, TAU); fs('#fff3f6', 2.5, '#b08a8a'); }
    circ(-r * 0.24, r * 0.08, r * 0.3, '#fff3f6', 2.5, '#b08a8a');
    ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 0.2); ctx.quadraticCurveTo(r * 0.22, -r * 0.34, r * 0.3, -r * 0.32); ctx.lineWidth = 2.5; ctx.strokeStyle = '#a8840a'; ctx.stroke();
    circ(r * 0.24, r * 0.08, r * 0.3, '#ffd84d', 2.5, '#a8840a'); ctx.beginPath(); ctx.moveTo(r * 0.2, r * 0.13); ctx.lineTo(r * 0.28, r * 0.13); ctx.lineTo(r * 0.24, r * 0.19); ctx.closePath(); fs('#ff9a3c', 0);
    for (const x of [-0.34, -0.14, 0.14, 0.34]) circ(r * x, r * 0.04, r * 0.04, INK, 0);
    heartIcon(0, -r * 0.42, r * 0.14, true); } },
  { id: 'album_tickle', name: 'Tickle time', how: 'Tap a critter in a photo to make it giggle', bg: '#e4f4ff', draw: r => {
    circ(0, r * 0.06, r * 0.42, '#c8915f', 2.5, '#6a4a30');
    ctx.lineWidth = Math.max(2, r * 0.05); ctx.strokeStyle = INK; ctx.lineCap = 'round';
    for (const x of [-0.16, 0.16]) { ctx.beginPath(); ctx.arc(r * x, r * 0.02, r * 0.07, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, r * 0.14, r * 0.12, 0.2, Math.PI - 0.2); ctx.stroke();
    heartIcon(r * 0.42, -r * 0.38, r * 0.14, true); } },
  { id: 'album_show', name: 'Movie night', how: 'Watch an album slideshow to the end', bg: '#efe2ff', draw: r => {
    rr(-r * 0.5, -r * 0.34, r * 1, r * 0.68, r * 0.08); fs('#5a5f78', 2.5, '#2f3248');
    for (let i = -2; i <= 2; i++) { rr(r * (i * 0.2 - 0.05), -r * 0.3, r * 0.1, r * 0.08, 1); fs('#ffffff', 0); rr(r * (i * 0.2 - 0.05), r * 0.22, r * 0.1, r * 0.08, 1); fs('#ffffff', 0); }
    ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.15); ctx.lineTo(r * 0.16, 0); ctx.lineTo(-r * 0.1, r * 0.15); ctx.closePath(); fs('#ff5a7a', 0); } },
  { id: 'album_mystery5', name: 'Detective chef', how: 'Solve 5 mystery dishes', bg: '#fff1c8', draw: r => {
    circ(-r * 0.08, -r * 0.08, r * 0.3, 'rgba(200,235,255,.8)', Math.max(3, r * 0.08), '#7a5a3a');
    ctx.beginPath(); ctx.moveTo(r * 0.14, r * 0.14); ctx.lineTo(r * 0.42, r * 0.42); ctx.lineWidth = Math.max(4, r * 0.12); ctx.lineCap = 'round'; ctx.strokeStyle = '#7a5a3a'; ctx.stroke();
    txt('?', -r * 0.08, -r * 0.07, r * 0.36, '#c9a08a', 'center', 700); } }
);
// A sticker for meeting every critter.
STICKERS.push({ id: 'album_friends', name: 'Best friends', how: 'Meet all 10 critter friends', bg: '#efe2ff', draw: r => {
  heartIcon(0, r * 0.06, r * 0.42, true); heartIcon(-r * 0.46, -r * 0.3, r * 0.18, true); heartIcon(r * 0.48, -r * 0.24, r * 0.2, true);
  circ(-r * 0.12, -r * 0.02, r * 0.05, INK, 0); circ(r * 0.12, -r * 0.02, r * 0.05, INK, 0);
  ctx.beginPath(); ctx.arc(0, r * 0.06, r * 0.1, 0.2, Math.PI - 0.2); ctx.lineWidth = Math.max(2, r * 0.04); ctx.strokeStyle = INK; ctx.stroke(); } });
{
  const served = stickerServed;
  stickerServed = function (it) {
    served(it);
    if (!P || P.practice || P.online || !P.shop || (save.stickers?.album_friends && save.stickers?.album_friends5)) return;
    const kinds = new Set(Object.values(save.albumWho || {}).flatMap(m => Object.values(m || {}).map(w => w && w[0])));
    if (KINDS.filter(q => kinds.has(q.kind)).length >= 5) award('album_friends5');
    if (KINDS.every(q => kinds.has(q.kind))) award('album_friends');
  };
}

// A friend's visit: that shop's Free Kitchen, with the friend always at the middle of the counter.
function friendVisit(who, shop) {
  sfx.pop(1.1); buzz();
  later(0.15, () => { startFree(shop); P.friendDay = who; go('play'); });
  later(1.0, () => { if (P && P.friendDay === who) { popup(500, 160, friendName(who.kind) + ' is visiting!', '#ffd23d', 34); Voice.say("Let's cook for " + friendName(who.kind) + '!'); } });
}
{
  const spawn = spawnFreeCritter;
  spawnFreeCritter = function (slot) {
    spawn.apply(this, arguments);
    const c = P.slots[slot], w = P.friendDay;
    if (c && w && slot === 1) { c.kind = w.kind; c.col = w.col; c.acc = w.acc || c.acc; c.friend = true; }
  };
}
{
  // A little heart bobs over the visiting friend.
  const draw = screens.play.draw;
  screens.play.draw = function () {
    draw.apply(this, arguments);
    if (!P || !P.friendDay || P.result || P.paused) return;
    const c = P.slots[1];
    if (c && c.friend && c.state !== 'leave') heartIcon(c.x + 54, c.y - 78 + (S().reduceMotion ? 0 : Math.sin(T * 3) * 3), 24, true);
  };
}

// Friendship hearts: cooking for a visiting friend earns one heart a visit, up to five.
// Five hearts makes a best buddy, who wears a little gold crown from then on.
const HEARTS_MAX = 5;
// A delayed celebration only lands in the same Free Kitchen it was earned in (not after Again or a new level).
const sameGame = g => !!g && P === g && P.free && screenName === 'play' && !P.result;
const friendHearts = kind => Math.min(HEARTS_MAX, (save.friendHearts || {})[kind] || 0);
const bestBuddy = kind => friendHearts(kind) >= HEARTS_MAX;
// A row of friendship hearts, centred at x.
function heartRow(x, y, n, s = 14, gap = 34) {
  for (let i = 0; i < HEARTS_MAX; i++) {
    const hx = x + (i - (HEARTS_MAX - 1) / 2) * gap;
    if (i < n) heartIcon(hx, y, s, true); else { heartPath(hx, y, s); fs('#f6e4e8', 2.5, '#d59aaa'); } // empty hearts still show on cream
  }
}
{
  const fed = onFed;
  onFed = function (c, it, fancy) {
    fed.apply(this, arguments);
    if (!c || !c.friend || !P || !P.friendDay || P.friendHeart || P.online) return;
    P.friendHeart = true;
    const kind = c.kind, before = friendHearts(kind);
    const g = P;
    if (before >= HEARTS_MAX) { later(1.1, () => { if (sameGame(g)) popup(c.x, c.y - 150, 'Best buddies!', '#ffd23d', 32); }); return; }
    save.friendHearts = save.friendHearts || {}; save.friendHearts[kind] = before + 1; persist();
    const n = before + 1, name = friendName(kind);
    later(1.1, () => {
      if (!sameGame(g)) return;
      sfx.star(); buzz(12);
      burst(c.x, c.y - 60, 22, { shape: 'heart', colors: ['#ff5a7a', '#ff9ab5', '#ffd23d'], speed: 320, g: -60, size: 16, life: 1.2 });
      P.heartPop = { kind, n, t: T, x: c.x, y: c.y };
      const wait = P.wishDone && T - P.wishDone < 1.5 ? 1.6 : 0; // let "Wish come true!" finish first
      if (n >= HEARTS_MAX) { c.vip = true; award('best_buddy'); later(0.4, () => sfx.fanfare()); later(wait, () => Voice.say(name + ' is your best buddy!')); }
      else later(wait, () => Voice.say(name + ' gave you a friendship heart!'));
    });
  };
}
{
  // The new heart pops up over the friend, then the row of hearts shows how close they are.
  const draw = screens.play.draw;
  screens.play.draw = function () {
    draw.apply(this, arguments);
    const h = P && P.heartPop; if (!h || P.result || P.paused) return;
    const a = (T - h.t) / 2.6; if (a > 1) { P.heartPop = null; return; }
    const k = easeOutBack(Math.min(1, a * 4)), fade = a > 0.8 ? 1 - (a - 0.8) / 0.2 : 1;
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(h.x, h.y + 96); ctx.scale(k, k);
    pill(-140, -30, 280, 92, '#fff8ee');
    fittedLabel(h.n >= HEARTS_MAX ? 'Best buddies!' : 'Friendship heart!', 0, -6, 250, 24, '#c2456e');
    heartRow(0, 34, h.n, 12, 30);
    ctx.restore();
  };
}
{
  // Best buddies visit wearing their crown.
  const spawn = spawnFreeCritter;
  spawnFreeCritter = function (slot) {
    spawn.apply(this, arguments);
    const c = P.slots[slot];
    if (c && c.friend && bestBuddy(c.kind)) c.vip = true;
  };
}
STICKERS.push({ id: 'best_buddy', name: 'Best buddies', how: 'Give a critter friend 5 friendship hearts', bg: '#fff1a8', draw: r => {
  drawCritter({ kind: 'chick', col: '#ffd84d', acc: 'none', mood: 'happy', blink: 0, vip: true }, 0, r * 0.14, r * 0.4);
  heartIcon(-r * 0.5, -r * 0.4, r * 0.13, true); heartIcon(r * 0.5, -r * 0.36, r * 0.15, true); } });

// Critter choir: tap Sing! and every friend sings one note in its own voice, low bear to high chick.
// Tap the friends to make up songs; there is nothing to get wrong.
let friendSing = false, singNotes = [];
const singBtn = { x: 862, y: 96, w: 150, h: 56 };
const SING_ORDER = () => KINDS.map(q => q.kind).sort((a, b) => critterPitch(a) - critterPitch(b));
function singNote(kind, x, y, hz, encore) {
  const i = SING_ORDER().indexOf(kind), f = hz || pnote(10 + i), vib = { vib: 5.5, vibAmt: f * 0.012 };
  tone(f, 0.42, { bus: 'character', type: 'triangle', vol: 0.16, attack: 0.02, ...vib });
  tone(f * 2, 0.3, { bus: 'character', type: 'square', lp: 1400 + i * 120, vol: 0.035, attack: 0.03, ...vib }); // a little "la"
  singNotes.push({ kind, x: x + rnd(-24, 24), y: y - 70, t: T, col: ['#ff6f93', '#8a5ae0', '#4fb3ff', '#4fcf7a', '#ffb02e'][i % 5], flip: Math.random() < 0.5 });
  if (singNotes.length > 24) singNotes.shift();
  if (encore) return; // the finale sings by itself, so it doesn't count toward the sticker
  save.stats.sung = (save.stats.sung || 0) + 1; if (save.stats.sung >= 30) award('critter_choir'); else if (save.stats.sung % 5 === 0) persist();
}
function drawSingNote(n) {
  const a = (T - n.t) / 1.4; if (a > 1) return;
  ctx.save(); ctx.globalAlpha = a > 0.7 ? (1 - a) / 0.3 : 1; ctx.translate(n.x + Math.sin(a * 6) * 8, n.y - a * 70); ctx.rotate(n.flip ? 0.15 : -0.15);
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, -0.4, 0, TAU); fs(n.col, 2.5, INK);
  ctx.beginPath(); ctx.moveTo(9, -3); ctx.lineTo(9, -34); ctx.quadraticCurveTo(18, -26, 22, -16); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
{
  const S0 = screens.friends, draw = S0.draw, down = S0.down, enter = S0.enter;
  S0.enter = function () { friendSing = false; singNotes = []; return enter.apply(this, arguments); };
  S0.draw = function () {
    draw.apply(this, arguments);
    if (friendBig >= 0) return;
    const d = friendsMemo; if (!d || friendsMet(d) < 2) return; // a choir needs two voices
    const k = bS('frSing').v; ctx.save(); ctx.translate(singBtn.x, singBtn.y); ctx.scale(k, k);
    button(0, 0, singBtn.w, singBtn.h, friendSing ? '#8a5ae0' : '#ff8fb3'); fittedLabel(friendSing ? 'Done' : 'Sing!', 0, -3, 120, 26, '#ffffff', 700, friendSing ? '#4a2a8a' : '#9a3a5a'); ctx.restore();
    if (friendSing) {
      // singers open their mouths while their note rings
      KINDS.forEach((q, i) => { const f = d[q.kind], last = singNotes.filter(n => n.kind === q.kind).pop(); if (!f || !last || T - last.t > 0.4) return;
        const p = friendSpot(i), kk = bS('fr' + q.kind).v; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(kk, kk); circ(0, -26, 58, '#ffe9f0', 0); blit(friendPic(f.who, 120, 'giggle'), 0, -26, 120, 132); ctx.restore(); });
      singNotes.forEach(drawSingNote);
    }
  };
  S0.down = function ({ s }) {
    const d = friendsMemo || (friendsMemo = friendsData());
    if (friendBig < 0 && friendsMet(d) >= 2 && inBox(s, singBtn.x, singBtn.y, singBtn.w + 10, singBtn.h + 10)) {
      friendSing = !friendSing; bS('frSing').kick(-5); sfx.pop(friendSing ? 1.3 : 0.9);
      if (friendSing) Voice.say('Tap a friend to hear it sing!');
      return true;
    }
    if (friendSing && friendBig < 0) {
      for (let i = 0; i < KINDS.length; i++) {
        const p = friendSpot(i); if (!inBox(s, p.x, p.y, 160, 196)) continue;
        const f = d[KINDS[i].kind];
        if (f) { bS('fr' + KINDS[i].kind).kick(6); singNote(KINDS[i].kind, p.x, p.y); }
        else { bS('fr' + KINDS[i].kind).kick(-3); sfx.tap(i); }
        return true;
      }
      return true;
    }
    return down.apply(this, arguments);
  };
}
STICKERS.push({ id: 'critter_choir', name: 'Critter choir', how: 'Make your critter friends sing 30 notes', bg: '#e4f4ff', draw: r => {
  drawCritter({ kind: 'frog', col: '#7ad66a', acc: 'none', mood: 'giggle', blink: 0 }, -r * 0.12, r * 0.16, r * 0.36);
  ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.16, r * 0.1, r * 0.075, -0.4, 0, TAU); fs('#8a5ae0', 2, INK);
  ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.19); ctx.lineTo(r * 0.5, -r * 0.5); ctx.quadraticCurveTo(r * 0.6, -r * 0.42, r * 0.62, -r * 0.32); ctx.lineWidth = Math.max(2, r * 0.05); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); } });

// Bedtime: in the evening Free Kitchen (the window shows stars), some critters come in nightcaps
// and doze while they wait, with little z's floating up. Feeding one wakes it with a smile.
const nightKitchen = () => { const hr = new Date().getHours(); return (hr >= 19 || hr < 6) && P && P.free && !P.online && screenName === 'play'; };
{
  const acc0 = seasonAcc;
  seasonAcc = function (acc, r) {
    if (acc !== 'nightcap') return acc0.apply(this, arguments);
    ctx.save(); ctx.translate(0, -r * 0.7);
    ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.quadraticCurveTo(-r * 0.4, -r * 0.7, r * 0.2, -r * 0.78); ctx.quadraticCurveTo(r * 0.72, -r * 0.8, r * 0.86, -r * 0.3);
    ctx.quadraticCurveTo(r * 0.5, -r * 0.42, r * 0.58, 0); ctx.closePath(); fs(glow(0, -r * 0.4, r * 0.7, '#7a9ae8'), 3.5, '#2a3a8a');
    for (const [x, y] of [[-r * 0.22, -r * 0.3], [r * 0.18, -r * 0.5], [r * 0.3, -r * 0.18]]) { starPath(x, y, r * 0.07, 5, 0.5); fs('#ffe066', 0); }
    rr(-r * 0.64, -r * 0.08, r * 1.28, r * 0.2, r * 0.1); fs('#ffffff', 3, '#b8c4d0');
    circ(r * 0.88, -r * 0.24, r * 0.13, '#ffffff', 3, '#b8c4d0');
    ctx.restore();
  };
  const spawn = spawnFreeCritter;
  spawnFreeCritter = function (slot) {
    spawn.apply(this, arguments);
    const c = P.slots[slot];
    if (c && !c.friend && !c.vip && nightKitchen() && Math.random() < 0.45) { c.acc0 = c.acc; c.acc = 'nightcap'; c.sleepy = true; }
  };
  const upd = screens.play.update;
  screens.play.update = function () {
    const r = upd.apply(this, arguments);
    if (P && P.free) for (const c of P.slots) if (c && c.sleepy && c.state === 'wait' && !c.fed && c.mood === 'idle') c.blink = 1; // eyes closed, dozing
    return r;
  };
  const draw = screens.play.draw;
  screens.play.draw = function () {
    draw.apply(this, arguments);
    if (!P || !P.free || P.result || P.paused) return;
    for (const c of P.slots) {
      if (!c || !c.sleepy || c.state !== 'wait' || c.fed) continue;
      for (let i = 0; i < 3; i++) {
        const a = ((T * 0.45 + i / 3 + (c.arr % 5) * 0.13) % 1);
        ctx.save(); ctx.globalAlpha = a < 0.15 ? a / 0.15 : a > 0.75 ? (1 - a) / 0.25 : 1;
        txt('z', c.x + 48 + a * 34 + Math.sin(a * 7) * 5, c.y - 70 - a * 64, 18 + a * 14, '#ffffff', 'center', 700, true, '#5a6ab8');
        ctx.restore();
      }
    }
  };
}

// A friend's wish: the visiting friend asks for one of the dishes it tasted first.
// The card shows the dish and its ingredients, the lightbulb leads the way, and serving it to the friend
// makes the wish come true. Anything else still makes the friend happy (and still earns the visit's heart).
function friendWishPick(who, shop) {
  const f = friendsData()[who.kind], mine = f ? f.photos.filter(([s]) => s === shop) : [];
  if (!mine.length) return null;
  const photo = pick(mine)[1];
  return { shop, photo, sig: albumSig(photo), who, game: P };
}
const wishOn = () => P && P.friendWish && P.friendWish.game === P && screenName === 'play' && !P.result && !(typeof nextShown === 'function' && nextShown());
{
  const visit = friendVisit;
  friendVisit = function (who, shop) {
    visit.apply(this, arguments);
    later(0.2, () => { if (P && P.friendDay === who) P.friendWish = friendWishPick(who, shop); });
    later(2.6, () => { const w = P && P.friendWish; if (w && w.who === who && wishOn()) Voice.say(friendName(who.kind) + ' wishes for ' + albumTitle(w.shop, w.photo).join(' ') + '!'); });
  };
  const fed = onFed;
  onFed = function (c, it) {
    const w = P && P.friendWish, hit = w && c && c.friend && wishOn() && (() => { try { const ph = albumPhoto(P.shop, it); return ph && albumSig(ph) === w.sig; } catch (e) { return false; } })();
    if (hit) P.wishDone = T;
    fed.apply(this, arguments);
    if (!hit) return;
    P.friendWish = null;
    save.wishes = (save.wishes | 0) + 1; if (save.wishes >= 3) award('wish_maker');
    save.wished = save.wished || {}; const ws = save.wished[c.kind] = save.wished[c.kind] || []; if (!ws.includes(w.sig)) { ws.push(w.sig); if (ws.length > 40) ws.shift(); } // a gold star on its friend page
    persist();
    const g = P;
    later(0.5, () => {
      if (!sameGame(g)) return;
      sfx.fanfare(); popup(500, 196, 'Wish come true!', '#ffd23d', 40);
      burst(c.x, c.y - 40, 30, { shape: 'star', colors: ['#ffd23d', '#ff9ab5', '#c3a2f2', '#7fd6c2'], speed: 380, g: 300, size: 13, life: 1.3 });
    });
    later(0.7, () => { if (sameGame(g)) Voice.say('Wish come true! ' + friendName(c.kind) + ' loves it!'); });
  };
  const sug = freeSuggestG;
  freeSuggestG = function () {
    const w = !albumGoal && wishOn() && P.friendWish;
    return (w && w.shop === P.shop && w.photo.t === 'main' && goalSuggestG(w.photo)) || sug();
  };
  const sugC = freeSuggest;
  freeSuggest = function () {
    const w = !albumGoal && wishOn() && P.friendWish;
    return (w && w.shop === P.shop && w.photo.t === 'cup' && goalSuggestCup(w.photo)) || sugC();
  };
  const draw = screens.play.draw;
  screens.play.draw = function () {
    draw.apply(this, arguments);
    if (!wishOn() || albumGoal || P.paused) return;
    const w = P.friendWish, a = clamp((T - (w.t0 || (w.t0 = T))) / 0.35, 0, 1), bob = S().reduceMotion ? 0 : Math.sin(T * 2.2) * 2;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, bob);
    softShadow(322, 72, 356, 66, 20, 8, 4, 0.2, 3.5); rr(322, 72, 356, 66, 20); fs('#fff8ee', 3.5, '#e0a9bb');
    ctx.save(); ctx.translate(362, 105); ctx.rotate(-0.08); polaroid(w.shop, w.photo, 0, 0, 0.3, false, false); ctx.restore();
    blit(friendPic(w.who, 44), 392, 118, 44, 48);
    fittedLabel(friendName(w.who.kind) + ' wishes for', 530, 92, 270, 19, '#c2456e');
    let icons = []; try { icons = albumIcons(w.shop, w.photo); } catch (e) { icons = []; }
    if (icons.length) { const step = Math.min(46, 250 / icons.length); icons.forEach((d, j) => { ctx.save(); ctx.translate(536 + (j - (icons.length - 1) / 2) * step, 118); ctx.scale(0.8, 0.8); d(0, 0); ctx.restore(); }); }
    else fittedLabel(albumNames(w.shop, w.photo).join(' + '), 536, 119, 260, 18, INK, 700);
    ctx.restore();
  };
  const down = screens.play.down;
  screens.play.down = function (p) {
    if (wishOn() && !albumGoal && !P.paused && inBox(p.s, 500, 105, 356, 70)) {
      const w = P.friendWish; sfx.pop(1.2); Voice.say(friendName(w.who.kind) + ' wishes for ' + albumTitle(w.shop, w.photo).join(' ') + '!');
      return true;
    }
    return down.apply(this, arguments);
  };
}
STICKERS.push({ id: 'wish_maker', name: 'Wish maker', how: "Make 3 friends' wishes come true", bg: '#efe2ff', draw: r => {
  starPath(0, r * 0.04, r * 0.44, 5, 0.48); fs(glow(0, 0, r * 0.4, '#ffd23d'), 3, '#9a6a0a');
  circ(-r * 0.13, -r * 0.02, r * 0.05, INK, 0); circ(r * 0.13, -r * 0.02, r * 0.05, INK, 0);
  ctx.beginPath(); ctx.arc(0, r * 0.06, r * 0.1, 0.2, Math.PI - 0.2); ctx.lineWidth = Math.max(2, r * 0.04); ctx.strokeStyle = INK; ctx.stroke();
  for (const [x, y, s] of [[-0.5, -0.4, 0.1], [0.48, -0.44, 0.08], [0.52, 0.36, 0.07]]) { starPath(r * x, r * y, r * s, 4, 0.4); fs('#ffffff', 2, '#c3a2f2'); } } });

// A present from a best buddy: after eating, a best buddy leaves a wrapped box on the counter.
// Tap it and it pops open with confetti and a few coins.
const PRESENT_COINS = 15;
function drawPresent(x, y, s, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-30, -18, 60, 44, 8); fs(glow(0, 0, 40, '#ff8fb3'), 3.5, '#9a2a5a');
  rr(-6, -18, 12, 44, 2); fs('#ffe066', 2.5, '#9a6a0a');
  ctx.save(); if (open) { ctx.translate(18 * open, -60 * open); ctx.rotate(0.9 * open); }
  rr(-34, -32, 68, 16, 6); fs(glow(0, -26, 40, '#ff6f9a'), 3.5, '#9a2a5a'); rr(-6, -32, 12, 16, 2); fs('#ffe066', 2.5, '#9a6a0a');
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 12, -38, 12, 7, sg * 0.5, 0, TAU); fs('#ffe066', 2.5, '#9a6a0a'); }
  circ(0, -36, 5, '#ffd23d', 2.5, '#9a6a0a');
  ctx.restore(); ctx.restore();
}
{
  const fed = onFed;
  onFed = function (c) {
    fed.apply(this, arguments);
    if (!c || !c.friend || !P || !P.friendDay || P.presentGiven || P.online || !bestBuddy(c.kind)) return;
    P.presentGiven = true;
    const who = c.kind, g = P, spot = CL().spots[c.slot] || { x: c.x, y: c.y }, px = spot.x + 96, py = spot.y + 36; // where the friend stands, even if it has walked off by then
    later(4.3, () => { if (!sameGame(g)) return; // after the wish and heart have been said
      P.present = { x: px, y: py, t0: T, kind: who }; sfx.plop(); Voice.say(friendName(who) + ' left you a present! Tap it!'); });
  };
  const draw = screens.play.draw;
  screens.play.draw = function () {
    draw.apply(this, arguments);
    const p = P && P.present; if (!p || screenName !== 'play' || P.result || P.paused) return;
    const age = T - p.t0, mo = S().reduceMotion;
    if (p.open) {
      const a = Math.min(1, (T - p.open) / 0.4), fade = clamp(1 - (T - p.open - 1.2) / 0.5, 0, 1);
      if (fade <= 0) { P.present = null; return; }
      ctx.save(); ctx.globalAlpha *= fade;
      for (let i = 0; i < 3; i++) { const up = easeOutBack(a) * (34 + (i % 2) * 12); circ(p.x + (i - 1) * 16, p.y - 14 - up, 10, glow(p.x, p.y - 20 - up, 10, '#ffd23d'), 2.5, '#9a6a0a'); } // coins peek out
      drawPresent(p.x, p.y, 1, easeOut(a)); ctx.restore(); return;
    }
    const drop = Math.min(1, age / 0.35), wig = mo ? 0 : Math.sin(T * 14) * 0.08 * (Math.sin(T * 2) > 0.6 ? 1 : 0);
    ctx.save(); ctx.translate(p.x, p.y - (1 - easeOut(drop)) * 60); ctx.rotate(wig); drawPresent(0, 0, 1, 0); ctx.restore();
  };
  const down = screens.play.down;
  screens.play.down = function (e) {
    const p = P && P.present;
    if (p && !p.open && !P.paused && !P.result && Math.hypot(e.s.x - p.x, e.s.y - (p.y - 6)) < 52) {
      p.open = T; save.coins += PRESENT_COINS; persist(); sfx.pop(1.3); later(0.15, () => sfx.coin(2)); buzz(12);
      burst(p.x, p.y - 30, 26, { shape: 'confetti', colors: CONFETTI, speed: 360, g: 380, size: 10, life: 1.2 });
      popup(p.x, p.y - 70, '+' + PRESENT_COINS + ' coins!', '#ffd23d', 30);
      Voice.say('A present from ' + friendName(p.kind) + '!');
      return true;
    }
    return down.apply(this, arguments);
  };
}

// Free Kitchen milestones: at 10, 25, 50 and 100 happy critters the whole counter cheers.
const FREE_MILESTONES = [10, 25, 50, 100];
{
  const fed = onFed;
  onFed = function (c) {
    fed.apply(this, arguments);
    if (!P || !P.free || P.online || !FREE_MILESTONES.includes(P.fedTotal)) return;
    const n = P.fedTotal, g = P;
    later(1.3, () => {
      if (!sameGame(g)) return;
      sfx.fanfare(); buzz(15);
      for (const q of P.slots) if (q && q.state !== 'leave') { q.sq.kick(7); q.mood = 'giggle'; q.moodT = 1.6; q.hop = 0; }
      for (const x of [200, 500, 800]) burst(x, 140, 16, { shape: 'confetti', colors: CONFETTI, speed: 340, g: 420, size: 10, life: 1.4 });
      popup(500, 196, n + ' happy critters!', '#ffd23d', 40);
      Voice.say(n + ' happy critters! Hooray!');
      if (n >= 25) award('free_25');
    });
  };
}
STICKERS.push({ id: 'free_25', name: 'Happy counter', how: 'Make 25 critters happy in one Free Kitchen visit', bg: '#ffe0ea', draw: r => {
  for (const [x, k, col] of [[-0.36, 'bunny', '#fff3f6'], [0.36, 'bear', '#c8915f'], [0, 'chick', '#ffd84d']]) drawCritter({ kind: k, col, acc: 'none', mood: 'giggle', blink: 0 }, r * x, r * (x ? 0.2 : 0.06), r * 0.26);
  for (const [x, y, c] of [[-0.5, -0.46, '#ff6f93'], [0.48, -0.42, '#4fb3ff'], [0.06, -0.52, '#ffd23d']]) { ctx.save(); ctx.translate(r * x, r * y); ctx.rotate(x * 2); ctx.fillStyle = c; ctx.fillRect(-r * 0.05, -r * 0.025, r * 0.1, r * 0.05); ctx.restore(); } } });

// The kitchen window is a little toy: tap it and a bird flutters past by day, or a shooting star by night.
let winFx = null;
function windowTod() {
  const hr = new Date().getHours(), clock = hr >= 6 && hr < 11 ? 0 : hr >= 11 && hr < 16 ? 1 : hr >= 16 && hr < 19 ? 2 : 3;
  if (P && !P.free && P.lvl != null) return P.lvl < 5 ? 0 : P.lvl < 10 ? 1 : P.lvl < 15 ? 2 : 3;
  return P && P.free ? clock : 1;
}
function drawWinFx() {
  const f = winFx; if (!f) return;
  const a = (T - f.t0) / f.dur; if (a > 1) { winFx = null; return; }
  ctx.save(); rr(392, 60, 216, 150, 18); ctx.clip();
  if (f.kind === 'star') {
    const x = 620 - a * 260, y = 66 + a * 90, tail = 70;
    const g = ctx.createLinearGradient(x, y, x + tail, y - tail * 0.35); g.addColorStop(0, 'rgba(255,246,200,.95)'); g.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tail, y - tail * 0.35); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = g; ctx.stroke();
    starPath(x, y, 6, 4, 0.4); fs('#fff6c8', 0);
  } else {
    const x = f.dir > 0 ? 380 + a * 240 : 620 - a * 240, y = 112 + Math.sin(a * 9) * 7, flap = Math.sin(T * 26) > 0 ? -1 : 0.6;
    ctx.save(); ctx.translate(x, y); ctx.scale(f.dir, 1);
    ell(0, 0, 11, 8, f.body, 2, '#3a3050');
    ctx.beginPath(); ctx.ellipse(4, 2, 5, 4, 0.3, 0, TAU); fs(f.belly, 0);
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.quadraticCurveTo(-6, -12 * flap - 2, -12, -9 * flap - 2); ctx.quadraticCurveTo(-8, 1, -2, 2); ctx.closePath(); fs(shade(f.body, -0.12), 2, '#3a3050');
    circ(6, -3, 1.6, INK, 0); ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(15, 0); ctx.lineTo(10, 1); fs('#ffb02e', 0);
    ctx.restore();
  }
  ctx.restore();
}
{
  const sill = drawSeasonSill;
  drawSeasonSill = function () { if (screenName === 'play') drawWinFx(); return sill.apply(this, arguments); };
  const down = screens.play.down;
  screens.play.down = function (p) {
    const busy = (typeof albumGoal !== 'undefined' && albumGoal) || wishOn() || (typeof nextShown === 'function' && nextShown());
    if (P && !P.result && !P.paused && !P.battle && !busy && !winFx && !S().reduceMotion && inBox(p.s, 500, 112, 200, 92)) {
      const night = windowTod() === 3, xm = season() === 'xmas';
      winFx = night ? { kind: 'star', t0: T, dur: 0.9, dir: 1 } : { kind: 'bird', t0: T, dur: 1.7, dir: Math.random() < 0.5 ? 1 : -1, body: xm ? '#8a6a5a' : '#6fb4ff', belly: xm ? '#ff6a4a' : '#ffffff' };
      if (night) { [0, 2, 4, 7].forEach((k, j) => tone(pnote(17 + k), 0.4, { type: 'sine', vol: 0.07, delay: 0.1 + j * 0.08 })); }
      else for (const d of [0.15, 0.32, 0.9]) tone(2500, 0.07, { type: 'sine', slide: 3300, vol: 0.06, delay: d });
      return down.apply(this, arguments);
    }
    return down.apply(this, arguments);
  };
}
{
  // Tap the dish photo on the wall and it says its name (Kids mode reads it aloud), with a sparkle.
  const down = screens.play.down;
  screens.play.down = function (p) {
    const shop = P && (P.g ? P.shop : 'bakery'), ph = shop && typeof wallLatest === 'function' ? wallLatest(shop) : null;
    if (ph && !P.result && !P.paused && !P.battle) {
      const f = wallFrame();
      if (inBox(p.s, f.x, f.y, 84, 78)) {
        sfx.paper(); burst(f.x, f.y - 20, 8, { shape: 'star', colors: ['#ffd23d', '#ffffff', '#ff9ab5'], speed: 160, g: 60, size: 9, life: 0.7 });
        const words = albumTitle(shop, ph).join(' '); popup(clamp(f.x, 200, 800), f.y + 56, words, '#ffffff', 22); Voice.say(words + '!');
      }
    }
    return down.apply(this, arguments);
  };
}

// A birthday friend: each day one critter friend has a birthday. It wears a party hat on its card,
// and cooking for it plays Happy Birthday with confetti. (No streaks: tomorrow is simply someone else's turn.)
let bdayMemo = null;
const dayNum = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
function birthdayKind() {
  if (bdayMemo && T - bdayMemo.t < 1) return bdayMemo.kind;
  const day = dayNum();
  const data = friendsMemo && screenName === 'friends' ? friendsMemo : friendsData(), met = KINDS.map(q => q.kind).filter(k => data[k]);
  const kind = met.length ? met[(day * 7) % met.length] : null;
  bdayMemo = { t: T, kind }; return kind;
}
const isBirthday = kind => !!kind && birthdayKind() === kind;
function happyBirthdayTune() {
  const G = 392, A = 440, B = 494, C = 523, D = 587, beat = 0.32;
  const song = [[G, 0.75], [G, 0.25], [A, 1], [G, 1], [C, 1], [B, 2], [G, 0.75], [G, 0.25], [A, 1], [G, 1], [D, 1], [C, 2]];
  let t = 0;
  for (const [f, b] of song) { tone(f, b * beat * 0.95, { bus: 'character', type: 'triangle', vol: 0.14, attack: 0.01, delay: t }); tone(f * 2, b * beat * 0.6, { bus: 'character', type: 'sine', vol: 0.03, delay: t }); t += b * beat; }
  return t;
}
{
  const acc0 = seasonAcc;
  seasonAcc = function (acc, r) {
    if (acc !== 'partyhat') return acc0.apply(this, arguments);
    ctx.save(); ctx.translate(r * 0.12, -r * 0.78); ctx.rotate(0.18);
    ctx.beginPath(); ctx.moveTo(-r * 0.34, 0); ctx.lineTo(0, -r * 0.82); ctx.lineTo(r * 0.34, 0); ctx.closePath(); fs(glow(0, -r * 0.3, r * 0.5, '#7fd6c2'), 3.5, '#2a7a6a');
    ctx.save(); ctx.clip(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-r, -r * (0.1 + i * 0.22)); ctx.lineTo(r, -r * (0.22 + i * 0.22)); ctx.lineWidth = r * 0.08; ctx.strokeStyle = ['#ff6f93', '#ffd23d'][i % 2]; ctx.stroke(); } ctx.restore();
    ctx.beginPath(); ctx.moveTo(-r * 0.34, 0); ctx.lineTo(0, -r * 0.82); ctx.lineTo(r * 0.34, 0); ctx.closePath(); fs(null, 3.5, '#2a7a6a');
    circ(0, -r * 0.84, r * 0.12, '#ff6f93', 3, '#9a2a5a');
    ctx.restore();
  };
  const pic = friendPic;
  friendPic = function (who, size, mood) {
    if (who && isBirthday(who.kind) && !bestBuddy(who.kind) && !who.dressed) who = { ...who, acc: 'partyhat' };
    return pic.call(this, who, size, mood);
  };
  const draw = screens.friends.draw;
  screens.friends.draw = function () {
    draw.apply(this, arguments);
    const k = birthdayKind(), i = KINDS.findIndex(q => q.kind === k); if (!k || friendBig >= 0 || i < 0) return;
    const p = friendSpot(i), sk = bS('fr' + k).v;
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sk, sk); ctx.rotate(-0.12);
    rr(-62, -104, 92, 28, 14); fs('#ff6f93', 3, '#9a2a5a'); fittedLabel('Birthday!', -16, -90, 80, 16, '#ffffff');
    ctx.restore();
  };
  const big = screens.friends.drawBig;
  screens.friends.drawBig = function (d) {
    big.apply(this, arguments);
    const q = KINDS[friendBig]; if (!q || !isBirthday(q.kind)) return;
    ctx.save(); ctx.translate(270, 150); ctx.rotate(-0.06); rr(-110, -20, 220, 40, 20); fs('#ff6f93', 3, '#9a2a5a'); fittedLabel("It's my birthday!", 0, 0, 196, 20, '#ffffff'); ctx.restore();
  };
  const spawn = spawnFreeCritter;
  spawnFreeCritter = function (slot) {
    spawn.apply(this, arguments);
    const c = P.slots[slot];
    if (c && c.friend && P.birthday && !c.vip && !c.dressed) { if (c.acc0 === undefined) c.acc0 = c.acc; c.acc = 'partyhat'; }
  };
  const visit = friendVisit;
  friendVisit = function (who, shop) {
    const bday = isBirthday(who.kind);
    visit.apply(this, arguments);
    if (!bday) return;
    later(0.18, () => { if (P && P.friendDay === who) { P.birthday = true; const c = P.slots[1]; if (c && c.friend && !c.vip && !c.dressed) { if (c.acc0 === undefined) c.acc0 = c.acc; c.acc = 'partyhat'; } } });
    later(1.6, () => { if (P && P.birthday) { popup(500, 210, "It's " + friendName(who.kind) + "'s birthday!", '#ff6f93', 30); } });
  };
  const fed = onFed;
  onFed = function (c) {
    fed.apply(this, arguments);
    if (!c || !c.friend || !P || !P.birthday || P.sang) return;
    P.sang = true; const g = P;
    later(1.0, () => {
      if (!sameGame(g)) return;
      const len = happyBirthdayTune();
      for (let k = 0; k < 5; k++) later(k * len / 5, () => burst(rnd(250, 750), 120, 12, { shape: k % 2 ? 'confetti' : 'star', colors: CONFETTI, speed: 300, g: 380, size: 10, life: 1.3 }));
      popup(500, 236, 'Happy birthday, ' + friendName(c.kind) + '!', '#ff6f93', 34);
      for (const q of P.slots) if (q && q.state !== 'leave') { q.mood = 'giggle'; q.moodT = len; }
      award('birthday'); save.bdayDone = dayNum(); persist(); // celebrated: no more surprise birthday visits today
    });
  };
}
STICKERS.push({ id: 'birthday', name: 'Birthday party', how: "Cook for a friend on its birthday", bg: '#e2f7f0', draw: r => {
  rr(-r * 0.42, -r * 0.02, r * 0.84, r * 0.42, r * 0.08); fs('#fff3f6', 3, '#c98b6a');
  rr(-r * 0.42, -r * 0.02, r * 0.84, r * 0.14, r * 0.07); fs('#ff9ab5', 0);
  for (const x of [-0.2, 0, 0.2]) { rr(r * x - r * 0.03, -r * 0.3, r * 0.06, r * 0.28, 2); fs(['#7fd6c2', '#ffd23d', '#c3a2f2'][Math.round(x * 5 + 1)], 2, INK); ctx.beginPath(); ctx.ellipse(r * x, -r * 0.38, r * 0.045, r * 0.08, 0, 0, TAU); fs('#ffb02e', 0); } } });

// Cravings: in the Free Kitchen some critters think of one thing they'd love (a thought bubble with
// its picture). Putting it in their treat earns a "Just what I wanted!"; anything else is still a happy treat.
function craveOf() {
  const g = P.g;
  if (!g) return pick(['straw', 'choc', 'vanilla', 'spr', 'cherry']);
  return g.tops.length ? pick(g.tops).id : null;
}
function craveHit(c, it) {
  if (!c.crave || !it) return false;
  if (!P.g) return it.t === 'cup' && (c.crave === 'spr' ? !!it.spr : c.crave === 'cherry' ? !!it.cherry : cupFlavours(it).includes(c.crave));
  return it.t === 'main' && Array.isArray(it.tops) && it.tops.includes(c.crave);
}
function drawCrave(id, x, y) {
  const g = P.g;
  if (!g) { if (id === 'spr') blit(sprinkleJarSprite(), x, y, 110, 120, 0.36); else if (id === 'cherry') blit(cherryBowlSprite(), x, y + 2, 120, 100, 0.4); else blit(dispenserSprite(id), x, y, 120, 130, 0.36); return; }
  if (g.district) { const art = (g.menu.find(m => m.id === id) || {}).art; if (art != null) marketFit(art, x, y + 17, 40, 32); return; }
  const j = g.tops.findIndex(t => t.id === id); if (j >= 0) blit(topBinSprite(g, j), x, y, 110, 110, 0.36);
}
{
  const spawn = spawnFreeCritter;
  spawnFreeCritter = function (slot) {
    spawn.apply(this, arguments);
    const c = P.slots[slot];
    if (c && !c.friend && !c.sleepy && !P.online && Math.random() < 0.35) c.crave = craveOf();
  };
  const fed = onFed;
  onFed = function (c, it) {
    const hit = c && craveHit(c, it);
    if (c) c.crave = null;
    fed.apply(this, arguments);
    if (!hit) return;
    const g = P;
    later(0.5, () => { if (!sameGame(g)) return; popup(c.x, c.y - 150, pick(['Just what I wanted!', 'My favourite!', 'Yes, please!']), '#ff6f93', 26); sfx.combo(2);
      burst(c.x, c.y - 70, 12, { shape: 'heart', colors: ['#ff5a7a', '#ffd23d'], speed: 240, g: -40, size: 13, life: 0.9 }); });
    save.stats.crave = (save.stats.crave || 0) + 1; if (save.stats.crave >= 10) award('crave_10');
  };
  const draw = screens.play.draw;
  screens.play.draw = function () {
    draw.apply(this, arguments);
    if (!P || !P.free || P.result || P.paused) return;
    for (const c of P.slots) {
      if (!c || !c.crave || c.state !== 'wait') continue;
      const bob = S().reduceMotion ? 0 : Math.sin(T * 2.4 + c.arr) * 3, x = c.x + 66, y = c.y - 96 + bob;
      circ(c.x + 40, c.y - 54 + bob * 0.5, 5, '#ffffff', 2.5, '#d8b8a8'); circ(c.x + 50, c.y - 68 + bob * 0.7, 8, '#ffffff', 2.5, '#d8b8a8');
      circ(x, y, 30, '#ffffff', 3, '#d8b8a8');
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, 27, 0, TAU); ctx.clip(); drawCrave(c.crave, x, y); ctx.restore();
    }
  };
}
STICKERS.push({ id: 'crave_10', name: 'Mind reader', how: 'Give 10 critters the thing they were thinking of', bg: '#fff1c8', draw: r => {
  drawCritter({ kind: 'cat', col: '#ffb36b', acc: 'none', mood: 'happy', blink: 0 }, -r * 0.16, r * 0.2, r * 0.32);
  circ(r * 0.2, -r * 0.18, r * 0.05, '#ffffff', 2, '#d8b8a8'); circ(r * 0.3, -r * 0.3, r * 0.08, '#ffffff', 2, '#d8b8a8');
  circ(r * 0.46, -r * 0.48, r * 0.2, '#ffffff', 2.5, '#d8b8a8'); circ(r * 0.46, -r * 0.5, r * 0.08, '#ff4a5a', 2, '#9a1a2a');
  ctx.beginPath(); ctx.moveTo(r * 0.46, -r * 0.58); ctx.quadraticCurveTo(r * 0.5, -r * 0.66, r * 0.56, -r * 0.66); ctx.lineWidth = 2; ctx.strokeStyle = '#5a8a3a'; ctx.stroke(); } });

// Tap a hanging lamp and it swings (and chimes softly) before settling back.
const lampTaps = {};
function lampSway(x) { const k = lampTaps[x]; if (!k) return 0; const a = T - k; if (a > 3) { delete lampTaps[x]; return 0; } return Math.sin(a * 7) * 0.32 * Math.exp(-a * 1.3); }
{
  const down = screens.play.down;
  screens.play.down = function (p) {
    if (P && !P.result && !P.paused && !P.battle && !P.online && !S().reduceMotion && p.s.y < 72) {
      for (const x of [250, 750]) if (Math.abs(p.s.x - x) < 44 && !lampTaps[x]) { lampTaps[x] = T; tone(x < 500 ? 1046 : 1318, 0.5, { type: 'sine', vol: 0.08 }); tone(x < 500 ? 1568 : 1976, 0.4, { type: 'sine', vol: 0.03, delay: 0.02 }); }
    }
    return down.apply(this, arguments);
  };
}

// Dress-up: a hanger button on a friend's page tries on hats and things, one tap at a time.
// The friend wears its outfit on visits. Best buddies can also wear their gold crown.
const WARDROBE = ['none', 'bow', 'flower', 'glasses', 'shades', 'beanie', 'chefhat', 'scarf', 'partyhat', 'nightcap', 'santa', 'witch', 'flowercrown', 'sunhat', 'hearts'];
const WEAR_NAME = { none: 'Nothing on', bow: 'A bow', flower: 'A flower', glasses: 'Glasses', shades: 'Sunglasses', beanie: 'A beanie', chefhat: 'A chef hat', scarf: 'A scarf', partyhat: 'A party hat', nightcap: 'A nightcap', santa: 'A Santa hat', witch: 'A witch hat', flowercrown: 'A flower crown', sunhat: 'A sun hat', hearts: 'Heart boppers', crown: 'The gold crown' };
const friendWear = kind => {
  const id = save.friendWear?.[kind];
  return id === 'crown' || WARDROBE.includes(id) ? id : undefined;
};
// Frogs' raised eyes leave room only for a bow, a flower or a scarf (as in drawCritter).
const wardrobeOf = kind => { const w = kind === 'frog' ? ['none', 'bow', 'flower', 'scarf'] : WARDROBE; return bestBuddy(kind) ? ['crown', ...w] : w; };
function dressed(who) {
  const w = who && friendWear(who.kind); if (w == null) return who;
  return { ...who, acc: w === 'crown' ? 'none' : w, vip: w === 'crown' && bestBuddy(who.kind), dressed: true };
}
function hangerIcon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-15, 9); ctx.lineTo(0, -1); ctx.lineTo(15, 9); ctx.closePath(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, -5); ctx.arc(3, -8, 4, Math.PI * 0.75, Math.PI * 2.2); ctx.stroke();
  ctx.restore();
}
{
  const pic = friendPic;
  friendPic = function (who, size, mood) { return pic.call(this, dressed(who), size, mood); };
  const spawn = spawnFreeCritter;
  spawnFreeCritter = function (slot) {
    spawn.apply(this, arguments);
    const c = P.slots[slot]; if (!c || !c.friend) return;
    const w = friendWear(c.kind); if (w == null) return;
    if (c.acc0 === undefined) c.acc0 = c.acc; // an outfit is for the visit, not the friend's photo record
    c.dressed = true; c.vip = w === 'crown' && bestBuddy(c.kind); c.acc = w === 'crown' ? 'none' : w;
  };
  const big = screens.friends.drawBig;
  screens.friends.drawBig = function (d) {
    big.apply(this, arguments);
    const q = KINDS[friendBig]; if (!q || !d[q.kind]) return;
    const k = bS('frWear').v; ctx.save(); ctx.translate(372, 352); ctx.scale(k, k);
    roundBtn(30, '#c3a2f2'); soft(() => hangerIcon(0, 2, 1), '#c3a2f2');
    ctx.restore();
  };
  const down = screens.friends.down;
  screens.friends.down = function ({ s }) {
    const d = friendsMemo || (friendsMemo = friendsData());
    if (friendBig >= 0 && Math.hypot(s.x - 372, s.y - 352) < 36) {
      const kind = KINDS[friendBig].kind, f = d[kind]; if (!f) return true;
      const list = wardrobeOf(kind), cur = friendWear(kind) ?? (bestBuddy(kind) ? 'crown' : f.who.acc || 'none'), next = list[(list.indexOf(cur) + 1) % list.length];
      save.friendWear = save.friendWear || {}; save.friendWear[kind] = next; persist();
      for (const key of [...spriteCache.keys()]) if (key.startsWith('friend|' + kind + '|')) spriteCache.delete(key); // try-ons aren't kept
      bS('frWear').kick(-5); sfx.pop(1.2 + Math.random() * 0.2); friendHop = T; sfx.giggle(critterPitch(kind));
      burst(270, 190, 8, { shape: 'star', colors: ['#c3a2f2', '#ffd23d', '#ff9ab5'], speed: 200, g: 60, size: 10, life: 0.7 });
      Voice.say(WEAR_NAME[next] || ''); award('dress_up');
      return true;
    }
    return down.apply(this, arguments);
  };
}
STICKERS.push({ id: 'dress_up', name: 'Dress-up', how: 'Try on a hat for a critter friend', bg: '#efe2ff', draw: r => {
  drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'sunhat', mood: 'happy', blink: 0 }, 0, r * 0.16, r * 0.38); } });

// Song time: in Sing mode, Play a song lights up one friend at a time. Tap the glowing friend and it
// sings the next note of Twinkle Twinkle Little Star. Other friends still sing their own note; nothing is wrong.
let singSong = null;
const TWINKLE = (() => { const C = 262, D = 294, E = 330, F = 349, G = 392, A = 440; return [C, C, G, G, A, A, G, F, F, E, E, D, D, C]; })();
const songBtn = { x: 500, y: 598, w: 300, h: 46 };
function songSinger(hz) {
  const met = SING_ORDER().filter(k => friendsMemo && friendsMemo[k]), pitches = [...new Set(TWINKLE)].sort((a, b) => a - b);
  return met.length ? met[pitches.indexOf(hz) % met.length] : null;
}
{
  const S0 = screens.friends, draw = S0.draw, down = S0.down, enter = S0.enter;
  S0.enter = function () { singSong = null; return enter.apply(this, arguments); };
  S0.draw = function () {
    draw.apply(this, arguments);
    if (!friendSing || friendBig >= 0) { singSong = null; return; }
    if (singSong) {
      const k = songSinger(TWINKLE[singSong.i]), i = KINDS.findIndex(q => q.kind === k);
      if (i >= 0 && !singSong.done) { const p = friendSpot(i), pulse = S().reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(T * 6);
        ctx.save(); ctx.globalAlpha = 0.5 + pulse * 0.5; rr(p.x - 86, p.y - 104, 172, 208, 22); fs(null, 7, '#ffd23d'); ctx.restore();
        starPath(p.x + 62, p.y - 84, 14, 5, 0.5); fs('#ffd23d', 2.5, '#9a6a0a'); }
      for (let j = 0; j < TWINKLE.length; j++) circ(500 + (j - (TWINKLE.length - 1) / 2) * 20, 584, 6, j < singSong.i ? '#ffd23d' : '#efe2ff', 2, '#8a5ae0');
    } else {
      const k = bS('frSong').v; ctx.save(); ctx.translate(songBtn.x, songBtn.y); ctx.scale(k, k);
      button(0, 0, songBtn.w, songBtn.h, '#ffb02e'); fittedLabel('Play a song!', 0, -3, 260, 22, '#ffffff', 700, '#8a5a0a'); ctx.restore();
    }
  };
  S0.down = function (e) {
    const s = e.s;
    if (friendSing && friendBig < 0 && !singSong && inBox(s, songBtn.x, songBtn.y, songBtn.w + 10, songBtn.h + 10)) {
      singSong = { i: 0 }; bS('frSong').kick(-5); sfx.pop(1.3); Voice.say('Tap the glowing friend!');
      return true;
    }
    if (friendSing && friendBig < 0 && singSong && !singSong.done) {
      const want = songSinger(TWINKLE[singSong.i]), i = KINDS.findIndex(q => q.kind === want), p = i >= 0 ? friendSpot(i) : null;
      if (p && inBox(s, p.x, p.y, 160, 196)) {
        bS('fr' + want).kick(6); singNote(want, p.x, p.y, TWINKLE[singSong.i]); singSong.i++;
        if (singSong.i >= TWINKLE.length) {
          singSong.done = true;
          later(0.5, () => { sfx.fanfare(); popup(500, 330, 'Bravo!', '#ffd23d', 48); for (const x of [250, 500, 750]) burst(x, 200, 14, { shape: 'star', colors: CONFETTI, speed: 320, g: 380, size: 11, life: 1.3 });
            Voice.say('Bravo! What a song!'); award('song_twinkle'); });
          const met = SING_ORDER().filter(k => friendsMemo && friendsMemo[k]), song = singSong;
          if (lateHour()) { lullaby(met, song); return true; }
          // Finale: the whole choir sings up and back down, hopping as each one sings.
          [...met, ...met.slice(0, -1).reverse()].forEach((k, j) => later(0.9 + j * 0.11, () => {
            if (singSong !== song || !friendSing || screenName !== 'friends' || friendBig >= 0 || postOpen >= 0) return;
            const i = KINDS.findIndex(q => q.kind === k), p = friendSpot(i); bS('fr' + k).kick(7); singNote(k, p.x, p.y, null, true); }));
          later(1.3 + met.length * 0.22, () => { if (singSong === song) singSong = null; });
        }
        return true;
      }
    }
    return down.apply(this, arguments);
  };
}
STICKERS.push({ id: 'song_twinkle', name: 'Little star', how: 'Play Twinkle Twinkle with your critter choir', bg: '#e4f4ff', draw: r => {
  starPath(0, r * 0.06, r * 0.4, 5, 0.5); fs(glow(0, 0, r * 0.4, '#ffd23d'), 3, '#9a6a0a');
  circ(-r * 0.12, r * 0.02, r * 0.045, INK, 0); circ(r * 0.12, r * 0.02, r * 0.045, INK, 0);
  ctx.beginPath(); ctx.arc(0, r * 0.1, r * 0.08, 0.2, Math.PI - 0.2); ctx.lineWidth = Math.max(2, r * 0.04); ctx.strokeStyle = INK; ctx.stroke();
  for (const [x, y] of [[-0.5, -0.36], [0.48, -0.4]]) { ctx.beginPath(); ctx.ellipse(r * x, r * y, r * 0.07, r * 0.05, -0.4, 0, TAU); fs('#8a5ae0', 2, INK); ctx.beginPath(); ctx.moveTo(r * (x + 0.06), r * (y - 0.02)); ctx.lineTo(r * (x + 0.06), r * (y - 0.24)); ctx.lineWidth = 2; ctx.stroke(); } } });

// Surprise visits: in an ordinary Free Kitchen session, after a few treats a critter friend sometimes
// drops by by itself (today's birthday friend first), bringing its wish if it has tasted dishes here.
{
  const fed = onFed;
  onFed = function (c) {
    fed.apply(this, arguments);
    if (!P || !P.free || P.online || P.friendDay || P.surprise || albumGoal || (albumNext && albumNext.game === P) || P.fedTotal < 3) return;
    P.surprise = 'checked';
    const d = friendsData(), kinds = Object.keys(d); if (!kinds.length) return;
    const bday = birthdayKind(), pickKind = bday && d[bday] && save.bdayDone !== dayNum() ? bday : Math.random() < 0.45 ? pick(kinds) : null;
    if (!pickKind) return;
    const who = d[pickKind].who; P.friendDay = who; P.surprise = 'coming';
    if (pickKind === bday && save.bdayDone !== dayNum()) P.birthday = true;
    const mine = d[pickKind].photos.filter(([s]) => s === P.shop);
    if (mine.length) P.surpriseWish = friendWishPick(who, P.shop); // shown once the friend is at the counter
  };
  const spawn = spawnFreeCritter;
  spawnFreeCritter = function (slot) {
    spawn.apply(this, arguments);
    const c = P.slots[slot];
    if (c && c.friend && P.surprise === 'coming') {
      P.surprise = 'here'; const name = friendName(c.kind);
      if (P.surpriseWish) { P.friendWish = P.surpriseWish; P.surpriseWish = null; }
      const g = P;
      later(1.0, () => { if (!sameGame(g)) return; sfx.bell(); popup(c.x, c.y + 64, name + ' dropped by!', '#ffd23d', 30);
        Voice.say(P.birthday ? name + ' dropped by! It\'s ' + name + '\'s birthday!' : name + ' dropped by to say hi!'); });
    }
  };
}

// Lullaby: in the evening, finishing Twinkle Twinkle sends the choir to sleep. The friends hum down
// the scale one by one and doze off with little z's; tap a sleepy friend to wake it with a yawn.
const lateHour = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
let friendsAsleep = new Set();
function lullaby(met, song) {
  const down = met.slice().reverse();
  down.forEach((k, j) => later(2.4 + j * 0.42, () => {
    if (singSong !== song || !friendSing || screenName !== 'friends' || friendBig >= 0 || postOpen >= 0) return;
    const i = KINDS.findIndex(q => q.kind === k), p = friendSpot(i);
    tone(pnote(10 + SING_ORDER().indexOf(k)) / 2, 0.7, { bus: 'character', type: 'sine', vol: 0.12, attack: 0.08 });
    friendsAsleep.add(k); bS('fr' + k).kick(-3);
    if (j === down.length - 1) { singSong = null; later(0.6, () => { if (screenName === 'friends' && postOpen < 0 && friendBig < 0 && friendsAsleep.size) Voice.say('Good night, friends!'); }); }
  }));
}
function yawn() { tone(520, 0.5, { bus: 'character', type: 'triangle', vol: 0.12, attack: 0.05, slide: 330 }); }
{
  const S0 = screens.friends, draw = S0.draw, down = S0.down, enter = S0.enter;
  S0.enter = function () { friendsAsleep = new Set(); return enter.apply(this, arguments); };
  S0.draw = function () {
    draw.apply(this, arguments);
    if (!friendsAsleep.size || friendBig >= 0) return;
    const d = friendsMemo; if (!d) return;
    KINDS.forEach((q, i) => {
      if (!friendsAsleep.has(q.kind) || !d[q.kind]) return;
      const p = friendSpot(i), k = bS('fr' + q.kind).v;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); circ(0, -26, 58, '#e8ecff', 0); blit(friendPic(d[q.kind].who, 120, 'sleep'), 0, -26, 120, 132); ctx.restore();
      for (let z = 0; z < 2; z++) {
        const a = S().reduceMotion ? 0.3 + z * 0.35 : (T * 0.4 + z / 2 + i * 0.17) % 1;
        ctx.save(); ctx.globalAlpha = a < 0.15 ? a / 0.15 : a > 0.75 ? (1 - a) / 0.25 : 1;
        txt('z', p.x + 40 + a * 26, p.y - 70 - a * 46, 16 + a * 12, '#ffffff', 'center', 700, true, '#5a6ab8'); ctx.restore();
      }
    });
  };
  S0.down = function (e) {
    if (friendsAsleep.size && friendBig < 0 && friendSing && !singSong && inBox(e.s, songBtn.x, songBtn.y, songBtn.w + 10, songBtn.h + 10)) friendsAsleep.clear(); // a new song wakes everyone
    if (friendsAsleep.size && friendBig < 0) {
      for (let i = 0; i < KINDS.length; i++) {
        const k = KINDS[i].kind, p = friendSpot(i);
        if (friendsAsleep.has(k) && inBox(e.s, p.x, p.y, 160, 196)) { friendsAsleep.delete(k); yawn(); bS('fr' + k).kick(6); return true; }
      }
    }
    return down.apply(this, arguments);
  };
}

// Thank-you postcards: after a friend's visit, the friend mails a postcard to the friends book about
// the treat you made. A mailbox on the friends page shows how many are new; tap it to read them.
const POST_MAX = 12, mailBtn = { x: 190, y: 96, w: 110, h: 56 };
let postOpen = -1;
const POST_EXTRA = ['It was so yummy!', 'Come visit me again!', 'You are the best chef!', 'My tummy is so happy!', 'I saved you a hug!'];
function postPhoto(pc) { if (pc.s !== 'bakery' && !SHOPS[pc.s]) return null; const list = save.album && save.album[pc.s]; return pc.p && list ? list.find(ph => albumKey(ph) === pc.p) || null : null; }
function postWords(pc) {
  const ph = postPhoto(pc), title = ph ? albumTitle(pc.s, ph) : null, i = KINDS.findIndex(q => q.kind === pc.k);
  return { title, lead: pc.b ? 'Thank you for my birthday' : 'Thank you for the', extra: pc.b ? 'Best birthday ever!' : POST_EXTRA[(pc.d + i) % POST_EXTRA.length] };
}
function postSay(pc) {
  const w = postWords(pc), name = friendName(pc.k);
  Voice.say('Dear chef. ' + w.lead + ' ' + (w.title ? w.title.join(' ') : 'treat') + '! ' + w.extra + ' Love, ' + name + '.');
}
const postUnread = () => (save.postcards || []).filter(pc => pc.u).length;
{
  const fed = onFed;
  onFed = function (c, it) {
    fed.apply(this, arguments);
    if (!P || !P.free || P.online || !c || !c.friend || !P.friendDay || P.postcardSent) return;
    P.postcardSent = true;
    const shop = P.g ? P.shop : 'bakery'; let key = null;
    try { const ph = albumPhoto(shop, it); if (ph && save.album && (save.album[shop] || []).some(x => albumKey(x) === albumKey(ph))) key = albumKey(ph); } catch (e) { key = null; }
    const list = save.postcards || (save.postcards = []);
    list.unshift({ k: c.kind, s: shop, p: key, d: dayNum(), u: 1, ...(P.birthday ? { b: 1 } : {}) });
    if (list.length > POST_MAX) list.length = POST_MAX;
    persist();
  };
}
function drawPostcard(pc, n, of) {
  ctx.fillStyle = 'rgba(60,30,20,.45)'; ctx.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0);
  ctx.save(); ctx.translate(500, 320); ctx.rotate(-0.012);
  softShadow(-350, -210, 700, 420, 18, 14, 6, 0.25, 4); rr(-350, -210, 700, 420, 18); fs('#fffdf6', 4, '#c98b6a');
  ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(-10, -170); ctx.lineTo(-10, 170); ctx.lineWidth = 2.5; ctx.strokeStyle = '#e6cbb8'; ctx.stroke(); ctx.setLineDash([]);
  // stamp and postmark
  rr(250, -186, 74, 86, 6); fs('#ffe2ea', 3, '#e58aa5'); heartIcon(287, -146, 18, true);
  ctx.beginPath(); ctx.arc(226, -138, 30, 0, TAU); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(138,90,224,.45)'; ctx.stroke();
  for (const dy of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(150, -138 + dy); ctx.quadraticCurveTo(175, -146 + dy, 196, -138 + dy); ctx.stroke(); }
  ctx.restore();
  const ph = postPhoto(pc), w = postWords(pc), d = friendsMemo || {};
  if (ph) { ctx.save(); ctx.translate(326, 320); ctx.rotate(-0.06); polaroid(pc.s, ph, 0, 0, 1.12, false, false); ctx.restore(); }
  else { circ(326, 300, 110, '#ffe9f0', 0); const f = d[pc.k]; if (f) blit(friendPic(f.who, 200, 'happy'), 326, 300, 200, 220); }
  fittedLabel('Dear chef,', 640, 210, 300, 26, '#8a6a5a');
  fittedLabel(w.lead, 640, 256, 320, 24, INK);
  if (w.title) { fittedLabel(w.title[0], 640, 296, 320, 28, '#c2456e'); fittedLabel(w.title[1] + '!', 640, 332, 320, 28, '#c2456e'); }
  else fittedLabel('treat!', 640, 300, 320, 28, '#c2456e');
  fittedLabel(w.extra, 640, 384, 320, 22, INK);
  fittedLabel('Love, ' + friendName(pc.k), 610, 448, 220, 26, '#8a5ae0');
  const f = d[pc.k]; if (f) blit(friendPic(f.who, 84, 'happy'), 760, 438, 84, 92);
  if (of > 1) {
    for (const [x, dir] of [[110, -1], [890, 1]]) { circ(x, 320, 32, '#fff8ee', 3.5, '#c98b6a'); ctx.beginPath(); ctx.moveTo(x + dir * 12, 320); ctx.lineTo(x - dir * 8, 306); ctx.lineTo(x - dir * 8, 334); ctx.closePath(); fs('#c98b6a', 0); }
    rr(442, 548, 116, 36, 18); fs('#fff8ee', 3, '#c98b6a'); fittedLabel((n + 1) + ' of ' + of, 500, 567, 100, 20, INK);
  }
}
{
  const S0 = screens.friends, draw = S0.draw, down = S0.down, enter = S0.enter;
  S0.enter = function () {
    postOpen = -1; const r = enter.apply(this, arguments);
    if (friendBig < 0 && postUnread()) later(2.6, () => { if (screenName === 'friends' && postOpen < 0 && friendBig < 0 && !friendSing && postUnread()) { bS('frMail').kick(8); Voice.say('You\'ve got mail!'); } });
    return r;
  };
  S0.draw = function () {
    draw.apply(this, arguments);
    const list = save.postcards || [];
    if (list.length && friendBig < 0 && postOpen < 0 && !singSong) {
      const un = postUnread(), wob = un && !S().reduceMotion ? Math.sin(T * 5) * 0.06 * (Math.sin(T * 1.3) > 0.6 ? 1 : 0) : 0;
      const k = bS('frMail').v; ctx.save(); ctx.translate(mailBtn.x, mailBtn.y); ctx.rotate(wob); ctx.scale(k, k);
      button(0, 0, mailBtn.w, mailBtn.h, '#7ac6ff');
      rr(-26, -16, 52, 34, 5); fs('#ffffff', 3, '#3a7ab8'); ctx.beginPath(); ctx.moveTo(-26, -14); ctx.lineTo(0, 6); ctx.lineTo(26, -14); ctx.lineWidth = 3; ctx.strokeStyle = '#3a7ab8'; ctx.stroke();
      if (un) { circ(44, -24, 15, '#ff5a7a', 3, '#ffffff'); txt(String(un), 44, -23, 17, '#ffffff', 'center', 700); }
      ctx.restore();
    }
    if (postOpen >= 0 && list[postOpen]) drawPostcard(list[postOpen], postOpen, list.length);
  };
  S0.down = function (e) {
    const s = e.s, list = save.postcards || [];
    if (postOpen >= 0) {
      if (list.length > 1 && inBox(s, 110, 320, 88, 88)) { postOpen = (postOpen + list.length - 1) % list.length; sfx.pop(1.1); postSay(list[postOpen]); return true; }
      if (list.length > 1 && inBox(s, 890, 320, 88, 88)) { postOpen = (postOpen + 1) % list.length; sfx.pop(1.1); postSay(list[postOpen]); return true; }
      if (inBox(s, 500, 320, 700, 420)) { postSay(list[postOpen]); sfx.pop(1.2); return true; }
      postOpen = -1; sfx.pop(0.9); return true;
    }
    if (list.length && friendBig < 0 && !singSong && inBox(s, mailBtn.x, mailBtn.y, mailBtn.w + 10, mailBtn.h + 10)) {
      postOpen = 0; bS('frMail').kick(-5); sfx.pop(1.3); postSay(list[0]);
      list.forEach(pc => { delete pc.u; }); persist();
      return true;
    }
    return down.apply(this, arguments);
  };
  const hud = hudButtons;
  hudButtons = function () {
    if (screenName === 'friends' && postOpen >= 0) { const B = hudB(), m = 14; return [{ id: 'back', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => { postOpen = -1; sfx.pop(0.9); } }]; }
    return hud();
  };
}
