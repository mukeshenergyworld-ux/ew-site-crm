/* Service 4.19.0 - HIS WORDS: "make provision to add spares, added spares with link to godown stock so that we can match with stock". */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var src = fs.readFileSync(path.join(__dirname, "..", "..", "service", "index.src.html"), "utf8"), vis = fs.readFileSync(path.join(__dirname, "..", "..", "visit", "index.src.html"), "utf8");
var blk = function (s) { var i = s.indexOf("  /* ==EW-STOCKREAD== "), j = s.indexOf("  /* ==EW-STOCKREAD:END== */"); return i < 0 || j < 0 ? "" : s.slice(s.indexOf("\n", i), j); };
var bare = src;   /* image/* inside strings would fool a comment stripper */
H.ok("the godown stock arithmetic is the Visit / Challan block, unchanged below its first line", blk(src).length > 3000 && blk(src) === blk(vis));
H.ok("engineers add and edit spares; the price stays the owner's", /function spCanEdit\(\) \{ return canRecord\(\); \}/.test(bare) && /function spCanPrice\(\) \{ return roleIs\("admin"\); \}/.test(bare) && /if \(!spCanPrice\(\)\) \{ var _o =/.test(bare));
H.ok("a spare is linked to its catalogue product (spare:stock audit row)", /action: "spare:stock"/.test(bare) && /data-act="sp-link"/.test(bare) && /function spStockMap\(\)/.test(bare));
H.ok("the spares list: godown stock, used month / all, price (own else catalogue)", /<th>Godown stock<\/th>/.test(bare) && /function spUsed\(\)/.test(bare) && /function spPrice\(x\)/.test(bare));
H.ok("every finished job with spares writes spare:used with the godown code", /action: "spare:used"/.test(bare) && /stock: p\.stk/.test(bare));
H.ok("Finish: godown stock beside each spare, + A spare not on the list, back to the job after saving", /data-act="sp-newfin"/.test(bare) && /if \(_back && S\.fin\)/.test(bare));
H.ok("the receipt lists the visit charge, each spare and the total", /parts\.forEach\(function \(p\) \{ L\.push\(p\.name \+ " x" \+ p\.q/.test(bare));
H.ok("service calls over 6 months late are folded away", /n !== null && n < -180/.test(bare) && /Over 6 months late/.test(bare));
H.done();
