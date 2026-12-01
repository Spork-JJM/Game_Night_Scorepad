(() => {
  const { esc, int, fmt, numField, selectField, autofill, sum, PLAYERS, refTable, refList, winnerText, GAMES } = window.SP;

  // Cards dealt each round, from the starting hand size and pattern
  const schedule = (s) => {
    const down = []; for (let k = s.startCards; k >= 1; k--) down.push(k);
    if (s.pattern === "down") return down;
    if (s.pattern === "up") return down.slice().reverse();
    if (s.pattern === "upDown") { const up = down.slice().reverse(); return up.concat(down.slice(1)); }
    return down.concat(down.slice(0, -1).reverse());
  };
  const cardsFor = (n, s) => { const sc = schedule(s); return sc[Math.min(n, sc.length) - 1]; };

  GAMES.ohhell = {
    name: "Oh Hell", key: "scorepad-ohhell-v1", min: 3, max: 7, defNames: PLAYERS,
    countLabel: "Players", refTitle: "Oh Hell scoring", refButton: "Scoring",
    defaults: () => ({ names: PLAYERS.slice(0, 4), startCards: 7, pattern: "downUp", hitBonus: 10, perTrick: 1, missMode: "zero", missPer: 1 }),
    variants: [
      { id: "classic", name: "Classic", aliases: ["up and down the river"], blurb: "7 cards down to 1 and back up. Make your bid exactly for 10 plus 1 per trick; miss and score nothing.",
        settings: { names: PLAYERS.slice(0, 4), startCards: 7, pattern: "downUp", hitBonus: 10, perTrick: 1, missMode: "zero", missPer: 1 } },
      { id: "wizard", name: "Wizard-style", title: "Oh Hell (Wizard-style)", aliases: ["wizard scoring", "wizard card game"], blurb: "Rounds go up from 1 card. Exact bid scores 20 plus 10 per trick; each trick off costs 10.",
        settings: { names: PLAYERS.slice(0, 4), startCards: 13, pattern: "up", hitBonus: 20, perTrick: 10, missMode: "minus", missPer: 10 } },
      { id: "bonus", name: "Exact only", title: "Oh Hell (exact only)", aliases: ["blackout", "bust"], blurb: "Only an exact bid scores: 10 plus 1 per trick. Missing by any amount costs 10.",
        settings: { names: PLAYERS.slice(0, 4), startCards: 7, pattern: "downUp", hitBonus: 10, perTrick: 1, missMode: "flat", missPer: 10 } },
    ],
    example() {
      return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
        { bid: [2, 1, 3, 0], tricks: [2, 2, 3, 0] },
        { bid: [1, 2, 1, 1], tricks: [1, 2, 0, 3] },
      ] };
    },
    blank: (s) => ({ bid: s.names.map(() => ""), tricks: s.names.map(() => "") }),
    fromHand: (h) => ({ bid: h.bid.map(String), tricks: h.tricks.map(String) }),
    rerender: [],
    set(d, f, i, v) { d[f][i] = v; },
    handTitle: (n, s) => { const total = schedule(s).length; return n > total ? `Round ${n}` : `Round ${n} of ${total} · ${cardsFor(n, s)} card${cardsFor(n, s) === 1 ? "" : "s"}`; },
    formHTML(d, s) {
      return `<div class="entry" style="--cols: minmax(0,1.4fr) minmax(0,.9fr) minmax(0,.9fr) minmax(0,.8fr)">
        <span class="h">Player</span><span class="h">Bid</span><span class="h">Took</span><span class="h r">Hand</span>
        ${s.names.map((nm, i) => `<div class="who"><span>${esc(nm)}</span></div>
          <input type="number" inputmode="numeric" id="bid-${i}" data-f="bid" data-i="${i}" value="${esc(d.bid[i])}" placeholder="0" aria-label="${esc(nm)} bid">
          <input type="number" inputmode="numeric" id="tricks-${i}" data-f="tricks" data-i="${i}" value="${esc(d.tricks[i])}" placeholder="0" aria-label="${esc(nm)} tricks taken">
          <span class="res num" id="res-${i}"></span>`).join("")}
      </div>`;
    },
    toHand(d, s, st) {
      const cards = cardsFor((st ? st.hands.length : 0) + 1, s);
      const { nums, filled, anyEntered } = autofill(d.tricks, cards, false);
      return { hand: { bid: d.bid.map(int), tricks: nums }, filled, anyEntered, cards };
    },
    scoreP(bid, took, s) {
      const per = s.perTrick ?? 1, miss = s.missPer ?? 1;
      if (bid === took) return s.hitBonus + took * per;
      return s.missMode === "tricks" ? took : s.missMode === "minus" ? -Math.abs(bid - took) * miss : s.missMode === "flat" ? -miss : 0;
    },
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const sc = h.bid.map((b, i) => this.scoreP(b, h.tricks[i], s)); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
      const total = schedule(s).length, n = st.hands.length;
      const hits = s.names.map((_, i) => st.hands.filter((h) => h.bid[i] === h.tricks[i]).length);
      const subs = hits.map((x) => `${x} of ${n} bids made`);
      return { rows, t, subs, winner: n >= total ? winnerText(s.names, t, false) : null };
    },
    barPct: (i, run, st) => (st.hands.length / schedule(st.settings).length) * 100,
    preview(d, s, run, st) {
      const { hand, filled, anyEntered, cards } = this.toHand(d, s, st);
      const ph = {};
      s.names.forEach((_, i) => { ph["tricks-" + i] = filled === i ? String(hand.tricks[i]) : "0"; });
      const bids = sum(hand.bid);
      const bidNote = d.bid.some((v) => v !== "") ? `Bids add up to ${bids} with ${cards} trick${cards === 1 ? "" : "s"} to play${bids === cards ? ", so someone will miss" : ""}.` : `${cards} card${cards === 1 ? "" : "s"} each this round. Enter bids first.`;
      if (!anyEntered) return { ok: false, ph, hint: bidNote };
      const ready = filled !== null || d.tricks.every((v) => v !== "");
      const sc = hand.bid.map((b, i) => this.scoreP(b, hand.tricks[i], s));
      const res = sc.map((v, i) => ({ text: fmt(v), cls: (v < 0 ? "neg" : "") + (hand.bid[i] !== hand.tricks[i] ? " set" : "") }));
      const tsum = sum(hand.tricks);
      let hint = filled !== null ? `${s.names[filled]} filled in with ${hand.tricks[filled]}.` : bidNote, warn = false;
      if (filled === null && ready && tsum !== cards) { hint = `Tricks add up to ${tsum}, not ${cards}.`; warn = true; }
      return { ok: ready, ph, res, hint, warn };
    },
    ledgerHead: "Cards",
    ledgerLeft: (h, s, row, k) => `<span class="num">${cardsFor(k + 1, s)}</span>`,
    cellSub: (h, i, row) => `${fmt(row.sc[i])} · ${h.tricks[i]}/${h.bid[i]}${h.bid[i] === h.tricks[i] ? " ✓" : ""}`,
    settingsHTML: (s) => numField("startCards", "Most cards dealt", s.startCards, 'min="1" max="20"') +
      selectField("pattern", "Round order", s.pattern, [["downUp", "Down to 1, then back up"], ["upDown", "Up from 1, then back down"], ["down", "Down to 1 only"], ["up", "Up from 1 only"]]) +
      numField("hitBonus", "Bonus for an exact bid", s.hitBonus, 'min="0"') + numField("perTrick", "Points per trick on an exact bid", s.perTrick ?? 1, 'min="0"') +
      selectField("missMode", "Missed bid scores", s.missMode, [["zero", "0"], ["tricks", "1 per trick taken"], ["minus", "Minus, per trick off"], ["flat", "A flat penalty"]]) +
      (s.missMode === "minus" || s.missMode === "flat" ? numField("missPer", s.missMode === "flat" ? "Penalty for missing" : "Penalty per trick off", s.missPer ?? 1, 'min="0"') : ""),
    checksHTML: () => "",
    note: "Make your bid exactly to score the bonus plus 1 per trick. The game ends after the last round; highest score wins.",
    onSetting(s, key) { if (key === "startCards") s.startCards = Math.max(1, Math.min(20, s.startCards)); },
    refMeta: (s) => `${schedule(s).length} rounds`,
    ref(s, st) {
      const sc = schedule(s), now = st.hands.length + 1;
      return `<h3>Scoring</h3>` + refTable([
        ["Take exactly your bid", `${s.hitBonus} + ${(s.perTrick ?? 1) === 1 ? "" : (s.perTrick ?? 1) + " × "}tricks`, `Bid 3, take 3: ${s.hitBonus + 3 * (s.perTrick ?? 1)}`],
        ["Miss your bid", { zero: "0", tricks: "tricks", minus: `−${(s.missPer ?? 1) === 1 ? "" : s.missPer + " × "}off by`, flat: `−${s.missPer ?? 1}` }[s.missMode], ""],
      ]) + `<h3>Rounds</h3><p class="sub" style="margin:0 0 6px">Cards dealt each round. The highlighted round is next.</p>
        <div class="seg" style="gap:4px">${sc.map((c, k) => `<span class="label" style="padding:4px 7px;border-radius:6px;border:1px solid var(--line);${k + 1 === now ? "background:var(--felt);color:var(--felt-ink);border-color:var(--felt)" : ""}">${c}</span>`).join("")}</div>
        <h3>Play</h3>` + refList([
          "After the deal, turn up the next card. Its suit is trump.",
          "Starting left of the dealer, everyone bids how many tricks they'll take.",
          "Many tables don't let the dealer bid a number that makes bids add up to the cards dealt.",
          "Follow suit if you can. Highest trump wins, otherwise highest card of the suit led.",
        ]);
    },
  };
})();
