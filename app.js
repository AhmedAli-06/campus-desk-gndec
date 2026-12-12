/* app.js — chat UI and match trace for the Campus Assistant. */
(function () {
  "use strict";

  const engine = window.CampusEngine;
  const log = document.getElementById("log");
  const form = document.getElementById("composer");
  const input = document.getElementById("input");
  const traceBody = document.getElementById("traceBody");
  const clearBtn = document.getElementById("clearBtn");
  const introMarkup = log.innerHTML;
  let busy = false;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function messageNode(role, text) {
    const msg = el("div", "msg " + role);
    msg.appendChild(el("p", "who", role === "user" ? "You" : "GNDEC assistant"));
    String(text)
      .split("\n")
      .filter((line) => line.trim())
      .forEach((line) => msg.appendChild(el("p", "text", line.trim())));
    return msg;
  }

  function addMessage(role, text, note) {
    const msg = messageNode(role, text);
    if (note) msg.appendChild(el("p", "match-note", note));
    log.appendChild(msg);
    scrollDown();
    return msg;
  }

  function showTyping() {
    const msg = el("div", "msg bot");
    msg.appendChild(el("p", "who", "GNDEC assistant"));
    const dots = el("div", "typing");
    dots.appendChild(el("span"));
    dots.appendChild(el("span"));
    dots.appendChild(el("span"));
    msg.appendChild(dots);
    log.appendChild(msg);
    scrollDown();
    return msg;
  }

  function noteFor(result) {
    if (result.type === "rule") return "Pattern rule · " + result.rule;
    if (result.type === "kb") return result.topic + " · " + Math.round(result.score * 100) + "% match";
    return "No strong match · best " + Math.round(result.score * 100) + "%";
  }

  function traceSection(title) {
    const block = el("div", "trace-block");
    block.appendChild(el("p", "trace-label", title));
    return block;
  }

  function tokenList(label, words) {
    const block = traceSection(label);
    const wrap = el("div", "tokens");
    if (!words.length) wrap.appendChild(el("span", "token empty", "none"));
    words.forEach((w) => wrap.appendChild(el("span", "token", w)));
    block.appendChild(wrap);
    traceBody.appendChild(block);
  }

  function renderTrace(result) {
    traceBody.innerHTML = "";
    const analysis = result.analysis;

    if (result.type === "rule") {
      tokenList("Query tokens", analysis.tokens);
      tokenList("Stems", analysis.stems);
      const block = traceSection("Decision");
      block.appendChild(el("p", "decision no", "A regular expression rule matched first: " + result.rule + "."));
      traceBody.appendChild(block);
      return;
    }

    tokenList("Query tokens", analysis.tokens);
    tokenList("Stems", analysis.stems);
    if (analysis.corrections && analysis.corrections.length) {
      tokenList(
        "Spelling fixes",
        analysis.corrections.map((c) => c.from + " → " + c.to)
      );
    }

    if (result.candidates.length) {
      const block = traceSection("Candidate scores");
      result.candidates.forEach((c, i) => {
        const row = el("div", "score-row" + (i === 0 ? " top" : ""));
        row.appendChild(el("span", "score-name", c.topic));
        row.appendChild(el("span", "score-val", Math.round(c.total * 100) + "%"));
        const bar = el("div", "bar");
        const fill = el("span");
        fill.style.width = Math.max(2, Math.round(c.total * 100)) + "%";
        bar.appendChild(fill);
        row.appendChild(bar);
        block.appendChild(row);
      });
      traceBody.appendChild(block);
    }

    const weights = traceSection("Weighted score");
    weights.appendChild(
      el(
        "p",
        "mono-line",
        "cosine .42 + jaccard .18 + keyword .20 + edit .20"
      )
    );
    weights.appendChild(el("p", "mono-line", "accept when score >= " + engine.THRESHOLD));
    const decision =
      result.type === "kb"
        ? "Accepted: " + result.topic + "."
        : "Below threshold, so the bot asks for a clearer question.";
    weights.appendChild(el("p", "decision" + (result.type === "kb" ? "" : " no"), decision));
    traceBody.appendChild(weights);
  }

  function ask(text) {
    const question = text.trim();
    if (!question || busy) return;
    busy = true;
    log.classList.add("has-chat");
    addMessage("user", question);
    input.value = "";
    const typing = showTyping();

    window.setTimeout(function () {
      const result = engine.ask(question);
      typing.remove();
      addMessage("bot", result.answer, noteFor(result));
      renderTrace(result);
      busy = false;
      input.focus();
    }, 420);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    ask(input.value);
  });

  log.addEventListener("click", function (event) {
    const chip = event.target.closest(".chip");
    if (chip) ask(chip.dataset.q || chip.textContent);
  });

  clearBtn.addEventListener("click", function () {
    log.innerHTML = introMarkup;
    log.classList.remove("has-chat");
    traceBody.innerHTML =
      '<div class="trace-block"><p class="trace-label">Pipeline</p>' +
      '<ol class="pipeline"><li>Regex pattern rules</li><li>Tokenize, remove stop words</li>' +
      "<li>Stem the words</li><li>TF-IDF cosine + Jaccard</li><li>Keyword and edit distance</li>" +
      "<li>Compare with the threshold</li></ol></div>" +
      '<p class="trace-idle">Ask a question to see the tokens, the top matches and the score.</p>';
    input.focus();
  });
})();
