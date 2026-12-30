/* CRM 6.9.1195 - "material return challan also to be shown in challan log for approving and finalizing" */
var H = require("./harness.js"), src = H.read("team");
function fn(n) { return H.fnOf ? H.fnOf(src, n) : (function () { var i = src.indexOf("function " + n + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); })(); }
function run(role, only) {
  var stub = function (x) { return String(x == null ? "" : x); };
  var ctx = { S: { regOnly: only || "", rtExp: { b: 1 }, data: { returns: [
      { id: "a", returnNo: "RA/R01", customerName: "Anil", status: "Raised", createdBy: "X", createdAt: "2026-12-24T05:00:00Z", v: 100 },
      { id: "b", returnNo: "RB/R01", customerName: "Bala", status: "Received", receivedBy: "Y", createdBy: "X", createdAt: "2026-12-23T05:00:00Z", v: 200 },
      { id: "c", returnNo: "RC/R01", customerName: "Chand", status: "Received", createdBy: "X", createdAt: "2026-12-22T05:00:00Z", v: 300 },
      { id: "d", returnNo: "RD/R01", customerName: "Dev", status: "Raised", createdBy: "X", createdAt: "2026-12-21T05:00:00Z", v: 400 } ] } },
    retStamp: function (r) { return r.id === "c" ? { by: "O" } : null; }, isCancelled: function (t, id) { return id === "d"; },
    regMine: function () { return true; }, regPass: function () { return true; }, regBalances: function () { return { due: 5, terms: { limit: 0 } }; },
    chProofAny: function () { return { has: false }; }, regCell: function () { return ""; }, esc: stub, chNoHtml: stub, regFirst: stub, regDMY: function () { return "24/12/2026"; }, regDate: stub, whoChip: stub, regDay: function () { return ""; },
    canApprove: function () { return role !== "sales"; }, canAttachProof: function () { return role !== "sales"; }, canFinalise: function () { return role === "admin"; }, roleIs: function (r) { return r === role; }, roleAny: function (l) { return l.indexOf(role) >= 0; },
    retStampPill: function () { return "STAMPED"; }, moneySgn: stub, moneyAscii: stub, money: stub, regBalColor: stub, returnNet: function (r) { return r.v; }, num: Number,
    retWarn: function (r) { return r.id === "a" ? ["CHECK ME"] : r.id === "c" ? ["NOT ME"] : []; }, returnLines: function () { return [{ desc: "Pipe", code: "P1", qty: 2, rate: 10, disc: 5, amt: 19 }]; }, cxCardBtn: function () { return ""; }, cdTag: function (l) { return l.code; }, itWords: function (l) { return l.desc; }, cxAsk: function () { return null; }, cxOwn: function () { return role === "admin"; }, canAskCancel: function () { return role !== "admin"; }, plural: function (n, w) { return n + " " + w; }, regSwipe: function () { return ""; }, regHead: function () { return ""; } };
  return new Function("ctx", "with (ctx) {" + ["regRetNeed", "regCx", "regRets", "regRetRow", "regRetOpen", "regRetCard"].map(fn).join("\n") + " return regRetCard(); }")(ctx);
}
var a = run("admin");
H.ok("owner: the raised one has Approve, which is the goods-back move", /data-act="rt-move" data-id="a" data-to="Received"/.test(a));
H.ok("owner: the one booked in has Finalise and Attach", /data-act="rt-final" data-id="b"/.test(a) && /data-act="ch-proof" data-id="b"/.test(a));
H.ok("finished and cancelled ones are not in the waiting list", !/RC\/R01|RD\/R01/.test(a) && /Show all 3 returns/.test(a));
H.ok("opened, it shows its lines", /Pipe/.test(a));
H.ok("Cancel on both waiting rows, none on a finished one", (a.match(/data-act="cx-open" data-tab="returns"/g) || []).length === 2 && !/cx-open" data-tab="returns" data-id="c"/.test(run("admin", "ret")));
H.ok("others can only ask", /Ask to cancel/.test(run("accounts")) && !/>Cancel</.test(run("accounts")));
var ac = run("accounts"); H.ok("accounts may approve, never finalise", /rt-move/.test(ac) && !/rt-final/.test(ac));
var sa = run("sales"); H.ok("an executive sees them with no buttons", /RA\/R01/.test(sa) && !/rt-move|rt-final|ch-proof|rt-freight/.test(sa));
var r = run("admin", "ret"); H.ok("Returns shows the finished ones too, not the cancelled", /RC\/R01/.test(r) && /STAMPED/.test(r) && !/RD\/R01/.test(r));
var f = run("admin", "fin"); H.ok("Yet to finalise shows only the booked-in one", /RB\/R01/.test(f) && !/RA\/R01/.test(f));
H.eq("Receipt pending stays about deliveries", run("admin", "rcpt"), "");
H.ok("approving still asks first", /if \(rto === "Received"\) \{[\s\S]{0,400}askSheet/.test(src));
H.ok("the warning stands on a waiting row, not on a finished one", /CHECK ME/.test(a) && !/NOT ME/.test(r));
/* 6.9.1197 - the real check, on his two returns of 26 Dec: the same items on two clients */
var six = JSON.stringify([{ code: "K1", desc: "Union", qty: 9 }, { code: "K2", desc: "Elbow", qty: 2 }]);
var W = function (rets, id, chs, due) {
  var isC = function () { return false; }, has = function (n) { return { has: function (x) { return x === n; } }; };
  var DD = { challans: chs, returns: rets, payments: [], audit: [] };
  return new Function("S", "returnNet", "codeNow", "returnLines", "famRow", "rtSupplied", "plural", "isCancelled", "clientLedger", "money", "var _rwC = {}, _rwK = ''; " + fn("retWarn") + " return retWarn;")({ data: DD }, function (r) { return r.v; }, function (c) { return c; },
    function (r) { return JSON.parse(r.itemsJson); }, has, function (n) { var o = { sup: {}, ret: {}, any: false }; chs.forEach(function (c) { if (c.customerName === n) { o.any = true; JSON.parse(c.itemsJson).forEach(function (i) { o.sup[i.code] = (o.sup[i.code] || 0) + i.qty; }); } }); rets.forEach(function (c) { if (c.customerName === n) JSON.parse(c.itemsJson).forEach(function (i) { o.ret[i.code] = (o.ret[i.code] || 0) + i.qty; }); }); return o; },
    function (n, w) { return n + " " + w; }, isC, function () { return { due: due }; }, function (v) { return "Rs " + v; })(rets.filter(function (x) { return x.id === id; })[0]).join(" / ");
};
var R1 = { id: "1", returnNo: "SAT/R01", customerName: "Satbir", status: "Raised", createdAt: "2026-12-26T07:06:00Z", itemsJson: six, v: 68313 }, R2 = Object.assign({}, R1, { id: "2", returnNo: "SW/R01", customerName: "Satywan", v: 100 }), CH = [{ customerName: "Satywan", itemsJson: six }];
var w1 = W([R1, R2], "1", CH, 0); H.ok("no delivery, the twin and the credit are all said", /No delivery to Satbir/.test(w1) && /same items and quantities are on SW\/R01/.test(w1) && /owe him Rs 68313/.test(w1));
H.eq("a good return says nothing", W([R2], "2", CH, 5000), "");
H.ok("already approved: his balance before the credit is what counts", W([Object.assign({}, R2, { status: "Received" })], "2", CH, 4900) === "" && /more than he owes \(Rs 40\)/.test(W([Object.assign({}, R2, { status: "Received" })], "2", CH, -60)));
H.ok("more back than given, and an item never given", /More coming back/.test(W([R2, Object.assign({}, R2, { id: "3", createdAt: "2026-11-01T00:00:00Z" })], "2", CH, 5000)) && /1 item never given to him: Elbow/.test(W([R2], "2", [{ customerName: "Satywan", itemsJson: JSON.stringify([{ code: "K1", qty: 9 }]) }], 5000)));
/* 6.9.1198 - "put all yet to finalized on top, once finalized will show as per serial no" */
var fin = { x: 1 }, T = function (R) { var yes = function () { return true; }; return new Function("regMine", "regPass", "regOnlyPass", "inHisab", fn("regTopRows") + " return regTopRows;")(yes, yes, yes, function (c) { return !!fin[c.id]; })(R).map(function (x) { return x.c.id; }).join(); };
var RR = { line: [{ n: 3, chs: [{ id: "z" }] }, { n: 2, chs: [{ id: "x" }] }, { n: 9, gap: true }, { n: 8, cx: true, chs: [{ id: "k" }] }, { n: 1, chs: [{ id: "y" }] }], old: [{ id: "o" }] };
H.eq("on top: the open ones, latest first, then the old book; no gap, no cancelled", T(RR), "z,y,o"); fin.z = 1; H.eq("finalised: it leaves the top", T(RR), "y,o");
H.ok("and only finalised ones are drawn on the series and the old book", (src.match(/filter\(regOnlyPass\)\.filter\(function \(c\) \{ return inHisab\(c\); \}\)/g) || []).length === 2);
/* 6.9.1198 - not on the price list */
var off = new Function("S", "PRODUCTS", "isCancelled", "regMine", "regPass", "chItems", "isJobLine", "isManualLine", "codeNow", "retProd", fn("regOffList") + " return regOffList();")(
  { data: { challans: [{ id: "1", createdAt: "2", items: [{ code: "A1", desc: "on" }, { code: "X-9", desc: "pump" }, { code: "OLD", desc: "renamed" }, { code: "FIN1", desc: "a finish code" }, { code: "X-8", desc: "shop", local: 1 }, { job: true, desc: "work" }] }, { id: "2", createdAt: "1", items: [{ code: "ZZ", desc: "never added" }] }] } },
  [{ code: "a1" }, { code: "NEW" }], function () { return false; }, function () { return true; }, function () { return true; }, function (c) { return c.items; }, function (l) { return !!l.job; }, function () { return false; }, function (c) { return c === "OLD" ? "NEW" : c; }, function (k) { return /^(a1|new|fin1)$/i.test(k) ? {} : null; });
H.eq("only what is typed by hand or never added; not renamed codes, job work or market buys", off.map(function (o) { return o.l.desc + o.ix; }).join(), "pump1,never added0");
var tc = new Function("S", "regTopRows", "chValue", "plural", "money", "regSwipe", "regHead", "regRow", "regDaysOld", fn("regTopCard") + " return regTopCard({});")({}, function () { return [{ n: 1, c: { d: 9 } }, { n: 2, c: { d: 0 } }]; }, function () { return 1; }, function (n, w) { return n + w; }, String, function () { return ""; }, function () { return ""; }, function (n) { return "<tr><td>" + n + "</td><td>x</td></tr>"; }, function (c) { return c.d; });
H.ok("days waited under the serial number, red when old", /<td>1<span[^>]*#b91c1c[^>]*>9 days<\/span><\/td><td>x/.test(tc) && />today</.test(tc));
/* Challan 1.199.0 - the same check where the return is made */
var csrc = H.read("challan"), cfn = function (n) { return H.fnOf(csrc, n); };
var CW = function (z, chs, rets) { return new Function("S", "codeNow", "num", "stkBom", "stkExpand", "stkChDead", "chItems", "returns", "isCancelled", cfn("rtWarn") + " return rtWarn;")({ data: { challans: chs } }, function (c) { return c; }, Number, function () { return {}; }, function () { return []; }, function () { return false; }, function (c) { return JSON.parse(c.itemsJson); }, function () { return rets; }, function () { return false; })(z).join(" / "); };
var now = new Date().toISOString(), itm = JSON.parse(six), w2 = CW({ client: "Satbir", items: itm }, CH, [{ id: "9", returnNo: "SW/R01", customerName: "Satywan", createdAt: now, itemsJson: six }]);
H.ok("Challan app: wrong client and the same items just returned are said", /No delivery to Satbir/.test(w2) && /SW\/R01/.test(w2));
H.eq("Challan app: a good return says nothing", CW({ client: "Satywan", items: itm }, CH, []), "");
H.ok("Challan app: more than given counts what came back before", /More coming back/.test(CW({ client: "Satywan", items: [itm[0]] }, CH, [{ id: "9", customerName: "Satywan", createdAt: "2026-01-01T00:00:00Z", itemsJson: six }])));
H.ok("asked on approve and shown on the finalise sheet", /body: rWarn \+/.test(src) && /retStamp\(r\) \? "" : retWarnBox\(r\)/.test(src));
H.done();
