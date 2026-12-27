/* CRM 6.9.1200 - "apply all suggestions" (27 Dec 2026) */
var H = require("./harness.js"), src = H.read("team"), fn = function (n, a) { return H.fnOf(a ? H.read(a) : src, n); };
/* 1 - the bank statement */
var day = function (v) { if (v instanceof Date) return v.toISOString().slice(0, 10); var m = String(v).match(/^(\d\d)\/(\d\d)\/(\d\d(?:\d\d)?)$/); return m ? (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + m[2] + "-" + m[1] : ""; };
var B = new Function("tallyDate", "tallyNum", "clientByName", "payAmt", "payVerified", fn("bankDate") + fn("bankParse") + fn("bankMode") + fn("bankMatch") + " return { parse: bankParse, match: bankMatch };")(day, function (v) { return Number(String(v).replace(/[^0-9.\-]/g, "")) || 0; }, function () { return null; }, function (p) { return p.amount; }, function (p) { return !!p.ok; });
var L = B.parse([["HDFC BANK"], ["Date", "Narration", "Chq./Ref.No.", "Value Dt", "Withdrawal Amt.", "Deposit Amt.", "Closing Balance"],
  ["01/12/26", "NEFT CR-SHARMA TRADERS", "N123456789", "01/12/26", "", "50,000.00", "1"], ["02/12/26", "UPI-ANIL KUMAR", "", "02/12/26", "", "10,000.00", "1"], ["02/12/26", "UPI-SOMEBODY", "", "02/12/26", "", "10,000.00", "1"],
  ["03/12/26", "ATM", "", "", "5,000.00", "", "1"], ["05/12/26 10:22:11", "IMPS XYZ", "", "", "", "7,777.00", "1"], ["06/12/26", "NEFT UNKNOWN", "", "", "", "99,000", "1"]]);
H.eq("HDFC layout: only the credits, with their dates", L.map(function (x) { return x.d.slice(8) + ":" + x.a; }).join(), "01:50000,02:10000,02:10000,05:7777,06:99000");
var L2 = B.parse([["Txn Date", "Description", "Amount", "Dr/Cr"], ["01/12/2026", "a", "500", "CR"], ["02/12/2026", "b", "600", "DR"]]);
H.eq("amount with Dr/Cr layout", L2.map(function (x) { return x.a; }).join(), "500"); H.ok("a sheet that is no statement gives nothing", B.parse([["Item", "Qty"], ["x", 1]]) === null);
var P = [{ id: "s", client: "Sharma Traders", date: "2026-12-01", amount: 50000, mode: "Bank transfer" }, { id: "a", client: "Anil Kumar", date: "2026-12-02", amount: 10000, mode: "UPI" }, { id: "o", client: "Zed", date: "2026-12-04", amount: 7777, mode: "Bank transfer" },
  { id: "n", client: "Ghost", date: "2026-12-03", amount: 1234, mode: "Bank transfer" }, { id: "c", client: "Cash Man", date: "2026-12-01", amount: 99000, mode: "Cash" }];
var M = B.match(L, P);
H.eq("one answer each: name, name, only one of the amount", M.sure.map(function (o) { return o.p.id + "/" + o.why; }).join(), "s/name,a/name,o/only one of this amount");
H.eq("not in the bank is said; cash is never matched", M.none.map(function (o) { return o.p.id; }).join(), "n");
H.eq("money in the bank with no receipt is listed", M.extra.map(function (l) { return l.a; }).join(), "10000,99000");
var two = B.match(B.parse([["Date", "Narration", "Credit"], ["01/12/2026", "x", "100"]]), [{ id: "1", client: "Aaaa", date: "2026-12-01", amount: 100, mode: "UPI" }, { id: "2", client: "Bbbb", date: "2026-12-01", amount: 100, mode: "UPI" }]);
H.ok("two receipts for one credit: nothing is ticked by itself", two.sure.length === 0 && two.maybe.length === 2);
H.ok("a checked receipt uses up its line and is not shown again", (function () { var m = B.match(L, [Object.assign({ ok: 1 }, P[0])]); return !m.sure.length && !m.extra.some(function (l) { return l.a === 50000; }); })());
var S1 = { data: { audit: [{ action: "payment:verify", createdAt: "2", detail: JSON.stringify({ payIds: ["a", "b"] }) }, { action: "payment:verify", createdAt: "1", detail: JSON.stringify({ payId: "c" }) }] } };
var mp = new Function("S", "var _pvCache = null;" + fn("payVerifyMap") + " return payVerifyMap();")(S1); H.ok("one row checks many, and the old single rows still count", mp.a && mp.b && mp.c && !mp.a.off);
/* 5 - Rs 0 */
["team", "challan", "visit"].forEach(function (a) { H.ok("Rs 0 check is the same in " + a, fn("zeroRateOk", a) === fn("zeroRateOk")); });
var asked = [], win = { confirm: function (m) { asked.push(m); return true; }, alert: function (m) { asked.push(m); } }, Z = new Function("window", fn("zeroRateOk") + " return zeroRateOk;")(win);
H.ok("priced, free-by-choice, job work and minus lines pass", Z([{ rate: 5 }, { rate: 0, incl: 1 }, { rate: 0, job: true }, { rate: -100 }, { price: "1,200" }], {}, false) && !asked.length);
H.ok("staff are stopped, the item is named", Z([{ desc: "TOTO WC", rate: 0 }], {}, false) === false && /TOTO WC/.test(asked[0])); var hold = {}; H.ok("the owner may give free goods, asked once", Z([{ desc: "X", price: "" }], hold, true) && Z([{ desc: "X", price: "" }], hold, true) && asked.length === 2);
/* 6 - freight */
[["team", "chProofAny"], ["challan", "proofFor"]].forEach(function (a) {
  var pr = {}, f = new Function("frIsReturn", "rcptNone", "frWent", "chStatus", "localDay", "chProofAny", "proofFor", "var FR_PAPER_FROM = '2026-12-27';" + fn("frHasReceipt", a[0]) + " return frHasReceipt;")(function (r) { return !!r.ret; }, function () { return false; }, null, function (r) { return r.status; }, function (d) { return String(d).slice(0, 10); }, function (r) { return { has: !!pr[r.id] }; }, function (r) { return pr[r.id]; });
  H.ok(a[0] + ": an old tick still counts, a new trip needs the paper", f({ id: 1, receiptReceived: "Y", createdAt: "2026-12-20" }) && !f({ id: 2, receiptReceived: "Y", createdAt: "2026-12-28" }) && (pr[2] = 1, f({ id: 2, receiptReceived: "Y", createdAt: "2026-12-28" })) && f({ ret: 1, status: "Received" }));
});
/* 3 - quote */
var sv = [], qo = new Function("save", "auditFact", fn("quoteWentOut") + " return quoteWentOut;")(function (t, q) { sv.push(q.status); }, function () { }); qo({ status: "Draft" }); qo({ status: "Won" }); H.eq("a draft becomes Sent; a won one is left", sv.join(), "Sent");
H.ok("only on the client's own number, never the executive's copy", /if \(wnum && wr\.num === wnum\) quoteWentOut\(wq\)/.test(src) && /\^client\$\/i\.test\(wrole\) && wnum2\) quoteWentOut/.test(src));
/* 4 - register */
var bills = [], sd = new Function("today", "srBills", "tlMonLabel", fn("salesRegDue") + " return salesRegDue;")(null, function () { return bills; }, String);
H.ok("asked from the 5th for the month before; across the year; silent once in", sd("2026-12-04") === "" && sd("2026-12-05") === "Sales Register 2026-11" && sd("2027-01-09") === "Sales Register 2026-12" && (bills = [{ d: "2026-11-03" }], sd("2026-12-27") === ""));
/* 2 - limit */
var now = Date.now(), iso = function (d) { return new Date(now - d * 864e5).toISOString(); }, CH = [{ customerName: "A", v: 100000, createdAt: iso(5), status: "Received" }, { customerName: "A", v: 101000, createdAt: iso(80), status: "Received" }, { customerName: "A", v: 900000, createdAt: iso(120), status: "Received" }, { customerName: "A", v: 900000, createdAt: iso(1), status: "Draft" }];
var ls = new Function("S", "dkey", "dedupeChallans", "isCancelled", "challanNet", "chFreight", "var HL_MIN = 25000;" + fn("limSuggest") + " return limSuggest;")({ data: { challans: CH } }, String, function (x) { return x; }, function () { return false; }, function (c) { return c.v; }, function () { return 0; });
H.eq("a month's average of 90 days, up to the next 5,000", ls("A"), 70000); H.eq("never under 25,000", ls("B"), 25000);
/* 7 - restarts */
["challan", "collect", "visit"].forEach(function (a) { var raw = require("fs").readFileSync(require("path").join(__dirname, "..", "..", a, "index.src.html"), "utf8"); H.ok(a + ": how it last stood is kept by the tab", /sessionStorage\.getItem\(SK\)/.test(raw) && !/ls\(SK/.test(raw)); });
/* 6.9.1201 - "must show every item code highlighted" */
var tag = new Function("esc", fn("cdTag") + " return cdTag;")(String);
H.ok("the code is on a chip; typed by hand says so; job work and hand amounts have none", />TC123</.test(tag({ code: "TC123" })) && /no code/.test(tag({ code: "X-179" })) && !tag({ job: true }) && !tag({ code: "M-1797000000000" }));
H.ok("the same in the Challan app", fn("cdTag", "challan") === fn("cdTag"));
/* 6.9.1202 - toilet and seat; the code on the statement */
var KB = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "..", "team/toto_kb.json"), "utf8")), PR = [["CW822RMUNW1", "WC"], ["CW592MUNW1", "WC"], ["TC600VS#W", "Seat Cover", "Soft Close Pairs with wall hung toilet CW592MUNW1"], ["TCW07S#W", "Seat Cover"], ["TX215C", "Fittings & Spares"], ["YH63SD", "WC"]].map(function (a) { return { code: a[0], family: a[1], desc: a[2] || "" }; });
var tp = new Function("PRODUCTS", fn("totoPairs") + " return totoPairs;")(PR), ln = function (s) { return s.split(" ").map(function (x) { var a = x.split("*"); return { code: a[0], qty: a[1], brand: "TOTO" }; }); };
var w524 = tp(ln("CW822RMUNW1*1 TC600VS#W*2 TX215C*4"), KB); H.ok("524: one toilet, two seats, and the seat is for another toilet", w524.length === 2 && /1 toilet but 2 seat covers/.test(w524[0]) && /TC600VS is listed by TOTO with .*CW592MUNW1/.test(w524[1]));
H.ok("a right pair says nothing; the # colour ending does not matter", !tp(ln("CW822RMUNW1*2 TCW07S#W*2"), KB).length && !tp(ln("CW592MUNW1*1 TC600VS#W*1"), null).length);
H.ok("a toilet with no seat is said; a spare seat or a paper holder is not", /no seat cover/.test(tp(ln("CW592MUNW1*1"), KB)[0]) && !tp(ln("TC600VS#W*3"), KB).length && !tp(ln("YH63SD*1"), KB).length);
["totoPairs", "totoPairOk", "totoPairBox"].forEach(function (n) { H.ok(n + " is the same in the Challan app", fn(n) === fn(n, "challan")); });
var W = new Function(fn("pdfCode") + fn("pdfCodeWrap") + " return { c: pdfCode, w: pdfCodeWrap };")(), dc = { getTextWidth: function (t) { return t.length; }, splitTextToSize: function (t, w) { var o = []; while (t) { o.push(t.slice(0, w)); t = t.slice(w); } return o; } };
var r1 = W.w(dc, function () { }, "AB12", "one two three four", 14); H.ok("statement: the name starts after the code and wraps under it", r1.cw > 4 && r1.L[0] === "one two" && r1.L[1] === "three four"); H.ok("made-up numbers are never printed", !W.c({ code: "X-1797" }) && !W.c({ code: "JOBWORK" }) && W.c({ code: "TX215C" }) === "TX215C");
H.ok("Payment app prints it the same way", fn("pdfCodeWrap") === fn("pdfCodeWrap", "collect") && fn("pdfCode") === fn("pdfCode", "collect"));
H.done();
