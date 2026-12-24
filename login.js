

(function () {
  "use strict";

  if (Auth.current()) {
    location.replace("index.html");
    return;
  }

  const form = document.getElementById("loginForm");
  const identifier = document.getElementById("identifier");
  const password = document.getElementById("password");
  const remember = document.getElementById("remember");
  const idField = document.getElementById("idField");
  const pwField = document.getElementById("pwField");
  const idError = document.getElementById("idError");
  const pwError = document.getElementById("pwError");
  const formError = document.getElementById("formError");
  const submitBtn = document.getElementById("submitBtn");
  const submitText = document.getElementById("submitText");
  const eyeBtn = document.getElementById("eyeBtn");
  const toastEl = document.getElementById("toast");


  eyeBtn.addEventListener("click", function () {
    const show = password.type === "password";
    password.type = show ? "text" : "password";
    eyeBtn.setAttribute("aria-pressed", String(show));
    eyeBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });


  let toastTimer = null;

  document.getElementById("forgotBtn").addEventListener("click", function () {
    toastEl.textContent = "Password reset is not part of this demo. Create a new account to continue.";
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3500);
  });


  function setError(field, box, message) {
    box.textContent = message;
    field.classList.toggle("invalid", Boolean(message));
  }

  function clearErrors() {
    setError(idField, idError, "");
    setError(pwField, pwError, "");
    formError.textContent = "";
  }

  function shake() {
    form.classList.remove("shake");
    void form.offsetWidth;
    form.classList.add("shake");
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle("loading", on);
    submitText.textContent = on ? "Logging in..." : "Log in";
  }

  identifier.addEventListener("input", function () { setError(idField, idError, ""); });
  password.addEventListener("input", function () { setError(pwField, pwError, ""); });


  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors();

    let ok = true;
    if (!identifier.value.trim()) {
      setError(idField, idError, "Enter your email or phone number");
      ok = false;
    }
    if (!password.value) {
      setError(pwField, pwError, "Enter your password");
      ok = false;
    }
    if (!ok) {
      shake();
      return;
    }

    setLoading(true);
    try {
      await Auth.login(identifier.value, password.value, remember.checked);
      location.href = "index.html";
    } catch (error) {
      formError.textContent = error.message;
      shake();
      setLoading(false);
    }
  });
})();
