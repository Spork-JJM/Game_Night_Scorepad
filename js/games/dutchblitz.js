(() => {
  const { PLAYERS, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.dutchblitz = makeTally({
    name: "Dutch Blitz", key: "scorepad-dutchblitz-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Dutch Blitz scoring", refButton: "Scoring",
    fields: [{ k: "dutch", label: "Cards in Dutch piles", mult: 1 }, { k: "blitz", label: "Left in Blitz pile", mult: -2 }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 75 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
      { p: [{ dutch: 16, blitz: 0 }, { dutch: 9, blitz: 3 }, { dutch: 12, blitz: 1 }, { dutch: 7, blitz: 5 }] }] }; },
    note: "Score 1 for each of your cards in the Dutch piles, minus 2 for each card left in your Blitz pile.",
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Each card in the Dutch piles", "+1"], ["Each card left in your Blitz pile", "−2"]]) +
      `<h3>Play</h3>` + refList(["Blitz pile: 10 cards. Post piles: 3 face-up cards.", "Build Dutch piles in the center from 1 to 10 by color.", "Someone calls \"Blitz!\" when their Blitz pile is empty.", `First to ${s.target} wins.`]),
  });
})();
