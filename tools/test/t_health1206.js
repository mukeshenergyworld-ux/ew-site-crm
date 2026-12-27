/* 6.9.1206 - client health: one rating in every app, the owner's warning at approval, a blocked challan */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var rd = function (p) { return fs.readFileSync(path.join(__dirname, "..", "..", p), "utf8"); }, cut = function (s) { return s.slice(s.indexOf("/* ==EW-HEALTH:START== */"), s.indexOf("/* ==EW-HEALTH:END== */")); };
var c = rd("team/app.src.js"), h = rd("challan/index.src.html"), p = rd("collect/index.src.html"), v = rd("visit/index.src.html");
H.ok("the health block is the same in all four apps", cut(c).length > 5000 && cut(c) === cut(h) && cut(c) === cut(p) && cut(c) === cut(v));
H.ok("his figures: client 1 lakh and 60 days, builder and architect 2 lakh and 120 days; the limits 1 and 2 lakh", /client: \{ amt: 100000, days: 60, lim: 100000 \}, trade: \{ amt: 200000, days: 120, lim: 200000 \}/.test(c));
var A = [], P = [], ctx = { S: { data: { get audit() { return A; }, get payments() { return P; }, challans: [{ id: "w", status: "Draft" }, { id: "x", status: "Dispatched" }], clients: [{ name: "Site", billedThrough: "Boss" }, { name: "Boss" }] } },
  dkey: function (x) { return String(x || "").trim().toLowerCase(); }, dupFamily: function (n) { return [n]; }, isCancelled: function () { return false; }, money: function (n) { return "Rs " + n; }, esc: String };
var F = H.lift("visit", ["hlRowMap", "hlOf", "hlBanner", "hlDay", "blkAll", "blkGot", "blkOf"], ctx, ["_hlMap"]);
A = [{ action: "health:set", createdAt: "1", detail: JSON.stringify({ at: "1", L: { boss: { r: "D", s: 20, d: 300000, o: 130, x: 0 } } }) }];
H.eq("a site reads its builder's rating", (F.hlOf("Site") || {}).r, "D");
H.ok("the staff banner has the amount and no rating word", /Rs 300000/.test(F.hlBanner("Site", "")) && !/bad|poor|score/i.test(F.hlBanner("Site", "")));
A = A.concat([{ action: "health:set", createdAt: "2", detail: JSON.stringify({ at: "2", L: { boss: { r: "D", s: 20, d: 1, x: 1 } } }) }]);
H.eq("an exempt client shows no banner", F.hlBanner("Site", ""), "");
A = [{ action: "health:set", createdAt: "1", detail: JSON.stringify({ at: "1", L: { boss: { r: "D", s: 20, d: 9 }, site: { r: "A", s: 90, d: 1, x: 1 } } }) }];
H.eq("a site exempted by itself keeps its own answer", (F.hlOf("Site") || {}).x, 1);
A = [{ action: "health:set", createdAt: "1", detail: JSON.stringify({ at: "1", L: { boss: { r: "D", s: 20, d: 9 }, site: { r: "A", s: 90, d: 1 } } }) }];
H.eq("a site put under a master later reads the master, not its old answer", (F.hlOf("Site") || {}).r, "D");
var K = H.lift("team", ["hlGroup"], { dupMainName: function (n) { return n; }, mstOf: function (n) { return n === "Home" || n === "Fima" ? "Master" : ""; }, mstSites: function (m) { return m === "Master" ? ["Home", "Fima"] : []; }, hlTerm: function (n) { return { x: n === "Fima" }; }, dkey: ctx.dkey }, []);
H.eq("the exempt account stands alone, the master counts the rest", K.hlGroup("Fima").names.join() + "|" + K.hlGroup("Home").names.join() + "|" + K.hlGroup("Home").key, "Fima|Master,Home|Master");
A = [{ action: "challan:block", createdAt: "2026-12-27T10:00", detail: JSON.stringify({ ch: "w", client: "Site", need: 5000, names: ["Boss", "Site"], t0: "2026-12-27T10:00" }) }, { action: "challan:block", createdAt: "3", detail: JSON.stringify({ ch: "x", client: "Site", need: 9 }) }];
P = [{ id: 1, client: "Boss", amount: 2000, createdAt: "2026-12-27T11:00", mode: "UPI" }, { id: 2, client: "Site", amount: 900, createdAt: "2026-12-26T11:00", mode: "UPI" }];
var b = F.blkAll();
H.ok("a block stands only while the challan waits; money after it counts, money before it does not", b.length === 1 && b[0].since === 2000 && b[0].left === 3000);
var s = c.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("Very Bad cannot be approved without a line of reason, and accounts cannot pass a blocked challan", /act === "cst-go" && _cg\.health && _cg\.health\.r === "D" && !_cg\.health\.x && !_cst\.note/.test(s) && /_bl && !roleIs\("admin"\)/.test(s) && /_bl && !roleIs\("admin"\)/.test(h));
H.done();
