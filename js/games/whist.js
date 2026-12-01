(() => {
  const { esc, fmt, numField, checkField, refTable, refList, GAMES } = window.SP;
  // Partnership whist: the side taking more than 6 tricks scores 1 per extra trick, plus honors if counted
  GAMES.whist = {
    name: "Whist", key: "scorepad-whist-v1", min: 2, max: 2, defNames: ["Us", "Them"],
    countLabel: "Teams", refTitle: "Whist scoring", refButton: "Scoring",
    defaults: () => ({ names: ["Us", "Them"], variant: "short", target: 5, honors: true }),
    variants: [
      { id: "short", name: "Short whist", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["english whist"],
        blurb: "Partners, first team to 5. Honors count.", settings: { names: ["Us", "Them"], target: 5, honors: true } },
      { id: "long", name: "Long whist", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["classic whist"],
        blurb: "Partners, first team to 10. Honors count.", settings: { names: ["Us", "Them"], target: 10, honors: true } },
      { id: "american", name: "American", title: "American Whist", min: 2, max: 2, defNames: ["Us", "Them"], aliases: ["american whist"],
        blurb: "Partners, first team to 7. Only tricks count, no honors.", settings: { names: ["Us", "Them"], target: 7, honors: false } },
    ],
    example() { return { example: true, settings: this.defaults(), hands: [{ tricks: 8, hon: "" }, { tricks: 5, hon: "1:2" }] }; },
    blank: () => ({ tricks: null, hon: "" }),
    fromHand: (h) => ({ ...h }),
    rerender: ["tricks", "hon"],
    set(d, f, i, v) { if (f === "tricks") d.tricks = +v; else d.hon = d.hon === v ? "" : v; },
    formHTML(d, s) {
      const seg = (f, items, cur, lab) => `<div class="field"><span class="label">${lab}</span><div class="seg" role="group" aria-label="${lab}">${
        items.map(([v, txt]) => `<button type="button" data-f="${f}" data-v="${v}" aria-pressed="${cur === v}">${txt}</button>`).join("")}</div></div>`;
      return seg("tricks", Array.from({ length: 14 }, (_, k) => [k, String(k)]), d.tricks, `Tricks ${esc(s.names[0])} took`) +
        (s.honors ? seg("hon", [0, 1].flatMap((i) => [[`${i}:2`, `${esc(s.names[i])} 3 honors`], [`${i}:4`, `${esc(s.names[i])} all 4`]]), d.hon, "Honors (A K Q J of trump), optional") : "") +
        `<div class="entry" style="--cols: minmax(0,1fr) minmax(0,1fr)"><span class="h">Team</span><span class="h r">Hand</span>
          ${s.names.map((nm, i) => `<div class="who"><span>${esc(nm)}</span></div><span class="res num" id="res-${i}"></span>`).join("")}</div>`;
    },
    toHand: (d) => ({ hand: { tricks: d.tricks, hon: d.hon } }),
    score(h, s) {
      const sc = [Math.max(0, h.tricks - 6), Math.max(0, 7 - h.tricks)];
      if (s.honors && h.hon) { const [i, p] = h.hon.split(":").map(Number); sc[i] += p; }
      return sc;
    },
    run(st) {
      const s = st.settings;
      let t = [0, 0];
      const rows = st.hands.map((h) => { const sc = this.score(h, s); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
      const subs = t.map((v) => (s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`));
      const w = t.findIndex((v) => v >= s.target);
      return { rows, t, subs, winner: w >= 0 ? `Winner: ${esc(s.names[w])} with ${t[w]}` : null };
    },
    preview(d, s) {
      if (d.tricks === null) return { ok: false, hint: `Tap how many of the 13 tricks ${s.names[0]} took. ${s.names[1]} took the rest.` };
      const sc = this.score(d, s);
      return { ok: true, res: sc.map((v) => ({ text: v ? fmt(v) : "0", cls: "" })), hint: `${s.names[1]} took ${13 - d.tricks}.` };
    },
    ledgerHead: "Tricks",
    ledgerLeft: (h, s) => `<span class="num">${h.tricks}–${13 - h.tricks}</span>${h.hon ? ` <span class="hint">honors ${esc(s.names[+h.hon[0]])}</span>` : ""}`,
    cellSub: (h, i, row) => (row.sc[i] ? fmt(row.sc[i]) : "·"),
    settingsHTML: (s) => numField("target", "Play to", s.target, 'min="1"'),
    checksHTML: (s) => checkField("honors", "Count honors", s.honors),
    note: "The team that takes more than 6 tricks scores 1 point for each trick over 6.",
    refMeta: (s) => `To ${s.target}`,
    ref: (s) => `<h3>Scoring</h3>` + refTable([["Each trick over 6", "1"], ...(s.honors ? [["Holding 3 of A K Q J of trump", "2"], ["Holding all 4", "4"]] : [])]) +
      `<h3>Play</h3>` + refList(["Partners sit across. Deal 13 each; the last card dealt is turned up for trump.", "Follow suit if you can. Highest trump wins, otherwise highest card of the suit led.", `First team to ${s.target} wins.`]),
  };
})();
