# Campus Desk — GNDEC Bidar

A campus assistant chatbot for **Guru Nanak Dev Engineering College, Bidar**.
Built for the 5th semester VTU CSE **Artificial Intelligence** project.

The bot learns 25 campus questions. It still answers when you reword the question,
make a spelling mistake, or change the word order. It uses algorithms from the AI
syllabus, not a large language model.

## Run it

No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 3000
```

Then open `http://localhost:3000`.

Check the matching logic with Node:

```bash
node check-matching.js
```

Expected output:

```
33/33 queries matched the expected answer
unrelated question -> fallback 0.09
```

## What it knows

25 questions with answers, in `knowledge-base.js`:

| # | Topic | # | Topic |
|---|-------|---|-------|
| 1 | About the college | 14 | Placements |
| 2 | Location and address | 15 | Internships |
| 3 | Admissions | 16 | Exams and marks |
| 4 | Admission documents | 17 | Results and revaluation |
| 5 | Courses offered | 18 | Attendance |
| 6 | Fees | 19 | Scholarships |
| 7 | CSE department | 20 | Transport and buses |
| 8 | AI subject syllabus | 21 | Sports and games |
| 9 | Library | 22 | Clubs and fests |
| 10 | Hostel | 23 | Contact details |
| 11 | Canteen | 24 | Accreditation and affiliation |
| 12 | Computer center and labs | 25 | Anti-ragging and grievance |
| 13 | Campus Wi-Fi | | |

Each entry holds 4 to 6 reworded variants. The variants train the TF-IDF vectors,
so one answer covers many ways of asking. Greetings, thanks, goodbye, identity and
help use small pattern rules.

## How an answer is chosen

1. **Pattern rules.** Regular expressions catch greetings and small talk first.
2. **Normalize.** Lower case, remove punctuation, tokenize, drop stop words.
3. **Correct spelling.** Levenshtein distance against the knowledge base vocabulary
   (`libary` → `library`).
4. **Stem.** Strip plurals and suffixes (`fees` → `fee`).
5. **Score every entry.** Weighted score:

```
score = 0.42 × cosine(TF-IDF) + 0.18 × Jaccard + 0.20 × keyword overlap + 0.20 × edit distance
```

6. **Decide.** A score of 0.34 or more answers the question. A lower score asks for
   a clearer question and suggests topics.

Each answer shows its match line (topic and score) and a **Match details** section with
the tokens, stems, spelling fixes, top three scores and the threshold.

## AI syllabus mapping

| Syllabus idea | Where it is used | File |
|---|---|---|
| Pattern matching (regular expressions) | Greeting and small talk rules, text normalization | `knowledge-base.js`, `nlp.js` |
| NLP pipeline | Lower case, punctuation removal, tokenization | `nlp.js` |
| Stop word removal | Common words are dropped before matching | `nlp.js` |
| Stemming | Plural and suffix stripping (`fees` → `fee`) | `nlp.js` |
| Bag of words and TF-IDF | Question and variant vectors | `nlp.js`, `match.js` |
| Cosine similarity | Main similarity between your question and the training questions | `nlp.js` |
| Jaccard similarity | Shared word ratio between word sets | `nlp.js` |
| Levenshtein edit distance | Fuzzy matching for spelling mistakes | `nlp.js` |
| Threshold based classification | Score must pass 0.34, else ask again | `match.js` |
| Knowledge base and rule based expert system | The 25 question/answer pairs | `knowledge-base.js` |
| Explainable reasoning | Match details show tokens, scores and the decision | `app.js` |

## Add or change a question

Add an object to `KB` in `knowledge-base.js` with `id`, `topic`, `question`,
`variants`, `keywords` and `answer`. Add a test line to `check-matching.js` and run it.
The engine builds the vectors at page load, so there is no training step.

## Files

- `index.html` – page structure
- `styles.css` – design
- `knowledge-base.js` – 25 campus answers, variants, pattern rules
- `nlp.js` – tokenizer, stemmer, TF-IDF, cosine, Jaccard, Levenshtein
- `match.js` – scoring, threshold, fallback
- `app.js` – chat behaviour and match details
- `check-matching.js` – rephrasing and typo check

## Note on facts

Facts (address, phone, library counts, placement numbers, accreditation) come from
[gndecb.ac.in](https://gndecb.ac.in). Fees, timings and hostel charges are not published
as fixed values, so those answers send the student to the college office. Update the
answers when the college changes them.
