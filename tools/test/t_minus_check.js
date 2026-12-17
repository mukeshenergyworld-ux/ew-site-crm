/* CRM 6.9.1143 - HIS WORDS: "double check the stock thing, its still show some items in minus ... how to make provision to properly cross check it". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var PR = { A: { desc: "Saddle Fixture Clamp 25", brand: "Accessory" }, B: { desc: "Saddle Fixture Clamp 25mm", brand: "Accessory" }, C: { desc: "HR PIPE 50", brand: "Heliroma" }, D: { desc: "XLPE AL WRAP 20/6", brand: "Accessory" } };
var stubs = {
  stkPositions: function () { return {
    A: { onhand: -400, zeroed: true, counted: true, countedOn: "2026-09-25", desc: "" },
    B: { onhand: 380, zeroed: false, counted: true, countedOn: "2026-09-25", desc: "" },
    C: { onhand: -50, zeroed: false, counted: true, countedOn: "2026-10-01", desc: "" },
    D: { onhand: -680, zeroed: false, counted: true, countedOn: "2026-09-25", desc: "" } }; },
  stkOpenLast: function () { return { C: { qty: 10 }, D: { qty: 0 }, B: { qty: 380 } }; },
  stockDeliveredByCode: function () { return { A: 400, C: 60, D: 1556 }; },
  stockReturnedByCode: function () { return { D: 676 }; },
  stockMovementByCode: function () { return { m: { C: 10, D: 200, B: 380 } }; },
  prodByCode: function (k) { return PR[k]; }
};
var rows = new Function("ctx", "with (ctx) { " + fn("stkWords") + fn("stkSim") + fn("stkMinusRows") + " return stkMinusRows; }")(stubs)();
H.ok("only the products below zero, worst first", rows.map(function (r) { return r.code; }).join() === "D,A,C");
var a = rows.filter(function (r) { return r.code === "A"; })[0], c = rows.filter(function (r) { return r.code === "C"; })[0], d = rows[0];
H.ok("never counted is named as such", a.why === "never" && a.countQ === null);
H.ok("counted, nothing bought since: 'no purchase'", c.why === "nobuy" && c.inn === 0 && c.countQ === 10);
H.ok("counted, bought, still short: 'short'", d.why === "short" && d.inn === 200 && d.out === 1556 && d.back === 676);
H.ok("a surplus product with the same name in the same brand is offered as 'maybe billed as'", a.alt && a.alt.k === "B" && a.alt.q === 380);
H.ok("another brand is never offered", !c.alt);
var sim = new Function(fn("stkWords") + fn("stkSim") + " return [stkSim(stkWords(\"XLPE AL WRAP 20/6\"), stkWords(\"XLPE AL WRAP 25/6\")), stkSim(stkWords(\"US ELBOW 110/87 Deg\"), stkWords(\"US ELBOW 110/87 Deg.\"))];")();
H.ok("a different size is never offered; a trailing dot does not matter", sim[0] === 0 && sim[1] === 1);
H.ok("Stock header has the minus button and the view", /data-act="stk-minus"/.test(js) && /S\.stkView === "minus"\) return h \+ stkMinusHtml\(\)/.test(js));
H.ok("Count now saves a physical count like the count screen", /type: "opening", rows: \[row\]/.test(fn("stkMinusSave")));
H.ok("6.9.1144 - bills not uploaded come first in the minus check", /Step 1 &middot; /.test(fn("stkMinusHtml")) && /data-act="stk-nag-go"/.test(fn("stkMinusHtml")));
H.done();
