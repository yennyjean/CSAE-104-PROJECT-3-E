import { notices } from "./notices.js";

const notesSection = document.querySelector("#notices");
const locked = document.querySelector("#locked");
const list = document.querySelector("#list");
const search = document.querySelector("#search");

function getUser() {
  try {
    return JSON.parse(sessionStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function render(items) {
  list.innerHTML = ""; // clear the old list first

  if (items.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No notices found.";
    list.appendChild(li);
    return;
  }

  items.forEach((n) => {
    const li = document.createElement("li");
    li.textContent = `${n.title}: ${n.message}`;
    list.appendChild(li);
  });
}

// Only logged-in visitors see the notices.
function showForUser() {
  const loggedIn = Boolean(getUser());
  notesSection.hidden = !loggedIn;
  locked.hidden = loggedIn;

  if (loggedIn) {
    search.value = "";
    render(notices);
  }
}

search.addEventListener("input", () => {
  const text = search.value.toLowerCase();
  const matches = notices.filter((n) => n.title.toLowerCase().includes(text));
  render(matches);
});

document.addEventListener("authchange", showForUser);
showForUser();