#!/usr/bin/env python3
"""Cut the character figure out of each DUN race card.

The cards share a template: title banner, stat table, then a rules panel with
the character standing over it at bottom-left. We crop tight to that figure,
stopping short of the rules text on the right.

NOTE: the background is NOT removed, and cannot be automatically. Measured on
the Elves card, the figure (lightness 0.30, saturation 0.41) and the rules
panel behind it (0.38 / 0.35) are statistically indistinguishable, so no colour
key separates them; flood fill, GrabCut and median-plate differencing all fail
across the set too. So this script only CROPS, leaving the background intact and the image fully
opaque -- rembg (U2Net) does the separation, and it must be fed flat RGB or it
reads baked-in transparency as subject.

Pipeline:
  1. python3 dungeon3d/tools/extract_figures.py      -> src/figures/raw/
  2. rembg p src/figures/raw src/figures/cut
  3. python3 dungeon3d/tools/extract_figures.py --trim  -> src/figures/races/

Step 3 trims each cut-out to its alpha bounds so the figure fills its quad;
the renderer takes the aspect ratio from the texture itself.

Run from the repo root:  python3 dungeon3d/tools/extract_figures.py
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

# normalised crop, from the card's top-left. The right edge stops before the
# rules text; a little of a raised arm may be clipped on some races.
BOX = (0.020, 0.500, 0.335, 0.972)


ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CARDS = os.path.join(ROOT, 'src', 'cards', 'races')
RAW = os.path.join(ROOT, 'src', 'figures', 'raw')
CUT = os.path.join(ROOT, 'src', 'figures', 'cut')
OUT = os.path.join(ROOT, 'src', 'figures', 'races')

def main():
    races = json.load(open(os.path.join(ROOT, 'dungeon3d', 'src', 'dungeon', 'raceCards.json')))
    os.makedirs(RAW, exist_ok=True)
    n = 0
    for rid, meta in sorted(races.items(), key=lambda kv: int(kv[0])):
        src = os.path.join(CARDS, '%d.jpg' % meta['card'])
        if not os.path.exists(src):
            print('  skip %-16s no card %s' % (meta['name'], meta['card'])); continue
        card = Image.open(src); W, H = card.size
        crop = card.crop((int(BOX[0]*W), int(BOX[1]*H), int(BOX[2]*W), int(BOX[3]*H)))
        crop.convert('RGB').save(os.path.join(RAW, '%d.png' % meta['card']))
        n += 1
    print('wrote %d raw crops (%dx%d) to src/figures/raw/' % (n, crop.size[0], crop.size[1]))
    print('next:  rembg p src/figures/raw src/figures/cut')


def trim():
    """Trim rembg output to its alpha bounds so the figure fills its quad."""
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for f in sorted(os.listdir(CUT)):
        if not f.endswith('.png'):
            continue
        im = Image.open(os.path.join(CUT, f)).convert('RGBA')
        bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
        if not bb:
            print('  %-8s empty cut-out, skipped' % f); continue
        out = im.crop(bb)
        out.save(os.path.join(OUT, f))
        kept = np.asarray(out.getchannel('A'))
        print('  %-8s %3dx%-3d  %.0f%% opaque' % (f, out.size[0], out.size[1], (kept > 32).mean() * 100))
        n += 1
    print('trimmed %d figures to src/figures/races/' % n)


if __name__ == '__main__':
    trim() if '--trim' in sys.argv else main()
