/* app.js — chat UI, suggestions and match details for the Campus Assistant. */
(function () {
  "use strict";

  const engine = window.CampusEngine;
  const log = document.getElementById("log");
  const form = document.getElementById("composer");
  const input = document.getElementById("input");
  const sugg = document.getElementById("sugg");
  const clearBtn = document.getElementById("clearBtn");
  const sendBtn = form.querySelector("button.send");
  const touch = window.matchMedia("(hover: none)").matches;
  let busy = false;

  /* Suggestions: four chips drawn from all 25 topics. The set changes on each
     visit and after each answer. Topics this user asks often come first.
     The counts live in this browser only (localStorage), so there is no server. */
  const POOL = window.CampusKB.KB.map(function (e) {
    return { id: e.id, q: e.question };
  });
  const FREQ_KEY = "campusDesk.freq.v1";
  const SHOWN = 4;
  const askedIds = {};
  let shownIds = {};

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  /* A tap must work on the first touch, even while the phone keyboard is open.
     pointerdown fires before the input loses focus, so nothing is swallowed. */
  function onTap(node, handler) {
    let last = 0;
    function run(event) {
      const now = Date.now();
      if (now - last < 350) return;
      last = now;
      handler(event);
    }
    node.addEventListener("pointerdown", function (event) {
      if (event.button > 0) return;
      event.preventDefault();
      run(event);
    });
    node.addEventListener("click", run);
  }

  function loadFreq() {
    try {
      return JSON.parse(window.localStorage.getItem(FREQ_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function bumpFreq(id) {
    const freq = loadFreq();
    freq[id] = (freq[id] || 0) + 1;
    try {
      window.localStorage.setItem(FREQ_KEY, JSON.stringify(freq));
    } catch (e) {
      /* Storage is off (private mode). Suggestions still rotate. */
    }
  }

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickSuggestions(count) {
    const freq = loadFreq();
    /* Prefer topics not asked yet in this visit; fall back to all topics. */
    const unused = POOL.filter(function (p) {
      return !askedIds[p.id];
    });
    const source = unused.length >= count ? unused : POOL;

    /* Up to two chips are the topics this user asks most. */
    const top = source
      .filter(function (p) {
        return (freq[p.id] || 0) > 0;
      })
      .sort(function (a, b) {
        return (freq[b.id] || 0) - (freq[a.id] || 0);
      })
      .slice(0, 2);
    const picked = top.slice();
    const rest = shuffle(
      source.filter(function (p) {
        return picked.indexOf(p) < 0;
      })
    );
    /* Chips that were not on screen last time come first. */
    rest.sort(function (a, b) {
      return (shownIds[a.id] ? 1 : 0) - (shownIds[b.id] ? 1 : 0);
    });
    while (picked.length < count && rest.length) picked.push(rest.shift());
    return shuffle(picked);
  }

  function renderSuggestions() {
    let picks = pickSuggestions(SHOWN);
    const lastKey = Object.keys(shownIds).sort().join(",");
    for (let tries = 0; tries < 8; tries++) {
      const key = picks
        .map(function (p) {
          return p.id;
        })
        .sort()
        .join(",");
      if (key !== lastKey) break;
      picks = pickSuggestions(SHOWN);
    }
    shownIds = {};
    sugg.innerHTML = "";
    picks.forEach(function (p) {
      const chip = el("button", "", p.q);
      chip.type = "button";
      chip.dataset.q = p.q;
      sugg.appendChild(chip);
      shownIds[p.id] = true;
    });
    sugg.scrollLeft = 0;
  }

  function bubble(role, text) {
    const msg = el("div", "msg " + role);
    msg.appendChild(el("div", "who", role === "me" ? "Me" : "Campus AI"));
    const bub = el("div", "bub");
    String(text)
      .split("\n")
      .filter((line) => line.trim())
      .forEach((line) => bub.appendChild(el("p", "", line.trim())));
    msg.appendChild(bub);
    return { msg: msg, bub: bub };
  }

  function noteFor(result) {
    if (result.type === "rule") return "Pattern rule · " + result.rule;
    if (result.type === "kb") return result.topic + " · " + Math.round(result.score * 100) + "% match";
    return "No strong match · best " + Math.round(result.score * 100) + "%";
  }

  function line(parent, label, value) {
    const row = el("div", "mini-row");
    row.appendChild(el("span", "", label));
    row.appendChild(el("span", "", value));
    parent.appendChild(row);
  }

  function addDetails(bub, result) {
    const details = el("details", "mini");
    details.appendChild(el("summary", "", "Match details"));
    const body = el("div", "mini-body");

    if (result.analysis) {
      line(body, "tokens", result.analysis.tokens.join(" ") || "none");
      line(body, "stems", result.analysis.stems.join(" ") || "none");
      if (result.analysis.corrections && result.analysis.corrections.length) {
        line(
          body,
          "spelling",
          result.analysis.corrections.map((c) => c.from + " → " + c.to).join(", ")
        );
      }
    }

    if (result.type === "kb" && result.candidates && result.candidates.length) {
      const top = result.candidates.slice(0, 3);
      top.forEach((c) => line(body, c.topic, Math.round(c.total * 100) + "%"));
    }

    line(body, "threshold", String(engine.THRESHOLD));
    details.appendChild(body);
    bub.appendChild(details);
  }

  function addAnswer(text, result) {
    const built = bubble("ai", text);
    built.bub.appendChild(el("span", "src", noteFor(result)));
    addDetails(built.bub, result);
    log.appendChild(built.msg);
    scrollDown();
  }

  function showTyping() {
    const built = bubble("ai", "");
    built.bub.innerHTML = "";
    const dots = el("div", "typing");
    dots.appendChild(el("span"));
    dots.appendChild(el("span"));
    dots.appendChild(el("span"));
    built.bub.appendChild(dots);
    log.appendChild(built.msg);
    scrollDown();
    return built.msg;
  }

  function ask(text) {
    const question = String(text || "").trim();
    if (!question || busy) return;
    busy = true;
    document.body.classList.add("chatting");
    input.value = "";

    const me = bubble("me", question);
    log.appendChild(me.msg);
    const typing = showTyping();

    /* Close the phone keyboard so the answer is not hidden behind it. */
    if (touch) input.blur();

    window.setTimeout(function () {
      const result = engine.ask(question);
      typing.remove();
      addAnswer(result.answer, result);
      if (result.type === "kb") {
        askedIds[result.id] = true;
        bumpFreq(result.id);
      }
      renderSuggestions();
      busy = false;
      /* Focus is not moved back to the input, so the keyboard does not reopen. */
    }, 420);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    ask(input.value);
  });

  onTap(sendBtn, function () {
    ask(input.value);
  });

  /* The suggestion row scrolls sideways on a phone. A chip sends only on a
     clean tap: a drag that moves the row, or a long press, does nothing. */
  let chipStart = null;
  let chipLast = 0;

  sugg.addEventListener(
    "pointerdown",
    function (event) {
      chipStart = event.target.closest("button[data-q]")
        ? { x: event.clientX, y: event.clientY, t: Date.now(), id: event.pointerId }
        : null;
    },
    { passive: true }
  );

  sugg.addEventListener("pointerup", function (event) {
    const start = chipStart;
    chipStart = null;
    if (!start || event.pointerId !== start.id) return;
    const moved = Math.abs(event.clientX - start.x) > 10 || Math.abs(event.clientY - start.y) > 10;
    if (moved || Date.now() - start.t > 700) return;
    const chip = event.target.closest("button[data-q]");
    if (!chip) return;
    chipLast = Date.now();
    ask(chip.dataset.q);
  });

  sugg.addEventListener("pointercancel", function () {
    chipStart = null;
  });

  /* Keyboard and mouse clicks, without a second send after a tap. */
  sugg.addEventListener("click", function (event) {
    if (Date.now() - chipLast < 500) return;
    const chip = event.target.closest("button[data-q]");
    if (chip) ask(chip.dataset.q);
  });

  onTap(clearBtn, function () {
    log.innerHTML = "";
    document.body.classList.remove("chatting");
    input.value = "";
    input.blur();
    renderSuggestions();
  });

  /* Phone keyboard: free up space while typing, and keep the last message in view. */
  if (touch) {
    input.addEventListener("focus", function () {
      document.body.classList.add("kb");
    });
    input.addEventListener("blur", function () {
      document.body.classList.remove("kb");
    });
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", function () {
      if (document.activeElement === input) scrollDown();
    });
  }

  renderSuggestions();
})();
