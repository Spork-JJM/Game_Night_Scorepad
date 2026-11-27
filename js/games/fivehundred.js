(() => {
  const { esc, int, fmt, R, numField, checkField, TEAMS, refTable, refList, GAMES } = window.SP;

  // Avondale bid values: 6 of a suit up to 10 no trump
  const SUITS = [["♠", "Spades", 40], ["♣", "Clubs", 60], ["♦", "Diamonds", 80], ["♥", "Hearts", 100], ["NT", "No trump", 120]];
  const MISERE = { mis: ["Misère", 250], open: ["Open misère", 500] };
  const sym = (su) => (su === "♥" || su === "♦" ? R(su) : su);
  const value = (h) => (MISERE[h.level] ? MISERE[h.level][1] : SUITS.find((x) => x[0] === h.suit)[2] + (h.level - 6) * 100);
  const bidName = (h) => (MISERE[h.level] ? MISERE[h.level][0] : `${h.level}${sym(h.suit)}`);

  GAMES.fivehundred = {
    name: "500", key: "scorepad-500-v1", min: 2, max: 2, defNames: TEAMS,
    countLabel: "Teams", refTitle: "500 bid chart", refButton: "Bid chart",
    defaults: () => ({ names: ["Us", "Them"], target: 500, loseAt: -500, slamBonus: true, defendersScore: true }),
    example() {
      return { example: true, settings: this.defaults(), hands: [
        { caller: 0, level: 7, suit: "♥", tricks: 8 },
        { caller: 1, level: 6, suit: "NT", tricks: 5 },
        { caller: 0, level: 6, suit: "♣", tricks: 6 },
      ] };
    },
    blank: () => ({ caller: null, level: null, suit: null, tricks: null }),
    fromHand: (h) => ({ ...h }),
    rerender: ["caller", "level", "suit", "tricks"],
    set(d, f, i, v) {
      if (f === "caller" || f === "tricks") d[f] = +v;
      else if (f === "level") { d.level = MISERE[v] ? v : +v; if (MISERE[v]) d.suit = null; }
      else if (f === "suit") d.suit = v;
    },
    formHTML(d, s) {
      const seg = (f, items, cur, label) => `<div class="field"><span class="label">${label}</span><div class="seg" role="group" aria-label="${label}">${
        items.map(([v, txt]) => `<button type="button" data-f="${f}" data-v="${v}" aria-pressed="${cur === v}">${txt}</button>`).join("")}</div></div>`;
      const mis = MISERE[d.level];
      return seg("caller", s.names.map((nm, i) => [i, esc(nm)]), d.caller, "Who won the bid") +
        seg("level", [[6, "6"], [7, "7"], [8, "8"], [9, "9"], [10, "10"], ["mis", "Misère"], ["open", "Open misère"]], d.level, "Bid") +
        (mis ? "" : seg("suit", SUITS.map(([su]) => [su, sym(su)]), d.suit, "Suit")) +
        seg("tricks", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => [k, String(k)]), d.tricks, "Tricks the bidding team took") +
        `<div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)"><span class="h">Side</span><span class="h r">Hand</span>
          ${s.names.map((nm, i) => `<div class="who">${d.caller === i ? "<small>Bidder</small>" : ""}<span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}</div>`;
    },
    toHand: (d) => ({ hand: { caller: d.caller, level: d.level, suit: d.suit, tricks: d.tricks } }),
    outcome(h, s) {
      const v = value(h), sc = [0, 0], other = 1 - h.caller;
      let made;
      if (MISERE[h.level]) { made = h.tricks === 0; sc[h.caller] = made ? v : -v; }
      else {
        made = h.tricks >= h.level;
        sc[h.caller] = made ? (h.tricks === 10 && s.slamBonus && v < 250 ? 250 : v) : -v;
        if (s.defendersScore) sc[other] = (10 - h.tricks) * 10;
      }
      return { sc, made, v };
    },
    run(st) {
      const s = st.settings;
      let t = [0, 0];
      const rows = st.hands.map((h) => { const o = this.outcome(h, s); t = t.map((v, i) => v + o.sc[i]); return { sc: o.sc, made: o.made, t: t.slice() }; });
      const subs = t.map((v) => (s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`));
      let winner = null;
      const last = st.hands[st.hands.length - 1];
      const over = t.map((v, i) => (v >= s.target ? i : -1)).filter((i) => i >= 0);
      if (over.length) {
        const w = over.length > 1 && last ? last.caller : over[0];
        winner = `Winner: ${esc(s.names[w])} with ${t[w]}`;
      } else if (s.loseAt < 0) {
        const out = t.findIndex((v) => v <= s.loseAt);
        if (out >= 0) winner = `${esc(s.names[out])} fell to ${s.loseAt}. Winner: ${esc(s.names[1 - out])}`;
      }
      return { rows, t, subs, winner };
    },
    preview(d, s) {
      if (d.caller === null) return { ok: false, hint: "Pick who won the bid, then the bid and tricks taken." };
      if (d.level === null || (!MISERE[d.level] && !d.suit)) return { ok: false, hint: "Pick the bid and suit." };
      if (d.tricks === null) return { ok: false, hint: `${bidName(d).replace(/<[^>]+>/g, "")} is worth ${value(d)}. How many tricks did ${s.names[d.caller]} take?` };
      const o = this.outcome(d, s);
      return { ok: true, res: o.sc.map((v, i) => ({ text: v ? fmt(v) : "0", cls: (v < 0 ? "neg" : "") + (i === d.caller && !o.made ? " set" : "") })),
        hint: o.made ? `${s.names[d.caller]} made it.` : `${s.names[d.caller]} went set and lose ${o.v}.` };
    },
    ledgerHead: "Bid",
    ledgerLeft: (h, s, row) => `<span class="bidtag ${row.made ? "made" : "set"}">${esc(s.names[h.caller])} ${bidName(h)}</span> <span class="hint">${h.tricks} tricks</span>`,
    cellSub: (h, i, row) => (row.sc[i] ? fmt(row.sc[i]) : "·"),
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("loseAt", "Lose at (0 = off)", s.loseAt),
    checksHTML: (s) => checkField("slamBonus", "Taking all 10 tricks scores at least 250", s.slamBonus) +
      checkField("defendersScore", "Defenders score 10 per trick they take", s.defendersScore),
    note: "Make your bid to score its value from the chart. Miss and you lose it. A misère bid means taking no tricks at all.",
    onSetting(s, key) { if (key === "loseAt" && s.loseAt > 0) s.loseAt = -s.loseAt; },
    refMeta: (s) => `To ${s.target}`,
    ref(s) {
      return `<h3>Bid values</h3><div style="overflow-x:auto"><table class="bidchart"><thead><tr><th>Tricks</th>${SUITS.map(([su]) => `<th>${sym(su)}</th>`).join("")}</tr></thead><tbody>${
        [6, 7, 8, 9, 10].map((lv) => `<tr><td>${lv}</td>${SUITS.map(([, , b]) => `<td class="num">${b + (lv - 6) * 100}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` +
        refTable([["Misère", "250", "Take no tricks"], ["Open misère", "500", "Take no tricks with your hand face up"]]) +
        `<h3>Play</h3>` + refList([
          "Four players use 43 cards: 4 through ace minus the black 4s, plus a joker.",
          "Deal 10 each and 3 to the kitty. The bid winner picks up the kitty and discards 3.",
          "The joker is the highest trump, then the jack of trump, then the other jack of the same color.",
          `First team to ${s.target} wins${s.loseAt < 0 ? `; a team at ${s.loseAt} loses` : ""}.`,
        ]);
    },
  };
})();
