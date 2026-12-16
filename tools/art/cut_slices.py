# Cuts the single burger slices (pc_btomato, pc_pickle, pc_onion) for the order topping labels.
# Sheet: art/sheets/p3_burger_slices.png, made with Figma generate_image (file 0iXijUPkoTqS0VNJo0Kzfs,
# node 17:2), three pieces in one row on a transparent background with a faint glow.
# Usage: python3 tools/art/cut_slices.py [preview.png]  (adds or replaces the entries in src/o_artdata.js)
import base64, io, os, re, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
im = Image.open(os.path.join(ROOT, 'art/sheets/p3_burger_slices.png')).convert('RGBA')
W, H = im.size
out = {}
for i, n in enumerate(['pc_btomato', 'pc_pickle', 'pc_onion']):
  a = np.array(im.crop((i * W // 3, 0, (i + 1) * W // 3, H)))
  # Clear the glow, then stretch what is left so the outline edge stays smooth.
  al = a[:, :, 3].astype(float)
  a[:, :, 3] = (np.clip((al - 200) / (245 - 200), 0, 1) * 255).astype(np.uint8)
  ys, xs = np.where(a[:, :, 3] > 8)
  p = Image.fromarray(a).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
  s = 100 / max(p.size); p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
  q = Image.new('RGBA', (p.width + 4, p.height + 4), (0, 0, 0, 0)); q.paste(p, (2, 2))
  b = io.BytesIO(); q.save(b, 'WEBP', quality=84, method=6)
  out[n] = (q, b.getvalue())
path = os.path.join(ROOT, 'src/o_artdata.js'); js = open(path).read()
for n, (q, data) in out.items():
  entry = f'{n}:[{q.width},{q.height},"{base64.b64encode(data).decode()}"]'
  if re.search(rf'\n{n}:\[', js): js = re.sub(rf'\n{n}:\[[^\]]*\]', '\n' + entry, js)
  else: js = js.replace('\n};', ',\n' + entry + '\n};', 1)
open(path, 'w').write(js)
if len(sys.argv) > 1:
  sheet = Image.new('RGBA', (360, 130), (255, 255, 255, 255))
  for i, (q, _) in enumerate(out.values()): sheet.alpha_composite(q, (10 + i * 120, 10))
  sheet.save(sys.argv[1])
print('cut', ', '.join(f'{n} {q.size}' for n, (q, _) in out.items()))
