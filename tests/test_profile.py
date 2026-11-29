"""The player's picture beside their name (owner, 29 Nov): their chess.com picture by default, following chess.com
(changed, removed, added again); an avatar they pick themselves wins until they pick their chess.com picture again."""
from coach import fetch, profile

PIC = "https://images.chesscomfiles.com/uploads/v1/user/1.abc.200x200o.png"


def test_the_chess_com_picture_follows_chess_com(tmp_path, monkeypatch):
    monkeypatch.setattr(profile, "FILE", tmp_path / "profile.json")
    answers = iter([{"avatar": PIC}, {"avatar": PIC.replace("1.abc", "1.new")}, {}, {"avatar": PIC}])
    monkeypatch.setattr(fetch, "get_json", lambda url: next(answers))
    profile.refresh("Me")
    assert profile.picture("me") == {"avatar": PIC, "piece": None}
    profile.refresh("Me")
    assert profile.picture("me")["avatar"].endswith("1.new.200x200o.png")  # changed
    profile.refresh("Me")
    assert profile.picture("me")["avatar"] is None  # removed: the pawn
    profile.refresh("Me")
    assert profile.picture("me")["avatar"] == PIC  # added again


def test_their_own_choice_wins_until_they_pick_chess_com_again(tmp_path, monkeypatch):
    monkeypatch.setattr(profile, "FILE", tmp_path / "profile.json")
    monkeypatch.setattr(fetch, "get_json", lambda url: {"avatar": PIC})
    profile.refresh("me")
    assert profile.choose("N") and profile.picture("me")["piece"] == "N"
    profile.refresh("me")  # chess.com checked again: the choice stays
    assert profile.picture("me") == {"avatar": PIC, "piece": "N"}
    assert profile.choose(None) and profile.picture("me")["piece"] is None  # back to chess.com
    assert not profile.choose("X") and not profile.choose("<img>")


def test_a_new_player_starts_with_their_own_chess_com_picture(tmp_path, monkeypatch):
    monkeypatch.setattr(profile, "FILE", tmp_path / "profile.json")
    profile.save("old", {"avatar": PIC})
    profile.choose("Q")
    profile.save("new", {})  # "Wrong account? Start over"
    assert profile.picture("new") == {"avatar": None, "piece": None} and profile.picture("old")["piece"] is None


def test_offline_keeps_the_last_one(tmp_path, monkeypatch):
    monkeypatch.setattr(profile, "FILE", tmp_path / "profile.json")
    profile.save("me", {"avatar": PIC})

    def offline(url):
        raise OSError("no internet")
    monkeypatch.setattr(fetch, "get_json", offline)
    assert profile.refresh("me") is None and profile.picture("me")["avatar"] == PIC


def test_only_chess_com_pictures(tmp_path, monkeypatch):
    monkeypatch.setattr(profile, "FILE", tmp_path / "profile.json")
    for bad in ("http://images.chesscomfiles.com/x.png", "https://evil.example/x.png", "javascript:alert(1)",
                "https://chesscomfiles.com.evil.example/x.png", 42):
        profile.save("me", {"avatar": bad})
        assert profile.picture("me")["avatar"] is None, bad


def test_the_status_carries_it(tmp_path, monkeypatch):
    from coach import service
    monkeypatch.setattr(profile, "FILE", tmp_path / "profile.json")
    monkeypatch.setattr(service, "player", lambda: "me")
    profile.save("me", {"avatar": PIC})
    profile.choose("B")
    st = service.status()
    assert st["avatar"] == PIC and st["piece"] == "B"
