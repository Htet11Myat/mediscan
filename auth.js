

const Auth = (function () {
  "use strict";

  const USERS_KEY = "mediscan_users";
  const SESSION_KEY = "mediscan_session";


  function readJSON(storage, key, fallback) {
    try {
      return JSON.parse(storage.getItem(key)) || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function users() {
    return readJSON(localStorage, USERS_KEY, []);
  }

  function toHex(bytes) {
    return Array.from(bytes, function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  async function hashPassword(password, salt) {
    if (!(window.crypto && crypto.subtle)) {
      throw new Error("Open this page with https:// or localhost so passwords can be protected.");
    }
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: enc.encode(salt), iterations: 100000, hash: "SHA-256" },
      key,
      256
    );
    return toHex(new Uint8Array(bits));
  }

  function newSalt() {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return toHex(bytes);
  }

  const cleanEmail = function (v) { return String(v).trim().toLowerCase(); };
  const cleanPhone = function (v) { return String(v).replace(/[^\d+]/g, ""); };

  function startSession(user, remember) {
    const data = JSON.stringify({ id: user.id, first: user.first, last: user.last, email: user.email });
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, data);
  }


  async function register(details) {
    const list = users();
    const email = cleanEmail(details.email);
    const phone = cleanPhone(details.phone);

    if (list.some(function (u) { return u.email === email; })) {
      throw new Error("An account with this email already exists.");
    }
    if (list.some(function (u) { return u.phone === phone; })) {
      throw new Error("An account with this phone number already exists.");
    }

    const salt = newSalt();
    const user = {
      id: "u" + Date.now(),
      first: details.first.trim(),
      last: details.last.trim(),
      email: email,
      phone: phone,
      salt: salt,
      hash: await hashPassword(details.password, salt)
    };

    list.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(list));
    startSession(user, true);
    return user;
  }

  async function login(identifier, password, remember) {
    const id = String(identifier).trim();
    const email = cleanEmail(id);
    const phone = cleanPhone(id);

    const user = users().find(function (u) {
      return u.email === email || (phone.length >= 6 && u.phone === phone);
    });

    const fail = new Error("Email, phone number or password is not correct.");
    if (!user) throw fail;
    if ((await hashPassword(password, user.salt)) !== user.hash) throw fail;

    startSession(user, remember);
    return user;
  }

  function current() {
    return readJSON(sessionStorage, SESSION_KEY, null) || readJSON(localStorage, SESSION_KEY, null);
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  function require() {
    const user = current();
    if (!user) {
      location.replace("login.html");
      return null;
    }
    return user;
  }

  return { register: register, login: login, current: current, logout: logout, require: require };
})();
