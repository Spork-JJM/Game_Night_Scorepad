(() => {
  const { $, esc, int, fmt, R, numField, checkField, autofill, sum, GAMES } = window.SP;
  /* ---------------- Euchre ---------------- */
  const SUITS = [["♠", false], ["♥", true], ["♦", true], ["♣", false]];
  const suitHTML = (s) => (s === "♥" || s === "♦" ? R(s) : s);
  const LEFT = { "♠": "♣", "♣": "♠", "♥": "♦", "♦": "♥" };
  GAMES.euchre = {
    name: "Euchre", key: "scorepad-euchre-v1", min: 2, max: 3, defNames: ["Us", "Them"],
    countLabel: "Teams", refTitle: "Euchre scoring", refButton: "Scoring",
    defaults: () => ({ names: ["Us", "Them"], target: 10, lonerEuchre4: false }),
    variants: [
      { id: "partners", name: "Partners", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["4 player euchre", "partnership euchre"],
        blurb: "4 players in 2 teams, partners across from each other. First team to 10.", settings: { names: ["Us", "Them"], target: 10 } },
      { id: "short", name: "Short game", title: "Euchre (short game)", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["euchre to 5", "quick euchre"],
        blurb: "Partners, but first team to 5 wins. Good for tournaments and quick games.", settings: { names: ["Us", "Them"], target: 5 } },
      { id: "cutthroat", name: "Cutthroat", min: 3, max: 3, defNames: ["Player 1", "Player 2", "Player 3"], aliases: ["3 player euchre", "three handed euchre"],
        blurb: "3 players. The caller plays alone against the other two. If the caller is euchred, both of them score 2.",
        settings: { names: ["Player 1", "Player 2", "Player 3"], target: 10 } },
      { id: "twohand", name: "Two-handed", min: 2, max: 2, defNames: ["Player 1", "Player 2"], aliases: ["2 player euchre", "two player euchre"],
        blurb: "2 players, 5 cards each from the 24-card deck. Same scoring as partners.", settings: { names: ["Player 1", "Player 2"], target: 10 } },
    ],
    example() {
      return { example: true, settings: this.defaults(), hands: [
        { caller: 0, trump: "♥", alone: false, tricks: 3 },
        { caller: 1, trump: "♠", alone: true, tricks: 5 },
        { caller: 0, trump: "♦", alone: false, tricks: 5 },
        { caller: 1, trump: "♣", alone: false, tricks: 2 },
      ] };
    },
    blank: () => ({ caller: null, trump: null, alone: false, tricks: null }),
    fromHand: (h) => ({ caller: h.caller, trump: h.trump, alone: h.alone, tricks: h.tricks }),
    rerender: ["caller", "trump", "alone", "tricks"],
    set(d, f, i, v) {
      if (f === "caller" || f === "tricks") d[f] = +v;
      else if (f === "trump") d.trump = d.trump === v ? null : v;
      else if (f === "alone") d.alone = v;
    },
    formHTML(d, s) {
      return `<div class="field"><span class="label">Who called trump</span><div class="seg" role="group" aria-label="Caller">${
        s.names.map((nm, i) => `<button type="button" data-f="caller" data-v="${i}" aria-pressed="${d.caller === i}">${esc(nm)}</button>`).join("")}</div></div>
      <div class="row">
        <div class="field" style="flex:0 0 auto"><span class="label">Trump (optional)</span><div class="seg suits" role="group" aria-label="Trump suit">${
          SUITS.map(([su, red]) => `<button type="button" data-f="trump" data-v="${su}" aria-pressed="${d.trump === su}" aria-label="${{ "♠": "Spades", "♥": "Hearts", "♦": "Diamonds", "♣": "Clubs" }[su]}"><span class="${red ? "r" : ""}">${su}</span></button>`).join("")}</div></div>
        ${s.names.length === 2 && s.variant !== "twohand" ? `<label class="check" style="padding-bottom:10px"><input type="checkbox" id="alone" data-f="alone" ${d.alone ? "checked" : ""}> Caller went alone</label>` : ""}
      </div>
      <div class="field"><span class="label">Tricks the ${s.names.length === 2 && s.variant !== "twohand" ? "calling team" : "caller"} took</span><div class="seg" role="group" aria-label="Tricks taken">${
        [0, 1, 2, 3, 4, 5].map((k) => `<button type="button" data-f="tricks" data-v="${k}" aria-pressed="${d.tricks === k}">${k}</button>`).join("")}</div></div>
      <div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)">
        <span class="h">Side</span><span class="h r">Hand</span>
        ${s.names.map((nm, i) => `<div class="who">${d.caller === i ? "<small>Called trump</small>" : ""}<span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}
      </div>`;
    },
    toHand: (d) => ({ hand: { caller: d.caller, trump: d.trump, alone: d.alone, tricks: d.tricks } }),
    outcome(h, s) {
      const sc = s.names.map(() => 0), alone = h.alone && s.names.length === 2 && s.variant !== "twohand";
      let kind;
      if (h.tricks >= 3) { kind = h.tricks === 5 ? "march" : "made"; sc[h.caller] = h.tricks === 5 ? (alone ? 4 : 2) : 1; }
      else { kind = "euchred"; sc.forEach((_, i) => { if (i !== h.caller) sc[i] = alone && s.lonerEuchre4 ? 4 : 2; }); }
      return { sc, kind };
    },
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const o = this.outcome(h, s); t = t.map((v, i) => v + o.sc[i]); return { sc: o.sc, kind: o.kind, t: t.slice() }; });
      const subs = t.map((v) => (s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`));
      const top = Math.max(...t), lead = t.map((v, i) => (v === top ? i : -1)).filter((i) => i >= 0);
      const winner = top < s.target ? null : lead.length > 1 ? `Tied at ${top}. Play another hand.` : `Winner: ${esc(s.names[lead[0]])} with ${top}`;
      return { rows, t, subs, winner };
    },
    preview(d, s) {
      if (d.caller === null) return { ok: false, hint: "Pick who called trump, then how many tricks they took." };
      const nm = s.names[d.caller];
      if (d.tricks === null) return { ok: false, hint: `How many tricks did ${nm} take?` };
      const o = this.outcome(d, s);
      const res = o.sc.map((v) => ({ text: v ? fmt(v) : "0", cls: "" }));
      const pts = Math.max(...o.sc), who = s.names.filter((_, i) => i !== d.caller).join(" and ");
      const hint = o.kind === "march" ? `${nm} took all 5${d.alone ? " alone" : ""}: ${pts} points.`
        : o.kind === "made" ? `${nm} made it: 1 point.`
        : `${nm} got euchred. ${who} score ${pts}.`;
      return { ok: true, res, hint };
    },
    ledgerHead: "Called",
    ledgerLeft(h, s, row) {
      const label = { march: "march", made: "made", euchred: "euchred" }[row.kind];
      return `<span class="bidtag ${row.kind === "euchred" ? "set" : "made"}">${esc(s.names[h.caller])}</span>${h.trump ? ` ${suitHTML(h.trump)}` : ""} <span class="hint">${h.alone ? "alone, " : ""}${h.tricks} tricks, ${label}</span>`;
    },
    cellSub: (h, i, row) => (row.sc[i] ? fmt(row.sc[i]) : "·"),
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"'),
    checksHTML: (s) => checkField("lonerEuchre4", "Euchring a player who went alone scores 4", s.lonerEuchre4),
    note: "Calling team takes 3 or 4 tricks: 1 point. All 5: 2 points, or 4 if the caller went alone. Calling team takes 2 or fewer: the other team scores 2.",
    refMeta: (s) => `To ${s.target}`,
    ref(s) {
      return `<h3>Scoring</h3><table><tbody>
          <tr><td>Calling team takes 3 or 4</td><td class="pts num">1</td></tr>
          <tr><td>Calling team takes all 5<span class="cards">A march</span></td><td class="pts num">2</td></tr>
          <tr><td>Alone, takes 3 or 4</td><td class="pts num">1</td></tr>
          <tr><td>Alone, takes all 5</td><td class="pts num">4</td></tr>
          <tr><td>Calling team takes 2 or fewer<span class="cards">Euchred: points go to the other team</span></td><td class="pts num">2${s.lonerEuchre4 ? "<small>4 vs. alone</small>" : ""}</td></tr>
        </tbody></table>${s.variant === "cutthroat" ? `<p class="sub">Cutthroat: the caller plays alone against the other two, and a euchre gives 2 points to each of them.</p>` : s.variant === "twohand" ? `<p class="sub">Two-handed: there are no partners, so "going alone" doesn't apply.</p>` : ""}
        <h3>Trump, highest to lowest</h3><table><tbody>${
          SUITS.map(([su]) => `<tr><td>${suitHTML(su)} trump</td><td class="pts" style="font-family:var(--body);font-weight:500">J${suitHTML(su)} J${suitHTML(LEFT[su])} A K Q 10 9</td></tr>`).join("")}
        </tbody></table>
        <p class="sub">The jack of trump is the right bower. The other jack of the same color is the left bower and counts as a trump card.</p>
        <h3>Other suits</h3><ul><li>A K Q J 10 9, minus the left bower</li></ul>
        <h3>Play</h3><ul>
          <li>24 cards, 9 through ace. Deal 5 each and turn up the next card.</li>
          <li>Going around once, players may order the dealer to pick up the turned card as trump.</li>
          <li>If everyone passes, the card is turned down and players may name another suit.</li>
          <li>Partners sit across from each other. Follow suit if you can.</li>
          <li>First team to ${s.target} wins.</li>
        </ul>`;
    },
  };

})();
