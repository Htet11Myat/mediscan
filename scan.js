/* =========================================================
   Scan page: camera, barcode reading, flashlight, result
   Library: html5-qrcode (loaded in scan.html)
   ========================================================= */

(function () {
  "use strict";

  const INFO_PAGE = "medicine.html"; /* the medicine information page */

  /* ---------- Elements ---------- */
  const app = document.getElementById("app");
  const badge = document.getElementById("badge");
  const hint = document.getElementById("hint");
  const sheet = document.getElementById("sheet");
  const manualSheet = document.getElementById("manualSheet");
  const manualMsg = document.getElementById("manualMsg");
  const manualCode = document.getElementById("manualCode");
  const scrim = document.getElementById("scrim");
  const torchBtn = document.getElementById("torchBtn");
  const toastEl = document.getElementById("toast");

  const HINT_TEXT = "Hold the barcode inside the frame";

  /* Icons (the "draw" class makes the line animate in) */
  const ICON_OK =
    '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path class="draw" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  const ICON_WARN =
    '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path class="draw" d="M12 6v8"/><path class="draw" d="M12 18.5v.01"/></svg>';

  /* ---------- State ---------- */
  let scanner = null;
  let torchOn = false;
  let locked = false; /* true while a result is on screen */

  /* =======================================================
     1. Start the camera
     ======================================================= */

  async function startScanner() {
    if (typeof Html5Qrcode === "undefined") {
      cameraFailed("The scanner could not load. Check your internet connection.");
      return;
    }

    const F = Html5QrcodeSupportedFormats;
    scanner = new Html5Qrcode("reader", {
      formatsToSupport: [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.CODE_128, F.CODE_39, F.QR_CODE],
      useBarCodeDetectorIfSupported: true,
      verbose: false
    });

    try {
      await scanner.start(
        { facingMode: "environment" },   /* back camera */
        { fps: 10 },
        onDecoded,
        function () { /* no barcode in this frame: ignore */ }
      );
      app.classList.remove("starting");
      hint.textContent = HINT_TEXT;
    } catch (error) {
      if (error && /NotAllowed|Permission/i.test(String(error))) {
        cameraFailed("Camera permission is blocked. Allow camera access, or type the number.");
      } else {
        cameraFailed("Camera not available here. Use HTTPS or localhost, or type the number.");
      }
    }
  }

  function cameraFailed(message) {
    app.classList.remove("starting");
    hint.textContent = "Camera unavailable";
    scanner = null;
    openManual(message);
  }

  /* =======================================================
     2. A barcode was read
     ======================================================= */

  function onDecoded(text) {
    if (locked) return;
    locked = true;

    if (navigator.vibrate) navigator.vibrate(80);
    try { scanner.pause(true); } catch (error) { /* already paused */ }

    handleCode(text);
  }

  function handleCode(raw) {
    const code = String(raw).trim();
    if (!code) return;
    locked = true;
    closeManual();

    const medicine = findMedicine(code);

    saveHistory({
      code: code,
      name: medicine ? medicine.name : "Barcode not found",
      use: medicine ? medicine.use : code,
      found: Boolean(medicine)
    });

    /* Show the tick (or warning) on the frame first, then the sheet */
    setState(medicine ? "ok" : "warn");
    setTimeout(function () { showSheet(medicine, code); }, 700);
  }

  function setState(state) {
    app.classList.remove("ok", "warn");
    badge.innerHTML = "";
    if (state) {
      app.classList.add(state);
      badge.innerHTML = state === "ok" ? ICON_OK : ICON_WARN;
    }
  }

  /* =======================================================
     3. Result sheet
     ======================================================= */

  function showSheet(medicine, code) {
    sheet.textContent = "";

    const status = document.createElement("div");
    status.className = "status " + (medicine ? "ok" : "warn");
    status.innerHTML = medicine ? ICON_OK : ICON_WARN;

    const title = document.createElement("h2");
    const note = document.createElement("p");

    const again = document.createElement("button");
    again.type = "button";
    again.className = "btn";
    again.textContent = "Scan again";
    again.addEventListener("click", resumeScanning);

    if (medicine) {
      title.textContent = medicine.name;
      note.textContent = medicine.use + ". For information only, not medical advice.";

      const view = document.createElement("a");
      view.className = "btn primary";
      view.href = INFO_PAGE + "?code=" + encodeURIComponent(code);
      view.textContent = "View information";

      sheet.append(status, title, note, view, again);
    } else {
      title.textContent = "Barcode not found";
      note.textContent = "Code " + code + " is not in our list yet. Try again, or search by name.";

      const home = document.createElement("a");
      home.className = "btn primary";
      home.href = "index.html";
      home.textContent = "Search by name";

      sheet.append(status, title, note, home, again);
    }

    scrim.classList.add("show");
    sheet.classList.add("open");
  }

  function resumeScanning() {
    sheet.classList.remove("open");
    scrim.classList.remove("show");
    setState(null);
    locked = false;

    if (scanner && scanner.getState() === Html5QrcodeScannerState.PAUSED) {
      scanner.resume();
    }
  }

  /* =======================================================
     4. Type the number by hand
     ======================================================= */

  function openManual(message) {
    manualMsg.textContent = message || "Can't scan? Type the digits printed under the barcode.";
    scrim.classList.add("show");
    manualSheet.classList.add("open");
    setTimeout(function () { manualCode.focus(); }, 350);
  }

  function closeManual() {
    manualSheet.classList.remove("open");
    if (!sheet.classList.contains("open")) scrim.classList.remove("show");
    manualCode.blur();
  }

  /* =======================================================
     5. Flashlight (torch)
     ======================================================= */

  async function toggleTorch() {
    try {
      const torch = scanner.getRunningTrackCameraCapabilities().torchFeature();
      if (!torch.isSupported()) {
        toast("Flashlight is not available on this device");
        return;
      }
      torchOn = !torchOn;
      await torch.apply(torchOn);
      torchBtn.setAttribute("aria-pressed", String(torchOn));
    } catch (error) {
      torchOn = false;
      toast("Flashlight is not available on this device");
    }
  }

  /* =======================================================
     6. Small helpers
     ======================================================= */

  let toastTimer = null;

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2500);
  }

  /* =======================================================
     7. Wire everything up
     ======================================================= */

  torchBtn.addEventListener("click", toggleTorch);
  document.getElementById("manualOpen").addEventListener("click", function () { openManual(); });
  document.getElementById("manualCancel").addEventListener("click", closeManual);
  document.getElementById("manualBtn").addEventListener("click", function () {
    handleCode(manualCode.value);
  });

  manualCode.addEventListener("keydown", function (event) {
    if (event.key === "Enter") handleCode(manualCode.value);
  });

  scrim.addEventListener("click", function () {
    if (manualSheet.classList.contains("open")) closeManual();
    else if (sheet.classList.contains("open")) resumeScanning();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (manualSheet.classList.contains("open")) closeManual();
    else if (sheet.classList.contains("open")) resumeScanning();
  });

  window.addEventListener("pagehide", function () {
    if (scanner) {
      try { scanner.stop(); } catch (error) { /* already stopped */ }
    }
  });

  startScanner();
})();