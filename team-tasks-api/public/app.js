// public/app.js: the page only talks to the API
const $ = (id) => document.getElementById(id);
let user = null;
async function api(method, url, body) {
const headers = { "Content-Type": "application/json" };
const token = sessionStorage.getItem("token"); // gone when the tab is closed
if (token) headers.Authorization = `Bearer ${token}`;
const res = await fetch("/api" + url, { method, headers, body: body && JSON.stringify(body) });
const data = res.status === 204 ? null : await res.json();
if (res.status === 401 && user) logout();
if (!res.ok) throw new Error(data.error);
return data;
}
async function attempt(work) {
$("msg").textContent = "";
try { await work(); } catch (err) { $("msg").textContent = err.message; }
}
// textContent never runs HTML, so a task called <script> is harmless
function row(text, ...controls) {
const li = document.createElement("li");
const span = document.createElement("span");
span.textContent = text + " ";
li.append(span, ...controls);
return li;
}
function button(text, work) {
const b = document.createElement("button");
b.textContent = text;
b.onclick = () => attempt(async () => { await work(); await load(); });
return b;
}
async function load() {
  $("guest").hidden = Boolean(user);
  $("member").hidden = !user;
  if (!user) return;
  $("who").textContent = user.name;
  $("role").textContent = user.role;
  $("team").hidden = user.role === "user";
  $("admin").hidden = user.role !== "admin";
  const tasks = await api("GET", "/tasks");
  $("tasks").replaceChildren(...tasks.map((t) => {
    const li = row(t.title,
      button(t.done ? "Undo" : "Done", () => api("PATCH", `/tasks/${t._id}`, { done: !t.done })),
      button("Delete", () => api("DELETE", `/tasks/${t._id}`)));
    li.firstChild.className = t.done ? "done" : "";
    return li;
  }));
  if (user.role !== "user") {
    const all = await api("GET", "/tasks/all");
    $("allTasks").replaceChildren(...all.map((t) => row(`${t.owner?.name ?? "?"}: ${t.title}`)));
  }
  if (user.role === "admin") {
    const users = await api("GET", "/admin/users");
    $("users").replaceChildren(...users.map((u) => {
      if (u.id === user.id) return row(`${u.name} (${u.role}, you)`);
      const select = document.createElement("select");
      for (const r of ["user", "manager", "admin"]) {
        select.add(new Option(r, r, false, r === u.role));
      }
      select.onchange = () => attempt(async () => {
        await api("PATCH", `/admin/users/${u.id}/role`, { role: select.value });
        await load();
      });
      return row(`${u.name} (${u.email})`, select,
        button("Delete", () => api("DELETE", `/admin/users/${u.id}`)));
    }));
  }
}
function logout() {
  sessionStorage.removeItem("token");
  user = null;
  load();
}
$("logout").onclick = logout;
function onSubmit(id, work) {
$(id).onsubmit = (e) => {
e.preventDefault();
attempt(async () => {
await work(Object.fromEntries(new FormData(e.target)));
e.target.reset();
await load();
});
};
}
async function enter(url, form) {
const data = await api("POST", url, form);
sessionStorage.setItem("token", data.token);
user = data.user;
}
onSubmit("loginForm", (form) => enter("/auth/login", form));
onSubmit("registerForm", (form) => enter("/auth/register", form));
onSubmit("taskForm", (form) => api("POST", "/tasks", form));
// After a refresh: is the saved token still good?
attempt(async () => {
if (sessionStorage.getItem("token")) {
try { user = await api("GET", "/auth/me"); } catch { sessionStorage.removeItem("token"); }
}
await load();
});