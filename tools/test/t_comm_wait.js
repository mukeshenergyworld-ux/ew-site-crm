/* CRM 6.9.1100 - delivered, not commissioned: one row a machine, the form takes photos and the handover, a link opens it. */
var H = require("./harness.js");
var s = H.read("team"), f = function (n) { return H.fnOf(s, n).replace(/\/\*[\s\S]*?\*\//g, " "); };
H.ok("the list is one row a machine, oldest first, with mobile and days", /commItemsOf\(c\)\.filter/.test(f("commWaitRows")) && /b\.days - a\.days/.test(f("commWaitRows")) && /"MOBILE"/.test(f("commWaitCard")));
H.ok("it sits at the top of the Service tab's section", /cs \+= commWaitCard\(\)/.test(f("commissioningSection")));
H.ok("the commissioning form asks for photos and the handover", /id="cm_pics"/.test(f("modalCommission")) && /id="cm_ho"/.test(f("modalCommission")));
H.ok("no photo, no certificate", /Add at least one photo of the installed product/.test(s));
H.ok("photos filed as the Service app files them; handover as inst:step", /action: "service:photo", target: _cl/.test(s) && /action: "inst:step", target: String\(commCh\.challanNo/.test(s));
H.ok("?comm= opens the form", /\[\?&\]comm=/.test(s) && /S\.modal = modalCommission\(_cl0\)/.test(s));
var fs = require("fs"), path = require("path"), cp = fs.readFileSync(path.join(__dirname, "..", "..", "complaint", "index.html"), "utf8");
H.ok("the complaint card links a waiting machine to it", /\.\.\/team\/\?comm=/.test(cp));
H.done();
