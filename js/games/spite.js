(() => {
  const { PLAYERS, numField, refTable, refList, makeWinnerTakes, GAMES } = window.SP;
  GAMES.spite = makeWinnerTakes({
    name: "Spite and Malice", key: "scorepad-spite-v1", min: 2, max: 4, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Spite and Malice", refButton: "Scoring", leftLabel: "Cards left in pay-off pile",
    bonusKey: "bonus", multKey: "perCard",
    defaults: () => ({ names: PLAYERS.slice(0, 2), target: 25, bonus: 5, perCard: 1 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam"] }, hands: [{ winner: 0, left: [0, 7] }] }; },
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("bonus", "Bonus for going out", s.bonus, 'min="0"') + numField("perCard", "Points per card left", s.perCard, 'min="0"'),
    note: "The first player to empty their pay-off pile scores the bonus plus points for each card left in the other pay-off piles.",
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Emptying your pay-off pile", `+${s.bonus}`], ["Each card left in other pay-off piles", `+${s.perCard}`]]) +
      `<h3>Play</h3>` + refList(["Pay-off piles: 20 cards each, top card face up.", "Build center piles from ace up to queen. Kings are wild.", "Keep up to 4 discard piles of your own."]),
  });
})();
