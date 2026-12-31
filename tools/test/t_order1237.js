/* 6.9.1237 - Stock to order: three lists, never over the maximum, goods on order remembered. */
var fs = require("fs"), path = require("path");
var RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = RAW.indexOf("function " + name + "("), d = 0, k = RAW.indexOf("{", i); for (; k < RAW.length; k++) { if (RAW[k] === "{") d++; else if (RAW[k] === "}") { d--; if (!d) break; } } return RAW.slice(i, k + 1); }
var S = { stock: [], user: "X" }, TODAY = "2026-12-31", bills = [], wait = {}, hist = {}, lvl = {}, PRODUCTS = [];
function P(onhand, held, min) { return { onhand: onhand, held: held, free: onhand - held, min: min, counted: true, zeroed: false }; }
var api = new Function("S", "today", "stkBillLines", "stkWaitIn", "stkCtx", "stkLvl", "stkPMap", "gdOfRow", "gdCur", "stkPositions",
  "var STK_PO_LATE = 30;" + ["stkRoundPack", "stkShort", "stkNeedOf", "stkToOrder", "stkPoRows", "stkOnOrd"].map(fn).join("\n") + " return { o: stkToOrder, on: stkOnOrd, need: stkNeedOf };")(
  S, function () { return TODAY; }, function () { return bills; }, function () { return { by: wait }; }, function () { return { hist: { by: hist } }; }, function () { return lvl; }, function () { return {}; }, function () { return "EW"; }, function () { return "EW"; }, null);
lvl = { A: { max: 400, pack: 0 }, B: { max: 200, pack: 25 }, C: { max: 100 }, D: { max: 50 }, E: { max: 60, pack: 20 }, F: { max: 100 } };
hist = { A: { q90: 9 }, B: { q90: 9 }, C: { q90: 9 }, E: { q90: 9 }, F: { q90: 5 } };
var pos = { A: P(-181, 0, 100), B: P(10, 0, 50), C: P(5, 0, 20), D: P(1, 0, 10), E: P(20, 50, 30), F: P(90, 0, 20) };
wait = { C: { qty: 40, bills: ["x"] } };
var o = api.o(pos), codes = function (l) { return l.map(function (x) { return x.code; }).join(); };
ok(codes(o.check) === "A,C" && o.check.every(function (x) { return x.need === 0; }), "below zero, and goods on a waiting bill: check first, with no quantity");
ok(codes(o.list) === "E,B", "only trusted, moving, short lines are to order now");
ok(o.list[1].need === 200, "190 short of the maximum, in boxes of 25 = 200");
ok(o.list[0].need === 100, "goods promised on challans are added: 60 - (20 - 50) = 90, boxes of 20 = 100");
ok(codes(o.idle) === "D", "not sold in 90 days: folded apart");
ok(api.need(400, 100, -181, 0, 0, 0) === 400, "a minus on hand never adds to an order (was 581)");
var po = function (id, d, l, n) { return { id: id, type: "reorder", code: "*", qty: 0, asOn: d, desc: JSON.stringify(l), notes: JSON.stringify(Object.assign({ po: 1, b: "Z" }, n || {})) }; };
S.stock = [po("1", "2026-12-20", [{ c: "B", q: 100 }])];
ok(api.on().by.B === 100 && codes(api.o(pos).covered) === "B", "ordered already: off the list");
S.stock = [po("1", "2026-12-20", [{ c: "B", q: 25 }])];
ok(api.o(pos).list[1].need === 175, "part ordered: only the rest is suggested");
S.stock = [po("1", "2026-12-10", [{ c: "B", q: 100 }]), po("2", "2026-12-20", [{ c: "B", q: 50 }])];
bills = [{ code: "B", qty: 500, asOn: "2026-12-01" }, { code: "B", qty: 120, asOn: "2026-12-25" }];
var on = api.on(); ok(on.by.B === 30 && on.open.length === 1 && on.open[0].id === "2", "a bill closes the oldest order first; a bill dated before the order does not count");
S.stock = [po("1", "2026-11-20", [{ c: "B", q: 100 }])]; bills = [];
ok(!api.on().by.B && api.on().open[0].late, "after 30 days it is late and no longer hides the shortage");
S.stock = [po("1", "2026-12-20", [{ c: "B", q: 100 }], { st: "closed" })]; ok(!api.on().open.length, "a closed order is off");
S.stock = [po("1", "2026-12-20", [{ c: "B", q: 100 }]), po("1", "2026-12-20", [{ c: "B", q: 100 }], { st: "closed" })]; ok(!api.on().open.length, "the later save of the same order wins");
S.stock = [{ id: "z", type: "reorder", code: "*", desc: "", notes: "{}" }, { id: "y", type: "plan", code: "*", notes: "{}" }]; ok(!api.on().open.length, "other settings rows are not orders");
ok(/type: "reorder", code: "\*", qty: 0/.test(fn("stkPoYes")), "an order is a settings row with no quantity: no stock reader counts it");
ok(/stkPoSave\(row/.test(fn("stkPoYes")) && /undo\(\)/.test(fn("stkPoSave")), "not saved = put back, and said");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
