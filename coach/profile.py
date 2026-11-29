"""The player's picture beside their name (owner, 29 Nov 2026).

By default, their chess.com picture, read from chess.com's public profile (no login): when they first enter their
username, at every app start and at every game check, so a picture changed, removed or added again on chess.com shows
here soon after. Offline, the last one known stays. Only an https address on chess.com's own image servers is kept.

The player can pick an avatar of their own in Settings (a chess piece). Once picked it wins, whatever chess.com does,
until they pick "My chess.com picture" again. No picture and no choice: the pawn.
"""
import json
import threading
import time
from urllib.parse import urlsplit

from coach.paths import DATA

FILE = DATA / "profile.json"
HOSTS = ("chesscomfiles.com", "chess.com")  # where chess.com keeps its pictures
PIECES = ("K", "Q", "R", "B", "N", "P")  # the avatars a player can pick (white pieces, drawn by the app)
_LOCK = threading.Lock()


def _safe(url):
    """The picture's address if it's an https address on chess.com's own servers, else None."""
    if not isinstance(url, str):
        return None
    u = urlsplit(url)
    host = (u.hostname or "").lower()
    ok = u.scheme == "https" and any(host == h or host.endswith("." + h) for h in HOSTS)
    return url if ok else None


def _load():
    try:
        return json.loads(FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _write(d):
    try:
        FILE.parent.mkdir(parents=True, exist_ok=True)
        FILE.write_text(json.dumps(d), encoding="utf-8")
    except OSError:
        pass


def save(user, data):
    """Keep the picture from a chess.com profile answer. A new player starts with no avatar choice of their own."""
    user = str(user).lower()
    with _LOCK:
        d = _load()
        keep = d.get("piece") if d.get("user") == user else None
        d = {"user": user, "avatar": _safe((data or {}).get("avatar")), "checked": int(time.time()), "piece": keep}
        _write(d)
    return d


def refresh(user):
    """Ask chess.com again (a changed, removed or new picture). Offline or any error: the last one known stays."""
    if not user:
        return None
    from coach import fetch
    try:
        return save(user, fetch.get_json(f"https://api.chess.com/pub/player/{str(user).lower()}"))
    except Exception:
        return None


def choose(piece):
    """The player's own avatar ("K", "Q" ...), or None for "My chess.com picture"."""
    if piece is not None and piece not in PIECES:
        return False
    with _LOCK:
        d = _load()
        d["piece"] = piece
        _write(d)
    return True


def picture(user):
    """What to show beside this player's name: {avatar: chess.com address or None, piece: their choice or None}."""
    d = _load()
    if not user or d.get("user") != str(user).lower():
        return {"avatar": None, "piece": None}
    return {"avatar": d.get("avatar"), "piece": d.get("piece") if d.get("piece") in PIECES else None}
