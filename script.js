const API_URL = "http://localhost:5000/api/posts";

const postForm = document.getElementById("postForm");
const postsDiv = document.getElementById("posts");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const postIdInput = document.getElementById("postId");
const messageDiv = document.getElementById("message");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const cancelEditBtn = document.getElementById("cancelEdit");

let postsCache = [];

// Utility: show temporary messages
function showMessage(text, type = "info") {
  if (!messageDiv) return;
  messageDiv.textContent = text;
  messageDiv.style.color = type === "error" ? "#ef4444" : "#0f172a";
  setTimeout(() => { messageDiv.textContent = ""; }, 3000);
}

// Fetch and render posts
async function fetchPosts() {
  try {
    const res = await fetch(API_URL);
    postsCache = await res.json();
    renderPosts();
  } catch (err) {
    showMessage("Unable to load posts. Is the backend running?", "error");
    console.error(err);
  }
}

function renderPosts() {
  const q = (searchInput?.value || "").toLowerCase().trim();
  const sortVal = sortSelect?.value || "new";
  let list = Array.from(postsCache);

  if (q) {
    list = list.filter(p =>
      (p.title || "").toLowerCase().includes(q) ||
      (p.content || "").toLowerCase().includes(q)
    );
  }

  if (sortVal === "new") list.sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt));
  else if (sortVal === "old") list.sort((a,b)=> new Date(a.createdAt) - new Date(b.createdAt));
  else if (sortVal === "title") list.sort((a,b)=> (a.title||"").localeCompare(b.title||""));

  postsDiv.innerHTML = "";
  if (list.length === 0) {
    postsDiv.innerHTML = `<div class="card post-card"><p style="color:var(--muted)">No posts found.</p></div>`;
    return;
  }

  for (const p of list) {
    const card = document.createElement("article");
    card.className = "post-card card";

    const header = document.createElement("div");
    header.className = "post-header";

    const h = document.createElement("h3");
    h.className = "post-title";
    h.textContent = p.title || "(untitled)";

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEditPost(p));

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn delete";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => handleDelete(p._id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    header.appendChild(h);
    header.appendChild(actions);

    const body = document.createElement("p");
    body.className = "post-body";
    body.textContent = p.content || "";

    const meta = document.createElement("div");
    meta.className = "post-meta";
    const date = new Date(p.createdAt || p.updatedAt || Date.now());
    meta.textContent = `Posted • ${date.toLocaleString()}`;

    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(meta);

    postsDiv.appendChild(card);
  }
}

// Form submit (create or update)
postForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const id = postIdInput.value;

  if (!title || !content) {
    showMessage("Please enter title and content", "error");
    return;
  }

  try {
    if (id) {
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      showMessage("Post updated");
    } else {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      showMessage("Post created");
    }
    postForm.reset();
    postIdInput.value = "";
    fetchPosts();
  } catch (err) {
    console.error(err);
    showMessage("Failed to save post", "error");
  }
});

function startEditPost(post) {
  postIdInput.value = post._id || "";
  titleInput.value = post.title || "";
  contentInput.value = post.content || "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

cancelEditBtn?.addEventListener("click", () => {
  postForm.reset();
  postIdInput.value = "";
});

// Delete with confirmation
async function handleDelete(id) {
  if (!confirm("Delete this post? This cannot be undone.")) return;
  try {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    showMessage("Post deleted");
    fetchPosts();
  } catch (err) {
    console.error(err);
    showMessage("Delete failed", "error");
  }
}

// Search + sort listeners
searchInput?.addEventListener("input", () => renderPosts());
sortSelect?.addEventListener("change", () => renderPosts());

// initial load
fetchPosts();

