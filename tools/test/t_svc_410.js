/* Service 4.10.0 + complaint page 2026.12.06-5 - installed-not-commissioned table and quick commissioning,
   spares & prices with a photo (admin), an engineer's own complaint is his, the complaint page is staff-only
   and its refresh keeps what is typed. The real functions are lifted and run. */
var H = require("./harness.js");
var src = H.read("service"), nc = function (n) { return H.fnOf(src, n).replace(/\/\*[\s\S]*?\*\//g, " "); };

/* 1. the table: one row a machine not commissioned, longest waiting first */
/* 6.9.1112 - the clock is pinned to 06:00 UTC: svNcRows rounds days from a date, so after 12:00 UTC every count read one more */
var _t0 = Date.parse(new Date().toISOString().slice(0, 10) + "T06:00:00Z"); Date.now = function () { return _t0; };
var day = function (n) { return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10); };
var all = [
  { c: { id: "CH1", customerName: "Bhavuk Matta", challanNo: "425", createdAt: day(16) + "T10:00:00Z" },
    lines: [{ idx: 0, name: "Water Softener", brand: "Pentair", comm: false, inst: "" }, { idx: 1, name: "Sand Filter", brand: "Pentair", comm: false, inst: day(3) }, { idx: 2, name: "Pump", brand: "Grundfos", comm: true }] },
  { c: { id: "CH2", customerName: "Ramesh", challanNo: "430", createdAt: day(2) + "T10:00:00Z" }, lines: [{ idx: 0, name: "Heat Pump", brand: "GHP+", comm: false, inst: "" }] }
];
var role = "service";
var stubs = { S: { ewiQ: "" }, sv2Key: function (x) { return String(x).toLowerCase(); }, localDay: function (x) { return String(x).slice(0, 10); },
  ewiAll: function () { return all; }, ewiCanMark: function () { return true; }, clientByName: function (n) { return n === "Bhavuk Matta" ? { mobile: "98120 00000" } : null; },
  esc: function (x) { return String(x); }, ewiD: function (x) { return x; } };
var L = H.lift("service", ["svNcRows", "svNcTable"], stubs);
var r = L.svNcRows(all);
H.eq("three machines waiting (the commissioned pump is not)", r.length, 3);
H.eq("longest waiting first: Bhavuk's softener, 16 days from delivery", r[0].l.name + " " + r[0].days, "Water Softener 16");
H.eq("an installed one counts from its installation", r.filter(function (o) { return o.l.name === "Sand Filter"; })[0].days, 3);
var t = L.svNcTable(all);
H.ok("a table with a Commission button per machine", /<table class="ewt">/.test(t) && (t.match(/data-act="ewi-q"/g) || []).length === 3);
H.ok("over 15 days is in red", /color:#b91c1c;font-weight:700">16 d/.test(t));

/* 2. quick commissioning */
H.ok("quick sheet: one date, photos of the installed product / handover, handover tick", /ewi-date" data-k="comm"/.test(nc("ewiQuickSheet")) && /class="ewi-pic" data-k="comm"/.test(nc("ewiQuickSheet")) && /id="ewq_ho"/.test(nc("ewiQuickSheet")) && /max="' \+ today\(\)/.test(nc("ewiQuickSheet")));
H.ok("save marks install (if not yet), commission and handover on one date", /E\.install = l\.inst \? null : \{ on: true, date: d/.test(nc("ewiQuickSave")) && /E\.hand = E\.qho === false \? null/.test(nc("ewiQuickSave")) && /ewiSave\(\)/.test(nc("ewiQuickSave")));
H.ok("photos are still required, once", /E\.quick != null && k !== "comm"\) real = false/.test(nc("ewiCheck")) && /Take at least one photo/.test(nc("ewiCheck")));
var C = H.lift("service", ["ewiCanMark"], { roleAny: function (l) { return l.indexOf(role) >= 0; }, S: { user: "Sunil" } });
H.ok("an engineer can mark it now", C.ewiCanMark() === true);
role = "accounts"; H.ok("accounts still cannot", C.ewiCanMark() === false);

/* 3. spares */
var saved = [];
var SS = { S: { data: { spares: [{ id: "S1", code: "SP-004", name: "MPV seal kit", category: "Softener", unit: "Nos", price: "" }], audit: [] }, user: "Mukesh", sp: { name: "Brine valve", price: "850", category: "Softener", unit: "Nos" } },
  roleIs: function (r2) { return r2 === "admin"; }, spares: function () { return SS.S.data.spares; }, toast: function (m) { SS.last = m; }, lower: function (x) { return String(x || "").toLowerCase(); },
  num: function (x) { return Number(String(x).replace(/,/g, "")) || 0; }, mintId: function (p) { return p + "-1"; }, saveRow: function (tab, row) { saved.push([tab, row]); },
  render: function () {}, money: function (n) { return "Rs " + n; }, api: function () { return Promise.resolve(null); }, el: function () { return null; }, val: function () { return ""; },
  canRecord: function () { return SS.rec !== false; }, PRODUCTS: [], sv2J: function (x) { try { return JSON.parse(x || "{}"); } catch (e) { return {}; } }, sv2FinSheet: function () { return ""; } };
var LIFT = ["spSave", "spKeep", "spCanEdit", "spCanPrice", "spStockOf", "spStockMap", "spCatOf", "spAudit", "spPut", "spLocal"];
var SP = H.lift("service", LIFT, SS);
SP.spSave(null);
H.eq("a new spare is saved to the spares tab", saved.length && saved[0][0], "spares");
H.eq("its code is made: next after SP-004", saved[0][1].code, "SP-005");
H.eq("its price is a number", saved[0][1].price, 850);
H.ok("the photo is kept as a spare:photo row", /action: "spare:photo"/.test(nc("spSave")) && /spareId: row\.id/.test(nc("spSave")));
SS.roleIs = function () { return false; }; SS.S.sp = { name: "Float valve", price: "1" }; saved = [];
var SP2 = H.lift("service", LIFT, SS); SP2.spSave(null);
H.ok("4.19.0: an engineer (service) adds a spare, but the price he typed is not kept - prices are the owner's", saved.length === 1 && saved[0][1].price === "");
SS.rec = false; SS.S.sp = { name: "Yoke ring" }; saved = []; H.lift("service", LIFT, SS).spSave(null);
H.ok("someone outside service / admin cannot add spares", saved.length === 0 && /service team and the owner/.test(SS.last));
var V = H.lift("service", ["spPhotos", "spAudit", "spLocal"], { S: { data: { audit: [
  { action: "spare:photo", createdAt: "2026-12-01", detail: JSON.stringify({ spareId: "S1", url: "u1" }) },
  { action: "spare:photo", createdAt: "2026-12-05", detail: JSON.stringify({ spareId: "S1", url: "u2" }) }] } },
  sv2J: function (x) { try { return JSON.parse(x); } catch (e) { return {}; } } });
H.eq("the latest photo of a spare wins", V.spPhotos().S1.url, "u2");
H.ok("Spares & prices is on Home and on the engineer's Jobs (4.18.0: the Spares list tile, top row of both)", /<button data-act="tab" data-k="spares" style="background:#0f766e">[\s\S]{0,120}Spares list/.test(src) && /var h = svTop4\(pend\.length, late\.length, _ewn\.open\)/.test(src) && /var h = svTop4\(pend\.length, pend\.filter/.test(src) && /spares: viewSpares/.test(src));

/* 4. an engineer's own complaint is assigned to him */
H.ok("an engineer registering a complaint is assigned to it", /if \(svEng\(\)\) N\.eng = S\.user/.test(nc("sv2NewSave")));
H.ok("the office still picks the engineer", /Assign to service engineer/.test(src));

/* 5. complaint page */
var fs = require("fs"), path = require("path"), cp = fs.readFileSync(path.join(__dirname, "..", "..", "complaint", "index.html"), "utf8");
H.ok("staff only for now, one switch to open it to clients", /var PUBLIC_OPEN = false;/.test(cp) && /Complaints are registered by the Energy World office/.test(cp));
H.ok("refresh keeps what is typed - no alert", !/alert\('You have already started typing/.test(cp) && /sessionStorage\.setItem\(KEY/.test(cp));
H.done();
