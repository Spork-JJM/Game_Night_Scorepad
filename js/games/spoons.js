(() => {
  const { PLAYERS, selectField, refList, makeCounter, GAMES } = window.SP;
  GAMES.spoons = makeCounter({
    name: "Spoons", key: "scorepad-spoons-v1", min: 3, max: 10, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Spoons", refButton: "Rules", letters: "SPOONS", firstOut: null,
    defaults: () => ({ names: PLAYERS.slice(0, 5), word: "SPOONS" }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley", "Casey"] }, hands: [{ who: 2 }, { who: 0 }, { who: 2 }] }; },
    settingsHTML: (s) => selectField("word", "Spell", s.word, [["SPOONS", "SPOONS (6 letters)"], ["PIG", "PIG (3 letters)"], ["HORSE", "HORSE (5 letters)"]]),
    hint: "Tap who was left without a spoon.",
    note: "The player left without a spoon takes a letter. Spell the whole word and you're out. Last player in wins.",
    ref: (s) => refList(["Put out one fewer spoon than players.", "Pass cards around; grab a spoon when you have four of a kind.", "Once anyone grabs, everyone grabs.", `Whoever misses takes a letter of ${s.word}.`]),
  });
})();
