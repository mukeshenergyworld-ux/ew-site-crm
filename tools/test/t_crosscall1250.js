/* 6.9.1250 - the weekly call list (buys Huliot, never quoted TOTO / FIMA), and quotes marked Won as a whole. */
var fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", ".."), rd = function (p) { return fs.readFileSync(path.join(root, p), "utf8"); }, pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
var src = rd("team/app.src.js").replace(/\/\*[\s\S]*?\*\//g, " "), B = rd("tools/shared/ew-brandstat.js");
function fn(name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var iso = function (ago) { return new Date(Date.now() - ago * 864e5).toISOString(); }, S = { data: {} };
var X = new Function("S", "PRODUCTS", 'function dkey(s){return String(s==null?"":s).trim().toLowerCase();} function esc(s){return s;} function money(n){return n;} function isCancelled(){return false;} function productBrandByCode(){return "";} function isRealBrandName(b){return b!=="Accessory";} function seesAllClients(){return true;} function isMineClient(){return true;} function alpha(a,b){return a<b?-1:a>b?1:0;} function today(){return bsDay(new Date().toISOString());} function addDays(d,n){var x=new Date(d+"T12:00:00");x.setDate(x.getDate()+n);return bsDay(x.toISOString());} var XC_N=10,XC_REST=28;' + B + ["bwReal", "bwAskRows", "xcMon", "xcCalls", "xcAll", "xcWeek", "xcLeft"].map(fn).join("\n") + " return {ask:bwAskRows,week:xcWeek,left:xcLeft,mon:xcMon,clear:function(){_bsI=null}};")(S, []);
var C = [], ch = [], q = []; for (var i = 0; i < 14; i++) { C.push({ id: "c" + i, name: "C" + i, ownedBy: i < 12 ? "A" : "B" }); ch.push({ id: "h" + i, customerName: "C" + i, createdAt: iso(i + 1), itemsJson: JSON.stringify([{ code: "x", brand: "Huliot HT PRO", qty: 1 }]) }); }
C.push({ id: "n", name: "No Huliot", ownedBy: "A" }); q.push({ id: "q", client: "C0", brand: "TOTO", status: "Lost", createdAt: iso(3), items: "[]" }, { id: "q2", client: "C12", brand: "TOTO, FIMA", status: "Draft", createdAt: iso(3), items: "[]" });
S.data = { clients: C, challans: ch, quotes: q, returns: [], pitch: [], audit: [], brands: [] }; X.clear();
var W = X.week(); ok(W.A.todo.length === 10 && W.A.all === 12 && W.A.todo[0].c.name === "C0" && W.A.todo[0].need.join() === "FIMA", "ten a week, newest Huliot first; a brand already quoted is not asked again");
ok(W.B.todo.length === 1 && W.B.todo[0].c.name === "C13" && X.left() === 11, "both brands quoted: not on the list; each executive has his own");
ok(new Date(X.mon() + "T12:00:00").getDay() === 1, "the week starts on Monday");
S.data.audit.push({ action: "cross:call", target: "C0", createdAt: iso(0), detail: '{"say":"yes"}' }); X.clear(); W = X.week(); ok(W.A.done.length === 1 && W.A.todo.length === 9, "called this week: counted in the ten, not replaced by another");
S.data.audit[0].createdAt = iso(10); X.clear(); W = X.week(); ok(!W.A.done.length && W.A.todo.length === 10 && !W.A.todo.some(function (r) { return r.c.name === "C0"; }), "called last week: rests four weeks");
S.data.audit[0].detail = '{"say":"miss"}'; X.clear(); ok(X.week().A.todo[0].c.name === "C0", "did not pick up: comes again next week");
S.data.quotes = [{ id: "w", client: "C1", brand: "Huliot HT PRO, TOTO, Accessory", status: "Won", createdAt: iso(20), items: "[]" }, { id: "w1", client: "C2", brand: "TOTO", status: "Won", createdAt: iso(20), items: "[]" }]; X.clear();
var A = X.ask(); ok(A.length === 1 && A[0].ask.join() === "TOTO" && A[0].gone.join() === "Huliot HT PRO", "won as a whole: only the brand that never went is asked; a one-brand quote is not");
S.data.audit.push({ action: "quote:brand", createdAt: iso(0), detail: JSON.stringify({ qId: "w", brand: "TOTO", state: "Later", client: "C1" }) }); X.clear(); ok(!X.ask().length, "answered: gone from the list");
ok((src.match(/clientGroupState\(c\.name, "HULIOT"\) === "won"/g) || []).length === 2, "the showroom log reads every Huliot range");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
