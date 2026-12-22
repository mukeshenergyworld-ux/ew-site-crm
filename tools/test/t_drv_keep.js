/* CRM 6.9.1171 / Challan 1.192.0 - a driver given on the challan is never asked for again at billing. */
var fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
var CH = fs.readFileSync(path.join(__dirname, "..", "..", "challan/index.src.html"), "utf8");
function fn(src, name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
var S = { data: { drivers: [{ id: "D1", name: "Mintu Tempo", vehicle: "HR67E7987", mobile: "98120 00001" }, { id: "D2", name: "Ajay", vehicle: "HR 67 D 5963" }],
  challans: [{ id: "a", driver: "", driverId: "D1" }, { id: "b", driver: "", vehicle: "hr67d5963" }, { id: "c", driver: "", driverMobile: "+91 9812000001" },
             { id: "d", driver: "Billu" }, { id: "e", driver: "", vehicle: "" }] } };
new Function("S", fn(SRC, "chDrvFill") + " chDrvFill();")(S);
var C = {}; S.data.challans.forEach(function (c) { C[c.id] = c.driver; });
ok(C.a === "Mintu Tempo", "blank name, register id on the challan: his name");
ok(C.b === "Ajay", "blank name, his vehicle number (any spacing): his name");
ok(C.c === "Mintu Tempo", "blank name, his mobile: his name");
ok(C.d === "Billu", "a name already on the challan is never changed");
ok(C.e === "", "nothing to go by: still asked at billing");
ok(/try \{ chDrvFill\(\); \} catch/.test(fn(SRC, "applyBillFacts")), "filled on every load, before billing reads it");
ok(/\{ name: String\(z\.driver\)\.trim\(\), id: "", mobile: "", vehicle: "" \}/.test(CH) && /_dk\(d\.name\) === _dk\(z\.driver\)/.test(CH), "Challan app: a driver picked or typed is kept even with no exact register match");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
