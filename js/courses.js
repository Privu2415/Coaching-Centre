import { initData, Storage } from "./storage.js";
import { formatCurrency, toast } from "./main.js";

initData();
const page = document.body.dataset.page;
const courses = Storage.get("aarohan_courses", []);

if (page === "courses") {
  const grid = document.querySelector("#course-grid");
  const filters = document.querySelector("#course-filters");
  const search = document.querySelector("#course-search");
  const categories = ["all","competitive","school","professional","nursing","arts"];
  filters.innerHTML = categories.map(c => `<button class="filter-btn ${c==="all"?"active":""}" data-filter="${c}">${c==="all"?"All Courses":c[0].toUpperCase()+c.slice(1)}</button>`).join("");
  const render = () => {
    const category = filters.querySelector(".active")?.dataset.filter || "all";
    const term = search.value.trim().toLowerCase();
    const filtered = courses.filter(c => (category==="all" || c.category===category) && (c.name+c.description).toLowerCase().includes(term));
    grid.innerHTML = filtered.length ? filtered.map(c => `
      <article class="course-card"><img src="${c.image}" alt="${c.name} in an Indian educational environment" loading="lazy" referrerpolicy="no-referrer"><div class="course-body">
      <span class="course-tag">${c.category}</span><h3>${c.name}</h3><p>${c.description}</p><div class="course-meta"><span>${c.duration}</span><span>${c.mode}</span></div>
      <div class="course-price">${formatCurrency(c.discount)} / month</div><div class="course-actions"><a class="btn btn-secondary" href="course-details.html?id=${c.id}">Details</a><a class="btn btn-primary" href="enrollment.html?course=${c.id}">Enroll</a></div></div></article>`).join("") : `<div class="empty-state">No courses match your search.</div>`;
  };
  filters.addEventListener("click", e => {
    if (!e.target.matches(".filter-btn")) return;
    filters.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    e.target.classList.add("active"); render();
  });
  search.addEventListener("input", render);
  const queryCategory = new URLSearchParams(location.search).get("category");
  if (queryCategory) {
    const target = filters.querySelector(`[data-filter="${queryCategory}"]`);
    if (target) { filters.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active")); target.classList.add("active"); }
  }
  render();
}

if (page === "course-detail") {
  const id = new URLSearchParams(location.search).get("id");
  const c = courses.find(x => x.id === id);
  const target = document.querySelector("#course-detail");
  if (!c) { target.innerHTML = `<div class="empty-state"><h2>Course not found</h2><a class="btn btn-primary" href="courses.html">Browse courses</a></div>`; }
  else target.innerHTML = `
    <div><img class="detail-cover" src="${c.image}" alt="${c.name} in an Indian classroom" referrerpolicy="no-referrer"><div class="detail-content"><span class="course-tag">${c.category}</span><h1>${c.name}</h1><p>${c.description}</p>
    <h2>What you will learn</h2><ul class="check-list">${c.curriculum.map(x=>`<li>${x}</li>`).join("")}</ul><h2>Course highlights</h2><ul class="check-list">${c.highlights.map(x=>`<li>${x}</li>`).join("")}</ul>
    <h2>Frequently asked questions</h2><p><b>Can I switch to online mode?</b><br>Mode options are demonstration data and can be configured by admin.</p><p><b>Is the fee confirmed?</b><br>No. All fees and course details are editable demo content.</p></div></div>
    <aside class="detail-card"><span class="course-tag">${c.mode}</span><div class="price">${formatCurrency(c.discount)}<small>/month</small></div><p>Original fee: <del>${formatCurrency(c.fee)}</del></p><div class="detail-facts"><div class="fact"><small>Duration</small><b>${c.duration}</b></div><div class="fact"><small>Batch</small><b>${c.batch}</b></div><div class="fact"><small>Seats</small><b>${c.seats} available</b></div><div class="fact"><small>Timing</small><b>Demo schedule</b></div></div><a class="btn btn-primary btn-block" href="enrollment.html?course=${c.id}">Enroll Now</a><a class="btn btn-secondary btn-block" href="contact.html">Ask a question</a></aside>`;
}
