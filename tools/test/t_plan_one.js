/* CRM 6.9.1096 - one executive's own plan document: every section his words asked for, read from the CRM. */
var H = require("./harness.js");
var s = H.read("team"), f = H.fnOf(s, "xpPlanForPdf").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("slabs as per his salary, in rupees, with the incentive at each", /Your monthly targets and incentive/.test(f) && /e\.slabs\.map/.test(f) && /Incentive at the target/.test(f));
H.ok("brands that count and up to what discount", /Brands that count towards your target/.test(f) && /"up to " \+ a\.upto \+ "%"/.test(f));
H.ok("brands outside the target and their incentive", /Brands outside the target/.test(f) && /D\.sep\.map/.test(f) && /No incentive: /.test(f));
H.ok("material return settlement", /Material returns - how they are settled/.test(f) && /RECEIVED back in the godown/.test(f));
H.ok("payment speed, payment terms, acknowledgement", /Payment speed - collection bonus/.test(f) && /When the incentive is paid/.test(f) && /Acknowledgement/.test(f));
H.ok("a button per executive, owner only", /data-act="xp-plan-one"/.test(s) && /act === "xp-plan-one"\) \{   \/\* 6\.9\.1096 \*\/\s*if \(!roleIs\("admin"\)\) return;/.test(s));
H.done();
