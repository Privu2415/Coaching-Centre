import { initData, Storage } from "./storage.js";

initData();

function renderSharedNavigation() {
  const header = document.querySelector("#site-header");
  if (!header) return;
  const page = document.body.dataset.page;
  const active = page === "home" ? "home" : page === "courses" || page === "course-detail" ? "courses" : page === "contact" ? "contact" : page === "enrollment" ? "enrollment" : "";
  const navItem = (name, href, key, extra = "") => `<a href="${href}" class="${active === key ? "active" : ""} ${extra}">${name}</a>`;
  header.innerHTML = `
    <div class="nav-utility">
      <div class="container nav-utility-inner">
        <span><b>Admissions open</b> · Limited seats in current batches</span>
        <div><a href="tel:+919876543210">Call: +91 98765 43210</a><a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">WhatsApp enquiry</a></div>
      </div>
    </div>
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Aarohan Academy home"><img class="brand-logo" src="assets/logo/aarohan-logo.svg" alt="Aarohan Academy"></a>
      <button class="menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="main-navigation"><span></span><span></span><span></span></button>
      <nav class="main-nav" id="main-navigation" aria-label="Main navigation">
        <div class="nav-links">
          ${navItem("Home","index.html","home")}
          ${navItem("Courses","courses.html","courses")}
          ${navItem("About","index.html#about","about")}
          ${navItem("Faculty","index.html#faculty","faculty")}
          ${navItem("Results","index.html#results","results")}
          ${navItem("Contact","contact.html","contact")}
        </div>
        <div class="nav-actions">
          ${active === "enrollment" ? navItem("Dashboard","dashboard.html","enrollment","nav-login") : navItem("Login","auth.html?mode=login","login","nav-login")}
          ${active !== "enrollment" ? navItem("Register","auth.html?mode=register","register","nav-register") : ""}
          ${navItem(active === "enrollment" ? "Browse courses" : "Enroll Now", active === "enrollment" ? "courses.html" : "courses.html", "enroll", "btn btn-primary nav-cta")}
        </div>
      </nav>
    </div>`;
}

renderSharedNavigation();

function renderSharedFooter() {
  const footer = document.querySelector("#site-footer");
  if (!footer) return;
  footer.innerHTML = `
    <div class="container footer-grid">
      <div class="footer-brand">
        <a class="brand brand-light" href="index.html" aria-label="Aarohan Academy home"><img class="footer-logo" src="assets/logo/aarohan-logo-white.svg" alt="Aarohan Academy"></a>
        <p>Building Futures Through Quality Education.</p>
        <div class="footer-social" aria-label="Social media">
          <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">f</a>
          <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">◎</a>
          <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">▶</a>
        </div>
      </div>
      <div><h3>Quick links</h3><a href="index.html">Home</a><a href="index.html#about">About Us</a><a href="courses.html">Courses</a><a href="index.html#faculty">Faculty</a><a href="index.html#results">Results</a><a href="contact.html">Contact Us</a></div>
      <div><h3>Our programmes</h3><a href="courses.html?category=school">School Education</a><a href="courses.html?category=competitive">IIT JEE Preparation</a><a href="courses.html?category=competitive">NEET Preparation</a><a href="courses.html?category=competitive">Foundation Courses</a><a href="courses.html?category=nursing">Nursing Education</a><a href="courses.html?category=professional">Professional Development</a><a href="courses.html?category=arts">Arts & Extracurriculars</a></div>
      <div><h3>Contact information</h3><p><b>Institute address</b><br>Demo address, New Delhi</p><p><b>Call</b><br><a href="tel:+919876543210">+91 98765 43210</a></p><p><b>Email</b><br><a href="mailto:hello@aarohan.example">hello@aarohan.example</a></p><p><b>Opening hours</b><br>Mon–Sat · 8:00 AM–8:00 PM</p><a class="footer-whatsapp" href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">WhatsApp enquiry →</a></div>
    </div>
    <div class="container footer-bottom"><span>© 2026 Aarohan Academy. Demo frontend.</span><div><button type="button" data-footer-dialog="privacy">Privacy Policy</button><button type="button" data-footer-dialog="terms">Terms & Conditions</button><a href="auth.html?mode=login">Student Login</a></div></div>
    <dialog class="footer-dialog" id="footer-legal-dialog"><div class="footer-dialog-content"><button type="button" class="footer-dialog-close" aria-label="Close">×</button><h2 id="footer-dialog-title"></h2><div id="footer-dialog-copy"></div></div></dialog>`;

  const dialog = footer.querySelector("#footer-legal-dialog");
  const title = footer.querySelector("#footer-dialog-title");
  const copy = footer.querySelector("#footer-dialog-copy");
  const content = {
    privacy: {
      title: "Privacy Policy",
      copy: "<p>This frontend demo stores course, enrollment, enquiry and authentication data only in your browser's localStorage or sessionStorage. It does not transmit personal data to a server. A production backend must provide secure storage, consent and privacy controls.</p>"
    },
    terms: {
      title: "Terms & Conditions",
      copy: "<p>This website is a frontend demonstration. Course details, fees, faculty profiles, payments and admissions are sample content and are not verified offers. No real payment or admission is processed.</p>"
    }
  };
  footer.querySelectorAll("[data-footer-dialog]").forEach(button => {
    button.addEventListener("click", () => {
      const item = content[button.dataset.footerDialog];
      title.textContent = item.title;
      copy.innerHTML = item.copy;
      dialog.showModal();
    });
  });
  footer.querySelector(".footer-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}

renderSharedFooter();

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
const setMenu = open => {
  if (!menu || !nav) return;
  nav.classList.toggle("open", open);
  menu.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  document.body.classList.toggle("menu-open", open);
};
menu?.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") setMenu(false);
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

function initializeTestimonialSlider() {
  const slider = document.querySelector("[data-testimonial-slider]");
  if (!slider) return;
  const slides = [...slider.querySelectorAll(".testimonial-slide")];
  const dots = [...slider.querySelectorAll("[data-testimonial-dot]")];
  const previous = slider.querySelector("[data-testimonial-prev]");
  const next = slider.querySelector("[data-testimonial-next]");
  if (!slides.length) return;
  let current = 0;

  const show = index => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === current;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, dotIndex) => {
      const active = dotIndex === current;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  };

  previous?.addEventListener("click", () => show(current - 1));
  next?.addEventListener("click", () => show(current + 1));
  dots.forEach(dot => dot.addEventListener("click", () => show(Number(dot.dataset.testimonialDot))));
  slider.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
  show(0);
}

initializeTestimonialSlider();

function addStickyWhatsApp() {
  if (document.querySelector(".whatsapp-float")) return;
  const link = document.createElement("a");
  link.className = "whatsapp-float";
  link.href = "https://wa.me/919876543210";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", "Contact Aarohan Academy on WhatsApp");
  link.innerHTML = `<span aria-hidden="true">W</span><b class="whatsapp-label">WhatsApp</b>`;
  document.body.append(link);
}

addStickyWhatsApp();
