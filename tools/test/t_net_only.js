/* CRM 6.9.1091 - his words: "LEO want to hide rate & disc % and only to show Qty, Disc. rate & Amt". Per brand, per quote. */
var H = require("./harness.js");
var s = H.read("team"), v = H.read("visit");
H.ok("a tick on each brand row of the review", /data-act="qz-netonly" data-b="' \+ esc\(b\) \+ '"/.test(s) && /Net rate only on quote<\/button>/.test(s));
H.ok("the tick toggles that brand only", /S\.qz\.netOnly\[_nb\] = !S\.qz\.netOnly\[_nb\]/.test(s));
H.ok("saved on each of that brand's lines", /if \(z\.netOnly && z\.netOnly\[b\]\) o\.netOnly = 1;/.test(s));
H.ok("kept on a revision", /if \(Number\(i\.netOnly\) === 1 && i\.brand\) m\[i\.brand\] = true;/.test(s));
H.ok("PDF: no list price / disc % on those lines", /netOnly: Number\(i\.netOnly\) === 1 \? 1 : 0/.test(s) && /if \(r\.disc > 0 && !r\.netOnly && _anyDisc\) \{/.test(s));
H.ok("PDF: columns go when every discounted line is net-only", /rows\.some\(function \(r\) \{ return Number\(r\.disc\) > 0 && !r\.netOnly; \}\)/.test(s));
H.ok("Visit prints it the same way", /if \(r\.disc > 0 && !r\.netOnly && _anyDisc\) \{/.test(v) && /if \(!_anyDisc\) \{ X\.unit = 141; X\.qty = 154; \}/.test(v) && /if \(_anyDisc\) \{ doc\.text\("PRICE"/.test(v));   /* Visit 1.47.0 - no discount anywhere, no PRICE / DIS.% columns */
H.done();
