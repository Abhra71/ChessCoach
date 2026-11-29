"""Pack the animated coaches for the app (step 4, 30 Nov 2026): the finished pieces from the preview workshop
(logbook/step4-previews/rig2/<coach>/cut4 + align4.json, made from the owner's ChatGPT pictures) become small WebP
pictures in extension/coaches/<coach>/ and one rig.json with every piece's place on a square stage, ready to draw.

The source pictures stay outside the repo (logbook/, private workshop); this script is how they were packed.
usage: python tools/make_coach_rig.py"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "logbook" / "step4-previews" / "rig2"
OUT = ROOT / "extension" / "coaches"  # shared: the app loads them from /ext/, chess.com from the extension
STAGE = 420  # stage size in pixels: the coach box is ~150 px, this stays sharp on high-density screens and bigger pages
# the part of the portrait the stage shows (portrait space): head to chest, the waving hand inside
VIEW = {"viktor": {"x": 0, "y": -10, "w": 1125}, "maya": {"x": -110, "y": -5, "w": 1043}}

for coach, v in VIEW.items():
    A = json.loads((SRC / coach / "align4.json").read_text())
    k = STAGE / v["w"]  # portrait space -> stage pixels
    out = OUT / coach
    out.mkdir(parents=True, exist_ok=True)
    rig = {"stage": STAGE, "bodies": {}, "heads": {}}

    def put(name, img, x, y, s):
        """Save one piece at its stage size; return its place."""
        w, h = max(1, round(img.width * s * k)), max(1, round(img.height * s * k))
        img = img.resize((w, h), Image.LANCZOS)
        top = (y - v["y"]) * k
        if top + h > STAGE:  # nothing below the stage: every coach ends at the same line (Viktor's resting picture had legs)
            h = max(1, int(STAGE - top))
            img = img.crop((0, 0, w, h))
        img.save(out / f"{name}.webp", "WEBP", quality=88, method=6)
        return {"x": round((x - v["x"]) * k, 2), "y": round(top, 2), "w": w, "h": h}

    for n, b in A["bodies"].items():
        img = Image.open(SRC / coach / "cut4" / f"{n}.png").convert("RGBA")
        rig["bodies"][n.replace("body-", "")] = put(n, img, b["x"], b["y"], b["scale"])
    H = A["head"]
    for n, h in A["heads"].items():
        img = Image.open(SRC / coach / "cut4" / f"{n}.png").convert("RGBA")
        rig["heads"][n.replace("head-", "")] = put(n, img, H["x"] + h["x"] * H["scale"], H["y"] + h["y"] * H["scale"], H["scale"] * h["scale"])
    # the head turns around the bottom of the neck
    nh = Image.open(SRC / coach / "cut4" / "head-neutral.png")
    rig["neck"] = {"x": round((H["x"] + nh.width * H["scale"] / 2 - v["x"]) * k, 2),
                   "y": round((H["y"] + nh.height * H["scale"] * 0.82 - v["y"]) * k, 2)}
    rig["bottom"] = STAGE
    (out / "rig.json").write_text(json.dumps(rig, indent=1))
    size = sum(f.stat().st_size for f in out.iterdir())
    print(coach, len(rig["bodies"]), "bodies,", len(rig["heads"]), "heads,", size // 1024, "KB")
