/* 6.9.1221 / 1.219.0 - a hard approval only when money OLDER than his days reaches his limit. The real functions, on made-up bills */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), rd = function (p) { return fs.readFileSync(path.join(__dirname, "..", "..", p), "utf8"); };
var crm = rd("team/app.src.js"), cha = rd("challan/index.src.html"), dk = function (s) { return String(s || "").trim().toLowerCase(); };
var RULE = new Function("return " + crm.match(/var HL_RULE = (\{[\s\S]*?\}\s*\});/)[1])();
/* bills [days, rupees]; paid goes to the oldest first, by the book's own agingItems */
function run(o) {
  var day = function (n) { return new Date(Date.now() - n * 864e5).toISOString().slice(0, 10); }, cl = { name: "X", type: o.type || "Home owner", creditLimit: o.lim || 0, creditDays: o.days || 0 };
  var chs = (o.bills || []).map(function (b, i) { return { id: "c" + i, challanNo: "" + i, customerName: "X", createdAt: day(b[0]), amt: b[1] }; });
  var x = { HL_RULE: RULE, HL_DAYS: 30, S: { data: { audit: [], challans: chs, clients: [cl] } }, dkey: dk, money: function (n) { return "Rs " + Math.round(n); }, today: function () { return day(0); }, esc: String,
    clientByName: function () { return cl; }, hlGroup: function () { return { key: "X", names: ["X"], sites: 0 }; }, hlTerm: function () { return { x: !!o.exempt, k: "" }; }, dupMainName: String, dupFamily: function () { return ["X"]; },
    famChallansIn: function () { return chs; }, famOpening: function () { return o.old || 0; }, famRow: String, challanNet: function (c) { return c.amt; }, chFreight: function () { return 0; }, localDay: String, daysTo: function (d) { return Math.round((new Date(d) - new Date(day(0))) / 864e5); },
    clientLedger: function () { return { paid: o.paid || 0, returned: 0, due: 0, billed: 0 }; }, settleWalk: function () { return { rows: [] }; }, chOnRoad: function () { return 0; }, collectHistory: function () { return { broken: 0, calls: 0 }; }, scClientSales: function () { return 0; }, famPays: function () { return []; }, payAmt: Number, isCancelled: function () { return false; }, hlAvgPay: function () { return null; }, plural: function (n, w) { return n + " " + w; },
    receiptPending: function () { return { n: 0 }; }, CREDIT_DAYS: 30, _stdLim: null, RCPT_BLOCK_DAYS: 10 };
  var f = H.lift("team", ["hlDays", "stdLimit", "hlKind", "creditTerms", "agingItems", "clientAging", "hlPer", "hlHard", "hlSoft", "hlWhy", "hlNote", "hlCalc", "creditGate"], Object.assign(x, { hlHere: function (n) { return x.__c(n); } }));
  x.__c = f.hlCalc; var h = f.hlCalc("X"), g = f.creditGate({ id: "new", customerName: "X", amt: o.now || 0 });
  return { h: h, g: g, pay: g.pay, f: f };
}
var L = 100000, T = [
  ["his example 1: 1 lakh, 61 days old", { bills: [[61, L]] }, 1],
  ["his example 2: 2 lakh in all, 1 lakh of it over 60 days", { bills: [[75, L], [10, L]] }, 1],
  ["5 lakh pending, none over 60 days", { bills: [[45, 5 * L]] }, 0],
  ["3 lakh pending, 99,999 of it over 60 days", { bills: [[90, 99999], [20, 200001]] }, 0],
  ["1 lakh, exactly 60 days", { bills: [[60, L]] }, 0],
  ["four old challans of 25,000 add up to 1 lakh", { bills: [[61, 25000], [80, 25000], [100, 25000], [200, 25000]] }, 1],
  ["1.2 lakh old, 20,000 paid: exactly 1 lakh left", { bills: [[90, 120000]], paid: 20000 }, 1],
  ["1.2 lakh old, 20,001 paid", { bills: [[90, 120000]], paid: 20001 }, 0],
  ["a part payment clears the oldest first: 1 lakh old + 1 lakh new, 30,000 paid", { bills: [[90, L], [5, L]], paid: 30000 }, 0],
  ["owes nothing, new challan 1,44,354 (the case of 29 Dec)", { now: 144354 }, 0],
  ["old-book balance of 1 lakh, no date", { old: L }, 1],
  ["builder: 1.5 lakh, 130 days", { type: "Builder", bills: [[130, 150000]] }, 0],
  ["builder: 2 lakh, 121 days", { type: "Builder", bills: [[121, 2 * L]] }, 1],
  ["builder: 2 lakh, exactly 120 days", { type: "Builder", bills: [[120, 2 * L]] }, 0],
  ["builder: old-book balance of 2 lakh", { type: "Builder", old: 2 * L }, 1],
  ["own figures 50,000 / 45 days: 50,000 at 46 days", { lim: 50000, days: 45, bills: [[46, 50000]] }, 1],
  ["own figures 3 lakh / 90 days: 2 lakh at 100 days", { lim: 3 * L, days: 90, bills: [[100, 2 * L]] }, 0],
  ["exempt account", { exempt: 1, bills: [[200, 5 * L]] }, 0]
];
T.forEach(function (t) { var r = run(t[1]); H.eq(t[0] + (t[2] ? ": hard approval" : ": none"), !!r.pay, !!t[2]); H.eq("  the published answer, read by the Challan app, says the same", r.f.hlHard(JSON.parse(JSON.stringify(r.h))).length, t[2]); });
var s = run({ now: 144354 }); H.ok("past the limit with nothing old: said, not stopped", !s.g.stop && /past his credit limit/.test(s.g.warns.join()) && /Ordinary approval is enough/.test(s.f.hlNote(s.h, 144354)));
var cut = function (p) { var t = rd(p); return t.slice(t.indexOf("/* ==EW-HEALTH:START== */"), t.indexOf("/* ==EW-HEALTH:END== */")); };
H.ok("the rule is the same, letter for letter, in all four apps", ["challan/index.src.html", "collect/index.src.html", "visit/index.src.html"].every(function (p) { return cut(p) === cut("team/app.src.js"); }));
H.ok("Challan app: the stop asks the rule and nothing else", /function hardNeed\(c\) \{ return hlHard\(hlOf\(c\.customerName\)\); \}/.test(cha));
H.done();
