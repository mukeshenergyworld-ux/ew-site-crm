/* 6.9.1241 - the year at the end of a bill number is not the number. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = RAW.indexOf("function " + name + "("), d = 0, k = RAW.indexOf("{", i); for (; k < RAW.length; k++) { if (RAW[k] === "{") d++; else if (RAW[k] === "}") { d--; if (!d) break; } } return RAW.slice(i, k + 1); }
var X = new Function(["stkNoNorm", "stkNoYear", "stkNoTail", "stkNoSame"].map(fn).join("\n") + " return function (a, b) { var f = function (n) { return { no: stkNoNorm(n), tail: stkNoTail(n) }; }; return stkNoSame(f(a), f(b)); };")();
[["FJ-743-2627", "FJ-887-2627"], ["FJ-743-2627", "FJ-743-2728"], ["882/2026-27", "883/2026-27"], ["GST/2026-27/379", "GST/2026-27/380"], ["HPF/26-27/14916", "HPF/26-27/14917"], ["12627", "1"], ["295", "2950"]].forEach(function (p) { ok(!X(p[0], p[1]) && !X(p[1], p[0]), p.join(" and ") + " are two bills"); });
[["FJ-743-2627", "FJ-743"], ["FJ-743-2627", "743"], ["882/2026-27", "882"], ["2555-2026-27", "2555"], ["SP/28/2026-27", "SP/28"], ["HPF/26-27/14916", "14916"], ["HPF/26-27/13981", "HPF/13981"], ["2627", "2627"], ["DF/26-27/1471", "1471"]].forEach(function (p) { ok(X(p[0], p[1]) && X(p[1], p[0]), p.join(" and ") + " are one bill"); });
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
