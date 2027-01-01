/* 6.9.1249 - brand status per client, and a challan that closes the quote of that brand. */
var fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", ".."), rd = function (p) { return fs.readFileSync(path.join(root, p), "utf8"); }, pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
var B = rd("tools/shared/ew-brandstat.js"), T = rd("team/app.src.js");
["team/app.src.js", "visit/index.src.html", "collect/index.src.html"].forEach(function (p) { ok(rd(p).split(B).length === 2, p + " carries the shared block, letter for letter"); });
var src = T.replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var S = { user: "O", data: {} }, CAN = {}, saved = [];
var X = new Function("S", "CAN", "saved", "PRODUCTS", "document", 'function dkey(s){return String(s==null?"":s).replace(/\\s+/g," ").trim().toLowerCase();} function esc(s){return String(s==null?"":s);} function money(n){return "Rs"+Math.round(n);} function isCancelled(t,id){return !!CAN[t+id];} function productBrandByCode(c){return c==="H9"?"Huliot HT PRO":"";} function isRealBrandName(b){return !/accessory/i.test(b);} function roleAny(){return true;} var _qbCache=null; function save(t,r){saved.push([t,r]);if(t==="audit")S.data.audit.push(r);return Promise.resolve(r);}' +
  B + 'var BW_PART=0.8;var BW_FROM="2027-01-01T09:00:00Z",_bwBusy=false,_bwC=null,_bwK="";' + ["bwReal", "bwSay", "bwCode", "bwShare", "bwEnough", "bwFull", "bwStatus", "bwGone", "bwDay", "bwPlan", "bwWrite", "bwBack", "bwTick"].map(fn).join("\n") + " return {one:bsOne,client:bsClient,panel:bsPanel,picker:bsPicker,plan:bwPlan,write:bwWrite,back:bwBack,tick:bwTick,share:bwShare,full:bwFull,day:bwDay,gone:bwGone,clear:function(){_bsI=null}};")(S, CAN, saved, [], { hidden: false });
var ch = function (id, cl, L, d) { return { id: id, challanNo: "CH-" + id, customerName: cl, status: "Received", createdAt: d + "T06:00:00Z", itemsJson: JSON.stringify(L) }; }, li = function (c, b, q, d) { return { code: c, brand: b, qty: q || 1, desc: d || c }; };
var qt = function (id, cl, b, d, st) { return { id: id, client: cl, brand: b, status: st || "Draft", createdAt: d + "T05:00:00Z", discountPct: 50, net: 100, items: JSON.stringify(b.split(", ").map(function (x) { return { code: x, brand: x, price: 1000, qty: 2, bd: 50 }; })) }; };
function reset(o) { S.data = Object.assign({ challans: [], returns: [], quotes: [], pitch: [], audit: [], brands: [] }, o); Object.keys(CAN).forEach(function (k) { delete CAN[k]; }); saved.length = 0; X.clear(); }
(async function () {
  reset({ challans: [ch("1", "A", [li("H9", "", 5), li("PRESSELEC", "Geberit", 1, "Pressing tool")], "2027-01-05"), ch("2", "A", [li("T1", "TOTO", 2)], "2026-12-01")], returns: [{ id: "r", customerName: "a", status: "Received", itemsJson: JSON.stringify([li("T1", "", 2)]) }],
    quotes: [qt("q1", "A", "FIMA", "2026-12-20"), qt("q2", "A", "Oyster", "2026-12-20", "Lost")], pitch: [{ clientName: "A", brand: "Pentair", status: "Not required" }, { clientName: "A", brand: "LEO", status: "Won" }], brands: [{ brand: "MEA" }, { brand: "Geberit" }] });
  var st = function (b) { return X.one("A", b).st; };
  ok(st("Huliot HT PRO") === "won", "a brand on a challan, never quoted: he buys it (brand read from the code)");
  ok(st("Geberit") === "none", "only a tool of ours went: he does not buy that brand");
  ok(st("TOTO") === "none" && X.one("A", "TOTO").back === 1, "everything came back: not a buyer any more, and it says so");
  ok(st("FIMA") === "live" && st("Oyster") === "lost" && st("Pentair") === "nr" && X.one("A", "LEO").hand === 1 && st("MEA") === "none", "quoted, lost, not needed, won by hand, never quoted");
  var C = X.client("A"); ok(C.won.map(function (z) { return z.g; }).join() === "Huliot,LEO" && C.live[0].g === "FIMA" && Object.keys(C).reduce(function (a, k) { return a + C[k].length; }, 0) === 15, "fifteen brands, each in one list");
  ok(/Rs1000 . /.test(X.panel("A", null, true)) && /Yet to quote/.test(X.picker("A", ["FIMA", "fima", "MEA", "Accessory"], "", function (b) { return "[" + b + "]"; })) && X.picker("A", ["FIMA", "FIMA"], "", function (b) { return "[" + b + "]"; }).split("[FIMA]").length === 2, "the card has the amount; a brand with two rows stands once");
  reset({ challans: [ch("1", "B", [li("TOTO", "TOTO", 1)], "2027-01-10")], quotes: [qt("o", "B", "TOTO", "2026-12-01"), qt("n", "B", "TOTO, FIMA", "2027-01-08"), qt("z", "B", "TOTO", "2027-01-20"), qt("acc", "B", "TOTO, Accessory", "2026-11-01", "Sent")] });
  var P = X.plan(); ok(P.map(function (x) { return x.q.id + x.st; }).sort().join() === "accReplaced,nWon,oReplaced", "newest quote before the challan is Won, older ones Replaced, a later quote is left alone");
  ok(P.every(function (x) { return !x.old; }) && X.plan() === P, "a new challan: written by itself");
  await X.write(P); X.clear(); var Q = {}; S.data.quotes.forEach(function (q) { Q[q.id] = q; });
  ok(Q.n.status === "Draft" && Q.o.status === "Revised" && Q.acc.status === "Revised" && X.gone(Q.o) && Q.z.status === "Draft", "FIMA is still open so that quote stays; a replaced quote is closed; accessories do not hold a quote open");
  ok(X.one("B", "FIMA").st === "live" && X.plan().length === 0, "the other brand is still followed; nothing is written twice");
  CAN["challans1"] = 1; X.clear(); ok(X.one("B", "TOTO").st === "live", "challan cancelled: back to Quoted at once");
  await X.back(); X.clear(); ok(Q.o.status === "Draft" && Q.acc.status === "Sent" && X.one("B", "TOTO").open.length === 4, "and the closed quotes open again as they were");
  var n = saved.length; await X.back(); ok(saved.length === n, "once only");
  reset({ challans: [ch("1", "D", [li("TOTO", "TOTO", 1)], "2026-12-10")], quotes: [qt("a", "D", "TOTO", "2026-12-01")] }); ok(X.plan()[0].old === true, "an old challan waits for the owner");
  for (var i = 0; i < 300; i++) S.data.audit.push({ id: "x" + i, action: "x" }); X.clear(); X.tick(); await new Promise(function (r) { setTimeout(r, 30); }); ok(!saved.length, "and is not closed by itself");
  await X.write(X.plan()); X.clear(); ok(S.data.quotes[0].status === "Won" && X.day(S.data.quotes[0]) === "2026-12-10", "approved: Won, counted on the challan's day, not today");
  /* 6.9.1253 - 80% of the items */
  var qi = function (id, d, codes, b) { var q = qt(id, "E", b || "TOTO", d); q.items = JSON.stringify(codes.map(function (c) { return { code: c, brand: /^F/.test(c) ? "FIMA" : "TOTO", price: 100, qty: 9 }; })); return q; }, T5 = ["T1", "T2", "T3", "T4", "T5"];
  reset({ challans: [ch("1", "E", [li("T1", "TOTO"), li("T2", "TOTO"), li("T3", "TOTO")], "2027-01-05")], quotes: [qi("a", "2027-01-01", T5)] }); ok(X.plan().length === 0 && X.share(S.data.quotes[0], "") === 0.6, "3 of 5 items sent: not won yet");
  S.data.challans.push(ch("2", "E", [li("t-4", "TOTO")], "2027-01-06")); X.clear(); ok(X.plan().length === 1 && X.plan()[0].st === "Won", "4 of 5: Won, a code written differently counts");
  reset({ challans: [ch("1", "E", T5.map(function (c) { return li(c, "TOTO"); }), "2026-12-20")], quotes: [qi("a", "2027-01-01", T5)] }); ok(X.plan().length === 0, "sent before the quote was made: does not count");
  reset({ challans: [ch("1", "E", T5.map(function (c) { return li(c, "TOTO"); }), "2027-01-09")], quotes: [qi("a", "2027-01-01", T5), qi("b", "2027-01-03", T5), qi("c", "2027-01-03", T5)] }); ok(X.plan().filter(function (x) { return x.st === "Won"; }).length === 1 && X.plan().length === 3, "one order quoted three times is won once");
  reset({ challans: [ch("1", "E", T5.map(function (c) { return li(c, "TOTO"); }), "2027-01-02"), ch("2", "E", [li("T8", "TOTO")], "2027-01-09")], quotes: [qi("a", "2027-01-01", T5), qi("b", "2027-01-05", ["T8"])] }); ok(X.plan().filter(function (x) { return x.st === "Won"; }).length === 2, "two different orders, each sent: both won");
  reset({ challans: [ch("1", "E", T5.map(function (c) { return li(c, "TOTO"); }), "2027-01-09")], quotes: [qi("a", "2027-01-01", T5.concat(["F1"]), "TOTO, FIMA")] }); await X.write(X.plan()); X.clear(); ok(S.data.quotes[0].status === "Won", "5 of 6 with the FIMA item not sent: the whole quote is Won");
  reset({ challans: [ch("1", "E", [li("T1", "TOTO")], "2027-01-09")], quotes: [qi("a", "2027-01-01", ["T1", "F1", "F2"], "TOTO, FIMA")] }); await X.write(X.plan()); X.clear(); ok(S.data.quotes[0].status === "Draft" && X.one("E", "TOTO").st === "won", "one brand of two sent: that brand is won, the quote stays open");
  S.data.challans.push(ch("2", "E", [li("F1", "FIMA"), li("F2", "FIMA")], "2027-01-10")); X.clear(); ok(X.full().length === 1, "and it is found again when the rest goes");
  console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
})();
