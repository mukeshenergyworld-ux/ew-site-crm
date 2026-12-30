/* 6.9.1228 / 1.220.0 / 1.117.0 - one item, one code; the challan on screen and on paper are the same */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var rd = function (a) { return fs.readFileSync(path.join(__dirname, "..", "..", a), "utf8"); }, cut = function (s) { return s.slice(s.indexOf("/* ==EW-ITWORDS:START== */"), s.indexOf("/* ==EW-ITWORDS:END== */")); };
var T = rd("team/app.src.js"), C = rd("challan/index.src.html"), P = rd("collect/index.src.html");
H.ok("the same in the CRM, Challan and Payment", cut(T).length > 2500 && cut(T) === cut(C) && cut(C) === cut(P));
var on = { "CW592MUNW1": 1, "TBN01001B": 1, "CW362MUNW1": 1, "CW522MUNW1": 1, "ST28226": 1 }, f = new Function("PRODUCTS", "itKnown", cut(T) + " return itWords;")([], function (c) { return !!on[c]; });
var w = function (c, d) { return f({ code: c, desc: d }); };
H.eq("524, item 2", w("TC600VS#W", "Soft Close Seat & Cover Pairs with wall hung toilet CW592MUNW1"), "Soft Close Seat & Cover Pairs with wall hung toilet");
H.eq("its own code in the name", w("F2067CR", "F2067CR Hand shower"), "Hand shower"); H.eq("brand joined to it", w("4SND", "FILTER - PENTAIR-4SND Removes dirt"), "FILTER - PENTAIR Removes dirt");
H.eq("several codes", w("TC512AW", "Seat for wall hung toilets CW362MUNW1 / CW522MUNW1"), "Seat for wall hung toilets"); H.eq("a code in the middle", w("TBG01304BA", "Fits on TOTO's TBN01001B MINI UNIT box"), "Fits on TOTO's MINI UNIT box");
["HT Height Riser 110 - L150", "Kombifix element, H109, with Sigma cistern 8 cm", "Actuator plate - black RAL9005", "HR TEE 20 x 1/2 Female", "CPVC Pipe SDR 11 25mm", "SCALA2 3-45 AKCCDE pump 230V", "PVC BEND 110MM 87.5"].forEach(function (d) { H.eq("size, colour or model stays: " + d, w("X100", d), d); });
H.eq("a family code", w("TBN11FC0A", "body for the controller panels (TBV111xxA)"), "body for the controller panels"); H.eq("typed by hand: untouched", f({ code: "X-12", desc: "as per F2067CR" }), "as per F2067CR"); H.eq("the name is only the code: nothing left to repeat", w("F2416VCR", "F2416VCR"), "");
[["CRM", T], ["Challan", C]].forEach(function (a) { H.ok(a[0] + ": every tag is followed by the clean words", !/cdTag\(\w+\) \+ esc\(\w+\.(desc|name)/.test(a[1])); H.ok(a[0] + ": the print puts the code first, once", /return chPdfWords\(cd \+ \(cd && ds \? " - " : ""\) \+ ds/.test(a[1])); });
[["team", "CRM"], ["challan", "Challan"], ["collect", "Payment"]].forEach(function (a) { var s = a[0] === "team" ? T : a[0] === "challan" ? C : P; H.ok(a[1] + ": items keep the order of the challan", !/priced\.sort\(function \(a, b\) \{ return \(b\.disc/.test(s)); });
H.ok("Challan details add up: net amounts, freight, GST, then the total", /end\("Challan total", money\(tot\), 1\)/.test(C) && /money\(x\.amt\)/.test(C.slice(C.indexOf("function chDetail"), C.indexOf("function chDetail") + 4500)));
H.done();
