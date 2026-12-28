type Task = { title: string; category: string; done: boolean };
const categories = ["", "Work", "Personal", "Home", "Health"];
const key = "daylist.tasks.v1";
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;

function warn() {
  get("#warning").textContent = "Browser storage unavailable. Changes may be lost on refresh.";
}

function load(): Task[] {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      const data: unknown = JSON.parse(saved);
      if (Array.isArray(data) && data.every(t => typeof t?.title === "string" &&
        typeof t.done === "boolean" && categories.includes(t.category))) return data;
      warn();
      return [];
    }
  } catch { warn(); }
  return [
    {title:"Review project proposal", category:"Work", done:false},
    {title:"Pick up groceries", category:"Home", done:false},
    {title:"Book a haircut", category:"Personal", done:false},
    {title:"Morning walk", category:"Health", done:true},
    {title:"Send weekly update", category:"Work", done:true}
  ];
}

let tasks = load();
let filter = "All";
const filters = document.querySelectorAll<HTMLButtonElement>("nav button:not(#clear)");
const list = get("ul");
const clear = get<HTMLButtonElement>("#clear");
const title = get<HTMLInputElement>("#title");
const category = get<HTMLSelectElement>("#tag select");
const modal = get<HTMLDialogElement>("dialog");
const nameField = get<HTMLInputElement>("#edit input");
const categoryField = get<HTMLSelectElement>("#edit select");
const toast = get("#toast");
let editing: Task;
let previous: Task[] = [];
let timer: number;

function showDate() {
  get("#date").textContent = new Date().toLocaleDateString("en-US",
    {weekday:"long", month:"long", day:"numeric"});
}
showDate();
window.setInterval(showDate, 60000);
for (const item of categories) {
  for (const field of [category, categoryField]) field.add(new Option(item || "No category", item));
}
category.onchange = () => { get("#tag span").textContent = category.value; };

function save() {
  try { localStorage.setItem(key, JSON.stringify(tasks)); }
  catch { warn(); }
  toast.hidden = true;
  render();
}

function remove(selected: Task[]) {
  previous = tasks;
  tasks = tasks.filter(t => !selected.includes(t));
  save();
  toast.firstChild!.textContent = selected.length === 1 ? "Task deleted " : "Completed tasks cleared ";
  toast.hidden = false;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { toast.hidden = true; }, 8000);
  get("#toast button").focus({preventScroll:true});
}
get("#toast button").onclick = () => {
  tasks = previous;
  save();
  title.focus();
};
clear.onclick = () => remove(tasks.filter(t => t.done));

function row(task: Task) {
  const li = document.createElement("li");
  const label = document.createElement("label");
  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = task.done;
  check.onchange = () => {
    const index = [...list.children].indexOf(li);
    task.done = check.checked;
    save();
    const next = list.children[Math.min(index, list.childElementCount - 1)];
    (next?.querySelector("input") ?? title).focus();
  };
  label.append(check, task.title);
  li.append(label);
  if (task.category) {
    const badge = document.createElement("small");
    badge.className = badge.textContent = task.category;
    li.append(badge);
  }
  const action = document.createElement("button");
  action.textContent = "•••";
  action.title = "Edit or delete task";
  action.setAttribute("aria-label", "Edit or delete " + task.title);
  action.onclick = () => {
    editing = task;
    nameField.value = task.title;
    categoryField.value = task.category;
    modal.showModal();
    nameField.select();
  };
  li.append(action);
  return li;
}

function render() {
  const count = tasks.filter(t => t.done).length;
  get("#summary").textContent = count + " of " + tasks.length + " completed";
  const bar = get<HTMLProgressElement>("progress");
  bar.max = tasks.length || 1;
  bar.value = count;
  clear.disabled = count === 0;
  filters.forEach(b => b.setAttribute("aria-pressed", String(b.textContent === filter)));
  const visible = tasks.filter(t => filter === "All" || t.done === (filter === "Completed"));
  list.replaceChildren(...visible.map(row));
  get("#empty").textContent = visible.length ? "" : filter === "Completed" ?
    "No completed tasks yet." : tasks.length ? "All caught up!" : "Add your first task above.";
}
filters.forEach(b => b.onclick = () => { filter = b.textContent!; render(); });
get("#add").onsubmit = event => {
  event.preventDefault();
  tasks.unshift({title:title.value.trim(), category:category.value, done:false});
  title.value = category.value = get("#tag span").textContent = "";
  if (filter === "Completed") filter = "All";
  save();
  title.focus();
};
get("#cancel").onclick = () => modal.close();
get("#delete").onclick = () => {
  modal.close();
  remove([editing]);
};
get("#edit").onsubmit = event => {
  event.preventDefault();
  editing.title = nameField.value.trim();
  editing.category = categoryField.value;
  modal.close();
  const trigger = document.activeElement;
  const position = [...list.children].findIndex(li => li.contains(trigger));
  save();
  list.children[position]?.querySelector("button")?.focus();
};
render();
