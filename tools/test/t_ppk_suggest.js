/* CRM 6.9.1073 - his screen: Plumber search "7864044000", box still "- nobody -"; his words "searching partner by name
   or phone no must show suggestion to select from dropdown". Lifts the REAL ppkHit and ppkSugHtml. */
var H = require("./harness.js");
var sel = { getAttribute: function (k) { return { "data-ppk-role": "plumber", "data-ppk-add": "1" }[k] || null; } };
var ctx = {
  S: { data: { associates: [
    { name: "Raju - Samalkha", code: "PL197", role: "Plumber", mobile: "78640 44000", location: "Samalkha" },
    { name: "Rajesh - Manoranjan", code: "PL061", role: "plumber", mobile: "+91 98120-11111", location: "Panipat" },
    { name: "Raj Architects", code: "AR020", role: "Architect", mobile: "9812022222", location: "Sonipat" }
  ] } },
  el: function () { return sel; }, esc: function (s) { return String(s); },
  alpha: function (a, b) { return a < b ? -1 : a > b ? 1 : 0; }
};
if (!ctx.isCancelled) ctx.isCancelled = function () { return false; };   /* 6.9.1109 - pickers leave merged / set-aside partners out (partnerGone) */
var F = H.lift("team", ["ppkTrade", "ppkHit", "ewNameHit", "ppkSugHtml", "partnerGone", "partnerMergeMap"], ctx, ["_pmCache", "_pmKey"]);
var a = ctx.S.data.associates;
H.eq("digits typed whole find a mobile saved with a space", F.ppkHit(a[0], "7864044000"), true);
H.eq("...and with +91 and a dash", F.ppkHit(a[1], "9812011111"), true);
H.eq("...and typed with 91 in front", F.ppkHit(a[1], "919812011111"), true);
H.eq("part of a mobile", F.ppkHit(a[0], "78640"), true);
H.eq("a name part still matches", F.ppkHit(a[0], "raju"), true);
H.eq("a wrong number does not", F.ppkHit(a[0], "9999999999"), false);
var qb = function (v) { return { value: v, getAttribute: function () { return "c_plumb"; } }; };
var h = F.ppkSugHtml(qb("7864044000"));
H.ok("the list shows the plumber with that mobile, tappable", /class="ppk-sug-i"[^>]*data-n="Raju - Samalkha"/.test(h));
H.ok("...and the last row adds a new plumber", /ppk-sug-new[^>]*>\+ Add new plumber/.test(h));
var h2 = F.ppkSugHtml(qb("raj"));
H.ok("both plumbers named Raj are offered", /data-n="Raju - Samalkha"/.test(h2) && /data-n="Rajesh - Manoranjan"/.test(h2));
H.ok("the architect is shown greyed, not tappable, saying his trade", !/data-n="Raj Architects"/.test(h2) && /Raj Architects[^<]*<span[^>]*>[^<]*registered as architect, not plumber/.test(h2));
H.ok("no match says so, and still offers Add new", /No plumber matches/.test(F.ppkSugHtml(qb("zzz"))) && /Add new plumber/.test(F.ppkSugHtml(qb("zzz"))));
H.eq("an empty box shows nothing", F.ppkSugHtml(qb("")), "");
H.done();
