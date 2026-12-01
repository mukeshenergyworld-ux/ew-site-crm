/* CRM 6.9.1081 - his words: "instead of 4.9% show 5% on basic amt (amt before gst), for all"; his answer "Basic Amt for all". */
var H = require("./harness.js");
var F = H.lift("team", ["incBasicF"], {}, []);
H.eq("before the card: amount before GST", Math.round(F.incBasicF("2026-09-12") * 1180), 1000);
H.eq("after the card: the same", Math.round(F.incBasicF("2026-11-12") * 1180), 1000);
var G = H.lift("team", ["partnerClientRows"], { dkey: function (s) { return String(s || "").toLowerCase().trim(); } }, []);
var g = G.partnerClientRows({ rows: [
  { client: "C", brand: "Huliot HT PRO", ymd: "2026-09-12", base: 152916, ebase: 100000, inc: 5000 },
  { client: "C", brand: "Accessory", ymd: "2026-10-03", base: 5453, ebase: 0, inc: 0 },
  { client: "C", brand: "Huliot HT PRO", ymd: "2026-10-08", base: -20000, ebase: -20000, inc: -1000, ret: true }
] }, "ALL")[0];
H.eq("Basic Amt column is the part that earns", Math.round(g.base), 80000);
H.eq("rate reads the brand's own 5%, not an average", Math.round(g.pct * 10) / 10, 5);
H.eq("the business is still kept", Math.round(g.biz), 138369);
var src = H.read("team").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("a delivery line adds to the earning base only when it earns", /if \(_lr > 0\) \{\s*var _leb = x\.amt[\s\S]{0,120}?ebase \+= _leb/.test(src));
H.ok("a return takes its earning base off too", /if \(_rr > 0\) \{\s*var _reb = x\.amt[^;]*;\s*rEb \+= _reb/.test(src) && /ebase: -rEb/.test(src));
H.done();
