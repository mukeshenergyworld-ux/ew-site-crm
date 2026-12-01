/* CRM 6.9.1092 / Brand 1.6.0 / Companion BX7 - a brand executive's quote on behalf of Energy World. */
var H = require("./harness.js");
var P = [{ code: "CW552", desc: "Wall Hung Toilet\nlong text", price: 100000, unit: "Set", brand: "TOTO" }, { code: "F1", desc: "Mixer", price: 9000, unit: "No", brand: "FIMA" },
  { code: "H1", desc: "HT PRO pipe", price: 500, unit: "Mtr", brand: "Huliot HT PRO" }, { code: "Z0", desc: "No price", price: 0, brand: "TOTO" }];
var TB = { TOTO: { sep: [[45, 0.5], [50, 0.25]] }, LEO: { inT: 1, upto: 50 }, DRP: { inT: 1, upto: 40 } };
var C = H.lift("team", ["bxNormB", "bxMaxDisc", "bxCatItems", "bxCats"], { PRODUCTS: P, xpTb: function () { return TB; }, xpKey: function (b) { return String(b).toUpperCase(); }, today: function () { return "2026-12-01"; },
  discCeil: function (b) { return /drp/i.test(b) ? 35 : 0; } }, []);
H.eq("TOTO (separately paid): the top slab, 50", C.bxMaxDisc("TOTO"), 50);
H.eq("a target brand: its limit", C.bxMaxDisc("LEO"), 50);
H.eq("never above a ceiling: DRP 35", C.bxMaxDisc("DRP"), 35);
H.eq("unknown brand: 0 - every discount waits for the owner", C.bxMaxDisc("NOBODY"), 0);
var it = C.bxCatItems("TOTO");
H.eq("only his brand, priced items, first line of the name", it.length + "|" + it[0].d + "|" + it[0].p, "1|Wall Hung Toilet|100000");
H.eq("Huliot matches its families", C.bxCatItems("Huliot").length, 1);
var cs = C.bxCats([{ brand: "TOTO" }, { brand: "toto" }, { brand: "FIMA" }]);
H.eq("one list a brand", Object.keys(cs).join(","), "TOTO,FIMA");
var s = H.read("team");
H.ok("the price lists go with Send to brand app", /bxCall\("sync", \{ people: people, books: books, dup: dup \|\| undefined, partners: partners, cats: cats \}\)/.test(s));
H.ok("Admin: quotes listed, Approve / Decline for a waiting one", /h \+= bxQuotesCard\(\);/.test(s) && /bxCall\("qdecide", \{ qid: _qd, ok: _ok \? 1 : 0 \}\)/.test(s));
var b = require("fs").readFileSync(__dirname + "/../../brand/index.html", "utf8");
H.ok("Brand app: his name on the PDF as brand executive, on behalf of Energy World", /"Brand Executive - " \+ String\(me\.brand/.test(b) && /on behalf of Energy World/.test(b));
H.ok("Brand app: the server prices it - the phone sends code, qty, discount only", /lines: z\.lines\.map\(function \(l\) \{ return \{ c: l\.c, q: Number\(l\.q\), d: qzLineDisc\(l\) \}; \}\)/.test(b));
H.ok("Brand app: the PDF is filed before it is shared", b.indexOf('call("bxQuote", { op: "pdf"') < b.indexOf("navigator.share({ files"));
H.done();
