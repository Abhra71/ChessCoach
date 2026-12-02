<div align="center">

<a href="https://abhra71.github.io/ChessCoach/"><img src="docs/media/banner.jpg" alt="Knightwise: your personal chess coach. Click to watch the trailer" width="100%"></a>

# Knightwise

[![Get it free on the Microsoft Store](https://img.shields.io/badge/Microsoft_Store-Get_it_free-2ea44f?logo=microsoftstore&logoColor=white)](https://www.microsoft.com/store/apps/9NKLGS6K72J2?cid=github)
[![Watch the trailer](https://img.shields.io/badge/%E2%96%B6_Trailer-55_seconds-555)](https://abhra71.github.io/ChessCoach/)
[![Tests](https://github.com/Abhra71/ChessCoach/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/Abhra71/ChessCoach/actions/workflows/tests.yml)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)
![Stockfish 19](https://img.shields.io/badge/engine-Stockfish_19-6c4)
![Windows 10 and 11](https://img.shields.io/badge/Windows-10_%7C_11-0078d4)

### A chess coach that sits beside you on chess.com.

It reads your real games, finds the habits that lose them, and trains you out of them,
one thing at a time, at your level. Free, open source, and it runs on your own PC.

**18,000 puzzles at every level** · **3,865 named openings** · **every move you played checked by Stockfish** · **2 coaches with their own voices**

No account · no ads · no subscription · your games stay on your computer

**[⬇ Get Knightwise free from the Microsoft Store](https://www.microsoft.com/store/apps/9NKLGS6K72J2?cid=github)** · **[▶ Watch the trailer](https://abhra71.github.io/ChessCoach/)** · **[⭐ Star it on GitHub](https://github.com/Abhra71/ChessCoach)**

*Knightwise 1.1 · free on the Microsoft Store · Windows 10 and 11*

</div>

![A Knightwise coach on chess.com's puzzle page](docs/screenshots/on-chesscom.jpg)

> **Fair play is built in, not bolted on.** During any game against a real person the coaches are gone:
> no hints, no arrows, nothing reads the board. They only work on finished games, puzzles, lessons and your own practice.

## What you get, free

| | |
|---|---|
| **Your games, checked move by move.** Every move you played on chess.com is checked by Stockfish. Knightwise sorts the mistakes into the habits behind them, like pieces left hanging or walking into forks, and counts them. | ![Home](docs/screenshots/home.jpg) |
| **Review one moment at a time, on chess.com itself.** Maya takes each key moment step by step: what you played, what was better, what they replied, and what they could have played. Labelled arrows on your own board or on chess.com's. Then **Try it again** turns the moment into a puzzle. | ![Review](docs/screenshots/review.jpg) |
| **Practice from your own positions.** A briefing before every position: which game it's from, what happened, the mindset to bring. Grouped by habit, with puzzles at your level, plus **Today's 5 minutes** with a gentle streak: one missed day is forgiven. |  ![Practice](docs/screenshots/practice.jpg) |
| **Two coaches, nothing to set up.** Maya takes your games, practice and puzzles; Viktor tracks your progress, your course and your plan. Drawn characters with gestures and moods, and their own voices made on your PC; in the app they come alive: they breathe, blink, wave and gesture, and their mouths follow their own voices. Ask them anything ("why did I lose my last game?"), even in Hinglish. | ![Your course](docs/screenshots/course.jpg) |
| **Your level, from beginner to 2,000.** Five steps, each measured in your last 20 games, so you always know the one skill to work on next. | ![Your level](docs/screenshots/level.jpg) |
| **Train like a club player.** Prep against any chess.com player, your opening tree and repertoire, calculation, Blindfold, Guess the human move, and endgames against perfect defence. | ![Train](docs/screenshots/train.jpg) |
| **Progress you can see.** You vs you: your last 20 games against the 20 before. Viktor writes the story of your week, which you can save as a picture. 51 badges, Bronze to Gold, earned only in real games and your own practice. | ![Progress](docs/screenshots/progress.jpg) |
| **Your opening tree.** Your first moves of every game as White and Black, with your score on each branch. A note marks the branch that costs you games, and your plan suggests an opening that suits you. | ![Opening tree](docs/screenshots/openings.jpg) |

**Things chess.com doesn't have, free.**
- **Rematch any game.** Play it again from the move where it went wrong (in a win, the blunder they didn't punish),
  against a human-like opponent at their level, and turn it around.
- **Clock coach.** From the clock chess.com records on every move: how long you took on the move that cost the most,
  and how many of your biggest mistakes were played in a rush.
- **A warm-up before you play,** on chess.com's home page: three positions from your own games, in about two minutes.

**Something new, only when you need it.** The coaches bring a new tactic, opening or idea when your games
show a reason, like a stalemated win, a new kind of mistake or a losing streak, and one at a time.
The rest of the time they keep you on the one habit that matters most right now.

**Talk with your coaches, also free.** Add a free key from Groq or Google Gemini and they answer your
questions in their own words. The engine still decides every move; the AI only explains it. Without a key the
coaches use their written sentences, and if the AI is busy they still answer. The chat AI runs at the provider you pick, not on your PC.

## Honest numbers

From the developer's own 140 checked chess.com games, nothing hand-picked:

- **Pieces given away a game:** 1.2 in the 20 games before, then **0.7** in the last 20.
- **Games won:** 25% in the 20 games before, then **45%** in the last 20.
- **Losses by checkmate:** 35 of the first 63 losses ended in checkmate, which is why "check their checks" is one of the habits it trains.

Your numbers will be different. That's the point: everything is worked out from **your** games.

## How it works

1. **Type your chess.com username.** There's no password, because only your public games are read.
2. **Knightwise checks your games** with Stockfish on your PC. The first time, your newest games are ready in about a minute and the rest are checked while you use it; after that it checks new ones by itself.
3. **Play on chess.com as usual.** After a game, the coaches show up with what mattered and what to practise next.

![The welcome: a 3D antique chess set replaying the Opera Game](docs/screenshots/welcome.jpg)

## What it doesn't do

- It never helps during a game against a real person, and it never moves pieces or clicks for you.
- It doesn't play against you; chess.com has bots for that.
- It needs Windows for the app. The chess.com coaches need Chrome or Edge with the Knightwise extension.

## New in 1.1

- **A much faster first start:** your newest games are checked first, so Home opens in about a minute (it took 25+
  minutes on a new PC); the rest are checked while you use it.
- **Ask your coach about any game:** how it ended, why, by number ("my 37th game") or a name that's close enough.
- **Rematch any game** from its biggest mistake, wins too (the blunder they didn't punish); a button on every game.
- **Clearer reviews:** your opponent's mistakes say what they missed; fewer, clearer arrows.
- **Your past Gold badges celebrated once,** together.

## What's in 1.0

**Learn**
- **Your course:** 43 lessons in six levels, from Basics (what pieces are worth, the basic checkmates) to Expert, each
  taught with your own positions and Lichess puzzles. The next lesson is picked by the mistake that costs you most.
- **Your level:** five steps from beginner to 2,000, each measured in your last 20 games.
- **Your plan:** one opening, tactic, endgame and way of thinking for you now, plus the whole Lichess library to explore.

**Train**
- **Prep:** any chess.com player's openings and how their games end, a deep "how to beat them" check by Stockfish,
  and positions from their own games to punish.
- **Opening tree** and **Repertoire:** how your games start, and three lines to know by heart.
- **In your head:** plan the whole line before anything moves. **Blindfold:** follow one of your games by ear.
- **Guess the move:** what would a player of this rating play? Powered by Maia-3, a model of human chess.
- **Endgames:** the endings every player must know, against perfect defence (Lichess's endgame tablebase).

**Every day**
- **Today's 5 minutes** and **Practice** from your own games, new at midnight in your own time zone.
- **Game review** one key moment at a time, in the app and on chess.com's own board, with **Rematch** from the
  moment it went wrong. Your **game of the month** as a short film, your week or month as **Wrapped** or a printable report.
- **51 badges**, earned only in real games and your own practice.

**The coaches**
- Maya and Viktor point you to the one thing your games need, with the reason from your own numbers and exactly where
  it is in the app, at most three times a day.
- Tap a question to ask them, free. Type or talk to them with a free Groq or Google Gemini key.
- Their voices are made on your PC; nothing is recorded unless you press Talk.

**Built to last**
- Works offline with the games it already has. A daily fix file on GitHub keeps it working when chess.com changes its
  pages, with no new release.

## Get involved

Knightwise is made by one teenager and grows with its players. You can help without writing any code:

- ⭐ **Star the repo** if you like it: it helps other chess players find it.
- 💬 **[Discussions](https://github.com/Abhra71/ChessCoach/discussions):** ask a question, share your progress, suggest an idea.
- 🐞 **[Report a bug](https://github.com/Abhra71/ChessCoach/issues/new?template=bug_report.yml)** or 💡 **[suggest a feature](https://github.com/Abhra71/ChessCoach/issues/new?template=feature_request.yml)**: a short form, two minutes.
- 🌍 **Want the coaches in your language?** Say which in Discussions (planned). Or **fix something**: see [CONTRIBUTING.md](CONTRIBUTING.md).
- ✉️ **Email:** [abhra71.dev@gmail.com](mailto:abhra71.dev@gmail.com) for support, press or creators.
- 📸 **Follow:** Instagram [@abhra71_dev](https://www.instagram.com/abhra71_dev/) (updates on all my apps) · the maker, Abhra Chakraborty: [portfolio](https://abhra71.github.io), X [@Abhra71](https://x.com/Abhra71) and [GitHub](https://github.com/Abhra71).
- 📣 **Tell a chess friend.** That's how a free app grows.

## For players: install

1. Get **Knightwise** from the [Microsoft Store](https://apps.microsoft.com/detail/9NKLGS6K72J2). Click **Get**: no installer, no Python, no admin rights, and Windows
   doesn't block it, because the Store signs it. Or from a terminal, in one line: `winget install Knightwise`
   (the same Store app; its exact Store ID is `9NKLGS6K72J2`, and it also shows up in UniGetUI).
2. The app opens full screen on the welcome: type your chess.com username. The coach checks your newest games first (about a minute
   the first time; the rest follow in the background) and shows your review. From then on it lives as a knight icon by the clock and checks each new game
   by itself.
3. Optional, 1 minute: **Arrows on chess.com** (in the icon's menu) walks you through adding the browser
   extension and turns green when it works.

Your data stays on your computer, in the app's own Store folder. Uninstall from Windows Settings like any app:
that removes your data too, and a reinstall starts fresh with the welcome screen (there are no accounts).
Privacy: [PRIVACY.md](PRIVACY.md). Knightwise is independent and not connected with chess.com.

## For developers: run from source (Windows, Python 3.12)

```
pip install -r requirements.txt
python -m coach.get_engine                       # downloads Stockfish (~80 MB) and the human-move model, Maia-3 (21 MB), into engine/
python -m coach.get_voice                        # optional: speaking (~120 MB) and listening (~485 MB) into voice/
python -m coach.get_assets                       # the 3D welcome scene and music (~32 MB) into coach/ui/vendor/
python -m coach.puzzles                          # optional: Lichess puzzles (reads ~300 MB, keeps ~2.5 MB)
python -m coach.update <your chess.com username>
```

`update` downloads your games, checks every move you made with Stockfish (about 2 minutes for 150 games on
8 cores, the first time) and writes two pages to open in your browser: **`data/review.html`** and
**`data/drills.html`**. Run `python -m coach.update`
again after you play: it only downloads and checks the new games.

**Try the desktop app before a Store release:** double-click `try.bat` (your own games), or run `try fresh` to see
it as a brand-new player (welcome screen first; nothing is kept). It closes the Store copy first, because only one
Knightwise can run at a time.

The review page starts with **your last game** (result, pieces given away, its key moments on boards: this is
what the notification opens), then your score to bring down, **pieces given away per game** (all games, and your
last 20), then shows your top 3 mistake patterns, how often each happened, the habit that fixes it, and
3 real positions from your games for each: your move (red), what they could do next (orange), the better
move (green), with a link to the game on chess.com.

The practice page gives 12 other positions from your games, the move before a big mistake, mixed with 12
Lichess puzzles on the same habits (hanging pieces, forks, mate in 1 and 2; rated 400-1200; a new set every day).
Click a piece, then a square. In your own positions a safe move gets a yes and a bad one gets the reason
("then their bishop takes your queen on g7"); every legal move was scored by Stockfish when the page was built,
so the page needs no internet or engine. Opened through the coach (http://127.0.0.1:8765/practice) it keeps
your answers: a position you miss comes back the next day, one you get right comes back after longer and longer
gaps (1, 3, 7, 21, 60 days) until it sticks. In puzzles you see their last move (orange), then find yours; longer
puzzles answer and wait for your next move.

### Let it run by itself

```
python -m coach.autorun install      # starts with Windows, and starts now
python -m coach.autorun status
python -m coach.autorun remove       # stops it and removes it from Windows startup
```

It runs quietly in the background (no window). Every 10 minutes it looks for new finished games on chess.com,
checks them, rebuilds both pages and shows a Windows notification. Your pages are then at
**http://127.0.0.1:8765/** (review) and **http://127.0.0.1:8765/practice** (this computer only).
Its own log is `logbook/service.log`.

### Arrows on chess.com (browser extension, beta)

1. Keep the coach running (`python -m coach.autorun install`, or `python -m coach.service` in a terminal).
2. In Chrome go to `chrome://extensions` (Edge: `edge://extensions`), switch on **Developer mode**, click
   **Load unpacked** and choose the `extension` folder of this project.
3. Open one of your finished games on chess.com (`chess.com/game/live/...`). A small **Knightwise** panel with Maya
   lists the key moments. Click one: the board jumps there and shows the better move (green) and your move
   (red). "What happened next" shows your move and their answer (orange). The – button shrinks the panel.
4. The Knightwise button in the browser toolbar says whether the coach is running and links to your review
   and practice pages.

**Why no hints in chess.com bot games?** chess.com's fair-play rules forbid any tool that analyses positions during
play, with no exception for bot games. So the coach helps before and after games, never during one.

**Fair play:** the extension only shows something for games the coach already knows, and the coach only knows
games that chess.com has archived as finished. During a live game it shows nothing at all. It never moves pieces
and never sends anything to chess.com; it only talks to the coach on your own computer. A review also needs chess.com's
move list to be exactly that finished game (a rematch on the same page takes it away), and while a game may be running
in any chess.com tab, the coaches stay off in every other tab too. Every path is traced in
[docs/FAIR-PLAY-AUDIT.md](docs/FAIR-PLAY-AUDIT.md).

`python -m coach.patterns` prints the full count in the terminal, for example (a ~300-rated player, 140 games):

```
124 x left a piece hanging         in  73 games  (under 30s on clock: 16)
 35 x walked into a fork or trick  in  28 games  (under 30s on clock: 0)
 31 x missed a free capture        in  24 games  (under 30s on clock: 2)
```

## How it works

- **Stockfish** (the strongest chess engine) scores the position before and after each of your moves.
- The score is turned into a **winning chance** (0-100). A move that drops it by 25 or more is a big mistake.
- Every mistake also gets **a reason** (coach/why.py), worked out from the board and the engine's line: a piece put
  where it's taken, a threat not answered, a guard moved away, a fork, a pin, pieces left at home, and so on. Each
  reason links to a lesson in **Your course** (coach/course.py), which your games choose and your games pass.
- Each big mistake is sorted by **what happened next** in the engine's line: you lost a piece straight away
  (hanging: counted after your best reply, so a piece you can take back is not hanging), a couple of moves later
  (fork or trick), you missed a whole piece that was free (a knight, bishop, rook or queen; pawn grabs don't count),
  missed a mate, or walked into one. Everything else is "other" (deeper tactics, slow threats).

## Files

| Path | What |
|---|---|
| `coach/fetch.py` | downloads games from the chess.com public API (no login) |
| `coach/get_engine.py` | downloads the official Stockfish release |
| `coach/analyze.py` | checks every move of games not checked yet, writes `data/moves.jsonl` |
| `coach/patterns.py` | sorts big mistakes into patterns |
| `coach/review.py` | builds `data/review.html` (top patterns on real boards) |
| `coach/drills.py`, `coach/drills_template.html` | builds `data/drills.html` (your positions + matched puzzles) |
| `coach/puzzles.py` | downloads the Lichess puzzle database (CC0) and keeps the themes the coach uses |
| `coach/update.py` | one step: new games -> check -> review and practice pages |
| `coach/service.py` | background helper: update every 10 min, notification, local server for pages and the extension |
| `coach/autorun.py` | start the helper with Windows (Startup folder shortcut) or remove it |
| `coach/memory.py` | practice answers and spacing (which positions come back when), your "is this you?" answers |
| `extension/` | the Chrome/Edge extension (arrows and key-moments panel on chess.com) |
| `coach/app.py` | Knightwise.exe: the app window (pywebview + WebView2), icon by the clock, the background coach |
| `coach/paths.py` | where files live (project folder; the Store app's own LocalState folder; %LOCALAPPDATA%\ChessCoach for the old installer) |
| `coach/ui/` | the desktop app's screens (one page: Home, Games, Practice, Settings, Welcome) |
| `coach/ui/backdrop.js`, `coach/get_assets.py` | the 3D welcome film (Three.js + Poly Haven chess set + depth of field) and its download, with the music |
| `coach/coaches.py` | the two coaches: who appears where, their written sentences and picks, chat with the AI (checked, never fails) |
| `coach/clock.py`, `coach/rematch.py` | the clock coach, and Rematch your loss (the engine at about the opponent's level) |
| `extension/contract.js`, `coach/health.py` | the chess.com self-check: everything Knightwise reads on chess.com, in one list, and its results |
| `coach/plan.py`, `coach/openings.py`, `coach/openings/` | the coaches' sense (when something new is needed, and what), Your plan, the opening chooser and the Lichess opening catalogue (CC0) |
| `coach/ui/coaches.js` | the coaches inside the app, the board trainer (reactions on every move), Your plan, the what-AI-adds card |
| `extension/buddy.js`, `extension/faces.js`, `extension/offscreen.js` | the coach on chess.com (allow-listed sections only), the drawn faces, the voice player |
| `coach/insights.py` | the numbers and lists the app shows (dashboard, games, one game in detail) |
| `coach/voice.py`, `coach/hearing.py`, `coach/get_voice.py` | speaking (Kokoro), listening (Whisper), and their downloads |
| `coach/ai.py` | optional AI explanations and answers through the player's own keys (key 1, then key 2) |
| `coach/facts.py` | hard facts about a position or moment (loose pieces, what a move does, engine lines) the AI must stick to |
| `coach/live_engine.py` | one Stockfish kept open for live questions and games |
| `coach/settings.py` | theme, voice and the two AI key slots (keys in Windows Credential Manager, never in files) |
| `installer/` | how the installer is built (PyInstaller recipe, Inno Setup script, icon) |
| `installer/msix/`, `installer/make_msix.py`, `installer/make_icons.py` | the Microsoft Store package: manifest (identity from Partner Center), icons, Store listing text |
| `PRIVACY.md` | the privacy policy linked from the Store |
| `tests/` | `python -m pytest -q tests` |

### Build the installer

```
pip install pyinstaller -r requirements.txt
python -m coach.get_engine
python -m coach.get_voice
python -m coach.get_assets
python -m PyInstaller installer/Knightwise.spec --noconfirm
"%LOCALAPPDATA%\Programs\Inno Setup 6\ISCC.exe" installer\ChessCoach.iss     # Inno Setup 6, free
```

Result: `dist\ChessCoach-Setup-<version>.exe` (about 245 MB: Stockfish, the voice and the speech libraries).

### Build the Microsoft Store package

After the PyInstaller step above, with Microsoft's free Windows SDK Build Tools (nuget.org package
`Microsoft.Windows.SDK.BuildTools`) unpacked in `build\sdktools`:

```
python installer/make_icons.py      # only when the logo changes (needs Microsoft Edge)
python installer/make_msix.py
```

Result: `dist\Knightwise-<version>.msix` (about 316 MB), uploaded in Partner Center, which signs it.
The Store page text is in `installer/msix/STORE_LISTING.md`.

Your games, results and logbooks stay on your computer in `data/` and `logbook/`. They are never uploaded
and never committed.

## Plan

Stockfish, Lichess opening explorer, endgame tablebases and puzzle database, the chess.com public API,
a browser extension that draws arrows on the chess.com board, Whisper (listening) and Kokoro (speaking),
a small tray window with your logbook, and a local SQLite memory.

## Licence

GPL-3.0 (see `LICENSE`). Stockfish and python-chess are also GPL-3.0. The voice is Kokoro (Apache-2.0); listening is Whisper via faster-whisper (MIT). The Lichess puzzle database is
public domain (CC0), from database.lichess.org. The 3D chess set is "Chess Set" by Riley Queen on Poly Haven (CC0);
Three.js is MIT. Sound effects are from Kenney (kenney.nl, CC0). The human-move model is Maia-3 (CSSLab, University
of Toronto, AGPL-3.0; github.com/CSSLab/maia3), its 5M model run in numpy by Knightwise itself. Strong players' games by pawn structure come from the
Lichess Elite Database (database.nikonoel.fr), made of Lichess games (CC0); only moves and ratings are kept.
