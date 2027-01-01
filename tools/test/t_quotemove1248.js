/* 6.9.1248 - a quote line can be moved; the saved order and the paper follow. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), src = RAW.replace(/\/\*[\s\S]*?\*\//g, " "), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var M = new Function("brandByCode", fn("qzBrands") + fn("qzByBrand") + fn("qzMove") + " return qzMove;")(function () { return ""; });
var mk = function (t) { return { items: t.split("").map(function (c) { return { code: c, brand: c < "a" ? "T" : "G" }; }) }; }, cs = function (z) { return z.items.map(function (i) { return i.code; }).join(""); };
var z = mk("ABCDEFG"); M(z, z.items[4], 1); ok(cs(z) === "AEBCDFG" && z.mo === 1, "item 5 put at 2, the others keep their order");
z = mk("ABC"); ok(!M(z, z.items[0], -1) && cs(z) === "ABC" && !z.mo, "the first item cannot go higher");
z = mk("ABC"); M(z, z.items[0], 1); ok(cs(z) === "BAC", "one step down");
z = mk("AaBbC"); M(z, z.items[4], 0); ok(cs(z) === "CABab", "two brands mixed: moves inside its own brand, nothing lost");
z = mk("AaBbC"); M(z, z.items[3], 0); ok(cs(z) === "ABCba", "the second brand too");
ok(/savedItems\[0\]\.mo = 1/.test(src) && /Number\(i\.mo\) === 1; \}\) \? rows\.slice\(\)/.test(src), "saved with the quote, and the PDF keeps it");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
