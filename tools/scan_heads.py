"""Measure the studio portraits at build time. No image decoding in the game."""
import argparse
import hashlib
import json
import math
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1] / 'src/art/wear'
OUTPUT = ROOT / 'heads.json'


def eye_box(image, x, y, radius):
    """Find the dark connected iris near a pose landmark, ignoring the eyebrow."""
    pixels = set()
    for j in range(max(0, y-radius), min(image.height, y+radius+1)):
        for i in range(max(0, x-radius), min(image.width, x+radius+1)):
            r, g, b, a = image.getpixel((i, j))
            if a > 180 and r < 100 and g < 59 and b < 50:
                pixels.add((i, j))
    if not pixels:
        raise ValueError('no eye near pose landmark')
    seed = min(pixels, key=lambda p: ((p[0]-x)**2 + (p[1]-y)**2, p))
    pixels.remove(seed)
    region = [seed]
    for i, j in region:
        for point in ((i-1, j), (i+1, j), (i, j-1), (i, j+1)):
            if point in pixels:
                region.append(point)
                pixels.remove(point)
    xs, ys = zip(*region)
    if len(region) < radius**2 * .2 or max(ys)-min(ys) >= 2*radius:
        raise ValueError(f'unreliable eye measurement at {x},{y}')
    return [min(xs), min(ys), max(xs), max(ys)]


def scan(image, shape, pose, guide):
    # Portrait pixels are the common unit. The artist's 240-wide pose
    # locates the eyes and defines the origin shared with the face renderer.
    w, h = image.size
    lx, ly, rx, ry, cx, cy = (v*w/240 for v in pose[:6])
    span = shape['head'][1]
    eyes = [eye_box(image, round(x), round(y), round(.13*span))
            for x, y in [(lx, ly), (rx, ry)]]
    (x1, y1), (x2, y2) = [((l+r)/2, (t+b)/2) for l, t, r, b in eyes]
    tilt = math.atan2(y2-y1, x2-x1)
    pose_tilt = math.atan2(ry-ly, rx-lx)
    if x2 <= x1 or abs(tilt-pose_tilt) > .12:
        raise ValueError('check the left and right eye landmarks')
    c, s = math.cos(tilt), math.sin(tilt)
    alpha = image.getchannel('A').load()

    def inside(x, y):
        u, v = round(cx+c*x-s*y), round(cy+s*x+c*y)
        return 0 <= u < w and 0 <= v < h and alpha[u, v] >= 128

    # Trace the visible top including ears, tufts and spines. A hidden
    # skull is supplied separately so it never follows an ear tip.
    top = []
    for x in range(-w, w+1, max(2, round(span/70))):
        y = next((v for v in range(-w, round(span*.35)) if inside(x, v)), None)
        if y is not None:
            top.append([x, y])
    dome = guide.get('dome', median(y for x, y in top if abs(x) < span*.04))
    eye_top = min((t-cy)*c - ((l+r)/2-cx)*s for l, t, r, b in eyes)
    raised = guide.get('raisedEyes', False)
    if not raised and eye_top-dome < span*.13:
        raise ValueError('insufficient forehead, check the dome guide')
    # Keep a third of the brow clear. A raised eye needs the full brim
    # above its socket, while small crowns can sit in the dip.
    depth = round(dome + (eye_top-dome)*(.60 if guide.get('fluff') else .65))
    if raised:
        depth = round(min(y for _, y in top) + span*.025)
    crest = round(dome + span*.083)
    row = round(span*.12 if raised else depth+span*.065)
    # Follow the connected skull outwards. Skip detached floppy ears.
    def edge(side, y):
        i = 0
        while inside(side*i, y):
            i += 1
        return side*(i-1)
    near, far = [median(edge(side, y) for y in range(row-5, row+6)) for side in (-1, 1)]
    if not .65*span < far-near < 1.16*span or not near < 0 < far:
        raise ValueError('unreliable temple span')
    # The top trace also gives a solid head-only clip for cast shadows.
    # Transform to native portrait coordinates once, never per frame.
    contour = [[round(cx+c*x-s*y), round(cy+s*x+c*y)] for x, y in top]
    result = dict(guide, eyes=eyes, tilt=round(tilt, 6), turn=round(math.degrees(tilt-pose_tilt), 3),
                  contour=contour, temples=[near, far], row=row, dome=dome,
                  eyeTop=round(eye_top, 1), depth=depth, crest=crest)
    if guide.get('ears'):
        if len(guide['ears']) != 2:
            raise ValueError('expected a near and a far ear guide')
        # The peak of each ear is visible, even when its root is hidden.
        result['tips'] = [min((q for q in contour if (q[0]-cx)*side > span*.08),
                              key=lambda q: q[1]) for side in (-1, 1)]
    return result


def lower_edge(path):
    """The lowest opaque pixel in each strip, in fractions of the image height."""
    from PIL import Image
    with Image.open(path) as im:
        alpha = im.convert('RGBA').getchannel('A')
        w, h = im.size
        edge = []
        for i in range(64):
            strip = alpha.crop((i*w//64, 0, (i+1)*w//64, h))
            box = strip.point(lambda a: 255 if a > 96 else 0).getbbox()
            edge.append(round(box[3]/h, 4) if box else 0)
        return edge


def profiles(studio, paint, force=False, check=False):
    guides = json.loads((ROOT/'head-guides.json').read_text())
    chefs = studio['chefs']
    if set(chefs) != set(guides):
        raise ValueError(f'Update head-guides.json for {sorted(set(chefs) ^ set(guides))}')
    sources = {}
    for kind, shape in chefs.items():
        name = 'chefb-'+kind
        sources[kind] = [shape['head'], paint['poses'][name], studio['sizes'][name],
                         hashlib.sha256((ROOT/'studio'/(name+'.webp')).read_bytes()).hexdigest()]
    hats = {}
    for name, spec in paint['items'].items():
        if spec['by'] == 'seat' and name not in ('toque', 'cap', 'starcap', 'beanie', 'beret',
                'santa', 'nightcap', 'visor', 'citrusvisor', 'headband'):
            hats[name] = ROOT / ('studio' if name in studio['sizes'] else 'paint') / (name+'.webp')
    hat_sources = {key: hashlib.sha256(path.read_bytes()).hexdigest() for key, path in hats.items()}
    digest = hashlib.sha256(Path(__file__).read_text().encode() +
                            json.dumps([guides, sources, hat_sources], sort_keys=True).encode()).hexdigest()
    saved = json.loads(OUTPUT.read_text()) if OUTPUT.exists() else {}
    if not force and not check and saved.get('source') == digest:
        return saved
    from PIL import Image
    heads = {}
    for kind, shape in chefs.items():
        name = 'chefb-'+kind
        with Image.open(ROOT/'studio'/(name+'.webp')) as image:
            if list(image.size) != studio['sizes'][name]:
                raise ValueError(f'{name}: studio dimensions differ from WebP')
            try:
                heads[kind] = scan(image.convert('RGBA'), shape, paint['poses'][name], guides[kind])
            except ValueError as exc:
                raise ValueError(f'{name}: {exc}') from exc
    result = dict(source=digest, heads=heads, hems={k: lower_edge(p) for k, p in hats.items()})
    if check:
        if result != saved:
            raise SystemExit('Stale head profiles. Run python tools/scan_heads.py and rebuild.')
    else:
        OUTPUT.write_text(json.dumps(result, separators=(',', ':'))+'\n')
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify without rewriting')
    args = parser.parse_args()
    heads = profiles(json.loads((ROOT/'studio.json').read_text()),
                     json.loads((ROOT/'paint.json').read_text()), force=True, check=args.check)['heads']
    for kind, p in heads.items():
        print(kind, p['temples'], p['dome'], p['depth'], p['crest'], p['eyeTop'], p['turn'])
