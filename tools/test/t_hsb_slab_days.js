/* CRM 6.9.1146 - HIS WORDS: "under hisab show only client with pending payment, categories in slabs and days". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
function blk(a, b) { var i = js.indexOf(a); return js.slice(i, js.indexOf(b, i)); }
var defs = blk("  var HSB_SLABS = [", "  function hsbSlabOf(");
var F = new Function("S", "money", "esc", defs + fn("hsbSlabOf") + fn("hsbDaysOf") + fn("hsbGridHtml") + " return { s: hsbSlabOf, d: hsbDaysOf, g: hsbGridHtml };")(
  { hsbSlab: "", hsbDays: "" }, function (v) { return "Rs" + Math.round(v); }, function (x) { return String(x); });
H.ok("amount slabs: 2.5 lakh, 1.5 lakh, 60k, 12k, 0", F.s(250000) === "s4" && F.s(150000) === "s3" && F.s(60000) === "s2" && F.s(12000) === "s1" && F.s(0) === "");
H.ok("days: 10, 45, 75, 140", F.d({ ag: { oldest: 10 } }) === "d0" && F.d({ ag: { oldest: 45 } }) === "d1" && F.d({ ag: { oldest: 75 } }) === "d2" && F.d({ ag: { oldest: 140 } }) === "d3");
var g = F.g([{ due: 250000, ag: { oldest: 140 } }, { due: 210000, ag: { oldest: 120 } }, { due: 12000, ag: { oldest: 10 } }]);
H.ok("grid counts the cell 2 lakh+ x 90+ as 2 clients", /data-s="s4" data-d="d3"[^>]*><b>2<\/b>/.test(g));
H.ok("grid shows the grand total", /<b>3<\/b><div style="font-size:12px">Rs472000/.test(g));
H.ok("the list keeps only those who owe", /_all = _all\.filter\(function \(r\) \{ return r\.due > 0\.5; \}\)/.test(js));
H.ok("the greyed rest under the list is gone; a filter hides, and says how many", /are hidden by the filter/.test(js) && /if \(false\) \{/.test(js));
H.ok("one section per slab", /xlTable\("ageing-" \+ sl\.k/.test(js));
H.ok("tap handler", /act === "hsb-grid"/.test(js));
H.done();
