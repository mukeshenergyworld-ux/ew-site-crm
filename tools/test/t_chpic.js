/* CRM 6.9.1072 / Challan 1.171.0 - his words: "while making challan, if anyone want challan with item pic, show
   option to tick and generate with pic, sometimes it needed". The drawing function must be the same in both apps,
   the tick must be on both cards, and the usual sheet must stay the default. */
var H = require("./harness.js");
var strip = function (s) { return s.replace(/\/\*[\s\S]*?\*\//g, " "); };
var team = H.read("team"), chal = H.read("challan");
var a = H.fnOf(team, "chPicPdf"), b = H.fnOf(chal, "chPicPdf");
H.ok("chPicPdf is in both apps", !!a && !!b);
H.eq("...letter for letter the same", a === b, true);
var ts = strip(team), cs = strip(chal);
H.ok("CRM card: a With pictures tick beside PDF", /data-act="ch-pdf"[^\n]*\n[^\n]*\n[^\n]*data-act="ch-pictick"/.test(team));
H.ok("Challan card: a With pictures tick beside Challan PDF", /pdfBtnLabel\("Challan PDF"\)[^\n]*\n[^\n]*\n[^\n]*data-act="ch-pictick"/.test(chal));
H.ok("CRM PDF and Send follow the tick", /challanPdfChosen\(ch3\)/.test(ts) && /waShareDoc\(challanPdfChosen\(chw\)/.test(ts));
H.ok("Challan app download and WhatsApp follow the tick", /chalPdfChosen\(c\)\.then\(function \(doc\) \{ return pdfOut/.test(cs) && /chalPdfChosen\(c\)\.then\(function \(doc\) \{\s*var b64/.test(cs));
H.ok("Telegram keeps the usual sheet", /: chalPdf\(c\)\)\.then\(function \(doc\) \{\s*return api\("tgSend"/.test(cs) && /_tgPre\[c\.id\] = chalPdf\(c\)/.test(cs) && /return challanPdf\(c, approver\); \}\)\.then\(function \(d\) \{\s*return api\("tgSend"/.test(ts));
var F = H.lift("challan", ["chPicOn", "chalFileChosen"], { S: { chPic: { X1: true } }, chalFile: function (c) { return c.challanNo + ".pdf"; } }, []);
H.eq("not ticked: the usual file", F.chalFileChosen({ id: "X2", challanNo: "C2" }), "C2.pdf");
H.eq("ticked: its own file name", F.chalFileChosen({ id: "X1", challanNo: "C1" }), "C1_pictures.pdf");
H.done();
