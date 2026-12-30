/* CRM 6.9.1231 - HIS WORDS: "during file upload ... every screen everywhere fluctuates", and HISAB in three slabs with the small ones on yellow */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), rd = function (p) { return fs.readFileSync(path.join(__dirname, "..", "..", p), "utf8"); };
var cut = function (t) { return t.slice(t.indexOf("/* ==EW-STEADY:START== */"), t.indexOf("/* ==EW-STEADY:END== */")); };
var js = rd("team/app.src.js"), A = ["challan", "collect", "visit", "service"].map(function (a) { return rd(a + "/index.src.html"); }), B = cut(js), nc = js.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("the steady block is the same in five apps", B.length > 2000 && A.every(function (t) { return cut(t) === B; }) && cut(rd("tools/shared/ew-steady.js")) === B);
H.ok("health badges go on before the paint, in every app", !/setTimeout\(flush, 60\)/.test(js) && A.every(function (t) { return !/setTimeout\(flush, 60\)/.test(t); }));
H.ok("a receipt going up no longer redraws the screen each second", !/setInterval\(function \(\) \{ try \{ renderBg\(\)/.test(nc) && /prf_secs/.test(nc));
/* drive the block */
var L = {}, T = [], clock = 1000000, D = { activeElement: null, addEventListener: function (n, f) { (L[n] = L[n] || []).push(f); }, getElementById: function () { return null; } }, W = {};
new Function("window", "document", "setTimeout", "setInterval", "clearInterval", "Date", B)(W, D, function (f, ms) { T.push([f, ms]); return T.length; }, function (f, ms) { T.push([f, ms, 1]); return T.length; }, function (i) { T[i - 1] = null; }, { now: function () { return clock; }, parse: Date.parse });
var K = W.__ewSteady, n = 0, go = function () { n++; }, fire = function (e, t) { L[e].forEach(function (f) { f({ target: t || {} }); }); }, tick = function () { T.slice().forEach(function (x) { if (x && x[2]) x[0](); }); };
K.later(go); H.ok("nobody touching: drawn at once", n === 1);
fire("pointerdown", { tagName: "DIV" }); K.later(go); K.later(go); H.ok("finger down: it waits", n === 1);
fire("pointerup"); clock += 400; tick(); H.ok("finger up: two waiting ones are one redraw", n === 2);
fire("pointerdown", { tagName: "SELECT" }); fire("pointerup"); clock += 5000; K.later(go); tick(); H.ok("a drop-down list is open: it waits", n === 2);
fire("change"); tick(); H.ok("picked: drawn", n === 3);
D.activeElement = { tagName: "INPUT", type: "text" }; fire("input"); K.later(go); H.ok("typing: it waits", n === 3); clock += 4500; tick(); H.ok("stopped typing: drawn", n === 4);
H.ok("a save 2 s old does not raise the red bar", K.fresh([{ at: clock - 2000, err: "" }]) === true);
H.ok("a refused one does, at once", K.fresh([{ at: clock - 2000, err: "no" }]) === false);
H.ok("an old one does", K.fresh([{ at: clock - 11000 }]) === false); H.ok("one with no time on it does", K.fresh([{}]) === false);
/* the slabs */
function fn(q) { var i = js.indexOf("  function " + q + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var defs = js.slice(js.indexOf("  var HSB3 = ["), js.indexOf("  function hsb3Of("));
var F = new Function("S", "famRow", "dgKey", "today", "localDay", defs + fn("hsb3Of") + fn("hsbTouchMap") + fn("hsbIdleOf") + fn("hsbQuiet") + "return {o:hsb3Of,m:hsbTouchMap,i:hsbIdleOf,q:hsbQuiet};")(
  { data: { payments: [{ client: "A", date: "2026-12-20" }, { client: "B2", date: "2026-10-01" }], audit: [{ action: "pay:call", target: "C", createdAt: "2026-12-29T05:00:00Z" }, { action: "x", target: "D", createdAt: "2026-12-29" }] } },
  function (x) { return { names: x === "B" ? ["B", "B2"] : [x] }; }, function (x) { return String(x).toLowerCase(); }, function () { return "2026-12-30"; }, function (x) { return String(x).slice(0, 10); });
H.ok("slabs: 3 lac, 2,99,999, 1 lac, 99,999, 1", [300000, 299999, 100000, 99999, 1].map(F.o).join("") === "abbcc" && F.o(0) === "");
var m = F.m(); H.ok("last touched: paid 10 days, merged name 90, called 1, never", [F.i({ name: "A" }, m), F.i({ name: "B" }, m), F.i({ name: "C" }, m), F.i({ name: "D" }, m)].join() === "10,90,1,-1");
H.ok("a builder is touched when any of his sites is", F.i({ name: "D", sites: [{ name: "A" }] }, m) === 10);
H.ok("a new bill is not 'not asked'", !F.q({ idle: -1, ag: { oldest: 5 } }) && F.q({ idle: -1, ag: { oldest: 45 } }) && !F.q({ idle: 3, ag: { oldest: 200 } }));
H.ok("three slabs open first, the full table is one tap away", /return v === "table" \? "table" : "slab"/.test(js) && /act === "hsb-view"/.test(js));
/* 6.9.1232 - Called */
var au = [{ action: "pay:call", target: "C", actor: "O", createdAt: "2026-12-30T05:00:00Z", detail: '{"outcome":"noans"}' }, { action: "collect:followup", target: "P", createdAt: "2026-12-28T05:00:00Z", detail: '{"client":"P","outcome":"Promised a date","promised":"2026-12-29"}' }, { action: "collect:followup", target: "C", createdAt: "2026-12-01T05:00:00Z", detail: '{"outcome":"old"}' }];
var G = new Function("S", "famRow", "dgKey", "today", "localDay", "dmy", "esc", js.slice(js.indexOf("  var PC_OUT = ["), js.indexOf("\n", js.indexOf("  var PC_OUT = ["))) + defs + fn("hsbTouchMap") + fn("hsbCallMap") + fn("hsbCallOf") + fn("hsbCallTag") + "return {t:hsbTouchMap,m:hsbCallMap,o:hsbCallOf,g:hsbCallTag};")(
  { data: { payments: [], audit: au } }, function (x) { return { names: [x] }; }, function (x) { return String(x).toLowerCase(); }, function () { return "2026-12-30"; }, function (x) { return String(x).slice(0, 10); }, function (x) { return x; }, String), cm = G.m();
H.ok("a call logged in the Payment app counts as asked", G.t().p === "2026-12-28");
H.ok("the newest call is shown with his answer", /today: Did not pick up/.test(G.g(G.o({ name: "C" }, cm))));
H.ok("a promised date that has passed is red", /late.*promised 2026-12-29/.test(G.g(G.o({ name: "P" }, cm))));
H.ok("every row has Called, and each answer saves by itself", /class="h3b"/.test(js) && /data-act="pcall-save" data-o="/.test(js) && !/val\("pc_out"\)/.test(js));
H.done();
