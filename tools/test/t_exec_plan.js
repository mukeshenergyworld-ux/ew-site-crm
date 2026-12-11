/* CRM 6.9.1127 - an executive's own plan, saved by the owner (audit hr:xplan). Real functions, made-up figures. */
var H = require("./harness.js"), T = H.read("team");
var plan = { exec: "Exec One", from: "2026-11", gst: [600000, 800000, 1000000], pct: [0.25, 0.5, 1], cap: 20000, allow: 1000, paid: [["2026-11", 15000], ["2027-04", 16000]], arrears: { "2027-04": 500, "2027-05": 500 } };
var audit = [{ action: "hr:xplan", target: "Exec One", createdAt: "2026-12-11T10:00:00Z", detail: JSON.stringify(plan) }];
var F = H.lift("team", ["xpExecPlans", "xpExecPlan", "xpExecPaid", "xplRead"], { S: { data: { audit: audit } }, incKey: function (s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); } }, ["_xplC"]);
var ep = F.xpExecPlan("Exec One", "2026-11");
H.ok("his plan applies from its from-month, not before", !!ep && !F.xpExecPlan("Exec One", "2026-10"));
H.ok("nobody else is on it", !F.xpExecPlan("Exec Two", "2026-12"));
H.ok("salary paid follows its months; the arrears are kept by month", F.xpExecPaid(ep, "2026-12", 9) === 15000 && F.xpExecPaid(ep, "2027-04", 9) === 16000 && ep.arrears["2027-05"] === 500);
audit.push({ action: "hr:xplan", target: "Exec One", createdAt: "2026-12-12T10:00:00Z", detail: JSON.stringify({ exec: "Exec One", from: "2027-01", gst: [1], pct: [0], off: 1 }) });
H.ok("Stop from a month: off from then, kept before", !F.xpExecPlan("Exec One", "2027-02") && !!F.xpExecPlan("Exec One", "2026-12"));
var net = 900000 / 1.18, sl = ep.gst.map(function (g) { return g / 1.18; }), k = -1; sl.forEach(function (sv, i) { if (net >= sv - 0.5) k = i; });
H.ok("slab decided on sales with GST, paid on sales before GST", k === 1 && Math.round(net * ep.pct[k] / 100) === 3814);
var m = H.fnOf(T, "xpMonth");
H.ok("xpMonth uses his ladder, rates and cap, and makes the month real", /slabs = ep \? ep\.gst\.map\(function \(g\) \{ return g \/ 1\.18; \}\)/.test(m) && /pct = ep \? ep\.pct : XP_PCT/.test(m) && /cap = ep \? ep\.cap : XP_CAP \* sal/.test(m) && /whatIf: false, trial: false/.test(m));
H.ok("the figures are not in the app file", !/XP_EXEC_PLANS/.test(T) && /action: "hr:xplan"/.test(T));
H.ok("only the owner opens and saves the editor", /if \(act === "xpl-open"\) \{ if \(!roleIs\("admin"\)\) return;/.test(T) && /if \(act === "xpl-save" \|\| act === "xpl-off"\) \{\s*if \(!roleIs\("admin"\)\) return;/.test(T));
H.ok("the statement and WhatsApp show the allowance and arrears", /Sales allowance - slab 1 reached \(paid at the quarter end\)/.test(T) && /Sales allowance: " \+ money\(x\.allow\)/.test(T));
H.done();
