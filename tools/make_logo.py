"""Build the Knight Club wordmark (coach/ui/club-logo.svg) from Cinzel Black (SIL OFL 1.1), letters as outlines.

The owner's design (29 Nov 2026): K and B big, framing the word; NIGHT and CLU smaller between them, the whole word on
an arch (rising through the middle, coming down at the ends); a mixture of many colours (purple, orange, gold, green,
a touch of red) so it pops out from the app's own colours, with dark edges, a shine on top and a soft shadow.
Every letter is moved and scaled onto the arch (upright) in its own outline (no SVG transforms), so one colour sweep
runs across the whole word.

Run: python -I tools/make_logo.py <Cinzel[wght].ttf> coach/ui/club-logo.svg   (needs fontTools; the font isn't shipped)
"""
import math
import sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

font_path, out = sys.argv[1], sys.argv[2]
font = instancer.instantiateVariableFont(TTFont(font_path), {"wght": 900})
gs, cmap = font.getGlyphSet(), font.getBestCmap()
CAP = font["OS/2"].sCapHeight or 700

BIG, SMALL = 1.95, 1.0       # K and B against the rest
TRACK, SPACE = 22, 200       # between letters, between the two words
RADIUS = 17000               # the arch: a circle this big, the word sitting on its top
WORD = [("K", BIG), ("N", SMALL), ("I", SMALL), ("G", SMALL), ("H", SMALL), ("T", SMALL), (" ", 0),
        ("C", SMALL), ("L", SMALL), ("U", SMALL), ("B", BIG)]


def bounds(g):
    bp = BoundsPen(gs)
    gs[g].draw(bp)
    return bp.bounds


# 1. lay the letters out on a straight line, each centred on the same middle height
row, x = [], 0.0
for ch, s in WORD:
    if ch == " ":
        x += SPACE
        continue
    g = cmap[ord(ch)]
    xmin, ymin, xmax, ymax = bounds(g)
    w = (xmax - xmin) * s
    row.append({"ch": ch, "g": g, "s": s, "cx": x + w / 2, "xmin": xmin, "w": w})
    x += w + TRACK
width = x - TRACK
mid = width / 2

# 2. bend the line onto the arch: each letter's centre goes onto the circle and the letter tilts with it
paths = []
for p in row:
    a = (p["cx"] - mid) / RADIUS            # the angle of this letter on the circle
    cx = mid + RADIUS * math.sin(a)
    cy = RADIUS * (1 - math.cos(a))         # down from the top of the arch (screen y grows downwards)
    s = p["s"]
    # glyph units -> screen: centre the letter on (0, 0), scale and flip, tilt by a, then move to (cx, cy)
    gx = p["xmin"] + p["w"] / s / 2         # the glyph's own horizontal centre
    gy = CAP / 2                            # and its middle height
    cos, sin = 1.0, 0.0  # letters stay upright: only their height follows the arch (owner, 29 Nov)
    # M = T(cx,cy) . S(s,-s) . T(-gx,-gy)
    xx, xy = cos * s, sin * s               # where glyph x goes
    yx, yy = sin * s, -cos * s              # where glyph y goes (flipped)
    dx = cx - (xx * gx + yx * gy)
    dy = cy - (xy * gx + yy * gy)
    pen = SVGPathPen(gs)
    gs[p["g"]].draw(TransformPen(pen, (xx, xy, yx, yy, dx, dy)))
    paths.append((p["ch"], pen.getCommands()))

# 3. the frame around everything
half_big = CAP * BIG / 2
left, right = -40, width + 40
top = -half_big - 60
bottom = RADIUS * (1 - math.cos(mid / RADIUS)) + half_big + 80

STOPS = [("0", "#a14bff"), (".18", "#ff6a3d"), (".34", "#ffb63b"), (".5", "#7fd24a"), (".64", "#2fc4b2"),
         (".8", "#e8406a"), ("1", "#ff9a2f")]
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{left:.0f} {top:.0f} {right - left:.0f} {bottom - top:.0f}" '
       'role="img" aria-label="Knight Club">',
       '<title>Knight Club</title>',
       '<!-- The Knight Club wordmark (tools/make_logo.py). Letters: Cinzel (c) The Cinzel Project Authors, SIL Open Font License 1.1. -->',
       '<defs>',
       f'<linearGradient id="kc-mix" x1="{left:.0f}" y1="{top:.0f}" x2="{right:.0f}" y2="{bottom:.0f}" gradientUnits="userSpaceOnUse">'
       + "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in STOPS) + '</linearGradient>',
       f'<linearGradient id="kc-shine" x1="0" y1="{top:.0f}" x2="0" y2="{bottom:.0f}" gradientUnits="userSpaceOnUse">'
       '<stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".42" stop-color="#fff" stop-opacity=".08"/>'
       '<stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>',
       '<filter id="kc-shadow" x="-5%" y="-20%" width="110%" height="160%">'
       '<feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000" flood-opacity=".5"/></filter>',
       '</defs>',
       '<g filter="url(#kc-shadow)" stroke-linejoin="round">']
for ch, d in paths:  # three layers per letter: a dark edge, the colour mix, the shine
    svg.append(f'<g class="kc-letter kc-{ch}"><path d="{d}" fill="#140f1a" stroke="#140f1a" stroke-width="34"/>'
               f'<path d="{d}" fill="url(#kc-mix)"/><path d="{d}" fill="url(#kc-shine)"/></g>')
svg.append('</g></svg>')
open(out, "w", encoding="utf-8").write("\n".join(svg))
print("written", out)
