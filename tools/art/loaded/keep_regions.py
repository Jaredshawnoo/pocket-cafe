# Trims a topping layer to the pieces inside its own outlines.
# A cut can catch bits of whatever was next to the piece in the drawing
# (mushroom stems and noodle curls by the tofu, mango and banana by the kiwi),
# which make it look pasted on. Each piece is a light region closed off by its
# dark outline: keep the regions that are mostly the piece's own colour, then
# add back the outline pixels around them.
# usage: python3 keep_regions.py <kind> <layer.png> [more layers...]   (edits in place)
#   kinds: tofu (cream cubes), kiwi (green slice: one convex piece, so its seeds can't split it)
import sys, numpy as np, cv2
from PIL import Image
E = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
KINDS = {
  # own colour test on HSV, how far to thicken outlines to split touching pieces, smallest piece kept
  'tofu': (lambda h: (h[..., 1] < 80) & (h[..., 2] > 195), 13, 2000),
  'kiwi': (lambda h: (h[..., 0] >= 28) & (h[..., 0] <= 50) & (h[..., 1] > 90), None, 6),
}
def solid(k, min_area):
  cnts, _ = cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
  out = np.zeros_like(k); cv2.drawContours(out, [c for c in cnts if cv2.contourArea(c) > min_area], -1, 255, -1)
  return out
own, split, min_area = KINDS[sys.argv[1]]
for path in sys.argv[2:]:
  im = np.array(Image.open(path).convert('RGBA')); L = im[..., :3]; A = im[..., 3]
  hsv = cv2.cvtColor(L, cv2.COLOR_RGB2HSV)
  dark = (hsv[..., 2] < 150) | (A < 100)
  mine = own(hsv)
  if split is None:  # one convex piece: the hull of its colour, plus its outline
    g = cv2.morphologyEx(mine.astype(np.uint8) * 255, cv2.MORPH_OPEN, E(5))
    hull = cv2.convexHull(cv2.findNonZero(g))
    k = np.zeros_like(g); cv2.fillPoly(k, [hull], 255); k = cv2.dilate(k, E(2 * min_area + 1))
    # neighbours inside the hull: orange mango anywhere, pale banana where it touches the edge
    orange = (hsv[..., 0] >= 5) & (hsv[..., 0] <= 25) & (hsv[..., 1] > 120) & (hsv[..., 2] > 150)
    pale = ((hsv[..., 1] < 110) & (hsv[..., 2] > 190) & (k > 0)).astype(np.uint8)
    edge = (k > 0) & ~(cv2.erode(k, E(15)) > 0)
    n, lab = cv2.connectedComponents(pale)
    for i in range(1, n):
      if (edge & (lab == i)).any(): orange |= lab == i
    k[cv2.dilate(orange.astype(np.uint8), E(5)) > 0] = 0
    k = solid(cv2.morphologyEx(cv2.morphologyEx(k, cv2.MORPH_OPEN, E(5)), cv2.MORPH_CLOSE, E(11)), 500)
    Image.fromarray(np.dstack([L, np.minimum(A, cv2.GaussianBlur(k, (3, 3), 0))])).save(path)
    print(path, 'kept:', Image.fromarray(k).getbbox()); continue
  n, lab, st, _ = cv2.connectedComponentsWithStats((cv2.dilate(dark.astype(np.uint8), E(split)) == 0).astype(np.uint8), connectivity=4)
  keep = np.zeros(A.shape, bool)
  for i in range(1, n):
    m = lab == i
    if st[i, 4] >= 300 and mine[m].mean() > 0.18: keep |= m
  k = solid(cv2.morphologyEx(keep.astype(np.uint8) * 255, cv2.MORPH_CLOSE, E(7)), 0)
  grow = split - 2
  ring = cv2.dilate(k, E(2 * split + 1)) > 0
  k = ((cv2.dilate(k, E(grow)) > 0) | ((hsv[..., 2] < 150) & (A > 100) & ring)).astype(np.uint8) * 255
  k = solid(cv2.morphologyEx(k, cv2.MORPH_OPEN, E(5)), min_area)
  Image.fromarray(np.dstack([L, np.minimum(A, cv2.GaussianBlur(k, (3, 3), 0))])).save(path)
  print(path, 'kept:', Image.fromarray(k).getbbox())
