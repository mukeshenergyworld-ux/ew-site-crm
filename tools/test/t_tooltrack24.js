/* Tool Tracking 2.4.0 - HIS WORDS: "if a partner have 3 pcs of same item then dont show individual one, just show, item = 3 nos ...
   more than one tool to be added and clicking save will save all once ... handover slip pdf that can we forward to client or partner".
   The real byItem / pickN lifted; the rest read off the source. (The flows were also driven in Playwright at 390 px.) */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var T = fs.readFileSync(path.join(__dirname, "..", "..", "tooltrack/index.html"), "utf8");
var js = (T.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || "";
function fn(name) { var i = js.indexOf("function " + name + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var F = new Function("key", "lateBy", "var S = { tools: [] };" + js.slice(js.indexOf("var FAMS = ["), js.indexOf("function famLabel(")) + fn("byItem") + "\n" + fn("pickN") + "\nreturn { byItem: byItem, pickN: pickN };")(
  function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }, function () { return 0; });
var L = [{ tid: "a", name: "Drill machine", code: "EWT-001", since: "2026-12-05", value: 1000 }, { tid: "b", name: "Drill machine", code: "EWT-002", since: "2026-12-01", value: 1000, cond: "Damaged" },
  { tid: "c", name: "drill  Machine", code: "EWT-003", since: "2026-12-02", value: 1000 }, { tid: "d", name: "Ladder", code: "EWT-004", value: 500 }];
var B = F.byItem(L);
H.ok("three drill machines are one line: Drill machine = 3 nos", B[0].name === "Drill machine" && B[0].n === 3 && B[0].val === 3000 && B[0].bad === 1 && B.length === 2);
H.ok("asking for 2 gives the good ones first, longest out first", F.pickN(B[0].tools, 2).join() === "c,a");
H.ok("a piece already ticked is not taken twice", F.pickN(B[0].tools, 2, { c: 1 }).join() === "a,b");
H.ok("holder sheet shows the tool lines with - n + and each piece only on asking", /itemTable\(bl\.length \? byItem\(list\) : \[\], "wq"\)/.test(js) && /Show each piece \(/.test(js) && /if \(w\.pcs\) h \+= pieceTable/.test(js));
H.ok("Who has what opens one line a tool", /itemTable\(byItem\(o\.tools\)\)/.test(js));
H.ok("Hand over tools: one person, many lines, one move job", /function sheetGive\(\)/.test(js) && /data-act="gadd"/.test(js) && /enqueue\(\{ kind: "move", body: \{ tids: gids/.test(js));
H.ok("Add tools: + Add another tool, Save all enqueues every line", /data-act="add-more"/.test(js) && /A\.lines\.forEach\(function \(L\) \{\s*enqueue\(\{ kind: "add"/.test(js));
H.ok("every hand-over makes a slip PDF with Share and Download; its number goes in the log note", /function slipPdf\(I\)/.test(js) && /data-act="slip-share"/.test(js) && /navigator\.share\(\{ files: \[fl\]/.test(js) && /"slip " \+ noG/.test(js) && /"slip " \+ noM/.test(js));
H.ok("nothing is sent to anyone by itself", /Nothing is sent by itself/.test(js));
H.ok("2.4.1: the slip has the logo, the brands we deal in and a QR that saves our contact", /var SLIP_LOGO = "\.\.\/assets\/logo_tm\.jpg"/.test(js) && /BRANDS WE DEAL IN/.test(js) && /qrMatrix\(SLIP_VCARD, "M"\)/.test(js) && /TEL;TYPE=WORK,VOICE:\+919466600611/.test(js) && SLIP_FILES_OK());
function SLIP_FILES_OK() { var m = js.match(/var SLIP_BRANDS = \[([^\]]*)\]/); if (!m) return false; return m[1].match(/"([a-z]+\/[a-z]+)"/g).every(function (x) { return fs.existsSync(path.join(__dirname, "..", "..", "assets/brands/" + x.replace(/"/g, "") + ".png")); }) && fs.existsSync(path.join(__dirname, "..", "..", "assets/logo_tm.jpg")); }
H.done();
