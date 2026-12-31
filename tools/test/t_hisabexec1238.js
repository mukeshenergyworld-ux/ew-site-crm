/* 6.9.1238 - the executive beside the client on HISAB; only the owner can tap it. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = RAW.indexOf("function " + name + "("), d = 0, k = RAW.indexOf("{", i); for (; k < RAW.length; k++) { if (RAW[k] === "{") d++; else if (RAW[k] === "}") { d--; if (!d) break; } } return RAW.slice(i, k + 1); }
var adm = true, B = { A: { id: "1", name: "A", ownedBy: "Exec One" }, C: { id: "2", name: "C", createdBy: "Exec Two" }, D: { id: "3", name: "D" } };
var f = new Function("clientByName", "whoInk", "roleIs", "esc", fn("crlHolder") + fn("hisabExecBtn") + " return hisabExecBtn;")(function (n) { return B[n]; }, function () { return ["#000", "#fff"]; }, function () { return adm; }, String);
ok(/<button[^>]*crl-edit[^>]*data-id="1"[^>]*data-r="exec"/.test(f("A")) && /Exec One/.test(f("A")), "the owner gets a button that opens the executive sheet for this client");
ok(/Exec Two/.test(f("C")), "no owner set: whoever registered him"); ok(/nobody/.test(f("D")), "nobody is said, not left blank"); ok(f("Z") === "", "a name with no client record: nothing");
adm = false; ok(!/data-act/.test(f("A")) && /Exec One/.test(f("A")), "everybody else reads the name only");
var cv = RAW.slice(RAW.indexOf('id="cview"') - 3000, RAW.indexOf('id="cview"') + 6000); ok(!/hisabExecBtn/.test(cv), "not on the client view");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
