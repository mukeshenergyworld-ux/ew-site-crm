/* CRM 6.9.1082 - his words: "fix for all, its still showing 4.9, do fix that 5% on basic or other all %age on basic for all". */
var H = require("./harness.js");
var G = H.lift("team", ["partnerClientRows"], { dkey: function (s) { return String(s || "").toLowerCase().trim(); } }, []);
var g = G.partnerClientRows({ rows: [
  { client: "C", brand: "Drain Chambers", ymd: "2026-09-12", base: 120000, ebase: 100000, inc: 5000, parts: { "5": { rate: 5, eb: 100000, inc: 5000, brands: ["Drain Chambers"] } } },
  { client: "C", brand: "DRP", ymd: "2026-09-20", base: 60000, ebase: 50000, inc: 2100, parts: { "4.2": { rate: 4.2, eb: 50000, inc: 2100, brands: ["DRP"] } } },
  { client: "C", brand: "DRP", ymd: "2026-10-08", base: -10000, ebase: -10000, inc: -420, ret: true, parts: { "4.2": { rate: 4.2, eb: -10000, inc: -420, brands: ["DRP"] } } },
  { client: "D", brand: "Heliroma", ymd: "2026-09-12", base: 20000, ebase: 20000, inc: 1000, parts: { "5": { rate: 5, eb: 20000, inc: 1000, brands: ["Heliroma"] } } }
] }, "ALL");
var c = g.filter(function (x) { return x.client === "C"; })[0], d = g.filter(function (x) { return x.client === "D"; })[0];
H.eq("two rates, two lines", c.rateLines.length, 2);
H.eq("5% line is Basic Amt x 5%", Math.round(c.rateLines[0].eb * 0.05), Math.round(c.rateLines[0].inc));
H.eq("4.2% line is net of its return", Math.round(c.rateLines[1].eb), 40000);
H.eq("...and its incentive is Basic Amt x 4.2%", Math.round(c.rateLines[1].inc), 1680);
H.eq("lines add up to the client", Math.round(c.rateLines[0].inc + c.rateLines[1].inc), Math.round(c.inc));
H.eq("one rate: the rate itself", d.pct, 5);
var src = H.read("team").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("a return naming no challan reverses at what that brand earned", /if \(!rCh\) \{ var _ce = clBr\[dkey\(x\.brand\)\]; _rr = _ce && _ce\.eb > 0 \? \(_ce\.inc \/ _ce\.eb \* 100\) : 0; \}/.test(src));
H.ok("the statement prints a line per rate", /if \(_multi\) g\.rateLines\.forEach/.test(src));
H.done();
