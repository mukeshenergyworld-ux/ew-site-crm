/* Service 4.18.0 - HIS SCREENS: "Customer pays Rs 0" on every job card, and Finish saying "No service charge is set ...
   the office will bill" while Save demanded "Did the customer pay?" with no choice on screen. HIS WORDS: "show all in
   table like format with color coding, on top new complaint, pending complaint, pending commissioning, spares list". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var src = fs.readFileSync(path.join(__dirname, "..", "..", "service", "index.src.html"), "utf8");
var bare = src.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("one charge rule: rate card, never under Rs 600", /function svVisitCharge\(t\) \{ return Math\.max\(SV_MIN_CHARGE, num\(tkRateFor/.test(bare));
H.ok("the sheet, the save and the card all use it", /var ins = tkInstall\(t\), rate = svVisitCharge\(t\);/.test(bare) && /var cv = tkCover\(t\), ins = tkInstall\(t\), rate = svVisitCharge\(t\);/.test(bare) && /Pays ' \+ esc\(money\(svVisitCharge\(t\)\)\)/.test(bare) && /Customer pays ' \+ esc\(money\(svVisitCharge\(t\)\)\)/.test(bare));
H.ok("the dead-end line is gone", !/No service charge is set for this kind of job/.test(bare));
H.ok("spares used at the list price, added only when charged, saved on the visit", /chg = charged \? rate \+ svPartsAmt\(F\) : 0/.test(bare) && /var chg = _charged \? rate \+ _pAmt : 0/.test(bare) && /partsUsed: _parts\.map/.test(bare) && /partsAmt: _pAmt/.test(bare));
H.ok("four tiles on top of the office home; the engineer has his own six buttons (4.24.0)", /function svTop4\(nPend, nLate, nComm\)/.test(bare) && (bare.match(/svTop4\(pend\.length/g) || []).length === 1 && /function viewEngHome\(\)/.test(bare));
H.ok("every list a colour-coded table", /function svJobTable\(list\)/.test(bare) && /function svDueTable\(list\)/.test(bare) && /cls = late \? "r" : \(pay \|\| t\.pri === "High"\) \? "a" : cv\.ok \? "g" : "b"/.test(bare));
H.done();
