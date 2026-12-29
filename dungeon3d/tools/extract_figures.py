#!/usr/bin/env python3
"""Cut the character figure out of each DUN race card.

The cards share a template: title banner, stat table, then a rules panel with
the character standing over it at bottom-left. We crop tight to that figure,
stopping short of the rules text on the right.

NOTE: the background is NOT removed, and cannot be automatically. Measured on
the Elves card, the figure (lightness 0.30, saturation 0.41) and the rules
panel behind it (0.38 / 0.35) are statistically indistinguishable, so no colour
key separates them; flood fill, GrabCut and median-plate differencing all fail
across the set too. What IS consistent is the card template, so an elliptical
spatial mask is used instead: opaque down the central column where the figure
stands, fading at the edges where the panel and wall always sit. Against the
dark dungeon this reads as a figure in shadow. A true cut-out needs a manual
art pass, one card at a time.

Run from the repo root:  python3 dungeon3d/tools/extract_figures.py
"""
import json, os
import numpy as np
from PIL import Image, ImageFilter

# normalised crop, from the card's top-left. The right edge stops before the
# rules text; a little of a raised arm may be clipped on some races.
BOX = (0.020, 0.500, 0.335, 0.972)
# elliptical falloff, in fractions of the crop's half-width / half-height
ELLIPSE_W, ELLIPSE_H = 0.60, 0.86
EDGE = 0.42        # width of the fade beyond the ellipse

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CARDS = os.path.join(ROOT, 'src', 'cards', 'races')
OUT = os.path.join(ROOT, 'src', 'figures', 'races')

def feathered(im):
    im = im.convert('RGBA')
    w, h = im.size
    yy, xx = np.mgrid[0:h, 0:w]
    nx = (xx - (w - 1) / 2.0) / ((w / 2.0) * ELLIPSE_W)
    ny = (yy - (h - 1) / 2.0) / ((h / 2.0) * ELLIPSE_H)
    r = np.sqrt(nx * nx + ny * ny)
    a = np.clip((1.0 + EDGE - r) / EDGE, 0, 1)
    im.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    return im.filter(ImageFilter.GaussianBlur(0)) if False else im

def main():
    races = json.load(open(os.path.join(ROOT, 'dungeon3d', 'src', 'dungeon', 'raceCards.json')))
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for rid, meta in sorted(races.items(), key=lambda kv: int(kv[0])):
        src = os.path.join(CARDS, '%d.jpg' % meta['card'])
        if not os.path.exists(src):
            print('  skip %-16s no card %s' % (meta['name'], meta['card'])); continue
        card = Image.open(src); W, H = card.size
        crop = card.crop((int(BOX[0]*W), int(BOX[1]*H), int(BOX[2]*W), int(BOX[3]*H)))
        feathered(crop).save(os.path.join(OUT, '%d.png' % meta['card']))
        n += 1
    print('wrote %d figures (%dx%d) to src/figures/races/' % (n, crop.size[0], crop.size[1]))

main()
