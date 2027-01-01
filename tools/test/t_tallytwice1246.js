/* 6.9.1246 - a Tally receipt that is perhaps already here is never offered for approval at once. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), src = RAW.replace(/\/\*[\s\S]*?\*\//g, " "), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var mr = (src.match(/var MR_RE = .*;/) || [""])[0], S = { data: { payments: [], audit: [] } }, low = function (x) { return String(x || "").trim().toLowerCase(); };
var X = new Function("S", "dkey", "dupMainName", "nAmt", "cancelInfo", mr + ["tfFacts", "tfDay", "tfPayId", "tfReceipts"].map(fn).join("") + " return tfReceipts;")(S, low, function (x) { return x; }, function (x) { return Number(String(x).replace(/,/g, "")); }, function () { return null; });
var M = { ram: { c: "Ram" } }, go = function (r, p, a) { S.data.payments = p; S.data.audit = a || []; return X({ from: "2026-09-01", receipts: r }, M); }, R = function (id, d, t, s) { return { id: "g-0000000" + id, d: d, s: s || "Ram", t: t, x: [] }; };
ok(go([R(1, "2026-11-18", 92303)], [{ id: "p", client: "Ram", date: "2026-12-16", amount: 92743 }])[0].st === "look", "nearly the same amount four weeks later: check it");
ok(go([R(1, "2026-10-30", 200000)], [{ id: "p", client: "Ram", date: "2026-10-30", amount: 183080 }])[0].st === "look", "the same day, another amount: check it");
ok(go([R(1, "2026-12-14", 600000)], [{ id: "p", client: "Ram", date: "2026-12-01", amount: 300000 }])[0].st === "new", "another amount on another day: not here");
ok(go([R(1, "2026-11-18", 92303)], [{ id: "p", client: "Ram", date: "2026-12-16", amount: 92743 }], [{ action: "tally:rsep", target: "g-00000001", createdAt: "1", detail: '{"on":true}' }])[0].st === "new", "said to be separate: it can be approved");
var P = [{ id: "a", client: "Ram", date: "2026-12-30", amount: 410868, notes: "Part of ₹4,54,106 from HK on 30/12/2026 (MR-77)" }, { id: "b", client: "Sita", date: "2026-12-30", amount: 43238, notes: "Part of ₹4,54,106 from HK on 30/12/2026 (MR-77)" }], x = go([R(1, "2026-12-29", 454106, "HK")], P)[0];
ok(x.st === "in" && x.ps.join() === "a,b", "one payment put on two accounts is the one receipt it was");
var y = go([R(1, "2026-12-16", 125000), R(2, "2026-11-18", 92303)], [{ id: "p", client: "Ram", date: "2026-12-16", amount: 92743 }]); ok(y.filter(function (z) { return z.r.t === 92303; })[0].st === "look" && y.filter(function (z) { return z.r.t === 125000; })[0].st === "new", "one payment here answers for one receipt only, the nearest amount first");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
