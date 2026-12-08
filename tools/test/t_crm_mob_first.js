/* CRM 6.9.1050 - a new lead asks the mobile first and says who already has it. Lifts the REAL mobHits and mobChkHtml. */
var H = require("./harness.js");
var ctx = { S: { data: {
    clients: [{ id: "c1", code: "EW101", name: "Ashish Bhuker", mobile: "+91 81683 06759", ownedBy: "Rajiv", createdAt: "2026-10-01", stage: "Plumbing" }],
    sites: [{ id: "s1", name: "Sector 13 house", client: "Ashish Bhuker", mobile: "8168306759", createdBy: "Imran", createdAt: "2026-10-05" }],
    associates: [{ id: "a1", code: "PL07", name: "Ramesh", role: "Plumber", mobile: "9813562642" }],
    team: [{ name: "Sonu", role: "sales", mobile: "9999900000" }] } },
  isCancelled: function () { return false; }, plural: function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); }, mstOf: function (n) { return ctx.mst[n] || ""; }, mstSites: function (m) { return ctx.under[m] || []; }, mst: {}, under: {}, esc: function (s) { return String(s == null ? "" : s); }, dmy: function (s) { return s; }, roleIs: function (r) { return ctx.admin && r === "admin"; } };
var F = H.lift("team", ["mobHits", "mobChkHtml", "mobNewSiteHtml", "mobAdminBtn", "mobPersonOf", "nsMaster", "nsBannerHtml"], ctx);
var L = F.mobHits("8168306759", "");
H.eq("client and site both found (a +91 number matches)", L.map(function (x) { return x.kind; }).join(","), "client,site");
var h = F.mobChkHtml("8168306759", "");
H.ok("says Already registered, the name and who entered it", /Already registered/.test(h) && /EW101 Ashish Bhuker/.test(h) && /by <b>Rajiv<\/b>/.test(h) && /by <b>Imran<\/b>/.test(h));
H.ok("a partner's number is called out", /Not a client/.test(F.mobChkHtml("9813562642", "")) && /PL07 Ramesh/.test(F.mobChkHtml("9813562642", "")));
H.ok("a staff number is called out", /our staff member/.test(F.mobChkHtml("9999900000", "")));
H.ok("a new number says so", /New mobile/.test(F.mobChkHtml("7000000000", "")));
H.ok("short number counts digits", /7 of 10/.test(F.mobChkHtml("8168306", "")));
/* 6.9.1085 - strict: his sites under him, no second Save */
H.ok("offers Open his card and + New site for him", /data-act="dg-open" data-who="Ashish Bhuker"/.test(h) && /data-act="cl-newsite" data-n="Ashish Bhuker"[^>]*>\+ New site for Ashish Bhuker/.test(h));
H.ok("no 'press Save again' any more", !/Saving is allowed/.test(h));
H.ok("no admin way past for a sales user", !/cl-mob-admin/.test(h));
ctx.admin = true;
H.ok("an admin gets the reasoned exception", /cl-mob-admin/.test(F.mobChkHtml("8168306759", "")));
H.eq("the person is the part before the first dash", F.mobPersonOf("Ashish Bhuker - Panipat - Sector 15"), "Ashish Bhuker");
var src = H.read("team").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("save refuses a number on the book without New site or an admin reason", /if \(_mh\.length && !_ns && !_ao\)/.test(src) && !/Press Save again if it is a different site/.test(src));
H.ok("a new site must name the site", /Add the site after his name/.test(src));
var vs = H.read("visit").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("Visit: a client's number offers + New site for him, not a second person", /data-act="cn-newsite"/.test(vs) && !/Another site &mdash; save him/.test(vs));
H.ok("Visit: a partner's or staff number cannot become a client", /if \(notCl && !mineC\)/.test(vs));
/* 6.9.1102 - the new-site form says so with the master tick; the save does not ask the same-mobile question twice */
ctx.S.newSiteOf = { from: "Aastha Ji", mob: "8558927855" };
var nb = F.nsBannerHtml();
H.ok("new-site form: says New site for him, tick on, bills through him", /New site for Aastha Ji/.test(nb) && /id="c_nsmst" checked/.test(nb) && /Bill through <b>&nbsp;Aastha Ji/.test(nb));
ctx.mst["Space Construction - MT Site"] = "Space Construction"; ctx.under["Space Construction"] = ["Space Construction - MT Site", "Space Construction - Sec 12 Site"];
ctx.S.newSiteOf = { from: "Space Construction - MT Site", mob: "9000000001" };
H.ok("a site already under a master bills the new one through the same master", /Bill through <b>&nbsp;Space Construction&nbsp;/.test(F.nsBannerHtml()) && /2 sites already under him/.test(F.nsBannerHtml()));
H.ok("Already registered names the master account", /Master account <b>Space Construction<\/b>/.test(F.mobNewSiteHtml([{ kind: "client", what: "Space Construction - MT Site" }])));
H.ok("the save skips the second duplicate question for a new site / admin exception", /if \(_ns \|\| _ao\) \{/.test(src) && /mstWrite\(_nc\.name, _nsM\)/.test(src));
H.done();
