
(function () {
  "use strict";

  if (!Auth.require()) return;

  const RECENT_KEY = "mediscan_recent_searches";
  const IDEAS = ["headache", "hay fever", "heartburn", "sore throat", "itchy skin", "vitamin"];

  const input = document.getElementById("q");
  const clearBtn = document.getElementById("clearBtn");
  const catsBox = document.getElementById("cats");
  const suggest = document.getElementById("suggest");
  const count = document.getElementById("count");
  const results = document.getElementById("results");
  const empty = document.getElementById("empty");

  const state = { cat: "all" };


  function norm(text) {
    return String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function tokenize(text) {
    return norm(text).split(/[^a-z0-9]+/).filter(Boolean);
  }

  function distance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    let prev = [];
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(
          prev[j] + 1,
          row[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
      prev = row;
    }
    return prev[b.length];
  }

  function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /* Wrap the matching letters in <mark> */
  function highlight(text, tokens) {
    if (!tokens.length) return esc(text);
    const re = new RegExp("(" + tokens.map(escapeRegex).join("|") + ")", "ig");
    return String(text).split(re).map(function (part, i) {
      return i % 2 ? "<mark>" + esc(part) + "</mark>" : esc(part);
    }).join("");
  }


  function scoreMedicine(m, tokens) {
    const name = norm(m.name);
    const nameWords = name.split(/[^a-z0-9]+/).filter(Boolean);
    const ingredient = norm(m.ingredient);
    const ingredientWords = ingredient.split(/[^a-z0-9]+/).filter(Boolean);
    const use = norm(m.use);
    const catLabel = norm(CATEGORIES[m.cat].label);
    const keywords = m.keywords.map(norm);

    let total = 0;

    for (const t of tokens) {
      let s = 0;

      if (name.indexOf(t) === 0) s = 10;
      else if (nameWords.some(function (w) { return w.indexOf(t) === 0; })) s = 9;
      else if (ingredientWords.some(function (w) { return w.indexOf(t) === 0; })) s = 8;
      else if (keywords.some(function (k) { return k.split(" ").some(function (w) { return w.indexOf(t) === 0; }); })) s = 7;
      else if (name.indexOf(t) !== -1 || ingredient.indexOf(t) !== -1) s = 5;
      else if (use.indexOf(t) !== -1 || catLabel.indexOf(t) !== -1) s = 4;
      else if (t.length >= 4) {
        /* typo check: one wrong letter is allowed */
        const pool = nameWords.concat(ingredientWords, keywords.join(" ").split(" "));
        if (pool.some(function (w) { return distance(w, t) <= 1 || distance(w.slice(0, t.length), t) <= 1; })) s = 2;
      }

      if (!s) return 0; 
      total += s;
    }
    return total;
  }

  function runSearch() {
    const raw = input.value.trim();
    const tokens = tokenize(raw);
    const digits = raw.replace(/\D/g, "");

    let list;
    if (digits.length >= 6 && digits.length === raw.replace(/\s/g, "").length) {
      
      list = MEDICINES
        .filter(function (m) { return normalizeCode(m.barcode).indexOf(normalizeCode(digits)) === 0; })
        .map(function (m) { return { m: m, s: 100 }; });
    } else {
      list = MEDICINES
        .filter(function (m) { return state.cat === "all" || m.cat === state.cat; })
        .map(function (m) { return { m: m, s: tokens.length ? scoreMedicine(m, tokens) : 1 }; })
        .filter(function (x) { return x.s > 0; });
    }

    list.sort(function (a, b) {
      return b.s - a.s || a.m.name.localeCompare(b.m.name);
    });

    return { raw: raw, tokens: tokens, list: list };
  }


  const CHEVRON =
    '<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  const CLOCK =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

  function drawChips() {
    const items = [["all", "All", ""]].concat(Object.keys(CATEGORIES).map(function (key) {
      return [key, CATEGORIES[key].label, CATEGORIES[key].color];
    }));

    catsBox.innerHTML = items.map(function (c) {
      return '<button class="cat" type="button" data-cat="' + c[0] + '" aria-pressed="' + (state.cat === c[0]) + '">' +
        (c[2] ? '<i style="--c:' + c[2] + '"></i>' : "") + esc(c[1]) + "</button>";
    }).join("");
  }

  function drawSuggestions() {
    const recent = getRecent();
    let html = "";

    if (recent.length) {
      html += '<div class="section-title">Recent searches <button type="button" id="clearRecent">Clear</button></div>' +
        '<ul class="recent">' + recent.map(function (r) {
          return '<li><button type="button" data-q="' + esc(r) + '">' + CLOCK + esc(r) + "</button></li>";
        }).join("") + "</ul>";
    }

    html += '<div class="section-title">Try searching for</div><div class="ideas">' +
      IDEAS.map(function (i) {
        return '<button class="idea" type="button" data-q="' + esc(i) + '">' + esc(i) + "</button>";
      }).join("") + "</div>";

    suggest.innerHTML = html;
  }

  function drawResult(x, tokens, index) {
    const m = x.m;
    const cat = CATEGORIES[m.cat];
    return '<li style="--i:' + Math.min(index, 8) + '"><a class="result" href="medicine.html?code=' + encodeURIComponent(m.barcode) + '">' +
      '<span class="art">' + artFor(m) + "</span>" +
      '<span class="info"><b>' + highlight(m.name, tokens) + "</b>" +
      '<span class="use">' + highlight(m.use, tokens) + "</span>" +
      '<span class="meta"><i style="--c:' + cat.color + '"></i>' + esc(cat.label) + " &middot; " + esc(m.form) + "</span></span>" +
      CHEVRON + "</a></li>";
  }

  function render() {
    const r = runSearch();
    const searching = r.raw !== "" || state.cat !== "all";

    clearBtn.hidden = r.raw === "";
    suggest.hidden = r.raw !== "";
    if (r.raw === "") drawSuggestions();

    results.innerHTML = r.list.map(function (x, i) { return drawResult(x, r.tokens, i); }).join("");

    if (r.list.length) {
      empty.innerHTML = "";
      count.textContent = searching
        ? r.list.length + (r.list.length === 1 ? " result" : " results") + (r.raw ? ' for "' + r.raw + '"' : "")
        : "All medicines (" + r.list.length + ")";
    } else {
      count.textContent = "No results";
      empty.innerHTML =
        '<div class="empty"><div class="art">' + packArt("#8a94a6") + "</div>" +
        "<h2>Nothing found for \"" + esc(r.raw) + "\"</h2>" +
        "<p>Check the spelling, try a symptom like \"headache\", or pick a different type above.</p>" +
        '<a class="btn" href="scan.html">Scan the barcode instead</a></div>';
    }
  }


  function getRecent() {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
    } catch (error) {
      return [];
    }
  }

  function saveRecent(text) {
    const t = text.trim();
    if (t.length < 2) return;
    const list = getRecent().filter(function (r) { return r.toLowerCase() !== t.toLowerCase(); });
    list.unshift(t);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
    } catch (error) { /* ignore */ }
  }


  input.addEventListener("input", render);

  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      saveRecent(input.value);
      input.blur();
    } else if (event.key === "Escape") {
      input.value = "";
      render();
    }
  });

  clearBtn.addEventListener("click", function () {
    input.value = "";
    render();
    input.focus();
  });

  catsBox.addEventListener("click", function (event) {
    const btn = event.target.closest(".cat");
    if (!btn) return;
    state.cat = btn.dataset.cat;
    drawChips();
    render();
  });

  suggest.addEventListener("click", function (event) {
    if (event.target.id === "clearRecent") {
      try { localStorage.removeItem(RECENT_KEY); } catch (error) {  }
      render();
      return;
    }
    const btn = event.target.closest("[data-q]");
    if (!btn) return;
    input.value = btn.dataset.q;
    saveRecent(input.value);
    render();
  });

 
  results.addEventListener("click", function () {
    saveRecent(input.value);
  });

  document.getElementById("backBtn").addEventListener("click", function () {
    if (history.length > 1) history.back();
    else location.href = "index.html";
  });


  const startQuery = new URLSearchParams(location.search).get("q");
  if (startQuery) input.value = startQuery;

  drawChips();
  render();
  if (!startQuery) input.focus();
})();
