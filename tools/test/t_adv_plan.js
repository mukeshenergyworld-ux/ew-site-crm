/* CRM 6.9.1094 - advance recovery: changed from a month by the owner or accounts; cut <-> months work each other out. */
var H = require("./harness.js");
var S = { data: { audit: [] } };
function row(action, d, at) { S.data.audit.push({ action: action, createdAt: at, detail: JSON.stringify(d) }); }
var C = H.lift("team", ["hrRows", "hrLatest", "hrAdvs", "hrAdvPlan", "hrAdvState", "hrAdvMonths", "hrAdvPer", "hrAddMonths", "hrAdvEnd", "hrAdvSay"],
  { S: S, money: function (n) { return "Rs " + Number(n).toLocaleString("en-IN"); }, fullMonth: function (m) { return m; } }, []);
row("hr:adv", { aid: "A1", eid: "E1", date: "2026-10-05", amount: 50000, perMonth: 10000 }, "2026-10-05T10:00:00Z");
row("hr:pay", { pid: "E1|2026-10", eid: "E1", month: "2026-10", advCut: 10000 }, "2026-10-31T10:00:00Z");
row("hr:pay", { pid: "E1|2026-11", eid: "E1", month: "2026-11", advCut: 10000 }, "2026-11-30T10:00:00Z");
var a = C.hrAdvState("E1", "2026-12");
H.ok("before: 30,000 owed, 10,000 a month", a.owed === 30000 && a.plan === 10000);
row("hr:advplan", { eid: "E1", from: "2026-12", perMonth: 7000 }, "2026-12-06T10:00:00Z");
H.ok("he asks for 7,000 from December: the plan is 7,000 from December", C.hrAdvState("E1", "2026-12").plan === 7000 && C.hrAdvState("E1", "2026-12").planFrom === "2026-12");
H.ok("November (already saved) is untouched", C.hrAdvState("E1", "2026-11").plan === 10000);
H.ok("the duration works itself out: 30,000 at 7,000 = 5 months", C.hrAdvMonths(30000, 7000) === 5 && C.hrAdvEnd("2026-12", 5) === "2027-04");
H.ok("and the other way: 30,000 in 4 months = 7,500", C.hrAdvPer(30000, 4) === 7500);
H.ok("said plainly, with the smaller last cut", /Rs 7,000 a month for 5 months \(2026-12 to 2027-04\), the last one Rs 2,000/.test(C.hrAdvSay(30000, 7000, "2026-12")));
row("hr:adv", { aid: "A1", eid: "E1", date: "2026-10-05", amount: 40000, perMonth: 10000 }, "2026-12-06T11:00:00Z");
H.ok("an advance edited keeps one row (newest wins): 20,000 owed", C.hrAdvState("E1", "2026-12").owed === 20000 && C.hrAdvs("E1").length === 1);
row("hr:advplan", { eid: "E1", from: "2027-01", perMonth: 0 }, "2026-12-06T12:00:00Z");
H.ok("0 from January: nothing cut from then, December still 7,000", C.hrAdvState("E1", "2027-01").plan === 0 && C.hrAdvState("E1", "2026-12").plan === 7000);
var s = H.read("team");
H.ok("the buttons are for the owner AND accounts (inside hrDoAct, not admin-only)", /data-act="hr-adv-edit"/.test(s) && /data-act="hr-rplan"/.test(s) && !/roleIs\("admin"\) \? ' <button class="btn sm ghost" style="min-height:44px;padding:0 8px" data-act="hr-adv-edit"/.test(s));
H.done();
