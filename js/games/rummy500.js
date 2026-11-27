(() => {
  const { PLAYERS, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.rummy500 = makeTally({
    name: "Rummy 500", key: "scorepad-rummy500-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Rummy 500 scoring", refButton: "Scoring",
    fields: [{ k: "melded", label: "Melded points", mult: 1 }, { k: "hand", label: "Left in hand", mult: -1 }],
    defaults: () => ({ names: PLAYERS.slice(0, 3), target: 500 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan"] }, hands: [
      { p: [{ melded: 85, hand: 0 }, { melded: 40, hand: 25 }, { melded: 60, hand: 10 }] }] }; },
    note: "Each player scores the cards they melded and loses the cards still in their hand.",
    ref: (s) => `<h3>Card values</h3>` + refTable([["Aces", "15", "1 when played low in A-2-3"], ["K Q J 10", "10"], ["2 through 9", "5"]]) +
      `<h3>Play</h3>` + refList(["Deal 7 each (13 with 2 players).", "You may take more than one card from the discard pile, but you must use the deepest one right away.", "You can lay off on anyone's melds.", `First to ${s.target} wins.`]),
  });
})();
