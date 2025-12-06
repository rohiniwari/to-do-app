const API_URL = "https://jsonplaceholder.typicode.com/todos";
const STORAGE_KEY = "todofy20-enhanced";

let todos = [];
let filterType = "all";

// ---------------- INIT ----------------
async function loadTodos() {
  let stored = JSON.parse(localStorage.getItem(STORAGE_KEY));

  if (!stored) {
    const res = await fetch(API_URL);
    const data = await res.json();
    stored = data.slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  }

  todos = stored;
  renderTodos();
}

// ---------------- SAVE ----------------
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  renderTodos();
}

// ---------------- RENDER ----------------
function renderTodos() {
  const list = document.getElementById("todoList");
  list.innerHTML = "";

  let filtered = todos.filter(t => {
    if (filterType === "active") return !t.completed;
    if (filterType === "completed") return t.completed;
    return true;
  });

  const search = document.getElementById("searchInput").value.toLowerCase();
  if (search) {
    filtered = filtered.filter(t => t.title.toLowerCase().includes(search));
  }

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty fade">No Todos Available</div>`;
    return;
  }

  filtered.forEach(todo => {
    const item = document.createElement("div");
    item.className = "todo fade" + (todo.completed ? " completed" : "");
    item.setAttribute("data-id", todo.id);
    item.draggable = true;

    item.innerHTML = `
      <div class="left">
        <div class="checkbox">${todo.completed ? "✓" : ""}</div>
        <div class="title" contenteditable="true">${todo.title}</div>
      </div>
      <button class="delete-btn">Delete</button>
    `;

    // Toggle complete
    item.querySelector(".checkbox").onclick = () => toggle(todo.id);

    // Delete
    item.querySelector(".delete-btn").onclick = () => deleteTodo(todo.id);

    // Edit
    const titleEl = item.querySelector(".title");
    titleEl.onblur = () => updateTitle(todo.id, titleEl.textContent.trim());
    titleEl.onkeydown = e => {
      if (e.key === "Enter") {
        e.preventDefault();
        titleEl.blur();
      }
    };

    // Dragging
    item.ondragstart = dragStart;
    item.ondragend = dragEnd;
    item.ondragover = dragOver;

    list.appendChild(item);
  });
}

// ---------------- CRUD ----------------
function addTodo(text) {
  todos.unshift({
    id: Date.now(),
    title: text,
    completed: false
  });
  save();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
}

function toggle(id) {
  todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  save();
}

function updateTitle(id, title) {
  todos = todos.map(t => t.id === id ? { ...t, title } : t);
  save();
}

function deleteAllTodos() {
  todos = [];
  save();
}

// ---------------- FILTERS ----------------
document.querySelectorAll(".filter").forEach(btn => {
  btn.onclick = () => {
    document.querySelector(".filter.active").classList.remove("active");
    btn.classList.add("active");
    filterType = btn.dataset.filter;
    renderTodos();
  };
});

// ---------------- SEARCH ----------------
document.getElementById("searchInput").oninput = renderTodos;

// ---------------- ADD ----------------
document.getElementById("addBtn").onclick = () => {
  const input = document.getElementById("addInput");
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = "";
};
document.getElementById("addInput").onkeydown = e => {
  if (e.key === "Enter") document.getElementById("addBtn").click();
};

// ---------------- DRAG & DROP ----------------
let dragged;

function dragStart(e) {
  dragged = this;
  this.classList.add("dragging");
}
function dragEnd() {
  this.classList.remove("dragging");
  reorder();
}
function dragOver(e) {
  e.preventDefault();
  const list = document.getElementById("todoList");
  const after = [...list.children].find(item => {
    return e.clientY <= item.offsetTop + item.offsetHeight / 2;
  });
  list.insertBefore(dragged, after);
}
function reorder() {
  const ids = [...document.querySelectorAll(".todo")].map(t => t.dataset.id);
  todos = ids.map(id => todos.find(t => t.id == id));
  save();
}

// ---------------- THEME ----------------
document.getElementById("themeToggle").onclick = () => {
  document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", document.documentElement.classList.contains("dark"));
};

// ---------------- DELETE ALL ----------------
document.getElementById("deleteAllBtn").onclick = () => {
  if (confirm("Are you sure you want to delete all todos?")) {
    deleteAllTodos();
  }
};

// Restore theme
if (localStorage.getItem("theme") === "true") {
  document.documentElement.classList.add("dark");
}

// Start
loadTodos();
