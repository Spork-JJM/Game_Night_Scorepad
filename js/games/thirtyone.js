(() => {
  const { PLAYERS, esc, numField, refTable, refList, makeLives, GAMES } = window.SP;
  GAMES.thirtyone = makeLives({
    name: "Thirty-One", key: "scorepad-thirtyone-v1", min: 2, max: 9, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Thirty-One", refButton: "Rules",
    defaults: () => ({ names: PLAYERS.slice(0, 4), lives: 3 }),
    example() { return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [{ lost: [0, 1, 0, 0] }, { lost: [0, 0, 2, 0] }] }; },
    extraForm: (d, s) => `<div class="field"><span class="label">Someone hit 31? Everyone else loses a life</span><div class="seg">${
      s.names.map((nm, i) => `<button type="button" data-f="allBut" data-v="${i}">${esc(nm)}</button>`).join("")}</div></div>`,
    hint: "Tap −1 for the low hand. A knocker who has the low hand loses 2.",
    note: "Lowest hand loses a life. If the player who knocked is lowest, they lose 2. Hit 31 and everyone else loses one. Last player with lives wins.",
    ref: (s) => `<h3>Losing lives</h3>` + refTable([["Lowest hand", "−1"], ["Knocked and still lowest", "−2"], ["Someone shows 31", "−1", "Everyone else"]]) +
      `<p class="sub">Many tables give a "free ride" before you're out. Add a life in settings to play that way.</p><h3>Card values</h3>` +
      refTable([["Aces", "11"], ["Face cards", "10"], ["Others", "face value"], ["Three of a kind", "30½", "Some tables"]]) +
      `<h3>Play</h3>` + refList(["Deal 3 each. Count only cards of one suit.", "Draw and discard. Knock when you think you're ahead; everyone else gets one more turn."]),
  });
})();
