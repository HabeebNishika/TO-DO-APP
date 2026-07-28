const STORAGE_KEY = "todo-app-tasks-v1";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const count = document.getElementById("task-count");

let tasks = loadTasks();
let editingId = null;

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function render() {
  count.textContent = tasks.length === 0 ? "No tasks yet" : `${tasks.length} task${tasks.length === 1 ? "" : "s"}`;

  if (!tasks.length) {
    list.innerHTML = `
      <li class="empty-state">
        <strong>Nothing here yet.</strong>
        <p>Add your first task and it will stay saved on your device.</p>
      </li>
    `;
    return;
  }

  list.innerHTML = tasks
    .map((task) => {
      if (editingId === task.id) {
        return `
          <li class="task-item">
            <div class="edit-row">
              <input type="text" value="${task.text.replace(/"/g, "&quot;")}" aria-label="Edit task" />
              <button class="icon-button" data-action="save-edit" data-id="${task.id}">Save</button>
              <button class="icon-button" data-action="cancel-edit" data-id="${task.id}">Cancel</button>
            </div>
          </li>
        `;
      }

      return `
        <li class="task-item">
          <div class="task-main">
            <input type="checkbox" data-action="toggle" data-id="${task.id}" ${task.completed ? "checked" : ""} />
            <div class="task-text ${task.completed ? "completed" : ""}">${task.text}</div>
          </div>
          <div class="task-actions">
            <button class="icon-button" data-action="edit" data-id="${task.id}">Edit</button>
            <button class="icon-button danger" data-action="delete" data-id="${task.id}">Delete</button>
          </div>
        </li>
      `;
    })
    .join("");
}

function addTask() {
  const text = input.value.trim();
  if (!text) return;

  tasks.unshift({ id: createId(), text, completed: false });
  saveTasks();
  render();
  input.value = "";
  input.focus();
}

function toggleTask(id) {
  tasks = tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task));
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  if (editingId === id) editingId = null;
  saveTasks();
  render();
}

function startEdit(id) {
  editingId = id;
  render();
  const editInput = list.querySelector(".edit-row input");
  editInput?.focus();
  editInput?.select();
}

function saveEdit(id) {
  const newText = list.querySelector(".edit-row input")?.value.trim();
  if (!newText) {
    deleteTask(id);
    return;
  }

  tasks = tasks.map((task) => (task.id === id ? { ...task, text: newText } : task));
  editingId = null;
  saveTasks();
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === "edit") startEdit(id);
  if (action === "delete") deleteTask(id);
  if (action === "save-edit") saveEdit(id);
  if (action === "cancel-edit") cancelEdit();
});

list.addEventListener("change", (event) => {
  const box = event.target.closest('input[type="checkbox"][data-action="toggle"]');
  if (box) toggleTask(box.dataset.id);
});

render();
