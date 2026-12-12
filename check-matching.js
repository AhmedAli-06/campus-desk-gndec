/* check-matching.js
 * Quick check that rephrased questions still reach the right answer.
 * Run: node check-matching.js
 */
const engine = require("./match.js");

const cases = [
  // exact training questions
  ["Tell me about GNDEC Bidar", "about"],
  ["What is the fee structure", "fees"],
  ["Tell me about the library", "library"],
  // reworded, different wording and order
  ["can you explain the fee details of the college", "fees"],
  ["i want to know the college address", "location"],
  ["which subjects come under artificial intelligence", "ai-syllabus"],
  ["what is the minimum attendance needed to write exams", "attendance"],
  ["give me info about hostel rooms and mess", "hostel"],
  ["where can i find the semester results", "results"],
  ["how many companies came for placement last year", "placements"],
  ["do you have a bus from the city", "transport"],
  ["is the college naac accredited", "accreditation"],
  ["who do i contact to complain about ragging", "anti-ragging"],
  ["college phone number and email id please", "contact"],
  ["how can i get a scholarship for my fees", "scholarships"],
  ["what is the admission procedure after puc", "admissions"],
  ["which documents do i need to bring for admission", "admission-documents"],
  ["tell me about the computer science branch", "cse"],
  ["what is there to eat on campus", "canteen"],
  ["how many systems are there in the computer lab", "computer-lab"],
  ["is there internet in the hostel", "wifi"],
  ["internship help from the college", "internships"],
  ["sports ground and gym facilities", "sports"],
  ["college fest and coding club", "clubs"],
  ["how do i check my vtu marks", "results"],
  // typos and casual formatting
  ["hostel fees???", "hostel"],
  ["wat is the libery timing", "library"],
  ["PLACEMENT DETAILS", "placements"],
  ["scholership infomation", "scholarships"],
  ["admisn process", "admissions"],
  ["who r u", "rule:identity"],
  ["hello there", "rule:greeting"],
  ["thanks a lot", "rule:thanks"],
];

let pass = 0;
const misses = [];

for (const [query, expected] of cases) {
  const result = engine.ask(query);
  const got = result.type === "rule" ? "rule:" + result.rule : result.type === "kb" ? result.id : "fallback";
  if (got === expected) pass++;
  else misses.push({ query, expected, got, score: result.score.toFixed(2) });
}

console.log(pass + "/" + cases.length + " queries matched the expected answer");
if (misses.length) {
  console.table(misses);
}

/* Sanity check on a question the bot must not answer. */
const nonsense = engine.ask("what is the boiling point of mercury");
console.log("unrelated question ->", nonsense.type, nonsense.score.toFixed(2));

process.exit(misses.length ? 1 : 0);
