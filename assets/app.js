(function () {
  "use strict";
  var LEAD = "https://clients.eyetoad.com/lead/send.php";
  var city = window.WTCity, logic = window.WTLogic, shown = Date.now(), answers = null, result = null;
  var $ = function (id) { return document.getElementById(id); };
  var tool = $("tool-form"), out = $("result"), lead = $("lead-form"), status = $("lead-status");
  var KEYS = ["who", "mobility", "others", "current", "door", "space", "floor", "heater", "tenure", "veteran", "medicaid"];

  function el(tag, text, cls) { var n = document.createElement(tag); if (text) { n.textContent = text; } if (cls) { n.className = cls; } return n; }
  function list(items) { var u = el("ul"); items.forEach(function (t) { u.appendChild(el("li", t)); }); return u; }

  function local(a) {
    var picks = [["permit", city.permit]];
    if (a.veteran === "yes") { picks.push(["va", city.veteran]); }
    if (a.medicaid === "yes") { picks.push(["medicaid", city.medicaid]); }
    if (a.tenure === "rent" && city.rent) { picks.push(["permit", city.rent]); }
    if (city.water) { picks.push(["water", city.water]); }
    picks.push(["aging", city.aging]);
    return picks;
  }

  /* one question at a time */
  var show = function () {};
  if (tool && typeof tool.querySelectorAll === "function" && tool.querySelector('button[type="submit"]')) {
    var sets = Array.prototype.slice.call(tool.querySelectorAll("fieldset")), cur = 0;
    var submitBtn = tool.querySelector('button[type="submit"]');
    var prog = el("div", "", "prog"), ptxt = el("p", "", "prog-txt"), pbar = el("div", "", "prog-bar"), pfill = el("i");
    pbar.appendChild(pfill); prog.appendChild(ptxt); prog.appendChild(pbar); tool.insertBefore(prog, tool.firstChild);
    var row = el("div", "", "nav-row"), back = el("button", "Back", "btn plain"), next = el("button", "Next", "btn gold");
    back.type = "button"; next.type = "button"; row.appendChild(back); row.appendChild(next); tool.insertBefore(row, submitBtn);
    row.appendChild(submitBtn);
    function picked(i) { return !!sets[i].querySelector("input:checked"); }
    show = function (i, focus) {
      cur = i;
      sets.forEach(function (f, n) { f.hidden = n !== i; });
      var last = i === sets.length - 1;
      back.hidden = i === 0; next.hidden = last; submitBtn.hidden = !last;
      ptxt.textContent = "Question " + (i + 1) + " of " + sets.length;
      pfill.className = "w" + (i + (picked(i) ? 1 : 0));
      if (focus) { var f = sets[i].querySelector("input:checked") || sets[i].querySelector("input"); if (f) { f.focus({ preventScroll: true }); } }
    };
    back.addEventListener("click", function () { if (cur > 0) { show(cur - 1, true); } });
    next.addEventListener("click", function () { if (!picked(cur)) { sets[cur].querySelector("input").reportValidity(); return; } show(cur + 1, true); });
    tool.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.type === "radio" && e.detail > 0) { pfill.className = "w" + (cur + 1); if (cur < sets.length - 1) { setTimeout(function () { show(cur + 1, false); }, 220); } }
    });
    show(0, false);
  }

  if (tool) { tool.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!tool.reportValidity()) { return; }
    var fd = new FormData(tool);
    answers = {};
    KEYS.forEach(function (k) { answers[k] = String(fd.get(k) || ""); });
    result = logic.recommend(answers);
    out.textContent = "";
    out.appendChild(el("p", "Look at this first", "eyebrow"));
    out.appendChild(el("h2", result.name));
    out.appendChild(el("p", result.why));
    if (result.notes.length) { out.appendChild(el("h3", "Watch for")); out.appendChild(list(result.notes)); }
    out.appendChild(el("h3", "Measure these")); out.appendChild(list(result.measure));
    out.appendChild(el("h3", city.localHeading));
    var u = el("ul");
    local(answers).forEach(function (p) {
      var li = el("li", p[1] + " "), a = el("a", "Details and source");
      a.href = "#" + p[0]; li.appendChild(a); u.appendChild(li);
    });
    out.appendChild(u);
    var go = el("a", "Get a quote for " + city.name, "btn"); go.href = "#quote"; out.appendChild(go);
    var again = el("button", "Change my answers", "btn plain"); again.type = "button";
    again.addEventListener("click", function () { out.hidden = true; tool.hidden = false; show(0, true); });
    out.appendChild(document.createTextNode(" ")); out.appendChild(again);
    tool.hidden = true;
    out.hidden = false;
    out.focus();
  }); }

  function fail() {
    status.className = "status bad";
    status.textContent = "Your request did not send. ";
    var t = el("a", "Call 1-888-779-2284"); t.href = "tel:+18887792284";
    var m = el("a", "email sales@agingsafelybaths.com"); m.href = "mailto:sales@agingsafelybaths.com?subject=" + encodeURIComponent("Walk-in tub quote - " + city.name);
    status.appendChild(t); status.appendChild(document.createTextNode(" or ")); status.appendChild(m); status.appendChild(document.createTextNode("."));
  }

  lead.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!lead.reportValidity()) { return; }
    var fd = new FormData(lead), btn = lead.querySelector("button");
    var honey = String(fd.get("_honey") || "").trim();
    function done() {
      lead.hidden = true;
      status.className = "status good";
      status.textContent = "Thank you. We received your request and will contact you about it.";
    }
    if (honey) { done(); return; }
    fd.set("site", location.hostname.replace(/^www\./, ""));
    fd.set("page", location.pathname.slice(0, 300));
    fd.set("_t", String(shown));
    fd.set("_subject", "Walk-in tub quote request - " + city.name);
    fd.set("lead_device", window.innerWidth < 760 ? "phone" : "desktop");
    if (answers) {
      KEYS.forEach(function (k) { if (answers[k]) { fd.set("tool_" + k, answers[k]); } });
      fd.set("tool_result", result.name);
    } else { fd.set("tool_result", "Tool not used"); }
    btn.disabled = true;
    status.className = "status";
    status.textContent = "Sending...";
    fetch(LEAD, { method: "POST", body: fd, headers: { "Accept": "application/json" }, credentials: "omit", referrerPolicy: "strict-origin-when-cross-origin" })
      .then(function (r) { return r.json().then(function (j) { if (r.ok && j && j.ok) { done(); } else { throw new Error("not ok"); } }); })
      .catch(function () { btn.disabled = false; fail(); });
  });
})();
