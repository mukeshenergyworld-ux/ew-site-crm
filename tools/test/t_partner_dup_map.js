/* CRM 6.9.1074 - his words: "its showing pl already there, and now showing while search, fix it permanently, and make
   it simple to search" and "while picking any location area, must suggest as per map, so that in future we can search
   nearby plumbers". Lifts the REAL ppkTrade, ppkHit, ppkSugHtml, asSameMobile, asSameHtml, amapRows, amapKm. */
var H = require("./harness.js");
var sel = { getAttribute: function (k) { return { "data-ppk-role": "plumber", "data-ppk-add": "1" }[k] || null; } };
var S = { asReturn: { field: "c_plumb" }, data: { associates: [
  { id: "A1", name: "Sunil", code: "PL108", role: "", mobile: "78640 44000", location: "Sonipat" },
  { id: "A2", name: "Raj Architects", code: "AR020", role: "Architect", mobile: "9812022222", location: "Sonipat" }
] } };
var ctx = { S: S, el: function () { return sel; }, esc: function (s) { return String(s); }, alpha: function (a, b) { return a < b ? -1 : a > b ? 1 : 0; } };
if (!ctx.isCancelled) ctx.isCancelled = function () { return false; };   /* 6.9.1109 - pickers leave merged / set-aside partners out (partnerGone) */
var F = H.lift("team", ["ppkTrade", "ppkHit", "ewNameHit", "ppkSugHtml", "asSameMobile", "asSameHtml", "amapKm", "amapRows", "partnerGone", "partnerMergeMap"], ctx, ["_pmCache", "_pmKey"]);
H.eq("a partner with no role is read off his number: PL108 is a plumber", F.ppkTrade(S.data.associates[0]), "plumber");
var qb = { value: "7864044000", getAttribute: function () { return "c_plumb"; } };
H.ok("searching his mobile in the Plumber box finds PL108 Sunil (his screen)", /class="ppk-sug-i"[^>]*data-n="Sunil"/.test(F.ppkSugHtml(qb)));
H.eq("the New partner form sees the same mobile", F.asSameMobile("7864044000", "").map(function (x) { return x.code; }).join(), "PL108");
H.eq("...typed with +91 too", F.asSameMobile("+91 78640-44000", "").length, 1);
H.eq("...but not himself when he is being edited", F.asSameMobile("7864044000", "A1").length, 0);
H.eq("nine digits are not checked yet", F.asSameMobile("786404400", "").length, 0);
H.ok("the card offers Use PL108 Sunil when he came from a picker", /data-act="as-use" data-id="A1"[^>]*>Use PL108 Sunil/.test(F.asSameHtml(F.asSameMobile("7864044000", ""))));
S.asReturn = null;
H.ok("...and Open from the partners screen", />Open PL108 Sunil/.test(F.asSameHtml(F.asSameMobile("7864044000", ""))));
/* the map: Sector 7 of other towns must not be offered for Gannaur */
var gan = [77.0176, 29.1333];
var j = { features: [
  { properties: { name: "Sector 7", type: "locality", city: "Sonipat", countrycode: "IN" }, geometry: { coordinates: [77.02, 28.98] } },
  { properties: { name: "Sector 7", type: "district", city: "Chandigarh", countrycode: "IN" }, geometry: { coordinates: [76.79, 30.73] } },
  { properties: { name: "Gannaur Mandi", type: "locality", city: "Gannaur", countrycode: "IN" }, geometry: { coordinates: [77.02, 29.135] } }
] };
var rows = F.amapRows(j, "Ganaur", gan);
H.eq("another town's Sector 7 (Chandigarh, 179 km) is dropped", rows.some(function (r) { return r.town === "Chandigarh"; }), false);
H.eq("nearest first", rows[0].name, "Gannaur Mandi");
H.ok("distance is kept on each row", rows[0].km < 1 && rows[1].km > 15 && rows[1].km < 25);
H.eq("Gannaur to Sonipat is about 17 km", Math.round(F.amapKm([77.0176, 29.1333], [77.0151, 28.9931])), 16);
var src = H.read("team/app.src.js").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("both Area boxes carry the map search", /amapHtml\("m_aarea", "m_aloc"\)/.test(src) && /amapHtml\("c_area", "c_loc"\)/.test(src));
H.ok("a picked place keeps its point once, as an area:geo row", /action: "area:geo"/.test(src) && /!areaGeo\(loc, use\)/.test(src));
H.done();
