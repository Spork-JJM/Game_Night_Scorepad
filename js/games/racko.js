(() => {
  const { PLAYERS, int, numField, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.racko = makeTally({
    name: "Rack-O", key: "scorepad-racko-v1", min: 2, max: 4, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Rack-O scoring", refButton: "Scoring",
    fields: [{ k: "inorder", label: "Cards in order from the front", mult: 5 }],
    checks: [{ k: "racko", label: "Called Rack-O (75)", pts: 0 }],
    score: (p) => (p.racko ? 75 : Math.min(10, int(p.inorder)) * 5),
    defaults: () => ({ names: PLAYERS.slice(0, 3), target: 500 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan"] }, hands: [
      { p: [{ inorder: 10, racko: true }, { inorder: 4, racko: false }, { inorder: 6, racko: false }] }] }; },
    note: "5 points for each card in order from the front slot, up to the first one out of order. The player who calls Rack-O scores 75.",
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Each card in order from slot 1", "5"], ["Rack-O", "75", "All 10 in order"]]) +
      `<h3>Play</h3>` + refList(["Fill your rack from the back without looking.", "Draw or take the discard, swap one, discard.", `First to ${s.target} wins.`]),
  });
})();
