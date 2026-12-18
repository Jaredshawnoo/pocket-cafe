"""Builds src/o_paint.js: the painted wardrobe (Jared, Dec 18 2026: use the plan from
docs/research/reports/Dress up accessory fitting.md).

- Every item is one picture painted in the characters' own style (Figma, src/art/wear/paint/<id>.webp, cut from the
  sheets by tools/art/cutwear.py). Glasses get see-through lenses here: the empty holes in the frame are found and
  filled with a light tint and a glare stroke, so the chef's eyes always show.
- Every chef picture (chefb-<kind>, the one chef picture used everywhere) gets its own layers cut from itself:
  its ears (left and right, found by opening the head's outline with a big round brush: whatever the brush can't
  reach above the eyes is ear, tuft or horn) and its holding paw (flood-filled from the grip point FIT gives, up to the
  picture's own outlines, then grown a little to take the outline too). The game draws these again on top of an item
  (ears in front of a hat, the paw round a handle) or rubs the ears out under a knit hat. Masks are only ever the
  picture's own pixels, so nothing is repainted. Each guest mood picture of an animal with ears (<kind>-happy|wait|upset)
  gets its ears the same way, so hats on guests hide or show the ears as they do on the chef.
- src/art/wear/paint.json holds the hand-set numbers: each item's anchor and size, each animal's ear rule per hat and
  any small nudges (fitted on the review sheets, tools/test/paint-sheets.mjs).

Output: PAINT_SRC {id: [w, h, base64 webp]}, PAINT_LENS {id: [[x, y, r], ...]} (lens centres and radii, fractions of the
item's width and height), PAINT_CHEF {picture: {ears: [[x, y, w, h, b64, b64 of its solid shape, (guests) b64 of the shape with its base], ...] or [], paw: [x, y, w, h, b64] or null,
ec: [[x, y], ...]}} (fractions of the picture). build.py adds PAINT (paint.json itself) on every build, so a nudge needs no rebuild here. build.py runs it when an input is newer.
Needs Pillow, numpy and scipy."""
import glob, io, base64, os, json, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'src')
ITEMS = os.path.join(SRC, 'art', 'wear', 'paint'); CHARS = os.path.join(SRC, 'art', 'characters'); OUT = os.path.join(SRC, 'o_paint.js')
CFG = json.load(open(os.path.join(SRC, 'art', 'wear', 'paint.json')))
CHEF_H = 420  # the chef pictures' height in o_charpics.js (tools/charpics.py)
GUEST_H = 360  # the guests' (customers')

def b64(im, q=88, lossless=False):
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=q, alpha_quality=100, method=6, lossless=lossless); return base64.b64encode(buf.getvalue()).decode()

def charpics_tables():
    """HEAD and FIT from tools/charpics.py (the module's top half, without running its build)."""
    p = os.path.join(HERE, 'charpics.py'); src = open(p).read(); env = {'__file__': p}
    exec(src.split('\ndef ')[0], env); return env['HEAD'], env['FIT']

LENS = {  # the tint each pair of lenses gets: rgba, and the glare's strength
    'glasses': ((255, 255, 255, 34), 150), 'shades': ((38, 30, 44, 150), 120), 'pinkspecs': ((255, 190, 214, 46), 150),
    'diamondspecs': ((214, 236, 255, 52), 170), 'monocle': ((255, 255, 255, 34), 150)}

def lenses(id_, im):
    """Fills the frame's empty holes (the lenses) with the tint and a glare stroke; returns the picture and the holes."""
    A = np.array(im); al = A[:, :, 3]; H, W = al.shape
    holes, n = ndimage.label(al < 60); found = []
    for i in range(1, n + 1):
        m = holes == i; ys, xs = np.where(m)
        if ys.min() == 0 or xs.min() == 0 or ys.max() == H - 1 or xs.max() == W - 1: continue  # the outside
        if len(xs) < W * H * 0.01: continue
        found.append((xs.mean(), ys.mean(), (len(xs) / np.pi) ** 0.5, m))
    found.sort(key=lambda f: f[0]); tint, glare = LENS[id_]
    S = 4; big = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    for x, y, r, m in found:
        g = r * 0.62  # a glare stroke across the top left of each lens, one direction for both
        d.line([((x - g * 0.55) * S, (y - g * 0.1) * S), ((x - g * 0.05) * S, (y - g * 0.62) * S)], fill=(255, 255, 255, glare), width=int(max(2, r * 0.16) * S))
        d.line([((x - g * 0.1) * S, (y + g * 0.25) * S), ((x + g * 0.12) * S, (y - g * 0.02) * S)], fill=(255, 255, 255, int(glare * 0.6)), width=int(max(1.5, r * 0.08) * S))
    big = np.array(big.resize((W, H), Image.LANCZOS))
    out = A.copy()
    for x, y, r, m in found:
        mm = ndimage.binary_dilation(m, iterations=2) & (al < 250)  # (under the frame's soft inner edge too)
        base = np.zeros((H, W, 4), float); base[:] = tint
        g = big.astype(float); ga = g[:, :, 3:4] / 255
        col = base[:, :, :3] * (1 - ga) + g[:, :, :3] * ga; a = np.maximum(base[:, :, 3:4], g[:, :, 3:4])
        lay = np.concatenate([col, a], 2)
        # the lens goes under the frame: frame over lens
        fa = out[:, :, 3:4].astype(float) / 255; la = lay[:, :, 3:4] / 255
        oa = fa + la * (1 - fa); oc = (out[:, :, :3] * fa + lay[:, :, :3] * la * (1 - fa)) / np.maximum(oa, 1e-6)
        sel = mm[:, :, None]
        out[:, :, :3] = np.where(sel, oc, out[:, :, :3]).astype(np.uint8); out[:, :, 3:4] = np.where(sel, oa * 255, out[:, :, 3:4]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA'), [[round(x / W, 4), round(y / H, 4), round(r / W, 4)] for x, y, r, m in found]

def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r

def chef_layers(name, HEAD, FIT):
    im = Image.open(os.path.join(CHARS, name + '.webp')).convert('RGBA'); A = np.array(im); H, W = A.shape[:2]; al = A[:, :, 3] > 128
    chef = name.startswith('chefb-'); kind = name.split('-', 1)[1] if chef else name.split('-', 1)[0]
    k = (CHEF_H if chef else GUEST_H) / H; out = {'ears': [], 'paw': None, 'ec': []}
    def layer(m, box=None):  # (box: a larger mask whose bounds the layer takes, so a hole that reaches further fits it)
        m = ndimage.binary_dilation(m, iterations=1) & (A[:, :, 3] > 0)
        ys, xs = np.where(m if box is None else m | box); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        L = A[y0:y1, x0:x1].copy(); L[:, :, 3] = np.where(m[y0:y1, x0:x1], L[:, :, 3], 0)
        Li = Image.fromarray(L, 'RGBA'); Li = Li.resize((max(1, round(Li.size[0] * k)), max(1, round(Li.size[1] * k))), Image.LANCZOS)
        return [round(x0 / W, 5), round(y0 / H, 5), round((x1 - x0) / W, 5), round((y1 - y0) / H, 5), b64(Li, 92)]
    hd = HEAD[name]; hw = (hd[1] - hd[0]) * W; eye = hd[3] * H; chin = hd[4] * H
    if kind in CFG['eared']:
        r = int(hw * 0.26); up = al.copy(); up[int(chin):] = False; pad = r + 2
        f = min(1.0, 42 / r)  # (a big head is opened at a smaller size: the same shape, far quicker)
        if f < 1:
            sm = np.array(Image.fromarray(up.astype(np.uint8) * 255).resize((round(W * f), round(H * f)), Image.BILINEAR)) > 127
            rs, ps = max(1, round(r * f)), max(1, round(r * f)) + 2
            o = ndimage.binary_opening(np.pad(sm, ps), structure=disk(rs))[ps:-ps, ps:-ps]
            op = np.array(Image.fromarray(o.astype(np.uint8) * 255).resize((W, H), Image.BILINEAR)) > 127
        else:
            op = ndimage.binary_opening(np.pad(up, pad), structure=disk(r))[pad:-pad, pad:-pad]
        ears = up & ~ndimage.binary_dilation(op, iterations=1); ears[int(eye):] = False
        lab, n = ndimage.label(ears); comps = []
        for i in range(1, n + 1):
            m = lab == i
            if m.sum() > hw * hw * 0.01:
                ys, xs = np.where(m)
                # out to the ear's soft outer edge (the half-see-through outline), but never into the head
                m = ndimage.binary_dilation(m, iterations=5) & (A[:, :, 3] > 0) & ~op; m[int(eye):] = False
                comps.append((xs.mean(), ys.mean(), m))
        comps.sort(key=lambda c: c[0])
        for x, y, m in comps:
            mm = ndimage.binary_dilation(m, iterations=2)  # and a solid copy of its shape, to rub the ear out cleanly
            big = None
            if not chef:  # (and for a guest under a hat, its ear base too: grown down into the top of the head, which the hat covers)
                big = ndimage.binary_dilation(m, structure=disk(max(2, round(hw * 0.07)))) & (A[:, :, 3] > 0); big[int(hd[2] * H + (eye - hd[2] * H) * 0.45):] = False
                big |= mm
            L = layer(m, big); y0, x0 = round(L[1] * H), round(L[0] * W); hh, ww = round(L[3] * H), round(L[2] * W)
            def solid(q):
                hole = np.zeros((hh, ww, 4), np.uint8); hole[q[y0:y0 + hh, x0:x0 + ww]] = (255, 255, 255, 255)
                return b64(Image.fromarray(hole, 'RGBA').resize((max(1, round(ww * k)), max(1, round(hh * k))), Image.LANCZOS), 80)
            out['ears'].append(L + [solid(mm)] + ([solid(big)] if big is not None else [])); out['ec'].append([round(x / W, 4), round(y / H, 4)])
    if 'grip' not in FIT.get(name, {}): return out  # (guests hold nothing)
    g = FIT[name]['grip']; cx, cy, R = g[0] * W, g[1] * H, g[3] * W * 2.2
    yy, xx = np.mgrid[:H, :W]; circ = (xx - cx) ** 2 + (yy - cy) ** 2 < R * R
    c0 = A[int(cy), int(cx), :3].astype(int); d = np.sqrt(((A[:, :, :3].astype(int) - c0) ** 2).sum(2))
    lab, _ = ndimage.label((A[:, :, 3] > 100) & circ & (d < 60)); l = lab[int(cy), int(cx)]
    if l:
        reg = ndimage.binary_fill_holes(lab == l)
        out['paw'] = layer(ndimage.binary_dilation(reg, iterations=4) & (A[:, :, 3] > 0) & circ)
    return out

def main():
    HEAD, FIT = charpics_tables(); src = {}; lens = {}
    for f in sorted(glob.glob(os.path.join(ITEMS, '*.webp'))):
        id_ = os.path.basename(f)[:-5]; im = Image.open(f).convert('RGBA')
        if id_ in LENS: im, lens[id_] = lenses(id_, im)
        src[id_] = [im.size[0], im.size[1], b64(im)]
    chefs = {}
    for f in sorted(glob.glob(os.path.join(CHARS, 'chefb-*.webp'))):
        n = os.path.basename(f)[:-5]; chefs[n] = chef_layers(n, HEAD, FIT)
    for kind in CFG['eared']:  # each guest mood of an animal with ears: its ears too, for hats on guests
        for mood in ('happy', 'wait', 'upset'):
            n = kind + '-' + mood
            if os.path.exists(os.path.join(CHARS, n + '.webp')) and n in HEAD: chefs[n] = chef_layers(n, HEAD, FIT)
    js = ('// Built by tools/paint.py from src/art/wear (the painted wardrobe). Do not edit.\n'
          'const PAINT_SRC = ' + json.dumps(src, separators=(',', ':')) + ';\n'
          'const PAINT_LENS = ' + json.dumps(lens, separators=(',', ':')) + ';\n'
          'const PAINT_CHEF = ' + json.dumps(chefs, separators=(',', ':')) + ';\n/*PAINT*/\n'
          '')
    open(OUT, 'w').write(js); print('o_paint.js', len(js), 'items', len(src), 'chefs', len(chefs))

if __name__ == '__main__': main()
