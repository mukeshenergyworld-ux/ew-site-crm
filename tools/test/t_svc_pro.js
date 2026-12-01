/* Service 4.7.0 - his words: "if any client payment pending from more than 3 months old it will put warning to service engg, if it is
   6 month old it will show service account blocked ... service charge minimum Rs 600 ... payment screenshot upload ... location at
   completion ... if old then register a new item with its commissioning month and year only". */
var H = require("./harness.js");
var TODAY = "2026-12-01";
var mk = function (due, chs, opening) {
  var cl = { name: "Ram Lal", dueOnAccount: due, openingAsOn: opening || "" };
  return H.lift("service", ["svDaysSince", "svDueAge"], {
    today: function () { return TODAY; }, lower: function (s) { return String(s == null ? "" : s).trim().toLowerCase(); },
    dueOnAcct: function () { return due; }, clientByName: function () { return cl; },
    sv2Challans: function () { return chs; }, allVisits: function () { return []; }, visitPending: function () { return 0; }, installById: function () { return null; } }, ["SV_MIN_CHARGE"]);
};
var CH = [{ customerName: "Ram Lal", dispatchedAt: "2026-11-21", amount: 60000 }, { customerName: "Ram Lal", dispatchedAt: "2026-05-15", amount: 50000 }];
var V = H.lift("service", ["svDaysSince"], { today: function () { return TODAY; } }, []);
H.eq("days since", V.svDaysSince("2026-11-21"), 10);
var g1 = mk(50000, CH).svDueAge("Ram Lal");
H.eq("owes less than his newest bill: that bill's age, no warning", g1.days + "|" + g1.level, "10|");
var g2 = mk(100000, CH).svDueAge("Ram Lal");
H.eq("owes into the May bill: over 6 months, blocked", g2.level + "|" + g2.acctFrom, "block|2026-05-15");
var g3 = mk(100000, [{ customerName: "Ram Lal", dispatchedAt: "2026-11-21", amount: 60000 }, { customerName: "Ram Lal", dispatchedAt: "2026-08-15", amount: 50000 }]).svDueAge("Ram Lal");
H.eq("into an August bill: over 3 months, a warning", g3.level, "warn");
var g4 = mk(200000, CH, "2026-08-01").svDueAge("Ram Lal");
H.eq("more than all his bills: the opening balance's date", g4.acctFrom + "|" + g4.level, "2026-08-01|warn");
var src = H.read("service");   /* not comment-stripped: "image/*" in an accept attribute would read as a comment opening */
H.ok("a blocked account: only admin or accounts can register", /svDueAge\(c\.name\)\.level === "block" && !roleAny\(\["admin", "accounts"\]\)/.test(src));
H.ok("the engineer sees the dues on his Finish sheet", /if \(svEng\(\)\) return svDueBanner\(t\.client \|\| t\.name\) \+ svFinSheetEng/.test(src));
H.ok("never under Rs 600 - engineer and office", /Math\.max\(SV_MIN_CHARGE, num\(tkRateFor/.test(src) && /chg < SV_MIN_CHARGE && !roleIs\("admin"\)/.test(src) && /SV_MIN_CHARGE = 600/.test(src));
H.ok("UPI screenshot: picked, kept and uploaded", /id="sv2_upipic"/.test(src) && /S\.fin\.upiPic = p/.test(src) && /mode === "UPI" \? F\.upiPic/.test(src));
H.ok("the place is kept on the complaint and offered later", /if \(d\.gps && d\.gps\.lat\) \{ t\.gps = d\.gps;/.test(src) && /Navigate there/.test(src));
H.ok("his complaints as a table on New complaint", /h \+= svLastPlace\(c\.name\) \+ svLogTable\(c\.name\);/.test(src));
H.ok("an old machine: month and year", /_d" type="month"/.test(src) && /f\.od = f\.od \+ "-01"/.test(src));
/* 4.7.1 - his report: a CRM client's number on the public form was not recognised */
var CW = H.lift("service", ["cxMob", "cxInstall", "cxClient", "cxWho"], {
  installs: function () { return [{ client: "Machine Man", mobile: "9000000001" }]; },
  clients: function () { return [{ name: "Ramesh Chug - Sec 11", mobile: "+91 98120 83516", area: "Sector 11-12" }]; } }, []);
H.eq("CRM client with no machine: named from the CRM", CW.cxWho({ Mobile: "9812083516", Name: "(name on file)" }), "Ramesh Chug - Sec 11");
H.eq("CRM client: the book's name beats what was typed", CW.cxWho({ Mobile: "9812083516", Name: "Ramesh" }), "Ramesh Chug - Sec 11");
H.eq("machine on file still first", CW.cxWho({ Mobile: "9000000001", Name: "x" }), "Machine Man");
H.eq("stranger: what he typed", CW.cxWho({ Mobile: "9111111111", Name: "Ajay" }), "Ajay");
H.eq("stranger with no name", CW.cxWho({ Mobile: "9111111111", Name: "(name on file)" }), "(no name)");
var cxs = require("fs").readFileSync(__dirname + "/../../complaint/index.html", "utf8");
H.ok("public form: name optional, sent as (name on file)", !/if\(!name\)\{ document\.getElementById\('f-name'\)/.test(cxs) && /\|\| '\(name on file\)'/.test(cxs));
H.done();
