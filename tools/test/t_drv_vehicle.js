/* Challan 1.179.0 - HIS WORDS: "if vehicle no once added for a driver, why its asking everytime to enter, fix this".
   The real drvKnownVeh / driverPicker lifted from the Challan app and driven with a register and challans. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(path.join(__dirname, "..", "..", "challan", "index.src.html"), "utf8");
function fn(name) { var i = SRC.indexOf("function " + name + "("), d = 0, k = SRC.indexOf("{", i); for (; k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}") { d--; if (!d) break; } } return SRC.slice(i, k + 1); }
var S = { data: { drivers: [{ id: "D1", name: "Sarvan Singh", mobile: "9", vehicle: "" }, { id: "D2", name: "Ramesh", vehicle: "hr06ab1111" }, { id: "D3", name: "Porter" }, { id: "D4", name: "New Man", vehicle: "" }],
  challans: [{ driver: "Sarvan Singh", vehicle: "HR67E1111", createdAt: "2026-12-01" }, { driver: "sarvan singh", vehicle: "hr67e6836", createdAt: "2026-12-09" }, { driver: "Sarvan Singh", vehicle: "", createdAt: "2026-12-10" }] } };
var ctx = { S: S, lower: function (s) { return String(s || "").toLowerCase().trim(); }, esc: function (s) { return String(s == null ? "" : s); }, alpha: function (a, b) { return String(a).localeCompare(String(b)); },
  drvResolve: function (k) { return k; }, canManageDrivers: function () { return true; }, driverType: function () { return "Other"; }, num: function (v) { return Number(v) || 0; }, money: function (v) { return "Rs " + v; } };
var F = new Function("ctx", "with (ctx) { " + fn("drvNoVeh") + fn("drvKnownVeh") + fn("driverPicker") + " return { k: drvKnownVeh, p: driverPicker }; }")(ctx);
H.eq("register vehicle first", F.k("Ramesh"), "HR06AB1111");
H.eq("empty register: his latest challan's vehicle", F.k("Sarvan Singh"), "HR67E6836");
H.eq("nothing known for a new man", F.k("New Man"), "");
H.eq("Porter never has one", F.k("Porter"), "");
var z = { driver: "Sarvan Singh", veh: "" }, h = F.p(z, "m");
H.ok("known: shown with Change vehicle, no required box", /Change vehicle/.test(h) && !/id="m_veh"/.test(h) && /HR67E6836/.test(h) && z.veh === "HR67E6836");
z.vehEdit = 1; h = F.p(z, "m");
H.ok("Change tapped: the box opens, filled", /id="m_veh"[^>]*value="HR67E6836"/.test(h) && !/required/.test(h));
var z2 = { driver: "New Man", veh: "" }, h2 = F.p(z2, "m");
H.ok("nothing known: asked, required", /id="m_veh"/.test(h2) && /required/.test(h2));
var z3 = { driver: "Ramesh", veh: "HR55X9999" }, h3 = F.p(z3, "m");
H.ok("a different lorry typed today stays in the box", /value="HR55X9999"/.test(h3));
H.ok("the save writes the first typed vehicle onto an empty register row (admin / accounts)", /!String\(dRec\.vehicle \|\| ""\)\.trim\(\) && canManageDrivers\(\)\) \{\s*dRec\.vehicle = _nv; saveRow\("drivers", Object\.assign\(\{\}, dRec, \{ vehicle: _nv \}\)\);/.test(SRC));
H.ok("Change vehicle opens the box", /if \(act === "veh-chg"\) \{[\s\S]{0,120}S\.ch\.vehEdit = 1/.test(SRC));
H.done();
