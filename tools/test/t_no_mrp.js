/* CRM 6.9.1141 - HIS RULE: "never add a item without MRP, it must be price with item" and "show me items without price in crm". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
H.ok("product form refuses a blank price", /if \(pPrice === ""\) \{ toast\("Put the MRP/.test(js));
H.ok("price-list import skips codes with no price", /_po = _po\.filter\(function \(l\) \{ return l\.price > 0; \}\)/.test(js));
H.ok("a new product from a purchase bill needs its MRP", /a new product needs its MRP \/ list price/.test(js));
var P = [{ code: "B", price: 0, brand: "TOTO" }, { code: "A", price: "", brand: "TOTO" }, { code: "C", price: 50, brand: "X" }, { code: "D", brand: "Geberit" }];
var r = new Function("ctx", "with (ctx) { " + fn("catNoPriceRows") + " return catNoPriceRows; }")({ PRODUCTS: P })();
H.ok("the no-price list holds only those with no price, by brand then code", r.map(function (p) { return p.code; }).join() === "D,A,B");
H.ok("Catalogue check shows it with an Excel", /catNoPriceHtml\(\)/.test(fn("catCheckHtml")) && /act === "cat-noprice-xlsx"/.test(js));
H.done();
