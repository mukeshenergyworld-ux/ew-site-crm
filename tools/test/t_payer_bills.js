/* 6.9.1182 / Collect 1.93.0 - HIS WORDS: "if a payment comes from HK Enterprises and all of its bills are Unnat Hotel bills,
   adjust the payment only against Unnat Hotel ... never against any other party". Names here are made up. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var key = function (n) { return String(n || "").trim().toLowerCase(); };
var FAM = "Kumar - All Sites", SITES = ["Farm House", "Grand Hotel", "KT Textiles Unit"];
var DUE, AGE, S;
function set(due, age, bills, pays) {
  DUE = due; AGE = age;
  S = { data: { audit: [], payments: pays || [], challans: bills.map(function (b, i) { return { id: "C" + i, customerName: b[0], billTo: b[1], createdAt: "2026-11-0" + (i + 1) }; }) } };
}
function crm() {
  return H.lift("team", ["ptyKey", "ptyBills", "payerAccts", "payerClash", "mstWho", "mstAlloc", "mstAdjPlan"], {
    S: S, isCancelled: function () { return false; }, mstKey: key, mstSites: function (m) { return key(m) === key(FAM) ? SITES : []; },
    clientLedger: function (n) { return { due: DUE[n] || 0 }; }, agingItems: function (n) { return DUE[n] > 0 ? [{ age: AGE[n], amt: DUE[n] }] : []; },
    mstAdv: function (m) { return Math.max(0, -(DUE[m] || 0)); }, payAmt: function (p) { return Number(p.amount); }, payRemark: function (p) { return p.notes || ""; }, _ptyC: null, _ptyN: ""
  });
}
var show = function (L) { return L.map(function (p) { return p.name + "=" + p.amt; }).join(","); };
var B = [["Grand Hotel", "J.K. Enterprises - 06ABCDE1234F1Z5"], ["Grand Hotel", "J.K. Enterprises - 06ABCDE1234F1Z5"], ["KT Textiles Unit", "JK Textiles"]];
var D = { "Farm House": 43238, "Grand Hotel": 454107, "KT Textiles Unit": 9000 }, G = { "Farm House": 60, "Grand Hotel": 40, "KT Textiles Unit": 90 };
set(D, G, B); var A = crm();
H.eq("the HK case: the payer's bills are all one hotel's, so all of it goes to the hotel", show(A.mstAlloc(FAM, 454106, "JK Enterprises")), "Grand Hotel=454106");
H.eq("'J.K. Entp' is the same name", show(A.mstAlloc(FAM, 100000, "by neft J.K. Entp")), "Grand Hotel=100000");
H.eq("the older dues of the other sites are not touched even when it is a part payment", show(A.mstAlloc(FAM, 50000, "JK Enterprises")), "Grand Hotel=50000");
H.eq("more than he owes stays on the same account as advance", show(A.mstAlloc(FAM, 500000, "JK Enterprises")), "Grand Hotel=500000");
H.eq("JK Textiles is another firm, not JK Enterprises", show(A.mstAlloc(FAM, 5000, "JK Textiles")), "KT Textiles Unit=5000");
H.ok("a short 'JK' alone matches nobody", A.payerAccts("JK") === null);
H.eq("payer not known: the oldest dues first, as before", show(A.mstAlloc(FAM, 20000, "somebody else")), "Farm House=11000,KT Textiles Unit=9000");
H.eq("payer not known but the amount is exactly one site's balance", show(A.mstAlloc(FAM, 454106, "")), "Grand Hotel=454106");
H.eq("an account picked by hand wins", show(A.mstAlloc(FAM, 454106, "JK Enterprises", "Farm House")), "Farm House=454106");
set(D, G, B.concat([["Farm House", "JK Enterprises"]])); A = crm();
H.eq("bills under two parties: oldest dues first, between those two only", show(A.mstAlloc(FAM, 60000, "JK Enterprises")), "Farm House=43238,Grand Hotel=16762");
set(D, G, [["Outside Client", "JK Enterprises"]]); A = crm();
H.ok("the payer's bills are outside this family: it is stopped, not spread", A.mstAlloc(FAM, 1000, "JK Enterprises").who.why === "out");
H.ok("one account: money of a payer billed elsewhere is questioned", /none is for Farm House/.test(A.payerClash("Farm House", "JK Enterprises").say) && A.payerClash("Outside Client", "JK Enterprises") === null && A.payerClash("Farm House", "UTR 99812") === null);
var D2 = { "Farm House": 43238, "Grand Hotel": 30000, "Kumar - All Sites": -40000 };
set(D2, G, B, [{ client: FAM, date: "2026-12-01", amount: 40000, mode: "Bank transfer", ref: "JK Enterprises", notes: "" }]); A = crm();
H.eq("the builder's advance paid by that firm clears only the hotel", show(A.mstAdjPlan(FAM)), "Grand Hotel=30000");
H.eq("...and is not moved when the farm house is finalised", show(A.mstAdjPlan(FAM, "Farm House")), "");
var blk = function (s) { var i = s.indexOf("THE PAYER'S OWN BILLS DECIDE"), j = s.indexOf("A PAYMENT SAYS WHERE IT WENT", i); return s.slice(i, j); };
var c = fs.readFileSync(path.join(__dirname, "..", "..", "team", "app.src.js"), "utf8"), k = fs.readFileSync(path.join(__dirname, "..", "..", "collect", "index.src.html"), "utf8");
H.ok("the same block in the CRM and Collect", blk(c).length > 1500 && blk(c) === blk(k));
H.ok("Collect asks once before saving it on another account", /payerClash\(name, val\("pi_ref"\)\)/.test(k));
H.done();
