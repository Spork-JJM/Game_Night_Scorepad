(() => {
  const { TEAMS, int, numField, refTable, refList, makeTally, GAMES } = window.SP;
  const minMeld = (v) => (v < 0 ? 15 : v < 1500 ? 50 : v < 3000 ? 90 : 120);
  GAMES.canasta = makeTally({
    name: "Canasta", key: "scorepad-canasta-v1", min: 2, max: 3, defNames: TEAMS,
    countLabel: "Teams or players", refTitle: "Canasta scoring", refButton: "Scoring",
    fields: [{ k: "natural", label: "Natural canastas", mult: 500 }, { k: "mixed", label: "Mixed canastas", mult: 300 },
      { k: "red3", label: "Red 3s", mult: 100 }, { k: "melded", label: "Melded card points", mult: 1 }, { k: "hand", label: "Left in hand", mult: -1 }],
    checks: [{ k: "out", label: "Went out (+100)", pts: 100 }, { k: "concealed", label: "Concealed (+100 more)", pts: 100 }],
    score: (p) => int(p.natural) * 500 + int(p.mixed) * 300 + (int(p.red3) >= 4 ? 800 : int(p.red3) * 100) + int(p.melded) - int(p.hand) + (p.out ? 100 : 0) + (p.concealed ? 100 : 0),
    defaults: () => ({ names: ["Us", "Them"], target: 5000 }),
    example() { return { example: true, settings: this.defaults(), hands: [
      { p: [{ natural: 1, mixed: 1, red3: 1, melded: 410, hand: 0, out: true, concealed: false }, { natural: 0, mixed: 1, red3: 1, melded: 260, hand: 45, out: false, concealed: false }] }] }; },
    sub: (v, i, st) => `${Math.max(0, st.settings.target - v)} to go · needs ${minMeld(v)} to meld`,
    note: "Red 3s score 100 each, or 800 for all four. Your first meld must reach a minimum that depends on your score.",
    ref: (s) => `<h3>Bonuses</h3>` + refTable([["Natural canasta", "500", "7 cards, no wilds"], ["Mixed canasta", "300", "7 cards with wilds"], ["Each red 3", "100", "All four: 800"], ["Going out", "100"], ["Going out concealed", "+100"]]) +
      `<h3>Card values</h3>` + refTable([["Jokers", "50"], ["2s and aces", "20"], ["8 through K", "10"], ["4 through 7, black 3s", "5"]]) +
      `<h3>First meld needs</h3>` + refTable([["Score below 0", "15"], ["0 to 1,495", "50"], ["1,500 to 2,995", "90"], ["3,000 or more", "120"]]),
  });
})();
