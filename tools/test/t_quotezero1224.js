/* 6.9.1224 - "price not updated in pdf, only pic updated, why" */
var H = require("./harness.js"), PR = { A: 13900, B: 6100, C: 0 };
function W(items, st, pct) {
  var q = { id: "q", status: st || "Draft", items: JSON.stringify(items), net: 0, gross: 0, total: 0, discountPct: pct || 0 }, sv = [];
  var f = H.lift("team", ["qLineDisc", "qLineNet", "qItems", "qZeroFill", "qZeroFix"], { S: { data: { quotes: [q] } }, prodByCode: function (c) { return c in PR ? { price: PR[c] } : null; }, GST: 0.18, save: function (t, r) { sv.push(r); }, auditFact: function () { return Promise.resolve(); }, plural: function (n, w) { return n + w; }, money: String, toast: function () { } });
  return { q: q, n: f.qZeroFix("q"), sv: sv, L: f.qItems(q), f: f };
}
var a = W([{ code: "A", qty: 1, price: 0, bd: 57 }, { code: "B", qty: 2, price: 0, bd: 57 }]);
H.ok("both take the MRP, the 57% stays", a.n === 2 && a.L[0].price === 13900 && a.L[0].bd === 57); H.ok("totals worked out again, by the line", a.q.gross === 26100 && a.q.net === 5977 + 2 * 2623 && a.q.total === Math.round(a.q.net * 1.18) && a.sv.length === 1);
var b = W([{ code: "A", qty: 1, price: 12000, bd: 0 }]); H.ok("a price already quoted is never changed", b.n === 0 && b.L[0].price === 12000 && !b.sv.length);
H.ok("no price on the list yet, or not on it: left alone", W([{ code: "C", qty: 1, price: 0 }, { code: "Z", qty: 1, price: 0 }]).n === 0); H.ok("won and lost quotes stay as they were", W([{ code: "A", qty: 1, price: 0 }], "Won").n === 0 && W([{ code: "A", qty: 1, price: 0 }], "Lost").n === 0);
H.ok("given free (100%): stays free", W([{ code: "A", qty: 1, price: 0, disc: 100 }]).n === 0); var o = W([{ code: "A", qty: 1, price: 0, bd: 0, optional: 1 }, { code: "B", qty: 1, price: 0, bd: 0 }]); H.eq("an option is priced but not summed", o.q.net, 6100);
H.eq("the diameter sign prints", H.lift("team", ["pdfSafe"], {}).pdfSafe("pipe (\u03A6150 mm)"), "pipe (\u00D8150 mm)");
H.done();
