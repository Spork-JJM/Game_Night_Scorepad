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
    const fields = c.fields, checks = c.checks || [];
    const blankP = () => Object.fromEntries([...fields.map((f) => [f.k, ""]), ...checks.map((x) => [x.k, false])]);
    const isLow = (s) => (c.lowWinsSetting ? !!s.lowWins : !!c.lowWins);
    const scoreP = (p, s) => (c.score ? c.score(p, s)
      : fields.reduce((a, f) => a + int(p[f.k]) * f.mult, 0) + checks.reduce((a, x) => a + (p[x.k] ? x.pts : 0), 0));
    const wide = fields.length > 1 || checks.length > 0;
    const conv = (x, toNum) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "boolean" ? v : toNum ? int(v) : String(v)]));
    const G = {
      ...c,
      isLow,
      blank: (s) => ({ p: s.names.map(blankP) }),
      fromHand: (h) => ({ p: h.p.map((x) => conv(x, false)) }),
      rerender: [],
      set(d, f, i, v) { d.p[i][f] = v; },
      formHTML(d, s) {
        if (!wide) {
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
        const any = d.p.some((x) => fields.some((f) => x[f.k] !== "") || checks.some((ch) => x[ch.k]));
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

  window.SP = { $, esc, int, fmt, sum, R, store, numField, checkField, selectField, autofill, PLAYERS, TEAMS, refTable, refList, winnerText, makeTally, makeWinnerTakes, GAMES: {} };
})();
