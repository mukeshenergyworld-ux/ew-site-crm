/* Complaint page 2026.12.06-3 - the office card reads machines off delivered challans with the SAME words as the Service app.
   If one list changes alone, the two apps disagree about what is at a client's site - this goes red. */
var H = require("./harness.js");
var fs = require("fs"), path = require("path");
var cp = fs.readFileSync(path.join(__dirname, "..", "..", "complaint", "index.html"), "utf8"), sv = H.read("service");
function kws(src) { var a = src.indexOf("var SV2_COMM = ["), b = src.indexOf("];", a); return (src.slice(a, b).match(/kw: \[[^\]]*\], label: "[^"]*"/g) || []).join("|"); }
H.ok("same machine words and labels in the Service app and the complaint page", kws(cp) && kws(cp) === kws(sv));
H.ok("the card reads challans, not only installs", /function suppliedTo\(name\)/.test(cp) && /M\.machines\.forEach/.test(cp));
H.ok("every copy of the book on the device is merged, each tab from the fullest copy", /\["clients", "installs", "visits", "sites", "audit", "challans", "returns"\]\.forEach/.test(cp));
H.ok("brands supplied light up", /function lightBrands\(name\)/.test(cp) && /\.btile\.had\{/.test(cp));
H.done();
