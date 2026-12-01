(() => {
  const { PLAYERS, numField, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.scopa = makeTally({
    name: "Scopa", key: "scorepad-scopa-v1", min: 2, max: 4, defNames: ["Player 1", "Player 2", "Player 3", "Player 4"],
    countLabel: "Players or teams", refTitle: "Scopa points", refButton: "Points",
    fields: [{ k: "scope", label: "Scope (sweeps)", mult: 1 }],
    checks: [{ k: "cards", label: "Most cards", pts: 1 }, { k: "coins", label: "Most coins", pts: 1 }, { k: "sette", label: "Settebello", pts: 1 }, { k: "prim", label: "Primiera", pts: 1 }],
    defaults: () => ({ names: ["Player 1", "Player 2"], target: 11 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam"] }, hands: [
      { p: [{ scope: 2, cards: true, coins: false, sette: true, prim: true }, { scope: 1, cards: false, coins: true, sette: false, prim: false }] }] }; },
    note: "Each round, 1 point each for most cards, most coins, the settebello and primiera, plus 1 per scopa.",
    ref: (s) => `<h3>Points each round</h3>` + refTable([["Most cards", "1"], ["Most coins (diamonds)", "1"], ["Settebello", "1", "The 7 of coins"], ["Primiera", "1", "Best set of one card per suit"], ["Each scopa", "1", "Clearing the table"]]) +
      `<p class="sub">A tie for most cards or coins scores nothing.</p><h3>Primiera values</h3>` + refTable([["7", "21"], ["6", "18"], ["Ace", "16"], ["5", "15"], ["4", "14"], ["3", "13"], ["2", "12"], ["Face cards", "10"]]) +
      `<h3>Play</h3>` + refList(["40-card Italian deck (or remove 8, 9, 10). Deal 3 each and 4 face up.", "Capture a card of the same value, or cards that add up to it.", `First to ${s.target} wins.`]),
  });
})();
