/* Lab 5: fetch posts from a public API and show them as cards */

const API_URL = "https://jsonplaceholder.typicode.com/posts";

const statusEl = document.querySelector("#status");
const postsEl = document.querySelector("#posts");
const searchEl = document.querySelector("#search");
const reloadEl = document.querySelector("#reload");
let allPosts = [];

// Show up to 10 posts as cards.
function render(posts) {
  postsEl.innerHTML = "";
  posts.slice(0, 10).forEach((p) => {
    const card = document.createElement("article");
    const title = document.createElement("h3");
    const body = document.createElement("p");
    card.className = "post-card";
    title.textContent = p.title; // textContent keeps API text from becoming HTML
    body.textContent = p.body;
    card.append(title, body);
    postsEl.appendChild(card);
  });
}

async function loadPosts() {
  statusEl.textContent = "Loading...";
  postsEl.innerHTML = "";
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    allPosts = await res.json();
    statusEl.textContent = "";
    render(allPosts);
  } catch (err) {
    statusEl.textContent = "Sorry, the posts could not be loaded. Please try again.";
  }
}

// Challenge: filter the posts by title as you type.
searchEl.addEventListener("input", () => {
  const text = searchEl.value.trim().toLowerCase();
  const matches = allPosts.filter((p) => p.title.toLowerCase().includes(text));
  render(matches);
  statusEl.textContent = matches.length === 0 && allPosts.length ? "No posts found." : "";
});

reloadEl.addEventListener("click", () => {
  searchEl.value = "";
  loadPosts();
});

loadPosts();
