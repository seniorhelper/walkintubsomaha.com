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

  tool.addEventListener("submit", function (e) {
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
    out.hidden = false;
    out.focus();
  });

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
