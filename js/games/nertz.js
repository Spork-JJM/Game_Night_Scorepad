(() => {
  const { PLAYERS, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.nertz = makeTally({
    name: "Nertz", key: "scorepad-nertz-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Nertz scoring", refButton: "Scoring",
    fields: [{ k: "center", label: "Cards in center", mult: 1 }, { k: "nertz", label: "Left in Nertz pile", mult: -2 }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 100 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
      { p: [{ center: 18, nertz: 0 }, { center: 11, nertz: 4 }, { center: 9, nertz: 6 }, { center: 14, nertz: 2 }] }] }; },
    note: "Score 1 for each of your cards in the center piles, minus 2 for each card left in your Nertz pile.",
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Each card you played to the center", "+1"], ["Each card left in your Nertz pile", "−2"]]) +
      `<h3>Play</h3>` + refList(["Each player uses their own deck with a different back.", "Nertz pile: 13 cards. Work area: 4 face-up cards.", "Everyone plays at once. The hand ends when someone empties their Nertz pile.", `First to ${s.target} wins.`]),
  });
})();
