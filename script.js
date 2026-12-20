const STORAGE_NOTES = "todo-notes";
const STORAGE_THEME = "todo-theme";

const listEl = document.getElementById("list");
const emptyEl = document.getElementById("empty");
const searchEl = document.getElementById("search");
const selectEl = document.getElementById("select");
const selectButton = document.getElementById("select-button");
const selectMenu = document.getElementById("select-menu");
const selectLabel = document.getElementById("select-label");
const themeButton = document.getElementById("theme-button");
const addButton = document.getElementById("add-button");
const overlay = document.getElementById("overlay");
const popupTitle = document.getElementById("popup-title");
const noteInput = document.getElementById("note-input");
const cancelButton = document.getElementById("cancel-button");
const applyButton = document.getElementById("apply-button");

let notes = load();
let filter = "all";
let query = "";
let editingId = null;

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_NOTES)) || [];
  } catch (e) {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_NOTES, JSON.stringify(notes));
}

function render() {
  const visible = notes.filter((note) => {
    const matchesText = note.text.toLowerCase().includes(query.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "complete" && note.done) ||
      (filter === "incomplete" && !note.done);
    return matchesText && matchesFilter;
  });

  listEl.innerHTML = "";

  visible.forEach((note) => {
    const li = document.createElement("li");
    li.className = "note" + (note.done ? " done" : "");

    const check = document.createElement("button");
    check.className = "checkbox";
    check.type = "button";
    check.setAttribute("aria-label", "Toggle note");
    check.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"></path></svg>';
    check.addEventListener("click", () => toggle(note.id));

    const text = document.createElement("span");
    text.className = "note-text";
    text.textContent = note.text;

    const options = document.createElement("div");
    options.className = "options";

    const edit = document.createElement("button");
    edit.className = "icon-button";
    edit.type = "button";
    edit.setAttribute("aria-label", "Edit note");
    edit.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"></path></svg>';
    edit.addEventListener("click", () => openPopup(note.id));

    const remove = document.createElement("button");
    remove.className = "icon-button";
    remove.type = "button";
    remove.setAttribute("aria-label", "Delete note");
    remove.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"></path></svg>';
    remove.addEventListener("click", () => removeNote(note.id));

    options.append(edit, remove);
    li.append(check, text, options);
    listEl.appendChild(li);
  });

  emptyEl.classList.toggle("show", visible.length === 0);
}

function toggle(id) {
  const note = notes.find((n) => n.id === id);
  if (note) {
    note.done = !note.done;
    save();
    render();
  }
}

function removeNote(id) {
  notes = notes.filter((n) => n.id !== id);
  save();
  render();
}

function openPopup(id) {
  editingId = id || null;
  const note = notes.find((n) => n.id === id);
  popupTitle.textContent = note ? "EDIT NOTE" : "NEW NOTE";
  noteInput.value = note ? note.text : "";
  overlay.classList.add("open");
  noteInput.focus();
}

function closePopup() {
  overlay.classList.remove("open");
  editingId = null;
}

function applyPopup() {
  const value = noteInput.value.trim();
  if (!value) {
    noteInput.focus();
    return;
  }
  if (editingId) {
    const note = notes.find((n) => n.id === editingId);
    if (note) note.text = value;
  } else {
    notes.push({ id: Date.now(), text: value, done: false });
  }
  save();
  render();
  closePopup();
}

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  localStorage.setItem(STORAGE_THEME, dark ? "dark" : "light");
  document.getElementById("theme-icon").innerHTML = dark
    ? '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>'
    : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>';
}

searchEl.addEventListener("input", () => {
  query = searchEl.value;
  render();
});

selectButton.addEventListener("click", () => {
  selectMenu.classList.toggle("open");
});

selectMenu.addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item) return;
  filter = item.dataset.filter;
  selectLabel.textContent = filter === "all" ? "ALL" : item.textContent.toUpperCase();
  selectMenu.querySelectorAll("li").forEach((li) => li.classList.toggle("active", li === item));
  selectMenu.classList.remove("open");
  render();
});

document.addEventListener("click", (event) => {
  if (!selectEl.contains(event.target)) selectMenu.classList.remove("open");
});

themeButton.addEventListener("click", () => {
  setTheme(!document.body.classList.contains("dark"));
});

addButton.addEventListener("click", () => openPopup());
cancelButton.addEventListener("click", closePopup);
applyButton.addEventListener("click", applyPopup);

overlay.addEventListener("click", (event) => {
  if (event.target === overlay) closePopup();
});

noteInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") applyPopup();
  if (event.key === "Escape") closePopup();
});

setTheme(localStorage.getItem(STORAGE_THEME) === "dark");
render();
