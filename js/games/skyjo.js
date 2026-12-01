(() => {
  const { PLAYERS, int, numField, refTable, refList, makeTally, GAMES } = window.SP;
  GAMES.skyjo = makeTally({
    name: "Skyjo", key: "scorepad-skyjo-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Skyjo scoring", refButton: "Scoring", lowWins: true,
    fields: [{ k: "pts", label: "Card total", mult: 1, neg: true }],
    checks: [{ k: "dbl", label: "Ended the round but not lowest (×2)", pts: 0 }],
    score: (p) => (p.dbl && int(p.pts) > 0 ? int(p.pts) * 2 : int(p.pts)),
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 100 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
      { p: [{ pts: 12, dbl: true }, { pts: 8, dbl: false }, { pts: 25, dbl: false }, { pts: -3, dbl: false }] }] }; },
    settingsHTML: (s) => numField("target", "Game ends at", s.target, 'min="1"'),
    note: "Add up each player's cards. If the player who ended the round doesn't have the lowest score, their positive score is doubled. The game ends at the target; lowest total wins.",
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Card values", "−2 to 12"], ["A column of 3 matching cards", "removed"], ["Ended the round but not lowest", "×2", "Only if the score is positive"]]) +
      `<h3>Play</h3>` + refList(["Deal 12 face down in a 3 by 4 grid. Flip 2.", "Take the discard or draw, then swap or discard and flip one.", "When someone flips their last card, everyone else gets one more turn.", `Game ends when anyone reaches ${s.target}.`]),
  });
})();
