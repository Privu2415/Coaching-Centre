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
  if (mode === "login") target.innerHTML = `<h2>Welcome back</h2><p>Sign in to explore your demo dashboard.</p><form id="login-form" novalidate><div class="form-grid"><div class="field full"><label for="login-email">Email address</label><input id="login-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div><div class="field full"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div><div class="field full"><button class="btn btn-primary btn-block">Login to dashboard</button></div></div></form><div class="demo-credentials"><b>Demo login</b><br>Student: student@aarohan.demo / Demo123!<br>Teacher: teacher@aarohan.demo · Admin: admin@aarohan.demo</div>`;
  if (mode === "register") target.innerHTML = `<h2>Create your account</h2><p>Join Aarohan with a simple browser-based demo account.</p><form id="register-form" novalidate><div class="form-grid"><div class="field full"><label for="register-name">Full name</label><input id="register-name" name="name" autocomplete="name" placeholder="Your full name" required></div><div class="field"><label for="register-email">Email address</label><input id="register-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div><div class="field"><label for="register-mobile">Mobile number</label><input id="register-mobile" name="mobile" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile" required></div><div class="field"><label for="register-password">Password</label><input id="register-password" name="password" type="password" autocomplete="new-password" placeholder="6+ characters" required></div><div class="field"><label for="register-confirm">Confirm password</label><input id="register-confirm" name="confirm" type="password" autocomplete="new-password" placeholder="Re-enter password" required></div><div class="field"><label for="register-dob">Date of birth</label><input id="register-dob" name="dob" type="date"></div><div class="field"><label for="register-qualification">Class / qualification</label><input id="register-qualification" name="qualification" placeholder="e.g. Class 10"></div><div class="field"><label for="register-guardian">Parent / guardian name</label><input id="register-guardian" name="guardian" placeholder="Guardian name"></div><div class="field"><label for="register-guardian-mobile">Guardian contact</label><input id="register-guardian-mobile" name="guardianMobile" inputmode="numeric" placeholder="10-digit mobile"></div><div class="field full"><button class="btn btn-primary btn-block">Create demo account</button></div></div></form>`;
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
