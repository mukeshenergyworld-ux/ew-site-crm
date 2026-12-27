/* 6.9.1203 - change, add or remove a partner from a date or from the start; two different line-ups are never one row */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var k = 0, au = [];
function ch(on, was, now) { k++; au = au.concat([{ action: "ptn:change", target: "X", createdAt: "2026-12-27T10:00:" + String(k).padStart(2, "0") + "Z", detail: JSON.stringify({ client: "X", role: "plumber", was: was, now: now, on: on }) }]); }
["team", "challan"].forEach(function (app) {
  k = 0; au = [];
  var cl = { name: "X", plumber: "C" };
  var ctx = { S: { data: { get audit() { return au; } } }, dkey: function (x) { return String(x || "").trim().toLowerCase(); }, clientByName: function () { return cl; }, incDayOf: function (d) { return d; } };
  var F = H.lift(app, ["incHist", "incChanges", "incChangesAll", "incHolderOn"], ctx, ["_incHist"]);
  var on = function () { return ["2026-10-01", "2026-11-05", "2026-12-05", "2026-12-26"].map(function (d) { return F.incHolderOn("X", "plumber", d) || "-"; }).join(); };
  H.eq(app + ": no change on file - the man on the card, all along", on(), "C,C,C,C");
  ch("2026-11-01", "A", "B"); ch("2026-12-01", "B", "C");
  H.eq(app + ": two changes in order", on(), "A,B,C,C");
  cl.plumber = "D"; ch("2026-10-15", "C", "D");
  H.eq(app + ": a later change from an earlier day takes over everything after it", on(), "A,D,D,D");
  cl.plumber = ""; ch("2026-12-20", "D", "");
  H.eq(app + ": removed from a day - nobody from then, his before it", on(), "A,D,D,-");
  cl.plumber = "E"; ch("2026-10-01", "", "E");
  H.eq(app + ": from the start - every day", on(), "E,E,E,E");
  H.eq(app + ": the history keeps all five", F.incChangesAll("X", "plumber").length, 5);
});
var G = H.lift("team", ["stableJson", "rowPrint"], {}, []);
var st = function (n) { return { action: "challan:hisab", createdAt: String(Math.random()), detail: JSON.stringify({ chId: "b", at: String(Math.random()), inc: [{ role: "plumber", name: n }] }) }; };
H.ok("the double-tap guard: the same line-up is one row, another name is another row", G.rowPrint("audit", st("A")) === G.rowPrint("audit", st("A")) && G.rowPrint("audit", st("A")) !== G.rowPrint("audit", st("B")));
var s = fs.readFileSync(path.join(__dirname, "..", "..", "team", "app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("the who-earns table carries Add, Change and Remove; the executive has no Remove", /btn\(role, "add"/.test(s) && /btn\(m\.role, "change"/.test(s) && /m\.role === "exec" \? "" : btn\(m\.role, "remove"/.test(s));
H.ok("from a day re-lines the finalised ones from that day, after the PIN", /teamAuth[\s\S]{0,3000}ptnPassOn\(_nm, _role, _was, _nw, _fromStart \? "" : _on\)/.test(s));
H.ok("the preview puts the book back whatever happens", /finally \{ S\.data = hold;/.test(s));
H.done();
