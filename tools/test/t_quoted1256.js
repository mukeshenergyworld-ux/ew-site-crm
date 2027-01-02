/* 6.9.1256 - what was quoted, at what discount and by whom, on top of Finalise. */
var H = require("./harness"), S = { data: { quotes: [] } }, PRE = { toto: 47 }, no = {};
var F = H.lift("team", ["qtdRows", "qtdPct", "qtdBox", "bsJ", "bsSplit"], { S: S, dkey: function (x) { return String(x == null ? "" : x).trim().toLowerCase(); }, dupFamily: function () { return ["A Old"]; }, mstOf: function () { return "Builder"; }, isCancelled: function (t, i) { return !!no[i]; },
  presRealBrand: function (b) { return !/accessory/i.test(b); }, qNo: function (q) { return q.id; }, pctTxt: function (x) { return x + "%"; }, esc: String, dmy: String, localDay: function (x) { return String(x).slice(0, 10); }, today: function () { return "2027-01-02"; }, plural: function (n, w) { return n + " " + w; },
  discRowOn: function (c, b) { var k = String(b).toLowerCase(); return k in PRE ? { pct: PRE[k] } : null; } }, []);
var q = function (id, cl, by, at, br, L, st) { return { id: id, client: cl, createdBy: by, createdAt: at, brand: br, status: st || "Draft", discountPct: 30, items: JSON.stringify(L) }; };
S.data.quotes = [q("Q1", "A", "Seller One", "2026-10-01", "TOTO", [{ brand: "TOTO", bd: 44 }], "Revised"), q("Q2", "A Old", "Seller Two", "2026-12-05", "TOTO, FIMA", [{ brand: "TOTO", bd: 47 }, { brand: "TOTO", bd: 47, disc: 50 }, { brand: "FIMA", bd: 20 }, { brand: "Accessory", bd: 9 }]), q("Q3", "Other", "X", "2026-12-06", "TOTO", [{ brand: "TOTO", bd: 1 }]), q("Q4", "Builder", "Y", "2026-11-01", "LEO", [{ brand: "", bd: null }]), q("Q5", "A", "Z", "2026-12-30", "TOTO", [{ brand: "TOTO", bd: 60 }])];
no.Q5 = 1; var R = F.qtdRows("A");
H.eq("newest quote first, an item's own rate counts, a cancelled quote does not", R.toto.q.map(function (x) { return x.no + " " + x.lo + "-" + x.hi + " " + x.by; }).join("|"), "Q2 47-50 Seller Two|Q1 44-44 Seller One");
H.ok("his old name and his master account are read, another client is not", R.fima.q[0].lo === 20 && R.leo.q[0].lo === 30 && !R.accessory);
var B = F.qtdBox("A", ["TOTO", "TOTO", "MEA", "Accessory"], "2027-01-02");
H.ok("the brands of this challan first, once each; one never quoted says so", B.split("<b>TOTO</b>").length === 2 && /<b>MEA<\/b>[\s\S]*?not quoted[\s\S]*?not set/.test(B) && /2 other brand quoted to him/.test(B));
H.ok("who and the older figure", /47%\u201350%/.test(B) && /Seller Two/.test(B) && /earlier 44% \u00b7 Seller One/.test(B)); H.ok("same as quoted: not red", !/not as quoted/.test(B.split("MEA")[0]));
PRE.toto = 40; H.ok("a preset that is not what was quoted is red", /not as quoted/.test(F.qtdBox("A", ["TOTO"], "")));
S.data.quotes = []; H.ok("no quote at all: one line", /No quote on file/.test(F.qtdBox("A", ["TOTO"], "")));
["team", "challan"].forEach(function (app) {
  var D = { data: { challans: [{ id: "old" }] } }, W = H.lift(app, ["siteNotSelf", "hlNorm"], { S: D, toast: function () { }, setTimeout: function () { } }, []);
  var a = { id: "n", customerName: "Test Ji - Sec 11", site: "test  ji sec 11" }, b = { id: "old", customerName: "A", site: "A" }, c = { id: "m", customerName: "A", site: "Plot 5" };
  H.ok(app + ": his own name as the site is taken off a new challan", W.siteNotSelf("challans", a) && a.site === ""); H.ok(app + ": an old one and a real site are left as they are", !W.siteNotSelf("challans", b) && b.site === "A" && !W.siteNotSelf("returns", c) && c.site === "Plot 5" && !W.siteNotSelf("quotes", { customerName: "A", site: "A" }));
});
var T = require("fs").readFileSync(require("path").join(__dirname, "../../team/app.src.js"), "utf8"); H.ok("the Discount pattern has the quoted column", /k: "qtd", t: "QUOTED"/.test(T) && /qtd: _q \? _q\.hi : -1/.test(T));
H.done();
