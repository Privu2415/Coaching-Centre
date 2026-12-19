import { initData, Storage } from "./storage.js";
import { toast, setSession, getSession } from "./main.js";

initData();
const params = new URLSearchParams(location.search);
let mode = params.get("mode") || "login";
const target = document.querySelector("#auth-form");
const tabs = document.querySelectorAll(".auth-tabs button");

const demoAccounts = [
  {email:"student@aarohan.demo",password:"Demo123!",role:"student",name:"Demo Student"},
  {email:"teacher@aarohan.demo",password:"Demo123!",role:"teacher",name:"Demo Teacher"},
  {email:"admin@aarohan.demo",password:"Demo123!",role:"admin",name:"Demo Admin"}
];

function render() {
  tabs.forEach(t => t.classList.toggle("active", t.dataset.mode === mode));
  if (mode === "login") target.innerHTML = `<h2>Welcome back</h2><p>Sign in to explore your demo dashboard.</p><form id="login-form" novalidate><div class="form-grid"><div class="field full"><label>Email</label><input name="email" type="email" required></div><div class="field full"><label>Password</label><input name="password" type="password" required></div><div class="field full"><button class="btn btn-primary btn-block">Login</button></div></div></form><p>Demo: student@aarohan.demo / Demo123!<br>Teacher: teacher@aarohan.demo · Admin: admin@aarohan.demo</p>`;
  if (mode === "register") target.innerHTML = `<h2>Create your account</h2><p>Frontend demo — passwords are stored only for this browser.</p><form id="register-form" novalidate><div class="form-grid"><div class="field full"><label>Full name</label><input name="name" required></div><div class="field"><label>Email</label><input name="email" type="email" required></div><div class="field"><label>Mobile</label><input name="mobile" inputmode="numeric" required></div><div class="field"><label>Password</label><input name="password" type="password" required></div><div class="field"><label>Confirm password</label><input name="confirm" type="password" required></div><div class="field"><label>Date of birth</label><input name="dob" type="date"></div><div class="field"><label>Class / qualification</label><input name="qualification"></div><div class="field"><label>Parent / guardian name</label><input name="guardian"></div><div class="field"><label>Parent / guardian contact</label><input name="guardianMobile" inputmode="numeric"></div><div class="field full"><button class="btn btn-primary btn-block">Create demo account</button></div></div></form>`;
  if (mode === "forgot") target.innerHTML = `<h2>Reset demo password</h2><p>Enter an email to simulate a reset link. No email is sent.</p><form id="forgot-form"><div class="form-grid"><div class="field full"><label>Email</label><input name="email" type="email" required></div><div class="field full"><button class="btn btn-primary btn-block">Send demo reset link</button></div></div></form>`;
  if (mode === "reset") target.innerHTML = `<h2>Choose a new password</h2><p>Demo reset form — no real account is changed.</p><form id="reset-form"><div class="form-grid"><div class="field full"><label>New password</label><input name="password" type="password" required></div><div class="field full"><label>Confirm password</label><input name="confirm" type="password" required></div><div class="field full"><button class="btn btn-primary btn-block">Update demo password</button></div></div></form>`;
  bind();
}

function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
function bind() {
  document.querySelector("#login-form")?.addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const account = demoAccounts.find(a => a.email===data.email && a.password===data.password) || Storage.get("aarohan_users", []).find(a => a.email===data.email && a.password===data.password);
    if (!account) return toast("Invalid demo credentials","error");
    setSession({name:account.name,email:account.email,role:account.role || "student"});
    toast("Login successful");
    setTimeout(()=>location.href=`dashboard.html?role=${account.role || "student"}`,400);
  });
  document.querySelector("#register-form")?.addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!d.name || !validEmail(d.email) || !/^[6-9]\d{9}$/.test(d.mobile)) return toast("Enter valid name, email and Indian mobile","error");
    if (d.password.length < 6 || d.password !== d.confirm) return toast("Passwords must match and be 6+ characters","error");
    const users = Storage.get("aarohan_users", []);
    if (users.some(u=>u.email===d.email)) return toast("Email already registered","error");
    users.push({...d,role:"student"}); Storage.set("aarohan_users",users);
    setSession({name:d.name,email:d.email,role:"student"});
    toast("Account created");
    setTimeout(()=>location.href="dashboard.html?role=student",400);
  });
  document.querySelector("#forgot-form")?.addEventListener("submit", e => {
    e.preventDefault(); toast("Demo reset link generated — no email was sent");
    setTimeout(() => { mode="reset"; history.replaceState(null,"", "?mode=reset"); render(); }, 600);
  });
  document.querySelector("#reset-form")?.addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (d.password.length < 6 || d.password !== d.confirm) return toast("Passwords must match and be 6+ characters","error");
    toast("Demo password updated");
  });
}
tabs.forEach(t => t.addEventListener("click", () => { mode=t.dataset.mode; history.replaceState(null,"",`?mode=${mode}`); render(); }));
render();
