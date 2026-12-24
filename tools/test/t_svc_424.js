/* Service 4.24.0 / CRM 6.9.1183 - cash given to accounts (cmp:cash), the place on a complaint, the report */
var H = require("./harness.js");
var low = function (s) { return String(s == null ? "" : s).trim().toLowerCase(); }, J = function (x) { try { return JSON.parse(x || "{}"); } catch (e) { return {}; } };
var A = [], n = 0, row = function (act, who, tgt, d) { n++; A.push({ id: "R" + n, createdAt: "2026-12-2" + (n < 10 ? 3 : 4) + "T05:" + ("0" + n).slice(-2) + ":00.000Z", actor: who, action: act, target: tgt, detail: JSON.stringify(d) }); };
row("cmp:move", "Eng One", "T1", { to: "Resolved", charge: 900, collected: 900, mode: "Cash", outcome: "Repaired" });
row("cmp:move", "Eng One", "T2", { to: "Resolved", charge: 600, collected: 600, mode: "UPI" });
row("cmp:cash", "Eng One", "Eng One", { k: "G1", amt: 500, date: "2026-12-23", st: "given", note: "to Office" });
var ctx = function () { return { S: { user: "Eng One", data: { audit: A } }, lower: low, dkey: low, tkJ: J, cmpJ: J, today: function () { return "2026-12-24"; }, localDay: function (v) { return String(v).slice(0, 10); },
  sv2Tickets: function () { return [{ id: "T1", client: "Ram", eng: "Eng One" }, { id: "T2", client: "Shyam", eng: "Eng One" }]; }, sv2Bucket: function () { return "done"; }, money: function (x) { return "Rs" + x; }, ymdLocal: function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); } }; };
var L = H.lift("service", ["svCashRows", "svGiven", "svDeposits", "svCashInHand", "svRepFrom", "svRep", "svMapOk"], ctx(), []);
var c = L.svCashInHand("Eng One"); H.eq("given is waiting, still on his name", [c.cash, c.dep, c.wait, c.hand].join(), "900,0,500,900");
row("cmp:cash", "Eng One", "Eng One", { k: "G1", amt: 500, st: "ok" });
H.eq("his own OK counts for nothing", L.svCashInHand("Eng One").hand, 900);
row("cmp:cash", "Office", "Eng One", { k: "G1", amt: 500, st: "ok" });
H.eq("accounts press Received: it comes down", L.svCashInHand("Eng One").hand, 400);
row("cmp:cash", "Eng One", "Eng One", { k: "G1", amt: 0, st: "removed" });
H.eq("he cannot undo it afterwards", L.svCashInHand("Eng One").hand, 400);
row("cmp:cash", "Eng One", "Eng One", { k: "G2", amt: 300, st: "given" }); row("cmp:cash", "Office", "Eng One", { k: "G2", amt: 300, st: "no" });
H.eq("Not received: back on his name", L.svCashInHand("Eng One").hand + "|" + L.svCashInHand("Eng One").wait, "400|0");
row("svc:deposit", "Office", "Eng One", { k: "D1", amt: 100 }); H.eq("an old svc:deposit still counts", L.svCashInHand("Eng One").hand, 300);
row("svc:deposit", "Office", "Eng One", { k: "D1", removed: 1 }); H.eq("...and set aside, does not", L.svCashInHand("Eng One").hand, 400);
var C = H.lift("team", ["svcGiven", "svcDeposits", "cmpMapUrl"], ctx(), []);
H.eq("the CRM reads the same rows the same way", C.svcDeposits("Eng One").map(function (r) { return r.amt; }).join() + "|" + C.svcGiven("Eng One").map(function (r) { return r.st; }).sort().join(), "500|no,ok");
var R = L.svRep("Eng One", "month"); H.eq("the report: jobs, cash, UPI, given", [R.done, R.cash, R.upi, R.given].join(), "2,900,600,500");
H.eq("a week starts on Monday", L.svRepFrom("week"), "2026-12-21");
H.eq("a map link is taken out of a pasted message", L.svMapOk("my home https://maps.app.goo.gl/AbC12 ok"), "https://maps.app.goo.gl/AbC12");
H.eq("anything else is not a link", L.svMapOk("javascript:alert(1)") + L.svMapOk("https://evil.example/maps") + C.cmpMapUrl({ map: "https://evil.example/google.com/maps" }), "");
H.done();
