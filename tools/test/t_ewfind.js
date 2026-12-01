/* CRM 6.9.1084 / Service 4.6.0 / Challan 1.172.0 / Collect 1.81.0 - HIS RULE: "while registering anything or selecting anything it
   must be mobile no first to check duplicate entry strictly ... device contacts ... if typing name initials will suggest names". */
var H = require("./harness.js");
var strip = function (s) { return s.replace(/\/\*[\s\S]*?\*\//g, " "); };
var apps = ["team", "service", "challan", "collect"], src = {};
apps.forEach(function (a) { src[a] = H.read(a); });
["ewDigits", "ewNameHit", "ewCanContacts", "ewPickContact", "ewContactBtn"].forEach(function (f) {
  var base = H.fnOf(src.team, f);
  H.ok(f + " is the same in every app", !!base && apps.every(function (a) { return H.fnOf(src[a], f) === base; }));
});
var F = H.lift("team", ["ewDigits", "ewNameHit"], {}, []);
H.eq("+91 and spaces come off", F.ewDigits("+91 78640 44000"), "7864044000");
H.eq("a leading 0 comes off", F.ewDigits("078640-44000"), "7864044000");
H.eq("starts with: 3", F.ewNameHit("Rajesh Kumar", "raj"), 3);
H.eq("initials with a space: 2", F.ewNameHit("Rajesh Kumar", "r k"), 2);
H.eq("initials run together: 2", F.ewNameHit("Rajesh Kumar Garg", "rkg"), 2);
H.eq("word starts in order: 2", F.ewNameHit("Ar Manish Gupta - Karnal", "man gup"), 2);
H.eq("inside the name: 1", F.ewNameHit("Rajesh Kumar", "esh"), 1);
H.eq("no match: 0", F.ewNameHit("Rajesh Kumar", "xyz"), 0);
/* the Service app's one search */
var cl = [{ name: "Rajesh Kumar", mobile: "78640 44000", area: "Model Town", location: "Panipat" }, { name: "Sunita Rani", mobile: "9812345678", location: "Sonipat" }];
var S = { data: { clients: cl, associates: [{ name: "Vikas - Karnal", mobile: "9000000001", location: "Karnal" }], team: [{ name: "Vivek Verma", mobile: "9000000002" }] } };
var V = H.lift("service", ["ewDigits", "ewNameHit", "svFind"], { S: S, clients: function () { return cl; }, installs: function () { return [{ client: "Old Customer", mobile: "9111111111", area: "Sector 12" }]; },
  complaints: function () { return []; }, tkAll: function () { return [{ name: "Ramesh Caller", mobile: "9222222222", area: "HUDA" }]; }, lower: function (s) { return String(s == null ? "" : s).trim().toLowerCase(); } }, []);
var h1 = V.svFind("7864044000");
H.eq("a full mobile finds the client first", h1[0] && h1[0].name + "|" + h1[0].kind, "Rajesh Kumar|client");
H.eq("part of a mobile finds him", (V.svFind("44000")[0] || {}).name, "Rajesh Kumar");
H.eq("initials find him", (V.svFind("r k")[0] || {}).name, "Rajesh Kumar");
H.eq("a machine on file is found by mobile", (V.svFind("9111111111")[0] || {}).kind, "machine");
H.eq("an earlier caller is found by name", (V.svFind("ramesh")[0] || {}).kind, "caller");
H.eq("a partner is found and said to be one", (V.svFind("9000000001")[0] || {}).kind, "partner");
H.eq("one letter finds nothing yet", V.svFind("r").length, 0);
var ss = strip(src.service);
H.ok("Service: the mobile box is first on a new complaint", /if \(!c && !N\.newCaller\) \{\s*h \+= '<label style="font-size:15px">Caller&rsquo;s mobile number/.test(ss));
H.ok("Service: a new caller with a client's number goes on the client's card", /var _own = clients\(\)\.filter\(function \(x\) \{ return ewDigits\(x\.mobile\) === mob/.test(ss));
H.ok("Service: new caller form asks the mobile before the name", ss.indexOf('<label>Mobile</label><input id="sv2_mob"') < ss.indexOf('<label>Caller&rsquo;s name</label><input id="sv2_nm"'));
var ts = strip(src.team);
H.ok("CRM: a new partner is asked the mobile first", ts.indexOf("(a.id ? '' : '<label>Mobile &mdash; first</label>") > -1 && ts.indexOf("(a.id ? '' : '<label>Mobile &mdash; first</label>") < ts.indexOf("'<label>Name</label><input id=\"m_aname\""));
H.ok("CRM: contacts on New lead, New partner and Which client?", /ewContactBtn\("c_mob", "c_name"\)/.test(ts) && /ewContactBtn\("m_amobile", "m_aname"\)/.test(ts) && /ewContactBtn\("qz_client"\)/.test(ts));
H.ok("Challan: New on the book asks the mobile first", /inp\("mobile", "Mobile &mdash; first"[\s\S]{0,200}inp\("name", "Name"/.test(strip(src.challan)));
H.done();
