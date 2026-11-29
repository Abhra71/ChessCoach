"""Build the Knight Club wordmark (coach/ui/club-logo.svg) from Cinzel (SIL OFL 1.1), letters as outlines.
K and B enlarged, NIGHT and CLU smaller and centred between them, a gentle arch, KNIGHT in the app's green, CLUB in the
club's gold. Run: python -I make_logo.py <font.ttf> <out.svg>"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

font_path, out = sys.argv[1], sys.argv[2]
font = instancer.instantiateVariableFont(TTFont(font_path), {"wght": 900})
gs, cmap = font.getGlyphSet(), font.getBestCmap()
cap = font["OS/2"].sCapHeight or 700

BIG, SMALL, TRACK, SPACE = 1.62, 1.0, 26, 230
ARCH = 110  # how much the middle rises

letters = [("K", BIG, "green"), ("N", SMALL, "green"), ("I", SMALL, "green"), ("G", SMALL, "green"), ("H", SMALL, "green"),
           ("T", SMALL, "green"), (" ", 0, None), ("C", SMALL, "gold"), ("L", SMALL, "gold"), ("U", SMALL, "gold"),
           ("B", BIG, "gold")]

# place them: every letter centred on the same middle line (the small ones sit halfway up the big ones)
placed, x = [], 0
for ch, s, colour in letters:
    if ch == " ":
        x += SPACE
        continue
    g = cmap[ord(ch)]
    bp = BoundsPen(gs); gs[g].draw(bp)
    xmin, ymin, xmax, ymax = bp.bounds
    pen = SVGPathPen(gs); gs[g].draw(pen)
    placed.append({"ch": ch, "s": s, "colour": colour, "d": pen.getCommands(), "x": x - xmin * s,
                   "w": (xmax - xmin) * s, "xmin": xmin, "ymax": ymax, "ymin": ymin})
    x += (xmax - xmin) * s + TRACK
width = x - TRACK
mid = width / 2
big_h = cap * BIG

parts = []
for p in placed:
    centre = p["x"] + p["xmin"] * p["s"] + p["w"] / 2
    lift = ARCH * (1 - ((centre - mid) / mid) ** 2)  # the arch: the middle rises most
    h = cap * p["s"]
    base = big_h - (big_h - h) / 2 + lift  # baseline in font units, measured down from the top later
    # font units are y-up: flip, scale, and move to the letter's place
    parts.append((p, f'translate({p["x"]:.1f} {base:.1f}) scale({p["s"]} {-p["s"]})'))

pad = 40
top = -ARCH - pad
vb_h = big_h + ARCH + 2 * pad + 30
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {top:.0f} {width + 2 * pad:.0f} {vb_h:.0f}" role="img" aria-label="Knight Club">',
       '<title>Knight Club</title>',
       '<!-- The Knight Club wordmark. Letters: Cinzel (c) The Cinzel Project Authors, SIL Open Font License 1.1. -->',
       '<defs>',
       f'<linearGradient id="kc-green" x1="0" y1="1" x2="0" y2="0">'
       '<stop offset="0" stop-color="#d4f5a0"/><stop offset=".45" stop-color="#8cc355"/><stop offset="1" stop-color="#4a7d22"/></linearGradient>',
       f'<linearGradient id="kc-gold" x1="0" y1="1" x2="0" y2="0">'
       '<stop offset="0" stop-color="#fbe9ad"/><stop offset=".45" stop-color="#d9ab45"/><stop offset="1" stop-color="#8c6317"/></linearGradient>',
       '<filter id="kc-shadow" x="-10%" y="-20%" width="120%" height="150%">'
       '<feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#000" flood-opacity=".45"/></filter>',
       '</defs>',
       '<g filter="url(#kc-shadow)">']
edge = {"green": "#2c4d12", "gold": "#5a3f0c"}
for p, t in parts:
    svg.append(f'<path class="kc-{p["colour"]} kc-{p["ch"]}" transform="{t}" d="{p["d"]}" fill="url(#kc-{p["colour"]})" '
               f'stroke="{edge[p["colour"]]}" stroke-width="{18 / p["s"]:.1f}" paint-order="stroke" stroke-linejoin="round"/>')
svg.append('</g></svg>')
open(out, "w", encoding="utf-8").write("\n".join(svg))
print("written", out, "width", round(width), "height", round(vb_h))
