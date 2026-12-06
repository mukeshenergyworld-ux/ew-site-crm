/* CRM 6.9.1093 / Service 4.8.0 - Google review request (WhatsApp opens ready; he sends) and brand quote -> CRM quote. */
var H = require("./harness.js");
var C = H.lift("team", ["ewReviewWa"], {}, ["EW_REVIEW"]);
var u = C.ewReviewWa("+91 98120 83516", "Ramesh Chug - Sec 11"), t = decodeURIComponent(u.split("?text=")[1]);
H.ok("CRM: wa.me to his 10 digits", u.indexOf("https://wa.me/919812083516?text=") === 0);
H.ok("CRM: greets by name (not the site), carries the review link", /^Namaste Ramesh Chug,/.test(t) && /g\.page\/r\/CQ6kBwH01QxFEBM\/review/.test(t));
var S2 = H.lift("service", ["svReviewWa"], {}, []);
H.ok("Service: same review link", /g\.page\/r\/CQ6kBwH01QxFEBM\/review/.test(decodeURIComponent(S2.svReviewWa("9812083516", "Ram").split("?text=")[1])));
var sv = H.read("service"), s = H.read("team");
H.ok("Service: not offered on a payment receipt", /can && !t\.pay \?/.test(sv) && /S\.cxTell = \{ pay: 1,/.test(sv));
H.ok("CRM: a brand executive quote opens as a CRM quote draft with its own discounts", /act === "bx-qcrm"/.test(s) && /disc: Number\(l\.disc\) \|\| 0/.test(s) && /S\.qz = \{ step: 4, location: "", client: _bq\.client/.test(s));
H.done();
