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
# The fit table (Jared, Dec 17: "redo them all by character to properly sit them on there body's"): where each wardrobe
# piece sits on each picture, measured by eye on a fine grid overlay (1.25% steps) and checked on the fit-check sheets
# (tools/test/fit-sheets.mjs). All points are (x, y) fractions of the picture's width and height:
#   seat   the two ends of the line a hat's band sits on: where the band meets the head's outline on the left and on the
#          right, above the brows, between (or across the bases of) the ears. Its middle, length and slope give the hat's
#          place, width and tilt, so a hat leans with a leaning head.
#   top    the top of the skull above the seat (under tufts, spines and fluff): how tall the head's dome is, for a hat's
#          crown, and where small hats (party hat, crowns, beret) sit.
#   ears   the sides of the head at ear height, for headphones and earmuffs (under the ears for animals with ears on top).
#          (The frog's hats sit up on the tops of its eye bumps, across the gap between them, so the brim clears
#          its pupils.)
#   hat    (optional) a size factor for hats, where the seat is narrower than the hats should look (the frog).
#   arc    (optional) the top of a headband's arc, where the top of the skull isn't the top of the head (the frog's eyes).
#   clip   x, y and angle (degrees) of a hair clip on the upper side of the head.
#   cheeks the left and right cheeks (blush, stickers on the right one).
#   eyes   (measured per picture) the left and right eye centres and each eye's half-width (x, y, r): glasses are placed,
#          sized and tilted by the two eyes, each lens on its own eye, the far lens smaller on a turned face.
#   pin    the knot of the chef's neckerchief: a bow tie is tied on it, a medal's ribbon meets there and its disc hangs under.
#   grip   x, y, angle (degrees, clockwise from upright) and the paw's radius (fraction of the width) of the hand on the
#          viewer's right: a held item stands in the paw and the paw is drawn again over its handle, so the fingers wrap it.
# Chefs with the toque (chef-<kind>) only need clip, cheeks, pin and grip (no other hat goes on them); guests only need
# seat, top and ears (they wear hats and glasses). Anything missing is made from HEAD, HAND and EYES (fit_of).
# Fitting a new picture: add its row, run this file, run fit-sheets.mjs and look at every piece on it.
FIT = {
  'bear-happy': dict(seat=((.2, .185), (.83, .26)), top=(.52, .085), ears=((.15, .32), (.86, .36)), cheeks=((.2092, .3665), (.7113, .4426)), eyes=((.3096, .2946, .069), (.6402, .3596, .0837))),
  'bear-upset': dict(seat=((.08, .22), (.86, .29)), top=(.45, .1), ears=((.03, .37), (.9, .4)), cheeks=((.1064, .3842), (.6738, .4492)), eyes=((.2246, .3136, .0827), (.5957, .3757, .0875))),
  'bear-wait': dict(seat=((.1, .21), (.86, .29)), top=(.48, .1), ears=((.03, .36), (.9, .4)), cheeks=((.1064, .3722), (.6738, .4333)), eyes=((.2246, .2986, .0827), (.5957, .3583, .0875))),
  'bunny-happy': dict(seat=((.18, .3), (.68, .35)), top=(.39, .255), ears=((.11, .4), (.73, .45))),
  'bunny-upset': dict(seat=((.12, .32), (.67, .37)), top=(.45, .26), ears=((.05, .44), (.72, .47))),
  'bunny-wait': dict(seat=((.12, .31), (.69, .36)), top=(.45, .26), ears=((.06, .43), (.72, .46))),
  'cat-happy': dict(seat=((.22, .16), (.82, .24)), top=(.55, .145), ears=((.1, .33), (.9, .4))),
  'cat-upset': dict(seat=((.12, .21), (.88, .25)), top=(.5, .13), ears=((.02, .4), (.92, .42))),
  'cat-wait': dict(seat=((.13, .18), (.85, .25)), top=(.48, .13), ears=((.02, .37), (.9, .4))),
  'chef-bear': dict(clip=(.25, .33, -30), cheeks=((.371, .4814), (.8935, .4352)), pin=(.7, .6), grip=(.907, .73, 15, .055), eyes=((.4194, .4128, .0742), (.7806, .3994, .0645))),
  'chef-bunny': dict(clip=(.24, .38, -30), cheeks=((.4, .545), (.95, .505)), pin=(.67, .635), grip=(.91, .735, 15, .05)),
  'chef-cat': dict(clip=(.3, .29, -30), cheeks=((.34, .49), (.85, .455)), pin=(.63, .6), grip=(.88, .77, 15, .055)),
  'chef-chick': dict(clip=(.28, .39, -30), cheeks=((.39, .535), (.92, .465)), pin=(.72, .6), grip=(.94, .79, 15, .05)),
  'chef-cloud': dict(clip=(.2, .35, -35), cheeks=((.17, .495), (.66, .52)), pin=(.4, .645), grip=(.65, .765, 15, .06)),
  'chef-fox': dict(clip=(.27, .26, -30), cheeks=((.25, .44), (.68, .46)), pin=(.52, .585), grip=(.735, .725, 20, .045)),
  'chef-frog': dict(clip=(.1, .37, -45), cheeks=((.2, .435), (.92, .4)), pin=(.58, .6), grip=(.905, .78, 15, .055)),
  'chef-hedgehog': dict(clip=(.3, .3, -30), cheeks=((.16, .49), (.65, .525)), pin=(.36, .645), grip=(.62, .76, 15, .055)),
  'chef-panda': dict(clip=(.32, .27, -30), cheeks=((.3, .47), (.89, .44)), pin=(.67, .595), grip=(.91, .725, 15, .055)),
  'chef-penguin': dict(clip=(.2, .31, -40), cheeks=((.14, .45), (.71, .47)), pin=(.4, .59), grip=(.86, .72, 15, .06)),
  'chefb-bear': dict(seat=((.08, .2), (.91, .17)), top=(.5, .085), ears=((.04, .28), (.95, .27)), clip=(.24, .17, -35), cheeks=((.3199, .4029), (.8923, .3672)), pin=(.63, .555), grip=(.92, .735, 15, .06), eyes=((.3973, .3351, .0707), (.7845, .3066, .0707))),
  'chefb-bunny': dict(seat=((.13, .33), (.87, .33)), top=(.52, .265), ears=((.11, .37), (.89, .37)), clip=(.21, .32, -30), cheeks=((.31, .52), (.9, .475)), pin=(.59, .635), grip=(.9, .8, 15, .055)),
  'chefb-cat': dict(seat=((.1, .21), (.89, .14)), top=(.45, .09), ears=((.07, .33), (.96, .29)), clip=(.27, .18, -45), cheeks=((.33, .405), (.85, .365)), pin=(.62, .53), grip=(.875, .705, 15, .055)),
  'chefb-chick': dict(seat=((.13, .215), (.87, .215)), top=(.5, .135), ears=((.04, .33), (.97, .33)), clip=(.2, .2, -35), cheeks=((.2, .43), (.88, .41)), pin=(.6, .575), grip=(.885, .77, 15, .055)),
  'chefb-cloud': dict(seat=((.1, .2), (.9, .2)), top=(.5, .045), ears=((.02, .33), (.98, .32)), clip=(.2, .17, -35), cheeks=((.31, .4), (.83, .37)), pin=(.6, .55), grip=(.9, .7, 15, .06)),
  'chefb-fox': dict(seat=((.12, .2), (.84, .24)), top=(.5, .14), ears=((.08, .3), (.85, .33)), clip=(.25, .2, -40), cheeks=((.18, .42), (.6, .45)), pin=(.35, .56), grip=(.575, .72, 22, .06)),
  'chefb-frog': dict(hat=1.25, seat=((.28, .065), (.72, .06)), top=(.5, .02), ears=((.02, .27), (.98, .27)), arc=(.5, -.005), clip=(.12, .2, -45), cheeks=((.22, .3), (.91, .24)), pin=(.6, .5), grip=(.92, .695, 15, .055)),
  'chefb-hedgehog': dict(seat=((.2, .15), (.86, .12)), top=(.52, .03), ears=((.16, .25), (.9, .23)), clip=(.18, .13, -40), cheeks=((.41, .385), (.88, .36)), pin=(.6, .535), grip=(.89, .695, 15, .055)),
  'chefb-panda': dict(seat=((.08, .18), (.9, .15)), top=(.5, .05), ears=((.05, .3), (.96, .27)), clip=(.27, .15, -35), cheeks=((.3, .4), (.9, .36)), pin=(.65, .52), grip=(.92, .725, 15, .065)),
  'chefb-penguin': dict(seat=((.06, .21), (.92, .15)), top=(.45, .065), ears=((.02, .33), (.98, .3)), clip=(.2, .15, -40), cheeks=((.27, .38), (.9, .33)), pin=(.58, .5), grip=(.915, .7, 15, .06)),
  'chick-happy': dict(seat=((.26, .17), (.92, .23)), top=(.55, .125), ears=((.17, .36), (.98, .4))),
  'chick-upset': dict(seat=((.15, .21), (.92, .26)), top=(.6, .13), ears=((.04, .4), (.99, .42))),
  'chick-wait': dict(seat=((.16, .2), (.91, .27)), top=(.6, .13), ears=((.06, .4), (.99, .44))),
  'cloud-happy': dict(seat=((.13, .21), (.87, .18)), top=(.5, .02), ears=((.03, .42), (.97, .42))),
  'cloud-upset': dict(seat=((.14, .22), (.87, .22)), top=(.53, .02), ears=((.01, .45), (.99, .45))),
  'cloud-wait': dict(seat=((.14, .22), (.86, .22)), top=(.5, .02), ears=((.01, .45), (.99, .45))),
  'fox-happy': dict(seat=((.2, .2), (.82, .25)), top=(.45, .165), ears=((.15, .35), (.88, .4))),
  'fox-upset': dict(seat=((.13, .21), (.84, .26)), top=(.5, .17), ears=((.1, .4), (.86, .44))),
  'fox-wait': dict(seat=((.15, .2), (.82, .26)), top=(.48, .17), ears=((.1, .37), (.86, .42))),
  'frog-happy': dict(hat=1.25, seat=((.33, .045), (.79, .085)), top=(.56, .02), ears=((.1, .3), (.97, .3)), arc=(.55, -.01)),
  'frog-upset': dict(hat=1.25, seat=((.3, .045), (.76, .06)), top=(.53, .015), ears=((.02, .33), (.99, .33)), arc=(.53, -.01)),
  'frog-wait': dict(hat=1.25, seat=((.29, .05), (.76, .09)), top=(.52, .025), ears=((.02, .33), (.98, .35)), arc=(.52, -.01)),
  'hedgehog-happy': dict(seat=((.18, .18), (.88, .11)), top=(.52, .03), ears=((.2, .26), (.87, .21))),
  'hedgehog-upset': dict(seat=((.17, .21), (.89, .16)), top=(.55, .04), ears=((.21, .28), (.89, .25))),
  'hedgehog-wait': dict(seat=((.16, .21), (.86, .14)), top=(.55, .04), ears=((.2, .29), (.87, .24))),
  'panda-happy': dict(seat=((.2, .11), (.8, .17)), top=(.5, .07), ears=((.1, .3), (.92, .32))),
  'panda-upset': dict(seat=((.13, .15), (.81, .17)), top=(.5, .08), ears=((.02, .35), (.9, .37))),
  'panda-wait': dict(seat=((.12, .14), (.8, .19)), top=(.47, .08), ears=((.02, .35), (.9, .37))),
  'penguin-happy': dict(seat=((.25, .1), (.93, .18)), top=(.6, .025), ears=((.14, .35), (.98, .37))),
  'penguin-upset': dict(seat=((.12, .15), (.9, .15)), top=(.5, .02), ears=((.01, .33), (.99, .33))),
  'penguin-wait': dict(seat=((.15, .12), (.93, .18)), top=(.55, .02), ears=((.02, .33), (.99, .36))),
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
def unfloor(im):
    """Takes away the cream floor oval each picture was cut out with (Jared, Dec 19 2026: "little things at their feet
    that shouldn't be there"). It shows as a pale plate under the feet wherever a character stands on something that
    isn't cream, like the title's café wall. A flood fill from the oval's bottom edge, in the lowest 22% of the picture,
    through pixels near the oval's colour or pale and soft (the glow behind the legs), stops at the dark outlines, so fur,
    socks and a penguin's belly stay. The measured points (foot included) still come from the picture before this, so
    every fitted hat and held item stays where it was."""
    import numpy as np
    from collections import deque
    A = np.array(im).astype(int); h, w = A.shape[:2]; a = A[..., 3]
    rows = [y for y in range(h) if (a[y] > 100).any()]; yb = rows[-1]
    y0 = int(h * 0.86)
    # the oval's colour: the solid pixels in its lowest rows
    band = A[max(y0, yb - 8):yb + 1]; sel = band[..., 3] > 200
    if sel.sum() < 10: return im, 0
    col = np.median(band[sel][:, :3], axis=0)
    d = np.sqrt(((A[..., :3] - col) ** 2).sum(-1)); lum = A[..., :3].mean(-1)
    sat = A[..., :3].max(-1) - A[..., :3].min(-1)
    ok = (a > 0) & ((d < 48) | ((a < 210) & (lum > 140)) | ((lum > 185) & (sat < 90)))
    ok[:int(h * 0.78)] = False
    seen = np.zeros((h, w), bool); q = deque()
    for y in range(max(y0, yb - 3), h):
        for x in range(w):
            if ok[y, x]: seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
            if int(h * 0.78) <= yy < h and 0 <= xx < w and ok[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; q.append((yy, xx))
    # light fringe pixels touching the removed oval (where it blended into the shoe outline)
    for _ in range(2):
        nb = np.zeros_like(seen); nb[1:] |= seen[:-1]; nb[:-1] |= seen[1:]; nb[:, 1:] |= seen[:, :-1]; nb[:, :-1] |= seen[:, 1:]
        fr = nb & ~seen & (a > 0) & (lum > 150) & (d < 60); fr[:y0] = False; seen |= fr
    B = np.array(im); B[seen, 3] = 0
    return Image.fromarray(B), int(seen.sum())
def measure(n, im):
    L, R, T, E, B = HEAD[n]
    a = im.getchannel('A'); w, h = im.size; px = a.load()
    foot = max(y for y in range(h) if any(px[x, y] > 128 for x in range(0, w, 2)))
    hx, hy = HAND[n]
    ex0, ex1, ey, ew = EYES[n]
    m = dict(hx=(L + R) / 2, hy=(T + B) / 2, hw=R - L, top=T, eye=ey, chin=B, handx=hx, handy=hy, foot=foot / h, elx=ex0, erx=ex1, ew=ew)
    m.update(fit_of(n)); return m
def fit_of(n):
    """The picture's fit points (FIT), each missing one made from its HEAD, HAND and EYES rows. Flat lists for CHAR_ANCH:
    sl, sr seat ends, tp top, el, er ear sides, ac arc top, cl clip (x, y, deg), kl, kr cheeks, pn pin, gp grip (x, y, deg, paw)."""
    L, R, T, E, B = HEAD[n]; hx, hy = HAND[n]; ex0, ex1, ey, ew = EYES[n]; F = FIT.get(n, {}); w = R - L
    sy = T + (ey - T) * 0.4
    seat = F.get('seat', ((L + w * 0.08, sy), (R - w * 0.08, sy)))
    top = F.get('top', ((L + R) / 2, T))
    ears = F.get('ears', ((L, ey), (R, ey)))
    clip = F.get('clip', (L + w * 0.2, T + (B - T) * 0.15, -35))
    cheeks = F.get('cheeks', ((ex0 - ew * 0.2, ey + (B - ey) * 0.45), (ex1 + ew * 0.2, ey + (B - ey) * 0.45)))
    pin = F.get('pin', ((L + R) / 2, B + 0.03))
    grip = F.get('grip', (hx, hy, 15, 0.045))
    out = dict(sl=seat[0], sr=seat[1], tp=top, el=ears[0], er=ears[1], cl=clip, kl=cheeks[0], kr=cheeks[1], pn=pin, gp=grip)
    if 'arc' in F: out['ac'] = F['arc']
    if 'eyes' in F: out['ey'] = list(F['eyes'][0]) + list(F['eyes'][1])
    out = {k: [round(v, 4) for v in p] for k, p in out.items()}
    if 'hat' in F: out['hs'] = F['hat']
    return out
def main():
    out = ['/* Character pictures (docs/review/figma-characters), generated by tools/charpics.py from src/art/characters. name: [w, h, webp base64] */', 'const CHAR_SRC = {']
    anch = {}
    for f in sorted(glob.glob(os.path.join(SRC, '*.webp'))):
        n = os.path.basename(f)[:-5]; im = Image.open(f).convert('RGBA'); im = tidy(im) if n in TIDY else im
        H = 420 if n.startswith('chef') else 300 if n == 'biscuit' else 360
        if im.height > H: im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
        clean = unfloor(im)[0]
        b = io.BytesIO(); clean.save(b, 'WEBP', quality=80, method=6)
        out.append(f'{json.dumps(n)}:[{im.width},{im.height},"{base64.b64encode(b.getvalue()).decode()}"],')
        m = measure(n, im); anch[n] = {k: v if isinstance(v, list) else round(v, 4) for k, v in m.items()}
    out.append('};'); out.append('// head anchors, in fractions of each picture (see tools/charpics.py)')
    out.append('const CHAR_ANCH = ' + json.dumps(anch, separators=(',', ':')) + ';')
    open(OUT, 'w').write('\n'.join(out) + '\n'); print('o_charpics.js', os.path.getsize(OUT))
if __name__ == '__main__': main()
