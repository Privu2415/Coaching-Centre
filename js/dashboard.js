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
const titles = {student:"Student Dashboard",teacher:"Teacher Dashboard",admin:"Admin Dashboard"};
document.querySelector("#dash-title").textContent=titles[role];
document.querySelector("#dash-subtitle").textContent=role==="admin"?"Manage courses and academy operations":role==="teacher"?"Manage teaching activities":"Track your learning journey";
document.querySelector("#dash-user").innerHTML=`<b>${session?.name || `Demo ${role[0].toUpperCase()+role.slice(1)}`}</b><br><small>${role}</small>`;

const menuItems = role==="admin"?["Overview","Courses","Enrollments","Students","Announcements"]:role==="teacher"?["Overview","My Courses","Students","Materials","Announcements"]:["Overview","My Courses","Schedule","Progress","Support"];
nav.innerHTML=menuItems.map((x,i)=>`<button class="${i===0?"active":""}" data-view="${x}">${x}</button>`).join("");
nav.addEventListener("click",e=>{if(e.target.matches("button")){nav.querySelectorAll("button").forEach(b=>b.classList.remove("active"));e.target.classList.add("active");render(e.target.dataset.view);}});
document.querySelector("#sidebar-toggle").addEventListener("click",()=>document.querySelector("#sidebar").classList.toggle("open"));
document.querySelector("#logout").addEventListener("click",()=>{clearSession();location.href="auth.html?mode=login";});

function statCard(label,value){return `<div class="stat-card"><span>${label}</span><strong>${value}</strong></div>`;}
function table(headers,rows){return `<div class="table-wrap"><table class="data-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;}
function render(view="Overview"){
  if(role==="student") renderStudent(view); else if(role==="teacher") renderTeacher(view); else renderAdmin(view);
}

function renderStudent(view){
  const enrollments=Storage.get("aarohan_enrollments",[]);
  if(view==="Overview") content.innerHTML=`<div class="dash-grid">${statCard("Enrolled courses",enrollments.length)}${statCard("Confirmed",enrollments.filter(e=>e.status==="Confirmed").length)}${statCard("Progress","72%")}${statCard("Next class","Tomorrow")}</div><div class="panel-grid"><div class="panel"><h2>Learning progress</h2><p>Mathematics</p><div class="progress"><span style="width:72%"></span></div><p>Physics</p><div class="progress"><span style="width:58%"></span></div></div><div class="panel"><h2>Announcements</h2>${Storage.get("aarohan_announcements",[]).map(a=>`<div class="notification"><b>${a.title}</b><br><small>${a.date}</small></div>`).join("")}</div></div>`;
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
  if(view==="Overview") content.innerHTML=`<div class="dash-grid">${statCard("Courses",courses.length)}${statCard("Enrollments",Storage.get("aarohan_enrollments",[]).length)}${statCard("Users",Storage.get("aarohan_users",[]).length)}${statCard("Enquiries",Storage.get("aarohan_enquiries",[]).length)}</div><div class="panel"><h2>Enrollment analytics</h2><p>Demo chart representation</p><div class="progress"><span style="width:78%"></span></div></div>`;
  else if(view==="Courses") renderCourseAdmin();
  else if(view==="Enrollments") content.innerHTML=`<div class="panel"><h2>Enrollments</h2>${table(["Student","Course","Status","Action"],Storage.get("aarohan_enrollments",[]).map(e=>`<tr><td>${e.name}</td><td>${e.courseName}</td><td><span class="status confirmed">${e.status}</span></td><td><button class="btn btn-secondary" onclick="alert('Demo approval')">Review</button></td></tr>`))}</div>`;
  else if(view==="Students") content.innerHTML=`<div class="panel"><h2>Registered students</h2>${table(["Name","Email","Role"],Storage.get("aarohan_users",[]).map(u=>`<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td></tr>`))}</div>`;
  else content.innerHTML=`<div class="panel"><h2>Announcements</h2><form id="announce-form" class="toolbar"><input name="title" placeholder="Announcement title" required><button class="btn btn-primary">Publish</button></form><div id="announce-list"></div></div>`;
  if(view==="Announcements") bindAnnouncements();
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
  backdrop.querySelector("form").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const all=Storage.get("aarohan_courses",[]);if(existing){Object.assign(existing,d,{discount:Number(d.discount)});}else{all.push({id:`course-${Date.now()}`,...d,discount:Number(d.discount),fee:Number(d.discount)+200,duration:"Demo duration",batch:"Demo batch",mode:"Hybrid",seats:20,image:"https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=85",highlights:["Demo highlight"],curriculum:["Demo curriculum"]});}Storage.set("aarohan_courses",all);backdrop.remove();toast("Course saved");renderCourseAdmin();};
}

function bindAnnouncements(){
  document.querySelector("#announce-form").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const list=Storage.get("aarohan_announcements",[]);list.push({id:`a-${Date.now()}`,...d,date:"Today"});Storage.set("aarohan_announcements",list);e.target.reset();toast("Announcement published");renderAdmin("Announcements");});
}

render();
