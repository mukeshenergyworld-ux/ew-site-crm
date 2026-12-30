/* CRM 6.9.1137-1138 - HIS WORDS: "if we want a pdf or excel for a particular challan or return, make provision for that", then "apply all suggestion".
   PDF, Excel, WhatsApp and With pictures on every HISAB delivery and return card; the ticked ones as one PDF or one workbook. */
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
var stubs = { itWords: function (l) { return l.desc; }, itCodeOf: function (l) { return l.code; }, dmy: String, localDay: String, S: S, chGstx: function () { return 0; }, returnGst: function () { return 0; }, chGstxLabel: String, qPicNow: function (i) { return i.code === "HP20" ? "https://x/p.jpg" : ""; }, pricedLines: function () { return lines; }, chFreight: function () { return 500; },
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
var XF = new Function("ctx", "with (ctx) { var ONE_COLS = [5, 44, 16, 8, 11, 8, 11, 13]; " + fn("oneDocRows") + fn("oneSheetName") + fn("oneDocXlsx") + " return { x: oneDocXlsx, sn: oneSheetName, rows: oneDocRows }; }")(xs);
XF.x("ret", "r1", "Test Client");
H.ok("Excel: one file, the return's lines and its total", got && got.name === "Return_R01.xlsx" && got.rows.filter(function (x) { return typeof x[0] === "number"; }).length === 2);
H.ok("Excel: sheet name has no slash", got && !/[\/\\]/.test(got.sheet));
var used = {};
H.ok("ticked workbook: two sheets of one name stay apart", XF.sn("A/1", used) !== XF.sn("A/1", used));
/* 6.9.1138 - WhatsApp, pictures, ticked */
H.ok("cards: WhatsApp on both", /data-act="one-wa" data-k="ch"/.test(vb) && /data-act="one-wa" data-k="ret"/.test(vb));
H.ok("cards: With pictures tick on both", (vb.match(/data-act="ch-pictick" data-id="' \+ esc\((c|r)\.id\)/g) || []).length === 2);
H.ok("WhatsApp goes through the share sheet (he presses send)", /waShareDoc\(m\.doc, m\.name, wr\.num, wr\.msg\)/.test(fn("oneDocWa")));
var sc = fn("hisabSummaryCard");
H.ok("account: Ticked challans & returns, PDF and Excel", /Ticked challans &amp; returns/.test(sc) && /data-act="one-tick-pdf"/.test(sc) && /data-act="one-tick-xlsx"/.test(sc));
H.ok("ticked uses the statement's own ticks", /hisabTicked\(cl, r\.kind, r\.id\)/.test(fn("oneTicked")));
H.ok("handlers route WhatsApp and ticked", /act === "one-wa"/.test(js) && /act === "one-tick-pdf"/.test(js) && /act === "one-tick-xlsx"/.test(js));
/* the PDF, with real jsPDF: a delivery with pictures, then a return on its own page */
global.window = global; global.self = global;
global.jspdf = require(path.join(__dirname, "..", "..", "assets/jspdf/jspdf.umd.min.js"));
var px = new (global.jspdf.jsPDF)(); var PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
var ps = { pdfSafe: String, chPdfWords: String, toast: function () { }, loadLogo: function () { return Promise.resolve(); },
  commPdfBase: function (title, ch, ds, tone) { var doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    doc.setFillColor(tone === "red" ? 127 : 11, tone === "red" ? 29 : 59, tone === "red" ? 29 : 54); doc.rect(0, 0, 210, 34, "F");
    doc.setTextColor(255, 255, 255); doc.setFontSize(15); doc.text(title, 194, 15, { align: "right" });
    return Promise.resolve({ doc: doc, F: function (w) { doc.setFont("helvetica", w && w.indexOf("bold") >= 0 ? "bold" : "normal"); }, uni: false, L: 16, R: 194, y: 46, red: tone === "red", PGW: 210, PGH: 297 }); },
  commCustomerBlock: function (b, ch) { b.doc.setTextColor(17, 34, 45); b.doc.setFontSize(10.5); b.doc.text(ch.customerName, 16, 52); return 64; },
  nAmt: function (v) { return Number(v) || 0; }, qShow: function (v) { return String(v); }, fullDate: function (d) { return d; } };
var build = new Function("ctx", "with (ctx) { " + fn("pdfCodeWrap") + fn("picFit") + fn("oneDocPaint") + fn("oneDocBand") + fn("oneDocFoot") + fn("oneDocBuild") + " return oneDocBuild; }")(ps);
build([{ d: c, pics: [PNG, null] }, { d: r, pics: null }]).then(function (doc) {
  H.ok("ticked PDF: the return starts on its own page", doc.getNumberOfPages() === 2);
  var out = doc.output();
  H.ok("PDF carries both totals", out.indexOf("11,000") > 0 && out.indexOf("9,540") > 0);
  H.ok("pages are numbered", out.indexOf("Page 2 of 2") > 0);
  if (process.env.ONE_PDF_OUT) fs.writeFileSync(process.env.ONE_PDF_OUT, Buffer.from(doc.output("arraybuffer")));
  H.done();
}).catch(function (e) { H.ok("PDF built: " + e.message, false); H.done(); });
