(() => {
  const { PLAYERS, numField, refList, makeCounter, GAMES } = window.SP;
  GAMES.rounds = makeCounter({
    name: "Round Counter", key: "scorepad-rounds-v1", min: 2, max: 10, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Round Counter", noDealer: true, refButton: "Help",
    modeFor: (s) => (s.variant === "losses" ? "losses" : "wins"),
    defaults: () => ({ names: PLAYERS.slice(0, 2), variant: "wins", target: 0 }),
    variants: [
      { id: "wins", name: "Count wins", title: "Round Counter (wins)", min: 2, max: 10, defNames: PLAYERS, aliases: ["speed", "war", "egyptian ratscrew", "slapjack", "snap", "beggar my neighbor", "go fish", "rummy wins"],
        blurb: "For games with a winner each round and no points, like Speed or War. Set a number of wins to end the game.", settings: { names: ["Player 1", "Player 2"], target: 0 } },
      { id: "losses", name: "Count losses", title: "Round Counter (losses)", min: 2, max: 10, defNames: PLAYERS, aliases: ["durak", "old maid", "cheat", "bs", "i doubt it", "donkey"],
        blurb: "For games with a loser each round, like Durak or Old Maid. Set a limit and players are out when they reach it.", settings: { names: ["Player 1", "Player 2", "Player 3"], target: 0 } },
    ],
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam"] }, hands: [{ who: 0 }, { who: 1 }, { who: 0 }] }; },
    note: "Tap who won (or lost) each round.",
    ref: () => refList(["Tap a name, then Add round.", "Use Undo if you tapped the wrong person.", "Pick Count wins or Count losses at the top.", "Set a limit in settings to end the game automatically."]),
  });
})();
