/* 6.9.1220 / 1.218.0 - the hard approval: payment pending, the PIN typed twice, the mark on the paper, the owner's switch */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var rd = function (p) { return fs.readFileSync(path.join(__dirname, "..", "..", p), "utf8"); }, cut = function (s, k) { return s.slice(s.indexOf("/* ==" + k + ":START== */"), s.indexOf("/* ==" + k + ":END== */")); };
var crm = rd("team/app.src.js"), cha = rd("challan/index.src.html"), bare = function (s) { return s.replace(/\/\*[\s\S]*?\*\//g, " "); };
H.ok("the hard approval is the same, letter for letter, in the CRM and the Challan app", cut(cha, "EW-HARD").length > 8000 && cut(cha, "EW-HARD") === cut(crm, "EW-HARD"));
var iso = function (n) { return new Date(Date.now() - n * 864e5).toISOString(); }, ymd = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }, T0 = ymd(new Date());
function world(role, user) {
  var el = {}, W = { said: [], roles: role.split(","), S: { user: user, data: { audit: [], clients: [{ name: "Alpha", ownedBy: "Exec One" }, { name: "Beta", ownedBy: "Exec Two" }], challans: [] } }, el: el, blk: {} };
  var x = { S: W.S, dkey: function (s) { return String(s || "").trim().toLowerCase(); }, today: function () { return T0; }, esc: String, roleIs: function (r) { return W.roles.indexOf(r) >= 0; }, toast: function (m) { W.said.push(m); }, HARD_AT: "Approve",
    blkOf: function (id) { return W.blk[id] || null; }, hlDay: function (d) { d = String(d).slice(0, 10); return d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4); }, document: { getElementById: function (i) { return el[i] || null; } },
    hardPut: function (a, t, d) { W.S.data.audit = W.S.data.audit.concat([{ action: a, target: t, actor: W.S.user, createdAt: new Date(Date.now() + W.S.data.audit.length).toISOString(), detail: JSON.stringify(d) }]); } };
  Object.assign(W, H.lift("challan", ["hlExec", "hardMap", "hardOf", "hardSw", "hardOwn", "hardCan", "hardAge", "hardWhy", "hardSay", "hardBox", "hardRead", "hardStart", "hardClear", "hardCap", "hardSet", "hardPill"], x, ["_hardM"]));
  return W;
}
var A = { id: "c1", challanNo: "1", customerName: "Alpha", status: "Draft" }, B = { id: "c2", challanNo: "2", customerName: "Beta", status: "Draft" }, box = function (W, a, b, n) { ["hard_p1", "hard_p2", "hard_note", "hard_err"].forEach(function (k, i) { W.el[k] = { value: [a, b, n || "", ""][i], textContent: "", focus: function () { } }; }); };
/* who */
var own = world("admin", "Boss"), ex = world("sales", "Exec One"), acc = world("accounts", "Desk"), gd = world("godown", "Store");
H.ok("an admin may hard approve any client", own.hardCan(A) && own.hardCan(B)); H.ok("an executive his own client only", ex.hardCan(A) && !ex.hardCan(B));
H.ok("accounts and the godown may not", !acc.hardCan(A) && !gd.hardCan(A)); ex.blk.c1 = {}; H.ok("not one the owner has blocked", !ex.hardCan(A)); ex.blk = {}; own.blk.c1 = {}; H.ok("an admin may, blocked or not", own.hardCan(A)); own.blk = {};
H.ok("the boxes are drawn only for a man who may", /hard_p1/.test(ex.hardBox(A, { o: 40 })) && /hard_p2/.test(ex.hardBox(A, { o: 40 })) && !/hard_p1/.test(ex.hardBox(B, { o: 40 })) && /Exec Two, his executive, or an admin/.test(ex.hardBox(B, { o: 40 })) && !/hard_p1/.test(acc.hardBox(A, { o: 40 })));
/* twice */
box(own, "", ""); H.ok("nothing typed: refused, and said", own.hardRead(A) === null && /both boxes/.test(own.el.hard_err.textContent)); box(own, "11", ""); H.ok("one box: refused", own.hardRead(A) === null);
box(own, "11", "12"); H.ok("two different PINs: refused and both emptied", own.hardRead(A) === null && /not the same/.test(own.el.hard_err.textContent) && own.el.hard_p1.value === "" && own.el.hard_p2.value === "");
box(own, "11", "11"); H.eq("the same twice: goes on", (own.hardRead(A) || {}).pin, "11"); box(own, "11", "11"); H.ok("Very Bad needs a line of reason", own.hardRead(A, true) === null); box(own, "11", "11", "pays Monday"); H.eq("and goes with one", (own.hardRead(A, true) || {}).note, "pays Monday");
box(ex, "11", "11"); H.ok("a box left on the screen does not help another man's client", ex.hardRead(B) === null);
/* the days */
H.eq("days = oldest unpaid bill", own.hardAge({ o: 72 }).d, 72); H.eq("a figure published 5 days ago has grown by 5", own.hardAge({ o: 72, at: iso(5) }).d, 77);
var od = own.hardAge({ o: 120, at: iso(3), y: { a: [9000, 9000] } }); H.ok("an old-book balance has no date: 120 or more, and it does not grow", od.d === 120 && od.plus === 1 && /for 120\+ days/.test(own.hardWhy({ days: od.d, plus: od.plus })));
H.ok("an old-book balance that is cleared adds no plus", own.hardAge({ o: 50, y: { a: [9000, 0] } }).plus === 0); H.eq("nothing owed, only the limit crossed", own.hardWhy({ days: own.hardAge({ o: 0 }).d }), "past his credit limit"); H.eq("one day", own.hardWhy({ days: 1 }), "payment pending for 1 day");
/* the mark */
var n = 0, s1 = own.hardStart(A, { o: 72 }, function () { n++; });
H.ok("no mark while it is a draft", own.hardOf(A) === null); A.status = "Dispatched"; H.eq("the line on the paper", own.hardSay(own.hardOf(A)), "HARD APPROVED by Boss on " + T0.slice(8) + "/" + T0.slice(5, 7) + "/" + T0.slice(0, 4) + " - payment pending for 72 days");
s1.ok(); s1.ok(); s1.no("late"); H.ok("the answer counts once", n === 1 && !!own.hardOf(A)); H.ok("no money in a row that every phone receives", !/due|money|\u20B9|why/.test(own.S.data.audit[0].detail) && own.S.data.audit[0].action === "challan:hard");
B.status = "Dispatched"; var s2 = own.hardStart(B, { o: 9 }); s2.no("Wrong PIN"); H.ok("a refused one carries no mark", own.hardOf(B) === null);
own.hardClear(A); H.ok("passed the ordinary way later: the old mark is gone", own.hardOf(A) === null && own.hardCap(A) === "" && own.hardPill(A) === ""); var q = own.S.data.audit.length; own.hardClear(A); H.eq("and nothing is written twice", own.S.data.audit.length, q);
/* the switch */
H.ok("allowed until somebody stops it", own.hardSw().on); H.ok("only an admin has the switch", ex.hardSet("hard-off") === false && ex.S.data.audit.length === 0); own.hardSet("hard-off");
box(own, "11", "11"); H.ok("stopped: no boxes, and typed ones are refused, the owner included", !own.hardSw().on && !/hard_p1/.test(own.hardBox(A, { o: 3 })) && own.hardRead(A) === null); own.hardSet("hard-on"); H.ok("allowed again", own.hardSw().on);
own.el.hard_till = { value: T0 }; own.hardSet("hard-till"); H.ok("allowed up to today is still allowed today", own.hardSw().on && own.hardSw().till === T0); own.el.hard_till = { value: "2020-01-01" }; H.ok("a past date is not taken", own.hardSet("hard-till") === false);
own.S.data.audit = [{ action: "hard:allow", createdAt: iso(3), detail: JSON.stringify({ on: 1, till: ymd(new Date(Date.now() - 864e5)) }) }]; H.ok("the day after the date it is stopped by itself", !own.hardSw().on);
/* no way round, in both apps */
var c = bare(crm), h = bare(cha), fn = function (s, n) { return bare(H.fnOf(s, n) || ""); };
H.ok("Challan: the pass and the dispatch both refuse without it", /if \(!hard\) \{ if \(hardBlind\(\)\)[\s\S]*?hardNeed\(c2\)\.length/.test(fn(cha, "doPass")) && /if \(!hard && !hardOf\(cd\)\)[\s\S]*?hardNeed\(cd\)\.length/.test(fn(cha, "doDispatch")));
H.ok("CRM: the pass and the move both refuse without it", /if \(!hard\) \{ if \(creditGate\(pc\)\.pay\)/.test(fn(crm, "doPass")) && /if \(!hard && !hardOf\(ch2\)\) \{ if \(creditGate\(ch2\)\.pay\)/.test(fn(crm, "doMove")));
H.ok("the skip that stood until 1.217 is gone", !/hlPass|"hl-go"/.test(h)); H.ok("the PIN typed here is never held for the next one", !/passPinSet/.test(cut(crm, "EW-HARD")) && !/hard-go[\s\S]{0,1800}passPinSet\(/.test(h));
["chPrint150", "chPicPdf"].forEach(function (n) { H.ok(n + " is one drawing in both apps, with the line", H.fnOf(crm, n) === H.fnOf(cha, n) && /hardPdf\(/.test(H.fnOf(crm, n))); }); H.ok("the altered-challan sheet has it too", /hardPdf\(/.test(H.fnOf(crm, "challanPdf")));
H.ok("every dispatch message says it", (c.match(/esc\(hardCap\(/g) || []).length === 5 && /hardCap\(c\)/.test(fn(cha, "tgCaption")));
H.done();
