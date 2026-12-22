/* 6.9.1164 - the stock order add-on role: Stock screen only, no purchase-rate value, both new words in the Role dialog. */
var fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
var pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
var rt = SRC.slice(SRC.indexOf("var ROLE_TABS = {"), SRC.indexOf("};", SRC.indexOf("var ROLE_TABS = {")) + 2);
var ROLE_TABS = new Function(rt + " return ROLE_TABS;")();
ok(JSON.stringify(ROLE_TABS.stockorder) === '["stock"]', "stockorder opens the Stock screen and nothing else");
ok(ROLE_TABS.sales.indexOf("stock") < 0, "sales alone still has no Stock screen");
ok(/var ROLE_LIST = \["admin", "accounts", "godown", "sales", "service", "tools", "stockorder"\]/.test(SRC), "the Role dialog offers tools and stockorder (tools is not dropped on save)");
ok(/if \(!roleAny\(\["admin", "accounts", "godown"\]\)\) list\.forEach\(function \(x\) \{ x\.value = 0; x\.rate = 0; \}\);\s*var totVal/.test(SRC), "no purchase-rate value for the stock order role");
console.log("\n" + pass + " passed, " + fail + " failed");
if (fail) process.exit(1);
