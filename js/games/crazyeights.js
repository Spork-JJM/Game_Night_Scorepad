(() => {
  const { PLAYERS, refTable, refList, makeWinnerTakes, GAMES } = window.SP;
  GAMES.crazyeights = makeWinnerTakes({
    name: "Crazy Eights", key: "scorepad-crazy8-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Crazy Eights scoring", refButton: "Scoring", leftLabel: "Points left in hand",
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 100 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [{ winner: 1, left: [14, 0, 50, 7] }] }; },
    note: "The first player out of cards collects the value of everyone else's cards.",
    ref: (s) => `<h3>Card values</h3>` + refTable([["Each 8", "50"], ["K Q J", "10"], ["Aces", "1"], ["2 through 10", "face value"]]) +
      `<h3>Play</h3>` + refList(["Deal 5 each (7 with 2 players).", "Match the top card by suit or rank. 8s are wild: play one and name the suit.", "Can't play? Draw until you can.", `First to ${s.target} wins.`]),
  });
})();
