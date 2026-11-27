(() => {
  const { esc, int, fmt, numField, checkField, autofill, sum, TEAMS, refTable, refList, GAMES } = window.SP;

  GAMES.rook = {
    name: "Rook", key: "scorepad-rook-v1", min: 2, max: 4, defNames: TEAMS,
    countLabel: "Teams or players", refTitle: "Rook counters", refButton: "Counters",
    defaults: () => ({ names: ["Us", "Them"], target: 500, total: 180, minBid: 70, step: 5 }),
    example() {
      return { example: true, settings: this.defaults(), hands: [
        { bidder: 0, bid: 120, pts: [135, 45] },
        { bidder: 1, bid: 100, pts: [95, 85] },
      ] };
    },
    blank: (s) => ({ bidder: null, bid: String(s.minBid), pts: s.names.map(() => "") }),
    fromHand: (h) => ({ bidder: h.bidder, bid: String(h.bid), pts: h.pts.map(String) }),
    rerender: ["bidder", "bidUp", "bidDown"],
    set(d, f, i, v, s) {
      if (f === "bidder") d.bidder = +v;
      else if (f === "bid") d.bid = v;
      else if (f === "bidUp") d.bid = String(int(d.bid) + s.step);
      else if (f === "bidDown") d.bid = String(Math.max(0, int(d.bid) - s.step));
      else d.pts[i] = v;
    },
    formHTML(d, s) {
      return `<div class="field"><span class="label">Who won the bid</span><div class="seg" role="group" aria-label="Bidder">${
        s.names.map((nm, i) => `<button type="button" data-f="bidder" data-v="${i}" aria-pressed="${d.bidder === i}">${esc(nm)}</button>`).join("")}</div></div>
        <div class="field"><label class="label" for="bid">Bid</label>
          <div class="bidbox"><button type="button" data-f="bidDown" aria-label="Lower bid">−</button>
          <input type="number" inputmode="numeric" id="bid" data-f="bid" value="${esc(d.bid)}">
          <button type="button" data-f="bidUp" aria-label="Raise bid">+</button></div></div>
        <div class="entry" style="--cols: minmax(0,1.4fr) minmax(0,1fr) minmax(0,.9fr)">
          <span class="h">Side</span><span class="h">Points taken</span><span class="h r">Hand</span>
          ${s.names.map((nm, i) => `<div class="who">${d.bidder === i ? "<small>Bidder</small>" : ""}<span>${esc(nm)}</span></div>
            <input type="number" inputmode="numeric" id="pts-${i}" data-f="pts" data-i="${i}" value="${esc(d.pts[i])}" placeholder="0" aria-label="${esc(nm)} points">
            <span class="res num" id="res-${i}"></span>`).join("")}
        </div>`;
    },
    toHand(d, s) {
      const { nums, filled } = autofill(d.pts, s.total, false);
      return { hand: { bidder: d.bidder, bid: int(d.bid), pts: nums }, filled };
    },
    scoreHand: (h) => h.pts.map((p, i) => (i === h.bidder && p < h.bid ? -h.bid : p)),
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const sc = this.scoreHand(h); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
      const subs = t.map((v) => (s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`));
      let winner = null;
      const over = t.map((v, i) => [v, i]).filter(([v]) => v >= s.target);
      if (over.length) {
        const last = st.hands[st.hands.length - 1];
        let w = over.sort((a, b) => b[0] - a[0])[0][1];
        if (over.length > 1 && last && over.some(([, i]) => i === last.bidder)) w = last.bidder;
        winner = `Winner: ${esc(s.names[w])} with ${t[w]}`;
      }
      return { rows, t, subs, winner };
    },
    preview(d, s) {
      const { hand, filled } = this.toHand(d, s);
      const ph = {};
      s.names.forEach((_, i) => { ph["pts-" + i] = filled === i ? String(hand.pts[i]) : "0"; });
      if (d.bidder === null) return { ok: false, ph, hint: "Pick who won the bid, then enter the points each side took." };
      const sc = this.scoreHand(hand);
      const res = sc.map((v, i) => ({ text: fmt(v), cls: (v < 0 ? "neg" : "") + (i === hand.bidder && v < 0 ? " set" : "") }));
      const tsum = sum(hand.pts);
      let hint = `The bidder needs ${hand.bid} of the ${s.total} points.`, warn = false;
      if (filled !== null) hint += ` ${s.names[filled]} filled in with ${hand.pts[filled]}.`;
      else if (d.pts.some((v) => v !== "") && tsum !== s.total) { hint += ` Points add up to ${tsum}, not ${s.total}.`; warn = true; }
      return { ok: true, ph, res, hint, warn };
    },
    ledgerHead: "Bid",
    ledgerLeft: (h, s, row) => `<span class="bidtag ${row.sc[h.bidder] >= 0 ? "made" : "set"}">${esc(s.names[h.bidder])} ${h.bid}</span> <span class="hint">${row.sc[h.bidder] >= 0 ? "made" : "set"}</span>`,
    cellSub: (h, i, row) => `${fmt(row.sc[i])} · took ${h.pts[i]}`,
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("total", "Points in a hand", s.total, 'min="1"') +
      numField("minBid", "Minimum bid", s.minBid, 'min="0"') + numField("step", "Bid steps by", s.step, 'min="1"'),
    checksHTML: () => "",
    note: "If the bidding side takes fewer points than its bid, it loses the bid amount. The other side keeps what it took. If two sides pass the target on the same hand, the bidder wins.",
    onSetting(s, key, d) { if (key === "minBid") d.bid = String(s.minBid); },
    refMeta: (s) => `${s.total} a hand`,
    ref(s) {
      return `<h3>Counters</h3>` + refTable([
        ["Each 5", "5", "Four in the deck"], ["Each 10", "10", ""], ["Each 14", "10", ""], ["Each 1", "15", "Counts in the 180 version"],
        ["Rook bird card", "20", ""], ["Total", s.total, s.total === 180 ? "With 1s counting 15" : ""],
      ]) + `<p class="sub">Tables vary. Some play without counting 1s (120 a hand), or add 20 for the last trick or most cards. Set your total in settings.</p>
        <h3>Play</h3>` + refList([
          "Bidding usually opens at 70 and goes up by 5.",
          "The bid winner takes the nest (widow), discards, and names trump.",
          "The Rook bird is the highest trump in most versions.",
          `First side to ${s.target} wins.`,
        ]);
    },
  };
})();
