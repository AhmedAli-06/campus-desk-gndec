/* nlp.js
 * Text algorithms used by the Campus Assistant. Every function here maps
 * to a topic in the AI / NLP part of the syllabus:
 *   1. Pattern matching with regular expressions
 *   2. Tokenization and stop word removal
 *   3. Stemming (Porter style suffix stripping, simplified)
 *   4. Bag of words and TF-IDF vectors
 *   5. Cosine similarity
 *   6. Jaccard similarity on sets
 *   7. Levenshtein edit distance (fuzzy matching for spelling mistakes)
 */
(function (global) {
  "use strict";

  /* Words that carry no topic, removed before matching. */
  const STOPWORDS = new Set(
    (
      "a an the is are was were be been being am do does did done of to in on at by for with from " +
      "and or not no yes i me my mine we our us you your yours it its this that these those there here " +
      "can could should would will shall may might must have has had having what which who whom whose " +
      "when where why how tell give show please about any some if then than so such as also just very " +
      "much more most own same too only get got want need know i'm im it's its you're whats whats"
    ).split(/\s+/)
  );

  /* Lowercase, drop punctuation, keep letters, digits and spaces. */
  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* Tokenization + stop word removal. */
  function tokenize(text) {
    const norm = normalize(text);
    if (!norm) return [];
    return norm
      .split(" ")
      .filter((w) => w.length > 1 && !STOPWORDS.has(w));
  }

  /* Simplified Porter stemmer: plurals, -ing, -ed, -ly.
   * Good enough for matching "fees" / "fee" and "placed" / "placing". */
  function stem(word) {
    let w = word;
    if (w.length < 4) return w;

    if (/ies$/.test(w)) w = w.slice(0, -3) + "y";
    else if (/(ches|shes|sses|xes)$/.test(w)) w = w.slice(0, -2);
    else if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);

    w = w.replace(/(ingly|edly)$/, "").replace(/(ing|ed)$/, "");
    if (w.length > 5 && /ly$/.test(w)) w = w.slice(0, -2);
    return w;
  }

  function stems(tokens) {
    return tokens.map(stem);
  }

  /* Build the full analysis of a user sentence for the trace panel. */
  function analyze(text) {
    const tokens = tokenize(text);
    const st = stems(tokens);
    return {
      norm: normalize(text),
      tokens: tokens,
      stems: st,
      stemSet: new Set(st),
    };
  }

  /* Levenshtein edit distance: number of insert / delete / replace steps. */
  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = new Array(b.length + 1);
    let curr = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      curr[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      const swap = prev;
      prev = curr;
      curr = swap;
    }
    return prev[b.length];
  }

  /* 1.0 when the strings are equal, 0.0 when they share nothing. */
  function stringSimilarity(a, b) {
    if (!a || !b) return 0;
    const max = Math.max(a.length, b.length);
    return 1 - levenshtein(a, b) / max;
  }

  function jaccard(setA, setB) {
    if (!setA.size || !setB.size) return 0;
    let inter = 0;
    setA.forEach((x) => {
      if (setB.has(x)) inter++;
    });
    return inter / (setA.size + setB.size - inter);
  }

  /* Inverse document frequency over the training sentences. */
  function buildIdf(documents) {
    const df = new Map();
    documents.forEach((doc) => {
      new Set(doc).forEach((term) => df.set(term, (df.get(term) || 0) + 1));
    });
    const idf = new Map();
    const N = documents.length || 1;
    df.forEach((count, term) => idf.set(term, Math.log((N + 1) / (count + 1)) + 1));
    return idf;
  }

  /* TF-IDF vector. TF = count / length, weight = TF * IDF. */
  function vectorize(stemList, idf) {
    const tf = new Map();
    stemList.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    const vec = new Map();
    const len = stemList.length || 1;
    tf.forEach((count, term) => {
      vec.set(term, (count / len) * (idf.get(term) || 1));
    });
    return vec;
  }

  /* Cosine similarity between two sparse vectors. */
  function cosine(a, b) {
    if (!a.size || !b.size) return 0;
    let dot = 0;
    let na = 0;
    let nb = 0;
    a.forEach((weight, term) => {
      na += weight * weight;
      if (b.has(term)) dot += weight * b.get(term);
    });
    b.forEach((weight) => {
      nb += weight * weight;
    });
    if (!na || !nb) return 0;
    return dot / (Math.sqrt(na) * Math.sqrt(nb));
  }

  const NLP = {
    STOPWORDS,
    normalize,
    tokenize,
    stem,
    stems,
    analyze,
    levenshtein,
    stringSimilarity,
    jaccard,
    buildIdf,
    vectorize,
    cosine,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = NLP;
  else global.NLP = NLP;
})(typeof window !== "undefined" ? window : globalThis);
