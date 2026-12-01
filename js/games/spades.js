(() => {
  const { $, esc, int, fmt, R, numField, checkField, autofill, sum, GAMES } = window.SP;
  /* ---------------- Spades ---------------- */
  const NIL = ["", "nil", "blind nil"];
  GAMES.spades = {
    name: "Spades", key: "scorepad-spades-v1", min: 2, max: 4, defNames: ["Us", "Them", "Player 3", "Player 4"],
    countLabel: "Teams or players", refTitle: "Spades scoring", refButton: "Scoring",
    defaults: () => ({ names: ["Us", "Them"], target: 500, loseAt: -200, bagLimit: 10, bagPenalty: 100, nilValue: 100 }),
    variants: [
      { id: "partners", name: "Partners", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["partnership spades", "4 player spades"],
        blurb: "4 players in 2 teams. Enter each team's combined bid; a partner who bids nil goes in the nil box.",
        settings: { names: ["Us", "Them"] } },
      { id: "cutthroat", name: "Cutthroat", min: 3, max: 4, defNames: ["Player 1", "Player 2", "Player 3", "Player 4"], aliases: ["3 player spades", "individual spades"],
        blurb: "Everyone plays for themselves. With 3 players, take out the 2 of clubs and deal 17 each.",
        settings: { names: ["Player 1", "Player 2", "Player 3"] } },
      { id: "twohand", name: "Two-handed", min: 2, max: 2, defNames: ["Player 1", "Player 2"], aliases: ["2 player spades", "two player spades"],
        blurb: "2 players draw their hands: keep or discard the top card, take the next. 13 tricks.",
        settings: { names: ["Player 1", "Player 2"], target: 300 } },
      { id: "suicide", name: "Suicide", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["suicide spades"],
        blurb: "Partners, but on every team one player must bid nil and the other must bid at least 4.",
        settings: { names: ["Us", "Them"], rule: "suicide" } },
    ],
    migrate(st) { if (!st.settings.variant) st.settings.variant = st.settings.names.length > 2 ? "cutthroat" : "partners"; },
    example() {
      return { example: true, settings: this.defaults(), hands: [
        { bid: [4, 5], tricks: [6, 7], nil: [0, 0], nilTricks: [0, 0] },
        { bid: [3, 6], tricks: [3, 10], nil: [1, 0], nilTricks: [0, 0] },
        { bid: [5, 4], tricks: [4, 9], nil: [0, 0], nilTricks: [0, 0] },
      ] };
    },
    totalTricks: (s) => (s.names.length === 3 ? 17 : 13),
    blank: (s) => ({ bid: s.names.map(() => ""), tricks: s.names.map(() => ""), nil: s.names.map(() => 0), nilTricks: s.names.map(() => "") }),
    fromHand: (h) => ({ bid: h.bid.map(String), tricks: h.tricks.map(String), nil: h.nil.slice(), nilTricks: h.nilTricks.map(String) }),
    rerender: ["nil"],
    set(d, f, i, v) { if (f === "nil") d.nil[i] = int(v); else d[f][i] = v; },
    formHTML(d, s) {
      return `<div class="entry" style="--cols: minmax(0,1.5fr) minmax(0,.9fr) minmax(0,.9fr) minmax(0,.9fr)">
        <span class="h">Side</span><span class="h">Bid</span><span class="h">Tricks</span><span class="h r">Hand</span>
        ${s.names.map((nm, i) => `
          <div class="who"><span>${esc(nm)}</span>
            <select data-f="nil" data-i="${i}" aria-label="${esc(nm)} nil bid">
              ${["No nil", "Nil", "Blind nil"].map((o, k) => `<option value="${k}" ${d.nil[i] === k ? "selected" : ""}>${o}</option>`).join("")}
            </select></div>
          <input type="number" inputmode="numeric" id="bid-${i}" data-f="bid" data-i="${i}" value="${esc(d.bid[i])}" placeholder="0" aria-label="${esc(nm)} bid">
          <input type="number" inputmode="numeric" id="tricks-${i}" data-f="tricks" data-i="${i}" value="${esc(d.tricks[i])}" placeholder="0" aria-label="${esc(nm)} tricks">
          <span class="res num" id="res-${i}"></span>
          ${d.nil[i] ? `<div class="nilrow"><label for="nt-${i}">${NIL[d.nil[i]][0].toUpperCase() + NIL[d.nil[i]].slice(1)} player took</label>
            <input type="number" inputmode="numeric" id="nt-${i}" data-f="nilTricks" data-i="${i}" value="${esc(d.nilTricks[i])}" placeholder="0"><span>tricks</span></div>` : ""}`).join("")}
      </div>`;
    },
    toHand(d, s) {
      const { nums, filled, anyEntered } = autofill(d.tricks, this.totalTricks(s), false);
      return { hand: { bid: d.bid.map(int), tricks: nums, nil: d.nil.slice(), nilTricks: d.nilTricks.map((v, i) => Math.min(int(v), nums[i])) }, filled, anyEntered };
    },
    side(h, i, s) {
      const bid = h.bid[i], tr = h.tricks[i], nil = h.nil[i], nt = nil ? h.nilTricks[i] : 0;
      const contract = tr - nt;
      let pts = 0, bags = 0, made = null, nilMade = null;
      if (bid > 0) { made = contract >= bid; if (made) { pts = 10 * bid; bags = contract - bid; } else pts = -10 * bid; }
      else bags = contract;
      if (nil) { nilMade = nt === 0; const v = s.nilValue * (nil === 2 ? 2 : 1); pts += nilMade ? v : -v; bags += nt; }
      return { pts: pts + bags, bags, made, nilMade };
    },
    step(h, s, bagsIn) {
      const bags = bagsIn.slice();
      const parts = s.names.map((_, i) => {
        const p = this.side(h, i, s);
        bags[i] += p.bags; p.pen = 0;
        while (s.bagLimit > 0 && bags[i] >= s.bagLimit) { bags[i] -= s.bagLimit; p.pen -= s.bagPenalty; }
        return p;
      });
      return { parts, sc: parts.map((p) => p.pts + p.pen), bags };
    },
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0), bags = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const r = this.step(h, s, bags); bags = r.bags; t = t.map((v, i) => v + r.sc[i]); return { sc: r.sc, parts: r.parts, t: t.slice() }; });
      const subs = t.map((v, i) => `${s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`} · ${bags[i]} bag${bags[i] === 1 ? "" : "s"}`);
      let winner = null;
      const top = Math.max(...t), leaders = t.map((v, i) => (v === top ? i : -1)).filter((i) => i >= 0);
      if (top >= s.target) {
        winner = leaders.length > 1 ? `Tied at ${top}. Play another hand.` : `Winner: ${esc(s.names[leaders[0]])} with ${top}`;
      } else if (s.loseAt < 0 && st.hands.length) {
        const out = t.map((v, i) => (v <= s.loseAt ? i : -1)).filter((i) => i >= 0);
        if (out.length && out.length < t.length && leaders.length === 1)
          winner = `${esc(out.map((i) => s.names[i]).join(" and "))} fell to ${s.loseAt}. Winner: ${esc(s.names[leaders[0]])} with ${top}`;
      }
      return { rows, t, subs, winner, bags };
    },
    preview(d, s, run) {
      const total = this.totalTricks(s);
      const { hand, filled, anyEntered } = this.toHand(d, s);
      const ph = {};
      s.names.forEach((_, i) => { ph["tricks-" + i] = filled === i ? String(hand.tricks[i]) : "0"; });
      const ready = filled !== null || d.tricks.every((v) => v !== "");
      const bad = s.rule === "suicide" ? s.names.filter((_, i) => d.bid[i] !== "" && (!d.nil[i] || int(d.bid[i]) < 4)) : [];
      const suicide = bad.length ? `Suicide rule: ${bad.join(" and ")} need${bad.length === 1 ? "s" : ""} one nil bidder and a partner bid of 4 or more.` : "";
      if (!anyEntered && suicide) return { ok: false, ph, hint: suicide, warn: true };
      if (!anyEntered) return { ok: false, ph, hint: `Enter each side's bid and tricks taken. Leave one side's tricks blank and it fills in from ${total}.` };
      const r = this.step(hand, s, run.bags);
      const res = r.sc.map((v, i) => ({ text: fmt(v), cls: (v < 0 ? "neg" : "") + (r.parts[i].made === false ? " set" : "") }));
      let hint = "", warn = false;
      const tsum = sum(hand.tricks);
      if (filled !== null) hint = `${s.names[filled]} filled in with ${hand.tricks[filled]} (the rest of ${total}). `;
      else if (ready && tsum !== total) { hint = `Tricks add up to ${tsum}, not ${total}. `; warn = true; }
      const pens = r.parts.map((p, i) => (p.pen ? `${s.names[i]} hit ${s.bagLimit} bags (${p.pen}).` : "")).filter(Boolean);
      hint += pens.join(" ") || (s.names.length === 2 && s.variant !== "twohand" ? "A side's bid is the partners' bids added together, leaving out a nil bidder." : "");
      if (suicide) { hint += " " + suicide; warn = true; }
      return { ok: ready, ph, res, hint, warn };
    },
    ledgerHead: "Bids",
    ledgerLeft: (h) => `<span class="num">${h.bid.join(" – ")}</span>`,
    cellSub(h, i, row) {
      const p = row.parts[i];
      return `${fmt(row.sc[i])} · ${h.tricks[i]}/${h.bid[i]}${h.nil[i] ? ` · ${NIL[h.nil[i]]} ${p.nilMade ? "✓" : "✗"}` : ""}${p.pen ? ` · bags ${p.pen}` : ""}`;
    },
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"') + numField("loseAt", "Lose at (0 = off)", s.loseAt) +
      numField("bagLimit", "Bags before penalty", s.bagLimit, 'min="0"') + numField("bagPenalty", "Bag penalty", s.bagPenalty, 'min="0"') +
      numField("nilValue", "Nil is worth", s.nilValue, 'min="0"'),
    checksHTML: () => "",
    note: "Make your bid: 10 per trick bid, plus 1 per extra trick (a bag). Miss it: lose 10 per trick bid. Blind nil is worth double a nil. With 3 players there are 17 tricks; otherwise 13.",
    onSetting(s, key) { if (key === "loseAt" && s.loseAt > 0) s.loseAt = -s.loseAt; },
    refMeta: (s) => `To ${s.target}`,
    ref(s) {
      const rows = [
        ["Make your bid", "10 × bid", "Each extra trick is a bag, worth 1"],
        ["Miss your bid (set)", "−10 × bid", ""],
        ["Nil made", `+${s.nilValue}`, "Bid no tricks and take none"],
        ["Nil missed", `−${s.nilValue}`, "Those tricks count as bags"],
        ["Blind nil", `±${s.nilValue * 2}`, "Bid before looking at your cards"],
      ];
      if (s.bagLimit > 0) rows.push([`Every ${s.bagLimit} bags`, `−${s.bagPenalty}`, "Bags carry over between hands"]);
      return `<h3>Scoring</h3><table><tbody>${rows.map(([a, b, c]) => `<tr><td>${a}${c ? `<span class="cards">${c}</span>` : ""}</td><td class="pts num">${b}</td></tr>`).join("")}</tbody></table>
        <h3>Example</h3><table><tbody>
          <tr><td>Bid 5, take 7<span class="cards">50 + 2 bags</span></td><td class="pts num">52</td></tr>
          <tr><td>Bid 5, take 4<span class="cards">Set</span></td><td class="pts num">−50</td></tr>
        </tbody></table>
        <h3>Play</h3><ul>
          <li>Spades are always trump. Ace is high.</li>
          <li>Follow suit if you can. If you can't, play anything.</li>
          <li>Don't lead spades until one has been played, unless spades are all you have.</li>
          <li>Game ends at ${s.target}${s.loseAt < 0 ? `, or when a side falls to ${s.loseAt}` : ""}.</li>
        </ul>`;
    },
  };

})();
