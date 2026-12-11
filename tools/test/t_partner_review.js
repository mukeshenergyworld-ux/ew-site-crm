/* CRM 6.9.1125 / Challan 1.182.0 - the owner's standing partner ticks (Partner review HTML -> PDF -> upload). Real functions. */
var H = require("./harness.js");
function aud(rows) { return rows.map(function (d, i) { return { action: "inc:partnerSet", createdAt: "2026-12-1" + i + "T10:00:00Z", detail: JSON.stringify(d) }; }); }
["team", "challan"].forEach(function (app) {
  var audit = aud([{ client: "Vinay Gupta", role: "pmc", name: "Aseem Chugh", on: false, from: "2026-12-15" }]);
  var holder = { pmc: "Aseem Chugh", plumber: "Mahabir" };
  var F = H.lift(app, ["incPartnerSet", "incTickDefault", "incNewClient", "incRate"], {
    S: { data: { audit: audit } },
    dkey: function (s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase(); },
    incHolderOn: function (c, r) { return holder[r] || ""; },
    clientByName: function (n) { return n === "New Client" ? { createdAt: "2026-12-12T10:00:00Z" } : { createdAt: "2026-05-01T10:00:00Z" }; },
    incRate0: function () { return 3; }, incRuleCap: function (r) { return r; }, INC_NEWCL_FROM: "2026-12-11"
  }, ["_incPsC"]);
  H.ok(app + ": unticked partner earns nothing from the day", F.incRate("Vinay Gupta", "Heliroma", "pmc", "2026-12-15", 53) === 0);
  H.ok(app + ": before that day he still earns", F.incRate("Vinay Gupta", "Heliroma", "pmc", "2026-12-14", 53) === 3);
  H.ok(app + ": other partners on the client untouched", F.incRate("Vinay Gupta", "Heliroma", "plumber", "2026-12-20", 53) === 3);
  H.ok(app + ": Finalise starts unticked for him", F.incTickDefault("Vinay Gupta", "pmc", "2026-12-16") === false && F.incTickDefault("Vinay Gupta", "plumber", "2026-12-16") === true);
  H.ok(app + ": new client still starts unticked, executive always ticked", F.incTickDefault("New Client", "plumber", "2026-12-16") === false && F.incTickDefault("New Client", "exec", "2026-12-16") === true);
  holder.pmc = "Someone Else"; audit.push({ action: "x" });
  H.ok(app + ": a new man in that role is not affected", F.incRate("Vinay Gupta", "Heliroma", "pmc", "2026-12-20", 53) === 3);
});
var T = H.read("team"), C = H.read("challan");
["incPartnerSet", "incTickDefault", "incRate"].forEach(function (n) { H.ok("identical in both apps: " + n, H.fnOf(T, n) === H.fnOf(C, n)); });
/* the HTML page and its PDF payload round-trip */
var R = H.lift("team", ["prvHtml", "prvParse"], { esc: function (s) { return String(s); } });
var D = { at: "2026-12-11", on: "2026-12-15", by: "x", rows: [{ c: "A <b>", m: "9800000000", e: "Exec One", p: [{ r: "plumber", n: "P1", on: true }, { r: "pmc", n: "M1", on: true }], b: [{ b: "Heliroma", d: 53, s: "preset", l: 55, r: [5, 3], v: 1000 }] }] };
var html = R.prvHtml(D);
H.ok("page: one file, data embedded safely, Generate PDF, jsPDF from the site", /<!doctype html>/.test(html) && html.indexOf("A <b>") < 0 && /id="P">Generate PDF/.test(html) && /assets\/jspdf\/jspdf\.umd\.min\.js/.test(html));
var pay = Buffer.from(JSON.stringify({ v: 1, at: "2026-12-11", items: [{ c: "A", r: "pmc", n: "M1", on: false }] })).toString("base64");
var P = R.prvParse("%PDF-1.3 ... /Keywords (EWPR1:" + pay + ") ...");
H.ok("upload: the ticks are read back from the PDF", P && P.items[0].n === "M1" && P.items[0].on === false);
H.ok("upload: a PDF not made by the page is refused", R.prvParse("%PDF-1.3 nothing") === null);
H.ok("upload saves inc:partnerSet only for the owner, after he sees the list", /if \(!roleIs\("admin"\) \|\| !S\.prvPend\) return;/.test(H.fnOf(T, "prvSave")) && /action: "inc:partnerSet"/.test(H.fnOf(T, "prvSave")));
H.done();
