/* CRM 6.9.1136 - HIS WORDS: "widgets ... that show pending payment, quote made this week, partners to contact this week,
   can be sync with crm". wfBuild is lifted and driven against a small book. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var mon = (function () { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
var iso = function (dd) { var d = new Date(mon.getTime() + dd * 86400000 + 3600000 * 11); return d.toISOString(); };
var ctx = {
  S: { data: { quotes: [
    { id: "q1", code: "Quote215", client: "A", total: 1000, createdAt: iso(1) },
    { id: "q2", code: "QT216", client: "B", net: 500, createdAt: iso(2), status: "Sent" },
    { id: "q3", code: "QT210", client: "C", total: 900, createdAt: iso(-3) },
    { id: "q4", code: "QT217", client: "D", total: 700, createdAt: iso(0), status: "Cancelled" } ] } },
  hisabOutstanding: function () { return [{ name: "X", due: 100 }, { name: "Y", due: 5000 }, { name: "Z", due: 0 }]; },
  clientAging: function (n) { return n === "Y" ? { oldest: 95, overdue: 5000 } : { oldest: 10, overdue: 0 }; },
  pbWeek: function () { return [
    { st: { client: "Site 1" }, stage: "Plaster", town: "Panipat", who: [{ role: "Architect", name: "Ar One" }, { role: "Site", name: "Owner" }] },
    { st: { client: "Site 2" }, stage: "Tiling", town: "Karnal", who: [{ role: "Plumber", name: "Pl Two" }, { role: "Architect", name: "ar one" }] } ]; },
  isCancelled: function () { return false; },
  num: function (v) { return Number(v) || 0; },
  qCode: function (q) { return String(q.code || "").replace(/^Quote(?=\d)/i, "QT"); }
};
var F = new Function("ctx", "with (ctx) { " + fn("wfMonday") + "\n" + fn("wfBuild") + " return wfBuild; }")(ctx);
var f = F();
H.ok("pending: only who owes, biggest first, total and count", f.due.n === 2 && f.due.total === 5100 && f.due.list[0].n === "Y");
H.ok("pending: oldest days and overdue flag carried", f.due.list[0].d === 95 && f.due.list[0].o === 1 && f.due.over === 1);
H.ok("quotes: only since Monday, cancelled left out", f.quotes.n === 2 && f.quotes.list.map(function (x) { return x.c; }).join() === "QT216,QT215");
H.ok("quotes: value is total, else net", f.quotes.total === 1500);
H.ok("partners: from Call this week, site owners out, each partner once", f.partners.n === 2 && f.partners.list[0].n === "Ar One" && f.partners.list[0].s === "Site 1" && f.partners.list[1].r === "Plumber");
var src = js.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("only the owner's CRM sends it", /function wfPublish\(force\) \{\s*if \(!roleIs\("admin"\)/.test(src));
H.ok("sent through widgetFeedSave", /api\("widgetFeedSave", \{ feed: f \}\)/.test(src));
H.ok("started with the other automatic jobs", /wfStart\(\); \} catch/.test(src));
H.done();
