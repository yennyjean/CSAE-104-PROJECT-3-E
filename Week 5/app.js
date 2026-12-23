// Lab 5 - fetch posts from a public API and show them as cards.
const API_URL = "https://jsonplaceholder.typicode.com/posts";
const MAX_CARDS = 10;

const statusEl = document.querySelector("#status");
const postsEl = document.querySelector("#posts");
const searchEl = document.querySelector("#search");
const reloadEl = document.querySelector("#reload");

let allPosts = [];

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("is-error", isError);
}

function render(posts) {
  postsEl.replaceChildren();

  if (posts.length === 0) {
    setStatus("No posts match your search.");
    return;
  }

  posts.slice(0, MAX_CARDS).forEach((p) => {
    const card = document.createElement("article");
    card.className = "post-card";

    const title = document.createElement("h3");
    title.textContent = p.title; // textContent keeps API text from being run as HTML

    const body = document.createElement("p");
    body.textContent = p.body;

    card.append(title, body);
    postsEl.appendChild(card);
  });

  setStatus(
    posts.length > MAX_CARDS
      ? `Showing ${MAX_CARDS} of ${posts.length} posts.`
      : ""
  );
}

function applySearch() {
  const term = searchEl.value.trim().toLowerCase();
  const matches = term
    ? allPosts.filter((p) => p.title.toLowerCase().includes(term))
    : allPosts;
  render(matches);
}

async function loadPosts() {
  setStatus("Loading...");
  postsEl.replaceChildren();
  if (reloadEl) reloadEl.disabled = true;

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    allPosts = await res.json();
    setStatus("");
    applySearch();
  } catch (err) {
    console.error(err);
    setStatus("Sorry, the posts could not be loaded. Please try again.", true);
  } finally {
    if (reloadEl) reloadEl.disabled = false;
  }
}

searchEl.addEventListener("input", applySearch);
if (reloadEl) reloadEl.addEventListener("click", loadPosts);

loadPosts();