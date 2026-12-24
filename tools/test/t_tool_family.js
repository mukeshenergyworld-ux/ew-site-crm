/* Tool Tracking 2.8.0 - every tool name on the list lands in one of his eight categories */
var H = require("./harness.js"), fs = require("fs"), src = fs.readFileSync(require("path").join(__dirname, "..", "..", "tooltrack", "index.html"), "utf8");
var a = src.indexOf("var FAMS = ["), b = src.indexOf("function famOf(t)"), f = new Function(src.slice(a, b) + "return famAuto;")();
[["Battery of Electric Punching Machine", "Battery"], ["Charger for Battery", "Charger"], ["Electric Punching Machine - Only", "Electric Machine"], ["Hand Tool - O Type - with Jaws", "Hand Tool"], ["Pipe Cutter - SS upto 32 mm", "SS Cutter"],
  ["Pipe Cutter - SS upto 54mm", "SS Cutter"], ["Punching Jaw - Composite - 16MM", "Punching Jaw - Composite"], ["Punching Jaw - Composite - 40MM", "Punching Jaw - Composite"], ["Punching Jaw - SS - 22MM", "Punching Jaw - SS"],
  ["Punching Jaw - SS Connecting Jaw", "Punching Jaw - SS"], ["Reamer - SS Pipe - upto 54MM", "SS Reamer"], ["Pipe Cutter 16/32", "Other tools"], ["Drill machine", "Other tools"]].forEach(function (x) { H.eq(x[0], f(x[0]), x[1]); });
H.done();
