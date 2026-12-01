(() => {
  const { esc, int, fmt, numField, checkField, refTable, refList, GAMES } = window.SP;

  const KINDS = [["knock", "Knock"], ["gin", "Gin"], ["biggin", "Big gin"]];
  GAMES.gin = {
    name: "Gin Rummy", key: "scorepad-gin-v1", min: 2, max: 2, defNames: ["Player 1", "Player 2"],
    countLabel: "Players", refTitle: "Gin Rummy scoring", refButton: "Scoring",
    defaults: () => ({ names: ["Player 1", "Player 2"], target: 100, ginBonus: 25, bigGinBonus: 31, undercutBonus: 25, gameBonus: 100, boxBonus: 25, endBonuses: true }),
    variants: [
      { id: "standard", name: "Standard", title: "Gin Rummy", aliases: ["straight gin"], blurb: "Knock with 10 or less. First to 100.", settings: { names: ["Player 1", "Player 2"], target: 100 } },
      { id: "oklahoma", name: "Oklahoma", title: "Oklahoma Gin", aliases: ["oklahoma gin", "cedarhurst gin"], blurb: "The first up card sets the most deadwood you can knock with. If it's a spade, the hand scores double. First to 150.",
        settings: { names: ["Player 1", "Player 2"], target: 150 } },
    ],
    example() {
      return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam"] }, hands: [
        { who: 0, kind: "knock", mine: 4, theirs: 19 },
        { who: 1, kind: "gin", mine: 0, theirs: 22 },
        { who: 0, kind: "knock", mine: 8, theirs: 6 },
      ] };
    },
    blank: () => ({ who: null, kind: "knock", mine: "", theirs: "", spade: false }),
    fromHand: (h) => ({ who: h.who, kind: h.kind, mine: String(h.mine), theirs: String(h.theirs), spade: !!h.spade }),
    rerender: ["who", "kind"],
    set(d, f, i, v) { if (f === "who") d.who = +v; else d[f] = v; },
    formHTML(d, s) {
      const other = d.who === null ? "the other player" : s.names[1 - d.who];
      return `<div class="field"><span class="label">Who knocked or went gin</span><div class="seg" role="group" aria-label="Who knocked">${
        s.names.map((nm, i) => `<button type="button" data-f="who" data-v="${i}" aria-pressed="${d.who === i}">${esc(nm)}</button>`).join("")}</div></div>
        <div class="field"><span class="label">How</span><div class="seg" role="group" aria-label="How they went out">${
          KINDS.map(([k, txt]) => `<button type="button" data-f="kind" data-v="${k}" aria-pressed="${d.kind === k}">${txt}</button>`).join("")}</div></div>
        <div class="row">
          ${d.kind === "knock" ? `<div class="field"><label class="label" for="mine">Knocker's deadwood</label><input type="number" inputmode="numeric" id="mine" data-f="mine" value="${esc(d.mine)}" placeholder="0"></div>` : ""}
          <div class="field"><label class="label" for="theirs">${esc(other)}'s deadwood${d.kind === "knock" ? " after laying off" : ""}</label><input type="number" inputmode="numeric" id="theirs" data-f="theirs" value="${esc(d.theirs)}" placeholder="0"></div>
        </div>
        ${s.variant === "oklahoma" ? `<label class="check"><input type="checkbox" id="spade" data-f="spade" ${d.spade ? "checked" : ""}> First up card was a spade (scores double)</label>` : ""}
        <div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)"><span class="h">Player</span><span class="h r">Hand</span>
          ${s.names.map((nm, i) => `<div class="who"><span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}</div>`;
    },
    toHand: (d, s) => ({ hand: { who: d.who, kind: d.kind, mine: d.kind === "knock" ? int(d.mine) : 0, theirs: int(d.theirs), spade: !!(s && s.variant === "oklahoma" && d.spade) } }),
    outcome(h, s) {
      const sc = [0, 0], other = 1 - h.who;
      let label;
      if (h.kind === "gin") { sc[h.who] = h.theirs + s.ginBonus; label = "gin"; }
      else if (h.kind === "biggin") { sc[h.who] = h.theirs + s.bigGinBonus; label = "big gin"; }
      else if (h.mine < h.theirs) { sc[h.who] = h.theirs - h.mine; label = "knock"; }
      else { sc[other] = h.mine - h.theirs + s.undercutBonus; label = "undercut"; }
      if (h.spade) { sc[0] *= 2; sc[1] *= 2; label += " ×2"; }
      return { sc, label, winner: sc[0] ? 0 : 1 };
    },
    run(st) {
      const s = st.settings;
      let t = [0, 0];
      const won = [0, 0];
      const rows = st.hands.map((h) => { const o = this.outcome(h, s); won[o.winner]++; t = t.map((v, i) => v + o.sc[i]); return { sc: o.sc, label: o.label, t: t.slice() }; });
      const subs = t.map((v, i) => `${s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`} · ${won[i]} hand${won[i] === 1 ? "" : "s"} won`);
      let winner = null;
      const w = t.findIndex((v) => v >= s.target);
      if (w >= 0) {
        if (s.endBonuses) {
          const fin = t.map((v, i) => v + won[i] * s.boxBonus + (i === w ? s.gameBonus : 0));
          winner = `Winner: ${esc(s.names[w])}. Final with bonuses: ${s.names.map((nm, i) => `${esc(nm)} ${fin[i]}`).join(", ")}`;
        } else winner = `Winner: ${esc(s.names[w])} with ${t[w]}`;
      }
      return { rows, t, subs, winner };
    },
    preview(d, s) {
      if (d.who === null) return { ok: false, hint: "Pick who knocked or went gin, then enter the deadwood." };
      if (d.theirs === "" || (d.kind === "knock" && d.mine === "")) return { ok: false, hint: "Enter the deadwood count. Face cards are 10, aces 1." };
      const { hand } = this.toHand(d, s);
      const o = this.outcome(hand, s);
      const hint = o.label.startsWith("undercut") ? `Undercut: ${s.names[1 - d.who]} scores ${o.sc[1 - d.who]}, including the ${s.undercutBonus} bonus.`
        : `${s.names[d.who]} scores ${o.sc[d.who]}${hand.spade ? " (doubled for the spade)" : ""}.`;
      return { ok: true, res: o.sc.map((v) => ({ text: v ? fmt(v) : "0", cls: "" })), hint };
    },
    ledgerHead: "Result",
    ledgerLeft: (h, s, row) => `<span class="bidtag ${row.label.startsWith("undercut") ? "set" : "made"}">${esc(s.names[h.who])}</span> <span class="hint">${row.label}</span>`,
    cellSub: (h, i, row) => (row.sc[i] ? fmt(row.sc[i]) : "·"),
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("ginBonus", "Gin bonus", s.ginBonus, 'min="0"') +
      numField("bigGinBonus", "Big gin bonus", s.bigGinBonus, 'min="0"') + numField("undercutBonus", "Undercut bonus", s.undercutBonus, 'min="0"') +
      numField("gameBonus", "Game bonus", s.gameBonus, 'min="0"') + numField("boxBonus", "Bonus per hand won", s.boxBonus, 'min="0"'),
    checksHTML: (s) => checkField("endBonuses", "Add game and per-hand bonuses at the end", s.endBonuses),
    note: "Knock: the knocker scores the difference in deadwood. If the other player's deadwood is equal or lower, that's an undercut and they score the difference plus the bonus.",
    refMeta: (s) => `To ${s.target}`,
    ref(s) {
      return `<h3>Scoring</h3>` + refTable([
        ["Knock", "difference", "Other player's deadwood minus yours"],
        ["Gin", `+${s.ginBonus}`, "Plus the other player's deadwood"],
        ["Big gin", `+${s.bigGinBonus}`, "All 11 cards melded, plus deadwood"],
        ["Undercut", `+${s.undercutBonus}`, "To the defender, plus the difference"],
        ["Winning the game", `+${s.gameBonus}`, ""],
        ["Each hand won", `+${s.boxBonus}`, "Added at the end"],
      ]) + `<h3>Card values</h3>` + refTable([["Face cards", "10"], ["Aces", "1"], ["2 through 10", "face value"]]) +
        `<h3>Play</h3>` + refList([
          "Deal 10 each. Draw from the stock or the discard pile, then discard.",
          "You may knock when your unmatched cards total 10 or less.",
          "After a knock (not gin), the other player can lay off cards on the knocker's melds.",
          `First to ${s.target} wins.`,
        ]);
    },
  };
})();
