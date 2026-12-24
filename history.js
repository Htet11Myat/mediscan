
(function () {
  "use strict";

  if (!Auth.require()) return;

  const list = document.getElementById("list");
  const empty = document.getElementById("empty");
  const filterInput = document.getElementById("filterInput");
  const clearBtn = document.getElementById("clearBtn");
  const chipAll = document.getElementById("chipAll");
  const chipSaved = document.getElementById("chipSaved");
  const sheet = document.getElementById("sheet");
  const scrim = document.getElementById("scrim");

  const TRASH =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M18 6L6 18M6 6l12 12"/></svg>';

  let savedOnly = false;


  function render() {
    const all = getHistory();
    const text = filterInput.value.trim().toLowerCase();

    const shown = all.filter(function (entry) {
      const m = findMedicine(entry.code);
      if (savedOnly && !isFav(entry.code)) return false;
      if (!text) return true;
      const hay = (entry.name + " " + (m ? m.ingredient + " " + m.use : entry.code)).toLowerCase();
      return hay.indexOf(text) !== -1;
    });

    clearBtn.disabled = all.length === 0;

    list.innerHTML = shown.map(function (entry, index) {
      const m = findMedicine(entry.code);
      const when = timeLabel(entry.time);
      const href = m ? "medicine.html?code=" + encodeURIComponent(m.barcode) : "search.html";
      const name = m ? m.name : "Barcode not found";
      const line = m ? m.use : "Code " + entry.code + ". Tap to search by name.";

      return '<li class="item" style="--i:' + index + '" data-code="' + esc(entry.code) + '">' +
        '<a class="card' + (m ? "" : " missing") + '" href="' + esc(href) + '">' +
          '<span class="art">' + artFor(m) + "</span>" +
          '<span class="text"><b>' + esc(name) + "</b>" +
          '<span class="use">' + esc(line) + "</span>" +
          '<span class="when">' + esc(when) + "</span></span>" +
        "</a>" +
        '<button class="del" type="button" aria-label="Remove ' + esc(name) + ' from history">' + TRASH + "</button>" +
      "</li>";
    }).join("");

    showEmpty(all.length, shown.length, text);
  }

  function showEmpty(total, shown, text) {
    if (shown > 0) {
      empty.innerHTML = "";
      return;
    }

    let title, body, buttons;
    if (total === 0) {
      title = "No scans yet";
      body = "Medicines you scan will show up here.";
      buttons = '<a class="btn" href="scan.html">Scan a barcode</a>';
    } else if (savedOnly && !text) {
      title = "Nothing saved yet";
      body = "Tap the heart on a medicine page to save it here.";
      buttons = '<a class="btn ghost" href="search.html">Search medicines</a>';
    } else {
      title = "No matches";
      body = "Nothing in your history matches that. Try the search page to look through every medicine.";
      buttons = '<a class="btn ghost" href="search.html' + (text ? "?q=" + encodeURIComponent(text) : "") + '">Search all medicines</a>';
    }

    empty.innerHTML =
      '<div class="empty"><div class="art">' + packArt("#8a94a6") + "</div>" +
      "<h2>" + title + "</h2><p>" + body + "</p>" + buttons + "</div>";
  }


  list.addEventListener("click", function (event) {
    const btn = event.target.closest(".del");
    if (!btn) return;

    const item = btn.closest(".item");
    const code = item.dataset.code;
    item.classList.add("removing");

    setTimeout(function () {
      setHistory(getHistory().filter(function (entry) { return entry.code !== code; }));
      render();
    }, 280);
  });


  filterInput.addEventListener("input", render);

  function setSaved(on) {
    savedOnly = on;
    chipAll.setAttribute("aria-pressed", String(!on));
    chipSaved.setAttribute("aria-pressed", String(on));
    render();
  }

  chipAll.addEventListener("click", function () { setSaved(false); });
  chipSaved.addEventListener("click", function () { setSaved(true); });


  function openSheet() {
    const n = getHistory().length;
    document.getElementById("sheetText").textContent =
      "This removes " + n + (n === 1 ? " scan" : " scans") + " from this device. Saved medicines are not affected.";
    scrim.classList.add("show");
    sheet.classList.add("open");
  }

  function closeSheet() {
    scrim.classList.remove("show");
    sheet.classList.remove("open");
  }

  clearBtn.addEventListener("click", openSheet);
  scrim.addEventListener("click", closeSheet);
  document.getElementById("cancelClear").addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeSheet();
  });

  document.getElementById("confirmClear").addEventListener("click", function () {
    setHistory([]);
    closeSheet();
    render();
  });

  render();
})();
