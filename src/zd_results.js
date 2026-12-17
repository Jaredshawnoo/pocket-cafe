// The end-of-day card shows the album photos taken that day, pinned in its top corner.
{
  const served = stickerServed;
  stickerServed = function (it) {
    const before = albumPop;
    served(it);
    if (P && albumPop && albumPop !== before && albumPop.shop === P.shop) {
      if (!P.dayPhotos) { P.dayPhotos = []; dropStills(); } // last day's pinned photos can go
      P.dayPhotos.push(albumPop.photo);
    }
  };
}
{
  const draw = drawResult;
  drawResult = function () {
    draw.apply(this, arguments);
    const r = P.result, ph = P.dayPhotos;
    if (!r || P.practice || r.details || r.code || r.chal || r.team || !ph || !ph.length) return; // never over the Challenge-a-friend code
    const shop = P.shop || 'bakery', show = ph.slice(-3), t = r.t - 1.0;
    if (t < 0) return;
    const k = easeOutBack(Math.min(1, r.t * 3)), pk = easeOutBack(Math.min(1, t * 3));
    ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
    ctx.save(); ctx.translate(734, 212); ctx.scale(pk, pk);
    show.forEach((p, j) => {
      const a = (j - (show.length - 1) / 2) * 0.2 + 0.08, x = (j - (show.length - 1) / 2) * 14;
      ctx.save(); ctx.translate(x, Math.abs(j - (show.length - 1) / 2) * 6); ctx.rotate(a);
      blit(polaroidStill(shop, p), 0, 3, 170 * 0.42, 210 * 0.42); ctx.restore();
    });
    const words = ph.length === 1 ? '+1 photo!' : '+' + ph.length + ' photos!';
    ctx.font = `700 18px ${FONT}`; const w = ctx.measureText(words).width + 26;
    ctx.save(); ctx.rotate(-0.06); rr(-w / 2, 40, w, 30, 15); fs('#ff5a7a', 2.5, '#b02a50'); txt(words, 0, 56, 18, '#ffffff', 'center', 700); ctx.restore();
    ctx.restore(); ctx.restore();
    if (!r.photoSnd) { r.photoSnd = true; sfx.shutter(); }
  };
}
