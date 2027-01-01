/* 6.9.1240 - From Tally: what is compared, and that nothing is posted. Names and figures here are made up. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = RAW.indexOf("function " + name + "("), d = 0, k = RAW.indexOf("{", i); for (; k < RAW.length; k++) { if (RAW[k] === "{") d++; else if (RAW[k] === "}") { d--; if (!d) break; } } return RAW.slice(i, k + 1); }
var S = { data: { audit: [], challans: [{ customerName: "Client One", billNo: "GST/2026-27/379", createdAt: "2026-12-10", a: 1000 }, { customerName: "Old Man", billNo: "379", createdAt: "2025-12-10", a: 5 }], payments: [] } };
var reg = [], bill = [], wait = [], CL = ["Client One", "Ram Traders", "Sita Devi"];
var X = new Function("S", "hisabClientNames", "stkRegister", "stkBkIdx", "stkMatchIdx", "stkMatchLine",
  'function dkey(x) { return String(x || "").trim().toLowerCase(); } function dupMainName(n) { return n; } function localDay(x) { return String(x || "").slice(0, 10); } function nAmt(x) { return Number(String(x).replace(/,/g, "")) || 0; } function pricedLines(c) { return [{ amt: c.a }]; } function tallyCodeInName() { return null; } var STK_NOT_GOODS = /\\b(bank|insurance)\\b/i;' +
  ["stkSupNorm", "stkNoNorm", "stkNoYear", "stkNoTail", "stkNoSame", "stkBkFind", "tfFacts", "tfNo", "tfDay", "tfSales", "tfParty", "tfPayId", "tfReceipts", "tfLines", "tfRegOf", "tfBuys"].map(fn).join("\n") + " var MR_RE = /$^/; function cancelInfo() { return null; } return { sales: tfSales, party: tfParty, rc: tfReceipts, buys: tfBuys, lines: tfLines };")(
  S, function () { return CL; }, function () { return reg; }, function () { return { bill: bill, wait: wait }; }, function () { return {}; }, function (l) { l.code = l.partNo ? "x" : ""; return l; });
var rc = function (id, d, s, t, x) { return { id: id, d: d, s: s, t: t, x: x || [[s, t], ["Bank", -t]] }; }, pay = function (id, d, c, a, m) { return { id: id, date: d, client: c, amount: a, mode: m || "Bank transfer" }; };
var D = { from: "2026-09-01", sales: [{ id: "s1", d: "2026-12-22", s: "One Pvt Ltd", n: "GST/2026-27/379", t: 1000 }], receipts: [], purchases: [] };
var sa = X.sales(D); ok(sa[0].ch.length === 1 && sa[0].cl === "Client One", "a bill number is matched to this year's challan, not last year's");
var M = X.party(D, sa); ok(M["one pvt ltd"].c === "Client One" && M["ram traders"].how === "name", "the client is learned from the challan's bill number, or by the same name");
S.data.challans.push({ customerName: "Sita Devi", billNo: "380", createdAt: "2026-12-11", a: 9 }); D.sales.push({ id: "s2", d: "2026-12-23", s: "One Pvt Ltd", n: "GST/2026-27/380", t: 9 });
ok(!X.party(D, X.sales(D))["one pvt ltd"], "one firm billed for two clients is asked, not guessed"); S.data.challans.pop(); D.sales.pop();
S.data.payments = [pay("p1", "2026-12-20", "Client One", "50,000"), pay("p2", "2026-12-02", "Ram Traders", 30000, "Cash"), pay("p3", "2026-12-05", "Sita Devi", 7000), pay("p4", "2026-12-21", "Ram Traders", 174000), pay("p5", "2026-12-28", "Sita Devi", 900, "Discount")];
D.receipts = [rc("a", "2026-12-22", "One Pvt Ltd", 50000), rc("b", "2026-12-22", "One Pvt Ltd", 50000), rc("c1", "2026-12-01", "Ram Traders", 10000), rc("c2", "2026-12-02", "Ram Traders", 10000), rc("c3", "2026-12-03", "Ram Traders", 10000),
  rc("d", "2026-12-05", "Unknown & Co", 7000), rc("e", "2026-12-21", "Ram Traders", 180000), rc("f", "2026-12-25", "Nobody Ltd", 4321), rc("g", "2026-12-25", "Union Bank (19)", 78, [["Cash Discount", 78], ["Union Bank (19)", -78]]), rc("h", "2026-12-28", "Sita Devi", 900)];
var R = X.rc(D, M), st = function (id) { return R.filter(function (x) { return x.r.id === id; })[0]; };
ok(st("a").st === "in" && st("a").p.id === "p1", "same client and amount within ten days: already here");
ok(st("b").st === "new", "the same amount a second time is NOT taken for the first payment");
ok(["c1", "c2", "c3"].every(function (k) { return st(k).st === "in" && st(k).p.id === "p2"; }), "three receipts of 10,000 are the one cash payment of 30,000");
ok(st("d").st === "look" && st("d").p.id === "p3", "same amount under another name: look at it, never counted as here");
ok(st("e").st === "look" && st("e").say === "amount differs", "a near amount: look at it"); ok(st("f").st === "who", "a name nobody knows is asked");
ok(st("g").st === "no", "bank cashback is not a client's payment"); ok(st("h").st === "new", "a discount entry is not a payment");
S.data.audit = [{ action: "tally:party", target: "Nobody Ltd", createdAt: "1", detail: '{"client":"Sita Devi"}' }, { action: "tally:party", target: "Unknown & Co", createdAt: "1", detail: '{"client":"-"}' }];
R = X.rc(D, X.party(D, sa)); ok(st("f").st === "new" && st("f").cl === "Sita Devi" && st("d").st === "no", "a name chosen by hand is remembered, and so is 'not a CRM client'");
var pb = function (id, s, n, r, t, l) { return { id: id, d: "2026-12-05", s: s, n: n, r: r, t: t, l: l || [["P1", "Item", "", 2, "pcs", 10, 0, 20]] }; }, key = function (s, n) { return { sup: s, no: n.replace(/[^A-Z0-9]/gi, ""), tail: n.split(/\W+/).pop() }; };
reg = [{ supplier: "MODERN SUPPLY", billNo: "MS/26-27/49", amount: 100, date: "2026-12-05" }, { supplier: "GEB INDIA", billNo: "TX111222", amount: 555, date: "2026-12-06" }]; bill = [key("huli", "HPF/26-27/14916")]; wait = [];
D.purchases = [pb("1", "Modern Supply", "MS/49", "49", 100), pb("2", "Geb India", "999888", "999888", 555), pb("3", "Huli Pipes", "14916", "14916", 7), pb("4", "Some Insurance Co", "1", "1", 5), pb("5", "New Man", "77", "77", 9, [])];
var B = X.buys(D); ok(B[0].st === "new" && B[0].reg.billNo === "MS/26-27/49" && B[0].m === 1, "'49' in Tally is 'MS/26-27/49' on GSTR-2B: the 2B spelling is kept"); ok(!B[1].reg && B[1].other.billNo === "TX111222", "same supplier and amount, another number: said, not joined");
ok(B[2].st === "in", "a bill already in stock is not offered"); ok(B[3].st === "nogoods" && B[4].st === "nogoods", "insurance, and a bill with no items, are not goods");
bill.push(key("modern", "MS/26-27/49")); ok(X.buys(D)[0].st === "in", "once taken under the 2B number it is not offered again under Tally's");
S.data.audit.push({ action: "tally:skip", target: "2", createdAt: "2", detail: '{"on":true}' }); ok(X.buys(D)[1].st === "skip", "marked not for stock");
ok(X.lines({ l: [["", "Wall Urinal (UW904VM#NW1)", "", 3, "pcs", 1, 0, 3], ["", "Other Assessories", "TANK ADAPTOR", 1, "pcs", 1, 0, 1]] }).map(function (l) { return l.partNo + "|" + l.desc; }).join() === "UW904VM#NW1|Wall Urinal (UW904VM#NW1),|TANK ADAPTOR", "a code in brackets is read; 'Other' takes its description");
var all = RAW.slice(RAW.indexOf("var TF_OLD_H"), RAW.indexOf("function viewTally()")); ok(!/save\("challans"|paySave/.test(all) && (all.match(/save\("payments"/g) || []).length === 1 && /save\("payments"/.test(fn("tfPayGo")), "no challan is written here, and a payment only by the owner's Approve");
ok(/type: "billwait"/.test(fn("tfPut")) && !/type: "bill"/.test(fn("tfPut")), "a bill goes to the waiting list only");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
