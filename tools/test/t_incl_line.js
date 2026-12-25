/* CRM 6.9.1176 - HIS WORDS: "some item we need to show as item delivered only, as that item is included in project ... just mention qty delivered only, hide item amt from total". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var R = path.join(__dirname, "..", "..");
function lib(p) { var js = fs.readFileSync(path.join(R, p), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
  return { js: js, fn: function (n) { var i = js.indexOf("function " + n + "("); if (i < 0) throw new Error(n); var d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); } }; }
var T = lib("team/app.src.js"), fn = T.fn;
var base = { isJobLine: function (i) { return !!i.job; }, isManualLine: function () { return false; }, noBrandLine: function () { return false; }, productBrandByCode: function () { return "FIMA"; },
  clientDiscountOn: function () { return 53; }, localDay: function (d) { return d; }, realBrand: function (p) { return p.brand; }, rateDayOf: function (c) { return c.createdAt; }, lineBrand: function () { return "FIMA"; },
  rateOnFileOn: function () { return 53; }, clientDiscount: function () { return 53; }, productListByCode: function () { return 0; }, S: { data: { challans: [], returns: [] } } };
var F = new Function("ctx", "with (ctx) { var INCL_TXT = ' (included in project)'; " + (T.js.match(/var TK_CH_RX = [^\n]*;/) || [''])[0] + "" + ["tkIsTool", "inclWord", "pricedLines", "chNoReprice", "lineStoredZero", "chDiscGap", "chRepriced", "brandSplit", "inclApply", "inclGoods", "itemFixApply", "cbdBrands", "offPresetLines"].map(fn).join("\n") +
  " return { w: inclWord, pl: pricedLines, gap: chDiscGap, rep: chRepriced, bs: brandSplit, ap: inclApply, g: inclGoods, fix: itemFixApply, cb: cbdBrands, op: offPresetLines }; }")(base);
var c = { id: "c1", customerName: "X", createdAt: "2026-12-01", itemsJson: JSON.stringify([
  { code: "F2463", desc: "Built-in body", qty: 1, rate: 210908, disc: 53, brand: "FIMA" }, { code: "F1", desc: "Mixer", qty: 2, rate: 1000, brand: "FIMA" }, { code: "", desc: "Fitting", job: 1, qty: 1, rate: 500, disc: 0 }]) };
var sum = function (ch) { return F.pl(ch, "X").reduce(function (a, x) { return a + x.amt; }, 0); };
var was = sum(c);
H.ok("before: the item is charged at 99,127", was === 99127 + 940 + 500);
var r = F.ap(c, { 0: 1, 2: 1 }, "M", "d"), c2 = Object.assign({}, c, { itemsJson: JSON.stringify(r.items) });
var x = F.pl(c2, "X").filter(function (l) { return l.code === "F2463"; })[0];
H.ok("ticked: quantity stays, no amount", x.qty === 1 && x.amt === 0 && x.rate === 0 && x.incl === 1 && x.desc === "Built-in body (included in project)");
H.ok("the total drops by exactly that item", sum(c2) === was - 99127);
H.ok("job work cannot be ticked", r.add.length === 1 && !r.items[2].incl);
H.ok("a reader that knows nothing of it also counts 0 (rate is 0 on the line)", r.items[0].rate === 0 && r.items[0].incl.rate === 210908 && r.items[0].disc === 53);
H.ok("untick puts the same price and discount back, nothing left over", JSON.stringify(F.ap(c2, {}, "M", "d").items) === c.itemsJson);
H.ok("saving twice changes nothing", F.ap(c2, { 0: 1 }, "M", "d").add.length === 0 && F.ap(c2, { 0: 1 }, "M", "d").items[0].incl.rate === 210908);
var z = Object.assign({}, c2, { itemsJson: JSON.stringify([Object.assign({}, r.items[0], { disc: 0 })]) });
H.ok("never offered a re-price", F.rep(z)[0].disc === 0 && F.rep(z)[0].rate === 0 && !(F.gap(z) || { n: 0 }).n);
H.ok("no brand discount row for it", F.bs(F.pl(c2, "X"))[0].n === 1 && F.cb(c2, "X")[0].lines.length === 1);
H.ok("not flagged off preset", F.op(z, "X").length === 0);
var fx = F.fix(c2, "X", 0, { code: "F9", desc: "Other body", price: 5000, brand: "FIMA" }, 0, false, "", "M", "d");
H.ok("changing the item keeps it delivered only, new price behind it", fx[0].rate === 0 && fx[0].incl.rate === 5000 && fx[0].code === "F9");
/* a return of it credits nothing, in all three apps */
var ret = { customerName: "X", challanNo: "1", createdAt: "2026-12-20" }, ch = { customerName: "X", challanNo: "1", receiptReceived: "Y", createdAt: "2026-12-01", itemsJson: c2.itemsJson };
["collect/index.src.html", "challan/index.src.html"].forEach(function (p) {
  var A = lib(p), ctx = { rnSourceLines: function () { return [ch]; }, num: function (v) { return Number(v) || 0; }, PRODUCTS: [{ code: "F2463", price: 210908, brand: "FIMA" }], fimaFinGet: function () { return null; },
    retProd: function () { return { price: 210908, brand: "FIMA" }; }, realBrand: function () { return "FIMA"; }, clientDiscount: function () { return 53; }, clientDiscountOn: function () { return 53; }, d10: String, rnNet: function (a, d, q) { return a * (1 - d / 100) * q; }, retPriceReady: function () { },
    isJobLine: base.isJobLine, noBrandLine: base.noBrandLine, productBrandByCode: base.productBrandByCode, localDay: String };
  var G = new Function("ctx", "with (ctx) { " + A.fn("rnPriceOf") + A.fn("pricedLines") + " return { p: rnPriceOf, l: pricedLines }; }")(ctx);
  H.ok(p.split("/")[0] + ": return credits 0, not the catalogue price", G.p({ code: "F2463", qty: 1 }, ret, [ch]).amt === 0 && G.p({ code: "F2463", qty: 1, rate: 0 }, ret, [ch]).amt === 0);
  H.ok(p.split("/")[0] + ": same total as the CRM", G.l(c2, "X").reduce(function (a, l) { return a + l.amt; }, 0) === sum(c2));
});
base.S.data.challans = [ch]; base.dkey = function (s) { return String(s).toLowerCase(); }; base.retProd = function () { return { code: "F2463", price: 210908, brand: "FIMA" }; };
var RL = new Function("ctx", "with (ctx) { " + fn("retSourceLine") + fn("returnLines") + " return returnLines; }")(base);
H.ok("CRM: return credits 0", RL(Object.assign({ itemsJson: '[{"code":"F2463","qty":1}]' }, ret))[0].amt === 0);
/* papers and screens */
H.ok("card: owner's button and the word Included", /admin \? '<button class="btn sm ghost" data-act="ch-incl"/.test(fn("viewBilling")) && /x\.incl \? inclWord\(x\) : money\(x\.amt\)/.test(fn("viewBilling")));
H.ok("save: owner only, month lock asked, audit row", /act === "ch-incl-save"\) \{\s*if \(!roleIs\("admin"\)\)/.test(T.js) && /lockRefusal\("challans", _inew\)/.test(T.js) && /auditFact\("hisab:incl"/.test(T.js));
H.ok("statement PDF, challan PDF, billing sheet say Included", /x\.incl \? inclWord\(x\) : \(isRet/.test(T.js) && /x\.incl \? inclWord\(x\) : RS\(x\.amt\)/.test(fn("oneDocPaint")) && /r\.incl \? inclWord\(r\)/.test(T.js));
/* the challan PDF, real jsPDF */
global.window = global; global.self = global; global.jspdf = require(path.join(R, "assets/jspdf/jspdf.umd.min.js"));
var doc = new (global.jspdf.jsPDF)({ unit: "mm", format: "a4" });
var paint = new Function("ctx", "with (ctx) { " + fn("inclWord") + fn("oneDocPaint") + " return oneDocPaint; }")({ nAmt: Number, qShow: String });
paint({ doc: doc, F: function (w) { doc.setFont("helvetica", w); }, uni: false, L: 16, R: 194, PGH: 297 }, { no: "T/1", ref: "", ret: false, lines: F.pl(c2, "X"), extra: [], total: sum(c2), totalWord: "Challan total" }, null, 40);
var out = doc.output();
H.ok("PDF: Included printed, the item's amount is not", out.indexOf("(Included)") > 0 && out.indexOf("99,127") < 0 && out.indexOf("2,10,908") < 0 && out.indexOf("1,440") > 0);
if (process.env.INCL_PDF) fs.writeFileSync(process.env.INCL_PDF, Buffer.from(doc.output("arraybuffer")));
/* 6.9.1186 - "tools never sold" */
var tc = { id: "t1", customerName: "X", createdAt: "2026-12-20", itemsJson: JSON.stringify([{ code: "PC1632", desc: "Pipe Cutter 16/32", qty: 2, rate: 1030, disc: 0, brand: "HELIROMA" }, { code: "F1", desc: "Mixer", qty: 1, rate: 1000, disc: 0, brand: "FIMA" }]) };
var tr = F.ap(tc, { 0: 1 }, "M", "d"), tl = F.pl(Object.assign({}, tc, { itemsJson: JSON.stringify(tr.items) }), "X").filter(function (l) { return l.code === "PC1632"; })[0];
H.ok("a tool of ours: no charge, quantity kept, says it must come back", tl.amt === 0 && tl.qty === 2 && tl.incl === 2 && /our tool, to be returned/.test(tl.desc) && F.w(tl) === "Returnable" && tr.items[0].incl.rate === 1030);
H.ok("the other item on that challan is still charged", F.pl(Object.assign({}, tc, { itemsJson: JSON.stringify(tr.items) }), "X").reduce(function (a, l) { return a + l.amt; }, 0) === 1000);
/* 6.9.1187 - "marked returnable if necessary by admin, otherwise its chargeable" */
var C = lib("challan/index.src.html"), G = new Function("num", C.js.match(/var TK_CH_RX = [^\n]*;/)[0] + C.fn("tkIsTool") + C.fn("toolMark") + " return toolMark;")(function (v) { return Number(v) || 0; });
var t1 = { code: "PRESSMANUAL", desc: "Manual Punching Tool", qty: 1, rate: 11505 }, v1 = { code: "K1", desc: "Ball valve", qty: 3, rate: 200 };
H.ok("Challan app: no tool is made free by itself", !/toolFree/.test(C.js));
G(t1, "M", "d"); H.ok("marked by the owner: free, price kept behind", t1.rate === 0 && t1.incl.rate === 11505 && t1.incl.tool === 1);
G(t1, "M", "d"); H.ok("tapped again: charged at the same price", t1.rate === 11505 && !t1.incl);
G(v1, "M", "d"); H.ok("goods cannot be marked", v1.rate === 200 && !v1.incl);
H.ok("only the owner has the button, in both apps", /canSetPricing\(\) && !isJobLine\(l\) && tkIsTool\(l\)/.test(C.js) && /if \(S\.ch && canSetPricing\(\)\) toolMark/.test(C.js) && /_dEd && !x\.job && tkIsTool/.test(T.js) && /act === "hsb-tool"\) \{\s*if \(!roleIs\("admin"\)\)/.test(T.js));
H.ok("the save keeps the mark", /if \(l\.incl\) _o\.incl = l\.incl;/.test(C.js));
/* 6.9.1188 - three taps while the server is slow: the last state is what is saved and shown */
var sent = [], cb = [], Q = { data: { challans: [{ id: "q", itemsJson: "0", amount: 0, status: "Received" }] } };
var TS = new Function("ctx", "with (ctx) { var _toolW = {}; " + fn("toolWant") + fn("toolSave") + " return { s: toolSave, w: function () { return _toolW; } }; }")({ S: Q, _ledCache: 1,
  save: function (t, r) { sent.push(r.itemsJson); return { then: function (a) { cb.push(function () { Q.data.challans[0] = Object.assign({}, r); a(); }); } }; } });
["1", "2", "3"].forEach(function (v) { TS.s({ id: "q", itemsJson: v, amount: Number(v) }); });
H.ok("quick taps: shown at once, one save on its way", sent.join() === "1" && Q.data.challans[0].itemsJson === "3");
cb.shift()(); H.ok("the first reply does not put the old line back; the newest goes next", sent.join() === "1,3" && Q.data.challans[0].itemsJson === "3");
cb.shift()(); H.ok("settled on the last tap, nothing waiting", sent.length === 2 && !cb.length && Q.data.challans[0].itemsJson === "3" && !TS.w().q);
H.done();
