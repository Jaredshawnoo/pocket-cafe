"""Cuts the painted wardrobe sheets (Figma, Dec 18 2026) into one picture per item: src/art/wear/paint/<id>.webp.
Run by hand when a sheet is painted again: python3 tools/art/cutwear.py <folder with the sheets>.
Each sheet is a grid; every opaque blob (pom-poms and strings joined to their item) goes to the nearest cell's item.
Pixels that are fully see-through get a clean colour (no premultiplied fringe), and each item is trimmed and sized
to at most MAX pixels on its long side."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'src', 'art', 'wear', 'paint')
SHEETS = {  # file: (cols, rows, ids row by row; '-' skips a cell)
  'hats2.png': (4, 2, 'beanie santa nightcap toque crown tiara partyhat starcrown'),
  'hats3.png': (4, 2, 'sunhat witch beret cap - - - -'),
  'head3.png': (4, 2, 'bow flower hearts flowercrown phones headband visor earmuffs'),
  'extra1.png': (4, 1, 'bunnyband balloon - -'),
  'eyes1.png': (3, 2, 'glasses shades pinkspecs diamondspecs monocle -'),
  'small1.png': (4, 2, 'starcheek heartcheek bowtie medal platmedal starclip cherryclip pearlclip'),
  'items1.png': (4, 2, 'whisk spoon lollipop flowerheld goldwhisk - - -'),
  'acc1.png': (2, 1, 'piratebandana goggles'),
}
# parts painted that a 3/4 head hides: (polygon in fractions of the cut item) rubbed out. The goggles' far strap goes
# round the back of the head, so only the near strap, the buckle and the lenses are kept.
HIDE = {'goggles': [(0, 0), (0.78, 0), (0.70, 0.16), (0.56, 0.29), (0.30, 0.33), (0.14, 0.40), (0, 0.42)]}
MAX = {'hat': 360, 'small': 200}
SMALL = set('starcheek heartcheek bowtie medal platmedal starclip cherryclip pearlclip bow flower'.split())
def main(src):
  os.makedirs(OUT, exist_ok=True)
  for f, (cols, rows, ids) in SHEETS.items():
    if not os.path.exists(os.path.join(src, f)): print('skip', f); continue
    im = Image.open(os.path.join(src, f)).convert('RGBA'); A = np.array(im); al = A[:, :, 3]
    H, W = al.shape; ids = ids.split()
    lab, n = ndimage.label(ndimage.binary_dilation(al > 24, iterations=6))
    boxes = ndimage.find_objects(lab); groups = {}
    for i, sl in enumerate(boxes):
      if sl is None: continue
      area = (lab[sl] == i + 1).sum()
      if area < 300: continue
      cy = (sl[0].start + sl[0].stop) / 2; cx = (sl[1].start + sl[1].stop) / 2
      c = min(int(cx / W * cols), cols - 1); r = min(int(cy / H * rows), rows - 1)
      groups.setdefault(r * cols + c, []).append(i + 1)
    for k, id_ in enumerate(ids):
      if id_ == '-' or k not in groups: 
        if id_ != '-': print('MISSING', f, id_)
        continue
      m = np.isin(lab, groups[k]) & (al > 0)
      ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
      B = A[y0:y1, x0:x1].copy(); B[~m[y0:y1, x0:x1]] = 0
      if id_ in HIDE:
        h, w = B.shape[:2]; P = Image.new('L', (w, h), 0); ImageDraw.Draw(P).polygon([(x * w, y * h) for x, y in HIDE[id_]], fill=255)
        B[np.array(P) > 0] = 0; ys, xs = np.where(B[:, :, 3] > 0); B = B[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
      # clean colour under see-through pixels: the nearest solid colour, so scaling never pulls in a dark fringe
      solid = B[:, :, 3] > 200
      if solid.any():
        _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
        rgb = B[:, :, :3][iy, ix]; low = B[:, :, 3] < 200; B[:, :, :3][low] = rgb[low]
      B[:, :, 3] = np.where(B[:, :, 3] >= 248, 255, B[:, :, 3])
      out = Image.fromarray(B, 'RGBA'); cap = MAX['small'] if id_ in SMALL else MAX['hat']
      if max(out.size) > cap: s = cap / max(out.size); out = out.resize((round(out.size[0] * s), round(out.size[1] * s)), Image.LANCZOS)
      out.save(os.path.join(OUT, id_ + '.webp'), lossless=True, quality=100, method=6); print(id_, out.size)
if __name__ == '__main__': main(sys.argv[1])
