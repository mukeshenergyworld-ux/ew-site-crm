/* CRM 6.9.1086 - his words: "show in pdf for all employees also include in crm as pdf and excel to download any time, any
   changes made will reflect in that". The plan is built from the live settings at the moment of the click. */
var H = require("./harness.js");
var src = H.read("team").replace(/\/\*[\s\S]*?\*\//g, " ");
var d = H.fnOf(src, "xpPlanData");
H.ok("the periods are read from XP_RULES", /XP_RULES\.map/.test(d));
H.ok("each salary from xpPay for that period", /xpPay\(u\.name, p\.from\)/.test(d));
H.ok("brand limits from xpTb (the Target brands editor)", /xpTb\(td\)/.test(d));
H.ok("slab rates, quarter rates, cap and payment speed from their settings", /XP_PCT/.test(d) && /XP_QPCT/.test(d) && /XP_CAP/.test(d) && /XPS_SLABS/.test(d) && /XPS_LATE/.test(d));
H.ok("the card has The plan (PDF) and The plan (Excel)", /data-act="xp-plan-pdf"/.test(src) && /data-act="xp-plan-xlsx"/.test(src));
H.ok("both are admin only", /act === "xp-plan-pdf"\) \{ if \(!roleIs\("admin"\)\) return;/.test(src) && /act === "xp-plan-xlsx"\) \{\s*if \(!roleIs\("admin"\)\) return;/.test(src));
H.ok("the Excel has Plan, Targets, Brands, Payment speed and Rules", /name: "Plan"[\s\S]*name: "Targets"[\s\S]*name: "Brands"[\s\S]*name: "Payment speed"[\s\S]*name: "Rules"/.test(H.fnOf(src, "xpPlanXlsx")));
H.done();
