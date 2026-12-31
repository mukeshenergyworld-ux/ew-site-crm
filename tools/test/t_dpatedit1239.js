/* 6.9.1239 - a brand's discount changed from today or from the start. The pricing rules, lifted from the app. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = RAW.indexOf("function " + name + "("), d = 0, k = RAW.indexOf("{", i); for (; k < RAW.length; k++) { if (RAW[k] === "{") d++; else if (RAW[k] === "}") { d--; if (!d) break; } } return RAW.slice(i, k + 1); }
var L = function (code, disc, rate, x) { return Object.assign({ code: code, brand: "Hel", qty: 1, rate: rate || 100, disc: disc }, x || {}); };
var ch = function (id, day, items, x) { return Object.assign({ id: id, challanNo: id, customerName: "A", createdAt: day, itemsJson: JSON.stringify(items) }, x || {}); };
var S = { data: { discounts: [{ id: "D-1-1700000000000-1", client: "A", brand: "Hel", pct: 45, notes: '{"plumber":3}' }, { id: "D-2-1750000000000-1", client: "A", brand: "Hel", pct: 48, notes: '{"from":"2026-10-23","plumber":4}' }],
  challans: [ch("1", "2026-09-10", [L("P1", 45), L("P1", 30), L("Q", 45, 100, { brand: "Hul" })]), ch("2", "2026-11-10", [L("P1", ""), L("P1", 48), L("P1", 0), L("P1", 0, 52), L("P1", 48, 90)]), ch("3", "2026-11-11", [L("P1", 48)], { status: "Cancelled" })],
  returns: [{ id: "r", returnNo: "R1", customerName: "A", createdAt: "2026-11-12", itemsJson: JSON.stringify([L("P1", 48), L("P1", 48, 500, { lump: 1 })]) }] } };
var locks = {}, n = 0;
var X = new Function("S", "monthLocks", "monthLocked", "mintId", "today",
  'var _dscIdx = null, DPE_DAY1 = "2000-01-01";' +
  'function dkey(x) { return String(x || "").trim().toLowerCase(); } function dgKey(x) { return dkey(x); } function localDay(x) { return String(x || "").slice(0, 10); } function dupAliasMap() { return { byName: {}, aliasOf: {} }; } function dupFamily(n) { return [n]; } function famHas(c) { return function (x) { return x === c; }; }' +
  'function productListByCode() { return 100; } function isManualLine() { return false; } function isJobLine() { return false; } function noBrandLine() { return false; } function productBrandByCode() { return ""; } function itDesc() { return ""; } var INCL_TXT = ""; function hisabStamp() { return null; }' +
  'function returnLines(r) { return JSON.parse(r.itemsJson).map(function (i) { return { brand: i.brand, code: i.code, rate: i.rate, disc: Number(i.disc), qty: i.qty, amt: i.qty * Math.round(i.rate * (1 - i.disc / 100)), lump: !!i.lump }; }); } function returnNet(r) { return returnLines(r).reduce(function (a, x) { return a + x.amt; }, 0); }' +
  ["incMap", "discFrom", "discStamp", "discScore", "discPick", "dscIndex", "discRowsFor", "discRowOn", "discRow", "clientDiscountOn", "lineIsMrp", "pricedLines", "dpeOpenFrom", "dpeNames", "dpeRows", "dpeWork"].map(fn).join("\n") +
  " return { rows: dpeRows, work: dpeWork, on: clientDiscountOn, row: discRow, clr: function () { _dscIdx = null; } };")(S, function () { return locks; }, function (k) { return !!locks[k]; }, function (p) { return p + "-" + (++n) + "-" + (1798700000000 + n) + "-5"; }, function () { return "2026-12-31"; });
var keep = S.data.discounts, on = function (d) { return X.on("A", "Hel", d); }, use = function (r) { S.data.discounts = keep.concat(r); X.clr(); };
var t = X.rows("A", "Hel", 50, "today"); use(t);
ok(t.length === 1 && on("2026-09-10") === 45 && on("2026-12-30") === 48 && on("2026-12-31") === 50, "from today: the past keeps its rates");
ok(JSON.parse(t[0].notes).plumber === 4, "the incentive on the old row comes forward"); use([]);
var s = X.rows("A", "Hel", 50, "start"); use(s);
ok(on("2026-01-01") === 50 && on("2026-11-01") === 50 && on("2026-12-31") === 50, "from the start: every day reads the new rate");
ok(JSON.parse(X.row("A", "Hel", "2026-09-01").notes).plumber === 3 && JSON.parse(X.row("A", "Hel", "2026-11-01").notes).plumber === 4, "each period keeps its own incentive"); use([]);
use(X.rows("A", "Hel", 0, "start")); ok(on("2026-01-01") === 0 && on("2026-12-31") === 0, "0% from the start really is 0 on every day"); use([]);
var W = X.work("A", "Hel", 50, false), one = W.ch[0], two = W.ch[1], j = function (w) { return JSON.parse(w.json).map(function (i) { return i.disc; }).join(); };
ok(W.ch.length === 2, "cancelled challans are not touched");
ok(j(one) === "50,30,45" && W.own === 1, "the preset's lines move; a % given by hand and another brand stay");
ok(j(two) === "50,50,50,0,50" && W.net === 1, "blank, preset and billed-at-MRP lines move, an old MRP too; a net rate stays");
ok(one.was === 55 + 70 + 55 && one.now === 50 + 70 + 55, "the challan's money before and after");
ok(JSON.parse(X.work("A", "Hel", 50, true).ch[0].json)[1].disc === 50, "ticked: the hand-given line moves too");
ok(W.rt.length === 1 && JSON.parse(W.rt[0].json)[0].disc === 50 && JSON.parse(W.rt[0].json)[1].disc === 48, "a return is credited at the new rate, a typed total is not");
ok(JSON.parse(S.data.challans[0].itemsJson)[0].disc === 45, "looking changes nothing in the book");
locks = { "2026-10": 1 }; var w2 = X.work("A", "Hel", 50, false); ok(w2.lock === 1 && w2.ch.length === 1, "a locked month is left alone");
use(X.rows("A", "Hel", 50, "start")); ok(on("2026-09-10") === 45 && on("2026-10-25") === 48 && on("2026-11-01") === 50, "and its rate does not move either"); use([]); locks = {};
var g = fn("dpeGo"); ok(/a !== b/.test(g) && /teamAuth/.test(g) && /roleIs\("admin"\)/.test(g) && g.indexOf("teamAuth") < g.indexOf("dpeApply"), "PIN twice, checked by the server, owner only, before anything is written");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
