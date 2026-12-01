(() => {
  const { $, esc, int, fmt, R, numField, checkField, autofill, sum, GAMES } = window.SP;
  /* ---------------- Pinochle ---------------- */
  const PDECKS = { single: { total: 25, target: 150, minBid: 25, step: 1 }, double: { total: 250, target: 1500, minBid: 250, step: 10 } };
  const MELD = [
    { group: "Sequence (trump suit)", items: [
      { name: "Run", cards: "A 10 K Q J of trump", pts: 15, dbl: 150 },
      { name: "Royal marriage", cards: "K Q of trump", pts: 4 },
      { name: "Marriage", cards: "K Q of another suit", pts: 2 },
      { name: "Dix", cards: "9 of trump", pts: 1, singleOnly: true },
    ]},
    { group: "Arounds (one of each suit)", items: [
      { name: "Aces around", cards: `A${R("♥")} A♠ A${R("♦")} A♣`, pts: 10, dbl: 100 },
      { name: "Kings around", cards: `K${R("♥")} K♠ K${R("♦")} K♣`, pts: 8, dbl: 80 },
      { name: "Queens around", cards: `Q${R("♥")} Q♠ Q${R("♦")} Q♣`, pts: 6, dbl: 60 },
      { name: "Jacks around", cards: `J${R("♥")} J♠ J${R("♦")} J♣`, pts: 4, dbl: 40 },
    ]},
    { group: "Pinochle", items: [
      { name: "Pinochle", cards: `Q♠ J${R("♦")}`, pts: 4 },
      { name: "Double pinochle", cards: `Q♠ Q♠ J${R("♦")} J${R("♦")}`, pts: 30 },
    ]},
  ];
  GAMES.pinochle = {
    name: "Pinochle", key: "pinochle-scorepad-v1", min: 2, max: 4, defNames: ["Us", "Them", "Team 3", "Team 4"],
    countLabel: "Players or teams", refTitle: "Meld points", refButton: "Meld chart",
    defaults: () => ({ names: ["Us", "Them"], deck: "single", target: 150, minBid: 25, step: 1, meldNeedsTrick: true }),
    variants: [
      { id: "partners", name: "Partnership", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["4 player pinochle", "partnership pinochle", "single deck pinochle"],
        blurb: "4 players in 2 teams with a 48-card deck. 25 counters a hand, first team to 150.",
        settings: { names: ["Us", "Them"], deck: "single", target: 150, minBid: 25, step: 1 } },
      { id: "double", name: "Double deck", min: 2, max: 3, defNames: ["Us", "Them", "Team 3"], aliases: ["double deck pinochle", "80 card pinochle", "6 player pinochle"],
        blurb: "80 cards, no nines. 2 teams of 2, or 3 teams of 2 with 6 players. Meld is worth 10 times more, 250 counters a hand.",
        settings: { names: ["Us", "Them"], deck: "double", target: 1500, minBid: 250, step: 10 } },
      { id: "cutthroat", name: "Cutthroat", min: 3, max: 4, defNames: ["Player 1", "Player 2", "Player 3", "Player 4"], aliases: ["3 player pinochle", "three handed pinochle", "auction pinochle"],
        blurb: "Everyone plays for themselves. With 3 players, deal 15 each and 3 to the widow; the bid winner takes the widow.",
        settings: { names: ["Player 1", "Player 2", "Player 3"], deck: "single", target: 150, minBid: 25, step: 1 } },
    ],
    example() {
      return { example: true, settings: this.defaults(), hands: [
        { bidder: 0, bid: 26, threw: false, meld: [12, 6], tricks: [15, 10] },
        { bidder: 1, bid: 25, threw: false, meld: [4, 9], tricks: [14, 11] },
        { bidder: 0, bid: 30, threw: false, meld: [18, 4], tricks: [16, 9] },
      ] };
    },
    migrate(st) {
      const s = st.settings;
      if (s.deck === "single" && s.minBid === 20) s.minBid = 25;
      if (!s.variant) s.variant = s.deck === "double" && s.names.length <= 3 ? "double" : s.names.length > 2 ? "cutthroat" : "partners";
    },
    blank: (s) => ({ bidder: null, bid: String(s.minBid), threw: false, meld: s.names.map(() => ""), tricks: s.names.map(() => "") }),
    fromHand: (h) => ({ bidder: h.bidder, bid: String(h.bid), threw: h.threw, meld: h.meld.map(String), tricks: h.tricks.map(String) }),
    rerender: ["bidder", "threw", "bidUp", "bidDown"],
    set(d, f, i, v, s) {
      if (f === "bidder") d.bidder = +v;
      else if (f === "bid") d.bid = v;
      else if (f === "bidUp") d.bid = String(int(d.bid) + s.step);
      else if (f === "bidDown") d.bid = String(Math.max(0, int(d.bid) - s.step));
      else if (f === "threw") d.threw = v;
      else d[f][i] = v;
    },
    formHTML(d, s) {
      return `<div class="field"><span class="label">Who took the bid</span><div class="seg" role="group" aria-label="Bidder">${
        s.names.map((nm, i) => `<button type="button" data-f="bidder" data-v="${i}" aria-pressed="${d.bidder === i}">${esc(nm)}</button>`).join("")}</div></div>
      <div class="row">
        <div class="field" style="flex:0 0 auto"><label class="label" for="bid">Bid</label>
          <div class="bidbox"><button type="button" data-f="bidDown" aria-label="Lower bid">−</button>
          <input type="number" inputmode="numeric" id="bid" data-f="bid" value="${esc(d.bid)}">
          <button type="button" data-f="bidUp" aria-label="Raise bid">+</button></div></div>
        <label class="check" style="padding-bottom:10px"><input type="checkbox" id="threw" data-f="threw" ${d.threw ? "checked" : ""}> Bidder threw in the hand</label>
      </div>
      <div class="entry" style="--cols: minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) minmax(0,.9fr)">
        <span class="h">Side</span><span class="h">Meld</span><span class="h">Counters</span><span class="h r">Hand</span>
        ${s.names.map((nm, i) => `
          <div class="who">${d.bidder === i ? "<small>Bidder</small>" : ""}<span>${esc(nm)}</span></div>
          <input type="number" inputmode="numeric" id="meld-${i}" data-f="meld" data-i="${i}" value="${esc(d.meld[i])}" placeholder="0" aria-label="${esc(nm)} meld">
          <input type="number" inputmode="numeric" id="tricks-${i}" data-f="tricks" data-i="${i}" value="${esc(d.tricks[i])}" placeholder="0" ${d.threw ? "disabled" : ""} aria-label="${esc(nm)} counters">
          <span class="res num" id="res-${i}"></span>`).join("")}
      </div>`;
    },
    toHand(d, s) {
      const { nums, filled } = autofill(d.tricks, PDECKS[s.deck].total, d.threw);
      return { hand: { bidder: d.bidder, bid: int(d.bid), threw: d.threw, meld: d.meld.map(int), tricks: d.threw ? nums.map(() => 0) : nums }, filled };
    },
    scoreHand(h, s) {
      return h.meld.map((m, i) => {
        if (h.threw) return i === h.bidder ? -h.bid : m;
        const earned = h.tricks[i] + (s.meldNeedsTrick && h.tricks[i] === 0 ? 0 : m);
        return i === h.bidder && earned < h.bid ? -h.bid : earned;
      });
    },
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const sc = this.scoreHand(h, s); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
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
      const total = PDECKS[s.deck].total;
      const { hand, filled } = this.toHand(d, s);
      const ph = {};
      s.names.forEach((_, i) => { ph["tricks-" + i] = filled === i ? String(hand.tricks[i]) : "0"; });
      if (d.bidder === null) return { ok: false, ph, hint: "Pick who took the bid, then enter meld and counters for each side." };
      const sc = this.scoreHand(hand, s);
      const res = sc.map((v, i) => ({ text: fmt(v), cls: (v < 0 ? "neg" : "") + (i === hand.bidder && v < 0 && !hand.threw ? " set" : "") }));
      if (hand.threw) return { ok: true, ph, res, hint: `${s.names[hand.bidder]} lose ${hand.bid}. Everyone else keeps their meld.` };
      const need = Math.max(0, hand.bid - hand.meld[hand.bidder]);
      let hint = `The bidder needs ${need} in counters to make ${hand.bid}.`, warn = false;
      const tsum = sum(hand.tricks);
      if (filled !== null) hint += ` ${s.names[filled]} filled in with ${hand.tricks[filled]} (the rest of ${total}).`;
      else if (d.tricks.some((v) => v !== "") && tsum !== total) { hint += ` Counters add up to ${tsum}, not ${total}.`; warn = true; }
      return { ok: true, ph, res, hint, warn };
    },
    ledgerLeft(h, s, row) {
      const made = row.sc[h.bidder] >= 0;
      return `<span class="bidtag ${made && !h.threw ? "made" : "set"}">${esc(s.names[h.bidder])} ${h.bid}</span> <span class="hint">${h.threw ? "threw in" : made ? "made" : "set"}</span>`;
    },
    ledgerHead: "Bid",
    cellSub: (h, i, row) => `${fmt(row.sc[i])}${h.threw ? "" : ` · ${h.meld[i]}m ${h.tricks[i]}c`}`,
    settingsHTML: (s) => `<div class="field"><label class="label" for="set-deck">Deck</label>
        <select id="set-deck" data-set="deck" data-type="str">
          <option value="single" ${s.deck === "single" ? "selected" : ""}>Single deck (25 counters)</option>
          <option value="double" ${s.deck === "double" ? "selected" : ""}>Double deck (250 counters)</option>
        </select></div>` +
      numField("target", "Play to", s.target, 'min="1"') + numField("minBid", "Minimum bid", s.minBid, 'min="0"') + numField("step", "Bid steps by", s.step, 'min="1"'),
    checksHTML: (s) => checkField("meldNeedsTrick", "Meld only counts if that side takes at least one trick", s.meldNeedsTrick),
    note: "If the bidder comes up short of the bid (meld + counters), they're set and lose the bid amount. If two sides pass the target on the same hand, the bidder wins.",
    onSetting(s, key, d) {
      if (key === "deck") { const p = PDECKS[s.deck]; s.target = p.target; s.minBid = p.minBid; s.step = p.step; d.bid = String(p.minBid); }
    },
    refMeta: (s) => (s.deck === "double" ? "Double deck" : "Single deck"),
    ref(s) {
      const dbl = s.deck === "double", x = dbl ? 10 : 1;
      return `<p class="sub">${dbl ? "No nines in a double deck. " : ""}A card can count in two melds of different kinds, like a queen of spades in queens around and a pinochle. House rules vary.</p>` +
        MELD.map((g) => `<h3>${g.group}</h3><table><tbody>${
          g.items.filter((it) => !(dbl && it.singleOnly)).map((it) => `<tr><td>${it.name}<span class="cards">${it.cards}</span></td>
            <td class="pts num">${it.pts * x}${it.dbl ? `<small>double ${it.dbl * x}</small>` : ""}</td></tr>`).join("")}</tbody></table>`).join("");
    },
  };

})();
