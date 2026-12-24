
(function () {
  "use strict";

  const grid = document.getElementById("grid");

  MEDICINES.forEach(function (m) {
    const tile = document.createElement("div");
    tile.className = "tile";

    const title = document.createElement("h2");
    title.textContent = m.name;

    const code = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    tile.append(title, code);
    grid.appendChild(tile);

    if (window.JsBarcode) {
      JsBarcode(code, m.barcode, { format: "EAN13", height: 70, fontSize: 16, margin: 8 });
    } else {
      title.textContent += " (" + m.barcode + ")";
    }
  });
})();
