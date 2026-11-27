(() => {
  const { PLAYERS, refTable, refList, makeTally, GAMES } = window.SP;
  const WILD = ["3s", "4s", "5s", "6s", "7s", "8s", "9s", "10s", "Jacks", "Queens", "Kings"];
  const label = (n) => (n <= 11 ? `${n + 2} cards, ${WILD[n - 1]} wild` : "");
  GAMES.fivecrowns = makeTally({
    name: "Five Crowns", key: "scorepad-fivecrowns-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Five Crowns scoring", refButton: "Scoring", lowWins: true,
    fields: [{ k: "pts", label: "Points", mult: 1 }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), rounds: 11 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
      { p: [{ pts: 0 }, { pts: 8 }, { pts: 13 }, { pts: 3 }] }, { p: [{ pts: 11 }, { pts: 0 }, { pts: 24 }, { pts: 4 }] }] }; },
    handTitle: (n) => (n <= 11 ? `Round ${n} of 11 · ${label(n)}` : "Game over"),
    roundLabel: (n) => label(n),
    ledgerHead: "Round",
    settingsHTML: () => "",
    note: "11 rounds, starting with 3 cards. Low score wins.",
    hint: "Enter the points left in each player's hand. The player who went out gets 0.",
    ref: (s, st) => `<h3>Card values</h3>` + refTable([["Number cards", "face value"], ["Jacks", "11"], ["Queens", "12"], ["Kings", "13"], ["Round's wild card", "20"], ["Jokers", "50"]]) +
      `<h3>This round</h3>` + refTable([[`Round ${Math.min(st.hands.length + 1, 11)}`, label(Math.min(st.hands.length + 1, 11))]]) +
      `<h3>Play</h3>` + refList(["Five suits; jokers are always wild.", "Make books (3+ of a kind) and runs (3+ in a row, same suit).", "Once someone goes out, everyone else gets one more turn."]),
  });
})();
