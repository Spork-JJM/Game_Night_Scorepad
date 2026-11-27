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
