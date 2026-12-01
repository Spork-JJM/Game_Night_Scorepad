(() => {
  const { TEAMS, numField, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.millebornes = makeTally({
    name: "Mille Bornes", key: "scorepad-millebornes-v1", min: 2, max: 3, defNames: TEAMS,
    countLabel: "Players or teams", refTitle: "Mille Bornes scoring", refButton: "Scoring",
    fields: [{ k: "miles", label: "Miles traveled", mult: 1 }, { k: "safe", label: "Safeties played", mult: 100 }, { k: "coup", label: "Coup-fourrés", mult: 300 }],
    checks: [{ k: "all4", label: "All 4 safeties (+300)", pts: 300 }, { k: "trip", label: "Trip completed (+400)", pts: 400 },
      { k: "delay", label: "Delayed action (+300)", pts: 300 }, { k: "safetrip", label: "Safe trip, no 200s (+300)", pts: 300 },
      { k: "ext", label: "Extension (+200)", pts: 200 }, { k: "shut", label: "Shutout (+500)", pts: 500 }],
    defaults: () => ({ names: ["Us", "Them"], target: 5000 }),
    example() { return { example: true, settings: this.defaults(), hands: [
      { p: [{ miles: 1000, safe: 2, coup: 1, all4: false, trip: true, delay: false, safetrip: true, ext: false, shut: false }, { miles: 650, safe: 1, coup: 0, all4: false, trip: false, delay: false, safetrip: false, ext: false, shut: false }] }] }; },
    note: "Miles count for everyone. The bonuses for a completed trip only go to the side that finished it.",
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Each mile", "1"], ["Each safety", "100"], ["All 4 safeties", "+300"], ["Each coup-fourré", "300"],
      ["Trip completed", "400", "Exactly 1000 miles (700 in 2-player short game)"], ["Delayed action", "300", "Finished after the deck ran out"],
      ["Safe trip", "300", "No 200-mile cards"], ["Extension", "200", "Called and completed"], ["Shutout", "500", "Opponents had no miles"]]) +
      `<h3>Play</h3>` + refList(["Play distance cards to reach 1000 miles.", "Hazards stop opponents; remedies and safeties fix or prevent them.", `First to ${s.target} wins.`]),
  });
})();
