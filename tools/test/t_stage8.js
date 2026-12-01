/* CRM 6.9.1090 / Visit 1.30.0 - his eight stages, and a challan moves a client forward by itself, never back.
   His words: "crm will set stage as per product supplied in challan, also minimise stages". */
var H = require("./harness.js");
var FN = ["stgNorm", "stgIdx", "stgOfBrand", "stgChallanMap", "stgForward", "stgApply"];
var mk = function (app, data) {
  var S = { data: data };
  return { S: S, f: H.lift(app, FN, { S: S, isCancelled: function (t, id) { return id === "X"; } }, ["STG8", "STG_BRAND", "_stgKey"]) };
};
["team", "visit"].forEach(function (app) {
  var o = mk(app, {
    sites: [{ client: "Ram", stage: "Structure / Slab" }, { client: "Shyam", stage: "Final Fitout / Handover" }, { client: "Geeta", stage: "" }, { client: "Mohan", stage: "Post-Handover / AMC" }, { client: "Old", stage: "Waterproofing" }],
    clients: [{ name: "Ram" }], customers: [],
    challans: [
      { customerName: "Ram", status: "Received", brand: "Heliroma", itemsJson: JSON.stringify([{ brand: "Heliroma" }, { brand: "Huliot HT PRO" }]) },
      { customerName: "Shyam", status: "Received", brand: "TOTO", itemsJson: "[]" },
      { customerName: "Geeta", status: "Dispatched", brand: "Heliroma", itemsJson: JSON.stringify([{ brand: "Accessory" }, { brand: "Green Heat Plus" }]) },
      { customerName: "Mohan", status: "Received", brand: "Pentair", itemsJson: "[]" },
      { customerName: "Ram", status: "Draft", brand: "TOTO", itemsJson: "[]" },
      { id: "X", customerName: "Ram", status: "Received", brand: "FIMA", itemsJson: "[]" }
    ] });
  var f = o.f;
  H.eq(app + ": eight stages", f.stgNorm("Concealed Plumbing (rough-in)") + "|" + f.stgNorm("Flooring / Tiling") + "|" + f.stgNorm("False Ceiling / Painting") + "|" + f.stgNorm("Design / Drawing") + "|" + f.stgNorm("Post-Handover / AMC") + "|" + f.stgNorm("Concealed Electrical"),
    "Concealed Plumbing|Plaster|Fit-out|Foundation - DPC|Completed|Concealed Plumbing");
  H.eq(app + ": the old 12-stage names fold too", f.stgNorm("Enquiry / Not started") + "|" + f.stgNorm("Brickwork") + "|" + f.stgNorm("Painting"), "Foundation - DPC|Brickwork Complete|Fit-out");
  H.eq(app + ": brands", [f.stgOfBrand("Huliot ULTRA SILENT"), f.stgOfBrand("SANITAAR"), f.stgOfBrand("MEA"), f.stgOfBrand("TOTO"), f.stgOfBrand("Green Heat Plus"), f.stgOfBrand("Accessory")].join(","), "4,4,5,6,7,0");
  f.stgApply(true);
  var st = o.S.data.sites.map(function (x) { return x.stage; }).join("|");
  H.eq(app + ": challan moves forward, never back, never to Completed; a draft or a cancelled challan does not count", st,
    "Concealed Plumbing|Fit-out|Fit-out|Completed|Plaster");
  H.eq(app + ": the client row too", o.S.data.clients[0].stage, "Concealed Plumbing");
});
var crm = H.read("team"), vis = H.read("visit");
var blk = function (s) { var i = s.indexOf("  var STG8 = "), j = s.indexOf("  function stgApply("); return s.slice(i, j); };
H.ok("CRM and Visit read stages by the same code", blk(crm).length > 500 && blk(crm) === blk(vis));
/* the 14 rules on the eight, until the marker row */
var R = { data: { audit: [], rules: [{ brand: "Huliot", pitchBy: 2, supplyAt: 5 }, { brand: "TOTO", pitchBy: 5, supplyAt: 10 }, { brand: "Pentair", pitchBy: 4, supplyAt: 12 }] } };
var RF = H.lift("team", ["stgRulesDone", "stgRulesFix"], { S: R }, ["STG_OLD13"]);
RF.stgRulesFix(); RF.stgRulesFix();
H.eq("rules read on the eight, once", R.data.rules.map(function (r) { return r.pitchBy + "/" + r.supplyAt; }).join(","), "1/4,4/6,3/7");
R.data.audit.push({ action: "rules:stage8" }); R.data.rules = [{ pitchBy: 3, supplyAt: 7 }]; RF.stgRulesFix();
H.eq("after the marker, the rules are left alone", R.data.rules[0].pitchBy + "/" + R.data.rules[0].supplyAt, "3/7");
H.ok("clientStageMap: forward from the challans", /m\[k\] = stgForward\(m\[k\], _chm\[k\] \? _chm\[k\]\.n : 0\)/.test(crm));
H.ok("load runs it", /stgRulesFix\(\); stgApply\(true\);/.test(crm) && /try \{ stgApply\(\); \} catch/.test(vis));
var STG = H.varOf(crm, "STAGES");
H.ok("the picker shows eight", (STG.match(/"/g) || []).length === 16);
H.done();
