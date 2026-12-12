import { notices } from "./notices.js";

/* =====================================
   LOGIN CHECK
   Only logged-in visitors see the notices.
===================================== */

const user = JSON.parse(sessionStorage.getItem("user") || "null");

if (!user) {
  location.href = "splash.html";
} else {
  document.querySelector("#welcome").textContent = `Hello, ${user.name}`;
  document.querySelector("#logout").addEventListener("click", () => {
    sessionStorage.removeItem("user");
    location.href = "splash.html";
  });
}

/* =====================================
   RENDER THE LIST (DOM)
===================================== */

const list = document.querySelector("#list");

function render(items) {
  list.innerHTML = ""; // clear the old list first

  if (items.length === 0) {
    const li = document.createElement("li");
    li.className = "none";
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

render(notices);

/* =====================================
   EVENTS: SEARCH AS YOU TYPE
===================================== */

const search = document.querySelector("#search");

search.addEventListener("input", () => {
  const text = search.value.trim().toLowerCase();
  const matches = notices.filter((n) => n.title.toLowerCase().includes(text));
  render(matches);
});

/* =====================================
   WARM-UP EXERCISES (lab steps 5, 6, 7)
===================================== */

// Step 5: arrow functions
export const double = (n) => n * 2;
export const greet = (name) => `Hello, ${name}`;
export const isLong = (text) => text.length > 20;

// Step 6: map, filter, reduce
const items = [
  { name: "Coffee sachet", price: 8 },
  { name: "Biscuit", price: 12 },
  { name: "Softdrink", price: 25 },
  { name: "Candy", price: 2 },
];
export const names = items.map((item) => item.name);
export const cheap = items.filter((item) => item.price < 20);
export const total = items.reduce((sum, item) => sum + item.price, 0);

// Step 7: destructuring and spread
const notice = { id: 1, title: "Library hours", pinned: false };
export const { title } = notice;
export const pinnedNotice = { ...notice, pinned: true };
