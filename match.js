/* match.js
 * Answer engine. Pattern rules first, then a weighted similarity match:
 *   score = 0.42*TF-IDF cosine + 0.18*Jaccard + 0.20*keyword + 0.20*fuzzy
 * Below the threshold the bot says it does not know and offers topics.
 */
(function (global) {
  "use strict";

  const KB = global.CampusKB || require("./knowledge-base.js");
  const NLP = global.NLP || require("./nlp.js");

  const THRESHOLD = 0.34;
  const WEIGHTS = { cosine: 0.42, jaccard: 0.18, keyword: 0.2, fuzzy: 0.2 };

  /* Build training vectors once at load time. */
  const entries = KB.KB.map((entry) => {
    const docs = [entry.question].concat(entry.variants || []).map((q) => NLP.stems(NLP.tokenize(q)));
    return Object.assign({}, entry, {
      docs: docs,
      docSets: docs.map((d) => new Set(d)),
      vocab: Array.from(new Set(docs.reduce((all, d) => all.concat(d), []))),
      keyStems: Array.from(new Set((entry.keywords || []).reduce((all, k) => all.concat(NLP.stems(NLP.tokenize(k))), []))),
    });
  });

  const idf = NLP.buildIdf(entries.reduce((all, e) => all.concat(e.docs), []));
  entries.forEach((e) => {
    e.vectors = e.docs.map((d) => NLP.vectorize(d, idf));
  });

  /* Known vocabulary for spelling correction by edit distance. */
  const VOCAB = Array.from(
    new Set(entries.reduce((all, e) => all.concat(e.vocab, e.keyStems), []))
  );

  /* Fix typos: a word that is not in the vocabulary takes the closest
   * vocabulary word when the edit distance similarity is at least 0.84. */
  function correctSpelling(stemList) {
    const fixes = [];
    const fixed = stemList.map(function (term) {
      if (VOCAB.indexOf(term) !== -1) return term;
      let best = null;
      let bestScore = 0;
      for (const candidate of VOCAB) {
        if (Math.abs(candidate.length - term.length) > 3) continue;
        const s = NLP.stringSimilarity(term, candidate);
        if (s > bestScore) {
          bestScore = s;
          best = candidate;
        }
      }
      if (best && bestScore >= 0.84) {
        fixes.push({ from: term, to: best });
        return best;
      }
      return term;
    });
    return { stems: fixed, fixes: fixes };
  }

  function scoreEntry(a, entry) {
    const qvec = NLP.vectorize(a.stems, idf);
    const cosine = Math.max.apply(null, entry.vectors.map((v) => NLP.cosine(qvec, v)));
    const jaccard = Math.max.apply(null, entry.docSets.map((s) => NLP.jaccard(a.stemSet, s)));

    let hits = 0;
    entry.keyStems.forEach((k) => {
      if (a.stemSet.has(k)) hits++;
      else if (a.stems.some((t) => t.length > 3 && NLP.stringSimilarity(t, k) >= 0.86)) hits++;
    });
    const keyword = Math.min(1, hits / Math.min(3, entry.keyStems.length || 1));

    let fuzzy = 0;
    if (a.stems.length && entry.vocab.length) {
      a.stems.forEach((t) => {
        let best = 0;
        entry.vocab.forEach((v) => {
          const s = NLP.stringSimilarity(t, v);
          if (s > best) best = s;
        });
        fuzzy += best;
      });
      fuzzy /= a.stems.length;
    }

    const total =
      WEIGHTS.cosine * cosine + WEIGHTS.jaccard * jaccard + WEIGHTS.keyword * keyword + WEIGHTS.fuzzy * fuzzy;

    return {
      id: entry.id,
      topic: entry.topic,
      cosine: cosine,
      jaccard: jaccard,
      keyword: keyword,
      fuzzy: fuzzy,
      total: Math.min(1, total),
    };
  }

  function fallbackReply(topics) {
    const list = topics.map((t) => t.topic).join(", ");
    return {
      type: "fallback",
      score: 0,
      topic: "No match",
      answer:
        "I could not match that with my 25 campus answers. Try a question about " +
        list +
        ". You can also ask about the AI subject, hostel, exams or placements.",
      suggestions: topics.map((t) => t.id),
    };
  }

  /* Main entry point. Returns the answer plus everything for the trace panel. */
  function ask(text) {
    const a = NLP.analyze(text);

    for (const rule of KB.RULES) {
      if (rule.pattern.test(a.norm)) {
        return {
          type: "rule",
          rule: rule.name,
          topic: "Pattern rule · " + rule.name,
          answer: rule.answer,
          score: 1,
          analysis: a,
          candidates: [],
        };
      }
    }

    if (!a.stems.length) {
      return {
        type: "fallback",
        topic: "No match",
        answer: "Please type a full question, for example: what are the hostel facilities?",
        score: 0,
        analysis: a,
        candidates: [],
      };
    }

    const fix = correctSpelling(a.stems);
    const m = { stems: fix.stems, stemSet: new Set(fix.stems) };
    a.corrections = fix.fixes;

    const candidates = entries
      .map((e) => scoreEntry(m, e))
      .sort((x, y) => y.total - x.total)
      .slice(0, 4);

    const best = candidates[0];
    const entry = entries.find((e) => e.id === best.id);

    if (best.total < THRESHOLD) {
      const near = candidates.filter((c) => c.total > 0.25).slice(0, 3);
      const topics = near.length
        ? near
        : [
            { id: "about", topic: "About the college" },
            { id: "courses", topic: "Courses offered" },
            { id: "contact", topic: "Contact details" },
          ];
      return Object.assign(fallbackReply(topics), {
        analysis: a,
        candidates: candidates,
        score: best.total,
      });
    }

    return {
      type: "kb",
      id: entry.id,
      topic: entry.topic,
      answer: entry.answer,
      score: best.total,
      analysis: a,
      candidates: candidates,
    };
  }

  const Engine = { ask, THRESHOLD, WEIGHTS, entries, idf, correctSpelling };
  if (typeof module !== "undefined" && module.exports) module.exports = Engine;
  else global.CampusEngine = Engine;
})(typeof window !== "undefined" ? window : globalThis);
