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
  {id:"iit-jee",name:"IIT JEE Main & Advanced",category:"competitive",description:"Concept-first preparation with rigorous problem practice and mock tests.",duration:"12 months",batch:"Class XI/XII",mode:"Hybrid",fee:2999,discount:2499,seats:18,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Classroom_in_East_Sikkim%2C_India_%283848315549%29.jpg?width=800",highlights:["Daily practice","Doubt clinics","All India mocks"],curriculum:["Physics","Chemistry","Mathematics"]},
  {id:"neet",name:"NEET Medical",category:"competitive",description:"NCERT-aligned Biology, Physics and Chemistry preparation.",duration:"12 months",batch:"Class XI/XII",mode:"Hybrid",fee:2999,discount:2499,seats:15,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Students_of_Pacific_World_School.jpg?width=800",highlights:["NCERT mastery","Mock tests","Mentoring"],curriculum:["Biology","Physics","Chemistry"]},
  {id:"foundation",name:"Foundation Courses",category:"competitive",description:"Build strong fundamentals for future competitive examinations.",duration:"10 months",batch:"Class VIII-X",mode:"Offline",fee:999,discount:899,seats:22,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Media_Studies_in_Christ_Nagar_College%2C_Trivandrum%2C_Kerala%2C_India_%282020%29.jpg?width=800",highlights:["Concept maps","Weekly quizzes","Personal feedback"],curriculum:["Mathematics","Science","Reasoning"]},
  {id:"school",name:"School Classes I-X",category:"school",description:"Board-aligned support for confident school learning.",duration:"10 months",batch:"Classes I-X",mode:"Offline",fee:1499,discount:1299,seats:20,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Training_Teacher_%26_Students.jpg?width=800",highlights:["Board support","Homework help","Progress reports"],curriculum:["All subjects","English","Mathematics"]},
  {id:"spoken",name:"Spoken English",category:"professional",description:"Practical speaking, listening and confidence-building sessions.",duration:"3 months",batch:"Weekend",mode:"Online",fee:799,discount:699,seats:12,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/FIEM_Campus_2.png?width=800",highlights:["Speaking practice","Role plays","Vocabulary"],curriculum:["Communication","Pronunciation","Presentation"]},
  {id:"nursing",name:"Nursing Entrance Preparation",category:"nursing",description:"Focused preparation for nursing entrance and professional aptitude.",duration:"6 months",batch:"Graduate",mode:"Hybrid",fee:1499,discount:1299,seats:10,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/The_newly_inducted_nursing_cadets_at_the_lamp_lighting_ceremony_of_the_4th_Batch_of_BSc_%28H%29_Nursing_Students%2C_College_of_Nursing%2C_in_New_Delhi_on_October_27%2C_2017.jpg?width=800",highlights:["Subject revision","Practice papers","Counselling"],curriculum:["General Science","English","Aptitude"]},
  {id:"arts",name:"Arts & Crafts",category:"arts",description:"Creative classes for drawing, crafts and self-expression.",duration:"3 months",batch:"Age 6+",mode:"Offline",fee:699,discount:599,seats:16,image:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Classroom_lessons.jpg?width=800",highlights:["Materials included","Creative projects","Portfolio"],curriculum:["Drawing","Colour","Craft"]}
];

export function initData() {
  const savedCourses = Storage.get("aarohan_courses");
  if (!savedCourses) Storage.set("aarohan_courses", seedCourses);
  else {
    let migrated = false;
    savedCourses.forEach(course => {
      const seed = seedCourses.find(item => item.id === course.id);
      if (seed && (course.image?.includes("unsplash.com") || course.image?.includes("pexels.com"))) {
        course.image = seed.image;
        migrated = true;
      }
    });
    if (migrated) Storage.set("aarohan_courses", savedCourses);
  }
  if (!Storage.get("aarohan_users")) Storage.set("aarohan_users", []);
  if (!Storage.get("aarohan_enrollments")) Storage.set("aarohan_enrollments", []);
  if (!Storage.get("aarohan_enquiries")) Storage.set("aarohan_enquiries", []);
  if (!Storage.get("aarohan_announcements")) Storage.set("aarohan_announcements", [{id:"a1",title:"Demo batch timetable published",date:"Today"}]);
}
