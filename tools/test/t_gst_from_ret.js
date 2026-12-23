/* CRM 6.9.1178 / Challan 1.194.0 / Collect 1.91.0 - the GST preset starts on the date given; a return from a GST-ticked delivery is credited with the 18%. */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "..", "..");
function lib(p) { var js = fs.readFileSync(path.join(R, p), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
  return { js: js, fn: function (n) { var i = js.indexOf("function " + n + "("); if (i < 0) throw new Error(n); var d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); } }; }
var T = lib("team/app.src.js"), aud = [];
var mk = function (id, at, code, brand) { return { id: id, challanNo: id, customerName: "X", createdAt: at, receiptReceived: "Y", L: [{ code: code, brand: brand, qty: 10, rate: 1000, disc: 0, dr: 1000, amt: 10000 }, { code: "P1", brand: "Huliot", qty: 1, rate: 500, disc: 0, dr: 500, amt: 500 }] }; };
var c9 = mk("C9", "2026-12-09T10:00:00.000Z", "T1", "TOTO"), c10 = mk("C10", "2026-12-10T03:00:00.000Z", "T1", "TOTO"), locks = {};
var ret = { customerName: "X", challanNo: "C10", createdAt: "2026-12-20", R: [{ code: "T1", qty: 2, amt: 2000 }, { code: "P1", qty: 1, amt: 500 }, { code: "ZZ", qty: 1, amt: 700 }, { code: "T1", lump: 1, qty: 1, amt: 900 }] };
ret.itemsJson = JSON.stringify(ret.R);
var off = { v: 0 };
var base = { S: { user: "M", data: { audit: aud, challans: [c9, c10] } }, _hsbCache: null, pricedLines: function (c) { return c.L; }, save: function (t, r) { aud.push(r); return r; }, today: function () { return "2026-12-22"; }, monthLocks: function () { return locks; }, hisabCounts: function () { return true; },
  dkey: function (s) { return String(s).toLowerCase(); }, returnLines: function (r) { return r.R; }, returnGross: function (r) { return r.R.reduce(function (a, x) { return a + x.amt; }, 0); }, retShare: function () { return { factor: off.v ? (10500 - off.v) / 10500 : 1 }; } };
var names = ["gstxCk", "gstxMap", "gstxPreOn", "gstxOn", "chGstx", "gstxFromIso", "gstxLockHit", "gstxReach", "gstxPresetSave", "retChallan", "returnGst", "returnGoods", "returnNet"];
var A = new Function("ctx", "with (ctx) { var _gxCache = null, _gxN = -1; " + names.map(T.fn).join("\n") + " return {" + names.map(function (n) { return n + ":" + n; }).join(",") + "}; }")(base);
H.ok("nothing ticked: a return is credited as before", A.returnNet(ret) === 4100);
var rc = A.gstxReach("X", "TOTO", A.gstxFromIso("2026-12-10"));
H.ok("says what it will move: 1 delivery, 1,800", rc.n === 1 && rc.amt === 1800);
A.gstxPresetSave("X", "TOTO", true, "2026-12-10");
H.ok("preset from 10 Dec: a delivery made 8.30 am that day carries it", A.chGstx(c10) === 1800);
H.ok("the day before is untouched", A.chGstx(c9) === 0);
H.ok("no date given counts from now, never back for ever", Date.now() - Date.parse(A.gstxFromIso("")) < 5000);
locks = { "2026-11": { by: "M" }, "2026-10": null };
H.ok("a locked month stops a backdated start", A.gstxLockHit("2026-11-20") === "2026-11" && A.gstxLockHit("2026-10-02") === "2026-11" && A.gstxLockHit("2026-12-01") === "" && A.gstxLockHit("") === "");
H.ok("return: 18% on the ticked brand's items of that challan only", A.returnGst(ret) === 360 && A.returnNet(ret) === 4460);
H.ok("a return not booked against a challan gets none", A.returnGst(Object.assign({}, ret, { challanNo: "" })) === 0);
["collect/index.src.html", "challan/index.src.html"].forEach(function (p) {
  var L = lib(p), k = new Function("ctx", "with (ctx) { var _gxCache = null, _gxN = -1; " + ["gstxCk", "gstxMap", "gstxPreOn", "gstxOn", "chGstx", "returnNet"].map(L.fn).join("\n") + " return returnNet; }")({ S: base.S, pricedLines: base.pricedLines, lower: function (s) { return String(s || "").toLowerCase(); }, isJobLine: function (i) { return !!i.job; }, hisabExtraOf: function () { return off.v; }, hisabExtra: function () { return off.v; }, rnLines: function (r) { return r.R; }, rnPriceOf: function (i) { return { amt: i.amt, src: "frozen" }; } });
  off.v = 0; H.ok(p.split("/")[0] + ": the CRM's figure", k(ret, base.S.data.challans).amt === A.returnNet(ret));
  off.v = 1050; H.ok(p.split("/")[0] + ": and with a further discount on the delivery", k(ret, base.S.data.challans).amt === A.returnNet(ret) && A.returnNet(ret) === 3690 + 360); off.v = 0;
});
var full = { customerName: "X", challanNo: "C10", createdAt: "2026-12-20", R: [{ code: "T1", qty: 10, amt: 10000 }, { code: "P1", qty: 1, amt: 500 }] };
H.ok("everything back: the credit is exactly what was charged", A.returnNet(full) === 10500 + A.chGstx(c10));
H.ok("Save asks the date when only the GST box changed", /if \(!dsJobs\.length && !_gxPend\.length\)/.test(T.js) && /gstxPresetSave\(p\[0\], p\[1\], p\[2\], dsFrom\)/.test(T.js));
H.done();
