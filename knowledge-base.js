/* knowledge-base.js
 * Training data for the Campus Assistant. 25 campus questions with
 * rephrased variants (used for training vectors) and keywords.
 * Facts taken from gndecb.ac.in. Edit answers here if the college changes them.
 */
(function (global) {
  "use strict";

  const COLLEGE = {
    name: "Guru Nanak Dev Engineering College (GNDEC), Bidar",
    city: "Bidar, Karnataka",
    established: 1980,
  };

  const KB = [
    {
      id: "about",
      topic: "About the college",
      question: "Tell me about GNDEC Bidar",
      variants: [
        "what is gndec",
        "give me details about this college",
        "which college is this",
        "about the college",
        "introduce the college",
        "when was the college started",
      ],
      keywords: ["college", "gndec", "bidar", "about", "institute", "autonomous", "established", "started"],
      answer:
        "GNDEC Bidar is Guru Nanak Dev Engineering College. It started in August 1980 and is managed by Sri Nanak Jhira Saheb Foundation. The campus is on Mailoor Road, Bidar, Karnataka. It is an autonomous college, affiliated to VTU Belagavi and approved by AICTE. NAAC gave it an A+ grade, and NBA accredited the Civil, CSE, ECE and EEE programmes.",
    },
    {
      id: "location",
      topic: "Location and address",
      question: "Where is the college located",
      variants: [
        "what is the address of gndec",
        "how do i reach the campus",
        "college location in bidar",
        "where is gndec situated",
        "give me the campus address",
        "how far is the college from the bus stand",
      ],
      keywords: ["address", "location", "where", "campus", "mailoor", "reach", "directions", "road", "situated"],
      answer:
        "The college is at Mailoor Road, Bidar, Karnataka 585403. It sits in a 23 acre campus on the city side of Mailoor Road. Autos and city buses from the Bidar bus stand and the railway station drop you at the gate.",
    },
    {
      id: "admissions",
      topic: "Admissions",
      question: "How do I get admission to GNDEC",
      variants: [
        "what is the admission process",
        "how can i join this college",
        "which entrance exam should i write",
        "what is the cet code of the college",
        "admission for first year engineering",
        "are admissions open now",
      ],
      keywords: ["admission", "apply", "kcet", "comedk", "pgcet", "cet", "join", "entrance", "seat", "open"],
      answer:
        "For B.E. seats, apply through KCET or COMEDK. For M.Tech, MBA and MCA, use Karnataka PGCET. The college CET code is E043 (MCA C570, MBA B181, M.Tech T834). You can also apply on gndecb.ac.in/apply. Admissions for AY 2026-27 are open.",
    },
    {
      id: "admission-documents",
      topic: "Admission documents",
      question: "Which documents are needed for admission",
      variants: [
        "what certificates should i bring for joining",
        "papers required for admission",
        "documents list for first year",
        "what originals do i need at the admission desk",
      ],
      keywords: ["documents", "certificate", "marks", "papers", "required", "bring", "original"],
      answer:
        "Keep these ready: SSLC and PUC marks cards, KCET or PGCET rank card, transfer certificate, migration certificate, caste and income certificates (if applicable), Aadhaar, and six passport photos. The admission office checks the originals and keeps a copy of each.",
    },
    {
      id: "courses",
      topic: "Courses offered",
      question: "What courses does the college offer",
      variants: [
        "which branches are available",
        "list of engineering branches",
        "what ug and pg courses are there",
        "is cse and ise available",
        "how many seats are there in total",
      ],
      keywords: ["course", "branch", "stream", "offer", "b.e", "mba", "mca", "mtech", "programme", "seats"],
      answer:
        "GNDEC runs nine B.E. branches, including Civil, Computer Science, Information Science, ECE, EEE, Mechanical and Automobile. PG courses are M.Tech, MBA and MCA. The total intake is about 800 seats a year.",
    },
    {
      id: "fees",
      topic: "Fees",
      question: "What is the fee structure",
      variants: [
        "how much is the college fee",
        "what are the cse fees per year",
        "total fee for four years",
        "is the fee different for cet and comedk students",
        "how do i pay the college fees",
      ],
      keywords: ["fee", "fees", "cost", "structure", "amount", "payment", "pay", "year"],
      answer:
        "Fees depend on the branch and on your seat quota (CET, COMEDK or management). The college does not publish one flat amount, so ask the admission office for the current fee sheet. Phone +91 97418 92834 or email principal@gndecb.ac.in.",
    },
    {
      id: "cse",
      topic: "CSE department",
      question: "Tell me about the CSE department",
      variants: [
        "computer science branch details",
        "what labs does cse have",
        "is the cse branch nba accredited",
        "how is the cse teaching",
        "cse department facilities",
      ],
      keywords: ["cse", "computer", "science", "department", "branch", "lab", "faculty", "teaching"],
      answer:
        "The CSE department is NBA accredited and is one of the oldest departments on campus. It runs programming, data structures, DBMS and networking labs, and the department handles the AI and project work in the final year. Fifth semester CSE follows the autonomous scheme and includes the Artificial Intelligence subject.",
    },
    {
      id: "ai-syllabus",
      topic: "AI subject syllabus",
      question: "What is in the AI subject syllabus",
      variants: [
        "artificial intelligence subject topics",
        "ai syllabus for 5th semester cse",
        "what modules are in artificial intelligence",
        "what do we study in the ai course",
        "ai lab programs",
      ],
      keywords: ["ai", "artificial", "intelligence", "syllabus", "subject", "module", "topics", "5th", "semester"],
      answer:
        "The 5th semester AI subject covers: what AI is and how agents work, problem solving by search (BFS, DFS, greedy, A*), knowledge representation and logic, reasoning under uncertainty, pattern matching, NLP basics, expert systems, and a first look at machine learning. The lab asks for small programs such as an 8 puzzle solver, a pattern matcher and a rule based chatbot.",
    },
    {
      id: "library",
      topic: "Library",
      question: "Tell me about the library",
      variants: [
        "what are the library timings",
        "how many books are in the library",
        "is there a digital library",
        "where is the central library",
        "can i borrow books for the semester",
      ],
      keywords: ["library", "book", "volume", "journal", "digital", "timing", "borrow", "librarian"],
      answer:
        "The central library is on campus and holds 55,929 volumes and 14,382 titles, with about 120 journal subscriptions. It has a reference section, a digital library and a book bank. Ask the librarian for the current timings and the borrowing limit.",
    },
    {
      id: "hostel",
      topic: "Hostel",
      question: "What are the hostel facilities",
      variants: [
        "is there a girls hostel",
        "how much is the hostel fee",
        "how do i apply for a hostel room",
        "do hostels have wifi and hot water",
        "hostel rules and warden contact",
      ],
      keywords: ["hostel", "room", "accommodation", "warden", "mess", "stay", "girls", "boys"],
      answer:
        "The campus has separate hostels for boys and girls. Rooms come with a cot, table and cupboard, and the hostel has a mess, hot water and Wi-Fi. Seats are limited, so apply early at the hostel office. Ask the office for the current room rent and mess charges.",
    },
    {
      id: "canteen",
      topic: "Canteen",
      question: "Is there a canteen on campus",
      variants: [
        "what food is available in the canteen",
        "cafeteria timings",
        "where can i eat on campus",
        "is the canteen food good and cheap",
        "is there a vegetarian option",
      ],
      keywords: ["canteen", "food", "cafeteria", "lunch", "snack", "eat", "mess", "vegetarian"],
      answer:
        "The canteen is on campus and serves breakfast, lunch and snacks at student prices. It keeps vegetarian items and quick meals through the day. Hostellers take full meals in the hostel mess.",
    },
    {
      id: "computer-lab",
      topic: "Computer center and labs",
      question: "What are the computer lab facilities",
      variants: [
        "how many computers are in the lab",
        "is there internet in the lab",
        "where is the computer center",
        "can i use the lab after college hours",
        "programming lab details",
      ],
      keywords: ["computer", "lab", "system", "internet", "center", "programming", "practical"],
      answer:
        "The computer center has more than 100 high-end systems with high-speed internet. CSE students also use the department labs for programming, DBMS and project work. Labs are open during college hours, and some stay open late in the project season.",
    },
    {
      id: "wifi",
      topic: "Campus Wi-Fi",
      question: "Is there Wi-Fi on campus",
      variants: [
        "how do i get the wifi password",
        "internet facility for students",
        "is wifi free in the hostel",
        "campus network access",
      ],
      keywords: ["wifi", "wi-fi", "internet", "network", "password", "connection", "online"],
      answer:
        "The campus has Wi-Fi and the computer center supplies high-speed internet. Ask the office for the current student Wi-Fi login, because the password changes each term. Hostellers get Wi-Fi in the hostel too.",
    },
    {
      id: "placements",
      topic: "Placements",
      question: "How are the placements at GNDEC",
      variants: [
        "placement details and companies",
        "which companies visit the campus",
        "what is the highest package",
        "placement percentage of cse",
        "how do i register for placement",
      ],
      keywords: ["placement", "company", "companies", "package", "job", "recruit", "placed", "lpa", "tp"],
      answer:
        "The training and placement cell runs placement drives and pre-placement training. In the last five years more than 1,200 students were placed, and 150+ companies visited. The highest package was 10 LPA. Register with the T&P cell in your fifth semester.",
    },
    {
      id: "internships",
      topic: "Internships",
      question: "How do I get an internship",
      variants: [
        "internship opportunities for students",
        "does the college provide internships",
        "internship documents required",
        "can i do an internship on my own",
      ],
      keywords: ["internship", "intern", "training", "industry", "project", "certificate"],
      answer:
        "The T&P cell shares internship openings and helps with the paperwork. You can also find your own internship and get it approved by the department. Keep the offer letter, weekly report and completion certificate for your file.",
    },
    {
      id: "exams",
      topic: "Exams and marks",
      question: "What is the exam pattern",
      variants: [
        "how are the semester exams conducted",
        "internal marks and see marks",
        "when are the exams",
        "exam timetable and schedule",
        "how many marks is the semester end exam",
      ],
      keywords: ["exam", "see", "cie", "internal", "marks", "timetable", "semester", "test", "schedule"],
      answer:
        "Under the VTU pattern each subject has 50 marks of internal assessment (CIE) and a 50 mark semester-end exam (SEE). You need at least 40% in the SEE to pass. Internal marks come from tests, assignments and lab work. The department notice board and gndecb.ac.in publish the exam timetable.",
    },
    {
      id: "results",
      topic: "Results and revaluation",
      question: "How do I check my results",
      variants: [
        "where are my semester marks",
        "vtu results website",
        "how to apply for revaluation",
        "when will results be announced",
        "results with usn",
      ],
      keywords: ["result", "marks", "usn", "vtu", "revaluation", "grade", "announced"],
      answer:
        "Semester results are announced on vtu.ac.in, using your USN. The college also puts a copy on the notice board. If a result looks wrong, apply for revaluation through the college exam section before the given date.",
    },
    {
      id: "attendance",
      topic: "Attendance",
      question: "How much attendance do I need",
      variants: [
        "minimum attendance percentage",
        "what happens if attendance is short",
        "can attendance shortage be condoned",
        "is 75 percent attendance compulsory",
      ],
      keywords: ["attendance", "present", "shortage", "75", "percent", "condone", "compulsory"],
      answer:
        "VTU rules need at least 75% attendance in each subject to sit for the semester exam. A shortage can be condoned only with a valid medical certificate and the principal's approval. Track your attendance in the department register or your class app.",
    },
    {
      id: "scholarships",
      topic: "Scholarships",
      question: "How do I apply for a scholarship",
      variants: [
        "scholarship details for students",
        "is there a fee concession",
        "minority and caste scholarship",
        "ssp karnataka scholarship portal",
        "government scholarship help desk",
      ],
      keywords: ["scholarship", "concession", "ssp", "minority", "caste", "income", "government", "fee"],
      answer:
        "Students can apply for Karnataka government scholarships (SC/ST, OBC, minority and e-pass) on the State Scholarship Portal, ssp.postmatric.karnataka.gov.in. GNDEC is a Sikh minority institution and runs a help desk for scholarship papers. Apply before the portal deadline each year.",
    },
    {
      id: "transport",
      topic: "Transport and buses",
      question: "Is there a college bus service",
      variants: [
        "college bus routes and timings",
        "how do i reach college by bus",
        "bus pass fee",
        "transport facility from bidar city",
      ],
      keywords: ["bus", "transport", "route", "travel", "auto", "pass", "timing"],
      answer:
        "College buses run from Bidar city and nearby towns on fixed routes. The transport office gives the route list and the yearly pass fee. Local students also use city buses and autos to reach Mailoor Road.",
    },
    {
      id: "sports",
      topic: "Sports and games",
      question: "What sports facilities are there",
      variants: [
        "is there a gym on campus",
        "games and playground details",
        "sports events and teams",
        "can i play cricket in college",
      ],
      keywords: ["sport", "game", "ground", "gym", "cricket", "football", "tournament", "play"],
      answer:
        "The campus has a sports complex, a cricket and football ground, and indoor games like table tennis, chess and carrom. The college holds an annual sports meet and sends teams to VTU zonal events. Talk to the physical education department to join a team.",
    },
    {
      id: "clubs",
      topic: "Clubs and fests",
      question: "What student clubs and fests are there",
      variants: [
        "is there a coding club",
        "college fest details",
        "extracurricular activities",
        "technical and cultural events",
      ],
      keywords: ["club", "fest", "event", "cultural", "technical", "extracurricular", "activity", "coding"],
      answer:
        "Students run a coding club, an ISTE chapter, and cultural and technical clubs. The annual college fest mixes technical events, coding contests and cultural nights. Watch the notice board and department groups for dates and sign-ups.",
    },
    {
      id: "contact",
      topic: "Contact details",
      question: "What is the contact number and email of the college",
      variants: [
        "college phone number",
        "principal email id",
        "official website of gndec",
        "how do i call the college office",
        "office contact details",
      ],
      keywords: ["contact", "phone", "number", "email", "website", "call", "office", "reach"],
      answer:
        "Address: Mailoor Road, Bidar, Karnataka 585403. Phone: +91 97418 92834 or 08482-226949. Email: principal@gndecb.ac.in. Website: gndecb.ac.in. The office works on working days from morning to evening.",
    },
    {
      id: "accreditation",
      topic: "Accreditation and affiliation",
      question: "Is the college accredited",
      variants: [
        "what is the naac grade",
        "which university is the college affiliated to",
        "is gndec aicte approved",
        "nba accreditation for which branches",
        "is the college autonomous",
      ],
      keywords: ["accreditation", "naac", "nba", "aicte", "vtu", "autonomous", "affiliated", "grade", "approval"],
      answer:
        "GNDEC is autonomous, affiliated to VTU Belagavi and approved by AICTE. NAAC accredited it with an A+ grade. NBA accredited the Civil, CSE, ECE and EEE B.E. programmes. A Sikh minority trust, Sri Nanak Jhira Saheb Foundation, manages the college.",
    },
    {
      id: "anti-ragging",
      topic: "Anti-ragging and grievance",
      question: "How do I report ragging or a grievance",
      variants: [
        "is there an anti ragging committee",
        "women's cell contact",
        "how to complain against a senior",
        "grievance redressal cell",
        "whom do i contact for harassment",
      ],
      keywords: ["ragging", "complaint", "grievance", "committee", "report", "harassment", "cell", "senior"],
      answer:
        "The college has an anti-ragging committee and a grievance cell. You can report a problem to the principal, the head of department or the hostel warden. The UGC anti-ragging helpline is 1800-180-5522, and you can also mail principal@gndecb.ac.in.",
    },
  ];

  /* Small talk handled by direct pattern rules, before the similarity match. */
  const RULES = [
    {
      name: "greeting",
      pattern: /\b(hi|hello|hey|yo|namaste|good morning|good afternoon|good evening)\b/,
      answer:
        "Hello. I am the GNDEC campus assistant. Ask me about admissions, branches, hostel, exams, placements or the AI subject.",
    },
    {
      name: "thanks",
      pattern: /\b(thanks|thank you|thx|tq|great|nice|helpful)\b/,
      answer: "You are welcome. Ask another campus question whenever you need.",
    },
    {
      name: "goodbye",
      pattern: /\b(bye|goodbye|see you|exit|quit)\b/,
      answer: "Goodbye. Good luck with your semester.",
    },
    {
      name: "identity",
      pattern: /\b(who are you|who r u|who ru|who r you|what are you|your name|are you a bot|are you human)\b/,
      answer:
        "I am a rule based campus assistant made for GNDEC Bidar. I match your question with 25 trained campus questions using pattern matching, tokenizing, stemming, TF-IDF cosine similarity, Jaccard similarity and edit distance. I am not a large language model.",
    },
    {
      name: "help",
      pattern: /^(help|help me|need help|can you help|what can you do|what can i ask|how do you work|which topics|what topics)\b/,
      answer:
        "Ask about the college, admissions, documents, courses, fees, CSE, the AI subject, library, hostel, canteen, labs, Wi-Fi, placements, internships, exams, results, attendance, scholarships, buses, sports, clubs, contact, accreditation or grievance cells. You can phrase the question any way you like.",
    },
  ];

  const EXPORTS = { COLLEGE, KB, RULES };
  if (typeof module !== "undefined" && module.exports) module.exports = EXPORTS;
  else global.CampusKB = EXPORTS;
})(typeof window !== "undefined" ? window : globalThis);
