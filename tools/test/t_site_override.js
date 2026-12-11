/* 6.9.1104 - his words: "make provision if we have to change preset for a particular site, however show warning sign for every
   preset change for every client". The real incRate / execRateFor / incOvr, lifted; the card and the rows stubbed. */
var H = require("./harness.js");
var src = H.read("team");
var body = "var INC_RULE_FROM = \"2026-12-15\", INC_PLUMB_MAX = 5;\nfunction incPartnerSet() { return null; }\nfunction incKey(s) { return String(s == null ? \"\" : s).toUpperCase().replace(/[^A-Z0-9]/g, \"\"); }\n" + ["incOvr", "incZeroBrand", "incRuleCap", "incRate", "incRate0", "execRateFor"].map(function (n) { return H.fnOf(src, n); }).join("\n");
var rows = { "Swasthik Ar|SANITAAR": { notes: JSON.stringify({ o_plumber: 4 }) }, "Other|SANITAAR": { notes: "" } };
var lib = new Function("discRow", "incMap", "incCardRate", "incCardLive", "incDayOf", body + "\nreturn { incOvr: incOvr, incRate: incRate, execRateFor: execRateFor };")(
  function (c, b) { return rows[c + "|" + b] || null; },
  function (d) { try { return JSON.parse(d.notes || "{}"); } catch (e) { return {}; } },
  function (c, b, role) { return { plumber: 5, architect: 3, exec: 1 }[role] || 0; },
  function () { return true; }, function (x) { return x; });
H.ok("the site override pays on that client", lib.incRate("Swasthik Ar", "SANITAAR", "plumber") === 4);
H.ok("other roles on that client stay on the card", lib.incRate("Swasthik Ar", "SANITAAR", "architect") === 3 && lib.execRateFor("Swasthik Ar", "SANITAAR") === 1);
H.ok("every other client stays on the card", lib.incRate("Other", "SANITAAR", "plumber") === 5);
var s2 = src.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("a warning sheet names every change before anything is saved", /title: "&#9888; Change the preset for this site\?"/.test(s2) && /if \(!admOvr\.length\) \{ admAsk\(\); return; \}/.test(s2));
H.ok("the card's own figure typed back removes the override", /if \(n === Number\(pre\)\) \{ if \(had !== null\) \{ delete notes\["o_" \+ role\]/.test(s2));
H.ok("red warning box on the cell, strip on the client, list on Incentives", /border:2px solid #dc2626/.test(s2) && /Preset changed for this site \(/.test(s2) && /Sites with a changed preset \(/.test(s2));
H.ok("every change is written to the audit", /action: "inc:site-override"/.test(s2));
H.done();
