# Packs loaded-dish layers into src/town_loaded.js.
# Each set is one finished dish drawn in Figma, cut into a plain base plus one
# layer per topping (see tools/art/loaded/*.py). Layers keep their place in
# the drawing, so they sit in the food exactly where the artist put them.
# usage: python3 pack_loaded.py <layer folder>
import sys, os, io, base64, json
import numpy as np
from PIL import Image
P = sys.argv[1]
# set name: (base width in px, base file, {layer: file})
SETS = {
  'wokn': (340, 'wok_base_noodles.png', {k: 'wok_%s.png' % k for k in
           'broccoli pepper mushroom carrot chives tofu onion chicken'.split()}),
  'wokr': (340, 'rb_base.png', {k: 'rb_%s.png' % k for k in 'broccoli pepper carrot tofu'.split()}),
  'din':  (264, 'din_base.png', {k: 'din_%s.png' % k for k in
           'syrup strawberry blueberry banana chips butter'.split()}),
  'dbacon': (112, 'din_bacon.png', {}),
  'degg':   (140, 'din_egg.png', {}),
  # Toppings only: the base is a reference box (! = not packed), the game draws its own scoop and donut.
  'sdt':  (144, '!sd_ref.png', {k: 'sd_%s.png' % k for k in 'sprinkles chips blueberry'.split()}),
  'smf':  (192, '!sm_ref.png', {k: 'sm_%s.png' % k for k in 'strawberry mango kiwi banana blueberry'.split()}),
  'dnf':  (288, '!dn_base_ref.png', {k: 'dn_%s.png' % k for k in 'cherry strawberry blueberry'.split()}),
}
EXTRA = json.load(open(os.path.join(P, 'extra_sets.json'))) if os.path.exists(os.path.join(P, 'extra_sets.json')) else {}
for k, v in EXTRA.items(): SETS[k] = (v[0], v[1], v[2])
art, boxes = {}, {}
def bbox(a):
  ys, xs = np.where(a > 8)
  return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def enc(im):
  b = io.BytesIO(); im.save(b, 'WEBP', quality=84, method=6, alpha_quality=90); return base64.b64encode(b.getvalue()).decode()
for name, (bw, basef, layers) in SETS.items():
  ref = basef.startswith('!'); basef = basef.lstrip('!')
  base = Image.open(os.path.join(P, basef)).convert('RGBA'); A = np.array(base)[..., 3]
  x0, y0, x1, y1 = bbox(A); s = bw / (x1 - x0)
  imgs = {'base': base}; imgs.update({k: Image.open(os.path.join(P, f)).convert('RGBA') for k, f in layers.items()})
  # every layer is placed relative to the base's own box, in base-width units
  bx = {}
  for k, im in imgs.items():
    a = np.array(im)[..., 3]; X0, Y0, X1, Y1 = bbox(a)
    X0, Y0 = max(X0 - 2, 0), max(Y0 - 2, 0); X1, Y1 = min(X1 + 2, im.width), min(Y1 + 2, im.height)
    c = im.crop((X0, Y0, X1, Y1)); w, h = max(1, round((X1 - X0) * s)), max(1, round((Y1 - Y0) * s))
    c = c.resize((w, h), Image.LANCZOS)
    key = 'tl_%s_%s' % (name, k)
    if not (ref and k == 'base'): art[key] = [w, h, enc(c)]
    bx[k] = [round((X0 - x0) / (x1 - x0), 4), round((Y0 - y0) / (x1 - x0), 4), round((X1 - X0) / (x1 - x0), 4), round((Y1 - Y0) / (x1 - x0), 4)]
  bx['h'] = round((y1 - y0) / (x1 - x0), 4)
  boxes[name] = bx
js = ('// Loaded dishes (Figma, Dec 2026): each one drawn whole, then cut into a plain base and one layer per topping.\n'
      '// Made by tools/art/loaded/pack_loaded.py. Boxes are [left, top, width, height] in base widths, from the base\'s top left.\n'
      'Object.assign(ART_SRC,{\n' + ',\n'.join('  %s:[%d,%d,"%s"]' % (k, *v) for k, v in art.items()) + '\n});\n'
      'const loadedBoxes=' + json.dumps(boxes, separators=(',', ':')) + ';\n')
out = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'src', 'town_loaded.js')
open(out, 'w').write(js); print(len(art), 'layers,', len(js) // 1024, 'KB')
