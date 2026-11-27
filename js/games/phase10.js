(() => {
  const { PLAYERS, esc, refTable, refList, makeTally, GAMES } = window.SP;
  const PHASES = ["2 sets of 3", "1 set of 3 + 1 run of 4", "1 set of 4 + 1 run of 4", "1 run of 7", "1 run of 8", "1 run of 9",
    "2 sets of 4", "7 cards of one color", "1 set of 5 + 1 set of 2", "1 set of 5 + 1 set of 3"];
  const done = (st, i) => st.hands.filter((h) => h.p[i].made).length;
  GAMES.phase10 = makeTally({
    name: "Phase 10", key: "scorepad-phase10-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Phase 10 phases", refButton: "Phases", lowWins: true,
    fields: [{ k: "pts", label: "Points left", mult: 1 }],
    checks: [{ k: "made", label: "Completed phase", pts: 0 }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 0 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
      { p: [{ pts: 0, made: true }, { pts: 35, made: false }, { pts: 10, made: true }, { pts: 55, made: false }] }] }; },
    sub: (v, i, st) => { const d = done(st, i); return d >= 10 ? "Finished all 10" : `On phase ${d + 1}: ${PHASES[d]}`; },
    barPct: (i, run, st) => done(st, i) * 10,
    winner: (st, t) => {
      const fin = st.settings.names.map((_, i) => i).filter((i) => done(st, i) >= 10);
      if (!fin.length) return null;
      const low = Math.min(...fin.map((i) => t[i]));
      const w = fin.filter((i) => t[i] === low);
      return w.length > 1 ? `Tied: ${esc(w.map((i) => st.settings.names[i]).join(" and "))} with ${low}` : `Winner: ${esc(st.settings.names[w[0]])} with ${low}`;
    },
    cellExtra: (h, i) => (h.p[i].made ? " · phase ✓" : ""),
    settingsHTML: () => "",
    note: "Complete all 10 phases first to win. If more than one player finishes on the same hand, the lowest score wins.",
    hint: "Enter the points left in each hand and tick who completed their phase.",
    refMeta: () => "10 phases",
    ref: () => `<h3>Phases</h3>` + refTable(PHASES.map((p, k) => [`Phase ${k + 1}`, "", p])) +
      `<h3>Points left in hand</h3>` + refTable([["1 through 9", "5"], ["10 through 12", "10"], ["Skip", "15"], ["Wild", "25"]]),
  });
})();
