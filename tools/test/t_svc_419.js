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
/* 4.20.0 */
H.ok("4.20.0: each spare has its own stock with service - spare:in rows, in hand = in - used", /action: "spare:in"/.test(bare) && /function spInHand\(id\)/.test(bare) && /\(spIn\(\)\[id\] \|\| 0\) - u\.all/.test(bare) && /data-act="spi-open"/.test(bare));
H.ok("4.20.0: a minus only as a Count correction", /A minus is only for a Count correction/.test(bare));
H.ok("4.20.0: a sheet kept over an update is rebuilt by the new version", /if \(S\.fin && S\.fin\.id && typeof sv2FinSheet === "function"\) S\.sheet = sv2FinSheet\(\)/.test(bare));
H.ok("4.20.0: the commissioning list says Delivered, not yet commissioned", /Delivered, not yet commissioned &mdash; /.test(bare) && !/'<h3 class="sec warn">Installed, not commissioned/.test(bare));
/* 4.21.0 */
H.ok("4.21.0: spares come from the master catalogue - code, name, unit, price - linked to their godown stock", /function spCatAdd\(code\)/.test(bare) && /code: String\(p\.code\), name: String\(p\.desc \|\| p\.code\)/.test(bare) && /from: "catalogue"/.test(bare) && /data-act="sp-cat"/.test(bare));
H.ok("4.21.0: + New spare stays for one not in the catalogue", /\+ New spare \(not in catalogue\)/.test(bare));
H.ok("4.21.0: removing is a spare:off row (kept), remove-all asks twice, a Removed list with Bring back", /action: "spare:off"/.test(bare) && /Tap again: remove all/.test(bare) && /data-act="sp-back"/.test(bare) && /function spares\(\)   \{ return sparesAll\(\)\.filter\(function \(x\) \{ return !spOff\(x\.id\); \}\); \}/.test(bare));
/* 4.22.0 */
H.ok("4.22.0: spare rows this phone writes are kept on the phone and merged (the server sends service no spare:* rows)", /var SP_LOCAL = "ew_service_spare_rows"/.test(bare) && /function spAudit\(\)/.test(bare) && /function spPut\(a\)/.test(bare) && !/\(S\.data\.audit = S\.data\.audit \|\| \[\]\)\.push\((a|la|_su)\); saveRow\("audit", \1\)/.test(bare.slice(bare.indexOf("function spStockMap"), bare.indexOf("function spSave"))));
H.ok("4.22.0: a spare whose own code is a catalogue code is linked by it", /var c = x && x\.code \? spCatOf\(x\.code\) : null;/.test(bare));
H.done();
