
(function () {
  "use strict";

  const bar = document.getElementById("tabbar");
  if (!bar) return;

  const icon = function (inner, fill) {
    return '<svg width="24" height="24" viewBox="0 0 24 24" ' +
      (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"') +
      ' aria-hidden="true">' + inner + "</svg>";
  };

  const tabs = [
    ["home", "Home", "index.html", icon('<path d="M4 11l8-7 8 7v9H4z"/>')],
    ["scan", "Scan", "scan.html", icon(
      '<rect x="3" y="4" width="2" height="16"/><rect x="6.5" y="4" width="1" height="16"/>' +
      '<rect x="9" y="4" width="2" height="16"/><rect x="12.5" y="4" width="1" height="16"/>' +
      '<rect x="15" y="4" width="2" height="16"/><rect x="18.5" y="4" width="2.5" height="16"/>', true)],
    ["history", "History", "history.html", icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')]
  ];

  bar.className = "tabbar";
  bar.setAttribute("aria-label", "Main");
  bar.innerHTML = tabs.map(function (t) {
    const on = bar.dataset.active === t[0];
    return '<a class="tab' + (on ? " active" : "") + '" href="' + t[2] + '"' +
      (on ? ' aria-current="page"' : "") + ">" + t[3] + t[1] + "</a>";
  }).join("");
})();
