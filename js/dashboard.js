import { initData, Storage } from "./storage.js";
import { toast, getSession, clearSession, formatCurrency } from "./main.js";

initData();
const params = new URLSearchParams(location.search);
let role = params.get("role") || getSession()?.role || "student";
const session = getSession();
if (!session || session.role !== role) {
  role = params.get("role") || "student";
  if (!["student","teacher","admin"].includes(role)) role = "student";
}
const nav = document.querySelector("#dash-nav");
const content = document.querySelector("#dash-content");
const searchInput = document.querySelector("#dash-search");
const notificationButton = document.querySelector("#dash-notifications");
const notificationPanel = document.querySelector("#dash-notification-panel");
let currentView = "Overview";
const titles = {student:"Student Dashboard",teacher:"Teacher Dashboard",admin:"Admin Dashboard"};
document.querySelector("#dash-title").textContent=titles[role];
document.querySelector("#dash-subtitle").textContent=role==="admin"?"Manage courses and academy operations":role==="teacher"?"Manage teaching activities":"Track your learning journey";
document.querySelector("#dash-user").innerHTML=`<span class="dash-avatar">${(session?.name || role).charAt(0).toUpperCase()}</span><span><b>${session?.name || `Demo ${role[0].toUpperCase()+role.slice(1)}`}</b><small>${role}</small></span>`;

const menuItems = role==="admin"?["Overview","Courses","Enrollments","Students","Announcements"]:role==="teacher"?["Overview","My Courses","Students","Materials","Announcements"]:["Overview","My Courses","Schedule","Progress","Support"];
const navIcons = {Overview:"⌂","My Courses":"▤",Schedule:"◷",Progress:"↗",Support:"?",Courses:"▤",Enrollments:"✓",Students:"◎",Announcements:"◇",Materials:"▧"};
nav.innerHTML=menuItems.map((x,i)=>`<button class="${i===0?"active":""}" data-view="${x}"><span>${navIcons[x] || "•"}</span>${x}</button>`).join("");
nav.addEventListener("click",e=>{const button=e.target.closest("button");if(button){nav.querySelectorAll("button").forEach(b=>b.classList.remove("active"));button.classList.add("active");render(button.dataset.view);}});
document.querySelector("#sidebar-toggle").addEventListener("click",()=>document.querySelector("#sidebar").classList.toggle("open"));
document.querySelector("#logout").addEventListener("click",()=>{clearSession();location.href="auth.html?mode=login";});

notificationPanel.innerHTML = Storage.get("aarohan_announcements", []).map(a => `<div><span>◇</span><p><b>${a.title}</b><small>${a.date}</small></p></div>`).join("");
notificationButton.addEventListener("click", () => {
  const open = notificationPanel.hidden;
  notificationPanel.hidden = !open;
  notificationButton.setAttribute("aria-expanded", String(open));
});
document.addEventListener("click", event => {
  if (!event.target.closest(".notification-wrap")) {
    notificationPanel.hidden = true;
    notificationButton.setAttribute("aria-expanded", "false");
  }
});
searchInput.addEventListener("input", () => {
  const term = searchInput.value.trim().toLowerCase();
  content.querySelectorAll("[data-searchable]").forEach(item => {
    item.hidden = Boolean(term) && !item.textContent.toLowerCase().includes(term);
  });
});

function statCard(label,value){return `<div class="stat-card"><span>${label}</span><strong>${value}</strong></div>`;}
function table(headers,rows){return `<div class="table-wrap"><table class="data-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("").replaceAll("<tr>","<tr data-searchable>")}</tbody></table></div>`;}
function render(view="Overview"){
  currentView=view;
  searchInput.value="";
  if(role==="student") renderStudent(view); else if(role==="teacher") renderTeacher(view); else renderAdmin(view);
}

function renderStudent(view){
  const enrollments=Storage.get("aarohan_enrollments",[]);
  if(view==="Overview") content.innerHTML=`<section class="dash-welcome student-welcome" data-searchable><div><span>Student workspace</span><h2>Welcome back, ${session?.name || "Student"}!</h2><p>Keep your learning momentum going. You have one upcoming class and 72% overall progress.</p><a class="btn btn-accent" href="courses.html">Explore courses →</a></div><div class="welcome-orbit"><b>72%</b><small>Overall progress</small></div></section><div class="dash-grid">${statCard("Enrolled courses",enrollments.length)}${statCard("Confirmed",enrollments.filter(e=>e.status==="Confirmed").length)}${statCard("Overall progress","72%")}${statCard("Next class","Tomorrow")}</div><div class="dashboard-panel-grid"><div class="panel progress-panel" data-searchable><div class="panel-title"><div><span>Learning progress</span><h2>Your performance</h2></div><a href="dashboard.html?role=student">View report →</a></div><div class="subject-progress"><div><span>Mathematics</span><b>72%</b></div><div class="progress"><span style="width:72%"></span></div></div><div class="subject-progress"><div><span>Physics</span><b>58%</b></div><div class="progress"><span style="width:58%"></span></div></div><div class="subject-progress"><div><span>Practice score</span><b>68%</b></div><div class="progress"><span style="width:68%"></span></div></div></div><div class="panel schedule-panel" data-searchable><div class="panel-title"><div><span>Upcoming</span><h2>Next class</h2></div></div><div class="class-card"><b>Tomorrow · 5:00 PM</b><h3>Concept review</h3><p>Demo course · Live classroom</p><button type="button" class="btn btn-primary" data-demo-class>View class details</button></div></div></div><div class="dashboard-panel-grid dashboard-bottom-grid"><div class="panel" data-searchable><div class="panel-title"><div><span>Quick actions</span><h2>Continue learning</h2></div></div><div class="quick-actions"><a href="courses.html"><span>▤</span><b>Browse courses</b><small>Discover learning paths</small></a><a href="dashboard.html?role=student"><span>↗</span><b>View progress</b><small>Check your performance</small></a><a href="contact.html"><span>?</span><b>Ask support</b><small>Talk to our team</small></a></div></div><div class="panel" data-searchable><div class="panel-title"><div><span>Announcements</span><h2>Latest updates</h2></div></div>${Storage.get("aarohan_announcements",[]).map(a=>`<div class="notification"><span>◇</span><p><b>${a.title}</b><small>${a.date}</small></p></div>`).join("")}</div></div>`;
  else if(view==="My Courses") content.innerHTML=`<div class="panel"><h2>My courses</h2>${enrollments.length?table(["Course","Status","Fee"],enrollments.map(e=>`<tr><td>${e.courseName}</td><td><span class="status confirmed">${e.status}</span></td><td>${formatCurrency(e.fee)}</td></tr>`)):`<div class="empty">No enrollments yet. <a href="courses.html">Browse courses</a></div>`}</div>`;
  else if(view==="Schedule") content.innerHTML=`<div class="panel"><h2>Upcoming schedule</h2>${table(["Date","Course","Topic","Time"],["<tr><td>Tomorrow</td><td>Demo course</td><td>Concept review</td><td>5:00 PM</td></tr>"])}</div>`;
  else if(view==="Progress") content.innerHTML=`<div class="panel"><h2>Progress tracker</h2><p>Completed lessons</p><div class="progress"><span style="width:72%"></span></div><p>Practice score</p><div class="progress"><span style="width:68%"></span></div></div>`;
  else content.innerHTML=`<div class="panel"><h2>Support</h2><p>Demo faculty support. Contact <a href="contact.html">the academy</a> for enquiries.</p></div>`;
}

function renderTeacher(view){
  const courses=Storage.get("aarohan_courses",[]);
  if(view==="Overview") content.innerHTML=`<div class="dash-grid">${statCard("Assigned courses",4)}${statCard("Students",86)}${statCard("Upcoming classes",3)}${statCard("Materials",12)}</div><div class="panel"><h2>Today’s teaching plan</h2>${table(["Time","Batch","Topic"],["<tr><td>5:00 PM</td><td>Demo batch</td><td>Concept review</td></tr>"])}</div>`;
  else if(view==="My Courses") content.innerHTML=`<div class="panel"><h2>Assigned courses</h2>${table(["Course","Mode","Seats"],courses.slice(0,4).map(c=>`<tr><td>${c.name}</td><td>${c.mode}</td><td>${c.seats}</td></tr>`))}</div>`;
  else if(view==="Students") content.innerHTML=`<div class="panel"><h2>Enrolled students</h2>${table(["Name","Course","Status"],Storage.get("aarohan_enrollments",[]).map(e=>`<tr><td>${e.name}</td><td>${e.courseName}</td><td>${e.status}</td></tr>`))}</div>`;
  else content.innerHTML=`<div class="panel"><h2>${view}</h2><p>Demo teacher module. Add and manage local data in a future backend integration.</p></div>`;
}

function renderAdmin(view){
  const courses=Storage.get("aarohan_courses",[]);
  if(view==="Overview") content.innerHTML=`<section class="dash-welcome admin-welcome" data-searchable><div><span>Administration workspace</span><h2>Academy overview</h2><p>Monitor enrolments, manage courses and keep your academy running smoothly from one workspace.</p><button type="button" class="btn btn-accent" data-admin-action="Courses">Manage courses →</button></div><div class="welcome-orbit"><b>${courses.length}</b><small>Active courses</small></div></section><div class="dash-grid">${statCard("Active courses",courses.length)}${statCard("Enrollments",Storage.get("aarohan_enrollments",[]).length)}${statCard("Registered users",Storage.get("aarohan_users",[]).length)}${statCard("Enquiries",Storage.get("aarohan_enquiries",[]).length)}</div><div class="dashboard-panel-grid"><div class="panel" data-searchable><div class="panel-title"><div><span>Quick actions</span><h2>Manage your academy</h2></div></div><div class="quick-actions admin-actions"><button type="button" data-admin-action="Courses"><span>▤</span><b>Manage courses</b><small>Add, edit or remove courses</small></button><button type="button" data-admin-action="Enrollments"><span>✓</span><b>Review enrollments</b><small>Check recent applications</small></button><button type="button" data-admin-action="Announcements"><span>◇</span><b>Publish update</b><small>Create an announcement</small></button></div></div><div class="panel" data-searchable><div class="panel-title"><div><span>Enrollment activity</span><h2>Recent applications</h2></div></div>${table(["Student","Course","Status"],Storage.get("aarohan_enrollments",[]).slice(-4).map(e=>`<tr><td>${e.name}</td><td>${e.courseName}</td><td><span class="status confirmed">${e.status}</span></td></tr>`))}</div></div>`;
  else if(view==="Courses") renderCourseAdmin();
  else if(view==="Enrollments") content.innerHTML=`<div class="panel"><h2>Enrollments</h2>${table(["Student","Course","Status","Action"],Storage.get("aarohan_enrollments",[]).map(e=>`<tr><td>${e.name}</td><td>${e.courseName}</td><td><span class="status confirmed">${e.status}</span></td><td><button class="btn btn-secondary" onclick="alert('Demo approval')">Review</button></td></tr>`))}</div>`;
  else if(view==="Students") content.innerHTML=`<div class="panel"><h2>Registered students</h2>${table(["Name","Email","Role"],Storage.get("aarohan_users",[]).map(u=>`<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td></tr>`))}</div>`;
  else content.innerHTML=`<div class="panel"><h2>Announcements</h2><form id="announce-form" class="toolbar"><input name="title" placeholder="Announcement title" required><button class="btn btn-primary">Publish</button></form><div id="announce-list"></div></div>`;
  if(view==="Announcements") bindAnnouncements();
  content.querySelectorAll("[data-admin-action]").forEach(button => button.addEventListener("click", () => {
    const target = [...nav.querySelectorAll("button")].find(item => item.dataset.view === button.dataset.adminAction);
    if (target) target.click();
  }));
  content.querySelector("[data-demo-class]")?.addEventListener("click", () => toast("Demo class details opened"));
}

function renderCourseAdmin(){
  const courses=Storage.get("aarohan_courses",[]);
  content.innerHTML=`<div class="panel"><div class="toolbar"><input id="course-filter" placeholder="Search courses"><button id="add-course" class="btn btn-primary">Add course</button></div><div id="course-admin-table"></div></div>`;
  const renderTable=term=>document.querySelector("#course-admin-table").innerHTML=table(["Course","Category","Fee","Actions"],courses.filter(c=>c.name.toLowerCase().includes(term)).map(c=>`<tr><td>${c.name}</td><td>${c.category}</td><td>${formatCurrency(c.discount)}</td><td class="crud-actions"><button data-edit="${c.id}">Edit</button><button data-delete="${c.id}">Delete</button></td></tr>`));
  renderTable(""); document.querySelector("#course-filter").addEventListener("input",e=>renderTable(e.target.value.toLowerCase()));
  document.querySelector("#add-course").addEventListener("click",()=>openCourseModal());
  content.addEventListener("click",e=>{if(e.target.dataset.edit)openCourseModal(courses.find(c=>c.id===e.target.dataset.edit));if(e.target.dataset.delete){if(confirm("Delete this course?")){Storage.set("aarohan_courses",courses.filter(c=>c.id!==e.target.dataset.delete));toast("Course deleted");renderCourseAdmin();}}},{once:true});
}

function openCourseModal(existing=null){
  const backdrop=document.createElement("div");backdrop.className="modal-backdrop";backdrop.innerHTML=`<div class="modal"><h2>${existing?"Edit":"Add"} course</h2><form id="course-form" class="form-grid"><div class="field full"><label>Name</label><input name="name" value="${existing?.name||""}" required></div><div class="field"><label>Category</label><select name="category">${["competitive","school","professional","nursing","arts"].map(x=>`<option ${existing?.category===x?"selected":""}>${x}</option>`).join("")}</select></div><div class="field"><label>Fee</label><input name="discount" type="number" value="${existing?.discount||999}" required></div><div class="field full"><label>Description</label><textarea name="description" required>${existing?.description||""}</textarea></div><div class="field full modal-actions"><button type="button" id="cancel-modal" class="btn btn-secondary">Cancel</button><button class="btn btn-primary">Save</button></div></form></div>`;
  document.body.append(backdrop);
  backdrop.querySelector("#cancel-modal").onclick=()=>backdrop.remove();
  backdrop.querySelector("form").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const all=Storage.get("aarohan_courses",[]);if(existing){Object.assign(existing,d,{discount:Number(d.discount)});}else{all.push({id:`course-${Date.now()}`,...d,discount:Number(d.discount),fee:Number(d.discount)+200,duration:"Demo duration",batch:"Demo batch",mode:"Hybrid",seats:20,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Classroom_lessons.jpg?width=800",highlights:["Demo highlight"],curriculum:["Demo curriculum"]});}Storage.set("aarohan_courses",all);backdrop.remove();toast("Course saved");renderCourseAdmin();};
}

function bindAnnouncements(){
  document.querySelector("#announce-form").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const list=Storage.get("aarohan_announcements",[]);list.push({id:`a-${Date.now()}`,...d,date:"Today"});Storage.set("aarohan_announcements",list);e.target.reset();toast("Announcement published");renderAdmin("Announcements");});
}

render();
