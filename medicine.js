
(function () {
  "use strict";

  if (!Auth.require()) return;

  const content = document.getElementById("content");
  const favBtn = document.getElementById("favBtn");
  const toastEl = document.getElementById("toast");

  const code = new URLSearchParams(location.search).get("code") || "";
  const medicine = findMedicine(code);


  document.getElementById("backBtn").addEventListener("click", function () {
    if (history.length > 1) history.back();
    else location.href = "index.html";
  });


  const svg = function (inner) {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  };

  const ICONS = {
    ingredient: svg('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>'),
    use: svg('<path d="M20 6L9 17l-5-5"/>'),
    warning: svg('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>'),
    storage: svg('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>')
  };


  function card(index, key, title, bodyHtml) {
    return '<article class="card" style="--i:' + index + '">' +
      "<h2><span class=\"ico\">" + ICONS[key] + "</span>" + title + "</h2>" + bodyHtml + "</article>";
  }

  function showMedicine(m) {
    const cat = CATEGORIES[m.cat];
    const pills = m.ingredient.split(",").map(function (part) {
      return "<span>" + esc(part.trim()) + "</span>";
    }).join("");

    document.title = "MediScan - " + m.name;

    content.innerHTML =
      '<section class="hero">' +
        '<div class="hero-art">' + artFor(m) + "</div>" +
        "<div>" +
          '<span class="chip" style="--c:' + cat.color + '">' + esc(cat.label) + "</span>" +
          "<h1>" + esc(m.name) + "</h1>" +
          '<p class="form">' + esc(m.form) + "</p>" +
        "</div>" +
      "</section>" +
      card(0, "ingredient", "Active ingredients", '<div class="pills">' + pills + "</div>") +
      card(1, "use", "Used for", "<p>" + esc(m.use) + "</p>") +
      card(2, "warning", "Warnings", "<p>" + esc(m.warnings) + "</p>") +
      card(3, "storage", "Storage", "<p>" + esc(m.storage) + "</p>") +
      '<p class="source">' + esc(SOURCE_NOTE) + " Barcode: " + esc(m.barcode) + "</p>" +
      '<p class="disclaimer">For information only. Not medical advice. Ask a pharmacist or doctor.</p>';

    favBtn.hidden = false;
    favBtn.setAttribute("aria-pressed", String(isFav(m.barcode)));
    favBtn.addEventListener("click", function () {
      const now = toggleFav(m.barcode);
      favBtn.setAttribute("aria-pressed", String(now));
      favBtn.setAttribute("aria-label", now ? "Remove from favourites" : "Save to favourites");
      toast(now ? "Saved to favourites" : "Removed from favourites");
    });
    if (isFav(m.barcode)) favBtn.setAttribute("aria-label", "Remove from favourites");
  }

  function showNotFound() {
    document.title = "MediScan - Not found";
    content.innerHTML =
      '<section class="empty">' +
        '<div class="hero-art" style="margin:0 auto;width:96px;height:96px">' + packArt("#8a94a6") + "</div>" +
        "<h1>Medicine not found</h1>" +
        "<p>" + (code ? "We don't have a medicine with the code " + esc(code) + " yet." : "No medicine was chosen.") + "</p>" +
        '<div class="empty-actions">' +
          '<a class="btn primary" href="search.html">Search by name</a>' +
          '<a class="btn" href="scan.html">Scan another barcode</a>' +
        "</div>" +
      "</section>";
  }

  let toastTimer = null;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
  }

  if (medicine) showMedicine(medicine);
  else showNotFound();
})();
