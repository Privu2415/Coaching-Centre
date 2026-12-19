import { initData, Storage } from "./storage.js";
import { toast } from "./main.js";
initData();
const select = document.querySelector("#contact-courses");
select.innerHTML = Storage.get("aarohan_courses", []).map(c=>`<option>${c.name}</option>`).join("");
document.querySelector("#contact-form").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !/^[6-9]\d{9}$/.test(d.phone)) return toast("Enter valid name, email and mobile","error");
  const enquiries = Storage.get("aarohan_enquiries", []);
  enquiries.push({id:`ENQ-${Date.now()}`,...d,createdAt:new Date().toISOString()});
  Storage.set("aarohan_enquiries", enquiries); e.target.reset(); toast("Enquiry saved in this browser");
});
