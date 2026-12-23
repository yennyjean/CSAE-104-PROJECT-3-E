(function () {
  "use strict";

  var USERS_KEY = "users";   // all accounts (localStorage)
  var SESSION_KEY = "user";  // who is logged in (sessionStorage, forgotten when the tab closes)

  var guestBox = document.getElementById("guest-actions");
  var userBox = document.getElementById("user-actions");
  var welcome = document.getElementById("welcome");
  var loginDialog = document.getElementById("login-dialog");
  var registerDialog = document.getElementById("register-dialog");
  var loginForm = document.getElementById("login-form");
  var registerForm = document.getElementById("register-form");

  if (!guestBox || !userBox || !welcome || !loginDialog || !registerDialog || !loginForm || !registerForm) { return; }

  /* ---------- storage ---------- */

  function loadUsers() {
    try {
      var users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(users) ? users : [];
    } catch (e) {
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  function setSession(user) {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearSession() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  /* ---------- password hashing (the plain password is never stored) ---------- */

  function canHash() {
    return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues);
  }

  function toHex(bytes) {
    return Array.prototype.map.call(bytes, function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  function makeSalt() {
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return toHex(bytes);
  }

  async function hashPassword(password, salt) {
    var data = new TextEncoder().encode(salt + ":" + password);
    var digest = await window.crypto.subtle.digest("SHA-256", data);
    return toHex(new Uint8Array(digest));
  }

  /* ---------- pop-ups ---------- */

  function setMessage(form, text, type) {
    var el = form.querySelector(".auth-message");
    el.className = "auth-message" + (type ? " " + type : "");
    el.textContent = text;
  }

  function openDialog(dialog) {
    if (!dialog.open) { dialog.showModal(); }
    var first = dialog.querySelector("input");
    if (first) { first.focus(); }
  }

  function openLogin(email, notice) {
    if (registerDialog.open) { registerDialog.close(); }
    loginForm.reset();
    setMessage(loginForm, notice || "", notice ? "ok" : "");
    if (email) { loginForm.elements.email.value = email; }
    openDialog(loginDialog);
    if (email) { loginForm.elements.password.focus(); }
  }

  function openRegister() {
    if (loginDialog.open) { loginDialog.close(); }
    registerForm.reset();
    setMessage(registerForm, "", "");
    openDialog(registerDialog);
  }

  // Clicking the blurred background closes the pop-up.
  [loginDialog, registerDialog].forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) { dialog.close(); }
    });
  });

  /* ---------- header: guest buttons or greeting + log out ---------- */

  function renderAccount() {
    var user = getSession();
    var loggedIn = !!(user && user.name);

    guestBox.hidden = loggedIn;
    userBox.hidden = !loggedIn;
    welcome.textContent = loggedIn ? "Hello, " + user.name : "";

    // main.js listens for this to show or hide the notices.
    document.dispatchEvent(new CustomEvent("authchange"));
  }

  document.addEventListener("click", function (event) {
    var closeBtn = event.target.closest("[data-auth-close]");
    if (closeBtn) {
      closeBtn.closest("dialog").close();
      return;
    }

    var trigger = event.target.closest("[data-auth]");
    if (!trigger) { return; }

    event.preventDefault();
    var action = trigger.getAttribute("data-auth");

    if (action === "login") { openLogin(); }
    else if (action === "register") { openRegister(); }
    else if (action === "logout") {
      clearSession();
      renderAccount();
    }
  });

  /* ---------- REGISTER ---------- */

  function validate(data) {
    if (data.name.trim() === "") { return "Enter your name."; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) { return "Enter a valid email address."; }
    if (data.password.length < 8) { return "The password needs at least 8 characters."; }
    if (data.password !== data.confirm) { return "The two passwords do not match."; }
    return null;
  }

  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    setMessage(registerForm, "", "");

    var data = Object.fromEntries(new FormData(registerForm));
    var problem = validate(data);
    if (problem) { setMessage(registerForm, problem, "error"); return; }

    if (!canHash()) {
      setMessage(registerForm, "Accounts need https or localhost. Open the site through a local server.", "error");
      return;
    }

    var email = data.email.trim().toLowerCase();
    var users = loadUsers();
    if (users.some(function (u) { return u.email === email; })) {
      setMessage(registerForm, "That email is already registered.", "error");
      return;
    }

    var salt = makeSalt();
    var hash = await hashPassword(data.password, salt);
    users.push({ name: data.name.trim(), email: email, salt: salt, hash: hash });

    if (!saveUsers(users)) {
      setMessage(registerForm, "Could not save your account in this browser.", "error");
      return;
    }

    openLogin(email, "Account created. Please log in.");
  });

  /* ---------- LOG IN ---------- */

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    setMessage(loginForm, "", "");

    var email = loginForm.elements.email.value.trim().toLowerCase();
    var password = loginForm.elements.password.value;
    var user = loadUsers().find(function (u) { return u.email === email; });
    var ok = false;

    if (user) {
      if (user.hash && user.salt) {
        if (!canHash()) {
          setMessage(loginForm, "Log in needs https or localhost. Open the site through a local server.", "error");
          return;
        }
        ok = (await hashPassword(password, user.salt)) === user.hash;
      } else {
        // Accounts made on the lab's register page store no password.
        ok = password.length >= 8;
      }
    }

    if (!ok) {
      setMessage(loginForm, "The email or password is not right.", "error");
      return;
    }

    if (!setSession({ name: user.name, email: user.email })) {
      setMessage(loginForm, "Could not start your session in this browser.", "error");
      return;
    }

    loginDialog.close();
    renderAccount();
  });

  renderAccount();
})();