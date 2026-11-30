/* CRM 6.9.1079 - his words: "I have preset plumber incentive from start date and press ok, still its not calculating his
   incentive, do fix for all partners such issue". Deliveries before the card's first day pay the client's own rate; the
   ticked lines get the card's rate written onto the row of those days - in place, discount and start date kept - and a
   day with no row gets a new row from its first such day. */
var H = require("./harness.js");
var rows = {
  "c|huliot": [{ id: "D1", client: "C", brand: "Huliot", pct: 45, notes: '{"from":"2026-09-12"}' }]
};
var ctx = {
  discRowOn: function (cl, b, day) { var r = rows[cl.toLowerCase() + "|" + b.toLowerCase()]; if (!r) return null; return day >= "2026-09-12" ? r[0] : null; },
  discOwn: function (r, b) { return r && r.brand.toLowerCase() === b.toLowerCase(); },
  incMap: function (r) { try { return JSON.parse(r.notes || "{}"); } catch (e) { return {}; } },
  dkey: function (s) { return String(s || "").toLowerCase().trim(); },
  mintId: function () { return "NEW"; }
};
var F = H.lift("team", ["ogapRows"], ctx, []);
var out = F.ogapRows([
  { cl: "C", role: "plumber", brands: [{ brand: "Huliot", rate: 5, days: { "2026-09-12": 1, "2026-09-20": 1 } }] },
  { cl: "C", role: "exec", brands: [{ brand: "Huliot", rate: 1, days: { "2026-09-12": 1 } }] },
  { cl: "C", role: "architect", brands: [{ brand: "Accessory", rate: 2, days: { "2026-08-02": 1, "2026-07-20": 1 } }] }
]);
H.eq("one write for the Huliot row, however many men and days", out.filter(function (r) { return r.id === "D1"; }).length, 1);
var d1 = JSON.parse(out[0].notes);
H.eq("plumber gets the card rate", d1.plumber, 5);
H.eq("executive gets it, ticked", d1.exec + "/" + d1.execOn, "1/1");
H.eq("start date kept", d1.from, "2026-09-12");
H.eq("discount kept", out[0].pct, 45);
var n = out.filter(function (r) { return r.id === "NEW"; })[0];
H.ok("a day with no row gets a new row", !!n);
H.eq("...from its first such day", JSON.parse(n.notes).from, "2026-07-20");
H.eq("...at no discount, as it was", n.pct, 0);
var src = H.read("team").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("only deliveries before the card, by their lines", /rateDayOf\(c\) < st/.test(src) && /pricedLines\(c, c\.customerName\)\.forEach/.test(src));
H.ok("a rate he typed is never touched", /if \(typed > 0\) return;/.test(src));
H.ok("returns come off: worked by the book", /back = \(bk\.reversed \|\| 0\) - x\.wasRet/.test(src) && /x\.inc = Math\.max\(0, net\)/.test(src));
H.ok("the list says what the returns take back", /Returns take back/.test(src));
H.ok("owners' own executive lines left out", /m\.role === "exec" && admins\.indexOf/.test(src));
H.ok("the client panel carries the note", /h \+= ogapNote\(cl\)/.test(src));
H.ok("apply asks first", /act === "ogap-apply"[\s\S]{0,900}askSheet\(/.test(src));
H.done();
