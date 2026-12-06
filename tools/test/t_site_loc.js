/* CRM 6.9.1094 / Challan 1.173.0 / Visit 1.31.0 - site location: pasted Maps link or GPS, Navigate for the godown. */
var H = require("./harness.js");
var NAMES = ["locParse", "locCk", "locId", "siteLocOf", "locNav", "locRow", "locStripHtml", "locAct"];
var S = { user: "Ravi", data: { audit: [] } };
var esc = function (x) { return String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
var C = H.lift("challan", NAMES, { S: S, esc: esc, toast: function () {} }, []);
var p = C.locParse("https://www.google.com/maps/place/Energy+World/@29.3909,76.9635,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x1!8m2!3d29.39123!4d76.96512");
H.ok("a full Maps link: the pin (!3d/!4d), not the view centre", p && p.lat === 29.39123 && p.lng === 76.96512);
p = C.locParse("https://maps.google.com/?q=29.3912,76.9651");
H.ok("?q=lat,lng", p && p.lat === 29.3912 && p.lng === 76.9651);
p = C.locParse("29.39123, 76.96512");
H.ok("plain coordinates", p && p.lat === 29.39123 && !p.link);
p = C.locParse("https://maps.app.goo.gl/AbCdEf123");
H.ok("a short link is kept as the link", p && !p.lat && p.link === "https://maps.app.goo.gl/AbCdEf123");
H.ok("anything else is refused", C.locParse("sector 11 near park") === null && C.locParse("") === null);
var st = { id: "S9", client: "Ramesh", name: "Sec 11", lat: "29.1", lng: "76.1" };
H.ok("visit GPS when nothing set on purpose", C.siteLocOf(st).how === "visit" && /destination=29\.1,76\.1/.test(C.locNav(C.siteLocOf(st))));
S.data.audit.push(C.locRow("S9", { lat: 29.5, lng: 76.5 }, "link"));
H.ok("a set-on-purpose location beats the visit GPS", C.siteLocOf(st).lat === 29.5);
S.data.audit.push(C.locRow(C.locCk("Mohan", "Plot 4"), { lat: 0, lng: 0, link: "https://maps.app.goo.gl/x" }, "link"));
H.ok("a challan with no site row: keyed by client and site name", C.locNav(C.siteLocOf(null, "Mohan", "Plot 4")) === "https://maps.app.goo.gl/x");
H.ok("strip: Navigate when set, amber with the two ways when not",
  /Navigate/.test(C.locStripHtml(st, "", "", { edit: true })) && /No site location yet/.test(C.locStripHtml(null, "Nobody", "", { edit: true })) && /loc-gps/.test(C.locStripHtml(null, "Nobody", "", { edit: true })));
function core(app) { var s = H.read(app), a = s.indexOf("SITE LOCATION  (CRM"), b = s.indexOf("END SITE LOCATION"); return a > 0 && b > a ? s.slice(a, b) : "x" + app; }
H.ok("the same text in the CRM, the Challan app and the Visit app", core("team") === core("challan") && core("challan") === core("visit"));
var ch = H.read("challan");
H.ok("Challan: every open challan card carries the strip", /chLocStrip\(c\) \+   \/\* 1\.173\.0/.test(ch) && /if \(locAct\(act, t\.getAttribute\("data-k"\)/.test(ch));
H.ok("CRM: Edit site carries it", /'<label>Site location<\/label>' \+ locStripHtml\(x,/.test(H.read("team")));
H.done();
