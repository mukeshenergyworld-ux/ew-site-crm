/* Brand app 1.6.1 - his words: "quote format will be same like of Energy World ... detailed one". brand/qpdf.js must be
   the Visit app's quote PDF, word for word: rebuilt here and compared byte for byte with the committed file. */
var H = require("./harness.js"), cp = require("child_process"), fs = require("fs"), path = require("path");
var f = path.join(H.ROOT, "brand", "qpdf.js"), before = fs.readFileSync(f, "utf8");
cp.execSync("python3 " + path.join(H.ROOT, "tools", "build_bxpdf.py"), { stdio: "ignore" });
var after = fs.readFileSync(f, "utf8");
H.ok("brand/qpdf.js is exactly what the build makes from the Visit app today", before === after);
var v = H.read("visit"), k = after;
H.ok("the Visit app's own quotePdf0 is inside, unchanged apart from the role line", k.indexOf(H.fnOf(v, "quotePdf0").split('doc.text(String(me.mobile), Rt, sy + 14.5, { align: "right" });')[0]) > 0);
H.ok("his role under PREPARED BY", /if \(q\.bxRole\) \{/.test(k));
H.ok("the catalogue is read as the Visit app reads it", /parse: function \(rows\) \{ return catMergedOut\(parseCatalog\(rows \|\| \[\]\)\); \}/.test(k));
var b = fs.readFileSync(path.join(H.ROOT, "brand", "index.html"), "utf8");
H.ok("Brand app: Energy World's format first, the plain one only if it fails", /kitDoc\(q\)\.catch\(function \(\) \{ return jsPdfReady\(\)\.then\(function \(J\) \{ return qzPdf\(q, J\); \}\); \}\)/.test(b));
H.ok("Brand app: 'Brand Executive - <brand>, on behalf of Energy World'", /bxRole: "Brand Executive - " \+ \(me\.brand/.test(b));
H.done();
