/* 12 Dec 2026 - attendance from a located daily report only (CRM 6.9.1120 / Visit 1.41.0). The real shared block, both apps. */
var H = require("./harness.js");
["team", "visit"].forEach(function (app) {
  var team = [{ name: "Exec One", role: "sales" }, { name: "Store One", role: "godown" }];
  var data = { team: team, sitevisits: [], audit: [] };
  var stubs = { S: { data: data }, today: function () { return "2026-12-20"; }, ATT_FROM: "2026-10-16",
    dstr: function (x) { return String(x || "").slice(0, 10); }, dkey: function (x) { return String(x || "").trim().toLowerCase(); },
    attDow: function (d) { return new Date(d + "T12:00:00").getDay(); } };
  var F = H.lift(app, ["attVisitGeoOk", "attIsSales", "attVisitDays", "attMarks", "attDay"], stubs, ["ATT_GPS_FROM", "ATT_GPS_ACC"]);
  var self = function (who, day) { data.audit.push({ action: "att:mark", actor: who, createdAt: day + "T04:00:00Z", detail: JSON.stringify({ day: day, who: who, kind: "present", note: "self 09:40", self: 1 }) }); };
  /* Tue 15 Dec: only his own tap + a quote -> absent */
  self("Exec One", "2026-12-15");
  H.ok(app + ": own tap alone (a quotation day) is not present for a sales executive", F.attDay("Exec One", "2026-12-15", F.attVisitDays("Exec One"), F.attMarks()) === "A");
  /* Wed 16 Dec: a site visit without location -> absent, counted as nl */
  data.sitevisits.push({ createdBy: "Exec One", createdAt: "2026-12-16T06:00:00Z", lat: "", lng: "" });
  var vd = F.attVisitDays("Exec One");
  H.ok(app + ": a visit with no location does not make the day", F.attDay("Exec One", "2026-12-16", vd, F.attMarks()) === "A" && vd["2026-12-16"].nl === 1);
  /* Thu 17 Dec: located visit (accuracy 40 m) -> present; Fri 18: accuracy 1200 m -> not */
  data.sitevisits.push({ createdBy: "Exec One", createdAt: "2026-12-17T06:00:00Z", lat: 29.39, lng: 76.97, accuracy: 40 });
  data.audit.push({ action: "visit:mark", actor: "Exec One", createdAt: "2026-12-18T06:00:00Z", detail: JSON.stringify({ kind: "plumber", lat: 29.3, lng: 76.9, acc: 1200, netAt: "2026-12-18T06:00:00Z", tchk: 1 }) });
  vd = F.attVisitDays("Exec One");
  H.ok(app + ": a site visit with GPS (40 m) makes him present", F.attDay("Exec One", "2026-12-17", vd, F.attMarks()) === "P");
  H.ok(app + ": a reading 1,200 m out is not exact - not present", F.attDay("Exec One", "2026-12-18", vd, F.attMarks()) === "A");
  /* the office's own present mark still decides; days before 12 Dec unchanged */
  data.audit.push({ action: "att:mark", actor: "Mukesh Verma", createdAt: "2026-12-19T10:00:00Z", detail: JSON.stringify({ day: "2026-12-19", who: "Exec One", kind: "present", note: "office work" }) });
  H.ok(app + ": the office's present mark still counts", F.attDay("Exec One", "2026-12-19", F.attVisitDays("Exec One"), F.attMarks()) === "P");
  self("Exec One", "2026-12-10");
  H.ok(app + ": before 12 Dec his own tap still counts as it did", F.attDay("Exec One", "2026-12-10", F.attVisitDays("Exec One"), F.attMarks()) === "P");
  self("Store One", "2026-12-15");
  H.ok(app + ": non-sales staff (godown) keep the tap", F.attDay("Store One", "2026-12-15", F.attVisitDays("Store One"), F.attMarks()) === "P");
});
H.done();
