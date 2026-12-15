# Card Game Night Scoreboard

Pick a game and keep score hand by hand, with a rules chart for each game. Works offline and can be added to a phone home screen.

Live: https://spork-jjm.github.io/Game_Night_Scorepad/

**39 games in five families:**

- **Bidding and tricks:** Pinochle, Spades, Euchre, Hearts, Oh Hell, Bridge, 500, Rook, Pitch, Whist, Bid Whist, Sheepshead
- **Rummy family:** Gin Rummy, Rummy, Rummy 500, Contract Rummy, Five Crowns, Phase 10, Hand and Foot, Canasta
- **Shedding and racing:** Crazy Eights, Uno, Skip-Bo, Spite and Malice, Kings Corner, President, Nertz, Dutch Blitz
- **Fishing and points:** Scopa, Casino, Golf, Skyjo, Rack-O, Mille Bornes, Quiddler
- **Knockouts and counters:** Thirty-One, Spoons, Round Counter (wins or losses), Any game

## Files

- `index.html`: the page, styles and layout
- `js/lib.js`: shared helpers and scoring templates (per-player tally, winner-collects, round counter, lives)
- `js/games/*.js`: one file per game with its rules and reference chart
- `js/app.js`: the game picker and shared scoreboard
- `sw.js`: offline support
- `<game>/index.html`: one page per game (for example `pinochle/`) that opens straight to that game, so each game can show up in search on its own
- `sitemap.xml` and `robots.txt`: tell search engines which pages exist
- `share.png`: the picture shown when the link is shared in a text or post

## Linking to one game

Every game has its own address, like https://spork-jjm.github.io/Game_Night_Scorepad/pinochle/ or https://spork-jjm.github.io/Game_Night_Scorepad/fivecrowns/. The full list is at the bottom of the home screen. Scores are shared with the main page, so a game started either way picks up in the same place.

## Finding a game

Type in the search bar at the top of the home screen. It matches game names and common nicknames, so "Hasenpfeffer" finds Euchre and "Pounce" finds Nertz. Tap ☆ on any game to pin it under Favorites, and tap a section heading to fold it away.

## Versions

Many games have a **Version** row under the game name:

- **Spades:** Partners, Cutthroat (3–4 players), Two-handed, Suicide
- **Euchre:** Partners, Short game (to 5), Cutthroat (3 players), Two-handed
- **Pinochle:** Partnership, Double deck (2–3 teams), Cutthroat (3–4 players)
- **Hearts:** Standard, Omnibus (J♦ −10), Quick game (to 50)
- **Oh Hell:** Classic, Wizard-style, Exact only
- **Bridge:** Chicago, Rubber
- **Pitch:** Setback (4-point), 10-point
- **Whist:** Short, Long, American
- **Gin Rummy:** Standard, Oklahoma
- **Canasta:** Classic, Samba, Bolivia
- **Round Counter:** Count wins, Count losses

Picking a version sets the player count, names and rules. You can still change any setting afterward for house rules.

## Dealer

Each game shows whose deal it is next to the hand number. In a game's settings you can pick the first dealer, type the full seating order (useful for team games), or turn it off.

## Text size and display

Tap **Aa Text size and display** on the home screen or in any game's settings for larger text, high contrast, and light or dark colors. The choice is saved on the device.

## Request a game or report a problem

Use the **Request a game or report a problem** button at the bottom of the home screen, or [open a request here](https://github.com/Spork-JJM/Game_Night_Scorepad/issues/new/choose). You'll need a free GitHub account.

## Keeping the screen on

While a game is open, the scoreboard asks the phone to keep the screen awake (iPhone with iOS 16.4 or later, and Chrome on Android). Tap **Screen on** at the top of a game to turn it off or back on.
