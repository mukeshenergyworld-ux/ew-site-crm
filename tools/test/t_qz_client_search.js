/* CRM 6.9.1077 - his words: "make provision to search client by its phone no, also include partners in search result,
   sometime challan is to be made by partners name". Lifts the REAL qzDig, qzSugRows, qzSugHtml, qzPartnerClient. */
var H = require("./harness.js");
var S = { data: {
  clients: [
    { name: "Ramesh Chug - Sec 11", mobile: "98120 83516", location: "Panipat", area: "Sector 11" },
    { name: "Sunil Sandy", mobile: "+91 70537-51000", location: "Sonipat", area: "Sector 15" },
    { name: "Raju - Samalkha", mobile: "9000000003", location: "samalkha" }
  ],
  associates: [
    { id: "A1", name: "Raju - Samalkha", code: "PL197", role: "Plumber", mobile: "9000000003", location: "samalkha" },
    { id: "A2", name: "Sunil - Sonipat", code: "PL108", role: "Plumber", mobile: "7864044000", location: "Sonipat" }
  ] } };
var ctx = { S: S, esc: function (s) { return String(s); }, isCancelled: function () { return false; },
  dkey: function (s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, " "); } };
var F = H.lift("team", ["qzDig", "qzSugRows", "ewNameHit", "qzSugHtml", "qzPartnerClient"], ctx, []);
var r = F.qzSugRows("9812083516", "Sonipat");
H.eq("a client found by his whole mobile, saved with a space, even with another town chosen", r.cl.map(function (c) { return c.name; }).join(), "Ramesh Chug - Sec 11");
H.eq("...by part of it", F.qzSugRows("70537", "Panipat").cl.length, 1);
H.eq("...typed with +91", F.qzSugRows("+91 7053751000", "*").cl[0].name, "Sunil Sandy");
H.eq("by name, inside the chosen town", F.qzSugRows("sunil", "Sonipat").cl.length, 1);
H.eq("by area", F.qzSugRows("sector 11", "*").cl[0].name, "Ramesh Chug - Sec 11");
var p = F.qzSugRows("7864044000", "Panipat");
H.eq("a partner found by his mobile", p.pa.map(function (a) { return a.code; }).join(), "PL108");
H.ok("the list marks him Partner, with code, trade, town and mobile", /qz-sug-p[^>]*data-id="A2"/.test(F.qzSugHtml("7864044000", "Panipat")) && /Partner<\/span>PL108 Sunil - Sonipat/.test(F.qzSugHtml("7864044000", "Panipat")) && /78640 44000/.test(F.qzSugHtml("7864044000", "Panipat")));
H.eq("a partner with a client card of his own (same name) uses it", (F.qzPartnerClient(S.data.associates[0]) || {}).name, "Raju - Samalkha");
H.eq("a partner without one: none (New lead opens with him filled in)", F.qzPartnerClient(S.data.associates[1]), null);
H.ok("nothing found says so", /No client or partner matches/.test(F.qzSugHtml("zzzz", "*")));
var src = H.read("team/app.src.js").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("the Which client? box carries the list (no name-only datalist)", /id="qz_sug"/.test(src) && !/list="clientlist"/.test(src));
H.ok("6.9.1078 - a partner with no card gets one made in one confirmed step, not the New lead form", /Make his card and go on/.test(src) && /notes: "Partner's own account \(" \+ _lbl \+ "\)"/.test(src) && !/No client card for " \+ a\.name \+ " yet/.test(src));
H.done();
