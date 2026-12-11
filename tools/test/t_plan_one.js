/* CRM 6.9.1096 - one executive's own plan document: every section his words asked for, read from the CRM. */
var H = require("./harness.js");
var s = H.read("team"), f = H.fnOf(s, "xpPlanForPdf").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("slabs as per his salary, in rupees, with the incentive at each", /Your monthly targets and incentive/.test(f) && /e\.slabs\.map/.test(f) && /Incentive at the target/.test(f));
H.ok("brands that count and up to what discount", /Brands that count towards your target/.test(f) && /"up to " \+ a\.upto \+ "%"/.test(f));
H.ok("brands outside the target and their incentive", /Brands outside the target/.test(f) && /D\.sep\.map/.test(f) && /No incentive: /.test(f));
H.ok("material return settlement", /Material returns - how they are settled/.test(f) && /RECEIVED back in the godown/.test(f));
H.ok("late payment, payment terms, acknowledgement", /sect\("Client payment"\)/.test(f) && !/nothing extra|no incentive for payment speed/i.test(f) && /When the incentive is paid/.test(f) && /Acknowledgement/.test(f));
H.ok("a button per executive, owner only", /data-act="xp-plan-one"/.test(s) && /act === "xp-plan-one"\) \{   \/\* 6\.9\.1096 \*\/\s*if \(!roleIs\("admin"\)\) return;/.test(s));
H.ok("6.9.1098 plan: in force from Dec (no trial), 30/40/50/60/80, slab 5 at 2%, cap 1.6, no quarter", /\{ from: "2026-12", mult: \[30, 40, 50, 60, 80\], qmult: \[\], grace: 2 \}/.test(s) && !/trial: true, mult/.test(s) && /var XP_PCT = \[0\.25, 0\.5, 0\.75, 1, 2\], XP_QPCT = \[0\.25, 0\.5\], XP_CAP = 1\.6/.test(s));
H.ok("worked examples as a table", /table\(\[\{ h: "#", w: 8, b: 1 \}, \{ h: "What happens"/.test(f));
H.done();
