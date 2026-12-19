import { initData, Storage } from "./storage.js";

initData();

const fallbackImage = "assets/images/image-fallback.svg";
function applyImageFallback(image) {
  if (image.dataset.fallbackApplied || image.src.endsWith(fallbackImage)) return;
  image.dataset.fallbackApplied = "true";
  image.src = fallbackImage;
}
document.addEventListener("error", event => {
  if (event.target instanceof HTMLImageElement) applyImageFallback(event.target);
}, true);
document.querySelectorAll("img").forEach(image => {
  if (image.complete && image.naturalWidth === 0) applyImageFallback(image);
});

const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menu?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("menu-open", open);
});

const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
}), { threshold:.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

document.querySelectorAll("[data-count]").forEach(el => {
  const target = Number(el.dataset.count);
  const counter = new IntersectionObserver(([entry], obs) => {
    if (!entry.isIntersecting) return;
    let value = 0;
    const increment = Math.max(1, Math.ceil(target / 45));
    const timer = setInterval(() => {
      value = Math.min(target, value + increment);
      el.textContent = value.toLocaleString("en-IN") + (target === 95 ? "%" : "+");
      if (value === target) clearInterval(timer);
    }, 28);
    obs.disconnect();
  });
  counter.observe(el);
});

export function toast(message, type="success") {
  const region = document.querySelector("#toast-region");
  if (!region) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  region.append(el);
  setTimeout(() => el.remove(), 3200);
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style:"currency", currency:"INR", maximumFractionDigits:0 }).format(value);
}

export function getSession() { return Storage.session("aarohan_session"); }
export function setSession(user) { Storage.session("aarohan_session", user); }
export function clearSession() { sessionStorage.removeItem("aarohan_session"); }

if (document.body.dataset.page === "home") {
  const courses = Storage.get("aarohan_courses", []).slice(0, 3);
  const grid = document.querySelector("#featured-courses");
  grid.innerHTML = courses.map(c => `
    <article class="course-card reveal">
      <img src="${c.image}" alt="${c.name} with Indian students" loading="lazy" referrerpolicy="no-referrer">
      <div class="course-body"><span class="course-tag">${c.category}</span><h3>${c.name}</h3><p>${c.description}</p>
      <div class="course-meta"><span>${c.duration}</span><span>${c.mode}</span></div><div class="course-price">${formatCurrency(c.discount)} / month</div>
      <div class="course-actions"><a class="btn btn-secondary" href="course-details.html?id=${c.id}">Details</a><a class="btn btn-primary" href="enrollment.html?course=${c.id}">Enroll</a></div></div>
    </article>`).join("");
  grid.querySelectorAll(".reveal").forEach(el => observer.observe(el));
}
