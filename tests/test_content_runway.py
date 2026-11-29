"""The content log (owner, 29 Nov): Knightwise goes into maintenance mode after a year or two, so the written stories
are written up front and the log shows how long each pool lasts. These checks keep it honest."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_every_written_pool_is_counted(tmp_path):
    import sys
    sys.path.insert(0, str(ROOT / "tools"))
    import content_runway
    out = tmp_path / "log.md"
    short = content_runway.write(out)
    text = out.read_text(encoding="utf-8")
    for name, n, *_ in content_runway.pools():
        assert name in text and n > 0
    assert set(short) <= {p[0] for p in content_runway.pools()}


def test_the_app_never_promises_new_content():
    """No 'new stories every month', 'coming soon' or 'stay tuned' anywhere a player can read."""
    promise = re.compile(r"(?i)new (stories|content|things) (every|each)|coming soon|stay tuned|more (stories|content) (soon|coming)|updated (weekly|monthly)")
    files = list((ROOT / "coach").rglob("*.py")) + list((ROOT / "coach" / "ui").glob("*.js")) + list((ROOT / "extension").glob("*.js"))
    found = [f"{f.name}: {m.group(0)}" for f in files for m in promise.finditer(f.read_text(encoding="utf-8", errors="ignore"))]
    assert not found, found
