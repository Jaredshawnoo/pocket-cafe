"""Builds src/o_wear.js from src/art/wear/<animal>.svg: the chef wardrobe's pieces drawn for each animal (the wear
reference, STYLE-GUIDE.md). build.py runs it when an SVG is newer than the generated file. Standard library only.

An animal's SVG holds one group per picture it has art for, <g data-pic="chefb-bear" transform="translate(..)">, with:
  - <image class="ref" href="../characters/<picture>.webp"> the picture itself, to draw on (ignored by the build);
  - <g id="<itemId>" data-slot="hat|face|cheek|blush|clip|neck|held"> one per piece, its parts in <g data-layer="back">
    (drawn behind the picture: headbands over the head, the back of a brim) and <g data-layer="front">, and an optional
    data-over="<name>" naming the over-path drawn on top of it;
  - <g id="over-<name>"> paths of the picture that are drawn again on top of a piece (ears through a hat, the paw over
    a handle), in that picture's own coordinates.
Coordinates inside a data-pic group are that picture's pixels in src/art/characters (the group's own transform only
places it beside the others in an editor). A piece drawn on one picture is reused on the animal's other pictures,
moved, sized and turned by their fit points (FIT in tools/charpics.py), unless that picture has its own.

Shapes: path, circle, ellipse, rect, polygon, polyline, line; fill and stroke as #rrggbb (or none), stroke-width,
opacity, fill-opacity, stroke-opacity, attributes or style; linear and radial gradients in <defs> (userSpaceOnUse or
objectBoundingBox); transform on any element or group (translate, scale, rotate, matrix, skewX, skewY).

Output, per animal: { base, size: {picture: [w, h]}, pics: {picture: {item: {slot, over, back, front, box}}},
over: {picture: {name: [ops]}} }. An op is [d, fill, stroke, width, matrix|0, alpha]; a gradient fill is
{l: [x1, y1, x2, y2, stops]} or {r: [cx, cy, r, fx, fy, stops]}, stops [[offset, '#rrggbb', alpha]]."""
import glob, json, math, os, re, sys
import xml.etree.ElementTree as ET
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'src', 'art', 'wear'); OUT = os.path.join(HERE, '..', 'src', 'o_wear.js')
CHARS = os.path.join(HERE, '..', 'src', 'art', 'characters')
SVG = '{http://www.w3.org/2000/svg}'
SLOTS = {'hat', 'face', 'cheek', 'blush', 'clip', 'neck', 'held'}
I = (1, 0, 0, 1, 0, 0)
def mul(a, b):  # a then b applied to points: a * b
    return (a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5])
def parse_tf(s):
    m = I
    for name, args in re.findall(r'(\w+)\s*\(([^)]*)\)', s or ''):
        v = [float(x) for x in re.findall(r'[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?', args)]
        if name == 'translate': t = (1, 0, 0, 1, v[0], v[1] if len(v) > 1 else 0)
        elif name == 'scale': t = (v[0], 0, 0, v[1] if len(v) > 1 else v[0], 0, 0)
        elif name == 'rotate':
            a = math.radians(v[0]); c, s_ = math.cos(a), math.sin(a); t = (c, s_, -s_, c, 0, 0)
            if len(v) == 3: t = mul(mul((1, 0, 0, 1, v[1], v[2]), t), (1, 0, 0, 1, -v[1], -v[2]))
        elif name == 'matrix': t = tuple(v)
        elif name == 'skewX': t = (1, 0, math.tan(math.radians(v[0])), 1, 0, 0)
        elif name == 'skewY': t = (1, math.tan(math.radians(v[0])), 0, 1, 0, 0)
        else: raise ValueError('transform ' + name)
        m = mul(m, t)
    return m
def apply(m, x, y): return (m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5])
NUM = r'[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?'
def path_points(d):
    """Every point and control point of a path, absolute (for its box), and a check that it parses."""
    toks = re.findall(r'[MmLlHhVvCcSsQqTtAaZz]|' + NUM, d); pts = []; i = 0; cmd = None; x = y = sx = sy = 0
    n = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'C': 6, 'S': 4, 'Q': 4, 'T': 2, 'A': 7, 'Z': 0}
    while i < len(toks):
        if re.match('[A-Za-z]', toks[i]): cmd = toks[i]; i += 1
        if cmd is None: raise ValueError('path: ' + d[:40])
        C = cmd.upper(); rel = cmd != C
        if C == 'Z': x, y = sx, sy; cmd = None; continue
        v = [float(t) for t in toks[i:i + n[C]]]; i += n[C]
        if len(v) < n[C]: raise ValueError('path: ' + d[:40])
        if C == 'H': x = v[0] + (x if rel else 0); pts.append((x, y))
        elif C == 'V': y = v[0] + (y if rel else 0); pts.append((x, y))
        elif C == 'A':
            ex, ey = v[5] + (x if rel else 0), v[6] + (y if rel else 0); r = max(abs(v[0]), abs(v[1]))
            pts += [(ex, ey), ((x + ex) / 2 - r, (y + ey) / 2 - r), ((x + ex) / 2 + r, (y + ey) / 2 + r)]; x, y = ex, ey
        else:
            for k in range(0, len(v), 2): pts.append((v[k] + (x if rel else 0), v[k + 1] + (y if rel else 0)))
            x, y = pts[-1]
        if C == 'M': sx, sy = x, y; cmd = 'l' if rel else 'L'
    return pts
def shape_d(el):
    t = el.tag.replace(SVG, ''); g = lambda k, dflt=0: float(el.get(k, dflt))
    if t == 'path': return el.get('d')
    if t == 'circle': cx, cy, r = g('cx'), g('cy'), g('r'); return f'M{cx - r},{cy}A{r},{r} 0 1 0 {cx + r},{cy}A{r},{r} 0 1 0 {cx - r},{cy}Z'
    if t == 'ellipse': cx, cy, rx, ry = g('cx'), g('cy'), g('rx'), g('ry'); return f'M{cx - rx},{cy}A{rx},{ry} 0 1 0 {cx + rx},{cy}A{rx},{ry} 0 1 0 {cx - rx},{cy}Z'
    if t == 'rect':
        x, y, w, h = g('x'), g('y'), g('width'), g('height'); rx = min(g('rx', el.get('ry', 0)), w / 2); ry = min(g('ry', el.get('rx', 0)), h / 2)
        if not rx: return f'M{x},{y}H{x + w}V{y + h}H{x}Z'
        return f'M{x + rx},{y}H{x + w - rx}A{rx},{ry} 0 0 1 {x + w},{y + ry}V{y + h - ry}A{rx},{ry} 0 0 1 {x + w - rx},{y + h}H{x + rx}A{rx},{ry} 0 0 1 {x},{y + h - ry}V{y + ry}A{rx},{ry} 0 0 1 {x + rx},{y}Z'
    if t in ('polygon', 'polyline'):
        p = re.findall(NUM, el.get('points')); return 'M' + ' '.join(f'{p[k]},{p[k + 1]}' for k in range(0, len(p), 2)) + ('Z' if t == 'polygon' else '')
    if t == 'line': return f"M{g('x1')},{g('y1')}L{g('x2')},{g('y2')}"
    return None
def style(el, inherited):
    st = dict(inherited); st.pop('opacity', None)
    for k in ('fill', 'stroke', 'stroke-width', 'opacity', 'fill-opacity', 'stroke-opacity', 'stop-color', 'stop-opacity'):
        if el.get(k) is not None: st[k] = el.get(k)
    for part in (el.get('style') or '').split(';'):
        if ':' in part: k, v = part.split(':', 1); st[k.strip()] = v.strip()
    st['_alpha'] = inherited.get('_alpha', 1) * float(st.get('opacity', 1))
    return st
def color(v):
    v = (v or '').strip()
    if re.fullmatch(r'#[0-9a-fA-F]{6}', v): return v.lower()
    if re.fullmatch(r'#[0-9a-fA-F]{3}', v): return '#' + ''.join(c * 2 for c in v[1:]).lower()
    raise ValueError('colour ' + v)
def paint(v, grads, pts):
    v = (v or 'none').strip()
    if v == 'none': return None
    m = re.fullmatch(r'url\(#([^)]+)\)', v)
    if not m: return color(v)
    gr = grads[m.group(1)]; stops = gr['stops']
    if gr['bbox']:
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; x0, y0, w, h = min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)
        X = lambda f: round(x0 + f * w, 2); Y = lambda f: round(y0 + f * h, 2)
        if gr['t'] == 'l': return {'l': [X(gr['x1']), Y(gr['y1']), X(gr['x2']), Y(gr['y2']), stops]}
        return {'r': [X(gr['cx']), Y(gr['cy']), round(gr['r'] * max(w, h), 2), X(gr['fx']), Y(gr['fy']), stops]}
    if gr['t'] == 'l': return {'l': [gr['x1'], gr['y1'], gr['x2'], gr['y2'], stops]}
    return {'r': [gr['cx'], gr['cy'], gr['r'], gr['fx'], gr['fy'], stops]}
def gradients(root):
    out = {}
    for el in root.iter():
        t = el.tag.replace(SVG, '')
        if t not in ('linearGradient', 'radialGradient'): continue
        if el.get('gradientTransform'): raise ValueError('gradientTransform is not supported (' + el.get('id') + ')')
        bbox = el.get('gradientUnits', 'objectBoundingBox') != 'userSpaceOnUse'
        f = lambda k, d: (float(el.get(k)[:-1]) / 100 if el.get(k, '').endswith('%') else float(el.get(k, d)))
        stops = []
        for s in el:
            if s.tag.replace(SVG, '') != 'stop': continue
            st = style(s, {}); off = s.get('offset', '0'); off = float(off[:-1]) / 100 if off.endswith('%') else float(off)
            stops.append([round(off, 3), color(st.get('stop-color', '#000000')), float(st.get('stop-opacity', 1))])
        g = {'t': 'l' if t == 'linearGradient' else 'r', 'bbox': bbox, 'stops': stops}
        if g['t'] == 'l': g.update(x1=f('x1', 0), y1=f('y1', 0), x2=f('x2', 1), y2=f('y2', 0))
        else: g.update(cx=f('cx', .5), cy=f('cy', .5), r=f('r', .5)); g.update(fx=f('fx', g['cx']), fy=f('fy', g['cy']))
        out[el.get('id')] = g
    return out
def ops_of(el, grads, m, st, box):
    """The drawing ops under el (in document order), with their matrices relative to the picture group."""
    out = []
    for ch in el:
        t = ch.tag.replace(SVG, '')
        if t in ('image', 'defs', 'title', 'desc', 'metadata', 'linearGradient', 'radialGradient') or 'namedview' in t: continue
        cm = mul(m, parse_tf(ch.get('transform'))); cs = style(ch, st)
        if t == 'g': out += ops_of(ch, grads, cm, cs, box); continue
        d = shape_d(ch)
        if d is None: raise ValueError('unsupported element ' + t)
        pts = path_points(d); fill = paint(cs.get('fill', '#000000'), grads, pts); stroke = paint(cs.get('stroke', 'none'), grads, pts)
        if isinstance(stroke, dict): raise ValueError('gradient strokes are not supported')
        w = float(cs.get('stroke-width', 1)) if stroke else 0
        a = cs['_alpha']; fa = float(cs.get('fill-opacity', 1)); sa = float(cs.get('stroke-opacity', 1))
        if fill is None and stroke is None: continue
        for x, y in pts:
            for dx, dy in ((-w, -w), (w, w)): X, Y = apply(cm, x + dx / 2, y + dy / 2); box[0] = min(box[0], X); box[1] = min(box[1], Y); box[2] = max(box[2], X); box[3] = max(box[3], Y)
        op = [re.sub(r'\s+', ' ', d).strip(), fill, stroke, round(w, 2), [round(v, 4) for v in cm] if cm != I else 0, [round(a * fa, 3), round(a * sa, 3)] if (a, fa, sa) != (1, 1, 1) else 1]
        out.append(op)
    return out
def build_animal(path):
    root = ET.parse(path).getroot(); grads = gradients(root); animal = os.path.basename(path)[:-4]
    res = {'base': 'chefb-' + animal, 'size': {}, 'pics': {}, 'over': {}}
    for pg in root.iter(SVG + 'g'):
        pic = pg.get('data-pic')
        if not pic: continue
        if not os.path.exists(os.path.join(CHARS, pic + '.webp')): raise ValueError('no picture ' + pic)
        from PIL import Image
        res['size'][pic] = list(Image.open(os.path.join(CHARS, pic + '.webp')).size)
        for g in pg:
            if g.tag != SVG + 'g' or not g.get('id'): continue
            gid = g.get('id'); st = style(g, {})
            if gid.startswith('over-'):
                box = [1e9, 1e9, -1e9, -1e9]; ops = ops_of(g, grads, parse_tf(g.get('transform')), st, box)
                res['over'].setdefault(pic, {})[gid[5:]] = [o[:1] + [o[4]] for o in ops]; continue
            slot = g.get('data-slot')
            if slot not in SLOTS: raise ValueError(f'{path}: {gid} needs data-slot')
            item = {'slot': slot, 'over': g.get('data-over') or 0, 'back': [], 'front': []}; box = [1e9, 1e9, -1e9, -1e9]; m0 = parse_tf(g.get('transform'))
            for part in g:
                layer = part.get('data-layer')
                if layer not in ('back', 'front'): raise ValueError(f'{path}: {gid}: parts go in data-layer="back" or "front"')
                item[layer] += ops_of(part, grads, mul(m0, parse_tf(part.get('transform'))), style(part, st), box)
            item['box'] = [round(v, 1) for v in box]
            res['pics'].setdefault(pic, {})[gid] = item
    return animal, res
def main():
    data = {}
    for f in sorted(glob.glob(os.path.join(SRC, '*.svg'))):
        a, r = build_animal(f); data[a] = r
    out = ['/* The chef wardrobe drawn for each animal (the wear reference, STYLE-GUIDE.md), generated by tools/wear.py from src/art/wear/*.svg. */',
           'const WEAR = ' + json.dumps(data, separators=(',', ':')) + ';']
    open(OUT, 'w').write('\n'.join(out) + '\n'); print('o_wear.js', os.path.getsize(OUT), {a: {p: len(v) for p, v in r['pics'].items()} for a, r in data.items()})
if __name__ == '__main__': main()
