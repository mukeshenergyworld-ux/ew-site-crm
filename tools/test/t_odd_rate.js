/* CRM 6.9.1173 - a bill line whose rate does not fit its product is flagged before saving. */
var fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(name) { var i = SRC.indexOf("function " + name + "("), d = 0, k = SRC.indexOf("{", i); for (; k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}") { d--; if (!d) break; } } return SRC.slice(i, k + 1); }
var pass = 0, fail = 0; function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
var f = new Function(fn("tbOddRate") + " return tbOddRate;")(), R = { "7070040470": 237.17, "40040460": 66.96 };
ok(!!f({ code: "7070040470", net: 66.96 }, R), "the measured case: Rs 66.96 on a Rs 237.17 product is flagged");
ok(!f({ code: "40040460", net: 66.96 }, R) && !f({ code: "40040460", net: 72 }, R), "the same rate, or a normal price rise, is not");
ok(!!f({ code: "40040460", net: 140 }, R), "more than double is flagged");
ok(!f({ code: "NEW1", net: 50 }, R) && !f({ code: "40040460", net: 0 }, R), "no rate on file, or no rate on the line: nothing to say");
ok(/var _odd = b\.done \? null : tbOddRate\(l, _tbRates\);\s*if \(_odd\) \{ _hide = false;/.test(SRC), "a flagged line is never folded away as matched");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
