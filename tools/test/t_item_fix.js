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
H.ok("the choice is offered: show / don't show", /name="if_show" value="1" checked/.test(m) && /name="if_show" value="0"/.test(m));
H.ok("save writes the challan and an audit row", /save\("challans", _fnew\)/.test(js) && /auditFact\("hisab:itemfix"/.test(js));
H.done();
