/* 6.9.1226 - price updates: nothing changes until he approves; every change on record */
var H = require("./harness.js"), PR = { A: { price: 1000 }, B: { price: 1000 }, C: { price: 0 }, D: { price: 1000 }, E: { price: 1000 } };
var f = H.lift("team", ["prNum", "prHist", "prPending"], { PR_RISE: 25 }), find = function (c) { return PR[c]; };
var R = function (c, p, s, w) { return { c: c, b: "X", n: c, p: p, s: s || "Ready", w: w || "", f: 0 }; }, one = function (r, h) { return f.prPending([r], find, h || [])[0]; };
H.ok("a small rise on our code is Ready", !one(R("A", 1050)).chk && one(R("A", 1050)).pct === 5);
H.ok("the same price is not shown", !one(R("A", 1001)));
H.ok("the file says Ready, the price falls: Check", one(R("A", 900)).chk); H.ok("over 25% up: Check", one(R("A", 1251)).chk && !one(R("A", 1250)).chk);
H.ok("no MRP, or not ours: Check", one(R("C", 10)).chk && one(R("Z", 10)).chk && !one(R("Z", 10)).p); H.ok("a doubt from the reader stays", one(R("A", 1050, "Check", "two prices on the list")).why[0] === "two prices on the list");
H.ok("Check without a reason is still Check", one(R("A", 1050, "Check")).chk); H.ok("no price on the list: nothing to approve", !one(R("A", 0)));
var rej = [{ c: "A", p: 1050, st: "rejected" }]; H.ok("rejected: the same price does not come back, another does", !one(R("A", 1050), rej) && one(R("A", 1060), rej));
var A = [{ action: "catalogCode", createdAt: "2026-12-29T07:00:00Z", actor: "O", detail: JSON.stringify([{ ok: true, op: "price", code: "A", price: 1000, before: "" }, { ok: false, op: "price", code: "B", price: 5 }]) },
  { action: "catalogCode", createdAt: "2026-12-29T08:00:00Z", actor: "O", detail: JSON.stringify([{ ok: true, op: "price", code: "B", price: 1100, before: "\u20b91,000" }]) },
  { action: "price:log", createdAt: "2026-12-29T08:00:09Z", actor: "O", detail: JSON.stringify({ src: "List", eff: "1 Apr", rows: [{ c: "B", o: 1000, p: 1100, st: "applied" }, { c: "D", o: 1000, p: 1200, st: "rejected" }] }) },
  { action: "catalogPrice", createdAt: "2026-10-12T08:00:00Z", detail: JSON.stringify({ why: "Booklet", prices: [{ code: "E", old: 900, "new": 1000 }] }) }, { action: "price:log", createdAt: "x", detail: "{bad" }];
var L = f.prHist(A); H.eq("one line a change, newest first, the server's own copy not twice", L.map(function (x) { return x.c + x.o + ">" + x.p + x.st[0]; }).join(" "), "B1000>1100a D1000>1200r A0>1000a E900>1000a");
var T = require("fs").readFileSync(require("path").join(__dirname, "..", "..", "team/app.src.js"), "utf8"), go = T.slice(T.indexOf("function prGo()"), T.indexOf("function prAct("));
H.ok("the PIN comes before any write", go.indexOf("PIN incorrect") > 0 && /if \(pin !== String\(S\.pin\)\)[^\n]*return; \} go\(\)/.test(go) && go.indexOf('Type your PIN first') < go.indexOf("plOps("));
H.ok("Tick all Ready leaves the Checks alone", /prv-ready"\) \{ z\.tick = \{\}; prRows\(\)\.forEach\(function \(x\) \{ if \(!x\.chk\)/.test(T)); H.ok("a price typed by hand is logged", /prSaveLog\("Typed in the CRM"/.test(T));
H.done();
