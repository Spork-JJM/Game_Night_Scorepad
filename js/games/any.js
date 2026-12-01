(() => {
  const { PLAYERS, numField, checkField, refList, makeTally, GAMES } = window.SP;
  GAMES.any = makeTally({
    name: "Any game", key: "scorepad-any-v1", min: 2, max: 8, defNames: PLAYERS,
    countLabel: "Players", refTitle: "How it works", noDealer: true, refButton: "Help", lowWinsSetting: true,
    fields: [{ k: "pts", label: "Points", mult: 1, neg: true }],
    defaults: () => ({ names: PLAYERS.slice(0, 4), target: 0, lowWins: false }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"], target: 200 }, hands: [
      { p: [{ pts: 35 }, { pts: 10 }, { pts: 0 }, { pts: 25 }] }, { p: [{ pts: 15 }, { pts: 40 }, { pts: 20 }, { pts: 5 }] }] }; },
    settingsHTML: (s) => numField("target", "Game ends at (0 = no limit)", s.target, 'min="0"'),
    checksHTML: (s) => checkField("lowWins", "Lowest score wins", s.lowWins),
    note: "Running totals for any game. Set a target to end the game, and choose whether high or low wins.",
    hint: "Enter each player's points. Use a minus sign for negative scores.",
    refMeta: (s) => (s.target > 0 ? `To ${s.target}` : "No limit"),
    ref: (s) => refList(["Type each player's points for the hand and tap Add hand.", "Blank boxes count as 0.", s.target > 0 ? `The game ends when someone reaches ${s.target}; ${s.lowWins ? "lowest" : "highest"} score wins.` : "No target is set, so the game runs until you start a new one.", "Change players, names, target and high or low in settings."]),
  });
})();
