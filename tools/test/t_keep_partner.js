/* CRM 6.9.1180 - HIS WORDS: "i have preset plumber name in previous challan, again its asking, fix this for all". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); if (i < 0) throw new Error(n); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var inc = {}, aud = [], saved = [], cl = { id: "k1", name: "X", createdAt: "2026-01-01" };
var ch = function (id, day, stamp) { inc[id] = stamp; return { id: id, challanNo: id, customerName: "X", createdAt: day + "T06:00:00Z" }; };
var S = { user: "M", data: { clients: [cl], audit: aud, challans: [] } };
var ctx = { S: S, INC_ROLES: ["plumber", "architect", "builder", "pmc"], INC_NEWCL_FROM: "2026-12-11", dkey: function (s) { return String(s || "").trim().toLowerCase(); }, dupFamily: function (n) { return [n]; },
  chIncStamp: function (c) { return inc[c.id] || null; }, localDay: function (d) { return String(d || "").slice(0, 10); }, today: function () { return "2026-12-23"; },
  save: function (t, r) { saved.push([t, r]); if (t === "audit") { r.createdAt = r.createdAt || "2026-12-23T09:00:00Z"; aud.push(r); } else { var old = cl; ctx.F.incNoteChange(old, r); Object.assign(cl, r); } }, saathiSyncSoon: function () { } };
var names = ["clientByName", "incDayOf", "incHist", "incChanges", "incHolderOn", "incLineup", "incNewClient", "incPartnerSet", "incTickDefault", "incNoteChange", "incRemember", "incKeepOnClient"];
var F = ctx.F = new Function("ctx", "with (ctx) { var _incHist = null, _incPsC = null, _ptnOn = ''; " + names.map(fn).join("\n") + " return {" + names.map(function (n) { return n + ":" + n; }).join(",") + "}; }")(ctx);
var c1 = ch("C1", "2026-12-01", [{ role: "exec", name: "E", on: true }, { role: "plumber", name: "PlumberA", on: true }]), c2 = ch("C2", "2026-12-18", [{ role: "exec", name: "E", on: true }]), c3 = ch("C3", "2026-12-23", null);
S.data.challans = [c1, c2, c3];
H.ok("a client named only at Finalise before: the next delivery opens with him", F.incRemember(c3).plumber.name === "PlumberA" && F.incRemember(c3).plumber.no === "C1");
H.ok("roles never named stay empty; the executive is not guessed", !F.incRemember(c3).architect && !F.incRemember(c3).exec);
inc.C2 = [{ role: "plumber", name: "PlumberA", on: false }];
H.ok("unticked or cleared on the latest one: not offered again", !F.incRemember(c3).plumber);
inc.C2 = [{ role: "plumber", name: "Other", on: true, once: 1 }];
H.ok("'this delivery only' is not carried; the man before him is", F.incRemember(c3).plumber.name === "PlumberA");
inc.C2 = [];
var kept = F.incKeepOnClient(c3, [{ role: "plumber", name: "PlumberA" }, { role: "exec", name: "E" }]);
H.ok("Finalise writes him on the client's card, partners only", kept.length === 1 && cl.plumber === "PlumberA" && !cl.ownedBy);
H.ok("from this delivery's day: earlier deliveries are not handed to him", F.incHolderOn("X", "plumber", "2026-12-22") === "" && F.incHolderOn("X", "plumber", "2026-12-23") === "PlumberA");
var c4 = ch("C4", "2026-12-24", null); S.data.challans.push(c4);
H.ok("the next delivery has him in the line-up itself, nothing to pick", F.incLineup(c4).some(function (m) { return m.role === "plumber" && m.name === "PlumberA"; }) && !F.incRemember(c4).plumber);
H.ok("one change row, not two", aud.filter(function (a) { return a.action === "ptn:change"; }).length === 1);
H.ok("a role already on the card is never overwritten", F.incKeepOnClient(c4, [{ role: "plumber", name: "Zed" }]).length === 0 && cl.plumber === "PlumberA");
var r0 = Object.assign({}, cl, { plumber: "" }); ctx.save("clients", r0);
H.ok("taken off the client later: he is not brought back from old deliveries", !F.incRemember(ch("C5", "2026-12-25", null)).plumber);
var n = { id: "k2", name: "New", createdAt: "2026-12-20" }; S.data.clients.push(n); var hold = cl; cl = n;
F.incKeepOnClient({ id: "N1", challanNo: "N1", customerName: "New", createdAt: "2026-12-21" }, [{ role: "plumber", name: "PlumberB" }]); cl = hold;
H.ok("a client from 11 Dec: he opens ticked next time", F.incTickDefault("New", "plumber", "2026-12-22") === true);
H.ok("the sheet fills him in and has the keep tick", /cur: _rem\[r\] \? _rem\[r\]\.name/.test(js) && /id="hsb_keep" checked/.test(js));
H.ok("accounts finalising carries him too", /var hRem = incRemember\(hc\)/.test(js));
H.done();
