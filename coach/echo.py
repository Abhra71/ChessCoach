"""Echoes from master games (docs/STORY-BIBLE.md section 7, owner's go 29 Nov 2026).

After a game is checked, its positions are looked up move by move in the Lichess masters database (real over-the-board
games by strong players since 1952; free, no login; tested 29 Nov). We keep how far the game followed master games, how
many master games reached that last shared position, and the strongest game among them. A coach then says, once:
"Your game against Rival followed master games for 5 moves. After 5.Nc3, 1,390 master games had reached the same
position, Carlsen vs So, 2017, among them."

Kept in data/echoes.json, so a game is looked up once, ever. Offline or any error: nothing is said for that game yet,
it's tried again at the next check, and nothing else is affected. Data credit: the Lichess masters database.
"""
import io
import json
import threading
import time
import urllib.parse
import urllib.request

import chess
import chess.pgn

from coach.paths import DATA

FILE = DATA / "echoes.json"
URL = "https://explorer.lichess.ovh/masters"
HEADERS = {"User-Agent": "Knightwise (open-source chess coach; github.com/Abhra71/ChessCoach)"}
MAX_PLIES = 40       # past move 20 a game has long left the masters' books
PAUSE = 0.35         # seconds between questions: polite to a free service
A_CHECK = 3          # games looked up per check at most (the newest first)
_LOCK = threading.Lock()


def _load():
    try:
        return json.loads(FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _save(d):
    try:
        FILE.parent.mkdir(parents=True, exist_ok=True)
        FILE.write_text(json.dumps(d), encoding="utf-8")
    except OSError:
        pass


def ask(fen):
    """How many master games reached this position, and the strongest one: (count, top game or None)."""
    q = urllib.parse.urlencode({"fen": fen, "topGames": 1, "moves": 0})
    with urllib.request.urlopen(urllib.request.Request(f"{URL}?{q}", headers=HEADERS), timeout=12) as r:
        d = json.loads(r.read())
    n = (d.get("white") or 0) + (d.get("draws") or 0) + (d.get("black") or 0)
    top = (d.get("topGames") or [None])[0]
    if top:
        short = lambda p: str((p or {}).get("name") or "").split(",")[0].strip() or None  # "Carlsen, M." -> "Carlsen"
        top = {"white": short(top.get("white")), "black": short(top.get("black")),
               "year": top.get("year"), "id": top.get("id")}
    return n, top


def find(pgn, asker=ask, pause=PAUSE):
    """Walk a game's moves while master games still reach the position: the last shared one, or None."""
    game = chess.pgn.read_game(io.StringIO(pgn or ""))
    if game is None:
        return None
    board, last = game.board(), None
    for ply, move in enumerate(game.mainline_moves(), start=1):
        if ply > MAX_PLIES:
            break
        number, white = board.fullmove_number, board.turn == chess.WHITE
        san = board.san(move)
        board.push(move)
        count, top = asker(board.fen())
        if not count:
            break
        last = {"ply": ply, "move": f"{number}.{san}" if white else f"{number}...{san}", "moves": number, "count": count,
                "top": top}
        if pause:
            time.sleep(pause)
    return last


def look_up(games, limit=A_CHECK, asker=ask, pause=PAUSE):
    """After a check: the newest games not looked up yet, a few at a time. Never raises."""
    with _LOCK:
        d = _load()
        todo = [g for g in sorted(games, key=lambda g: g.get("end_time") or 0, reverse=True)
                if g.get("url") and g["url"] not in d][:limit]
        for g in todo:
            try:
                d[g["url"]] = find(g.get("pgn"), asker, pause) or {"none": True}
            except Exception:  # offline, the service down: try this game again next time
                break
            _save(d)
    return d


def of(url):
    """The echo kept for a game, or None."""
    e = _load().get(url)
    return e if e and not e.get("none") else None


def line(e, opp):
    """What the coach says about it."""
    moves = e["moves"]
    said = f"Your game against {opp} followed master games for {moves} move{'s' if moves != 1 else ''}."
    top = e.get("top") or {}
    if e["count"] == 1 and top.get("white"):
        return f"{said} After {e['move']}, only one master game had the same position: {top['white']} vs {top['black']}, {top['year']}."
    famous = f", {top['white']} vs {top['black']}, {top['year']}, among them" if top.get("white") and top.get("year") else ""
    return f"{said} After {e['move']}, {e['count']:,} master games had reached the same position{famous}."
