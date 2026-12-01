// Shared helpers and scoring templates. Each game file adds itself to SP.GAMES.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const int = (v) => { const n = parseInt(v, 10); return isNaN(n) ? 0 : n; };
  const fmt = (v) => (v > 0 ? "+" + v : String(v));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const R = (s) => `<span class=r>${s}</span>`;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const numField = (key, label, v, extra = "") =>
    `<div class="field"><label class="label" for="set-${key}">${label}</label><input type="number" inputmode="numeric" id="set-${key}" data-set="${key}" data-type="int" value="${esc(v)}" ${extra}></div>`;
  const checkField = (key, label, v) =>
    `<label class="check"><input type="checkbox" id="set-${key}" data-set="${key}" data-type="bool" ${v ? "checked" : ""}> ${label}</label>`;
  const selectField = (key, label, v, opts) =>
    `<div class="field"><label class="label" for="set-${key}">${label}</label><select id="set-${key}" data-set="${key}" data-type="str">${
      opts.map(([val, text]) => `<option value="${val}" ${String(v) === String(val) ? "selected" : ""}>${text}</option>`).join("")}</select></div>`;
  // Fill the one blank box with whatever is left of the total
  function autofill(vals, total, skip) {
    const nums = vals.map((v) => (v === "" ? null : int(v)));
    const empty = nums.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
    let filled = null;
    if (!skip && empty.length === 1 && nums.length > 1) {
      filled = empty[0];
      nums[filled] = Math.max(0, total - nums.reduce((a, v) => a + (v || 0), 0));
    }
    return { nums: nums.map((v) => v || 0), filled, anyEntered: empty.length < nums.length };
  }
  const PLAYERS = Array.from({ length: 10 }, (_, i) => `Player ${i + 1}`);
  const TEAMS = ["Us", "Them", "Team 3", "Team 4"];
  const refTable = (rows) => `<table><tbody>${rows.map(([a, b, c]) =>
    `<tr><td>${a}${c ? `<span class="cards">${c}</span>` : ""}</td><td class="pts num">${b}</td></tr>`).join("")}</tbody></table>`;
  const refList = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const winnerText = (names, t, low) => {
    const best = low ? Math.min(...t) : Math.max(...t);
    const w = t.map((v, i) => (v === best ? i : -1)).filter((i) => i >= 0);
    return w.length > 1 ? `Tied at ${best}: ${esc(w.map((i) => names[i]).join(" and "))}` : `Winner: ${esc(names[w[0]])} with ${best}`;
  };

  /* Points per player each hand. Fields are multiplied and added; checkboxes add fixed points. */
  function makeTally(c) {
    const F = (s) => (c.fieldsFor ? c.fieldsFor(s) : c.fields), CH = (s) => (c.checksFor ? c.checksFor(s) : c.checks || []);
    const blankP = (s) => Object.fromEntries([...F(s).map((f) => [f.k, ""]), ...CH(s).map((x) => [x.k, false])]);
    const isLow = (s) => (c.lowWinsSetting ? !!s.lowWins : !!c.lowWins);
    const scoreP = (p, s) => (c.score ? c.score(p, s)
      : F(s).reduce((a, f) => a + int(p[f.k]) * f.mult, 0) + CH(s).reduce((a, x) => a + (p[x.k] ? x.pts : 0), 0));
    const wide = (s) => F(s).length > 1 || CH(s).length > 0;
    const conv = (x, toNum) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "boolean" ? v : toNum ? int(v) : String(v)]));
    const G = {
      ...c,
      isLow,
      blank: (s) => ({ p: s.names.map(() => blankP(s)) }),
      fromHand: (h) => ({ p: h.p.map((x) => conv(x, false)) }),
      rerender: [],
      set(d, f, i, v) { d.p[i][f] = v; },
      formHTML(d, s) {
        const fields = F(s), checks = CH(s);
        if (!wide(s)) {
          const f = fields[0];
          return `<div class="entry" style="--cols: minmax(0,1.4fr) minmax(0,1fr) minmax(0,.8fr)">
            <span class="h">Player</span><span class="h">${f.label}</span><span class="h r">Hand</span>
            ${s.names.map((nm, i) => `<div class="who"><span>${esc(nm)}</span></div>
              <input type="number" inputmode="${f.neg ? "text" : "numeric"}" id="${f.k}-${i}" data-f="${f.k}" data-i="${i}" value="${esc(d.p[i][f.k])}" placeholder="0" aria-label="${esc(nm)} ${f.label}">
              <span class="res num" id="res-${i}"></span>`).join("")}
          </div>`;
        }
        return `<div class="pblocks">${s.names.map((nm, i) => `
          <div class="pblock">
            <div class="pblock-head"><span class="who">${esc(nm)}</span><span class="res num" id="res-${i}"></span></div>
            <div class="pfields">${fields.map((f) => `<div class="field"><label class="label" for="${f.k}-${i}">${f.label}</label>
              <input type="number" inputmode="numeric" id="${f.k}-${i}" data-f="${f.k}" data-i="${i}" value="${esc(d.p[i][f.k])}" placeholder="0"></div>`).join("")}</div>
            ${checks.length ? `<div class="pchecks">${checks.map((x) => `<label class="check"><input type="checkbox" id="${x.k}-${i}" data-f="${x.k}" data-i="${i}" ${d.p[i][x.k] ? "checked" : ""}> ${x.label}</label>`).join("")}</div>` : ""}
          </div>`).join("")}</div>`;
      },
      toHand: (d) => ({ hand: { p: d.p.map((x) => conv(x, true)) } }),
      scoreP,
      run(st) {
        const s = st.settings;
        let t = s.names.map(() => 0);
        const rows = st.hands.map((h) => { const sc = h.p.map((p) => scoreP(p, s)); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
        const low = isLow(s), n = st.hands.length;
        let winner = null;
        if (c.winner) winner = c.winner(st, t, rows);
        else if (s.rounds ? n >= s.rounds : s.target > 0 && Math.max(...t) >= s.target) winner = n ? winnerText(s.names, t, low) : null;
        const subs = t.map((v, i) => (c.sub ? c.sub(v, i, st, t)
          : s.rounds ? (n >= s.rounds ? "Final" : `Round ${n + 1} of ${s.rounds}`)
          : s.target > 0 ? (s.target - v > 0 ? `${s.target - v} ${low ? "until" : "to go"}${low ? " " + s.target : ""}` : `${low ? "Hit" : "Reached"} ${s.target}`)
          : `${n} hand${n === 1 ? "" : "s"}`));
        return { rows, t, subs, winner };
      },
      preview(d, s) {
        const any = d.p.some((x) => F(s).some((f) => x[f.k] !== "") || CH(s).some((ch) => x[ch.k]));
        if (!any) return { ok: false, hint: c.hint || "Enter each player's points for this hand. Blank boxes count as 0." };
        const { hand } = G.toHand(d);
        const sc = hand.p.map((p) => scoreP(p, s));
        return { ok: true, res: sc.map((v) => ({ text: fmt(v), cls: v < 0 ? "neg" : "" })), hint: c.hint2 || "Blank boxes count as 0." };
      },
      ledgerHead: c.ledgerHead || "",
      ledgerLeft: (h, s, row, k) => (c.roundLabel ? `<span class="hint">${c.roundLabel(k + 1, s)}</span>` : ""),
      cellSub: (h, i, row) => fmt(row.sc[i]) + (c.cellExtra ? c.cellExtra(h, i) : ""),
      settingsHTML: c.settingsHTML || ((s) => numField("target", isLow(s) ? "Game ends at" : "Play to", s.target, 'min="0"')),
      checksHTML: c.checksHTML || (() => ""),
      refMeta: c.refMeta || ((s) => (s.rounds ? `${s.rounds} rounds` : s.target > 0 ? `To ${s.target}` : "")),
    };
    return G;
  }

  /* One player goes out and collects from everyone else's leftover cards. */
  function makeWinnerTakes(c) {
    const G = {
      ...c,
      blank: (s) => ({ winner: null, left: s.names.map(() => "") }),
      fromHand: (h) => ({ winner: h.winner, left: h.left.map(String) }),
      rerender: ["winner"],
      set(d, f, i, v) { if (f === "winner") d.winner = +v; else d.left[i] = v; },
      formHTML(d, s) {
        return `<div class="field"><span class="label">Who went out</span><div class="seg" role="group" aria-label="Who went out">${
          s.names.map((nm, i) => `<button type="button" data-f="winner" data-v="${i}" aria-pressed="${d.winner === i}">${esc(nm)}</button>`).join("")}</div></div>
          <div class="entry" style="--cols: minmax(0,1.4fr) minmax(0,1fr) minmax(0,.8fr)">
            <span class="h">Player</span><span class="h">${c.leftLabel}</span><span class="h r">Hand</span>
            ${s.names.map((nm, i) => `<div class="who">${d.winner === i ? "<small>Went out</small>" : ""}<span>${esc(nm)}</span></div>
              <input type="number" inputmode="numeric" id="left-${i}" data-f="left" data-i="${i}" value="${d.winner === i ? "" : esc(d.left[i])}" placeholder="${d.winner === i ? "—" : "0"}" ${d.winner === i ? "disabled" : ""} aria-label="${esc(nm)} ${c.leftLabel}">
              <span class="res num" id="res-${i}"></span>`).join("")}
          </div>`;
      },
      toHand: (d) => ({ hand: { winner: d.winner, left: d.left.map((v, i) => (i === d.winner ? 0 : int(v))) } }),
      scoreHand(h, s) {
        const sc = s.names.map(() => 0);
        sc[h.winner] = (c.bonusKey ? s[c.bonusKey] : 0) + sum(h.left) * (c.multKey ? s[c.multKey] : 1);
        return sc;
      },
      run(st) {
        const s = st.settings;
        let t = s.names.map(() => 0);
        const rows = st.hands.map((h) => { const sc = G.scoreHand(h, s); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
        const subs = t.map((v) => (s.target - v > 0 ? `${s.target - v} to go` : `Reached ${s.target}`));
        return { rows, t, subs, winner: Math.max(...t) >= s.target ? winnerText(s.names, t, false) : null };
      },
      preview(d, s) {
        if (d.winner === null) return { ok: false, hint: `Pick who went out, then enter ${c.leftLabel.toLowerCase()} for everyone else.` };
        const { hand } = G.toHand(d);
        const sc = G.scoreHand(hand, s);
        return { ok: true, res: sc.map((v) => ({ text: v ? fmt(v) : "0", cls: "" })), hint: `${s.names[d.winner]} collects ${sc[d.winner]}.` };
      },
      ledgerHead: "Out",
      ledgerLeft: (h, s) => `<span class="bidtag made">${esc(s.names[h.winner])}</span>`,
      cellSub: (h, i, row) => (row.sc[i] ? fmt(row.sc[i]) : `${h.left[i]} left`),
      settingsHTML: c.settingsHTML || ((s) => numField("target", "Play to", s.target, 'min="1"')),
      checksHTML: () => "",
      refMeta: (s) => `To ${s.target}`,
    };
    return G;
  }


  /* Count who won (or lost) each round. With letters set, each loss adds a letter and spelling the word knocks you out. */
  function makeCounter(c) {
    const L = (s) => !!c.letters || (c.modeFor ? c.modeFor(s) : c.mode) === "losses";
    const G = {
      ...c,
      isLow: (s) => L(s),
      handTitle: (n) => `Round ${n}`,
      blank: () => ({ who: null }),
      fromHand: (h) => ({ who: h.who }),
      rerender: ["who"],
      set(d, f, i, v) { d.who = +v; },
      word: (s) => (c.letters ? (s.word || c.letters).toUpperCase().replace(/[^A-Z]/g, "") : ""),
      limit(s) { return c.letters ? G.word(s).length : s.target; },
      formHTML(d, s, st) {
        const out = G.outList(st), losses = L(s);
        return `<div class="field"><span class="label">${losses ? "Who lost this round" : "Who won this round"}</span><div class="seg" role="group" aria-label="${losses ? "Loser" : "Winner"}">${
          s.names.map((nm, i) => `<button type="button" data-f="who" data-v="${i}" aria-pressed="${d.who === i}" ${out[i] ? "disabled" : ""}>${esc(nm)}${out[i] ? " (out)" : ""}</button>`).join("")}</div></div>`;
      },
      toHand: (d) => ({ hand: { who: d.who } }),
      counts: (st) => { const n = st.settings.names.map(() => 0); st.hands.forEach((h) => n[h.who]++); return n; },
      outList(st) { const lim = G.limit(st.settings), n = G.counts(st); return n.map((v) => L(st.settings) && lim > 0 && v >= lim); },
      run(st) {
        const s = st.settings, lim = G.limit(s), losses = L(s);
        let t = s.names.map(() => 0);
        const rows = st.hands.map((h) => { const sc = s.names.map((_, i) => (i === h.who ? 1 : 0)); t = t.map((v, i) => v + sc[i]); return { sc, t: t.slice() }; });
        const word = G.word(s);
        const subs = t.map((v) => (c.letters ? (v ? `${word.slice(0, v).split("").join(" ")}${v >= lim ? " · out" : ""}` : "No letters")
          : losses ? (lim > 0 ? (v >= lim ? "Out" : `${lim - v} more and out`) : `${v} loss${v === 1 ? "" : "es"}`)
          : lim > 0 ? (v >= lim ? `Reached ${lim}` : `${lim - v} more to win`) : `${v} win${v === 1 ? "" : "s"}`));
        let winner = null;
        if (losses && lim > 0) {
          const alive = t.map((v, i) => (v < lim ? i : -1)).filter((i) => i >= 0);
          if (alive.length === 1 && s.names.length > 1) winner = `Winner: ${esc(s.names[alive[0]])}, the last one in`;
          else if (c.firstOut && alive.length < s.names.length) { const o = t.findIndex((v) => v >= lim); winner = `${esc(s.names[o])} ${c.firstOut}`; }
        } else if (!losses && lim > 0 && Math.max(...t) >= lim) winner = winnerText(s.names, t, false);
        return { rows, t, subs, winner };
      },
      barPct: (i, run, st) => { const lim = G.limit(st.settings); return lim > 0 ? Math.min(100, (run.t[i] / lim) * 100) : 0; },
      preview(d, s) {
        const losses = L(s);
        if (d.who === null) return { ok: false, hint: c.hint || (losses ? "Tap who lost this round." : "Tap who won this round.") };
        return { ok: true, res: s.names.map((_, i) => ({ text: i === d.who ? (c.letters ? "+1 letter" : "+1") : "", cls: "" })), hint: `${s.names[d.who]} ${losses ? (c.letters ? "takes a letter." : "takes the loss.") : "takes the round."}` };
      },
      ledgerHead: "Round",
      ledgerLeft: (h, s) => `<span class="bidtag ${L(s) ? "set" : "made"}">${esc(s.names[h.who])}</span> <span class="hint">${L(s) ? (c.letters ? "took a letter" : "lost") : "won"}</span>`,
      cellSub: (h, i, row, s) => (row.sc[i] ? "+1" : "·"),
      settingsHTML: c.settingsHTML || ((s) => (c.letters ? "" : numField("target", L(s) ? "Out after this many losses (0 = never)" : "Wins needed (0 = no limit)", s.target, 'min="0"'))),
      checksHTML: () => "",
      refMeta: (s) => (c.letters ? G.word(s) : G.limit(s) > 0 ? `${L(s) ? "Out at" : "First to"} ${G.limit(s)}` : ""),
    };
    return G;
  }

  /* Everyone starts with lives; each round some players lose one or two. Last one with lives left wins. */
  function makeLives(c) {
    const G = {
      ...c,
      handTitle: (n) => `Round ${n}`,
      blank: (s) => ({ lost: s.names.map(() => 0) }),
      fromHand: (h) => ({ lost: h.lost.slice() }),
      rerender: ["lost", "allBut"],
      set(d, f, i, v) { if (f === "allBut") d.lost = d.lost.map((_, j) => (j === +v ? 0 : 1)); else d.lost[i] = d.lost[i] === +v ? 0 : +v; },
      left(st, upto) { const s = st.settings; const n = s.names.map(() => s.lives); st.hands.slice(0, upto).forEach((h) => h.lost.forEach((x, i) => { n[i] -= x; })); return n; },
      formHTML(d, s, st) {
        const left = G.left(st);
        return `<div class="entry" style="--cols: minmax(0,1.2fr) minmax(0,1.6fr) minmax(0,.7fr)">
          <span class="h">Player</span><span class="h">Lives lost</span><span class="h r">Left</span>
          ${s.names.map((nm, i) => `<div class="who"><span>${esc(nm)}</span></div>
            <div class="seg">${left[i] <= 0 ? `<span class="hint">Out</span>` : [1, 2].map((k) => `<button type="button" data-f="lost" data-i="${i}" data-v="${k}" aria-pressed="${d.lost[i] === k}" aria-label="${esc(nm)} loses ${k}">−${k}</button>`).join("")}</div>
            <span class="res num" id="res-${i}"></span>`).join("")}
        </div>${c.extraForm ? c.extraForm(d, s, st) : ""}`;
      },
      toHand: (d) => ({ hand: { lost: d.lost.slice() } }),
      run(st) {
        const s = st.settings;
        let t = s.names.map(() => s.lives);
        const rows = st.hands.map((h) => { const sc = h.lost.map((x) => -x); t = t.map((v, i) => Math.max(0, v + sc[i])); return { sc, t: t.slice() }; });
        const subs = t.map((v) => (v <= 0 ? "Out" : `${v} ${v === 1 ? "life" : "lives"} left`));
        const alive = t.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0);
        const winner = st.hands.length && alive.length === 1 ? `Winner: ${esc(s.names[alive[0]])}, the last one standing` : st.hands.length && !alive.length ? "Everyone is out. Play again!" : null;
        return { rows, t, subs, winner };
      },
      barPct: (i, run, st) => (run.t[i] / st.settings.lives) * 100,
      preview(d, s, run, st) {
        const any = d.lost.some((x) => x > 0);
        if (!any) return { ok: false, hint: c.hint || "Tap −1 next to each player who loses a life this round." };
        const left = G.left(st);
        return { ok: true, res: d.lost.map((x, i) => ({ text: x ? String(Math.max(0, left[i] - x)) : "", cls: x && left[i] - x <= 0 ? "neg" : "" })),
          hint: d.lost.map((x, i) => (x && left[i] - x <= 0 ? `${s.names[i]} is out.` : "")).filter(Boolean).join(" ") || "Numbers show lives left after this round." };
      },
      ledgerHead: "",
      ledgerLeft: () => "",
      cellSub: (h, i, row) => (h.lost[i] ? `−${h.lost[i]}` : "·"),
      settingsHTML: c.settingsHTML || ((s) => numField("lives", "Lives each", s.lives, 'min="1" max="20"')),
      checksHTML: () => "",
      refMeta: (s) => `${s.lives} lives`,
    };
    return G;
  }

  window.SP = { $, esc, int, fmt, sum, R, store, numField, checkField, selectField, autofill, PLAYERS, TEAMS, refTable, refList, winnerText, makeTally, makeWinnerTakes, makeCounter, makeLives, GAMES: {} };
})();
