(() => {
  const { PLAYERS, refTable, refList, makeWinnerTakes, GAMES } = window.SP;
  GAMES.uno = makeWinnerTakes({
    name: "Uno", key: "scorepad-uno-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Uno scoring", refButton: "Scoring", leftLabel: "Points left in hand",
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 500 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [{ winner: 2, left: [37, 72, 0, 15] }, { winner: 0, left: [0, 20, 54, 9] }] }; },
    note: "The player who goes out scores the value of the cards left in everyone else's hands.",
    ref: (s) => `<h3>Card values</h3>` + refTable([["Number cards", "face value", "0 through 9"], ["Draw Two, Reverse, Skip", "20"], ["Wild, Wild Draw Four", "50"]]) +
      `<h3>Play</h3>` + refList(["Deal 7 each.", "Match the top card by color, number or symbol.", "Say \"Uno\" when you're down to one card.", `First to ${s.target} wins.`]),
  });
})();
