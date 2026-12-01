# Card Game Night Scoreboard

Pick a game and keep score hand by hand, with a rules chart for each game. Works offline and can be added to a phone home screen.

Live: https://spork-jjm.github.io/Game_Night_Scorepad/

**Games:** Pinochle, Spades, Euchre, Oh Hell, 500, Rook, Hearts, Gin Rummy, Rummy, Rummy 500, Five Crowns, Phase 10, Hand and Foot, Canasta, Crazy Eights, Uno, Skip-Bo, Golf, Nertz, Dutch Blitz, plus an "Any game" tally.

## Files

- `index.html`: the page, styles and layout
- `js/lib.js`: shared helpers and two scoring templates (per-player tally, winner-collects)
- `js/games/*.js`: one file per game with its rules and reference chart
- `js/app.js`: the game picker and shared scoreboard
- `sw.js`: offline support

## Finding a game

Type in the search bar at the top of the home screen. It matches game names and common nicknames, so "Hasenpfeffer" finds Euchre and "Pounce" finds Nertz. Tap ☆ on any game to pin it under Favorites, and tap a section heading to fold it away.

## Versions

Spades, Euchre and Pinochle have a **Version** row under the game name:

- **Spades:** Partners, Cutthroat (3–4 players), Two-handed, Suicide
- **Euchre:** Partners, Short game (to 5), Cutthroat (3 players), Two-handed
- **Pinochle:** Partnership, Double deck (2–3 teams), Cutthroat (3–4 players)

Picking a version sets the player count, names and rules. You can still change any setting afterward for house rules.

## Request a game or report a problem

Use the **Request a game or report a problem** button at the bottom of the home screen, or [open a request here](https://github.com/Spork-JJM/Game_Night_Scorepad/issues/new/choose). You'll need a free GitHub account.

## Keeping the screen on

While a game is open, the scoreboard asks the phone to keep the screen awake (iPhone with iOS 16.4 or later, and Chrome on Android). Tap **Screen on** at the top of a game to turn it off or back on.
