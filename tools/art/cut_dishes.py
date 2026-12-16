# Cuts the bold Café Town dish sheets (Figma file 0iXijUPkoTqS0VNJo0Kzfs, nodes 11:4 and 11:8-11:13)
# into one WebP per grid cell and writes src/town_dishes.js.
# usage: python3 tools/art/cut_dishes.py <folder with the downloaded sheets> [preview.png]
# The sheets come back from generate_image with transparency and a faint glow, which is cleared here.
import sys, os, io, base64
import numpy as np
from PIL import Image

SHEETS = {  # file: names left to right, top to bottom, in a 4 x 2 grid
  'sushi.png':  'maki uramaki salmon avocado shrimp sesame plate rice',
  'sundae.png': 'cone vanilla berry mint fudge cherry sprinkles chips',
  'diner.png':  'pancakes waffles egg bacon butter syrup strawberry banana',
  'fruit.png':  'smoothie mango kiwi blueberry cherryhalf pineapple zucchini pepperchunk',
  'wok.png':    'noodles ricebowl carrot broccoli tofu pepper mushroom onion',
  'donut.png':  'ring cocoa pinkglaze lemon chicken rawchicken prawn chives',
  'steam.png':  'steamer dumpling wrapper cabbage - stick - carrots',
}
# Real maki slices are wider than tall: drop a band from the straight middle of the side wall.
SHORTEN = {'maki': (.46, .70), 'uramaki': (.48, .70)}
# Containers and whole dishes keep more pixels than single bites.
BIG = set('maki uramaki plate cone vanilla berry mint fudge pancakes waffles syrup smoothie noodles ricebowl ring cocoa pinkglaze lemon steamer dumpling wrapper stick'.split())

src, preview = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
out, shown = {}, []
for f, names in SHEETS.items():
  im = Image.open(os.path.join(src, f)).convert('RGBA')
  W, H = im.size; cw, ch = W // 4, H // 2
  for i, n in enumerate(names.split()):
    if n == '-': continue
    cell = im.crop(((i % 4) * cw, (i // 4) * ch, (i % 4 + 1) * cw, (i // 4 + 1) * ch))
    a = np.array(cell)
    # Clear the glow, then stretch what is left so the outline edge stays smooth.
    al = a[:, :, 3].astype(float)
    al = np.clip((al - 70) / (235 - 70), 0, 1) * 255
    a[:, :, 3] = al.astype(np.uint8)
    ys, xs = np.where(a[:, :, 3] > 8)
    p = Image.fromarray(a).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    if n in SHORTEN:
      y0, y1 = (round(f * p.height) for f in SHORTEN[n])
      top, bottom = p.crop((0, 0, p.width, y0)), p.crop((0, y1, p.width, p.height))
      p = Image.new('RGBA', (p.width, top.height + bottom.height)); p.paste(top, (0, 0)); p.paste(bottom, (0, top.height))
    m = 240 if n in BIG else 120
    s = min(1, m / max(p.size)); p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
    q = Image.new('RGBA', (p.width + 4, p.height + 4), (0, 0, 0, 0)); q.paste(p, (2, 2))
    b = io.BytesIO(); q.save(b, 'WEBP', quality=84, method=6)
    out[n] = (q.width, q.height, base64.b64encode(b.getvalue()).decode()); shown.append((n, q))

js = ('// Café Town dish layers in the bold sticker style (Figma, Dec 2026): bases plus one piece per ingredient.\n'
      '// Made by tools/art/cut_dishes.py. Embedded WebP with alpha, keyed td_<name>.\n'
      'Object.assign(ART_SRC,{\n' + ',\n'.join(f'  td_{n}:[{w},{h},"{b}"]' for n, (w, h, b) in out.items()) + '\n});\n')
open(os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'town_dishes.js'), 'w').write(js)
print(len(out), 'sprites,', len(js), 'bytes')
if preview:
  S = 150; cols = 8; rows = (len(shown) + cols - 1) // cols
  sheet = Image.new('RGBA', (S * cols, S * rows), (255, 248, 240, 255))
  for i, (n, q) in enumerate(shown):
    t = q.copy(); t.thumbnail((S - 12, S - 12)); sheet.alpha_composite(t, ((i % cols) * S + (S - t.width) // 2, (i // cols) * S + (S - t.height) // 2))
  sheet.save(preview)
