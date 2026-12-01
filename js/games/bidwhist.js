(() => {
  const { esc, fmt, numField, checkField, refTable, refList, GAMES } = window.SP;
  const TYPES = [["up", "Uptown"], ["down", "Downtown"], ["nt", "No trump"]];
  GAMES.bidwhist = {
    name: "Bid Whist", key: "scorepad-bidwhist-v1", min: 2, max: 2, defNames: ["Us", "Them"],
    countLabel: "Teams", refTitle: "Bid Whist scoring", refButton: "Scoring",
    defaults: () => ({ names: ["Us", "Them"], target: 7, loseAt: -7, ntDouble: true }),
    example() { return { example: true, settings: this.defaults(), hands: [{ bidder: 0, bid: 4, type: "up", tricks: 11 }, { bidder: 1, bid: 4, type: "down", tricks: 10 }] }; },
    blank: () => ({ bidder: null, bid: null, type: "up", tricks: null }),
    fromHand: (h) => ({ ...h }),
    rerender: ["bidder", "bid", "type", "tricks"],
    set(d, f, i, v) { d[f] = f === "type" ? v : +v; },
    formHTML(d, s) {
      const seg = (f, items, cur, lab) => `<div class="field"><span class="label">${lab}</span><div class="seg" role="group" aria-label="${lab}">${
        items.map(([v, txt]) => `<button type="button" data-f="${f}" data-v="${v}" aria-pressed="${cur === v}">${txt}</button>`).join("")}</div></div>`;
      return seg("bidder", s.names.map((nm, i) => [i, esc(nm)]), d.bidder, "Who won the bid") +
        seg("bid", [3, 4, 5, 6, 7].map((k) => [k, String(k)]), d.bid, "Bid (books over 6)") +
        seg("type", TYPES, d.type, "Called") +
        seg("tricks", Array.from({ length: 14 }, (_, k) => [k, String(k)]), d.tricks, "Tricks the bidding team took, counting the kitty") +
        `<div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)"><span class="h">Team</span><span class="h r">Hand</span>
          ${s.names.map((nm, i) => `<div class="who">${d.bidder === i ? "<small>Bidder</small>" : ""}<span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}</div>`;
    },
    toHand: (d) => ({ hand: { ...d } }),
    outcome(h, s) {
      const books = h.tricks - 6, x = h.type === "nt" && s.ntDouble ? 2 : 1, sc = [0, 0];
      const made = books >= h.bid;
      sc[h.bidder] = made ? books * x : -h.bid * x;
      return { sc, made, books };
    },
    run(st) {
      const s = st.settings;
      let t = [0, 0];
      const rows = st.hands.map((h) => { const o = this.outcome(h, s); t = t.map((v, i) => v + o.sc[i]); return { sc: o.sc, made: o.made, t: t.slice() }; });
      const subs = t.map((v) => (s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`));
      let winner = null;
      const w = t.findIndex((v) => v >= s.target), l = s.loseAt < 0 ? t.findIndex((v) => v <= s.loseAt) : -1;
      if (w >= 0) winner = `Winner: ${esc(s.names[w])} with ${t[w]}`;
      else if (l >= 0) winner = `${esc(s.names[l])} fell to ${s.loseAt}. Winner: ${esc(s.names[1 - l])}`;
      return { rows, t, subs, winner };
    },
    preview(d, s) {
      if (d.bidder === null || d.bid === null) return { ok: false, hint: "Pick who won the bid and the bid. A bid of 4 means taking 10 tricks." };
      if (d.tricks === null) return { ok: false, hint: `${s.names[d.bidder]} need ${d.bid + 6} tricks, counting the kitty as one.` };
      const o = this.outcome(d, s);
      return { ok: true, res: o.sc.map((v, i) => ({ text: v ? fmt(v) : "0", cls: (v < 0 ? "neg" : "") + (i === d.bidder && !o.made ? " set" : "") })),
        hint: o.made ? `${s.names[d.bidder]} made ${o.books} books.` : `${s.names[d.bidder]} were set.` };
    },
    ledgerHead: "Bid",
    ledgerLeft: (h, s, row) => `<span class="bidtag ${row.made ? "made" : "set"}">${esc(s.names[h.bidder])} ${h.bid} ${TYPES.find((x) => x[0] === h.type)[1].toLowerCase()}</span> <span class="hint">${h.tricks} tricks</span>`,
    cellSub: (h, i, row) => (row.sc[i] ? fmt(row.sc[i]) : "·"),
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("loseAt", "Lose at (0 = off)", s.loseAt),
    checksHTML: (s) => checkField("ntDouble", "No trump bids score double", s.ntDouble),
    note: "Make your bid and score 1 point per book (trick over 6). Fall short and lose the amount you bid.",
    onSetting(s, key) { if (key === "loseAt" && s.loseAt > 0) s.loseAt = -s.loseAt; },
    refMeta: (s) => `To ${s.target}`,
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Make your bid", "1 per book", "Books are tricks over 6"], ["Set", "−bid", ""], ...(s.ntDouble ? [["No trump", "×2", "Made or set"]] : []), ["Boston (all 13)", "7", ""]]) +
      `<h3>Play</h3>` + refList(["54 cards with both jokers. Deal 12 each and 6 to the kitty.", "Uptown: ace high. Downtown: ace low, then 2, 3 and up.", "The bid winner takes the kitty, which counts as one book.", `First team to ${s.target} wins${s.loseAt < 0 ? `; a team at ${s.loseAt} loses` : ""}.`]),
  };
})();
