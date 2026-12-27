/* CRM 6.9.1132 / Challan 1.183.0 - HIS WORDS: "yes add, so that it can be scanned to upload".
   A receipt QR (the challan number alone) on the printed challan in both apps; the CRM reads it first. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
var ch = fs.readFileSync(path.join(__dirname, "..", "..", "challan/index.src.html"), "utf8");
function fnOf(src, name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
function fn(n) { return fnOf(js, n); }
var ctx = {
  S: { data: { challans: [
    { id: "c2", challanNo: "12/12/2026/537", customerName: "Rajesh Mittal Sec 12", status: "Dispatched" },
    { id: "c7", challanNo: "12/12/2026/531", customerName: "Vijay Gupta", status: "Dispatched" } ] } },
  RCV_FULL: /(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(20\d\d)\s*[\/\-.]\s*(\d{1,4})(?!\d)/g
};
var F = new Function("ctx", "with (ctx) { " + ["rcfIndex", "rcvKey", "rcvBook", "rcvFromText", "rcvFromPaper", "rcvGuess", "rcvHas", "rcvLooksChallan", "rcvDecide", "rcvQrNo"].map(fn).join("\n") +
  " return { D: rcvDecide, Q: rcvQrNo }; }")(ctx);
H.ok("the receipt QR (number alone) is read", F.Q("12/12/2026/537") === "12/12/2026/537");
H.ok("the complaint QR's link gives the number too", F.Q("https://x.github.io/ew-site-crm/complaint/?ch=12%2F12%2F2026%2F537") === "12/12/2026/537");
H.ok("any other QR gives nothing", F.Q("https://example.com/pay?x=1") === "" && F.Q("hello") === "");
H.ok("a QR number in the book wins, via qr", F.D({}, "QR:12/12/2026/537").c.id === "c2" && F.D({}, "QR:12/12/2026/537").how === "qr");
H.ok("the QR wins over a misread number on the same photo", F.D({}, "QR:12/12/2026/537\nDELIVERY CHALLAN 12/12/2026/531 Rajesh").c.id === "c2");
H.ok("a QR not in the book falls back to the printed number and name", F.D({}, "QR:01/01/2026/999\nDELIVERY CHALLAN 12/12/2026/531 Vijay Gupta").c.id === "c7");
H.ok("a caption still wins over everything", F.D({ caption: "531" }, "QR:12/12/2026/537").c.id === "c7");
var crm = js.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("the print draws a receipt QR holding the challan number alone", /pdfQr\(doc, String\(c\.challanNo\), rqx, fy \+ 1, RQ, true\)/.test(crm) && /RQ = 15/.test(crm));
H.ok("the receipt QR is labelled; no complaint QR is drawn", /"Receipt", rqx \+ RQ \/ 2/.test(crm) && !/complaint\/\?ch=/.test(crm.slice(crm.indexOf("function chPrint150"), crm.indexOf("function chPicPdf"))));
["chPrint150", "pdfQr", "qrMatrix"].forEach(function (n) { H.ok(n + " is the same, letter for letter, in the CRM and the Challan app", fnOf(js, n) === fnOf(ch, n) && fnOf(js, n).length > 100); });
H.ok("the QR is read before the text reader loads", /return rcvQrRead\(im\)\.then/.test(crm));
H.ok("Challan app is 1.185.0 or later", /APP_VERSION = "1\.(18[5-9]|19\d|[2-9]\d\d)\.\d+"/.test(ch));
/* 6.9.1133 - "print qr just below item total counts" */
H.ok("the item count is printed after the last item", /"Total items: " \+ items\.length/.test(crm));
H.ok("the receipt QR goes beside it when there is room", /pdfQr\(doc, String\(c\.challanNo\), R - RQ, yt, RQ, true\)/.test(crm) && /yt \+ RQ \+ 1 <= H - FOOT/.test(crm));
H.ok("and only in the receiving block when there is not", /if \(!_rqBelow\) \{ try \{ _rq = /.test(crm));
H.ok("the reader looks at the right half and the middle first", /var areas = \[\[hw, 0, hw, H\], \[W \/ 4, H \/ 4, hw, hh\]/.test(crm));
H.done();
