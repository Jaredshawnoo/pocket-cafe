#!/usr/bin/env python3
"""python3 tools/test/contact-sheet.py <shots dir> <out dir> [per sheet=4] [regex]
Contact sheets for the layout audit: one row per screen with the iPhone 14 Pro Max, 568x320 and iPad pictures side by
side, drawn at their CSS size (iPad at half) so the three read at a glance. Sheets are named sheet-NN.png."""
import os, re, sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
per = int(sys.argv[3]) if len(sys.argv) > 3 else 4
pat = re.compile(sys.argv[4]) if len(sys.argv) > 4 else None
os.makedirs(out, exist_ok=True)
SIZES = [('iphone', 932, 430), ('small', 568, 320), ('ipad', 590, 410)]
names = []
for f in sorted(os.listdir(src)):
    m = re.match(r'(.+)-(iphone|small|ipad)\.png$', f)
    if m and m.group(1) not in names and (not pat or pat.search(m.group(1))):
        names.append(m.group(1))
order = {n: i for i, n in enumerate(names)}
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except OSError:
    font = ImageFont.load_default()
GAP, LAB = 12, 28
W = sum(s[1] for s in SIZES) + GAP * (len(SIZES) + 1)
RH = 430 + LAB + GAP
for k in range(0, len(names), per):
    chunk = names[k:k + per]
    sheet = Image.new('RGB', (W, RH * len(chunk) + GAP), (40, 40, 48))
    d = ImageDraw.Draw(sheet)
    for r, n in enumerate(chunk):
        y = GAP + r * RH
        d.text((GAP, y), n, fill=(255, 230, 120), font=font)
        x = GAP
        for size, w, h in SIZES:
            p = os.path.join(src, f'{n}-{size}.png')
            if os.path.exists(p):
                im = Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS)
                sheet.paste(im, (x, y + LAB))
            x += w + GAP
    sheet.save(os.path.join(out, f'sheet-{k // per + 1:02d}.png'), optimize=True)
print(len(names), 'screens,', (len(names) + per - 1) // per, 'sheets')
