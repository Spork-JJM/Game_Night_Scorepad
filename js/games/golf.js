(() => {
  const { PLAYERS, numField, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.golf = makeTally({
    name: "Golf", key: "scorepad-golf-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Golf scoring", refButton: "Scoring", lowWins: true,
    fields: [{ k: "pts", label: "Points", mult: 1, neg: true }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), rounds: 9 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
      { p: [{ pts: 12 }, { pts: 4 }, { pts: 21 }, { pts: -2 }] }, { p: [{ pts: 7 }, { pts: 15 }, { pts: 3 }, { pts: 9 }] }] }; },
    handTitle: (n, s) => (n <= s.rounds ? `Hole ${n} of ${s.rounds}` : "Game over"),
    settingsHTML: (s) => numField("rounds", "Holes", s.rounds, 'min="1"'),
    note: "Lowest total after the last hole wins.",
    hint: "Enter each player's points for this hole. Use a minus sign for negative scores.",
    ref: () => `<h3>Card values (6-card golf)</h3>` + refTable([["Aces", "1"], ["2s", "−2"], ["3 through 10", "face value"], ["Jacks and queens", "10"], ["Kings", "0"], ["A matching pair in a column", "0"]]) +
      `<h3>Play</h3>` + refList(["Deal 6 face down in two rows of 3. Turn up 2.", "Draw and swap a card, or discard.", "When one player's cards are all face up, everyone else gets one more turn."]),
  });
})();
