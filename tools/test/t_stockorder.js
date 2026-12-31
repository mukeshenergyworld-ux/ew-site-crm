/* 6.9.1164 - the stock order add-on role: Stock screen only, no purchase-rate value, both new words in the Role dialog. */
var fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
var pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
var rt = SRC.slice(SRC.indexOf("var ROLE_TABS = {"), SRC.indexOf("};", SRC.indexOf("var ROLE_TABS = {")) + 2);
var ROLE_TABS = new Function(rt + " return ROLE_TABS;")();
ok(JSON.stringify(ROLE_TABS.stockorder) === '["stock"]', "stockorder opens the Stock screen and nothing else");
ok(ROLE_TABS.sales.indexOf("stock") < 0, "sales alone still has no Stock screen");
ok(/var ROLE_LIST = \["admin", "accounts", "godown", "sales", "service", "tools", "stockorder"\]/.test(SRC), "the Role dialog offers tools and stockorder (tools is not dropped on save)");
ok(/if \(!roleAny\(\["admin", "accounts", "godown"\]\)\) list\.forEach\(function \(x\) \{ x\.value = 0; x\.rate = 0; \}\);\s*var totVal/.test(SRC), "no purchase-rate value for the stock order role");
/* 6.9.1165 - the godown's numbers, and only two screens */
var RAW = require("fs").readFileSync(require("path").join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(name) { var i = RAW.indexOf("function " + name + "("), d = 0, k = RAW.indexOf("{", i); for (; k < RAW.length; k++) { if (RAW[k] === "{") d++; else if (RAW[k] === "}") { d--; if (!d) break; } } return RAW.slice(i, k + 1); }
var S1 = { data: { challans: [{ id: "a" }], stockch: [{ id: "a" }, { id: "b" }, { id: "c" }], returns: [{ id: "r" }], stockrt: [] } };
var F = new Function("S", fn("stkChs") + fn("stkRts") + " return [stkChs, stkRts];")(S1);
ok(F[0]().length === 3, "every challan (stockch) is read when the server sends it");
ok(F[1]().length === 1, "no stockrt: falls back to his own returns");
S1.data.stockch = undefined; ok(F[0]().length === 1, "other roles: the challans as before");
["function stockDeliveredByCode", "function stkReserved", "function stkHist", "function stockReturnedByCode"].forEach(function (f) { var b = fn(f.replace("function ", "")); ok(/stkChs\(\)|stkRts\(\)/.test(b) && !/S\.data\.challans|S\.data\.returns/.test(b), f.replace("function ", "") + " reads stkChs / stkRts"); });
ok(/if \(stkOrderOnly\(\)\) \{[\s\S]{0,900}return ho \+ \(S\.stkOrd \? stkOrderHtml\(true\) : stkSimpleHtml\(\)\);/.test(SRC), "the role's Stock screen: Stock in hand and Stock to order only");
ok(/var ctx = stkCtx\(\), rate = stkNoCost\(\) \? \{\} : rateByCode\(\)/.test(SRC), "Stock in hand: no purchase rate for the role");
/* 6.9.1167 - brand ticks per user */
var LS = { "ew_so_br:Mukesh Verma": '["Heliroma"]' };
global.localStorage = { getItem: function (k) { return LS[k] || null; }, setItem: function (k, v) { LS[k] = v; } };
var S2 = { user: "Mukesh Verma" };
var sel = new Function("S", fn("stkOrdBrSel") + " return stkOrdBrSel;")(S2);
ok(sel().length === 0, "a remembered tick does not come back: every opening is All");
S2.soBr = ["Heliroma"]; ok(sel().join() === "Heliroma", "a tick made in this visit holds"); S2.user = "Imran"; ok(sel().length === 0, "the next man on the same device starts on All");
ok(/soBr: 1, soBrFor: 1, soOpen: 1/.test(SRC), "the page-resume does not bring the ticks back");
ok(/Show all brands/.test(fn("stkOrdChipsHtml")), "a filtered list says how many are shown, with Show all brands");
ok(/\["challans", "returns", "stockch", "stockrt"\]\.forEach\(function \(t\) \{ \(D\[t\] \|\| \[\]\)\.forEach\(function \(r\) \{ if \(r\) fix\(r, "itemsJson", "code"\);/.test(SRC), "renamed codes are applied to stockch / stockrt too (measured: 225 -> 231, the owner's figure)");
console.log("\n" + pass + " passed, " + fail + " failed");
if (fail) process.exit(1);
