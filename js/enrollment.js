import { initData, Storage } from "./storage.js";
import { formatCurrency, toast, getSession } from "./main.js";

initData();
const target = document.querySelector("#enrollment-form");
const params = new URLSearchParams(location.search);
const courseId = params.get("course");
const course = Storage.get("aarohan_courses", []).find(c=>c.id===courseId);
const session = getSession();

if (!course) {
  target.innerHTML = `<div class="empty-state"><h2>Select a course first</h2><a class="btn btn-primary" href="courses.html">Browse courses</a></div>`;
} else {
  target.innerHTML = `<h2>Enroll in ${course.name}</h2><p>Step 1 of 2 · Application details</p><form id="enroll-form" novalidate><div class="form-grid">
    <div class="field"><label>Full name</label><input name="name" value="${session?.name||""}" required></div><div class="field"><label>Email</label><input name="email" type="email" value="${session?.email||""}" required></div>
    <div class="field"><label>Mobile</label><input name="mobile" inputmode="numeric" required></div><div class="field"><label>Batch</label><select name="batch"><option>Morning · Demo batch</option><option>Evening · Demo batch</option></select></div>
    <div class="field full"><label>Parent / guardian name</label><input name="guardian" required></div><div class="field full"><label>Address</label><textarea name="address" rows="3"></textarea></div>
    <div class="field full"><div class="fact"><small>Course fee</small><b>${formatCurrency(course.discount)} / month</b></div></div><div class="field full"><button class="btn btn-primary btn-block">Review & continue</button></div></div></form>`;
  document.querySelector("#enroll-form").addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !/^[6-9]\d{9}$/.test(d.mobile)) return toast("Check your name, email and mobile","error");
    const enrollment = {id:`ENR-${Date.now()}`,courseId:course.id,courseName:course.name,...d,fee:course.discount,status:"Payment Pending",createdAt:new Date().toISOString()};
    Storage.set("aarohan_pending_enrollment", enrollment);
    renderPayment(enrollment);
  });
}

function renderPayment(e) {
  target.innerHTML = `<h2>Demo payment</h2><p>This is a simulated payment. No card or UPI details are collected.</p><div class="detail-facts"><div class="fact"><small>Course</small><b>${e.courseName}</b></div><div class="fact"><small>Amount</small><b>${formatCurrency(e.fee)}</b></div></div><button id="pay-demo" class="btn btn-primary btn-block">Complete demo payment</button><a class="btn btn-secondary btn-block" href="courses.html">Cancel</a>`;
  document.querySelector("#pay-demo").addEventListener("click", () => {
    e.status = "Confirmed"; e.payment = "SIMULATED";
    const list = Storage.get("aarohan_enrollments", []); list.push(e); Storage.set("aarohan_enrollments", list);
    Storage.remove("aarohan_pending_enrollment");
    target.innerHTML = `<div class="empty-state"><h2>Enrollment confirmed</h2><p>Demo confirmation for ${e.courseName}. No real admission or payment was processed.</p><button id="receipt" class="btn btn-primary">Download demo receipt</button><a class="btn btn-secondary" href="dashboard.html?role=student">Open dashboard</a></div>`;
    document.querySelector("#receipt").addEventListener("click", () => downloadReceipt(e));
  });
}

function downloadReceipt(e) {
  const text = `AAROHAN ACADEMY — DEMO RECEIPT\nEnrollment: ${e.id}\nCourse: ${e.courseName}\nStudent: ${e.name}\nAmount: ${formatCurrency(e.fee)}\nStatus: ${e.status}\nPayment: SIMULATED DEMO ONLY`;
  const blob = new Blob([text], {type:"text/plain"});
  const link = Object.assign(document.createElement("a"), {href:URL.createObjectURL(blob),download:`${e.id}-receipt.txt`});
  link.click(); URL.revokeObjectURL(link.href);
}
