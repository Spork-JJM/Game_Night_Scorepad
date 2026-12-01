(() => {
  const { esc, int, fmt, numField, checkField, refTable, refList, PLAYERS, GAMES } = window.SP;
  GAMES.sheepshead = {
    name: "Sheepshead", key: "scorepad-sheepshead-v1", min: 3, max: 5, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Sheepshead scoring", refButton: "Scoring",
    defaults: () => ({ names: PLAYERS.slice(0, 5), rounds: 0, loserDoubles: false }),
    example() {
      return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley", "Casey"] }, hands: [
        { kind: "pick", picker: 0, partner: 2, pts: "74", schwarz: "" },
        { kind: "pick", picker: 3, partner: null, pts: "28", schwarz: "" },
        { kind: "leaster", winner: 1 },
      ] };
    },
    blank: () => ({ kind: "pick", picker: null, partner: null, pts: "", schwarz: "", winner: null }),
    fromHand: (h) => ({ kind: h.kind, picker: h.picker ?? null, partner: h.partner ?? null, pts: h.pts ?? "", schwarz: h.schwarz ?? "", winner: h.winner ?? null }),
    rerender: ["kind", "picker", "partner", "schwarz", "winner"],
    set(d, f, i, v) {
      if (f === "kind" || f === "pts") d[f] = v;
      else if (f === "schwarz") d.schwarz = d.schwarz === v ? "" : v;
      else if (f === "partner") d.partner = v === "alone" ? null : +v;
      else d[f] = +v;
      if (f === "picker" && d.partner === d.picker) d.partner = null;
    },
    formHTML(d, s) {
      const seg = (f, list, cur, lab) => `<div class="field"><span class="label">${lab}</span><div class="seg" role="group" aria-label="${lab}">${
        list.map(([v, txt]) => `<button type="button" data-f="${f}" data-v="${v}" aria-pressed="${cur === v}">${txt}</button>`).join("")}</div></div>`;
      const who = s.names.map((nm, i) => [i, esc(nm)]);
      let body = seg("kind", [["pick", "Someone picked"], ["leaster", "Leaster (all passed)"]], d.kind, "This hand");
      if (d.kind === "leaster") body += seg("winner", who, d.winner, "Who won the leaster (fewest points, at least one trick)");
      else {
        body += seg("picker", who, d.picker, "Picker") +
          (s.names.length > 3 ? seg("partner", [["alone", "Went alone"], ...who.filter(([i]) => i !== d.picker)], d.partner === null ? "alone" : d.partner, "Partner") : "") +
          `<div class="row"><div class="field"><label class="label" for="pts">Card points the picker's side took (of 120)</label><input type="number" inputmode="numeric" id="pts" data-f="pts" value="${esc(d.pts)}" placeholder="0" min="0" max="120"></div></div>` +
          seg("schwarz", [["picker", "Picker's side took every trick"], ["defense", "Defense took every trick"]], d.schwarz, "Schwarz (optional)");
      }
      return body + `<div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)"><span class="h">Player</span><span class="h r">Hand</span>
        ${s.names.map((nm, i) => `<div class="who">${d.kind === "pick" && d.picker === i ? "<small>Picker</small>" : d.kind === "pick" && d.partner === i ? "<small>Partner</small>" : ""}<span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}</div>`;
    },
    toHand: (d) => ({ hand: d.kind === "leaster" ? { kind: "leaster", winner: d.winner } : { kind: "pick", picker: d.picker, partner: d.partner, pts: d.pts, schwarz: d.schwarz } }),
    outcome(h, s) {
      const n = s.names.length, sc = s.names.map(() => 0);
      if (h.kind === "leaster") { sc.forEach((_, i) => { sc[i] = i === h.winner ? n - 1 : -1; }); return { sc, label: "leaster" }; }
      const p = Math.max(0, Math.min(120, int(h.pts)));
      const won = h.schwarz === "picker" || (h.schwarz !== "defense" && p >= 61);
      const mult = h.schwarz ? 3 : p >= 91 || p <= 30 ? 2 : 1;
      const label = `${won ? "won" : "lost"}${mult === 3 ? ", schwarz" : mult === 2 ? ", schneider" : ""}`;
      const unit = mult * (won ? 1 : s.loserDoubles ? -2 : -1);
      const opps = s.names.map((_, i) => i).filter((i) => i !== h.picker && i !== h.partner);
      opps.forEach((i) => { sc[i] = -unit; });
      if (h.partner !== null && h.partner !== undefined) { sc[h.partner] = unit; sc[h.picker] = unit * (opps.length - 1); }
      else sc[h.picker] = unit * opps.length;
      return { sc, label, won };
    },
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const o = this.outcome(h, s); t = t.map((v, i) => v + o.sc[i]); return { sc: o.sc, label: o.label, t: t.slice() }; });
      const n = st.hands.length;
      const subs = t.map(() => (s.rounds > 0 ? (n >= s.rounds ? "Final" : `Hand ${n + 1} of ${s.rounds}`) : `${n} hand${n === 1 ? "" : "s"}`));
      let winner = null;
      if (s.rounds > 0 && n >= s.rounds) { const top = Math.max(...t), w = t.map((v, i) => (v === top ? i : -1)).filter((i) => i >= 0); winner = w.length > 1 ? `Tied at ${top}` : `Winner: ${esc(s.names[w[0]])} with ${top}`; }
      return { rows, t, subs, winner };
    },
    barPct: (i, run, st) => (st.settings.rounds > 0 ? (st.hands.length / st.settings.rounds) * 100 : 0),
    preview(d, s) {
      if (d.kind === "leaster") {
        if (d.winner === null) return { ok: false, hint: "Tap who won the leaster." };
      } else {
        if (d.picker === null) return { ok: false, hint: "Tap the picker and their partner, then enter the card points their side took." };
        if (d.pts === "" && !d.schwarz) return { ok: false, hint: "The picker's side needs 61 of the 120 card points to win." };
      }
      const o = this.outcome(this.toHand(d).hand, s);
      return { ok: true, res: o.sc.map((v) => ({ text: fmt(v), cls: v < 0 ? "neg" : "" })), hint: d.kind === "leaster" ? `${s.names[d.winner]} collects 1 from everyone.` : `Picker's side ${o.label}.` };
    },
    ledgerHead: "Hand",
    ledgerLeft: (h, s, row) => (h.kind === "leaster" ? `<span class="bidtag made">${esc(s.names[h.winner])}</span> <span class="hint">leaster</span>`
      : `<span class="bidtag ${row.label.startsWith("won") ? "made" : "set"}">${esc(s.names[h.picker])}${h.partner !== null && h.partner !== undefined ? ` + ${esc(s.names[h.partner])}` : " alone"}</span> <span class="hint">${h.schwarz ? "" : int(h.pts) + " · "}${row.label}</span>`),
    cellSub: (h, i, row) => fmt(row.sc[i]),
    settingsHTML: (s) => numField("rounds", "Hands to play (0 = no limit)", s.rounds, 'min="0"'),
    checksHTML: (s) => checkField("loserDoubles", "A losing picker pays double", s.loserDoubles),
    note: "Scores are points won and lost, so they always add up to zero. Picker's side wins with 61 or more card points.",
    refMeta: (s) => `${s.names.length} players`,
    ref: (s) => `<h3>Payouts (each opponent pays or collects)</h3>` + refTable([["Win with 61 to 90", "1"], ["Schneider: 91+, or opponents held to 30 or less", "2"], ["Schwarz: every trick", "3"]]) +
      `<p class="sub">With a partner, the partner gets 1 share and the picker gets the rest. Alone, the picker gets them all. Losing reverses it${s.loserDoubles ? ", doubled" : ""}.</p>` +
      `<h3>Card points (120 total)</h3>` + refTable([["Aces", "11"], ["10s", "10"], ["Kings", "4"], ["Queens", "3"], ["Jacks", "2"], ["9, 8, 7", "0"]]) +
      `<h3>Play</h3>` + refList(["32 cards, 7 through ace. Queens, then jacks, then diamonds are trump.", "5 players: deal 6 each and 2 to the blind. The picker calls a partner, usually with the ace of a suit.", "If everyone passes, play a leaster: fewest card points wins (with at least one trick)."]),
  };
})();
