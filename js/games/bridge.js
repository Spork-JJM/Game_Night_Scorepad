(() => {
  const { esc, fmt, R, numField, refTable, refList, GAMES } = window.SP;

  const STRAINS = [["♣", 20], ["♦", 20], ["♥", 30], ["♠", 30], ["NT", 30]];
  const sym = (x) => (x === "♥" || x === "♦" ? R(x) : x);
  const plain = (h) => `${h.level}${h.strain}${h.dbl === 2 ? "XX" : h.dbl === 1 ? "X" : ""}`;
  const label = (h) => `${h.level}${sym(h.strain)}${h.dbl === 2 ? " XX" : h.dbl === 1 ? " X" : ""}`;

  // Chicago: deal 1 nobody, deals 2 and 3 the dealer's side, deal 4 both. The first dealer comes from settings.
  const chicagoVul = (k, s) => { const d = k % 4, side = ((s.dealerFirst || 0) + k) % 2; return d === 0 ? [false, false] : d === 3 ? [true, true] : [side === 0, side === 1]; };

  // Points for one deal. Returns trick score (below the line in rubber) and bonuses.
  function score(h, vul, partBonus) {
    const per = STRAINS.find((x) => x[0] === h.strain)[1], mult = h.dbl === 2 ? 4 : h.dbl === 1 ? 2 : 1;
    const need = h.level + 6;
    if (h.tricks >= need) {
      const trick = ((h.strain === "NT" ? 40 + 30 * (h.level - 1) : per * h.level)) * mult;
      const over = h.tricks - need;
      const overPts = h.dbl ? over * (vul ? 100 : 50) * mult : over * per;
      let bonus = overPts + (h.dbl === 2 ? 100 : h.dbl === 1 ? 50 : 0);
      if (h.level === 6) bonus += vul ? 750 : 500;
      if (h.level === 7) bonus += vul ? 1500 : 1000;
      const game = trick >= 100;
      if (partBonus) bonus += game ? (vul ? 500 : 300) : 50;
      return { made: true, trick, bonus, game, total: trick + bonus, over };
    }
    const down = need - h.tricks;
    let pen = 0;
    if (!h.dbl) pen = down * (vul ? 100 : 50);
    else {
      for (let k = 1; k <= down; k++) pen += vul ? (k === 1 ? 200 : 300) : (k === 1 ? 100 : k <= 3 ? 200 : 300);
      if (h.dbl === 2) pen *= 2;
    }
    return { made: false, pen, down, total: -pen };
  }

  GAMES.bridge = {
    name: "Bridge", key: "scorepad-bridge-v1", min: 2, max: 2, defNames: ["We", "They"],
    countLabel: "Sides", refTitle: "Bridge scoring", refButton: "Scoring",
    defaults: () => ({ names: ["We", "They"], variant: "chicago", rounds: 4 }),
    variants: [
      { id: "chicago", name: "Chicago", min: 2, max: 2, defNames: ["We", "They"], aliases: ["four deal bridge", "chicago bridge", "contract bridge"],
        blurb: "4 deals with set vulnerability, each scored on its own. Good for an evening with one table.", settings: { names: ["We", "They"], rounds: 4 } },
      { id: "rubber", name: "Rubber", min: 2, max: 2, defNames: ["We", "They"], aliases: ["rubber bridge", "above and below the line"],
        blurb: "Play until one side wins 2 games. Contract points go below the line; 100 below the line makes a game.", settings: { names: ["We", "They"] } },
    ],
    example() {
      return { example: true, settings: this.defaults(), hands: [
        { decl: 0, level: 4, strain: "♠", dbl: 0, tricks: 10 },
        { decl: 1, level: 3, strain: "NT", dbl: 0, tricks: 8 },
      ] };
    },
    blank: () => ({ decl: null, level: null, strain: null, dbl: 0, tricks: null }),
    fromHand: (h) => ({ ...h }),
    rerender: ["decl", "level", "strain", "dbl", "tricks"],
    set(d, f, i, v) { d[f] = f === "strain" ? v : +v; },
    // Walk the deals once, tracking vulnerability, games and the rubber
    walk(st, extra) {
      const s = st.settings, rubber = s.variant === "rubber";
      const hands = extra ? st.hands.concat([extra]) : st.hands;
      let t = [0, 0], below = [0, 0], games = [0, 0], over = false;
      const rows = [];
      hands.forEach((h, k) => {
        const vul = rubber ? games.map((g) => g > 0) : chicagoVul(k, s);
        const r = score(h, vul[h.decl], !rubber);
        const sc = [0, 0], def = 1 - h.decl;
        let note = "";
        if (r.made) {
          sc[h.decl] = r.total;
          if (rubber) {
            below[h.decl] += r.trick;
            if (below[h.decl] >= 100) {
              games[h.decl]++; below = [0, 0]; note = "game";
              if (games[h.decl] === 2) { const b = games[def] ? 500 : 700; sc[h.decl] += b; note = `rubber +${b}`; over = true; }
            }
          } else if (r.game) note = "game";
        } else sc[def] = r.pen;
        t = t.map((v, i) => v + sc[i]);
        rows.push({ sc, t: t.slice(), r, vul, note, below: below.slice(), games: games.slice() });
      });
      return { rows, t, over, below, games, vulNext: rubber ? games.map((g) => g > 0) : chicagoVul(hands.length, s) };
    },
    run(st) {
      const s = st.settings, w = this.walk(st), rubber = s.variant === "rubber";
      const n = st.hands.length;
      const subs = rubber
        ? w.t.map((_, i) => `${w.games[i]} game${w.games[i] === 1 ? "" : "s"} · ${w.below[i]} below · ${w.vulNext[i] ? "vulnerable" : "not vulnerable"}`)
        : w.t.map((_, i) => (n >= s.rounds ? "Final" : w.vulNext[i] ? "Vulnerable next deal" : "Not vulnerable next deal"));
      const done = rubber ? w.over : n >= s.rounds;
      let winner = null;
      if (done) {
        const [a, b] = w.t;
        winner = a === b ? `Tied at ${a}` : `Winner: ${esc(s.names[a > b ? 0 : 1])} by ${Math.abs(a - b)}`;
      }
      return { rows: w.rows, t: w.t, subs, winner };
    },
    barPct(i, run, st) {
      const s = st.settings;
      if (s.variant === "rubber") { const g = run.rows.length ? run.rows[run.rows.length - 1].games[i] : 0; return g * 50; }
      return (st.hands.length / s.rounds) * 100;
    },
    handTitle(n, s, st) {
      const vul = this.walk(st).vulNext;
      const v = vul[0] && vul[1] ? "both vulnerable" : vul[0] ? `${s.names[0]} vulnerable` : vul[1] ? `${s.names[1]} vulnerable` : "nobody vulnerable";
      return s.variant === "rubber" ? `Deal ${n} · ${v}` : n > s.rounds ? "Game over" : `Deal ${n} of ${s.rounds} · ${v}`;
    },
    formHTML(d, s) {
      const seg = (f, items, cur, lab) => `<div class="field"><span class="label">${lab}</span><div class="seg" role="group" aria-label="${lab}">${
        items.map(([v, txt]) => `<button type="button" data-f="${f}" data-v="${v}" aria-pressed="${cur === v}">${txt}</button>`).join("")}</div></div>`;
      return seg("decl", s.names.map((nm, i) => [i, esc(nm)]), d.decl, "Declaring side") +
        seg("level", [1, 2, 3, 4, 5, 6, 7].map((k) => [k, String(k)]), d.level, "Contract") +
        `<div class="field"><span class="label">Suit</span><div class="seg suits" role="group" aria-label="Suit">${
          STRAINS.map(([x]) => `<button type="button" data-f="strain" data-v="${x}" aria-pressed="${d.strain === x}" aria-label="${{ "♣": "Clubs", "♦": "Diamonds", "♥": "Hearts", "♠": "Spades", NT: "No trump" }[x]}">${sym(x)}</button>`).join("")}</div></div>` +
        seg("dbl", [[0, "Not doubled"], [1, "Doubled"], [2, "Redoubled"]], d.dbl, "Doubled") +
        seg("tricks", Array.from({ length: 14 }, (_, k) => [k, String(k)]), d.tricks, "Tricks the declarer took") +
        `<div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)"><span class="h">Side</span><span class="h r">Deal</span>
          ${s.names.map((nm, i) => `<div class="who">${d.decl === i ? "<small>Declarer</small>" : ""}<span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}</div>`;
    },
    toHand: (d) => ({ hand: { decl: d.decl, level: d.level, strain: d.strain, dbl: d.dbl, tricks: d.tricks } }),
    preview(d, s, run, st) {
      if (d.decl === null) return { ok: false, hint: "Pick the declaring side, the contract, and how many tricks they took." };
      if (d.level === null || !d.strain) return { ok: false, hint: "Pick the contract level and suit." };
      if (d.tricks === null) return { ok: false, hint: `${plain(d)} needs ${d.level + 6} tricks. How many did ${s.names[d.decl]} take?` };
      const w = this.walk(st, d), row = w.rows[w.rows.length - 1];
      const res = row.sc.map((v, i) => ({ text: v ? fmt(v) : "0", cls: i === d.decl && !row.r.made ? "set" : "" }));
      const vul = row.vul[d.decl] ? "vulnerable" : "not vulnerable";
      const hint = row.r.made
        ? `${s.names[d.decl]} made ${plain(d)}${row.r.over ? ` with ${row.r.over} over` : ""} (${vul}).${row.note ? ` That's a ${row.note.replace("rubber", "rubber bonus")}.` : ""}`
        : `${s.names[d.decl]} went down ${row.r.down} (${vul}). ${s.names[1 - d.decl]} score ${row.r.pen}.`;
      return { ok: true, res, hint };
    },
    ledgerHead: "Contract",
    ledgerLeft: (h, s, row) => `<span class="bidtag ${row.r.made ? "made" : "set"}">${esc(s.names[h.decl])} ${label(h)}</span> <span class="hint">${row.r.made ? (row.r.over ? `+${row.r.over}` : "made") : `down ${row.r.down}`}${row.note ? ` · ${row.note}` : ""}</span>`,
    cellSub: (h, i, row) => (row.sc[i] ? fmt(row.sc[i]) : "·"),
    settingsHTML: (s) => (s.variant === "rubber" ? "" : numField("rounds", "Deals (4 is one round of Chicago)", s.rounds, 'min="1" step="1"')),
    checksHTML: () => "",
    note: "Pick the contract and tricks taken; the scoreboard works out trick points, overtricks, bonuses and penalties. Honors aren't counted.",
    refMeta: (s) => (s.variant === "rubber" ? "Rubber" : `${s.rounds} deals`),
    ref(s) {
      return `<h3>Each trick over 6</h3>` + refTable([["♣ " + R("♦") + " Minors", "20"], ["♠ " + R("♥") + " Majors", "30"], ["No trump", "40 first, then 30"]]) +
        `<p class="sub">Doubled contracts score twice the trick points; redoubled, four times.</p>` +
        `<h3>Bonuses</h3>` + refTable([
          ...(s.variant === "rubber" ? [["Rubber in 2 games", "700"], ["Rubber in 3 games", "500"]] : [["Game (100+ trick points)", "300", "500 vulnerable"], ["Part score", "50"]]),
          ["Small slam (6)", "500", "750 vulnerable"], ["Grand slam (7)", "1000", "1500 vulnerable"],
          ["Making a doubled contract", "50", "100 redoubled"],
          ["Overtrick, doubled", "100", "200 vulnerable, twice that redoubled"],
        ]) +
        `<h3>Going down</h3>` + refTable([
          ["Undoubled, each trick", "50", "100 vulnerable"],
          ["Doubled, not vulnerable", "100", "then 200 each for the 2nd and 3rd, 300 after"],
          ["Doubled, vulnerable", "200", "then 300 each"],
          ["Redoubled", "×2", "twice the doubled penalty"],
        ]) +
        (s.variant === "rubber" ? "" : `<h3>Chicago vulnerability</h3>` + refTable([["Deal 1", "None"], ["Deals 2 and 3", "Dealer's side"], ["Deal 4", "Both"]]) +
          `<p class="sub">Each deal is scored on its own, the way duplicate bridge does it. Set who deals first under Dealer in settings.</p>`) +
        `<h3>Play</h3>` + refList(["Partners sit across. Deal 13 each.", "The auction ends after three passes in a row.", "Declarer's partner (dummy) lays their hand face up after the opening lead."]);
    },
  };
})();
