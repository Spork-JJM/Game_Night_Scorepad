(() => {
  const { PLAYERS, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.quiddler = makeTally({
    name: "Quiddler", key: "scorepad-quiddler-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Quiddler scoring", refButton: "Scoring",
    fields: [{ k: "words", label: "Letters in words", mult: 1 }, { k: "left", label: "Letters left over", mult: -1 }],
    checks: [{ k: "longest", label: "Longest word (+10)", pts: 10 }, { k: "most", label: "Most words (+10)", pts: 10 }],
    defaults: () => ({ names: PLAYERS.slice(0, 3), rounds: 8 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan"] }, hands: [
      { p: [{ words: 14, left: 0, longest: true, most: false }, { words: 9, left: 3, longest: false, most: false }, { words: 11, left: 0, longest: false, most: true }] }] }; },
    handTitle: (n) => (n <= 8 ? `Round ${n} of 8 · ${n + 2} cards` : "Game over"),
    roundLabel: (n) => `${n + 2} cards`,
    ledgerHead: "Cards",
    settingsHTML: () => "",
    note: "Add the letter values in your words, subtract the letters you couldn't use. 8 rounds, from 3 cards up to 10.",
    ref: () => `<h3>Scoring</h3>` + refTable([["Letters in words", "card values"], ["Letters left in hand", "minus"], ["Longest word", "+10"], ["Most words", "+10"]]) +
      `<h3>Play</h3>` + refList(["Round 1 deals 3 cards; each round adds one, up to 10.", "Draw, then discard. Go out by using every card in words.", "Everyone else gets one more turn."]),
  });
})();
