export const Storage = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  remove(key) { localStorage.removeItem(key); },
  session(key, value) {
    if (value === undefined) return JSON.parse(sessionStorage.getItem(key) || "null");
    sessionStorage.setItem(key, JSON.stringify(value));
  }
};

export const seedCourses = [
  {id:"iit-jee",name:"IIT JEE Main & Advanced",category:"competitive",description:"Concept-first preparation with rigorous problem practice and mock tests.",duration:"12 months",batch:"Class XI/XII",mode:"Hybrid",fee:2999,discount:2499,seats:18,image:"https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=85",highlights:["Daily practice","Doubt clinics","All India mocks"],curriculum:["Physics","Chemistry","Mathematics"]},
  {id:"neet",name:"NEET Medical",category:"competitive",description:"NCERT-aligned Biology, Physics and Chemistry preparation.",duration:"12 months",batch:"Class XI/XII",mode:"Hybrid",fee:2999,discount:2499,seats:15,image:"https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=85",highlights:["NCERT mastery","Mock tests","Mentoring"],curriculum:["Biology","Physics","Chemistry"]},
  {id:"foundation",name:"Foundation Courses",category:"competitive",description:"Build strong fundamentals for future competitive examinations.",duration:"10 months",batch:"Class VIII-X",mode:"Offline",fee:999,discount:899,seats:22,image:"https://images.pexels.com/photos/5212345/pexels-photo-5212345.jpeg?auto=compress&cs=tinysrgb&w=800",highlights:["Concept maps","Weekly quizzes","Personal feedback"],curriculum:["Mathematics","Science","Reasoning"]},
  {id:"school",name:"School Classes I-X",category:"school",description:"Board-aligned support for confident school learning.",duration:"10 months",batch:"Classes I-X",mode:"Offline",fee:1499,discount:1299,seats:20,image:"https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=800&q=85",highlights:["Board support","Homework help","Progress reports"],curriculum:["All subjects","English","Mathematics"]},
  {id:"spoken",name:"Spoken English",category:"professional",description:"Practical speaking, listening and confidence-building sessions.",duration:"3 months",batch:"Weekend",mode:"Online",fee:799,discount:699,seats:12,image:"https://images.pexels.com/photos/5212349/pexels-photo-5212349.jpeg?auto=compress&cs=tinysrgb&w=800",highlights:["Speaking practice","Role plays","Vocabulary"],curriculum:["Communication","Pronunciation","Presentation"]},
  {id:"nursing",name:"Nursing Entrance Preparation",category:"nursing",description:"Focused preparation for nursing entrance and professional aptitude.",duration:"6 months",batch:"Graduate",mode:"Hybrid",fee:1499,discount:1299,seats:10,image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=85",highlights:["Subject revision","Practice papers","Counselling"],curriculum:["General Science","English","Aptitude"]},
  {id:"arts",name:"Arts & Crafts",category:"arts",description:"Creative classes for drawing, crafts and self-expression.",duration:"3 months",batch:"Age 6+",mode:"Offline",fee:699,discount:599,seats:16,image:"https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=85",highlights:["Materials included","Creative projects","Portfolio"],curriculum:["Drawing","Colour","Craft"]}
];

export function initData() {
  if (!Storage.get("aarohan_courses")) Storage.set("aarohan_courses", seedCourses);
  if (!Storage.get("aarohan_users")) Storage.set("aarohan_users", []);
  if (!Storage.get("aarohan_enrollments")) Storage.set("aarohan_enrollments", []);
  if (!Storage.get("aarohan_enquiries")) Storage.set("aarohan_enquiries", []);
  if (!Storage.get("aarohan_announcements")) Storage.set("aarohan_announcements", [{id:"a1",title:"Demo batch timetable published",date:"Today"}]);
}
