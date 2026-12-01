(() => {
  const { PLAYERS, numField, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.kingscorner = makeTally({
    name: "Kings Corner", key: "scorepad-kingscorner-v1", min: 2, max: 6, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Kings Corner", refButton: "Scoring", lowWins: true,
    fields: [{ k: "pts", label: "Penalty points", mult: 1 }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 25 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [{ p: [{ pts: 0 }, { pts: 4 }, { pts: 12 }, { pts: 2 }] }] }; },
    settingsHTML: (s) => numField("target", "Game ends at", s.target, 'min="1"'),
    note: "When someone goes out, everyone else takes penalty points for the cards in their hand. The game ends when anyone reaches the target; lowest score wins.",
    hint: "Enter each player's penalty: 10 for each king left, 1 for any other card.",
    ref: (s) => `<h3>Penalty points</h3>` + refTable([["Each king left in hand", "10"], ["Any other card", "1"]]) +
      `<p class="sub">Tables vary; set your own target in settings.</p><h3>Play</h3>` + refList(["Deal 7 each. Lay 4 cards face up around the deck.", "Kings go in the corners. Build down in alternating colors.", "You can move whole piles onto other piles."]),
  });
})();
