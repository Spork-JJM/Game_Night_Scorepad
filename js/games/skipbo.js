(() => {
  const { PLAYERS, numField, refTable, refList, makeWinnerTakes, GAMES } = window.SP;
  GAMES.skipbo = makeWinnerTakes({
    name: "Skip-Bo", key: "scorepad-skipbo-v1", min: 2, max: 6, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Skip-Bo scoring", refButton: "Scoring", leftLabel: "Cards left in stock pile",
    bonusKey: "bonus", multKey: "perCard",
    defaults: () => ({ names: PLAYERS.slice(0, 3), target: 500, bonus: 25, perCard: 5 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan"] }, hands: [{ winner: 0, left: [0, 6, 11] }] }; },
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("bonus", "Bonus for going out", s.bonus, 'min="0"') + numField("perCard", "Points per card left", s.perCard, 'min="0"'),
    note: "The player who empties their stock pile first scores the bonus plus points for every card left in the other players' stock piles.",
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Going out", `+${s.bonus}`, "Emptying your stock pile"], ["Each card in other stock piles", `+${s.perCard}`, ""]]) +
      `<h3>Play</h3>` + refList(["Stock piles: 30 cards each for 2–4 players, 20 for 5–6.", "Build piles in order from 1 to 12. Skip-Bo cards are wild.", `First to ${s.target} wins.`]),
  });
})();
