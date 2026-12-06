/* Complaint page 2026.12.06-6 - site location from the card: GPS or a pasted Maps link, saved as the CRM's own site:loc. */
var H = require("./harness.js");
var cp = H.read("complaint/index.html"), crm = H.read("team");
var P = H.lift("complaint/index.html", ["locParse"], {});
var C = H.lift("team", ["locParse"], {});
["https://www.google.com/maps/place/x/@29.31234,76.41234,17z", "29.3, 76.4", "https://maps.app.goo.gl/AbCd123", "https://www.google.com/maps?q=29.1,76.2", "not a place"].forEach(function (s) {
  H.eq("the page reads '" + s.slice(0, 40) + "' as the CRM does", JSON.stringify(P.locParse(s)), JSON.stringify(C.locParse(s)));
});
var f = H.fnOf(cp, "locSave");
H.ok("saved as the CRM's record: audit site:loc, target cl:<client>|", /action: "site:loc"/.test(f) && /target: "cl:" \+ low\(p\.name\) \+ "\|"/.test(f) && /action: "teamSave"/.test(f) && /tab: "audit"/.test(f));
H.ok("the CRM reads that target for a client", /return c \? "cl:" \+ c \+ "\|" \+ s : ""/.test(crm));
H.ok("the card offers GPS and a pasted link when not set, Change when set", /data-loc="gps"/.test(H.fnOf(cp, "locCell")) && /data-loc="paste"/.test(H.fnOf(cp, "locCell")) && /data-loc="open"/.test(H.fnOf(cp, "locCell")) && /locCell\(nav\)/.test(cp));
H.done();
