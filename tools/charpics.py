"""Builds src/o_charpics.js from src/art/characters/*.webp: each picture resized (chefs 420 px tall, customers 360,
Biscuit 300), WebP q80, base64, plus its head anchors (HEAD, measured by hand) in fractions of the picture:
hx, hy (head centre), hw (head width), top (top of the head, under ears and hat), eye (eye line), chin, handx, handy (the
hand on the viewer's right, for held items), foot (bottom of the shoes), and the eyes (EYES: elx, erx, the eye line, ew).
build.py runs it when a picture is newer than the generated file. Needs Pillow."""
import glob, io, base64, os, json
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'src', 'art', 'characters'); OUT = os.path.join(HERE, '..', 'src', 'o_charpics.js')
# The head of each picture, measured by hand on a 10% grid: left, right (the head without ears, spines or a raised paw),
# top (under the ears and the hat), eye line and chin, as fractions of the picture's width and height.
HEAD = {
  'bear-happy': (.1, .87, .1, .34, .5), 'bear-upset': (.02, .87, .1, .35, .5), 'bear-wait': (.02, .85, .1, .34, .5),
  'biscuit': (.22, .78, .02, .25, .42),
  'bunny-happy': (.1, .76, .27, .42, .58), 'bunny-upset': (.02, .75, .27, .43, .58), 'bunny-wait': (.02, .76, .27, .43, .58),
  'cat-happy': (.1, .92, .1, .34, .5), 'cat-upset': (.02, .93, .1, .36, .52), 'cat-wait': (.02, .93, .1, .35, .52),
  'chef-bear': (.05, .95, .3, .45, .58), 'chef-bunny': (.05, .95, .34, .5, .62), 'chef-cat': (.05, .9, .3, .44, .57),
  'chef-chick': (.18, .99, .28, .45, .59), 'chef-cloud': (.0, 1.0, .22, .43, .6), 'chef-fox': (.07, .88, .24, .44, .56),
  'chef-frog': (.03, .97, .22, .33, .55), 'chef-hedgehog': (.08, .9, .3, .48, .6), 'chef-panda': (.05, .95, .23, .44, .58),
  'chef-penguin': (.02, .95, .23, .42, .58),
  'chefb-bear': (.04, .97, .08, .33, .48), 'chefb-bunny': (.05, .97, .27, .45, .58), 'chefb-cat': (.0, .92, .12, .35, .5),
  'chefb-chick': (.0, 1.0, .1, .38, .55), 'chefb-cloud': (.0, 1.0, .02, .32, .5), 'chefb-fox': (.0, .95, .2, .39, .52),
  'chefb-frog': (.0, 1.0, .0, .1, .45), 'chefb-hedgehog': (.12, .92, .18, .32, .48), 'chefb-panda': (.05, .95, .05, .32, .5),
  'chefb-penguin': (.0, .98, .02, .3, .48),
  'chick-happy': (.1, .98, .1, .38, .56), 'chick-upset': (.0, 1.0, .1, .41, .57), 'chick-wait': (.0, 1.0, .1, .41, .57),
  'cloud-happy': (.1, .9, .02, .38, .55), 'cloud-upset': (.1, .9, .02, .4, .55), 'cloud-wait': (.1, .9, .02, .38, .55),
  'fox-happy': (.03, .97, .2, .42, .58), 'fox-upset': (.0, 1.0, .2, .43, .58), 'fox-wait': (.0, .88, .18, .43, .56),
  'frog-happy': (.1, .98, .0, .15, .45), 'frog-upset': (.02, .98, .0, .14, .45), 'frog-wait': (.0, .98, .0, .14, .45),
  'hedgehog-happy': (.12, .95, .2, .42, .58), 'hedgehog-upset': (.12, .95, .2, .42, .58), 'hedgehog-wait': (.12, .95, .2, .42, .58),
  'panda-happy': (.1, .92, .1, .32, .5), 'panda-upset': (.0, .85, .08, .32, .52), 'panda-wait': (.0, .85, .08, .32, .5),
  'penguin-happy': (.15, .98, .05, .32, .5), 'penguin-upset': (.02, .98, .02, .32, .5), 'penguin-wait': (.02, .98, .04, .3, .5),
}
# The hand on the viewer's right (where a held item goes), measured the same way: x, y as fractions. In crossed-arm or
# hands-together poses it is that hand's place in front of the body.
HAND = {
  'bear-happy': (.78, .75), 'bear-upset': (.66, .6), 'bear-wait': (.54, .55), 'biscuit': (.6, .62),
  'bunny-happy': (.72, .7), 'bunny-upset': (.6, .65), 'bunny-wait': (.52, .62),
  'cat-happy': (.62, .72), 'cat-upset': (.58, .62), 'cat-wait': (.52, .6),
  'chef-bear': (.88, .74), 'chef-bunny': (.8, .73), 'chef-cat': (.88, .75), 'chef-chick': (.92, .76), 'chef-cloud': (.7, .7),
  'chef-fox': (.78, .68), 'chef-frog': (.85, .75), 'chef-hedgehog': (.68, .78), 'chef-panda': (.88, .75), 'chef-penguin': (.88, .77),
  'chefb-bear': (.92, .72), 'chefb-bunny': (.9, .78), 'chefb-cat': (.86, .68), 'chefb-chick': (.88, .73), 'chefb-cloud': (.88, .62),
  'chefb-fox': (.62, .73), 'chefb-frog': (.92, .68), 'chefb-hedgehog': (.84, .71), 'chefb-panda': (.88, .73), 'chefb-penguin': (.92, .7),
  'chick-happy': (.85, .75), 'chick-upset': (.55, .65), 'chick-wait': (.52, .66),
  'cloud-happy': (.62, .6), 'cloud-upset': (.6, .68), 'cloud-wait': (.6, .62),
  'fox-happy': (.78, .75), 'fox-upset': (.55, .65), 'fox-wait': (.47, .62),
  'frog-happy': (.86, .68), 'frog-upset': (.42, .6), 'frog-wait': (.44, .58),
  'hedgehog-happy': (.88, .68), 'hedgehog-upset': (.6, .68), 'hedgehog-wait': (.5, .66),
  'panda-happy': (.82, .72), 'panda-upset': (.55, .6), 'panda-wait': (.47, .58),
  'penguin-happy': (.55, .72), 'penguin-upset': (.5, .62), 'penguin-wait': (.5, .6),
}
# The eyes, found by their dark colour inside the head (and checked by eye on an overlay sheet, Dec 17): left eye x,
# right eye x, eye line y, and an eye's width, as fractions of the picture. Face pieces (glasses, stickers, blush) go on
# these, so a face turned a little still gets its glasses on its eyes. (Where only a pupil was found, the frog's upset and
# waiting faces and the cloud's upset one, the width is the same animal's happy eyes'.)
EYES = {
  'bear-happy': (0.309, 0.632, 0.3, 0.156), 'bear-upset': (0.223, 0.585, 0.329, 0.177), 'bear-wait': (0.225, 0.589, 0.316, 0.178), 'biscuit': (0.378, 0.64, 0.231, 0.099),
  'bunny-happy': (0.258, 0.555, 0.417, 0.127), 'bunny-upset': (0.173, 0.501, 0.443, 0.14), 'bunny-wait': (0.181, 0.513, 0.429, 0.143), 'cat-happy': (0.329, 0.629, 0.33, 0.146),
  'cat-upset': (0.244, 0.605, 0.346, 0.186), 'cat-wait': (0.256, 0.611, 0.33, 0.191), 'chef-bear': (0.395, 0.788, 0.404, 0.147), 'chef-bunny': (0.412, 0.815, 0.468, 0.177),
  'chef-cat': (0.412, 0.769, 0.409, 0.138), 'chef-chick': (0.442, 0.802, 0.424, 0.164), 'chef-cloud': (0.254, 0.597, 0.449, 0.112), 'chef-fox': (0.335, 0.695, 0.396, 0.157),
  'chef-frog': (0.27, 0.793, 0.325, 0.172), 'chef-hedgehog': (0.229, 0.542, 0.447, 0.102), 'chef-panda': (0.418, 0.799, 0.391, 0.146), 'chef-penguin': (0.223, 0.638, 0.403, 0.13),
  'chefb-bear': (0.389, 0.781, 0.313, 0.143), 'chefb-bunny': (0.38, 0.783, 0.446, 0.145), 'chefb-cat': (0.401, 0.769, 0.32, 0.144), 'chefb-chick': (0.324, 0.763, 0.361, 0.155),
  'chefb-cloud': (0.404, 0.727, 0.318, 0.108), 'chefb-fox': (0.243, 0.583, 0.369, 0.119), 'chefb-frog': (0.261, 0.746, 0.121, 0.164), 'chefb-hedgehog': (0.469, 0.787, 0.32, 0.107),
  'chefb-panda': (0.392, 0.769, 0.297, 0.14), 'chefb-penguin': (0.374, 0.798, 0.286, 0.134), 'chick-happy': (0.316, 0.684, 0.348, 0.144), 'chick-upset': (0.227, 0.642, 0.38, 0.186),
  'chick-wait': (0.234, 0.632, 0.377, 0.161), 'cloud-happy': (0.332, 0.678, 0.366, 0.132), 'cloud-upset': (0.33, 0.657, 0.429, 0.132), 'cloud-wait': (0.333, 0.669, 0.387, 0.137),
  'fox-happy': (0.309, 0.624, 0.381, 0.143), 'fox-upset': (0.317, 0.673, 0.4, 0.19), 'fox-wait': (0.263, 0.599, 0.384, 0.177), 'frog-happy': (0.382, 0.826, 0.138, 0.176),
  'frog-upset': (0.292, 0.817, 0.113, 0.176), 'frog-wait': (0.294, 0.861, 0.122, 0.176), 'hedgehog-happy': (0.429, 0.788, 0.349, 0.115), 'hedgehog-upset': (0.462, 0.797, 0.374, 0.111),
  'hedgehog-wait': (0.443, 0.784, 0.363, 0.113), 'panda-happy': (0.295, 0.685, 0.288, 0.234), 'panda-upset': (0.207, 0.629, 0.311, 0.252), 'panda-wait': (0.226, 0.644, 0.3, 0.252),
  'penguin-happy': (0.333, 0.699, 0.276, 0.155), 'penguin-upset': (0.351, 0.784, 0.315, 0.173), 'penguin-wait': (0.237, 0.649, 0.284, 0.177),
}
TIDY = {'chef-panda'}  # tiny edge scraps from the cut sheets
def tidy(im):
    """Drops stray bits left from cutting the sheets: every separate piece of the picture smaller than 5% of the biggest
    one becomes see-through. Only for the pictures in TIDY (others, like Biscuit's tail-wag lines, keep their small pieces)."""
    import numpy as np
    from collections import deque
    A = np.array(im); a = A[..., 3] > 8; h, w = a.shape; lab = -np.ones((h, w), int); sizes = []
    for y0 in range(h):
        for x0 in range(w):
            if a[y0, x0] and lab[y0, x0] < 0:
                q = deque([(y0, x0)]); lab[y0, x0] = len(sizes); n = 0
                while q:
                    y, x = q.popleft(); n += 1
                    for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= yy < h and 0 <= xx < w and a[yy, xx] and lab[yy, xx] < 0: lab[yy, xx] = len(sizes); q.append((yy, xx))
                sizes.append(n)
    if len(sizes) < 2: return im
    small = [i for i, n in enumerate(sizes) if n < max(sizes) * 0.05]
    if small: A[np.isin(lab, small), 3] = 0
    return Image.fromarray(A)
def measure(n, im):
    L, R, T, E, B = HEAD[n]
    a = im.getchannel('A'); w, h = im.size; px = a.load()
    foot = max(y for y in range(h) if any(px[x, y] > 128 for x in range(0, w, 2)))
    hx, hy = HAND[n]
    ex0, ex1, ey, ew = EYES[n]
    return dict(hx=(L + R) / 2, hy=(T + B) / 2, hw=R - L, top=T, eye=ey, chin=B, handx=hx, handy=hy, foot=foot / h, elx=ex0, erx=ex1, ew=ew)
def main():
    out = ['/* Character pictures (docs/review/figma-characters), generated by tools/charpics.py from src/art/characters. name: [w, h, webp base64] */', 'const CHAR_SRC = {']
    anch = {}
    for f in sorted(glob.glob(os.path.join(SRC, '*.webp'))):
        n = os.path.basename(f)[:-5]; im = Image.open(f).convert('RGBA'); im = tidy(im) if n in TIDY else im
        H = 420 if n.startswith('chef') else 300 if n == 'biscuit' else 360
        if im.height > H: im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'WEBP', quality=80, method=6)
        out.append(f'{json.dumps(n)}:[{im.width},{im.height},"{base64.b64encode(b.getvalue()).decode()}"],')
        m = measure(n, im); anch[n] = {k: round(v, 4) for k, v in m.items()}
    out.append('};'); out.append('// head anchors, in fractions of each picture (see tools/charpics.py)')
    out.append('const CHAR_ANCH = ' + json.dumps(anch, separators=(',', ':')) + ';')
    open(OUT, 'w').write('\n'.join(out) + '\n'); print('o_charpics.js', os.path.getsize(OUT))
if __name__ == '__main__': main()
