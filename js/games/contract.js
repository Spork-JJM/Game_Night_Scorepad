(() => {
  const { PLAYERS, numField, refTable, refList, makeTally, GAMES } = window.SP;
  const DEALS = [
    ["2 sets", 10], ["1 set and 1 run", 10], ["2 runs", 10], ["3 sets", 10], ["2 sets and 1 run", 12], ["1 set and 2 runs", 12], ["3 runs, no discard", 12],
  ];
  const deal = (n) => DEALS[Math.min(n, DEALS.length) - 1];
  GAMES.contract = makeTally({
    name: "Contract Rummy", key: "scorepad-contract-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Contract Rummy", refButton: "Contracts", lowWins: true,
    fields: [{ k: "pts", label: "Points left in hand", mult: 1 }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), rounds: 7 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
      { p: [{ pts: 0 }, { pts: 35 }, { pts: 60 }, { pts: 15 }] }, { p: [{ pts: 20 }, { pts: 0 }, { pts: 85 }, { pts: 40 }] }] }; },
    handTitle: (n) => (n <= 7 ? `Deal ${n} of 7 · ${deal(n)[0]}` : "Game over"),
    roundLabel: (n) => deal(n)[0],
    ledgerHead: "Contract",
    settingsHTML: () => "",
    note: "7 deals, each with its own contract. The player who goes out scores 0; everyone else adds the cards left in their hand. Lowest total wins.",
    hint: "Enter the points left in each player's hand. The player who went out gets 0.",
    ref: (s, st) => `<h3>Contracts</h3>` + refTable(DEALS.map(([c, cards], k) => [`Deal ${k + 1}`, `${cards} cards`, c])) +
      `<p class="sub">A set is 3 of a kind. A run is 4 or more in a row in one suit.</p><h3>Card values</h3>` +
      refTable([["2 through 9", "5"], ["10, J, Q, K", "10"], ["Aces", "15"], ["Jokers", "15", "Some tables count 25 or 50"]]) +
      `<h3>Play</h3>` + refList(["Use 2 decks plus jokers for 3–5 players, 3 decks for more.", "Lay down your contract before adding to other melds.", "Out of turn, you may ask to buy the top discard and take a penalty card with it."]),
  });
})();
