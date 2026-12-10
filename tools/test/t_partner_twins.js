/* CRM 6.9.1109 / Visit 1.39.0 - HIS SCREEN: the plumber picker for "prem" (PL224 Ashish - Prem, PL225 Prem, PL057 Prem
   Anuragi, PL056 Prem Kumar MT, PL189 Prem M/T). HIS WORDS: "there are many duplicated, check and fix all".
   The real partnerNear / partnerDupGroups lifted, driven with the shape of his book. */
var H = require("./harness.js");
var P = function (id, code, name, role, mob, extra) { return Object.assign({ id: id, code: code, name: name, role: role, mobile: mob || "", createdAt: "2026-07-15" }, extra || {}); };
var assoc = [P("A56", "PL056", "Prem Kumar MT", "Plumber", "9896447561"), P("A57", "PL057", "Prem Anuragi", "Plumber", "8607055416"),
  P("A189", "PL189", "Prem M/T", "Plumber", ""), P("A224", "PL224", "Ashish - Prem", "Plumber", "9519263019"), P("A225", "PL225", "Prem", "Plumber", ""),
  P("A42", "PL042", "Mahabir", "Plumber", "9000007191"), P("A226", "PL226", "Mahavir", "Plumber", ""), P("A193", "PL193", "Bheera - Ranbir", "Plumber", "9000005648"),
  P("A228", "PL228", "Beera", "Plumber", ""), P("A6", "AR006", "Karan Singh", "Architect", "9000001472"), P("A130", "AR130", "Karan", "Architect", ""),
  P("A7", "PL007", "Rakesh", "Plumber", ""), P("AX", "PL300", "Old copy", "Plumber", "9000000001"), P("AY", "PL301", "Set aside", "Plumber", "")];
var audit = [{ action: "partner:merge", target: "AX", detail: JSON.stringify({ into: "A56" }) }];
var S = { data: { associates: assoc, audit: audit, clients: [{ plumber: "Prem Kumar MT" }, { plumber: "Mahabir" }, { plumber: "Mahabir" }], challans: [] } };
var stubs = { S: S, isCancelled: function (t, id) { return id === "AY"; }, dkey: function (s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase(); } };
var C = H.lift("team", ["partnerMergeMap", "partnerGone", "pnToks", "pnEd1", "partnerNear", "partnerDupGroups"], stubs, ["PN_STOP", "_pmCache", "_pmKey"]);
var codes = function (l) { return l.map(function (a) { return a.code; }).sort().join(","); };
H.eq("\"Prem\" finds every Prem with that word", codes(C.partnerNear("Prem", "Plumber")), "PL056,PL057,PL189,PL224");
H.eq("\"Prem M/T\" is a short form of Prem Kumar MT (M/T = MT)", codes(C.partnerNear("Prem M/T", "Plumber", "A189")), "PL056");
H.eq("\"Beera\" finds Bheera - Ranbir (a spelling slip)", codes(C.partnerNear("Beera", "Plumber", "A228")), "PL193");
H.eq("\"Mahavir\" finds Mahabir", codes(C.partnerNear("Mahavir", "Plumber", "A226")), "PL042");
H.eq("an architect name is matched against architects only", codes(C.partnerNear("Karan", "Architect", "A130")), "AR006");
H.ok("a merged or set-aside copy is gone", C.partnerGone(assoc[12]) && C.partnerGone(assoc[13]) && !C.partnerGone(assoc[0]));
var G = C.partnerDupGroups(), nm = G.filter(function (g) { return g.name; });
H.eq("Duplicate partners lists the no-mobile twins (Prem M/T, Prem, Mahavir, Beera, Karan; Rakesh has no twin)", nm.map(function (g) { return g.recs[g.recs.length - 1].code; }).sort().join(","), "AR130,PL189,PL225,PL226,PL228");
var g189 = nm.filter(function (g) { return g.recs[g.recs.length - 1].code === "PL189"; })[0];
H.eq("its main is the one with the mobile", g189.main.code, "PL056");
var src = require("fs").readFileSync(require("path").join(__dirname, "..", "..", "team", "app.src.js"), "utf8");
H.ok("pickers leave merged and set-aside partners out", /if \(partnerGone\(a\)\) return;   \/\* 6\.9\.1109/.test(src) && /seen\[n\.toLowerCase\(\)\] \|\| partnerGone\(a\)\) return;/.test(src) && /if \(!n \|\| seen\[n\] \|\| partnerGone\(a\)\) return;/.test(src));
H.ok("a name twin merge folds only the no-mobile copy", /if \(_pg\.name\) \{ var _nm0 = _pg\.recs\[_pg\.recs\.length - 1\]; _others = _pmain\.id === _nm0\.id \? \[\] : \[_nm0\]; \}/.test(src));
H.ok("CRM: a typed twin is not auto-added", /if \(partnerNear\(name, role\)\.length\) \{ try \{ toast/.test(src));
var vis = require("fs").readFileSync(require("path").join(__dirname, "..", "..", "visit", "index.src.html"), "utf8");
H.ok("Visit: merged partners left out, a typed twin stops the save, and is not auto-added", /partnerMerged\(\)\[String\(a\.id \|\| ""\)\]\) return;   \/\* 1\.39\.0/.test(vis) && (vis.match(/partnerTypedCheck\(/g) || []).length >= 7 && /if \(!hit && m\.length !== 10 && partnerNear\(name, role\)\.length\) return Promise\.resolve\(null\);/.test(vis));
H.done();
