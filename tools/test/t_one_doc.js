/* CRM 6.9.1137 - HIS WORDS: "if we want a pdf or excel for a particular challan or return, make provision for that".
   PDF and Excel buttons on every delivery and return card in HISAB, built from the same lines the card draws. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var raw = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
var js = raw.replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var vb = fn("viewBilling");
H.ok("delivery card: PDF and Excel", /data-act="one-pdf" data-k="ch"/.test(vb) && /data-act="one-xlsx" data-k="ch"/.test(vb));
H.ok("return card: PDF and Excel", /data-act="one-pdf" data-k="ret"/.test(vb) && /data-act="one-xlsx" data-k="ret"/.test(vb));
H.ok("tap targets 44px", (vb.match(/data-act="one-(pdf|xlsx)"[^>]*min-height:44px/g) || []).length === 4);
H.ok("the click handler routes both", /act === "one-pdf" \|\| act === "one-xlsx"/.test(js));
var S = { data: {
  challans: [{ id: "c1", challanNo: "15/12/2026/542", createdAt: "2026-12-15T10:00:00Z", customerName: "Test Client", site: "Plot 9", billNo: "B-77", driver: "Ram" }],
  returns: [{ id: "r1", returnNo: "R01", createdAt: "2026-12-12T10:00:00Z", customerName: "Test Client", site: "Plot 9", challanNo: "01/12/2026/400" }] } };
var lines = [{ desc: "HR PIPE 20", code: "HP20", qty: 10, rate: 100, disc: 40, dr: 60, amt: 600 },
             { desc: "A very long catalogue product name that has to wrap onto a second line in the PDF table", code: "LONG1", qty: 2, rate: 5000, disc: 0, dr: 5000, amt: 10000 }];
var stubs = { S: S, pricedLines: function () { return lines; }, chFreight: function () { return 500; },
  chFurtherOff: function () { return 100; }, chOffLabel: function () { return "Further discount"; },
  returnLines: function () { return lines; }, returnGross: function () { return 10600; }, returnNet: function () { return 9540; },
  retShare: function () { return { factor: 0.9, ch: { challanNo: "01/12/2026/400" } }; } };
var od = new Function("ctx", "with (ctx) { " + fn("oneDocData") + " return oneDocData; }")(stubs);
var c = od("ch", "c1", "Test Client"), r = od("ret", "r1", "Test Client");
H.ok("challan total = lines + freight - further discount", c.total === 10600 + 500 - 100 && c.extra.length === 2);
H.ok("return total = the credit the card shows", r.total === 9540 && r.extra[0].a === -1060 && r.ret);
H.ok("file names", c.file === "Challan_15_12_2026_542" && r.file === "Return_R01");
H.ok("a missing one is null", od("ch", "nope", "") === null);
var got = null;
var xs = { XL: { BOLD: 7, HEAD: 1 }, oneDocData: od, toast: function () { }, fullDate: function (d) { return d; }, today: function () { return "2026-12-16"; },
  dlXlsx: function (name, sheet, rows, cols) { got = { name: name, sheet: sheet, rows: rows, cols: cols }; } };
new Function("ctx", "with (ctx) { " + fn("oneDocXlsx") + " return oneDocXlsx; }")(xs)("ret", "r1", "Test Client");
H.ok("Excel: one file, the return's lines and its total", got && got.name === "Return_R01.xlsx" && got.rows.filter(function (x) { return typeof x[0] === "number"; }).length === 2);
H.ok("Excel: sheet name has no slash", got && !/[\/\\]/.test(got.sheet));
/* the PDF, with real jsPDF */
global.window = global; global.self = global;
global.jspdf = require(path.join(__dirname, "..", "..", "assets/jspdf/jspdf.umd.min.js"));
var saved = null, done = null, P = new Promise(function (res) { done = res; });
var ps = { oneDocData: od, toast: function (m) { if (/Could not/.test(m)) { H.ok("PDF built", false); H.done(); } }, loadLogo: function () { return Promise.resolve(); },
  commPdfBase: function (title, ch, ds, tone) { var doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    doc.text(title, 194, 15, { align: "right" }); return Promise.resolve({ doc: doc, F: function (w) { doc.setFont("helvetica", w && w.indexOf("bold") >= 0 ? "bold" : "normal"); }, uni: false, L: 16, R: 194, y: 46, red: tone === "red", PGH: 297 }); },
  commCustomerBlock: function (b) { return 60; }, nAmt: function (v) { return Number(v) || 0; }, qShow: function (v) { return String(v); },
  pdfOut: function (doc, f) { saved = { doc: doc, f: f }; done(); return Promise.resolve(true); } };
new Function("ctx", "with (ctx) { " + fn("oneDocPdf") + " return oneDocPdf; }")(ps)("ch", "c1", "Test Client");
P.then(function () {
  H.ok("PDF built and named", saved && saved.f === "Challan_15_12_2026_542.pdf");
  var out = saved.doc.output();
  H.ok("PDF carries the total", out.indexOf("11,000") > 0);
  if (process.env.ONE_PDF_OUT) fs.writeFileSync(process.env.ONE_PDF_OUT, Buffer.from(saved.doc.output("arraybuffer")));
  H.done();
});
