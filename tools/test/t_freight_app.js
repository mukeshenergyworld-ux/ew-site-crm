/* 6.9.1166 - Rapido / Porter statement: which trips, which week / month, the totals, and the PDF draws. */
var fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(name) { var i = SRC.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); var d = 0, k = SRC.indexOf("{", i); for (; k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}") { d--; if (!d) break; } } return SRC.slice(i, k + 1); }
var pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
global.window = global; global.jspdf = require(path.join(__dirname, "..", "..", "assets/jspdf/jspdf.umd.min.js"));
var TODAY = "2026-12-22";   /* a Tuesday: this week = 21-27 Dec, last week = 14-20 Dec */
var S = { data: { drivers: [{ id: "D9", name: "Porter app", vehicle: "" }], challans: [
  { id: "1", challanNo: "21/12/2026/600", customerName: "A One", site: "Model Town", driver: "Rapido", freight: 250, freightTo: "client", status: "Dispatched", createdAt: "2026-12-21T05:00:00Z", dispatchedAt: "2026-12-21T06:00:00Z" },
  { id: "2", challanNo: "22/12/2026/601", customerName: "B Two", driver: "RAPIDO bike", freight: 180, status: "Dispatched", createdAt: "2026-12-22T05:00:00Z" },
  { id: "3", challanNo: "16/12/2026/590", customerName: "C Three", driver: "Rapido", freight: 300, status: "Dispatched", createdAt: "2026-12-16T05:00:00Z" },
  { id: "4", challanNo: "22/12/2026/602", customerName: "D Four", driverId: "D9", driver: "", freight: 900, status: "Dispatched", createdAt: "2026-12-22T05:00:00Z" },
  { id: "5", challanNo: "22/12/2026/603", customerName: "E Five", driver: "Rapido", freight: 0, status: "Dispatched", createdAt: "2026-12-22T07:00:00Z" },
  { id: "8", challanNo: "22/12/2026/606", customerName: "I Nine", driver: "Rapido", freight: 200, status: "Draft", createdAt: "2026-12-22T07:00:00Z" },
  { id: "6", challanNo: "22/12/2026/604", customerName: "F Six", driver: "Rapido", freight: 500, status: "Cancelled", createdAt: "2026-12-22T07:00:00Z" },
  { id: "7", challanNo: "22/12/2026/605", customerName: "G Seven", driver: "Mintu", freight: 400, status: "Dispatched", createdAt: "2026-12-22T07:00:00Z" }
], returns: [{ id: "r1", returnNo: "R-12", customerName: "H Eight", driver: "rapido", freight: 120, status: "Received", createdAt: "2026-12-22T08:00:00Z" }] } };
var out = null;
var ctx = {
  S: S, LOGO_B64: false, today: function () { return TODAY; },
  money: function (n) { return "\u20B9" + Math.round(Number(n) || 0).toLocaleString("en-IN"); },
  dmy: function (d) { d = String(d).slice(0, 10); return d.slice(8, 10) + "-" + d.slice(5, 7) + "-" + d.slice(0, 4); },
  plural: function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); }, esc: function (x) { return String(x); },
  num: function (v) { return Number(v) || 0; }, lower: function (s) { return String(s || "").trim().toLowerCase(); },
  chStatus: function (r) { return r.status; }, FR_DONE: ["Dispatched", "Received", "Billed"], rcptNone: function () { return false; },
  driverType: function () { return ""; }, isCancelled: function () { return false; },
  dedupeChallans: function (l) { return l; }, loadLogo: function () { return Promise.resolve(); },
  ppEmbed: function () { return "helvetica"; }, pdfSafe: function (s) { return String(s == null ? "" : s).replace(/\u20B9/g, "Rs.").replace(/\u00b7/g, "-"); },
  pdfOut: function (doc, fname) { out = { doc: doc, fname: fname }; return Promise.resolve(true); }
};
var names = ["ymdLocal", "frIsReturn", "frWent", "frAmt", "frToClient", "frAppOf", "frDayOf", "frPeriod", "frAppRows", "frAppPdf"];
var body = "var FR_APPS = [\"Rapido\", \"Porter\"];\n" + names.map(fn).join("\n") + "\nreturn { " + names.map(function (n) { return n + ": " + n; }).join(", ") + " };";
var F = new Function("ctx", "with (ctx) { " + body + " }")(ctx);
var P = F.frPeriod("tw"); ok(P.from === "2026-12-21" && P.to === "2026-12-27", "this week is Monday to Sunday");
P = F.frPeriod("lw"); ok(P.from === "2026-12-14" && P.to === "2026-12-20", "last week");
P = F.frPeriod("tm"); ok(P.from === "2026-12-01" && P.to === "2026-12-31", "this month");
P = F.frPeriod("lm"); ok(P.from === "2026-11-01" && P.to === "2026-11-30", "last month");
var R = F.frAppRows("Rapido", "tw");
ok(R.list.map(function (c) { return c.id; }).join(",") === "1,2,5,r1", "Rapido this week: every spelling, a return pick-up too; not a draft, a cancelled one, another driver or last week");
ok(R.T.amt === 550 && R.T.cl === 250 && R.T.us === 300 && R.T.none === 1, "totals: Rs 550, 250 to client, 300 to us, one with no freight typed");
ok(F.frAppRows("Rapido", "lw").list.length === 1, "last week has its own trip");
var Pt = F.frAppRows("Porter", "tw"); ok(Pt.list.length === 1 && Pt.list[0].id === "4", "Porter found through the driver register");
F.frAppPdf("Rapido", "tw").then(function () {
  ok(out && out.fname === "Rapido_statement_2026-12-21_to_2026-12-27.pdf", "PDF file name: app and dates");
  ok(out.doc.getNumberOfPages() === 1, "PDF: one page for four trips");
  if (process.env.EW_PDF_OUT) fs.writeFileSync(process.env.EW_PDF_OUT, Buffer.from(out.doc.output("arraybuffer")));
  ok(/data-act="fra-pdf"/.test(SRC) && /h \+= frAppCard\(\);/.test(SRC), "the card and its PDF button are on Drivers & freight");
  console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
}).catch(function (e) { console.log("  FAIL  pdf threw " + e.stack); process.exit(1); });
