# Trims a tofu layer to just its cubes, outlines included.
# The GrabCut zone also catches mushroom stems, noodle curls and a toasted
# patch, which make the pile look pasted on. Each cube is a light region
# closed off by its dark outline: keep the regions that are mostly cream,
# then add back the outline pixels around them.
# usage: python3 tofu_cubes.py <layer.png> [more layers...]   (edits in place)
import sys, numpy as np, cv2
from PIL import Image
E = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
def solid(k, min_area):
  cnts, _ = cv2.findContours(k, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
  out = np.zeros_like(k); cv2.drawContours(out, [c for c in cnts if cv2.contourArea(c) > min_area], -1, 255, -1)
  return out
for path in sys.argv[1:]:
  im = np.array(Image.open(path).convert('RGBA')); L = im[..., :3]; A = im[..., 3]
  hsv = cv2.cvtColor(L, cv2.COLOR_RGB2HSV)
  dark = (hsv[..., 2] < 150) | (A < 100)
  cream = (hsv[..., 1] < 80) & (hsv[..., 2] > 195)
  # thicken the outlines so touching cubes come apart
  n, lab, st, _ = cv2.connectedComponentsWithStats((cv2.dilate(dark.astype(np.uint8), E(13)) == 0).astype(np.uint8), connectivity=4)
  keep = np.zeros(A.shape, bool)
  for i in range(1, n):
    m = lab == i
    if st[i, 4] >= 300 and cream[m].mean() > 0.18: keep |= m
  k = solid(cv2.morphologyEx(keep.astype(np.uint8) * 255, cv2.MORPH_CLOSE, E(7)), 0)
  ring = cv2.dilate(k, E(27)) > 0
  k = ((cv2.dilate(k, E(11)) > 0) | ((hsv[..., 2] < 150) & (A > 100) & ring)).astype(np.uint8) * 255
  k = solid(cv2.morphologyEx(k, cv2.MORPH_OPEN, E(5)), 2000)
  Image.fromarray(np.dstack([L, np.minimum(A, cv2.GaussianBlur(k, (3, 3), 0))])).save(path)
  print(path, 'cubes kept:', Image.fromarray(k).getbbox())
