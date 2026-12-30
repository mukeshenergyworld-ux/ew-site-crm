/* Payment 1.121.0 - HIS WORDS (30 Dec 2026): "Payment app view also to be same as hisab, slab wise, same color coding".
   The slabs, day bands and colours must be the CRM's own, and a client's days must come out the same in both apps. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var crm = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
var pay = fs.readFileSync(path.join(__dirname, "..", "..", "collect/index.src.html"), "utf8");
function arr(src, n) { var i = src.indexOf("  var " + n + " = ["); return i < 0 ? n + " missing" : src.slice(i, src.indexOf("];", i)); }
function fn(src, n) { var i = src.indexOf("  function " + n + "("), d = 0, k = src.indexOf("{", i); if (i < 0) return n + " missing in " + (src === crm ? "crm" : "payment"); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
["HSB3", "HSB_DAYS", "WHO_INKS"].forEach(function (n) { H.eq(n + ": the same limits, names and colours as the CRM", arr(pay, n), arr(crm, n)); });
["hsb3Of", "hsbDaysOf", "hsbQuiet", "whoInk", "hsbCallMap", "chNoDate", "chDatesIn"].forEach(function (n) { H.eq(n + " is the CRM's, word for word", fn(pay, n), fn(crm, n)); });
H.eq("a renamed item code is read as Challan reads it", fn(pay, "codesInItems"), fn(fs.readFileSync(path.join(__dirname, "..", "..", "challan/index.src.html"), "utf8"), "codesInItems"));

/* the days: both apps' own functions over the same 400 made-up accounts */
var DAY = 86400000, T0 = Date.parse("2026-12-30T00:00:00Z"), ymd = function (ago) { return new Date(T0 - ago * DAY).toISOString().slice(0, 10); };
var seed = 7, rnd = function (n) { seed = (seed * 16807) % 2147483647; return seed % n; };
var cur;
var C = new Function("X", "var CREDIT_DAYS = 30; function famChallansIn() { return X().ch; } function clientByName() { return {}; } function famRow(n) { return n; } function famOpening() { return X().op; }" +
  "function challanNet(c) { return c.v; } function chFreight() { return 0; } function localDay(v) { return v; } function daysTo(d) { return Math.round((Date.parse(d) - " + T0 + ") / " + DAY + "); }" +
  "function clientLedger() { return { paid: X().paid, returned: X().ret }; } function creditTerms() { return { days: X().terms }; }" + fn(crm, "agingItems") + fn(crm, "clientAging") + "return clientAging;")(function () { return cur; });
var P = new Function("function daysBetween(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / " + DAY + "); }" + fn(pay, "hsbSettle") + "return hsbSettle;")();
var bad = 0, first = "";
for (var i = 0; i < 400; i++) {
  cur = { op: [0, 0, 50000, 200000, -30000][rnd(5)], ch: [], paid: rnd(3) ? rnd(300000) : 0, ret: rnd(3) ? 0 : rnd(40000), terms: [30, 30, 45, 60][rnd(4)] };
  for (var j = rnd(7); j >= 0; j--) cur.ch.push({ id: "c" + j, createdAt: ymd(rnd(170)), v: rnd(12) ? 500 + rnd(120000) : -rnd(60000) - 1 });
  var a = C("x"), r = P({ paid: cur.paid, credited: cur.ret, opening: cur.op, lines: cur.ch.map(function (c) { return { ymd: c.createdAt, amount: c.v, left: c.v, credit: c.v < 0 }; }) }, ymd(0), cur.terms);
  if (a.oldest !== r.ag.oldest || Math.abs(a.overdue - r.ag.overdue) > 1) { bad++; first = first || JSON.stringify({ cur: cur, hisab: a, payment: r.ag }); }
}
H.ok("400 accounts: the oldest unpaid days and the overdue money are HISAB's", bad === 0, bad + " differ, first " + first);

/* a builder: only the accounts that owe are added up, the one in credit is said */
var F = new Function("lower", fn(pay, "bldFold") + "return bldFold;")(function (x) { return String(x || "").toLowerCase(); });
var row = function (n, due, d) { return { name: n, due: due, svcDue: 0, toCollect: due, overdue: Math.max(0, due), oldBook: 0, score: 1, bucket: "x", ageDays: d, oldestUnpaid: "", lastPay: "", ag: { oldest: d, overdue: Math.max(0, due) } }; };
var g = F([row("M", 200000, 158), row("S", -900000, 0)], { clients: [{ name: "M" }, { name: "S", billedThrough: "M" }] });
H.ok("one account in credit does not hide what the other owes", g.length === 1 && g[0].due === 200000 && g[0].toCollect === 200000 && g[0].inCredit === 900000 && g[0].ag.oldest === 158);
g = F([row("M", -2000, 0), row("S1", 40000, 69), row("S2", 30000, 40)], { clients: [{ name: "M" }, { name: "S1", billedThrough: "M" }, { name: "S2", billedThrough: "M" }] });
H.ok("his own account in credit: the sites add up as on HISAB", g[0].due === 70000 && g[0].inCredit === 2000 && g[0].ag.oldest === 69);
H.ok("Everyone opens on the slabs; the old table is one tap away", /if \(hsbView\(\) === "slab"\) return/.test(pay) && /b\("table", "Full table"\)/.test(pay));
H.ok("only whoever may log a call gets the Called button", /\(canWrite\(\) \? '<button class="h3b'/.test(pay));
H.done();
