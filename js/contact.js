import { initData, Storage } from "./storage.js";
import { toast } from "./main.js";
initData();
const select = document.querySelector("#contact-courses");
select.innerHTML = Storage.get("aarohan_courses", []).map(c=>`<option>${c.name}</option>`).join("");
const form = document.querySelector("#contact-form");
const status = document.querySelector("#contact-form-status");

function setError(name, message) {
  const input = form.elements[name];
  const error = form.querySelector(`[data-error-for="${name}"]`);
  input?.setAttribute("aria-invalid", "true");
  if (error) error.textContent = message;
}

function clearErrors() {
  form.querySelectorAll("[data-error-for]").forEach(error => error.textContent = "");
  form.querySelectorAll("[aria-invalid]").forEach(input => input.removeAttribute("aria-invalid"));
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  clearErrors();
  let invalid = false;
  if (!d.name.trim()) { setError("name", "Enter your full name."); invalid = true; }
  if (!/^[6-9]\d{9}$/.test(d.phone)) { setError("phone", "Enter a valid 10-digit Indian mobile number."); invalid = true; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { setError("email", "Enter a valid email address."); invalid = true; }
  if (invalid) {
    status.textContent = "Please correct the highlighted fields.";
    status.className = "contact-form-status error";
    return toast("Please check your enquiry details","error");
  }

  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  button.textContent = "Saving enquiry...";
  status.textContent = "";
  setTimeout(() => {
    const enquiries = Storage.get("aarohan_enquiries", []);
    enquiries.push({id:`ENQ-${Date.now()}`,...d,createdAt:new Date().toISOString()});
    Storage.set("aarohan_enquiries", enquiries);
    e.target.reset();
    button.disabled = false;
    button.textContent = "Submit admission enquiry";
    status.textContent = "Thank you! Your demo enquiry has been saved in this browser.";
    status.className = "contact-form-status success";
    toast("Enquiry saved in this browser");
  }, 450);
});
