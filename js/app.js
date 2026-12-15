// Page engine: the game picker home screen and the shared scoreboard for every game.
(() => {
  const { $, esc, store, GAMES } = window.SP;

  // Picker order, groups and blurbs
  const GROUPS = [
    { title: "Bidding and tricks", games: [
      ["pinochle", "♦", true, "2–4 teams", "Bids, meld and counters"],
      ["spades", "♠", false, "2–4 sides", "Bids, nil and bags", "nil, blind nil, bags, sandbags"],
      ["euchre", "♣", false, "2–3 sides", "Called trump, marches and loners", "bowers, loner, hasenpfeffer, bid euchre, railroad euchre, british euchre"],
      ["hearts", "♥", true, "3–6 players", "Avoid points, shoot the moon", "black lady, black maria, shoot the moon, queen of spades"],
      ["ohhell", "7", false, "3–7 players", "Bid exactly the tricks you take", "oh heck, oh pshaw, up and down the river, blackout, bust, nomination whist, contract whist, estimation"],
      ["bridge", "B", false, "2 sides", "Contracts, Chicago or rubber"],
      ["fivehundred", "500", false, "2 teams", "Bid chart, misère and slams", "five hundred, avondale, misere"],
      ["rook", "R", false, "2–4 sides", "Bid on the counters you'll take", "rook bird, nest, kentucky discard, tuxedo, moon"],
      ["pitch", "P", false, "2–4 sides", "High, Low, Jack and Game", "setback, high low jack, smear, all fours"],
      ["whist", "W", false, "2 teams", "Tricks over six, honors"],
      ["bidwhist", "BW", false, "2 teams", "Books, uptown and downtown", "bid whist, rise and fly, partnership whist"],
      ["sheepshead", "S", false, "3–5 players", "Picker, partner, schneider", "schafkopf, sheephead, schaffkopf"],
    ]},
    { title: "Rummy family", games: [
      ["gin", "G", false, "2 players", "Knock, gin and undercuts", "gin rummy, knock rummy, oklahoma gin"],
      ["rummy", "R", false, "2–8 players", "Winner collects leftover cards", "rum, basic rummy, straight rummy, kalooki, tonk"],
      ["rummy500", "500", false, "2–8 players", "Melds plus, hand minus", "500 rum, pinochle rummy, persian rummy, 500 rummy"],
      ["contract", "CR", false, "2–8 players", "7 deals, a contract each", "shanghai, liverpool rummy, progressive rummy, combination rummy"],
      ["fivecrowns", "♛", false, "2–8 players", "11 rounds, wilds change each round", "5 crowns"],
      ["phase10", "10", false, "2–8 players", "Track phases and points", "phase ten"],
      ["handfoot", "H&F", false, "2–3 teams", "Books, melds and 4 rounds", "hand & foot, hand n foot"],
      ["canasta", "C", false, "2–3 sides", "Canastas, red threes, meld minimums", "red threes"],
    ]},
    { title: "Shedding and racing", games: [
      ["crazyeights", "8", false, "2–8 players", "Winner collects card points", "crazy 8s, mau mau, last card, switch"],
      ["uno", "U", false, "2–8 players", "Winner collects card points", "uno flip, dos"],
      ["skipbo", "S", false, "2–6 players", "25 plus 5 per stock card", "skip bo"],
      ["spite", "S&M", false, "2–4 players", "Empty your pay-off pile first", "spite and malice, cat and mouse, spite & malice"],
      ["kingscorner", "K", false, "2–6 players", "Penalty points, low wins", "kings in the corner, kings corners"],
      ["president", "P", false, "3–8 players", "Points by finishing order", "scum, kings and peasants, capitalism, warlords and scumbags"],
      ["nertz", "N", false, "2–8 players", "Center cards minus Nertz pile", "nerts, pounce, racing demon"],
      ["dutchblitz", "DB", false, "2–8 players", "Dutch piles minus Blitz pile", "ligretto, blitz"],
    ]},
    { title: "Fishing and points", games: [
      ["scopa", "7", true, "2–4 players", "Cards, coins, settebello, scope", "scopone, italian card game"],
      ["casino", "10", true, "2–4 players", "Most cards, spades, big and little casino", "cassino"],
      ["golf", "⛳", false, "2–8 players", "9 holes, low score wins", "6 card golf, four card golf, polish golf, crazy golf, hole"],
      ["skyjo", "SJ", false, "2–8 players", "Low total wins, ender may double", "sky jo"],
      ["racko", "RO", false, "2–4 players", "5 per card in order, 75 for Rack-O", "rack o, rack-o, racko"],
      ["millebornes", "MB", false, "2–3 sides", "Miles, safeties and coup-fourrés", "mille bornes, 1000 miles"],
      ["quiddler", "Q", false, "2–8 players", "8 rounds of words", "word card game"],
    ]},
    { title: "Knockouts and counters", games: [
      ["thirtyone", "31", false, "2–9 players", "Lose lives, last one standing", "31, scat, blitz, schwimmen"],
      ["spoons", "🥄", false, "3–10 players", "Spell SPOONS and you're out", "pig, spoon"],
      ["rounds", "#", false, "2–10 players", "Count wins or losses each round"],
      ["any", "+", false, "2–8 players", "Simple running totals for any game", "custom, other, generic, tally, counter, board game, dice, yahtzee, scrabble, darts"],
    ]},
  ];

  /* ---------- Display: text size, contrast, colors ---------- */
  const DISP_KEY = "scorepad-display";
  const disp = () => ({ size: "normal", contrast: "normal", theme: "auto", ...(store.get(DISP_KEY) || {}) });
  function applyDisplay() {
    const d = disp(), r = document.documentElement;
    d.size === "normal" ? r.removeAttribute("data-size") : r.setAttribute("data-size", d.size);
    d.contrast === "high" ? r.setAttribute("data-contrast", "high") : r.removeAttribute("data-contrast");
    d.theme === "auto" ? r.removeAttribute("data-theme") : r.setAttribute("data-theme", d.theme);
    // Browser toolbar color follows light or dark
    const dark = d.theme === "dark" || (d.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    let tc = document.querySelector('meta[name="theme-color"]');
    if (!tc) { tc = document.createElement("meta"); tc.name = "theme-color"; document.head.appendChild(tc); }
    tc.content = dark ? (d.contrast === "high" ? "#000000" : "#0f1612") : "#1f5c3f";
    document.querySelectorAll("[data-disp]").forEach((g) => g.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(d[g.dataset.disp] === b.dataset.val))));
  }
  applyDisplay();
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", applyDisplay);
  document.addEventListener("click", (e) => {
    if (e.target.closest(".displayOpen")) { applyDisplay(); $("displayDlg").showModal(); return; }
    const b = e.target.closest("[data-disp] button");
    if (b) { store.set(DISP_KEY, { ...disp(), [b.parentElement.dataset.disp]: b.dataset.val }); applyDisplay(); }
  });

  const drafts = {};
  let gameId = null, G, st, draft, run;
  const isLow = (s) => (G.isLow ? G.isLow(s) : !!G.lowWins);
  // Versions (variants): named rule presets inside one game
  const variantOf = (g, s) => (g.variants ? g.variants.find((v) => v.id === s.variant) || g.variants[0] : null);
  const V = () => variantOf(G, st.settings);
  const lim = () => { const v = V() || {}; return { min: v.min ?? G.min, max: v.max ?? G.max, defNames: v.defNames || G.defNames }; };
  const fullName = () => (V() ? V().title || `${V().name} ${G.name}` : G.name);
  // Dealer rotation: through the dealing order (or the names), starting from the first dealer
  const dealerOn = (g, s) => (s.dealerOn === undefined ? !g.noDealer : !!s.dealerOn);
  const dealerList = (s) => { const o = String(s.dealerOrder || "").split(",").map((x) => x.trim()).filter(Boolean); return o.length ? o : s.names; };
  const dealerFor = (s, n) => { const l = dealerList(s); return l[((s.dealerFirst || 0) % l.length + n - 1) % l.length]; };
  function variantSettings(v) {
    const base = { ...G.defaults(), ...v.settings, variant: v.id };
    const cur = st.settings.names, old = lim();
    const custom = cur.some((nm, i) => nm !== old.defNames[i]);
    const n = (v.settings.names || base.names).length;
    base.names = custom && cur.length >= (v.min ?? n) && cur.length <= (v.max ?? n) ? cur.slice()
      : (v.settings.names || base.names).slice();
    return base;
  }
  const loadState = (g) => {
    const x = store.get(g.key);
    return x && x.settings && Array.isArray(x.hands) && Array.isArray(x.settings.names) ? x : null;
  };

  function fresh(settings) {
    return { example: false, settings: settings ? { ...settings, names: settings.names.slice() } : G.defaults(), hands: [] };
  }
  function load(id) {
    gameId = id; G = GAMES[id];
    st = loadState(G) || G.example();
    if (G.migrate) G.migrate(st);
    if (G.variants && !G.variants.some((v) => v.id === st.settings.variant)) st.settings.variant = G.variants[0].id;
    draft = drafts[id] || (drafts[id] = G.blank(st.settings));
  }
  const save = () => {
    store.set(G.key, st);
    const last = store.get("scorepad-last-played") || {};
    last[gameId] = Date.now();
    store.set("scorepad-last-played", last);
  };
  const resetDraft = () => { draft = drafts[gameId] = G.blank(st.settings); };
  const resetNewGameBox = () => { $("newGameBox").innerHTML = `<button type="button" class="danger" id="newGame">New game</button>`; };

  /* ---------- Home ---------- */
  const FAV_KEY = "scorepad-favorites", FOLD_KEY = "scorepad-home-collapsed";
  const favs = () => (store.get(FAV_KEY) || []).filter((id) => GAMES[id]);
  const folded = () => store.get(FOLD_KEY) || [];
  const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
  const CATALOG = GROUPS.flatMap((grp) => grp.games.filter(([id]) => GAMES[id]).map(([id, icon, red, players, blurb, aliases = ""]) => ({
    id, icon, red, players, blurb, group: grp.title, name: GAMES[id].name,
    aliases: [...aliases.split(",").map((a) => a.trim()).filter(Boolean),
      ...(GAMES[id].variants || []).flatMap((v) => [`${v.name} ${GAMES[id].name}`, ...(v.aliases || [])])],
  })));
  const byId = Object.fromEntries(CATALOG.map((g) => [g.id, g]));
  let query = "";
  const titleCase = (t) => t.replace(/\b([a-z])([a-z]*)/g, (m, f, r, i) => (i && /^(and|of|the|n)$/.test(m) ? m : f.toUpperCase() + r));

  function cardHTML(g, also) {
    const fav = favs().includes(g.id);
    return `<div class="gwrap">
      <a class="gcard" href="#${g.id}">
        <span class="gicon${g.red ? " red" : ""}${g.icon.length > 2 ? " small" : ""}" aria-hidden="true">${g.icon}</span>
        <span class="gtext"><span class="gname">${esc(g.name)}</span><span class="gmeta">${g.players}<span class="gblurb"> · ${g.blurb}</span></span>${
          also ? `<span class="galso">Also called ${esc(titleCase(also))}</span>` : ""}</span>
      </a>
      <button type="button" class="star" data-fav="${g.id}" aria-pressed="${fav}" aria-label="${fav ? "Remove" : "Add"} ${esc(g.name)} ${fav ? "from" : "to"} favorites">${fav ? "★" : "☆"}</button>
    </div>`;
  }

  // Score every game against the search words; name matches rank above nicknames and descriptions
  function search(q) {
    const words = fold(q).split(" ").filter(Boolean);
    return CATALOG.map((g) => {
      const name = fold(g.name), hay = [name, ...g.aliases.map(fold), fold(g.blurb), fold(g.group)].join(" | ");
      if (!words.every((w) => hay.includes(w))) return null;
      const fq = fold(q);
      const alias = g.aliases.find((a) => fold(a).includes(fq));
      const score = name.startsWith(fq) ? 0 : name.includes(fq) ? 1 : alias ? 2 : 3;
      return { g, score, also: !name.includes(fq) && alias ? alias : "" };
    }).filter(Boolean).sort((a, b) => a.score - b.score || a.g.name.localeCompare(b.g.name));
  }

  function renderResults() {
    const on = query.trim() !== "";
    $("results").hidden = !on;
    $("browse").hidden = on;
    if (!on) return;
    const hits = search(query);
    $("resultsTitle").textContent = hits.length ? `${hits.length} game${hits.length === 1 ? "" : "s"} found` : "No games found";
    $("resultsList").innerHTML = hits.length ? hits.map(({ g, also }) => cardHTML(g, also)).join("")
      : `<div class="noresults"><p>Nothing matches “${esc(query.trim())}”. You can keep score with <a href="#any">Any game</a> for now, or <a href="https://github.com/Spork-JJM/Game_Night_Scorepad/issues/new?template=game-request.yml&title=${encodeURIComponent("Game request: " + query.trim())}" target="_blank" rel="noopener">ask for it to be added</a>.</p></div>`;
  }

  function renderHome() {
    const last = store.get("scorepad-last-played") || {};
    const going = Object.keys(GAMES).map((id) => {
      const g = GAMES[id], s = loadState(g);
      if (!s || s.example || !s.hands.length) return null;
      let r; try { r = g.run(s); } catch (e) { return null; }
      return { id, g, s, r, at: last[id] || 0 };
    }).filter(Boolean).sort((a, b) => b.at - a.at).slice(0, 3);
    $("continue").hidden = !going.length;
    $("continueList").innerHTML = going.map(({ id, g, s, r }) => `
      <a class="gcard cont" href="#${id}">
        <span class="gname">${esc(g.name)}${variantOf(g, s.settings) ? ` <span class="gver">${esc(variantOf(g, s.settings).name)}</span>` : ""}</span>
        <span class="gscores num">${s.settings.names.map((nm, i) => `${esc(nm)} <b>${r.t[i]}</b>`).join(" · ")}</span>
        <span class="gmeta">${r.winner ? "Game over" : `Hand ${s.hands.length + 1} next${dealerOn(g, s.settings) ? ` · ${esc(dealerFor(s.settings, s.hands.length + 1))} deals` : ""}`}</span>
      </a>`).join("");
    const f = favs();
    $("favorites").hidden = !f.length;
    $("favList").innerHTML = f.map((id) => cardHTML(byId[id])).join("");
    const shut = folded();
    $("groups").innerHTML = GROUPS.map((grp) => {
      const list = CATALOG.filter((g) => g.group === grp.title);
      return `<details class="group fold" data-group="${esc(grp.title)}"${shut.includes(grp.title) ? "" : " open"}>
        <summary><h2>${grp.title}</h2><span class="gcount">${list.length}</span></summary>
        <div class="ggrid">${list.map((g) => cardHTML(g)).join("")}</div></details>`;
    }).join("");
    renderResults();
  }

  $("gameSearch").addEventListener("input", (e) => { query = e.target.value; renderResults(); });
  $("gameSearch").addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.target.value = ""; query = ""; renderResults(); }
    if (e.key === "Enter") { const first = $("resultsList").querySelector("a.gcard"); if (first) first.click(); }
  });
  $("homeView").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    const id = b.dataset.fav, f = favs(), on = !f.includes(id);
    store.set(FAV_KEY, on ? [...f, id] : f.filter((x) => x !== id));
    renderHome();
    // keep focus on the same star after the re-render
    const again = [...document.querySelectorAll(`[data-fav="${id}"]`)].find((x) => x.closest(b.closest("#favList") ? "#favList" : b.closest("#resultsList") ? "#resultsList" : "#groups"));
    if (again) again.focus();
  });
  $("groups").addEventListener("toggle", (e) => {
    const d = e.target.closest("details[data-group]");
    if (!d) return;
    const name = d.dataset.group, shut = folded().filter((x) => x !== name);
    store.set(FOLD_KEY, d.open ? shut : [...shut, name]);
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !$("homeView").hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $("gameSearch").focus(); }
  });

  /* ---------- Game ---------- */
  function renderBoard() {
    const s = st.settings, t = run.t, low = isLow(s);
    const best = low ? Math.min(...t) : Math.max(...t);
    $("board").innerHTML = s.names.map((nm, i) => {
      const pct = G.barPct ? G.barPct(i, run, st) : s.target > 0 ? Math.max(0, Math.min(100, (t[i] / s.target) * 100)) : s.rounds ? (st.hands.length / s.rounds) * 100 : 0;
      return `<div class="side${st.hands.length && t[i] === best ? " lead" : ""}">
        <div class="name">${esc(nm)}</div>
        <div class="score num${t[i] < 0 ? " neg" : ""}">${t[i]}</div>
        <div class="bar${low ? " danger" : ""}"><i style="width:${pct}%"></i></div>
        <div class="togo num">${run.subs[i]}</div></div>`;
    }).join("");
    const wb = $("winner");
    wb.hidden = !run.winner;
    if (run.winner) wb.innerHTML = `<span>${run.winner}</span><button type="button" id="playAgain">Play again</button>`;
    const n = st.hands.length;
    $("handCount").textContent = `${n} hand${n === 1 ? "" : "s"}${s.target > 0 && !s.rounds ? ` · to ${s.target}` : ""}`;
    $("exampleBanner").hidden = !st.example;
  }
  function renderForm() {
    const n = st.hands.length + 1;
    $("handTitle").innerHTML = esc(G.handTitle ? G.handTitle(n, st.settings, st) : `Hand ${n}`) +
      (dealerOn(G, st.settings) && !run.winner ? `<span class="dealtag">${esc(dealerFor(st.settings, n))} deals</span>` : "");
    $("formBody").innerHTML = G.formHTML(draft, st.settings, st);
    updatePreview();
  }
  function updatePreview() {
    const p = G.preview(draft, st.settings, run, st);
    st.settings.names.forEach((_, i) => {
      const r = $("res-" + i); if (!r) return;
      const v = p.res && p.res[i];
      r.textContent = v ? v.text : ""; r.className = "res num " + (v ? v.cls : "");
    });
    Object.entries(p.ph || {}).forEach(([id, v]) => { const el = $(id); if (el) el.placeholder = v; });
    const hint = $("hint");
    hint.textContent = p.hint || "";
    hint.classList.toggle("warn", !!p.warn);
    $("addHand").disabled = !p.ok;
  }
  function renderLedger() {
    const s = st.settings, tbl = $("ledger");
    if (!st.hands.length) {
      tbl.innerHTML = `<tbody><tr><td class="empty" colspan="12">No hands yet. Your first hand shows up here.</td></tr></tbody>`;
      $("undoBox").innerHTML = ""; return;
    }
    const head = `<thead><tr><th>#</th><th class="l">${G.ledgerHead}</th>${s.names.map((nm) => `<th>${esc(nm)}</th>`).join("")}</tr></thead>`;
    const rows = st.hands.map((h, k) => {
      const row = run.rows[k];
      return `<tr><td class="num">${k + 1}</td><td class="l">${G.ledgerLeft(h, s, row, k)}</td>${
        s.names.map((_, i) => `<td class="num tot${row.t[i] < 0 ? " neg" : ""}">${row.t[i]}<span class="md${row.sc[i] < 0 ? " neg" : ""}">${G.cellSub(h, i, row, s)}</span></td>`).join("")}</tr>`;
    }).reverse().join("");
    tbl.innerHTML = head + `<tbody>${rows}</tbody>`;
    $("undoBox").innerHTML = `<button type="button" class="ghost" id="undo">Undo last hand</button>`;
  }
  function renderSettings() {
    const s = st.settings;
    $("settingsTitle").textContent = `${G.name} settings`;
    $("countLabel").textContent = G.countLabel;
    let seg = "";
    const L = lim();
    for (let n = L.min; n <= L.max; n++) seg += `<button type="button" data-n="${n}" aria-pressed="${n === s.names.length}">${n}</button>`;
    $("countSeg").innerHTML = seg;
    $("countSeg").parentElement.hidden = L.min === L.max;
    $("names").innerHTML = s.names.map((nm, i) =>
      `<div class="field"><label class="label" for="name-${i}">Name ${i + 1}</label><input id="name-${i}" data-i="${i}" value="${esc(nm)}" maxlength="24"></div>`).join("");
    $("gameSettings").innerHTML = G.settingsHTML(s);
    $("gameChecks").innerHTML = G.checksHTML(s);
    $("settingsNote").textContent = G.note;
    const list = dealerList(s), on = dealerOn(G, s);
    $("dealerBox").innerHTML = `<h3>Dealer</h3>
      <label class="check"><input type="checkbox" data-set="dealerOn" data-type="bool" ${on ? "checked" : ""}> Show whose deal it is</label>
      ${on ? `<div class="grid2"><div class="field"><label class="label" for="set-dealerFirst">First dealer</label><select id="set-dealerFirst" data-set="dealerFirst" data-type="int">${
        list.map((nm, i) => `<option value="${i}" ${(s.dealerFirst || 0) % list.length === i ? "selected" : ""}>${esc(nm)}</option>`).join("")}</select></div>
      <div class="field"><label class="label" for="set-dealerOrder">Dealing order (optional)</label><input id="set-dealerOrder" data-set="dealerOrder" data-type="str" value="${esc(s.dealerOrder || "")}" placeholder="Alex, Sam, Jordan, Riley"></div></div>
      <p class="hint" style="margin:0">The deal moves one seat each hand. Leave the order blank to rotate through the names above, or list every player in seat order, separated by commas.</p>` : ""}`;
  }
  function renderVariant() {
    const v = V();
    $("variantBar").hidden = !v;
    if (!v) return;
    $("variantSeg").innerHTML = G.variants.map((x) => `<button type="button" data-variant="${x.id}" aria-pressed="${x.id === v.id}">${esc(x.name)}</button>`).join("");
    $("variantBlurb").textContent = v.blurb;
    $("variantConfirm").innerHTML = "";
  }
  function applyVariant(v) {
    st = fresh(variantSettings(v)); resetDraft(); save(); resetNewGameBox(); renderGame();
  }
  $("variantSeg").onclick = (e) => {
    const b = e.target.closest("[data-variant]"); if (!b) return;
    const v = G.variants.find((x) => x.id === b.dataset.variant);
    if (v.id === st.settings.variant) return;
    if (st.hands.length && !st.example) {
      [...$("variantSeg").children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $("variantBlurb").textContent = v.blurb;
      $("variantConfirm").innerHTML = `<span>Switching to ${esc(v.name)} starts a new game.</span><button type="button" class="danger" id="variantYes">Switch and restart</button><button type="button" class="ghost" id="variantNo">Keep playing</button>`;
      $("variantYes").onclick = () => applyVariant(v);
      $("variantNo").onclick = renderVariant;
      return;
    }
    applyVariant(v);
  };
  function renderRef() {
    $("refTitle").textContent = G.refTitle;
    $("refMeta").textContent = G.refMeta(st.settings, st);
    $("refBody").innerHTML = G.ref(st.settings, st);
    $("refOpen").textContent = $("refOpenTop").textContent = G.refButton;
  }
  function renderGame() {
    run = G.run(st);
    $("gameName").textContent = G.name;
    document.title = `${fullName()} Score Keeper · Card Game Night Scoreboard`;
    renderVariant();
    renderBoard(); renderForm(); renderLedger(); renderSettings(); renderRef();
    $("reportLink").href = `https://github.com/Spork-JJM/Game_Night_Scorepad/issues/new?template=problem.yml&title=${encodeURIComponent("Problem: " + fullName())}`;
  }

  /* ---------- Views ---------- */
  // On the site, each game also has its own page (pinochle/ and so on) that opens straight to that game.
  const START = window.SP_START || "";
  const HOME_TITLE = START ? "Card Game Night Scoreboard" : document.title || "Card Game Night Scoreboard";
  function show(id) {
    closeRef();
    const home = !GAMES[id];
    document.body.classList.toggle("is-home", home);
    $("homeView").hidden = !home;
    $("gameView").hidden = home;
    $("ref").hidden = home;
    $("refOpen").hidden = $("refOpenTop").hidden = home;
    if (home) {
      gameId = null; G = null;
      document.title = HOME_TITLE;
      renderHome();
      wakeOff();
    } else {
      $("gameSearch").value = ""; query = "";
      load(id); resetNewGameBox(); $("settingsBox").open = false; renderGame();
      wakeOn();
    }
    window.scrollTo(0, 0);
  }
  /* ---------- Keep screen on (Screen Wake Lock) ---------- */
  const WAKE_KEY = "scorepad-keep-screen-on";
  let wakeLock = null;
  const wakeWanted = () => { try { return localStorage.getItem(WAKE_KEY) !== "off"; } catch { return true; } };
  function wakeUI() {
    const b = $("wakeBtn");
    b.setAttribute("aria-pressed", String(!!wakeLock));
    b.title = wakeLock ? "The screen will stay on while this game is open. Tap to allow it to sleep."
      : wakeWanted() ? "This browser didn't allow keeping the screen on." : "Tap to keep the screen on during the game.";
  }
  async function wakeOn() {
    if (!("wakeLock" in navigator) || wakeLock || !G || document.visibilityState !== "visible" || !wakeWanted()) return wakeUI();
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; wakeUI(); });
    } catch { wakeLock = null; }
    wakeUI();
  }
  function wakeOff() { if (wakeLock) wakeLock.release().catch(() => {}); wakeLock = null; wakeUI(); }
  if ("wakeLock" in navigator) {
    $("wakeBtn").hidden = false;
    $("wakeBtn").onclick = () => {
      const on = !wakeLock;
      try { localStorage.setItem(WAKE_KEY, on ? "on" : "off"); } catch {}
      on ? wakeOn() : wakeOff();
    };
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") wakeOn(); });
  }

  window.addEventListener("hashchange", () => { const id = location.hash.slice(1) || START; if (id !== gameId) show(id); });
  $("backHome").onclick = () => { if (START) location.href = "./"; else if (location.hash) location.hash = ""; else show(""); };

  // Reference sheet (phones)
  let lastFocus = null;
  function openRef() {
    lastFocus = document.activeElement;
    $("ref").classList.add("open"); $("scrim").classList.add("open");
    $("refOpen").setAttribute("aria-expanded", "true"); $("refOpenTop").setAttribute("aria-expanded", "true");
    $("refClose").focus();
  }
  function closeRef() {
    if (!$("ref").classList.contains("open")) return;
    $("ref").classList.remove("open"); $("scrim").classList.remove("open");
    $("refOpen").setAttribute("aria-expanded", "false"); $("refOpenTop").setAttribute("aria-expanded", "false");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $("refOpen").onclick = $("refOpenTop").onclick = openRef;
  $("refClose").onclick = closeRef;
  $("scrim").onclick = closeRef;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeRef(); });

  // Hand entry
  $("formBody").addEventListener("input", (e) => {
    const el = e.target, f = el.dataset.f; if (!f || el.tagName === "BUTTON") return;
    G.set(draft, f, el.dataset.i === undefined ? null : +el.dataset.i, el.type === "checkbox" ? el.checked : el.value, st.settings);
    if (G.rerender.includes(f)) renderForm(); else updatePreview();
  });
  $("formBody").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-f]"); if (!b) return;
    G.set(draft, b.dataset.f, b.dataset.i === undefined ? null : +b.dataset.i, b.dataset.v, st.settings);
    renderForm();
  });
  $("clearHand").onclick = () => { resetDraft(); renderForm(); };
  $("handForm").onsubmit = (e) => {
    e.preventDefault();
    if (!G.preview(draft, st.settings, run, st).ok) return;
    const { hand } = G.toHand(draft, st.settings, st);
    if (st.example) st = fresh(st.settings);
    st.hands.push(hand);
    resetDraft(); save(); renderGame();
  };
  $("startFresh").onclick = () => { st = fresh(); resetDraft(); save(); renderGame(); };

  document.addEventListener("click", (e) => {
    const id = e.target.id;
    if (!G) return;
    if (id === "undo") {
      $("undoBox").innerHTML = `<span>Remove hand ${st.hands.length}?</span><button type="button" class="danger" id="undoYes">Remove</button><button type="button" class="ghost" id="undoNo">Keep</button>`;
    } else if (id === "undoYes") {
      const h = st.hands.pop();
      draft = drafts[gameId] = G.fromHand(h, st.settings);
      save(); renderGame();
    } else if (id === "undoNo") { renderLedger(); }
    else if (id === "newGame") {
      $("newGameBox").innerHTML = `<span>Clear all ${esc(G.name)} hands and start over?</span><button type="button" class="danger" id="newYes">Start over</button><button type="button" class="ghost" id="newNo">Cancel</button>`;
    } else if (id === "newYes" || id === "playAgain") {
      st = fresh(st.settings); resetDraft(); save(); resetNewGameBox(); renderGame(); window.scrollTo({ top: 0 });
    } else if (id === "newNo") { resetNewGameBox(); }
  });

  // Settings
  $("countSeg").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const n = +b.dataset.n;
    if (n === st.settings.names.length) return;
    if (st.hands.length && !st.example) {
      $("newGameBox").innerHTML = `<span>Changing the number of players starts a new game.</span><button type="button" class="danger" id="countYes">Change and restart</button><button type="button" class="ghost" id="newNo">Cancel</button>`;
      $("countYes").onclick = () => applyCount(n);
      return;
    }
    applyCount(n);
  };
  function applyCount(n) {
    const s = st.settings;
    s.names = Array.from({ length: n }, (_, i) => s.names[i] || lim().defNames[i]);
    st = fresh(s); resetDraft(); save(); resetNewGameBox(); renderGame();
  }
  $("names").oninput = (e) => {
    const i = +e.target.dataset.i;
    st.settings.names[i] = e.target.value.trim() || lim().defNames[i];
    save(); run = G.run(st); renderBoard(); renderForm(); renderLedger(); renderRef();
  };
  const onSetting = (e) => {
    const el = e.target, key = el.dataset.set; if (!key) return;
    const s = st.settings;
    s[key] = el.dataset.type === "bool" ? el.checked : el.dataset.type === "int" ? SP.int(el.value) : el.value;
    if (G.onSetting) G.onSetting(s, key, draft);
    save(); resetDraft(); renderGame();
  };
  $("gameSettings").addEventListener("change", onSetting);
  $("gameChecks").addEventListener("change", onSetting);
  $("dealerBox").addEventListener("change", (e) => {
    const el = e.target, key = el.dataset.set; if (!key) return;
    const s = st.settings;
    s[key] = el.dataset.type === "bool" ? el.checked : el.dataset.type === "int" ? SP.int(el.value) : el.value.trim();
    if (key === "dealerOrder") s.dealerFirst = 0;
    save(); renderGame(); $("settingsBox").open = true;
  });

  show(location.hash.slice(1) || START);
})();
