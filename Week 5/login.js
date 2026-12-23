const form = document.querySelector("#login");
const message = document.querySelector("#message");

function showMessage(text, type) {
  message.className = type; // "error" or "ok"
  message.textContent = text;
}

function loadUsers() {
  try {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    return Array.isArray(users) ? users : [];
  } catch (err) {
    return [];
  }
}

// The register page sends people here with ?registered=1
if (new URLSearchParams(location.search).get("registered")) {
  showMessage("Account created. Please log in.", "ok");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  message.textContent = "";

  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;

  const user = loadUsers().find((u) => u.email === email);

  // Practice only: a real server checks the password against a hash (Week 16).
  if (!user || password.length < 8) {
    showMessage("The email or password is not right.", "error");
    return;
  }

  try {
    sessionStorage.setItem("user", JSON.stringify(user)); // forgotten when the tab closes
  } catch (err) {
    showMessage("Could not start your session in this browser.", "error");
    return;
  }

  location.href = "index.html";
});