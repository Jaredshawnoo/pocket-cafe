# python3 tools/test/menu-png.py <folder>: shrinks review PNGs to 1 CSS px per pixel (iPhone 3x and iPad 2x pictures),
# 256 colours, so the review folder stays small. The full-size pictures can be made again with menu-shots.mjs.
import sys, os
from PIL import Image
d = sys.argv[1]
CSS = {'iphone': 932, 'ipad': 1180, 'small': 568}
for f in sorted(os.listdir(d)):
    if not f.endswith('.png'): continue
    p = os.path.join(d, f); im = Image.open(p).convert('RGB')
    w = next((v for k, v in CSS.items() if f.endswith('-' + k + '.png')), im.width)
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)
