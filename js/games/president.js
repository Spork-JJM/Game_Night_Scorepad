(() => {
  const { PLAYERS, int, numField, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.president = makeTally({
    name: "President", key: "scorepad-president-v1", min: 3, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "President", refButton: "Ranks",
    fields: [{ k: "place", label: "Finished (1 = first out)", mult: 1 }],
    score: (p, s) => (int(p.place) > 0 ? Math.max(0, s.names.length - int(p.place)) : 0),
    defaults: () => ({ names: PLAYERS.slice(0, 5), target: 0 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley", "Casey"] }, hands: [
      { p: [{ place: 1 }, { place: 3 }, { place: 5 }, { place: 2 }, { place: 4 }] }] }; },
    settingsHTML: (s) => numField("target", "Play to (0 = no limit)", s.target, 'min="0"'),
    note: "Enter the order players went out. First out scores one less than the number of players; last out scores 0.",
    hint: "Enter 1 for the first player out, 2 for the next, and so on.",
    ref: (s) => `<h3>Points by finish (${s.names.length} players)</h3>` + refTable(s.names.map((_, k) => [k === 0 ? "1st out: President" : k === s.names.length - 1 ? `${k + 1}th out: Scum` : k === 1 ? "2nd out: Vice President" : `${k + 1}${k + 1 === 3 ? "rd" : "th"} out`, String(s.names.length - 1 - k)])) +
      `<h3>Play</h3>` + refList(["2s are high. Play the same number of cards, higher, or pass.", "First out is President; last out is Scum.", "Next hand, Scum gives their best cards to the President."]),
  });
})();
