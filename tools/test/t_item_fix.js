/* CRM 6.9.1140 - HIS WORDS: "if found wrong item selected, then how to change item at this stage, also option that changes to be mention in statement or not, make a provision for both". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var ap = new Function("ctx", "with (ctx) { " + fn("itemFixApply") + " return itemFixApply; }")({
  productBrandByCode: function (c) { return c[0] === "T" ? "TOTO" : "Jaquar"; }, realBrand: function (p) { return p.brand; } });
var c = { itemsJson: JSON.stringify([{ code: "T1", desc: "Wrong thermostat", qty: 2, rate: 80300, disc: 45 }, { code: "T2", desc: "Body shower", qty: 2, rate: 23600 }]) };
var a = ap(c, "X", 0, { code: "T9", desc: "Right thermostat", price: 70000, unit: "Pc", brand: "TOTO" }, 0, true, "wrong code", "Mukesh", "2026-12-16");
H.ok("the line becomes the right product at its catalogue rate, same qty", a[0].code === "T9" && a[0].rate === 70000 && a[0].qty === 2);
H.ok("same brand keeps the line's own discount", a[0].disc === 45);
H.ok("the old line is kept on it, with show and note", a[0].was.code === "T1" && a[0].was.desc === "Wrong thermostat" && a[0].was.show === 1 && a[0].was.note === "wrong code");
H.ok("the other line is untouched", a[1].code === "T2");
var b = ap(c, "X", 0, { code: "J1", desc: "Jaquar valve", price: 500, brand: "Jaquar" }, 3, false, "", "M", "d");
H.ok("another brand: no line discount, so the client's preset applies; qty typed wins", !("disc" in b[0]) && b[0].qty === 3 && b[0].was.show === 0);
var twice = ap({ itemsJson: JSON.stringify(a) }, "X", 0, { code: "T8", desc: "Third", price: 1, brand: "TOTO" }, 0, false, "", "M", "d");
H.ok("changed twice: the ORIGINAL item is what is remembered", twice[0].was.code === "T1" && twice[0].was.show === 0);
var pl = fn("pricedLines");
H.ok("statement: shown change reads (in place of ...)", /\(in place of " \+ i\.was\.desc \+ "\)"/.test(pl));
H.ok("statement: hidden change adds nothing to the line", /Number\(i\.was\.show\) === 1 && i\.was\.desc/.test(pl));
var vb = fn("viewBilling");
H.ok("HISAB card: Change item, owner only", /\(admin \? '<button class="btn sm ghost" data-act="ch-itemfix"/.test(vb));
H.ok("HISAB card: owner sees a hidden change marked", /changed &middot; not on statement/.test(vb));
var m = fn("modalItemFix");
H.ok("the choice is offered: show / don't show", /name="if_show" value="1"' \+ \(hsb \? "" : " checked"\)/.test(m) && /name="if_show" value="0"/.test(m));
H.ok("save writes the challan and an audit row", /save\("challans", _fnew\)/.test(js) && /auditFact\("hisab:itemfix"/.test(js));
/* 6.9.1190 - "if some item entered wrongly and have to change at this stage" */
var qa = new Function(fn("itemQtyApply") + fn("itemsGross") + " return { q: itemQtyApply, g: itemsGross }; ")();
var q1 = qa.q(c, 0, 5, "", "M", "d"), q2 = qa.q({ itemsJson: JSON.stringify(q1) }, 0, 3, "", "M", "e");
H.ok("quantity only: same product, rate and discount; the first quantity is remembered", q1[0].qty === 5 && q1[0].rate === 80300 && q1[0].disc === 45 && q1[0].qwas.qty === 2 && q2[0].qty === 3 && q2[0].qwas.qty === 2);
H.ok("no quantity typed: refused", qa.q(c, 0, 0, "", "M", "d") === null && qa.g(q1) === 5 * 80300 + 2 * 23600);
H.ok("finalise sheet: Change on every line, owner only; the item can be taken off, after a yes", /_dEd && !x\.job \? '<div[^>]*><button class="btn sm ghost" data-act="hsb-item"/.test(js) && /act === "hsb-item"\) \{\s*if \(!roleIs\("admin"\)\)/.test(js) && /act === "hsb-item-off"\) \{\s*if \(!roleIs\("admin"\)\)/.test(js) && /askSheet\(\{ title: "Take this item off\?"/.test(js));
/* 6.9.1191 - "its not working": the pump's name has a line break; the box gives it back without */
var PR = [{ code: "93013371", label: "93013371 - Grundfos SCALA 2: VFD based\n \u2600 Constant Pressure" }, { code: "93013371T", label: "93013371T - Grundfos SCALA 2 Twin" }, { code: "X - 1", label: "X - 1 - Odd code" }];
var PP = new Function("PRODUCTS", "codeNow", fn("prodPick") + fn("findProduct") + " return { p: prodPick, f: findProduct };")(PR, function (c) { return c; });
var box = PR[0].label.replace(/[\r\n]/g, "");
H.ok("a picked name with a line break in it is found", PP.p(box) === PR[0] && PP.f(box) === PR[0] && PP.p("93013371 - Grundfos SCALA 2: VFD based \u2600 Constant Pressure") === PR[0]);
H.ok("the code alone, the twin, a code with a dash; a wrong text finds nothing", PP.p("93013371") === PR[0] && PP.p(PR[1].label) === PR[1] && PP.p("X - 1") === PR[2] && PP.p("Grundfos") === null && PP.p("") === null && PP.f("nothing") === null);
/* 6.9.1196 - "make provision to add product at this stage also": the seed of the form, and the way back */
(function () {
  var V = { if_line: "0", if_prod: "Grundfos CM1-45 24 L" }, E = { prodlist: {}, if_prod: { value: "" } }, P = [{ code: "A1", label: "A1 - Pipe  32", desc: "Pipe" }];
  var N = new Function("S", "PRODUCTS", "val", "el", "document", "realBrand", "prodDatalist", fn("prodPick") + fn("ifNewSeed") + fn("ifNewDone") + " return { seed: ifNewSeed, done: ifNewDone, pick: prodPick };")(
    { data: { challans: [{ id: "c1", itemsJson: JSON.stringify([{ code: "X-1", desc: "presar pump", unit: "No's", qty: 1, rate: 100000, brand: "Grundfos" }]) }] } }, P,
    function (k) { return V[k]; }, function (k) { return E[k]; }, { querySelector: function () { return { getAttribute: function () { return "c1"; } }; } }, function () { return ""; }, function () { return "LIST"; });
  var s = N.seed(); H.ok("new product form: what he typed, the wrong line's brand and unit", s.desc === "Grundfos CM1-45 24 L" && s.brand === "Grundfos" && s.unit === "No's" && s.rate === 100000);
  V.if_prod = "A1"; H.eq("a product already chosen is not copied as the new name", N.seed().desc, "presar pump");
  P.push({ code: "98", label: "98 - Grundfos\nCM1-45", desc: "x" }); N.done(P[1]);
  H.ok("saved: it is in the box and reads back as that product", E.prodlist.outerHTML === "LIST" && N.pick(E.if_prod.value) === P[1]);
})();
/* the real save(), three quick changes of one row, a slow server */
var wire = [], D = { challans: [{ id: "q", itemsJson: "0" }] }, noop = function () { };
var ctx = new Proxy({ S: { data: D, pending: 0 }, _inFlight: {}, _pkSeq: 0, Date: Date, Promise: Promise, Object: Object, Math: Math, String: String, JSON: JSON, setTimeout: setTimeout, isNaN: isNaN, console: console, undefined: undefined, _rowQ: {},
  api: function (a, b) { return new Promise(function (go) { wire.push({ v: b.row.itemsJson, ok: function () { go({ ok: true, row: Object.assign({}, b.row) }); } }); }); } }, { has: function (t, k) { return k !== "arguments"; }, get: function (t, k) { return k === Symbol.unscopables ? undefined : (k in t ? t[k] : noop); }, set: function (t, k, v) { t[k] = v; return true; } });
var sv = new Function("ctx", "with (ctx) { return (" + fn("saveCore_") + "); }")(ctx), tick = function () { return new Promise(function (r) { setTimeout(r, 5); }); };
["1", "2", "3"].forEach(function (v) { sv("challans", { id: "q", itemsJson: v }, true); });
(async function () {
  await tick(); H.ok("quick changes: the last shows at once, one request at a time", D.challans[0].itemsJson === "3" && wire.map(function (x) { return x.v; }).join() === "1");
  wire[0].ok(); await tick(); H.ok("a late first reply does not put the old row back; the second goes", D.challans[0].itemsJson === "3" && wire.map(function (x) { return x.v; }).join() === "1,2");
  wire[1].ok(); await tick(); wire[2].ok(); await tick(); H.ok("all sent in order, the newest stands", D.challans[0].itemsJson === "3" && wire.map(function (x) { return x.v; }).join() === "1,2,3" && ctx.S.pending === 0 && !Object.keys(ctx._rowQ).length);
  H.done();
})();
