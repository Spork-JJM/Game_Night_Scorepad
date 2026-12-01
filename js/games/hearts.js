(() => {
  const { $, esc, int, fmt, R, numField, checkField, autofill, sum, GAMES } = window.SP;
  /* ---------------- Hearts ---------------- */
  const passFor = (n, s) => {
    const cycle = s.names.length === 4 ? ["left", "right", "across", "hold"] : ["left", "right", "hold"];
    return cycle[(n - 1) % cycle.length];
  };
  const passText = (p) => (p === "hold" ? "no pass" : "pass " + p);
  GAMES.hearts = {
    name: "Hearts", key: "scorepad-hearts-v1", min: 3, max: 6, defNames: ["Player 1", "Player 2", "Player 3", "Player 4", "Player 5", "Player 6"],
    countLabel: "Players", refTitle: "Hearts scoring", refButton: "Scoring", lowWins: true,
    defaults: () => ({ names: ["Player 1", "Player 2", "Player 3", "Player 4"], target: 100, moonMode: "add", jackDiamonds: false }),
    variants: [
      { id: "standard", name: "Standard", title: "Hearts", aliases: ["classic hearts"], blurb: "Hearts are 1 each, the queen of spades 13. Game ends at 100; lowest score wins.",
        settings: { names: ["Player 1", "Player 2", "Player 3", "Player 4"], target: 100, jackDiamonds: false } },
      { id: "omnibus", name: "Omnibus", title: "Omnibus Hearts", aliases: ["omnibus hearts", "jack of diamonds hearts", "spot hearts"], blurb: "Same as standard, but whoever takes the jack of diamonds takes 10 off their score.",
        settings: { names: ["Player 1", "Player 2", "Player 3", "Player 4"], target: 100, jackDiamonds: true } },
      { id: "quick", name: "Quick game", title: "Hearts (quick game)", aliases: ["hearts to 50"], blurb: "Standard rules, but the game ends at 50. About half as long.",
        settings: { names: ["Player 1", "Player 2", "Player 3", "Player 4"], target: 50, jackDiamonds: false } },
    ],
    migrate(st) { if (!st.settings.variant) st.settings.variant = st.settings.jackDiamonds ? "omnibus" : "standard"; },
    example() {
      return { example: true, settings: { ...this.defaults(), names: ["Alex", "Sam", "Jordan", "Riley"] }, hands: [
        { pts: [3, 13, 6, 4], moon: null, jd: null },
        { pts: [0, 0, 0, 0], moon: 2, jd: null },
        { pts: [0, 5, 18, 3], moon: null, jd: null },
      ] };
    },
    blank: (s) => ({ pts: s.names.map(() => ""), moon: null, jd: null }),
    fromHand: (h) => ({ pts: h.moon !== null ? h.pts.map(() => "") : h.pts.map(String), moon: h.moon, jd: h.jd }),
    rerender: ["moon"],
    set(d, f, i, v) { if (f === "moon" || f === "jd") d[f] = v === "" ? null : int(v); else d.pts[i] = v; },
    handTitle: (n, s) => `Hand ${n} · ${passText(passFor(n, s))}`,
    formHTML(d, s) {
      const opts = (sel) => `<option value="">Nobody</option>` + s.names.map((nm, i) => `<option value="${i}" ${sel === i ? "selected" : ""}>${esc(nm)}</option>`).join("");
      return `<div class="entry" style="--cols: minmax(0,1.4fr) minmax(0,1fr) minmax(0,.8fr)">
        <span class="h">Player</span><span class="h">Points taken</span><span class="h r">Hand</span>
        ${s.names.map((nm, i) => `
          <div class="who"><span>${esc(nm)}</span></div>
          <input type="number" inputmode="numeric" id="pts-${i}" data-f="pts" data-i="${i}" value="${esc(d.pts[i])}" placeholder="0" ${d.moon !== null ? "disabled" : ""} aria-label="${esc(nm)} points">
          <span class="res num" id="res-${i}"></span>`).join("")}
      </div>
      <div class="row">
        <div class="field"><label class="label" for="moon">Shot the moon</label><select id="moon" data-f="moon">${opts(d.moon)}</select></div>
        ${s.jackDiamonds ? `<div class="field"><label class="label" for="jd">Took the J♦</label><select id="jd" data-f="jd">${opts(d.jd)}</select></div>` : ""}
      </div>`;
    },
    toHand(d) {
      if (d.moon !== null) return { hand: { pts: d.pts.map(() => 0), moon: d.moon, jd: d.jd }, filled: null, anyEntered: true };
      const { nums, filled, anyEntered } = autofill(d.pts, 26, false);
      return { hand: { pts: nums, moon: null, jd: d.jd }, filled, anyEntered };
    },
    scoreHand(h, s) {
      const sc = h.moon !== null
        ? s.names.map((_, i) => (s.moonMode === "subtract" ? (i === h.moon ? -26 : 0) : (i === h.moon ? 0 : 26)))
        : h.pts.slice();
      if (h.jd !== null && h.jd !== undefined && s.jackDiamonds) sc[h.jd] -= 10;
      return sc;
    },
    run(st) {
      const s = st.settings;
      let t = s.names.map(() => 0);
      const rows = st.hands.map((h) => { const sc = this.scoreHand(h, s); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
      const subs = t.map((v) => (v >= s.target ? `Hit ${s.target}` : `${s.target - v} until ${s.target}`));
      let winner = null;
      if (Math.max(...t) >= s.target) {
        const low = Math.min(...t), w = t.map((v, i) => (v === low ? i : -1)).filter((i) => i >= 0);
        winner = w.length > 1 ? `Tied for low at ${low}: ${esc(w.map((i) => s.names[i]).join(" and "))}` : `Winner: ${esc(s.names[w[0]])} with ${low}`;
      }
      return { rows, t, subs, winner };
    },
    preview(d, s) {
      const { hand, filled, anyEntered } = this.toHand(d, s);
      const ph = {};
      s.names.forEach((_, i) => { ph["pts-" + i] = filled === i ? String(hand.pts[i]) : "0"; });
      if (!anyEntered) return { ok: false, ph, hint: "Enter the points each player took: 1 per heart, 13 for the queen of spades. Leave one blank and it fills in from 26." };
      const sc = this.scoreHand(hand, s);
      const res = sc.map((v) => ({ text: fmt(v), cls: v < 0 ? "neg" : "" }));
      if (hand.moon !== null) {
        const nm = s.names[hand.moon];
        return { ok: true, ph, res, hint: s.moonMode === "subtract" ? `${nm} shot the moon and takes 26 off their score.` : `${nm} shot the moon. Everyone else takes 26.` };
      }
      const total = sum(hand.pts);
      if (filled !== null) return { ok: true, ph, res, hint: `${s.names[filled]} filled in with ${hand.pts[filled]} (the rest of 26).` };
      const ready = d.pts.every((v) => v !== "");
      if (ready && total !== 26) return { ok: true, ph, res, warn: true, hint: `Points add up to ${total}, not 26.` };
      return { ok: ready, ph, res, hint: ready ? "Points add up to 26." : "Enter points for each player." };
    },
    ledgerHead: "Hand",
    ledgerLeft: (h, s, row, k) => (h.moon !== null ? `<span class="bidtag made">${esc(s.names[h.moon])}</span> <span class="hint">shot the moon</span>` : `<span class="hint">${passText(passFor(k + 1, s))}</span>`),
    cellSub: (h, i, row) => `${fmt(row.sc[i])}${h.jd === i ? " · J♦" : ""}`,
    settingsHTML: (s) => numField("target", "Game ends at", s.target, 'min="1"') +
      `<div class="field"><label class="label" for="set-moonMode">Shooting the moon</label><select id="set-moonMode" data-set="moonMode" data-type="str">
        <option value="add" ${s.moonMode === "add" ? "selected" : ""}>Everyone else takes 26</option>
        <option value="subtract" ${s.moonMode === "subtract" ? "selected" : ""}>Shooter takes 26 off</option></select></div>`,
    checksHTML: (s) => checkField("jackDiamonds", "Jack of diamonds is worth −10", s.jackDiamonds),
    note: "The game ends when anyone reaches the target. Lowest score wins.",
    refMeta: (s) => `To ${s.target}`,
    ref(s, st) {
      const cycle = s.names.length === 4 ? ["left", "right", "across", "hold"] : ["left", "right", "hold"];
      const now = passFor(st.hands.length + 1, s);
      return `<h3>Point cards</h3><table><tbody>
          <tr><td>Each heart<span class="cards">${R("♥")} 2 through A, 13 cards</span></td><td class="pts num">1</td></tr>
          <tr><td>Queen of spades<span class="cards">Q♠</span></td><td class="pts num">13</td></tr>
          ${s.jackDiamonds ? `<tr><td>Jack of diamonds<span class="cards">J${R("♦")}</span></td><td class="pts num">−10</td></tr>` : ""}
          <tr><td>Total each hand</td><td class="pts num">26</td></tr>
        </tbody></table>
        <h3>Shooting the moon</h3><ul>
          <li>Take all 13 hearts and the Q♠ in one hand.</li>
          <li>${s.moonMode === "subtract" ? "You take 26 off your score instead." : "You score 0 and everyone else takes 26."}</li>
        </ul>
        <h3>Passing order</h3><table><tbody>${cycle.map((p, k) => `<tr class="${p === now ? "now" : ""}"><td>Hand ${k + 1}, ${k + 1 + cycle.length}, …</td><td class="pts">${p === "hold" ? "No pass" : "3 " + p}</td></tr>`).join("")}</tbody></table>
        <h3>Play</h3><ul>
          <li>The 2♣ leads the first trick.</li>
          <li>No points on the first trick.</li>
          <li>Don't lead hearts until one has been played.</li>
          <li>Game ends when someone reaches ${s.target}. Lowest score wins.</li>
        </ul>`;
    },
  };

})();
