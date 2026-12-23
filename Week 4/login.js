const form = document.querySelector("#login");
const message = document.querySelector("#message");

// Display a message after successful registration.
if (new URLSearchParams(location.search).get("registered")) {
    message.className = "ok";
    message.textContent = "Account created. Please log in.";
}

form.addEventListener("submit", (event) => {

    event.preventDefault();

    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;

    const users = JSON.parse(localStorage.getItem("users") || "[]");

    const user = users.find((u) => u.email === email);

    // Practice only: real password verification happens on a server.
    if (!user || password.length < 8) {
        message.className = "error";
        message.textContent = "The email or password is not right.";
        return;
    }

    // Remember the logged-in user while the tab is open.
    sessionStorage.setItem("user", JSON.stringify(user));

    location.href = "index.html";

});