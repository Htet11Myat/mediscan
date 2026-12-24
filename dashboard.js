
(function () {
  "use strict";

  const user = Auth.require();
  if (!user) return;


  document.getElementById("userName").textContent = user.first;
  document.getElementById("menuName").textContent = user.first + " " + user.last;
  document.getElementById("menuMail").textContent = user.email;

  const menuBtn = document.getElementById("menuBtn");
  const menu = document.getElementById("menu");

  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  menuBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    setMenu(menu.hidden);
  });

  document.addEventListener("click", function (event) {
    if (!menu.contains(event.target)) setMenu(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setMenu(false);
  });

  document.getElementById("logoutBtn").addEventListener("click", function () {
    Auth.logout();
    location.href = "login.html";
  });


  const CHEVRON =
    '<svg class="chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
    'aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  const list = document.getElementById("recentList");

  const history = getHistory()
    .filter(function (item) { return item.found && findMedicine(item.code); })
    .slice(0, 2);

  const items = history.length
    ? history
    : MEDICINES.slice(0, 2).map(function (m) { return { code: m.barcode }; });

  items.forEach(function (item, index) {
    const m = findMedicine(item.code);
    const li = document.createElement("li");
    li.style.setProperty("--i", index);
    li.innerHTML =
      '<a class="recent-item" href="medicine.html?code=' + encodeURIComponent(m.barcode) + '">' +
        '<span class="recent-art">' + artFor(m) + "</span>" +
        '<span class="recent-text"><b>' + esc(m.name) + "</b><span>" + esc(m.use) + "</span></span>" +
        CHEVRON +
      "</a>";
    list.appendChild(li);
  });
})();
