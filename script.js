let todos = [
  {
    id: 1,
    text: "Learn HTML CSS JavaScript",
    completed: true,
    important: true,
    category: "Study",
    date: "2026-05-10",
  },
  {
    id: 2,
    text: "Build my portfolio website",
    completed: false,
    important: true,
    category: "Work",
    date: "2026-05-12",
  },
  {
    id: 3,
    text: "Buy groceries from market",
    completed: false,
    important: false,
    category: "Shopping",
    date: "2026-05-11",
  },
];

let currentFilter = "All";
let newImportant = false;
let editingId = null;
let isDark = true;

const categoryColors = {
  Personal: "#6c63ff",
  Work: "#ff6584",
  Shopping: "#43c6ac",
  Health: "#f7971e",
  Study: "#4facfe",
};

function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle("light", !isDark);
  document.getElementById("themeBtn").textContent = isDark ? "☀️" : "🌙";
}

function toggleImportantNew() {
  newImportant = !newImportant;
  const btn = document.getElementById("impBtn");
  btn.textContent = newImportant ? "⭐ Important" : "⭐ Normal";
  btn.classList.toggle("active", newImportant);
}

function addTodo() {
  const input = document.getElementById("taskInput");
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  const cat = document.getElementById("catSelect").value;
  const date =
    document.getElementById("dateInput").value ||
    new Date().toISOString().split("T")[0];

  todos.unshift({
    id: Date.now(),
    text,
    completed: false,
    important: newImportant,
    category: cat,
    date,
  });

  input.value = "";
  newImportant = false;
  document.getElementById("impBtn").textContent = "⭐ Normal";
  document.getElementById("impBtn").classList.remove("active");
  document.getElementById("dateInput").value = "";

  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  renderTodos();
}

function toggleComplete(id) {
  todos = todos.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t,
  );
  renderTodos();
}

function toggleImportant(id) {
  todos = todos.map((t) =>
    t.id === id ? { ...t, important: !t.important } : t,
  );
  renderTodos();
}

function startEdit(id) {
  editingId = id;
  renderTodos();
  const inp = document.getElementById("edit-" + id);
  if (inp) {
    inp.focus();
    inp.select();
  }
}

function saveEdit(id) {
  const inp = document.getElementById("edit-" + id);
  if (!inp || !inp.value.trim()) return;
  todos = todos.map((t) =>
    t.id === id ? { ...t, text: inp.value.trim() } : t,
  );
  editingId = null;
  renderTodos();
}

function cancelEdit() {
  editingId = null;
  renderTodos();
}

function setFilter(f) {
  currentFilter = f;
  renderTodos();
}

function clearCompleted() {
  todos = todos.filter((t) => !t.completed);
  renderTodos();
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderTodos() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const completed = todos.filter((t) => t.completed).length;
  const total = todos.length;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("counter").textContent =
    `${completed} of ${total} tasks completed`;
  document.getElementById("progressBar").style.width = progress + "%";

  const filterDefs = [
    { key: "All", label: `📋 All (${total})` },
    {
      key: "Active",
      label: `⏳ Active (${todos.filter((t) => !t.completed).length})`,
    },
    { key: "Completed", label: `✅ Done (${completed})` },
    {
      key: "Important",
      label: `⭐ Important (${todos.filter((t) => t.important).length})`,
    },
  ];
  document.getElementById("filters").innerHTML = filterDefs
    .map(
      (f) => `
    <button class="filter-btn ${currentFilter === f.key ? "active" : ""}" onclick="setFilter('${f.key}')">
      ${f.label}
    </button>
  `,
    )
    .join("");

  document.getElementById("stats").innerHTML = `
    <div class="stat-card"><div class="stat-icon">📋</div><div class="stat-value" style="color:#6c63ff">${total}</div><div class="stat-label">Total</div></div>
    <div class="stat-card"><div class="stat-icon">⏳</div><div class="stat-value" style="color:#f7971e">${todos.filter((t) => !t.completed).length}</div><div class="stat-label">Active</div></div>
    <div class="stat-card"><div class="stat-icon">✅</div><div class="stat-value" style="color:#43c6ac">${completed}</div><div class="stat-label">Done</div></div>
  `;

  let filtered = todos.filter((t) => {
    const matchSearch = t.text.toLowerCase().includes(search);
    if (currentFilter === "Active") return !t.completed && matchSearch;
    if (currentFilter === "Completed") return t.completed && matchSearch;
    if (currentFilter === "Important") return t.important && matchSearch;
    return matchSearch;
  });

  const list = document.getElementById("todoList");
  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty"><div class="empty-icon">📭</div><p>No tasks found</p></div>`;
  } else {
    list.innerHTML = filtered
      .map((todo) => {
        const color = categoryColors[todo.category] || "#6c63ff";
        const isEditing = editingId === todo.id;
        return `
        <div class="todo-item ${todo.important ? "important" : ""}">
          <button class="check-btn ${todo.completed ? "done" : ""}" onclick="toggleComplete(${todo.id})">
            ${todo.completed ? "✓" : ""}
          </button>
          <div class="todo-content">
            ${
              isEditing
                ? `<input id="edit-${todo.id}" class="edit-input" value="${todo.text.replace(/"/g, "&quot;")}"
                   onkeydown="if(event.key==='Enter') saveEdit(${todo.id}); if(event.key==='Escape') cancelEdit();" />`
                : `<span class="todo-text ${todo.completed ? "done-text" : ""}">${escapeHtml(todo.text)}</span>`
            }
            <div class="todo-meta">
              <span class="cat-tag" style="background:${color}22;color:${color}">${todo.category}</span>
              ${todo.date ? `<span class="date-tag">📅 ${todo.date}</span>` : ""}
            </div>
          </div>
          <div class="todo-actions">
            <button class="action-btn" onclick="toggleImportant(${todo.id})" title="Important" style="opacity:${todo.important ? 1 : 0.3}">⭐</button>
            ${
              isEditing
                ? `<button class="save-btn" onclick="saveEdit(${todo.id})">Save</button>
                 <button class="cancel-btn" onclick="cancelEdit()">✕</button>`
                : `<button class="action-btn" onclick="startEdit(${todo.id})" title="Edit">✏️</button>`
            }
            <button class="action-btn" onclick="deleteTodo(${todo.id})" title="Delete" style="color:#ff6584">🗑️</button>
          </div>
        </div>
      `;
      })
      .join("");
  }

  if (editingId) {
    const inp = document.getElementById("edit-" + editingId);
    if (inp) inp.focus();
  }

  const clearWrap = document.getElementById("clearWrap");
  clearWrap.innerHTML =
    completed > 0
      ? `<button class="clear-btn" onclick="clearCompleted()">🗑️ Clear ${completed} completed task${completed > 1 ? "s" : ""}</button>`
      : "";
}

renderTodos();
