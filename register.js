
(function () {
  "use strict";

  if (Auth.current()) {
    location.replace("index.html");
    return;
  }

  const form = document.getElementById("regForm");
  const formError = document.getElementById("formError");
  const submitBtn = document.getElementById("submitBtn");
  const submitText = document.getElementById("submitText");
  const meter = document.getElementById("meter");
  const meterText = document.getElementById("meterText");
  const termsDialog = document.getElementById("termsDialog");

  const input = function (id) { return document.getElementById(id); };
  const fieldOf = function (name) { return form.querySelector('[data-for="' + name + '"]'); };
  const errorOf = function (name) { return form.querySelector('[data-error="' + name + '"]'); };


  function setError(name, message) {
    errorOf(name).textContent = message;
    const field = fieldOf(name);
    if (field) field.classList.toggle("invalid", Boolean(message));
  }


  const rules = {
    first: function () { return input("first").value.trim() ? "" : "Enter your first name"; },
    last: function () { return input("last").value.trim() ? "" : "Enter your last name"; },
    email: function () {
      const v = input("email").value.trim();
      if (!v) return "Enter your email";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "That email does not look right";
    },
    phone: function () {
      const digits = input("phone").value.replace(/\D/g, "");
      if (!digits) return "Enter your phone number";
      return digits.length >= 8 && digits.length <= 15 ? "" : "Phone numbers have 8 to 15 digits";
    },
    password: function () {
      const v = input("password").value;
      if (!v) return "Create a password";
      return v.length >= 8 ? "" : "Use at least 8 characters";
    },
    confirm: function () {
      const v = input("confirm").value;
      if (!v) return "Repeat your password";
      return v === input("password").value ? "" : "The passwords do not match";
    },
    terms: function () { return input("terms").checked ? "" : "Please agree to continue"; }
  };

  Object.keys(rules).forEach(function (name) {
    const el = input(name);
    el.addEventListener("blur", function () { if (name !== "terms") setError(name, rules[name]()); });
    el.addEventListener("input", function () { setError(name, ""); });
    el.addEventListener("change", function () { if (name === "terms") setError(name, ""); });
  });


  function strength(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) score++;
    return Math.max(score, pw ? 1 : 0);
  }

  input("password").addEventListener("input", function () {
    const pw = input("password").value;
    const level = strength(pw);
    meter.classList.toggle("show", pw.length > 0);
    meter.querySelectorAll("i").forEach(function (bar, i) {
      bar.className = i < level ? "on-" + level : "";
    });
    meterText.textContent = ["", "Weak", "Okay", "Good", "Strong"][level];
  });


  form.querySelectorAll("[data-eye]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = input(btn.dataset.eye);
      const show = target.type === "password";
      target.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });


  document.getElementById("termsBtn").addEventListener("click", function () {
    if (termsDialog.showModal) termsDialog.showModal();
  });
  document.getElementById("termsClose").addEventListener("click", function () {
    termsDialog.close();
  });


  function shake() {
    form.classList.remove("shake");
    void form.offsetWidth;
    form.classList.add("shake");
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle("loading", on);
    submitText.textContent = on ? "Creating account..." : "Register";
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    formError.textContent = "";

    let firstBad = null;
    Object.keys(rules).forEach(function (name) {
      const message = rules[name]();
      setError(name, message);
      if (message && !firstBad) firstBad = name;
    });

    if (firstBad) {
      shake();
      input(firstBad).focus();
      return;
    }

    setLoading(true);
    try {
      await Auth.register({
        first: input("first").value,
        last: input("last").value,
        email: input("email").value,
        phone: input("phone").value,
        password: input("password").value
      });
      location.href = "index.html";
    } catch (error) {
      formError.textContent = error.message;
      shake();
      setLoading(false);
    }
  });
})();
