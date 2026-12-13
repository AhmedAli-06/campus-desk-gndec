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
})();
