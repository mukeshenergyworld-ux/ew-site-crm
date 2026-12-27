/* 6.9.1204 / Payment 1.99.0 - Old Settled Account, owner-only closed by default, client view */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var fold = { debts: { a: true }, credits: { p1: true } };
var rows = [{ kind: "bf", bal: 500 }, { kind: "ch", id: "a", debit: 1000, bal: 1500 }, { kind: "pay", id: "p1", credit: 1000, bal: 500 },
  { kind: "ch", id: "b", debit: 700, bal: 1200 }, { kind: "ret", id: "r1", credit: 100, bal: 1100 }, { kind: "pay", id: "p2", credit: 200, bal: 900 }];
var F = H.lift("team", ["acctSplit", "ownOn"], { S: { ownerOpen: "x" }, hisabFoldDefault: function () { return fold; }, hisabMiniRows: function () { return { rows: rows, bal: 900 }; },
  roleIs: function () { return true; }, dkey: function (x) { return String(x || "").toLowerCase(); } }, []);
var sp = F.acctSplit("X", { rows: rows, bal: 900 });
H.eq("the paid delivery and its payment are the old settled account", sp.old.map(function (r) { return r.id; }).join(), "a,p1");
H.eq("the open lines walk their own balance to the same figure", sp.open.map(function (r) { return r._run; }).join(), "500,1200,1100,900");
H.ok("and it agrees with the account", sp.ok && sp.bal === 900);
fold = { debts: { OPENING: true }, credits: { p0: true } };
rows = [{ kind: "bf", bal: 500 }, { kind: "pay", id: "p0", credit: 500, bal: 0 }, { kind: "ch", id: "b", debit: 700, bal: 700 }];
sp = F.acctSplit("X", { rows: rows, bal: 700 });
H.ok("an old balance paid in full goes to the old settled account; the rest starts from nil", sp.old.length === 2 && sp.open.length === 1 && sp.open[0]._run === 700 && sp.ok);
H.ok("owner-only opens for the one client he tapped, and no other", F.ownOn("X") && !F.ownOn("Y"));
var G = H.lift("collect", ["oldSettled"], {}, []);
var L = [{ debit: 1000, credit: 0, n: 1 }, { debit: 0, credit: 1000, n: 2 }, { debit: 700, credit: 0, n: 3 }, { debit: 0, credit: 200, n: 4 }];
var o = G.oldSettled(0, L);
H.eq("Payment app: the delivery paid exactly, and its payment", o.rows.map(function (x) { return x.n; }).join(), "1,2");
H.eq("Payment app: a part payment settles nothing", G.oldSettled(0, [{ debit: 1000, credit: 0 }, { debit: 0, credit: 400 }]).n, 0);
o = G.oldSettled(300, [{ debit: 0, credit: 300, n: 1 }, { debit: 50, credit: 0, n: 2 }]);
H.ok("Payment app: the old balance paid in full is old too", o.opening && o.rows.length === 1 && o.n === 2);
var s = fs.readFileSync(path.join(__dirname, "..", "..", "team", "app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("the two strips and the rates panel are closed until the owner opens them", /function admChallanStrip\(c\) \{[\s\S]{0,200}return ownBtn\(/.test(s) && /function admReturnStrip\(r\) \{[\s\S]{0,200}return ownBtn\(/.test(s) && /function admLedgerFold\(cl\) \{[\s\S]{0,300}if \(!ownOn\(cl\)\) return/.test(s));
var cv = s.slice(s.indexOf("function clientViewHtml"), s.indexOf("function hisabSummaryCard"));
H.ok("the client view carries the two headings and the tick, and nothing of the owner's", /Old Settled Account/.test(cv) && /Show old settled account/.test(cv) && !/adm[A-Z]|incentive|partner|ownBtn|discount/i.test(cv));
H.ok("the incentive screen is labelled Incentive", /commission: "Incentive"/.test(s));
H.done();
