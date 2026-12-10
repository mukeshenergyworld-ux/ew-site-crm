/* CRM 6.9.1075 - his screen on 6.9.1074: Plumber search by mobile -> "No plumber matches". Measured: two partners are
   called "Sunil" (PL091 Panipat, PL108 Sonipat - the one with that mobile); the list kept only the first of a name.
   And his words "once selected, show partner phone no also to cross check". Lifts the REAL functions. */
var H = require("./harness.js");
var sel = { getAttribute: function (k) { return { "data-ppk-role": "plumber", "data-ppk-add": "1" }[k] || null; } };
var S = { data: { associates: [
  { id: "A1", name: "Sunil", code: "PL091", role: "Plumber", mobile: "9000000001", location: "Panipat" },
  { id: "A2", name: "Sunil", code: "PL108", role: "Plumber", mobile: "7864044000", location: "Sonipat" },
  { id: "A3", name: "Raju - Samalkha", code: "PL197", role: "Plumber", mobile: "9000000003", location: "Samalkha" }
] } };
var ctx = { S: S, el: function () { return sel; }, esc: function (s) { return String(s); }, alpha: function (a, b) { return a < b ? -1 : a > b ? 1 : 0; } };
if (!ctx.isCancelled) ctx.isCancelled = function () { return false; };   /* 6.9.1109 - pickers leave merged / set-aside partners out (partnerGone) */
var F = H.lift("team", ["ppkTrade", "ppkHit", "ewNameHit", "ppkSugHtml", "ppkWhoHtml", "partnerGone", "partnerMergeMap"], ctx, ["_pmCache", "_pmKey"]);
var qb = function (v) { return { value: v, getAttribute: function () { return "c_plumb"; } }; };
var h = F.ppkSugHtml(qb("7864044000"));
H.ok("his screen: the second Sunil (PL108) is found by his mobile", /data-aid="A2"/.test(h) && !/No plumber matches/.test(h));
H.ok("...marked as sharing a name, so a tap renames before it picks", /data-aid="A2" data-twin="1"/.test(h) && /another partner has the same name/.test(h));
var h2 = F.ppkSugHtml(qb("sunil"));
H.ok("searching the name shows both Sunils, each with his number and town", /PL091 · Panipat/.test(h2) && /PL108 · Sonipat/.test(h2));
H.ok("a name only one partner has is a plain pick", !/data-aid="A3" data-twin/.test(F.ppkSugHtml(qb("raju"))));
var w = F.ppkWhoHtml("Raju - Samalkha");
H.ok("picked: his number, town and mobile show, the mobile rings", /PL197 Raju - Samalkha/.test(w) && /Samalkha/.test(w) && /tel:\+919000000003/.test(w) && /90000 00003/.test(w));
var w2 = F.ppkWhoHtml("Sunil");
H.ok("picked by a shared name: both are shown with a warning", /2 partners are called Sunil/.test(w2) && /PL091/.test(w2) && /PL108/.test(w2));
H.eq("nothing picked: nothing shown", F.ppkWhoHtml(""), "");
var src = H.read("team/app.src.js").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("every picker carries the line", /class="ppk-who" data-for="/.test(src));
H.ok("tapping a shared name opens the rename, sheet held", /data-twin"\) === "1"/.test(src) && /ppkTwinRename\(t, _ta2\)/.test(src));
H.ok("after the rename from a picker he comes back picked, without a repaint over the sheet", /if \(S\.asReturn\) asComeBack\(an, _pl\.location\); else refresh\(\);/.test(src));
H.ok("6.9.1076 - a NEW partner whose name is taken is refused, with Name - City offered in one tap", /if \(!id && \(S\.data\.associates \|\| \[\]\)\.some\(function \(x\) \{ return dkey\(x\.name\) === dkey\(an\); \}\)\)/.test(src) && /data-act="as-name-use"/.test(src) && /act === "as-name-use"/.test(src));
H.ok("...and a rename onto a taken name is still refused", /that would be a merge, not a rename/.test(src));
H.done();
