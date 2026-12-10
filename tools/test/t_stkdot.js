/* 10 Dec 2026 - HIS WORDS: "while making quote or challan in all apps, it must show smartly in a small circle qty of item in stock ...
   this tool icon also to be shown on top right, highlighted in smart way". The real stkDot lifted and run on stubs. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var R = function (p) { return fs.readFileSync(path.join(__dirname, "..", "..", p), "utf8"); };
var crm = R("team/app.src.js"), ch = R("challan/index.src.html"), vq = R("visit/index.src.html");
var blk = function (s, a, b) { var i = s.indexOf(a), j = s.indexOf(b, i); return i < 0 || j < 0 ? "" : s.slice(i, j); };
var D = function (s) { return blk(s, "/* ==EW-STKDOT== ", "/* ==EW-STKDOT:END== */"); };
H.ok("the circle block is in the CRM, Challan and Visit & Quote", D(crm).length > 1500 && D(ch).length > 1500 && D(vq).length > 1500);
H.ok("byte-identical in the three", D(crm) === D(ch) && D(ch) === D(vq));
function fnOf(s, name) { var i = s.indexOf("  function " + name + "("), d = 0, k = s.indexOf("{", i); for (; k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) break; } } return s.slice(i, k + 1); }
var SR = blk(vq, "/* ==EW-STOCKREAD== ", "/* ==EW-STOCKREAD:END== */");
["gdCur", "gdOfDoc", "gdChInLines", "stkCutoff", "stockMovementByCode", "stockDeliveredByCode", "stockReturnedByCode", "stkReserved", "chStkMap", "ensureStock"].forEach(function (f) {
  H.ok("Visit & Quote reads stock with the Challan app's own " + f, fnOf(SR, f) === fnOf(ch, f) && fnOf(SR, f).length > 30);
});
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
var mk = function (loaded, map) {
  return new Function("STOCK_LOADED", "ensureStock", "S", "gdCur", "chStkMap", "esc", "window", "document", "var _stkDotC = null, _stkDotTry = 0;\n" + fnOf(D(crm), "stkDot") + "\nreturn stkDot;")(
    loaded, function () { }, { ch: null }, function () { return "EW"; }, function () { return map; }, esc, {}, undefined);
};
var dot = mk(true, { A: { onhand: 12, free: 10 }, B: { onhand: 3, free: 0 }, C: { onhand: 5, free: 5 } });
var txt = function (h) { return (h.match(/>([^<]*)<\/span>$/) || [])[1]; };
H.ok("free stock is the number in the circle", txt(dot("A", 0)) === "10");
H.ok("green when enough", /background:#16a34a/.test(dot("A", 4)));
H.ok("amber when the quantity typed is more than free", /background:#f59e0b/.test(dot("C", 8)) && /3 short/.test(dot("C", 8)));
H.ok("red when none is free, and it says what is held", /background:#dc2626/.test(dot("B", 0)) && /3 held on challans/.test(dot("B", 0)));
H.ok("grey ? when the product was never counted", txt(dot("Z", 1)) === "?" && /never counted/.test(dot("Z", 1)));
H.ok("loading shows a dots circle, not zero", /hellip/.test(mk(false, {})("A", 0)));
H.ok("CRM: quote, challan and transfer pickers carry it", /P\.pre === "qz" \|\| P\.pre === "ch" \|\| P\.pre === "xf" \? stkDotWrap\(p\.code, ex && ex\.qty, picCell\(p\)\)/.test(crm));
H.ok("Challan app picker carries it (not on a return)", /S\.pick && S\.pick\.into === "rt" \? pic : stkDotWrap\(x\.code, have, pic\)/.test(ch));
H.ok("Visit & Quote: Find a product and In the quote carry it", (vq.match(/stkDotWrap\((p\.code, 0|i\.code, i\.qty), /g) || []).length === 2);
var T = blk(ch, "/* ==EW-TOOLS== ", "</script>");
H.ok("Tools: a round button top right, on the header's edge, red pulse when one is held too long", /right:10px;top:calc\(env\(safe-area-inset-top\) \+ 8px\)/.test(T) && /function ewtFabPlace\(\)/.test(T) && /fab\.className = lt \? "late" : ""/.test(T) && /@keyframes ewtPulse/.test(T) && !/left:12px;bottom:calc\(84px/.test(T));
/* "apply suggestion 3" - the office copy: the real stkOfficeDoc on a real jsPDF */
var jsPDF = require("../../assets/jspdf/jspdf.umd.min.js").jsPDF;
var off = new Function("STOCK_LOADED", "S", "chStkMap", "ensureStock", fnOf(D(crm), "stkOfficeDoc") + "\nreturn stkOfficeDoc;")(true, { ch: null },
  function () { return { A: { onhand: 12, free: 10 }, B: { onhand: 3, free: 0 }, C: { onhand: 5, free: 5 } }; }, function () { });
var doc = new jsPDF({ unit: "mm", format: "a4" }); doc.text("QUOTE", 20, 20);
off(doc, [{ code: "A", desc: "HR ELBOW PLAIN 16", qty: 4 }, { code: "B", desc: "HR ELBOW PLAIN 20", qty: 2 }, { code: "C", desc: "HR ELBOW PLAIN 25", qty: 8 }, { code: "Z", desc: "Never counted", qty: 1 }], "Q/TEST/001");
var raw = doc.output();
H.ok("office copy: one more page, the stamp on every page", doc.getNumberOfPages() === 2 && (raw.match(/OFFICE COPY - STOCK CHECK - NOT FOR THE CLIENT/g) || []).length === 2);
H.ok("office copy: the counts line (1 enough, 1 short, 1 none free, 1 never counted)", /1 enough, 1 short, 1 none free, 1 never counted/.test(raw));
H.ok("the office copy is never on the client's way (WhatsApp / Telegram / Download PDF)", !/waShareDoc\(stkOfficeDoc|tgSend[^;]*stkOfficeDoc/.test(crm) && /data-act="q-pdf-office"/.test(crm) && /data-act="q-pdf-office"/.test(vq) && /_OFFICE_STOCK\.pdf/.test(crm));
if (process.env.OFFICE_PDF) require("fs").writeFileSync(process.env.OFFICE_PDF, Buffer.from(doc.output("arraybuffer")));
H.done();
