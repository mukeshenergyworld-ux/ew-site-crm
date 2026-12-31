/* CRM 6.9.1234 / Challan 1.224.0 / Payment 1.122.0 - HIS WORDS: "energy world logo is showing instead of receipt attached, fix this
   permanently, also show bill no with challan no in statement if any" */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), rd = function (p) { return fs.readFileSync(path.join(__dirname, "..", "..", p), "utf8"); };
var cut = function (t) { return t.slice(t.indexOf("/* ==EW-LOGOPIC:START== */"), t.indexOf("/* ==EW-LOGOPIC:END== */")); };
var js = rd("team/app.src.js"), ch = rd("challan/index.src.html"), pa = rd("collect/index.src.html"), B = cut(js);
H.ok("the same block in the CRM, Challan and Payment apps", B.length > 2000 && cut(ch) === B && cut(pa) === B && cut(rd("tools/shared/ew-logopic.js")) === B);
var fn = function (n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); };
var like = new Function(fn("ewPicLike") + "return ewPicLike")();
H.ok("same picture 1, reversed -1, blank 0", like([1, 2, 3], [2, 4, 6]) > 0.999 && like([1, 2, 3], [3, 2, 1]) < -0.999 && like([5, 5, 5], [1, 2, 3]) === 0);
/* the biggest picture in a PDF, not the first */
var jpg = function (n, c) { return "\xFF\xD8\xFF" + new Array(n).join(c) + "\xFF\xD9"; }, at = function (s) { return Buffer.from(s, "base64").toString("latin1"); }, bt = function (s) { return Buffer.from(s, "latin1").toString("base64"); };
var pick = new Function("atob", "btoa", fn("prfPhotoFromPdf") + "return prfPhotoFromPdf")(at, bt);
H.ok("logo first, photo second: the photo is taken", at(pick(bt("%PDF stream\n" + jpg(5000, "L") + "\nendstream x stream\n" + jpg(20000, "P") + "\nendstream"))).indexOf("PPPP") > 0);
H.ok("nothing but a tiny picture: nothing is taken", pick(bt("stream\n" + jpg(900, "L") + "\nendstream")) === "");
H.ok("a receipt found to be the logo counts as none, in three apps", [js, ch, pa].every(function (t) { return /"challan:proof" \|\| ewLogoBad\((r|a)\.id\)\) return/.test(t); }));
H.ok("nothing is filed unchecked: CRM and Challan", /if \(!prf\._seen\)/.test(js) && /ewIsLogo\(dataUrl\)/.test(ch));
H.ok("the statement checks receipts before it is drawn", /function hisabPdf\(cl, all, pp, since, into\) \{[^\n]*\n\s*return ewLogoScan/.test(js));
H.ok("bill no beside the challan no: CRM and Payment", /Bill no " \+ pdfSafe\(String\(c\.billNo\)/.test(js) && /" \\u00b7 Bill " \+ String\(c\.billNo\)/.test(pa));
H.done();
