(() => {
  const { esc, fmt, numField, refTable, refList, GAMES } = window.SP;
  const ITEMS = {
    four: [["high", "High", 1], ["low", "Low", 1], ["jack", "Jack", 1], ["game", "Game", 1]],
    ten: [["high", "High", 1], ["low", "Low", 1], ["jack", "Jack", 1], ["off", "Off-jack", 1], ["big", "Big joker", 1], ["little", "Little joker", 1], ["three", "Three of trump", 3], ["game", "Game", 1]],
  };
  const items = (s) => ITEMS[s.variant === "ten" ? "ten" : "four"];
  const maxPts = (s) => items(s).reduce((a, x) => a + x[2], 0);
  GAMES.pitch = {
    name: "Pitch", key: "scorepad-pitch-v1", min: 2, max: 4, defNames: ["Us", "Them", "Player 3", "Player 4"],
    countLabel: "Teams or players", refTitle: "Pitch points", refButton: "Points",
    defaults: () => ({ names: ["Us", "Them"], variant: "four", target: 11, minBid: 2 }),
    variants: [
      { id: "four", name: "Setback", title: "Setback", min: 2, max: 4, defNames: ["Us", "Them", "Player 3", "Player 4"], aliases: ["4 point pitch", "high low jack", "auction pitch", "all fours"],
        blurb: "4 points a hand: High, Low, Jack and Game. Bid 2 to 4; first to 11.", settings: { names: ["Us", "Them"], target: 11, minBid: 2 } },
      { id: "ten", name: "10-point", min: 2, max: 4, defNames: ["Us", "Them", "Player 3", "Player 4"], aliases: ["10 point pitch", "pitch with jokers", "joker pitch"],
        blurb: "Adds the off-jack, both jokers and the three of trump (3 points). Bid 5 to 10; first to 52.", settings: { names: ["Us", "Them"], target: 52, minBid: 5 } },
    ],
    example() { return { example: true, settings: this.defaults(), hands: [{ bidder: 0, bid: 3, got: { high: 0, low: 1, jack: 0, game: 0 } }, { bidder: 1, bid: 2, got: { high: 0, low: 1, jack: null, game: 0 } }] }; },
    blank: (s) => ({ bidder: null, bid: null, got: Object.fromEntries(items(s).map(([k]) => [k, null])) }),
    fromHand: (h) => ({ bidder: h.bidder, bid: h.bid, got: { ...h.got } }),
    rerender: ["bidder", "bid", "got"],
    set(d, f, i, v, s) {
      if (f === "got") { const [k, w] = v.split(":"); d.got[k] = w === "x" ? (d.got[k] === -1 ? null : -1) : d.got[k] === +w ? null : +w; }
      else d[f] = +v;
    },
    formHTML(d, s) {
      const seg = (f, list, cur, lab) => `<div class="field"><span class="label">${lab}</span><div class="seg" role="group" aria-label="${lab}">${
        list.map(([v, txt]) => `<button type="button" data-f="${f}" data-v="${v}" aria-pressed="${cur === v}">${txt}</button>`).join("")}</div></div>`;
      const bids = []; for (let b = s.minBid; b <= maxPts(s); b++) bids.push([b, String(b)]);
      return seg("bidder", s.names.map((nm, i) => [i, esc(nm)]), d.bidder, "Who won the bid") + seg("bid", bids, d.bid, "Bid") +
        `<div class="pblocks">${items(s).map(([k, lab, pts]) => `<div class="field"><span class="label">${lab}${pts > 1 ? ` (${pts} points)` : ""}</span><div class="seg" role="group" aria-label="${lab}">${
          s.names.map((nm, i) => `<button type="button" data-f="got" data-v="${k}:${i}" aria-pressed="${d.got[k] === i}">${esc(nm)}</button>`).join("")}<button type="button" data-f="got" data-v="${k}:x" aria-pressed="${d.got[k] === -1}">Not played</button></div></div>`).join("")}</div>` +
        `<div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)"><span class="h">Side</span><span class="h r">Hand</span>
          ${s.names.map((nm, i) => `<div class="who">${d.bidder === i ? "<small>Bidder</small>" : ""}<span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}</div>`;
    },
    toHand: (d) => ({ hand: { bidder: d.bidder, bid: d.bid, got: { ...d.got } } }),
    score(h, s) {
      const sc = s.names.map(() => 0);
      items(s).forEach(([k, , pts]) => { const w = h.got[k]; if (w !== null && w !== undefined && w >= 0) sc[w] += pts; });
      if (sc[h.bidder] < h.bid) sc[h.bidder] = -h.bid;
      return sc;
    },
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const sc = this.score(h, s); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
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
      if (d.bidder === null || d.bid === null) return { ok: false, hint: "Pick who won the bid and the bid, then who took each point." };
      const left = items(s).filter(([k]) => d.got[k] === null).map(([, lab]) => lab);
      const sc = this.score(d, s);
      const res = sc.map((v, i) => ({ text: fmt(v), cls: (v < 0 ? "neg" : "") + (i === d.bidder && v < 0 ? " set" : "") }));
      if (left.length) return { ok: false, res, hint: `Still to pick: ${left.join(", ")}. Use "Not played" if that card wasn't dealt.` };
      return { ok: true, res, hint: sc[d.bidder] < 0 ? `${s.names[d.bidder]} fell short and lose ${d.bid}.` : `${s.names[d.bidder]} made the bid.` };
    },
    ledgerHead: "Bid",
    ledgerLeft: (h, s, row) => `<span class="bidtag ${row.sc[h.bidder] >= 0 ? "made" : "set"}">${esc(s.names[h.bidder])} ${h.bid}</span>`,
    cellSub: (h, i, row) => fmt(row.sc[i]),
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("minBid", "Lowest bid", s.minBid, 'min="1"'),
    checksHTML: () => "",
    note: "Each side scores the points it took. If the bidder takes fewer than the bid, they lose the bid instead. When two sides reach the target on the same hand, the bidder wins.",
    refMeta: (s) => `${maxPts(s)} a hand`,
    ref: (s) => `<h3>Points each hand</h3>` + refTable(items(s).map(([, lab, pts]) => [lab, String(pts), {
        High: "Highest trump played", Low: "Lowest trump played (to whoever took it)", Jack: "Jack of trump", "Off-jack": "Jack of the same color", "Big joker": "", "Little joker": "", "Three of trump": "", Game: "Most points in tricks: 10s 10, A 4, K 3, Q 2, J 1" }[lab]])) +
      `<h3>Play</h3>` + refList(["Deal 6 each. Bidding goes once around.", "The bid winner leads; the suit of that first card is trump.", `First to ${s.target} wins.`]),
  };
})();
