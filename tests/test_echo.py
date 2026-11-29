"""Echoes from master games (coach/echo.py, the story bible section 7): how far a game followed master games, the last
shared position, the strongest game that reached it; looked up once, never in the way, told once by Maya."""
import datetime
import time

import chess

from coach import echo, memories

PGN = '[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 h5 4. Nc3 1-0'


def fake_masters(fen):
    """Masters reached the position after 1.e4 e5 2.Nf3 Nc6 3.Bc4 (and before it), never after 3...h5."""
    b = chess.Board(fen)
    ply = (b.fullmove_number - 1) * 2 + (0 if b.turn == chess.WHITE else 1)
    if "7p" in fen.split()[0].split("/")[3] or ply > 5:  # the pawn on h5: out of the books
        return 0, None
    return 1390 if ply == 5 else 50000, {"white": "Carlsen", "black": "So", "year": 2017, "id": "abc"}


def test_it_finds_where_the_game_left_the_masters():
    e = echo.find(PGN, asker=fake_masters, pause=0)
    assert e == {"ply": 5, "move": "3.Bc4", "moves": 3, "count": 1390,
                 "top": {"white": "Carlsen", "black": "So", "year": 2017, "id": "abc"}}
    assert echo.line(e, "Rival") == ("Your game against Rival followed master games for 3 moves. After 3.Bc4, 1,390 "
                                     "master games had reached the same position, Carlsen vs So, 2017, among them.")


def test_looked_up_once_and_offline_never_breaks(tmp_path, monkeypatch):
    monkeypatch.setattr(echo, "FILE", tmp_path / "echoes.json")
    games = [{"url": f"u{i}", "pgn": PGN, "end_time": i} for i in range(5)]
    calls = []

    def counting(fen):
        calls.append(fen)
        return fake_masters(fen)
    echo.look_up(games, asker=counting, pause=0)
    assert set(echo._load()) == {"u4", "u3", "u2"}  # the newest three, a few at a time
    before = len(calls)
    echo.look_up(games[2:], asker=counting, pause=0)
    assert len(calls) == before  # never asked twice

    def offline(fen):
        raise OSError("no internet")
    echo.look_up(games, asker=offline, pause=0)  # nothing raised
    assert "u1" not in echo._load()  # it'll be tried again next time
    assert echo.of("u4")["count"] == 1390 and echo.of("nope") is None


def test_maya_tells_it_once_on_the_club_banner(tmp_path, monkeypatch):
    from coach import insights
    monkeypatch.setattr(echo, "FILE", tmp_path / "echoes.json")
    g = {"url": "https://www.chess.com/game/live/42", "end_time": time.time() - 3600, "pgn": PGN,
         "white": {"username": "me", "result": "win"}, "black": {"username": "Rival", "result": "resigned"}}
    monkeypatch.setattr(insights, "_moves", lambda: {g["url"]: []})
    echo.look_up([g], asker=fake_masters, pause=0)
    home = {"games": 10, "daily": {"done_today": True}, "last_game": {"end_time": g["end_time"], "result": "win"}}
    day = datetime.date.today()
    got = [c for c in memories.candidates(home, [g], "me", day, {}) if c[0] == "echo"]
    assert got and got[0][2] == "maya" and got[0][3].startswith("Your game against Rival followed master games")
    memories.told(got[0][1])
    assert not [c for c in memories.candidates(home, [g], "me", day, {}) if c[0] == "echo"]
