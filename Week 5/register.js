const form = document.querySelector("#register");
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

// Returns a message when something is wrong, or null when everything is fine.
function validate(data) {
  if (data.name.trim() === "") return "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return "Enter a valid email address.";
  if (data.password.length < 8) return "The password needs at least 8 characters.";
  if (data.password !== data.confirm) return "The two passwords do not match.";
  return null;
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  message.textContent = "";

  const data = Object.fromEntries(new FormData(form));
  const problem = validate(data);
  if (problem) {
    showMessage(problem, "error");
    return;
  }

  const email = data.email.trim().toLowerCase();
  const users = loadUsers();
  if (users.some((u) => u.email === email)) {
    showMessage("That email is already registered.", "error");
    return;
  }

  users.push({ name: data.name.trim(), email }); // the password is never stored

  try {
    localStorage.setItem("users", JSON.stringify(users));
  } catch (err) {
    showMessage("Could not save your account in this browser.", "error");
    return;
  }

  location.href = "login.html?registered=1";
});