(function () {
  "use strict";
 
  const INFO_PAGE = "medicine.html"; /* the medicine information page */
 
  const BARCODE_ICON =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<rect x="3" y="4" width="2" height="16"/><rect x="6.5" y="4" width="1" height="16"/>' +
    '<rect x="9" y="4" width="2" height="16"/><rect x="12.5" y="4" width="1" height="16"/>' +
    '<rect x="15" y="4" width="2" height="16"/><rect x="18.5" y="4" width="2.5" height="16"/></svg>';
 
  const CHEVRON_ICON =
    '<svg class="chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
    'aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
 
  const list = document.getElementById("recentList");
 
  /* Use real scan history if it exists, otherwise show the first two samples. */
  const history = getHistory()
    .filter(function (item) { return item.found; })
    .slice(0, 2);
 
  const items = history.length
    ? history
    : MEDICINES.slice(0, 2).map(function (m) {
        return { code: m.barcode, name: m.name, use: m.use };
      });
 
  items.forEach(function (item) {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.className = "recent-item";
    link.href = INFO_PAGE + "?code=" + encodeURIComponent(item.code);
 
    const icon = document.createElement("span");
    icon.className = "recent-icon";
    icon.innerHTML = BARCODE_ICON;
 
    const text = document.createElement("span");
    text.className = "recent-text";
    const name = document.createElement("b");
    name.textContent = item.name;
    const use = document.createElement("span");
    use.textContent = item.use;
    text.append(name, use);
 
    link.append(icon, text);
    link.insertAdjacentHTML("beforeend", CHEVRON_ICON);
    li.appendChild(link);
    list.appendChild(li);
  });
})();