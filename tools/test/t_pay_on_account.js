/* CRM 6.9.1135 - HIS WORDS: "if want to register more payment as advance, make provision for this".
   + Advance / + Payment / - Refund on the account card itself; the lower copies only when no account card. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var card = fn("hisabSummaryCard");
H.ok("the account card has + Advance", /data-act="pay-in"[^>]*data-k="advance"/.test(card));
H.ok("the account card has + Payment and - Refund", /data-k="in"/.test(card) && /data-k="refund"/.test(card));
H.ok("only for those who can see payments", /canSee\("payments"\)\s*\? '<button class="btn sm" data-act="pay-in"/.test(card));
H.ok("Advance comes before Set a previous balance", card.indexOf('data-k="advance"') < card.indexOf('data-act="op-open"'));
var vb = fn("viewBilling");
H.ok("the lower copies are drawn only when there is no account card", (vb.match(/canSee\("payments"\) && !_acct \?/g) || []).length === 2);
H.done();
