import { initData, Storage } from "./storage.js";
import { toast, setSession } from "./main.js";

initData();
const params = new URLSearchParams(location.search);
let mode = ["login","register","forgot","reset"].includes(params.get("mode")) ? params.get("mode") : "login";
const target = document.querySelector("#auth-form");
const tabs = document.querySelectorAll("#auth-tabs button");
const authTabs = document.querySelector("#auth-tabs");
const forgotButton = document.querySelector("#forgot-password");
const forgotPanel = document.querySelector("#forgot-panel");
const resetPanel = document.querySelector("#reset-panel");

const demoAccounts = [
  {email:"student@aarohan.demo",password:"Demo123!",role:"student",name:"Demo Student"},
  {email:"teacher@aarohan.demo",password:"Demo123!",role:"teacher",name:"Demo Teacher"},
  {email:"admin@aarohan.demo",password:"Demo123!",role:"admin",name:"Demo Admin"}
];

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setFieldError(form, name, message) {
  const input = form.elements[name];
  const error = form.querySelector(`[data-error-for="${name}"]`);
  if (input) input.setAttribute("aria-invalid", "true");
  if (error) error.textContent = message;
}

function clearErrors(form) {
  form.querySelectorAll("[data-error-for]").forEach(error => error.textContent = "");
  form.querySelectorAll("[aria-invalid]").forEach(input => input.removeAttribute("aria-invalid"));
}

function setLoading(form, busy, label) {
  const button = form.querySelector('[type="submit"]');
  if (!button) return;
  if (busy) {
    button.dataset.originalLabel = button.textContent;
    button.textContent = label;
    button.disabled = true;
    form.setAttribute("aria-busy", "true");
  } else {
    button.textContent = button.dataset.originalLabel || button.textContent;
    button.disabled = false;
    form.removeAttribute("aria-busy");
  }
}

function bindPasswordToggles(root) {
  root.querySelectorAll(".password-toggle").forEach(toggle => {
    toggle.addEventListener("click", () => {
      const input = toggle.parentElement.querySelector("input");
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      toggle.textContent = show ? "Hide" : "Show";
      toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });
}

function render() {
  target.dataset.mode = mode;
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.mode === mode));
  if (mode === "login") {
    const rememberedEmail = localStorage.getItem("aarohan_remembered_email") || "";
    target.innerHTML = `<h2>Welcome back</h2><p>Sign in to explore your demo dashboard.</p>
      <form id="login-form" novalidate>
        <div class="form-grid">
          <div class="field full"><label for="login-email">Email address</label><input id="login-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" value="${rememberedEmail}" required><small class="field-error" data-error-for="email" aria-live="polite"></small></div>
          <div class="field full"><label for="login-password">Password</label><div class="password-field"><input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required><button type="button" class="password-toggle" aria-label="Show password">Show</button></div><small class="field-error" data-error-for="password" aria-live="polite"></small></div>
          <label class="remember-option"><input name="remember" type="checkbox" ${rememberedEmail ? "checked" : ""}> Remember me</label>
          <div class="field full"><button class="btn btn-primary btn-block" type="submit">Login to dashboard</button></div>
        </div>
      </form>
      <div class="demo-credentials"><b>Demo login</b><br>Student: student@aarohan.demo / Demo123!<br>Teacher: teacher@aarohan.demo · Admin: admin@aarohan.demo</div>`;
  }
  if (mode === "register") {
    target.innerHTML = `<h2>Create your account</h2><p>Join Aarohan with a simple browser-based demo account.</p>
      <form id="register-form" novalidate>
        <div class="form-grid">
          <div class="field full"><label for="register-name">Full name</label><input id="register-name" name="name" autocomplete="name" placeholder="Your full name" required><small class="field-error" data-error-for="name" aria-live="polite"></small></div>
          <div class="field"><label for="register-email">Email address</label><input id="register-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required><small class="field-error" data-error-for="email" aria-live="polite"></small></div>
          <div class="field"><label for="register-mobile">Mobile number</label><input id="register-mobile" name="mobile" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile" required><small class="field-error" data-error-for="mobile" aria-live="polite"></small></div>
          <div class="field"><label for="register-password">Password</label><div class="password-field"><input id="register-password" name="password" type="password" autocomplete="new-password" placeholder="6+ characters" required><button type="button" class="password-toggle" aria-label="Show password">Show</button></div><small class="field-error" data-error-for="password" aria-live="polite"></small></div>
          <div class="field"><label for="register-confirm">Confirm password</label><div class="password-field"><input id="register-confirm" name="confirm" type="password" autocomplete="new-password" placeholder="Re-enter password" required><button type="button" class="password-toggle" aria-label="Show password">Show</button></div><small class="field-error" data-error-for="confirm" aria-live="polite"></small></div>
          <div class="field"><label for="register-dob">Date of birth</label><input id="register-dob" name="dob" type="date"></div>
          <div class="field"><label for="register-qualification">Class / qualification</label><input id="register-qualification" name="qualification" placeholder="e.g. Class 10"></div>
          <div class="field"><label for="register-guardian">Parent / guardian name</label><input id="register-guardian" name="guardian" placeholder="Guardian name"></div>
          <div class="field"><label for="register-guardian-mobile">Guardian contact</label><input id="register-guardian-mobile" name="guardianMobile" inputmode="numeric" placeholder="10-digit mobile"></div>
          <label class="terms-option field full"><input name="terms" type="checkbox" required> I agree to the demo Terms & Conditions and Privacy Policy.<small class="field-error" data-error-for="terms" aria-live="polite"></small></label>
          <div class="field full"><button class="btn btn-primary btn-block" type="submit">Create demo account</button></div>
        </div>
      </form>`;
  }
  bindPasswordToggles(target);
  bindAuthForm();
}

function showMode(nextMode, updateUrl = true) {
  mode = nextMode;
  const authMode = mode === "login" || mode === "register";
  target.hidden = !authMode;
  authTabs.hidden = !authMode;
  forgotButton.hidden = !authMode;
  forgotPanel.hidden = mode !== "forgot";
  resetPanel.hidden = mode !== "reset";
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.mode === mode));
  if (updateUrl) history.replaceState(null, "", `?mode=${mode}`);
  if (authMode && (!target.firstElementChild || target.dataset.mode !== mode)) {
    target.dataset.mode = mode;
    render();
  }
}

function bindAuthForm() {
  document.querySelector("#login-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    clearErrors(form);
    if (!validEmail(data.email)) {
      setFieldError(form, "email", "Enter a valid email address.");
      return;
    }
    if (!data.password) {
      setFieldError(form, "password", "Enter your password.");
      return;
    }
    setLoading(form, true, "Signing in...");
    setTimeout(() => {
      const account = demoAccounts.find(item => item.email === data.email && item.password === data.password)
        || Storage.get("aarohan_users", []).find(item => item.email === data.email && item.password === data.password);
      if (!account) {
        setLoading(form, false);
        setFieldError(form, "password", "Invalid demo credentials.");
        toast("Invalid demo credentials", "error");
        return;
      }
      if (data.remember) localStorage.setItem("aarohan_remembered_email", account.email);
      else localStorage.removeItem("aarohan_remembered_email");
      setSession({name:account.name,email:account.email,role:account.role || "student"});
      toast("Login successful");
      setTimeout(() => location.href = `dashboard.html?role=${account.role || "student"}`, 300);
    }, 450);
  });

  document.querySelector("#register-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    clearErrors(form);
    let invalid = false;
    if (!data.name.trim()) { setFieldError(form, "name", "Enter your full name."); invalid = true; }
    if (!validEmail(data.email)) { setFieldError(form, "email", "Enter a valid email address."); invalid = true; }
    if (!/^[6-9]\d{9}$/.test(data.mobile)) { setFieldError(form, "mobile", "Enter a valid 10-digit Indian mobile number."); invalid = true; }
    if (data.password.length < 6) { setFieldError(form, "password", "Use at least 6 characters."); invalid = true; }
    if (data.password !== data.confirm) { setFieldError(form, "confirm", "Passwords do not match."); invalid = true; }
    if (!data.terms) { setFieldError(form, "terms", "Accept the terms to create your account."); invalid = true; }
    if (invalid) return;
    const users = Storage.get("aarohan_users", []);
    if (users.some(user => user.email === data.email)) {
      setFieldError(form, "email", "This email is already registered.");
      return;
    }
    setLoading(form, true, "Creating account...");
    setTimeout(() => {
      users.push({...data, role:"student"});
      Storage.set("aarohan_users", users);
      setSession({name:data.name,email:data.email,role:"student"});
      toast("Account created");
      setTimeout(() => location.href = "dashboard.html?role=student", 300);
    }, 450);
  });
}

tabs.forEach(tab => tab.addEventListener("click", () => {
  target.dataset.mode = "";
  showMode(tab.dataset.mode);
}));

forgotButton.addEventListener("click", () => showMode("forgot"));
document.querySelectorAll("[data-back-login]").forEach(button => button.addEventListener("click", () => {
  target.dataset.mode = "";
  showMode("login");
}));

document.querySelector("#forgot-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form));
  if (!validEmail(data.email)) {
    setFieldError(form, "email", "Enter a valid email address.");
    return;
  }
  setLoading(form, true, "Sending...");
  setTimeout(() => {
    setLoading(form, false);
    toast("Demo reset link generated — no email was sent");
    showMode("reset");
  }, 600);
});

document.querySelector("#reset-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form));
  let invalid = false;
  if (data.password.length < 6) {
    setFieldError(form, "password", "Use at least 6 characters.");
    invalid = true;
  }
  if (data.password !== data.confirm) {
    setFieldError(form, "confirm", "Passwords do not match.");
    invalid = true;
  }
  if (invalid) return;
  setLoading(form, true, "Updating...");
  setTimeout(() => {
    setLoading(form, false);
    toast("Demo password updated");
    target.dataset.mode = "";
    showMode("login");
  }, 600);
});

bindPasswordToggles(resetPanel);
render();
showMode(mode, false);
