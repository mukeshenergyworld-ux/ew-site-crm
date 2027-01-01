/* 6.9.1253 - one standard discount for a brand, for every client without his own; the same rule in the four apps. */
var H = require("./harness"), ROWS = [{ id: "D-1-1798800000000", client: "#STANDARD#", brand: "TECE", pct: "25", notes: '{"from":"2027-01-01"}' }, { id: "D-2-1798700000000", client: "Own", brand: "TECE", pct: "10", notes: '{"from":"2026-10-01"}' }, { id: "D-3-1798700000000", client: "Zero", brand: "TECE", pct: "", notes: "" }];
["team", "visit", "challan", "collect"].forEach(function (app) {
  var S = { data: { discounts: ROWS } }, ix = {}; ROWS.forEach(function (r) { var k = r.client.toLowerCase() + "||" + r.brand.toLowerCase(); (ix[k] = ix[k] || []).push(r); });
  var F = H.lift(app, ["discRowsFor", "discRowOn", "discFrom", "incMap"], { S: S, dkey: function (s) { return String(s == null ? "" : s).trim().toLowerCase(); }, dscIndex: function () { return ix; }, dupAliasMap: function () { return { byName: {}, aliasOf: {} }; }, dgKey: function (s) { return String(s).toLowerCase(); }, discPick: function (L) { return L[0]; }, discStamp: function () { return 0; } }, []);
  var g = function (c, b, d) { var r = F.discRowOn(c, b, d); return r ? r.pct + "|" + r.id + "|" + r.client : null; };
  H.eq(app + ": a client without a TECE row reads 25%, as a copy of his own", g("New Man", "TECE", "2027-01-05"), "25||New Man");
  H.eq(app + ": not before its day", g("New Man", "TECE", "2026-12-31"), null);
  H.ok(app + ": his own rate wins, a blank one too", /^10/.test(g("Own", "TECE", "2027-01-05")) && /^\\|D-3/.test(g("Zero", "TECE", "2027-01-05")));
  H.eq(app + ": other brands have no standard", g("New Man", "TOTO", "2027-01-05"), null);
  H.eq(app + ": the incentive card does not read it", g("#INCENTIVE CARD#", "TECE", "2027-01-05"), null);
});
H.done();
