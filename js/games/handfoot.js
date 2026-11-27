(() => {
  const { TEAMS, numField, refTable, refList, makeTally, GAMES } = window.SP;
  const MIN = [50, 90, 120, 150];
  GAMES.handfoot = makeTally({
    name: "Hand and Foot", key: "scorepad-handfoot-v1", min: 2, max: 3, defNames: TEAMS,
    countLabel: "Teams", refTitle: "Hand and Foot scoring", refButton: "Scoring",
    fields: [{ k: "clean", label: "Clean books", mult: 500 }, { k: "dirty", label: "Dirty books", mult: 300 },
      { k: "melded", label: "Melded card points", mult: 1 }, { k: "hand", label: "Left in hand and foot", mult: -1 }],
    checks: [{ k: "out", label: "Went out (+100)", pts: 100 }],
    defaults: () => ({ names: ["Us", "Them"], rounds: 4 }),
    example() { return { example: true, settings: this.defaults(), hands: [
      { p: [{ clean: 2, dirty: 1, melded: 640, hand: 0, out: true }, { clean: 1, dirty: 2, melded: 515, hand: 85, out: false }] }] }; },
    handTitle: (n, s) => (n <= s.rounds ? `Round ${n} of ${s.rounds} · ${MIN[Math.min(n, 4) - 1]} to open` : "Game over"),
    roundLabel: (n) => `Meld ${MIN[Math.min(n, 4) - 1]}`,
    ledgerHead: "Round",
    settingsHTML: (s) => numField("rounds", "Rounds", s.rounds, 'min="1"'),
    note: "Books are 7 cards of one rank. Clean books have no wild cards. Highest total after the last round wins.",
    ref: (s, st) => `<h3>Books and bonuses</h3>` + refTable([["Clean book", "500", "No wild cards"], ["Dirty book", "300", "Includes wild cards"], ["Going out", "100"]]) +
      `<h3>Card values</h3>` + refTable([["Jokers", "50"], ["2s and aces", "20"], ["8 through K", "10"], ["4 through 7, black 3s", "5"], ["Red 3s", "−100 if caught", "Many tables score +100 if laid down"]]) +
      `<h3>Opening meld by round</h3>` + refTable(MIN.map((m, k) => [`Round ${k + 1}`, m])),
  });
})();
