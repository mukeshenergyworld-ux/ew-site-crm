/* 6.9.1247 - wrong company, closed, or a silent computer is said at once. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), src = RAW.replace(/\/\*[\s\S]*?\*\//g, " "), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var NOW, RD = Date; function FD(a, b, c, h) { return arguments.length === 0 ? new RD(NOW) : arguments.length === 1 ? new RD(a) : new RD(a, b, c, h); } FD.now = function () { return NOW; }; FD.parse = RD.parse;
var X = new Function("Date", "TF_OLD_H", "dmy", "localDay", fn("tfFast") + fn("tfWhen") + " return tfWhen;")(FD, 26, String, String);
var at = function (d, h, m) { return new RD(2027, 0, d, h, m || 0).getTime(); }, go = function (now, state, seen, v) { NOW = now; return X({ d: { at: new RD(at(1, 9)).toISOString() }, st: { v: v || "1.2", state: state, at: new RD(seen).toISOString(), say: "" } }); };
ok(go(at(1, 12), "company", at(1, 11, 50)).bad && go(at(1, 12), "company", at(1, 11, 50)).label === "Tally: open Energy World", "another company open: red at once");
ok(go(at(1, 12), "closed", at(1, 11, 50)).soft && !go(at(1, 22), "closed", at(1, 21, 50)).soft, "closed: said in office hours, not at night");
ok(go(at(1, 14), "ok", at(1, 12, 30)).soft && !go(at(1, 14), "ok", at(1, 13, 30)).soft, "the computer silent over an hour: said");
ok(!go(at(1, 14), "ok", at(1, 12, 30), "1.0").soft, "the older hourly reader is given longer");
ok(!go(at(2, 10, 20), "ok", at(1, 19)).soft && !go(at(3, 13), "ok", at(2, 19)).soft, "the first half hour of the day, and Sunday, are left quiet");
ok(!go(at(1, 12), "ok", at(1, 11, 50)).bad, "all well: nothing said");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
