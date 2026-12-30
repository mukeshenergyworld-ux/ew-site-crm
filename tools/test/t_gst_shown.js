/* CRM 6.9.1177 / Collect 1.90.0 - HIS WORDS: "brand discount I have set 65 plus gst 18%, it's shown on 65%?" The GST extra tick is on every paper that shows a delivery's total. */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "..", "..");
function lib(p) { var js = fs.readFileSync(path.join(R, p), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
  return { js: js, fn: function (n) { var i = js.indexOf("function " + n + "("); if (i < 0) throw new Error(n); var d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); } }; }
var T = lib("team/app.src.js"), C = lib("collect/index.src.html"), fn = T.fn;
var c = { id: "c1", challanNo: "T/526", customerName: "X", createdAt: "2026-12-10T05:00:00Z", freight: 300, itemsJson: "[]" };
var lines = [{ brand: "TOTO", desc: "a", code: "A", qty: 6, rate: 17500, disc: 65, dr: 6125, amt: 36750, ix: 0 }, { brand: "TOTO", desc: "b", code: "B", qty: 1, rate: 603800, disc: 65, dr: 211330, amt: 211330, ix: 1 }, { brand: "Huliot", desc: "p", code: "P", qty: 1, rate: 1180, disc: 0, dr: 1180, amt: 1180, ix: 2 }];
var aud = [{ id: "GX-1", createdAt: "2026-12-22T14:28:00Z", action: "hisab:gstx", detail: JSON.stringify({ chId: "c1", brand: "TOTO", on: 1 }) }];
var base = { S: { data: { audit: aud, challans: [c], returns: [] } }, itWords: function (l) { return String(l.desc || ""); }, itCodeOf: function (l) { return String(l.code || ""); }, dmy: String, localDay: String, pricedLines: function () { return lines; }, chFreight: function (x) { return x.freight; }, chFurtherOff: function () { return 0; }, chOffLabel: function () { return ""; }, qPicNow: function () { return ""; },
  billDiscBlind: function () { return false; }, billFreightTo: function () { return "Client"; }, nAmt: Number, prodByCode: function () { return {}; }, hisabExtra: function () { return 0; }, chValue: null };
var A = new Function("ctx", "with (ctx) { var _gxCache = null, _gxN = -1; " + ["gstxCk", "gstxMap", "gstxPreOn", "gstxOn", "chGstx", "chGstxLabel", "chGstxBase", "challanNet", "oneDocData", "billSheetData"].map(fn).join("\n") + " return { g: chGstx, l: chGstxLabel, b: chGstxBase, net: challanNet, one: oneDocData, bill: billSheetData }; }")(base);
var g = Math.round(248080 * 0.18);
H.ok("18% of the TOTO lines only", A.g(c) === g && g === 44654 && A.l(c) === "GST 18% on TOTO");
var d = A.one("ch", "c1", "X");
H.ok("challan PDF / Excel: GST is its own line, and the total is the account's figure", d.extra.some(function (e) { return e.t === "GST 18% on TOTO" && e.a === g; }) && d.total === A.net(c) + 300);
var b = A.bill(c);
H.ok("billing sheet: TOTO is before GST, Huliot has it inside", Math.abs(b.goodsTaxable - 249080) < 0.02 && Math.abs(b.goodsGst - (g + 180)) < 0.02);
H.ok("billing sheet: goods total = the account's goods", b.goods === A.net(c));
aud.push({ id: "GX-2", createdAt: "2026-12-22T15:00:00Z", action: "hisab:gstx", detail: JSON.stringify({ chId: "c1", brand: "TOTO", on: 0 }) });
H.ok("unticked: nothing extra, billing sheet as before", A.one("ch", "c1", "X").extra.length === 1 && Math.abs(A.bill(c).goodsTaxable - Math.round(249260 / 1.18 * 100) / 100) < 0.01);
aud.pop();
var K = new Function("ctx", "with (ctx) { var _gxCache = null, _gxN = -1; " + ["gstxCk", "gstxMap", "gstxPreOn", "gstxOn", "chGstx", "challanNet"].map(C.fn).join("\n") + " return challanNet; }")({ S: base.S, PRODUCTS: [1], pricedLines: base.pricedLines, hisabExtraOf: function () { return 0; }, frxBilled: function () { return 300; }, isJobLine: function () { return false; } });
H.ok("Collect asks for the same figure as the CRM", K(c) === A.net(c) + 300);
var vb = fn("viewBilling");
H.ok("HISAB card: total and line carry it", /chTotal = sub \+ frt - xOff \+ gx/.test(vb) && /esc\(chGstxLabel\(c\)\)/.test(vb));
H.ok("brand strip says it and has the tick", /\+ GST 18%/.test(fn("cbdStripHtml")) && /data-act="hsb-gstx"/.test(fn("cbdStripHtml")));
H.ok("statement PDF: line and total", /total \+= chGstx\(c\)/.test(T.js));
H.ok("finalise window: total includes it, live too", /money\(goods \+ frt \+ chGstx\(c\)\)/.test(T.js) && /hsb_gst/.test(fn("hsbDiscPaint")) && /hsb_gst/.test(fn("hsbExtraPaint")));
/* nobody adds up a delivery by hand without it again */
H.ok("no total is built as goods + freight - discount without the tick", (T.js.match(/sub \+ frt - xOff(?! \+ (gx|chGstx\(c\)))/g) || []).length === 1);
H.done();
