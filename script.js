const API_URL = "http://localhost:3000/movies";

const movieListDiv = document.getElementById("movie-list");
const searchInput = document.getElementById("search-input");
const addForm = document.getElementById("add-movie-form");

const editModal = document.getElementById("edit-modal");
const editForm = document.getElementById("edit-form");
const cancelEditBtn = document.getElementById("cancel-edit");

let allMovies = [];

function showModal() {
  editModal.classList.remove("hidden");
}
function hideModal() {
  editModal.classList.add("hidden");
}

function renderMovies(movies) {
  movieListDiv.innerHTML = "";
  if (!movies.length) {
    movieListDiv.innerHTML = "<p>No movies found.</p>";
    return;
  }
  movies.forEach((movie) => {
    const div = document.createElement("div");
    div.className = "movie-item";
    div.innerHTML = `
      <div class="movie-meta">
        <strong>${escapeHtml(movie.title)}</strong> (${
      movie.year
    }) — ${escapeHtml(movie.genre || "")}
      </div>
      <div class="movie-actions">
        <button class="btn" data-action="edit" data-id="${
          movie.id
        }">Edit</button>
        <button class="btn alt" data-action="delete" data-id="${
          movie.id
        }">Delete</button>
      </div>
    `;
    movieListDiv.appendChild(div);
  });
}

function escapeHtml(str) {
  if (!str) return "";
  return str.replace(
    /[&<>"']/g,
    (s) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        s
      ])
  );
}

async function fetchMovies() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to fetch movies");
    const movies = await res.json();
    allMovies = movies;
    renderMovies(movies);
  } catch (err) {
    console.error(err);
    movieListDiv.innerHTML = `<p class="error">Unable to load movies: ${err.message}</p>`;
  }
}

fetchMovies();

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return renderMovies(allMovies);
  const filtered = allMovies.filter(
    (m) =>
      (m.title || "").toLowerCase().includes(q) ||
      (m.genre || "").toLowerCase().includes(q)
  );
  renderMovies(filtered);
});

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  const genre = document.getElementById("genre").value.trim();
  const year = parseInt(document.getElementById("year").value, 10);

  if (!title || !year) {
    alert("Please provide title and year.");
    return;
  }

  const newMovie = { title, genre, year };
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newMovie),
    });
    if (!res.ok) throw new Error("Failed to add movie");
    addForm.reset();
    await fetchMovies();
  } catch (err) {
    console.error(err);
    alert("Error adding movie: " + err.message);
  }
});

movieListDiv.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === "delete") handleDelete(id);
  if (action === "edit") openEditModal(id);
});

async function handleDelete(id) {
  if (!confirm("Delete this movie?")) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete");
    await fetchMovies();
  } catch (err) {
    console.error(err);
    alert("Delete failed: " + err.message);
  }
}

function openEditModal(id) {
  const movie = allMovies.find((m) => m.id == id);
  if (!movie) return alert("Movie not found");
  document.getElementById("edit-id").value = movie.id;
  document.getElementById("edit-title").value = movie.title;
  document.getElementById("edit-genre").value = movie.genre || "";
  document.getElementById("edit-year").value = movie.year;

  showModal();
  document.getElementById("edit-title").focus();
}

cancelEditBtn.addEventListener("click", () => hideModal());

editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("edit-id").value;
  const title = document.getElementById("edit-title").value.trim();
  const genre = document.getElementById("edit-genre").value.trim();
  const year = parseInt(document.getElementById("edit-year").value, 10);

  if (!title || !year) return alert("Title and year required.");

  const updated = { id: Number(id), title, genre, year };
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    if (!res.ok) throw new Error("Failed to update");
    hideModal();
    await fetchMovies();
  } catch (err) {
    console.error(err);
    alert("Update failed: " + err.message);
  }
});
