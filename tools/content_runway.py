"""The content log (owner, 29 Nov 2026): how long Knightwise's written stories last, at the pace the app tells them.

The owner develops Knightwise for a year or two, then keeps it in maintenance mode. Players should still enjoy it for
2-3 years without anyone adding content every month. So everything written is written up front, rationed, and the
computed stories (your games matched to master games, your own story) carry the rest. This script counts every written
pool in the code, works out how many months it lasts at the app's own pace, and writes docs/CONTENT-LOG.md.

Run: python tools/content_runway.py      (tests/test_content_runway.py runs it too, so the log never goes stale)
"""
import datetime
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

TARGET_MONTHS = 36  # 3 years for a player who uses Knightwise most days


def pools():
    """(name, how many, how they're used, months they last for an everyday player, note)."""
    from coach import coaches, memories, story, words
    idle = sum(len(v) for v in coaches.SAY["idle"].values())
    on_this_day = len(memories.HISTORY)
    rows = [
        ("Chess words", len(words.WORDS), f"one at most every {words.JUST_SAYING} days without a reason, sooner with one",
         len(words.WORDS) * words.JUST_SAYING / 30, "layers 2 and 3 (~140 more) planned in the bible"),
        ("On this day", on_this_day, "on its date, at most weekly, never repeated",
         12 if on_this_day else 0, "each date comes once a year: year 2 and 3 need their own dates (~52 each)"),
        ("Coach memories (told once)", len(memories.MEMORIES), "at their moment, at most one a week per coach",
         len(memories.MEMORIES) * 7 / 2 / 30, "the bible has 50 written; 7 in the app so far"),
        ("Club milestones", len(memories.MOMENTS), "welcome, first review, streak, 100 games, a year",
         12, "spread over the first year by design"),
        ("Coaches' small stories (can repeat)", idle, "when the coach box is quiet, never the same twice in a row",
         idle / 2 / 4, "repeat after a few weeks: the bible aims for ~60 each"),
        ("Notebook stories (ranks)", len(story.NOTEBOOK), "one per new rank", 36, "as long as the player climbs"),
    ]
    return rows


def write(path=ROOT / "docs" / "CONTENT-LOG.md", today=None):
    today = today or datetime.date.today()
    rows = pools()
    lines = [
        "# Content log: how long the stories last",
        "",
        f"Written by `tools/content_runway.py` on {today.isoformat()}. Don't edit by hand: change the content, then run it.",
        "",
        "**The rule (owner, 29 Nov 2026):** Knightwise is developed for a year or two, then kept in maintenance mode. "
        "Players should enjoy it for 2-3 years with no new content added every month, and the app never promises any. "
        "So everything written is written up front and rationed; the computed stories carry the rest.",
        "",
        f"Target: **{TARGET_MONTHS} months** for a player who opens Knightwise most days.",
        "",
        "## Never runs out (computed from the player's own games, no writing needed)",
        "",
        "- Your games matched to master games (the Lichess masters database): every game brings new echoes.",
        "- Your own story: firsts, anniversaries, rivals, records, comebacks, monthly seasons.",
        "- Rank-ups, badges, Game of the month, Wrapped: from the player's progress.",
        "",
        "## Written pools (in the app today)",
        "",
        "| Pool | How many | How they're used | Lasts (months) | Status | Note |",
        "|---|---|---|---|---|---|",
    ]
    short = []
    for name, n, how, months, note in rows:
        ok = months >= TARGET_MONTHS
        if not ok:
            short.append(name)
        lines.append(f"| {name} | {n} | {how} | {months:.0f} | {'✅' if ok else '⚠️ short'} | {note} |")
    lines += ["", "## To reach the target before maintenance mode", ""]
    lines += [f"- {name}" for name in short] or ["- Nothing: every pool lasts the target."]
    lines += ["", "The plan for each is in docs/STORY-BIBLE.md (sections 4, 9, 10 and 16)."]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return short


if __name__ == "__main__":
    left = write()
    print("written docs/CONTENT-LOG.md;", f"{len(left)} pools short of the target" if left else "all pools last the target")
