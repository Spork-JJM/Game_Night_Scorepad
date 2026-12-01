(() => {
  const { PLAYERS, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.casino = makeTally({
    name: "Casino", key: "scorepad-casino-v1", min: 2, max: 4, defNames: ["Player 1", "Player 2", "Player 3", "Player 4"],
    countLabel: "Players or teams", refTitle: "Casino points", refButton: "Points",
    fields: [{ k: "aces", label: "Aces", mult: 1 }, { k: "sweeps", label: "Sweeps", mult: 1 }],
    checks: [{ k: "cards", label: "Most cards (3)", pts: 3 }, { k: "spades", label: "Most spades (1)", pts: 1 }, { k: "big", label: "Big casino 10♦ (2)", pts: 2 }, { k: "little", label: "Little casino 2♠ (1)", pts: 1 }],
    defaults: () => ({ names: ["Player 1", "Player 2"], target: 21 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam"] }, hands: [
      { p: [{ aces: 3, sweeps: 1, cards: true, spades: false, big: true, little: false }, { aces: 1, sweeps: 0, cards: false, spades: true, big: false, little: true }] }] }; },
    note: "11 points each deal (plus sweeps): most cards 3, most spades 1, big casino 2, little casino 1, each ace 1.",
    ref: (s) => `<h3>Points each deal</h3>` + refTable([["Most cards", "3"], ["Most spades", "1"], ["Big casino (10♦)", "2"], ["Little casino (2♠)", "1"], ["Each ace", "1"], ["Each sweep", "1", "Some tables don't count sweeps"]]) +
      `<h3>Play</h3>` + refList(["Deal 4 each and 4 face up; deal 4 more each when hands run out.", "Capture by matching, combining, or building.", `First to ${s.target} wins.`]),
  });
})();
