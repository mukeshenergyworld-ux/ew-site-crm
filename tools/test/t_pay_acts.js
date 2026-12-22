/* CRM 6.9.1175 - a branch that catches acts by PREFIX must not swallow a button handled further down. */
var fs = require("fs"), path = require("path");
var S = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, " "); });
var fail = 0, n = 0;
function ok(c, m) { n++; console.log((c ? "  ok    " : "  FAIL  ") + m); if (!c) fail++; }
function end(i) { var d = 0, k = S.indexOf("{", i); for (; k < S.length; k++) { if (S[k] === "{") d++; else if (S[k] === "}") { d--; if (!d) break; } } return k; }
var re = /if \((?:act && )?act\.indexOf\("([a-z0-9]+-)"\) === 0\) \{/g, m, clashes = [], branches = 0;
while ((m = re.exec(S))) {
  branches++; var e = end(m.index), after = S.slice(e, e + 700000), r2 = new RegExp('act === "(' + m[1] + '[a-z0-9-]+)"', "g"), x;
  while ((x = r2.exec(after))) clashes.push(m[1] + " swallows " + x[1]);
}
ok(branches >= 1, branches + " prefix branch(es) checked");
ok(!clashes.length, "no prefix branch swallows a later button" + (clashes.length ? ": " + clashes.join(", ") : ""));
["pi-save", "pi-kind", "pi-force"].forEach(function (a) { ok(S.indexOf('act === "' + a + '"') > 0, a + " is the payment form's"); });
ok((S.match(/act === "pi-save"/g) || []).length === 2 && !/act\.indexOf\("pi-"\)/.test(S), "nothing else answers to pi-save");
ok(/data-act="pfi-save"/.test(S) && /act === "pfi-save"/.test(S), "the proforma saves under its own name");
var used = {}, h = {}, y; re = /data-act="(pfi-[a-z]+)"/g; while ((y = re.exec(S))) used[y[1]] = 1; re = /act === "(pfi-[a-z]+)"/g; while ((y = re.exec(S))) h[y[1]] = 1;
var miss = Object.keys(used).filter(function (k) { return !h[k]; }); ok(!miss.length && Object.keys(used).length >= 14, "every proforma button has its handler" + (miss.length ? " - missing " + miss : ""));
console.log("\n" + (n - fail) + " passed, " + fail + " failed"); if (fail) process.exit(1);
