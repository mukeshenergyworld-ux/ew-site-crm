/* CRM 6.9.1184 - the tools on challans, sent to Tool Tracking: only tools, less what came back, cancelled ones out */
var H = require("./harness.js"), low = function (s) { return String(s == null ? "" : s).trim().toLowerCase(); };
var ch = function (id, no, at, who, L) { return { id: id, challanNo: no, createdAt: at, customerName: who, itemsJson: JSON.stringify(L) }; }, I = function (c, d, q) { return { code: c, desc: d, qty: q }; };
var D = { sites: [{ id: "s1", name: "Site A", client: "Client A", plumber: "Plumber P" }], returns: [{ id: "r1", customerName: "Client A", itemsJson: JSON.stringify([I("PC1632", "Pipe Cutter 16/32", 2)]) }],
  challans: [ch("c2", "12", "2026-12-02", "Client A", [I("PC1632", "Pipe Cutter 16/32", 3), I("K244025-ES", "HR Ball Valve 25 Crimp", 4), I("F3710RCR", "Micro shower head with spring fastening", 1)]), ch("c1", "11", "2026-12-01", "Client A", [I("PC1632", "Pipe Cutter 16/32", 1), I("IBS20", "Bending Spring 20 I", 1)]),
    ch("c3", "13", "2026-12-03", "Client B", [I("PRESSMANUAL", "Manual Punching Tool", 1)]), ch("c4", "14", "2026-12-03", "Modern Plumbing Solutions", [I("PR1632", "Reamer", 5)]), ch("x", "15", "2026-12-03", "Client B", [I("PR1632", "Reamer", 1)])] };
var L = H.lift("team", ["tkIsTool", "tkChal"], { S: { data: D }, dkey: low, isCancelled: function (t, id) { return id === "x"; }, partnerNowName: function (n) { return n; }, gdIsMpsClient: function (n) { return /modern plumbing/i.test(n); }, chItems: function (c) { return JSON.parse(c.itemsJson); } }, ["TK_CH_RX", "TK_CH_DX"]);
var R = L.tkChal();
H.eq("valves and showers are not tools; returned pieces come off the oldest challan; cancelled and our second godown are out", R.map(function (x) { return x.no + ":" + x.c + "x" + x.q; }).join(), "11:IBS20x1,12:PC1632x2,13:PRESSMANUALx1");
H.eq("the plumber of the site comes with it", R[0].p + "|" + R[2].p, "Plumber P|");
H.ok("no price is sent", !/price|rate/i.test(JSON.stringify(R)));
var A = { associates: [{ id: "a", name: "Old Spelling" }, { id: "b", name: "Right Name" }, { id: "c", name: "Alone" }] };
var N = H.lift("team", ["partnerNowName"], { S: { data: A }, dkey: low, partnerMergeMap: function () { return { a: "b" }; }, partnerGone: function (x) { return x.id === "a"; } }, []);
H.eq("a merged copy's name reads as the man he was merged into; others stay", ["old spelling", "Right Name", "Alone", "Nobody"].map(N.partnerNowName).join(), "Right Name,Right Name,Alone,Nobody");
H.done();
