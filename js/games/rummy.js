(() => {
  const { PLAYERS, refTable, refList, makeWinnerTakes, GAMES } = window.SP;
  GAMES.rummy = makeWinnerTakes({
    name: "Rummy", key: "scorepad-rummy-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Rummy scoring", refButton: "Scoring", leftLabel: "Points left in hand",
    defaults: () => ({ names: PLAYERS.slice(0, 3), target: 100 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan"] }, hands: [{ winner: 0, left: [0, 12, 25] }, { winner: 2, left: [18, 7, 0] }] }; },
    note: "The player who goes out collects the points left in everyone else's hand.",
    ref: (s) => `<h3>Card values</h3>` + refTable([["Face cards", "10", "K Q J"], ["Aces", "1"], ["2 through 10", "face value"]]) +
      `<h3>Play</h3>` + refList(["Deal 10 each for 2 players, 7 for 3–4, 6 for 5–6.", "Draw, meld sets or runs of 3 or more, then discard.", "Go out by melding or discarding your last card.", `First to ${s.target} wins.`]),
  });
})();
