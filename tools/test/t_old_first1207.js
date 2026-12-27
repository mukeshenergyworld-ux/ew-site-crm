/* 6.9.1207 - a payment clears the old attached hisab first, then the challans */
var H = require("./harness.js");
var pay = [], al = {};
var ctx = { S: { data: { get audit() { return Object.keys(al).map(function (k) { return { action: "pay:alloc", createdAt: "1", detail: JSON.stringify({ pay: k, ids: al[k] }) }; }); } } }, OLD_FIRST_FROM: "2026-12-27", famChallansOwed: function () { return [{ id: "A", challanNo: "A", createdAt: "2026-10-01", v: 60000 }, { id: "B", challanNo: "B", createdAt: "2026-11-01", v: 80000 }]; },
  famOpen: function () { return 100000; }, chValue: function (c) { return c.v; }, famPays: function () { return pay; }, famRets: function () { return []; }, payAmt: function (p) { return p.amount; }, allocFor: function (id) { return al[id] || null; }, returnNet: function () { return 0; }, dstr: String, payIsDisc: function () { return false; }, payKind: function () { return "in"; } };
var run = function () { var F = H.lift("team", ["settleWalk"], (ctx._stlCache = null, ctx), []); var w = F.settleWalk("X"); return [w.by.OPENING.open, w.by.A.open, w.by.B.open].join(); };
pay = [{ id: "p", date: "2026-12-28", amount: 40000 }];
H.eq("Rs 40,000 on an old hisab of 1,00,000: all of it to the old hisab", run(), "60000,60000,80000");
pay = [{ id: "p", date: "2026-12-28", amount: 130000 }];
H.eq("Rs 1,30,000: the old hisab is cleared, 30,000 goes to the oldest challan", run(), "0,30000,80000");
al = { p: ["B"] };
H.eq("the same, pointed at challan B: the old hisab first, then B", run(), "0,60000,50000");
pay = [{ id: "p", date: "2026-12-20", amount: 50000 }];
H.eq("a payment from before the rule keeps the challan it was pointed at", run(), "100000,60000,30000");
var G = H.lift("collect", ["oldSettled"], ctx, []);
pay = [];
H.eq("Payment app, the same rule: pointed at B, the old hisab is settled and B is not", (function () { var r = G.oldSettled(100000, [{ ymd: "2026-11-01", debit: 80000, credit: 0, ch: { id: "B" } }, { ymd: "2026-12-28", debit: 0, credit: 100000, pay: { id: "p" } }]); return r.opening + "," + r.n; })(), "true,2");
H.done();
