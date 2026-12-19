import { initData, Storage } from "./storage.js";
import { formatCurrency } from "./main.js";

initData();
const page = document.body.dataset.page;
const courses = Storage.get("aarohan_courses", []);

const categoryLabels = {
  all:"All Courses",
  competitive:"Competitive",
  school:"School",
  professional:"Professional",
  nursing:"Nursing",
  arts:"Arts & Extras"
};

const courseDefaults = {
  "iit-jee": {
    level:"Class XI-XII",
    faculty:"Dr. Neha Sharma",
    overview:"A concept-first engineering entrance programme that connects core theory with daily problem solving, timed practice and exam strategy.",
    keywords:["Physics","Mathematics","Chemistry","engineering","JEE","competitive","exam"],
    outcomes:["Build strong Physics, Chemistry and Mathematics fundamentals","Solve JEE-pattern problems with speed and accuracy","Use mock-test feedback to improve exam strategy"]
  },
  "neet": {
    level:"Class XI-XII",
    faculty:"Dr. Kavita Rao",
    overview:"An NCERT-aligned medical entrance programme focused on Biology mastery, conceptual Physics and Chemistry, and regular mock-test practice.",
    keywords:["Biology","Physics","Chemistry","medical","NEET","competitive","exam"],
    outcomes:["Master NCERT-aligned Biology concepts","Strengthen Physics and Chemistry problem-solving","Build confidence through regular NEET-style tests"]
  },
  foundation: {
    level:"Class VIII-X",
    faculty:"Prof. Rahul Mehta",
    overview:"A structured foundation programme that develops reasoning, scientific thinking and mathematics confidence before competitive exam preparation.",
    keywords:["foundation","Mathematics","Science","Reasoning","middle school","competitive"],
    outcomes:["Build reliable fundamentals across core subjects","Improve reasoning and scientific thinking","Develop a consistent weekly study routine"]
  },
  school: {
    level:"Classes I-X",
    faculty:"Aarohan School Faculty",
    overview:"Board-aligned academic support that combines concept explanations, homework guidance and clear progress feedback.",
    keywords:["school","board","all subjects","English","Mathematics","children"],
    outcomes:["Understand board concepts with clarity","Complete homework with guided support","Track progress through regular feedback"]
  },
  spoken: {
    level:"All learners",
    faculty:"Communication Faculty",
    overview:"A practical communication programme built around speaking, listening, vocabulary and presentation practice.",
    keywords:["spoken English","communication","presentation","vocabulary","professional","confidence"],
    outcomes:["Speak with greater confidence","Improve listening and pronunciation","Present ideas clearly in everyday situations"]
  },
  nursing: {
    level:"Graduate entrants",
    faculty:"Nursing Faculty",
    overview:"Focused nursing entrance preparation with subject revision, aptitude practice and counselling for healthcare careers.",
    keywords:["nursing","healthcare","entrance","General Science","English","Aptitude"],
    outcomes:["Revise core nursing entrance subjects","Improve aptitude and accuracy","Understand the next steps in a healthcare career"]
  },
  arts: {
    level:"Age 6+",
    faculty:"Creative Arts Faculty",
    overview:"A hands-on creative programme that helps young learners explore drawing, colour, craft and self-expression.",
    keywords:["arts","craft","drawing","colour","creative","children","portfolio"],
    outcomes:["Develop drawing and colour confidence","Complete creative craft projects","Build a simple learner portfolio"]
  }
};

function normalizeCourse(course) {
  const defaults = courseDefaults[course.id] || {
    level:"All levels",
    faculty:"Aarohan Academy Faculty",
    overview:course.description,
    keywords:[course.category,course.name],
    outcomes:["Build strong subject fundamentals","Practice with guided feedback","Develop a consistent learning routine"]
  };
  return {
    ...course,
    level:course.level || defaults.level,
    faculty:course.faculty || defaults.faculty,
    overview:course.overview || defaults.overview,
    keywords:course.keywords || defaults.keywords,
    outcomes:course.outcomes || defaults.outcomes
  };
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#039;"
  }[character]));
}

function categoryLabel(category) {
  return categoryLabels[category] || category;
}

function courseCard(course) {
  const c = normalizeCourse(course);
  return `<article class="course-card">
    <div class="course-card-image"><img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)} in an Indian educational environment" loading="lazy" referrerpolicy="no-referrer"><span class="course-tag">${escapeHtml(categoryLabel(c.category))}</span></div>
    <div class="course-body">
      <h3>${escapeHtml(c.name)}</h3>
      <p class="course-description">${escapeHtml(c.description)}</p>
      <div class="course-facts"><span><small>Duration</small><b>${escapeHtml(c.duration)}</b></span><span><small>Learning mode</small><b>${escapeHtml(c.mode)}</b></span><span><small>Available seats</small><b>${escapeHtml(c.seats ?? "Contact us")}</b></span></div>
      <div class="course-price"><span>${formatCurrency(c.discount)}</span><small>/ month</small></div>
      <div class="course-actions"><a class="btn btn-secondary" href="course-details.html?id=${encodeURIComponent(c.id)}">View Details</a><a class="btn btn-primary" href="enrollment.html?course=${encodeURIComponent(c.id)}">Enroll Now</a></div>
    </div>
  </article>`;
}

function initializeCarousel() {
  const carousel = document.querySelector("#course-carousel");
  if (!carousel) return;
  const slides = [...carousel.querySelectorAll(".course-slide")];
  const dots = [...carousel.querySelectorAll("[data-dot]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let timer = null;
  let paused = false;

  const goTo = index => {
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
      dot.tabIndex = active ? 0 : -1;
    });
  };

  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };

  const start = () => {
    stop();
    if (paused || reducedMotion.matches || document.hidden) return;
    timer = setInterval(() => goTo(current + 1), 5500);
  };

  carousel.querySelector(".carousel-prev").addEventListener("click", () => { goTo(current - 1); start(); });
  carousel.querySelector(".carousel-next").addEventListener("click", () => { goTo(current + 1); start(); });
  dots.forEach(dot => dot.addEventListener("click", () => { goTo(Number(dot.dataset.dot)); start(); }));
  carousel.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") goTo(current - 1);
    if (event.key === "ArrowRight") goTo(current + 1);
  });
  carousel.addEventListener("mouseenter", () => { paused = true; stop(); });
  carousel.addEventListener("mouseleave", () => { paused = false; start(); });
  carousel.addEventListener("focusin", () => { paused = true; stop(); });
  carousel.addEventListener("focusout", event => {
    if (!carousel.contains(event.relatedTarget)) { paused = false; start(); }
  });

  let touchStart = 0;
  carousel.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].screenX; }, {passive:true});
  carousel.addEventListener("touchend", event => {
    const distance = event.changedTouches[0].screenX - touchStart;
    if (Math.abs(distance) > 45) goTo(current + (distance < 0 ? 1 : -1));
  }, {passive:true});

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  reducedMotion.addEventListener("change", start);
  goTo(0);
  start();
}

function initializeCourseCatalogue() {
  const grid = document.querySelector("#course-grid");
  const filters = document.querySelector("#course-filters");
  const search = document.querySelector("#course-search");
  const clearSearch = document.querySelector("#clear-search");
  const clearFilters = document.querySelector("#clear-filters");
  const resultCount = document.querySelector("#course-result-count");
  if (!grid || !filters || !search) return;

  const categories = ["all","competitive","school","professional","nursing","arts"];
  filters.innerHTML = categories.map(category => `<button type="button" class="filter-btn ${category === "all" ? "active" : ""}" data-filter="${category}" aria-pressed="${category === "all"}">${categoryLabels[category]}</button>`).join("");
  let activeCategory = "all";

  const render = () => {
    const term = search.value.trim().toLowerCase();
    const filtered = courses.filter(course => {
      const c = normalizeCourse(course);
      const matchesCategory = activeCategory === "all" || c.category === activeCategory;
      const searchText = [c.name,c.category,c.description,c.duration,c.mode,c.level,c.faculty,...c.keywords,...c.curriculum].join(" ").toLowerCase();
      return matchesCategory && (!term || searchText.includes(term));
    });

    grid.innerHTML = filtered.length
      ? filtered.map(courseCard).join("")
      : `<div class="empty-state course-empty"><span class="empty-icon">⌕</span><h3>No courses found</h3><p>Try another keyword or explore our available programmes.</p><button class="btn btn-primary" type="button" data-clear-filters>Clear Filters</button></div>`;

    resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "course" : "courses"} found`;
    clearSearch.hidden = !term;
    clearFilters.hidden = activeCategory === "all" && !term;
  };

  const setCategory = category => {
    activeCategory = categories.includes(category) ? category : "all";
    filters.querySelectorAll(".filter-btn").forEach(button => {
      const active = button.dataset.filter === activeCategory;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    render();
  };

  const clearAll = () => {
    search.value = "";
    setCategory("all");
  };

  filters.addEventListener("click", event => {
    const button = event.target.closest(".filter-btn");
    if (button) setCategory(button.dataset.filter);
  });
  search.addEventListener("input", render);
  clearSearch.addEventListener("click", () => { search.value = ""; search.focus(); render(); });
  clearFilters.addEventListener("click", clearAll);
  grid.addEventListener("click", event => {
    if (event.target.closest("[data-clear-filters]")) clearAll();
  });

  const queryCategory = new URLSearchParams(location.search).get("category");
  if (queryCategory) setCategory(queryCategory);
  else render();
}

function relatedCourseCard(course) {
  const c = normalizeCourse(course);
  return `<a class="related-course" href="course-details.html?id=${encodeURIComponent(c.id)}"><img src="${escapeHtml(c.image)}" alt="" loading="lazy" referrerpolicy="no-referrer"><span><b>${escapeHtml(c.name)}</b><small>${escapeHtml(c.duration)} · ${escapeHtml(c.mode)}</small></span><span aria-hidden="true">→</span></a>`;
}

function renderCourseDetail() {
  const target = document.querySelector("#course-detail");
  if (!target) return;
  const id = new URLSearchParams(location.search).get("id");
  const course = courses.find(item => item.id === id);
  if (!course) {
    target.innerHTML = `<div class="empty-state course-empty"><h2>Course not found</h2><p>This course may no longer be available.</p><a class="btn btn-primary" href="courses.html">Browse Courses</a></div>`;
    return;
  }

  const c = normalizeCourse(course);
  const related = courses.map(normalizeCourse).filter(item => item.id !== c.id && item.category === c.category).slice(0,3);
  const relatedMarkup = related.length ? related.map(relatedCourseCard).join("") : `<p>Browse our full programme catalogue for more options.</p>`;
  const curriculum = c.curriculum?.length ? c.curriculum : ["Core concepts","Guided practice","Assessment and feedback"];
  const highlights = c.highlights?.length ? c.highlights : ["Expert guidance","Regular practice","Personal feedback"];

  target.innerHTML = `
    <div class="course-detail-main">
      <div class="course-detail-hero">
        <img class="detail-cover" src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)} in an Indian classroom" referrerpolicy="no-referrer">
        <div class="detail-hero-copy"><span class="course-tag">${escapeHtml(categoryLabel(c.category))}</span><h1>${escapeHtml(c.name)}</h1><p>${escapeHtml(c.description)}</p></div>
      </div>
      <section class="detail-section"><span class="detail-section-number">01</span><div><h2>Course overview</h2><p>${escapeHtml(c.overview)}</p></div></section>
      <section class="detail-section"><span class="detail-section-number">02</span><div><h2>What you will learn</h2><div class="detail-list-grid">${c.outcomes.map(outcome => `<div><span>✓</span><p>${escapeHtml(outcome)}</p></div>`).join("")}</div></div></section>
      <section class="detail-section"><span class="detail-section-number">03</span><div><h2>Course curriculum</h2><div class="curriculum-grid">${curriculum.map((item,index) => `<div><span>${String(index + 1).padStart(2,"0")}</span><b>${escapeHtml(item)}</b></div>`).join("")}</div></div></section>
      <section class="detail-section"><span class="detail-section-number">04</span><div><h2>Course highlights</h2><ul class="check-list">${highlights.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div></section>
      <section class="detail-section"><span class="detail-section-number">05</span><div><h2>Faculty information</h2><div class="faculty-note"><span>AA</span><div><b>${escapeHtml(c.faculty)}</b><p>Experienced Aarohan Academy faculty providing concept-led teaching and personal guidance.</p></div></div></div></section>
      <section class="detail-section"><span class="detail-section-number">06</span><div><h2>Student learning outcomes</h2><p>By the end of this programme, learners will have stronger concepts, a more consistent study routine and clearer progress feedback.</p><div class="outcome-bar"><span></span></div></div></section>
      <section class="detail-section detail-faq"><span class="detail-section-number">07</span><div><h2>Frequently asked questions</h2><details><summary>Can I switch to online mode?</summary><p>Mode options are demonstration data and can be configured by the academy.</p></details><details><summary>Is the fee confirmed?</summary><p>No. All fees and course details are editable demo content.</p></details><details><summary>How can I ask a question?</summary><p>Use the counselling enquiry button to start a demo contact request.</p></details></div></section>
    </div>
    <aside class="course-detail-sidebar">
      <div class="detail-sidebar-sticky">
        <div class="detail-summary-card">
          <span class="course-tag">${escapeHtml(c.mode)}</span><div class="detail-price"><b>${formatCurrency(c.discount)}</b><small>/ month</small></div><p class="detail-original">Original fee: <del>${formatCurrency(c.fee)}</del></p>
          <div class="detail-facts"><div class="fact"><small>Duration</small><b>${escapeHtml(c.duration)}</b></div><div class="fact"><small>Batch</small><b>${escapeHtml(c.batch)}</b></div><div class="fact"><small>Available seats</small><b>${escapeHtml(c.seats ?? "Contact us")}</b></div><div class="fact"><small>Class level</small><b>${escapeHtml(c.level)}</b></div><div class="fact"><small>Category</small><b>${escapeHtml(categoryLabel(c.category))}</b></div><div class="fact"><small>Faculty</small><b>${escapeHtml(c.faculty)}</b></div></div>
          <a class="btn btn-primary btn-block" href="enrollment.html?course=${encodeURIComponent(c.id)}">Enroll Now</a><a class="btn btn-secondary btn-block" href="contact.html">Contact for Enquiry</a>
        </div>
        <section class="detail-sidebar-section"><h2>Why choose this course?</h2><ul><li>Concept-led teaching</li><li>Regular practice and feedback</li><li>Personal guidance and doubt support</li></ul></section>
        <section class="detail-sidebar-section"><h2>Related courses</h2><div class="related-course-list">${relatedMarkup}</div></section>
        <section class="detail-sidebar-section counselling-card"><span>Need help?</span><h2>Talk to our counselling team</h2><p>Discuss the right course, batch and learning plan for your goals.</p><a class="btn btn-accent btn-block" href="contact.html">Ask a Question</a></section>
      </div>
    </aside>`;
}

if (page === "courses") {
  initializeCarousel();
  initializeCourseCatalogue();
}
if (page === "course-detail") renderCourseDetail();
