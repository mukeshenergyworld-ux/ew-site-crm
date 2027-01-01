/* 6.9.1243 - what comes from Tally waits for the owner; a receipt is one payment however often it is pressed; the Bills screen groups by party. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), src = RAW.replace(/\/\*[\s\S]*?\*\//g, " "), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var id = new Function(fn("tfPayId") + " return tfPayId;")(), A = { id: "c05dc680-06d0-47e3-8289-90987dfcae4d-0000115e" }, B = { id: "c05dc680-06d0-47e3-8289-90987dfcae4d-0000115f" };
ok(id(A) === "P-TLY-0000115e-004446" && id(A) === id({ id: A.id }) && id(A) !== id(B), "the payment's id is Tally's own number, the same every time");
ok(id(A).replace(/\D/g, "").slice(-6) !== id(B).replace(/\D/g, "").slice(-6), "and two receipts never share an RC number");
var mode = new Function("dkey", fn("tfMode") + " return tfMode;")(function (x) { return String(x).toLowerCase(); });
ok(mode({ s: "A", x: [["A", 500], ["Cash", -500]] }) === "Cash" && mode({ s: "A", m: "by UPI", x: [["A", 5], ["IndusInd Bank", -5]] }) === "UPI" && mode({ s: "A", m: "chq 12", x: [["A", 5], ["IndusInd Bank", -5]] }) === "Cheque" && mode({ s: "A", x: [["A", 5], ["IndusInd Bank", -5]] }) === "Bank transfer", "cash, UPI, cheque and bank are told apart");
ok(/\^tf-\(put\|pay\|pay-go\|rskip\|skip\)\$\/\.test\(act\) && !roleIs\("admin"\)/.test(fn("tfAct")) && /if \(!roleIs\("admin"\)\)/.test(fn("srApply")) && /!roleIs\("admin"\) \|\| z\.saving/.test(fn("tfPayGo")), "only the owner approves: bills, bill numbers and payments");
ok(!/S\.tfPayOn\[[^\]]+\] = true/.test(src), "no payment is ticked by itself");
var S = { tf: {}, data: { payments: [], audit: [] } }, X = new Function("S", "tfFacts", "tfDay", "dkey", "dupMainName", "nAmt", "cancelInfo", "var MR_RE = /$^/;" + fn("tfPayId") + fn("tfReceipts") + " return tfReceipts;")(S, function (a) { return a === "tally:rskip" ? S.sk || {} : {}; }, function (d) { return Math.round(Date.parse(String(d).slice(0, 10)) / 864e5) || 0; }, function (x) { return String(x || "").trim().toLowerCase(); }, function (x) { return x; }, Number, function (t, i) { return S.cx === i ? {} : null; });
var D = { from: "2026-09-01", receipts: [{ id: A.id, d: "2026-12-10", s: "Alpha", t: 5000, x: [] }] }, P = { alpha: { c: "Alpha" } };
ok(X(D, P)[0].st === "new", "a receipt not here is offered");
S.data.payments = [{ id: id(A), client: "Alpha Two", date: "2026-10-01", amount: 1 }]; ok(X(D, P)[0].st === "in", "once approved it is never offered again, whatever was edited on it since");
S.data.payments = []; S.cx = id(A); ok(X(D, P)[0].st === "no", "set aside after approval: not offered again"); S.cx = "";
S.sk = {}; S.sk[A.id] = { d: { on: true } }; ok(X(D, P)[0].st === "no", "marked not needed: off the list");
var par = new Function("S", "dkey", "tfNo", "tfDay", "localDay", "dupMainName", fn("bvNames") + fn("bvParties") + " return bvParties;")({ data: { challans: [{ billNo: "380", customerName: "Ram - Site 2", createdAt: "2026-12-08" }] } }, function (x) { return String(x || "").trim().toLowerCase(); }, function (x) { var m = /(\d+)\s*$/.exec(x); return m ? Number(m[1]) : 0; }, function (d) { return Date.parse(d) / 864e5; }, String, function (x) { return x; });
var L = [{ id: "1", s: "Alpha", d: "2026-12-10", n: "GST/380", t: 5, f: 1 }, { id: "2", s: "ALPHA", d: "2026-11-10", n: "GST/300", t: 6 }, { id: "3", s: "Beta", d: "2026-12-12", n: "GST/381", t: 7 }];
ok(par(L, "").length === 2 && par(L, "")[0].s === "Beta" && par(L, "alp")[0].L.length === 2, "one line per party, newest first");
ok(par(L, "site 2")[0].s === "Alpha" && par(L, "381")[0].s === "Beta" && !par(L, "zzz").length, "found by the CRM's name and by bill number");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
