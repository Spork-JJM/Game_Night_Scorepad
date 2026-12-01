(() => {
  const { TEAMS, int, numField, refTable, refList, makeTally, GAMES } = window.SP;
  const V = {
    classic: { target: 5000, out: 100, red3All: 800, red3n: 4,
      fields: [["natural", "Natural canastas", 500], ["mixed", "Mixed canastas", 300]],
      meld: [[0, 15], [1500, 50], [3000, 90], [Infinity, 120]] },
    samba: { target: 10000, out: 200, red3All: 1000, red3n: 6,
      fields: [["samba", "Sambas (7-card runs)", 1500], ["natural", "Natural canastas", 500], ["mixed", "Mixed canastas", 300]],
      meld: [[0, 15], [1500, 50], [3000, 90], [7000, 120], [Infinity, 150]] },
    bolivia: { target: 15000, out: 300, red3All: 1000, red3n: 6,
      fields: [["escalera", "Escaleras (7-card runs)", 2500], ["bolivia", "Bolivias (all wild)", 2500], ["natural", "Natural canastas", 500], ["mixed", "Mixed canastas", 300]],
      meld: null },
  };
  const cfg = (s) => V[s.variant] || V.classic;
  const minMeld = (v, s) => { const m = cfg(s).meld; if (!m) return null; if (v < 0) return m[0][1]; return m.find(([lim]) => v < lim)[1]; };
  GAMES.canasta = makeTally({
    name: "Canasta", key: "scorepad-canasta-v1", min: 2, max: 3, defNames: TEAMS,
    countLabel: "Teams or players", refTitle: "Canasta scoring", refButton: "Scoring",
    fieldsFor: (s) => [...cfg(s).fields.map(([k, label, mult]) => ({ k, label, mult })),
      { k: "red3", label: "Red 3s", mult: 100 }, { k: "melded", label: "Melded card points", mult: 1 }, { k: "hand", label: "Left in hand", mult: -1 }],
    checksFor: (s) => [{ k: "out", label: `Went out (+${cfg(s).out})`, pts: cfg(s).out }, ...(s.variant === "classic" || !s.variant ? [{ k: "concealed", label: "Concealed (+100 more)", pts: 100 }] : [])],
    score(p, s) {
      const c = cfg(s), r3 = int(p.red3);
      return c.fields.reduce((a, [k, , m]) => a + int(p[k]) * m, 0) + (r3 >= c.red3n ? c.red3All : r3 * 100) + int(p.melded) - int(p.hand) + (p.out ? c.out : 0) + (p.concealed ? 100 : 0);
    },
    defaults: () => ({ names: ["Us", "Them"], variant: "classic", target: 5000 }),
    variants: [
      { id: "classic", name: "Classic", title: "Canasta", aliases: ["modern american canasta", "standard canasta"], blurb: "2 decks plus jokers. First to 5,000.", settings: { names: ["Us", "Them"], target: 5000 } },
      { id: "samba", name: "Samba", aliases: ["samba canasta"], blurb: "3 decks plus jokers. Adds sambas: 7-card runs in one suit worth 1,500. First to 10,000.", settings: { names: ["Us", "Them"], target: 10000 } },
      { id: "bolivia", name: "Bolivia", aliases: ["bolivia canasta"], blurb: "Like Samba, with escaleras (runs) and bolivias (all-wild canastas) worth 2,500 each. First to 15,000.", settings: { names: ["Us", "Them"], target: 15000 } },
    ],
    example() { return { example: true, settings: this.defaults(), hands: [
      { p: [{ natural: 1, mixed: 1, red3: 1, melded: 410, hand: 0, out: true, concealed: false }, { natural: 0, mixed: 1, red3: 1, melded: 260, hand: 45, out: false, concealed: false }] }] }; },
    sub: (v, i, st) => { const s = st.settings, m = minMeld(v, s); return `${Math.max(0, s.target - v)} to go${m ? ` · needs ${m} to meld` : ""}`; },
    note: "Red 3s score 100 each, with a bonus when one side has them all. Your first meld must reach a minimum that depends on your score.",
    ref: (s) => {
      const c = cfg(s);
      return `<h3>Bonuses</h3>` + refTable([...c.fields.map(([, label, m]) => [label.replace(/s( \(|$)/, "$1"), String(m)]),
          ["Each red 3", "100", `All ${c.red3n}: ${c.red3All}`], ["Going out", String(c.out)], ...(c === V.classic ? [["Going out concealed", "+100"]] : [])]) +
        `<h3>Card values</h3>` + refTable([["Jokers", "50"], ["2s and aces", "20"], ["8 through K", "10"], ["4 through 7, black 3s", "5"]]) +
        (c.meld ? `<h3>First meld needs</h3>` + refTable(c.meld.map(([lim, need], k) => [k === 0 ? "Score below 0" : k === c.meld.length - 1 ? `${c.meld[k - 1][0].toLocaleString()} or more` : `${c.meld[k - 1][0].toLocaleString()} to ${(lim - 5).toLocaleString()}`, String(need)])) : "");
    },
  });
})();
