/* Tool Tracking 2.0.0 - HIS WORDS: "redesign this app, show ways to delete any tool if entered wrongly, all tools PDF or Excel
   download with tool pic, numbers click to view where tool is and can download Excel and PDF at every level, should be shown
   clearly tool pic, name by drop down not manual typing, can add if not in list, typing name will show suggestion".
   The real cbMatch / piecesOf lifted from the app; the rest read off the source with comments stripped. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var T = fs.readFileSync(path.join(__dirname, "..", "..", "tooltrack/index.html"), "utf8");
var js = (T.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || "";
var bare = js.replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(name) { var i = js.indexOf("function " + name + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var M = new Function("key", fn("cbMatch") + "\nreturn cbMatch;")(function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); });
var P = [{ n: "Ramesh Kumar", sub: "PL012" }, { n: "Rajesh Kumar", sub: "PL020" }, { n: "Dilbag", sub: "PL025" }, { n: "Kailesh {HUDA}" }];
var names = function (q) { return M(P, q).map(function (x) { return x.n; }); };
H.ok("typing the start of a name suggests it", names("raj")[0] === "Rajesh Kumar");
H.ok("a word inside the name too (kumar -> both)", names("kumar").length === 2);
H.ok("initials suggest (rk -> both Kumars)", names("rk").length === 2);
H.ok("the partner code finds him (pl025 -> Dilbag)", names("pl025")[0] === "Dilbag");
H.ok("nothing typed: the whole list to pick from", names("").length === 4);
H.ok("every number opens where each piece is", /data-act="where" data-k=/.test(js) && /function sheetWhere\(\)/.test(js) && /function piecesOf\(k, ty\)/.test(js));
H.ok("Excel (.xlsx) and PDF with the tool photo, made on the phone", /wb\.addImage\(\{ base64: d, extension: "jpeg" \}\)/.test(bare) && /doc\.addImage\(d, "JPEG"/.test(bare) && /lh3\.googleusercontent\.com\/d\//.test(bare));
["all", "shown", "cat", "where", "people", "grp", "log", "list", "one"].forEach(function (sc) { H.ok("a download at the level: " + sc, new RegExp('sc === "' + sc + '"').test(bare)); });
H.ok("delete: owner only, with a reason, kept in the record (toolOff), brought back from Deleted", /if \(!admin\(\)\) \{ toast\("Only the owner deletes a tool\."\)/.test(bare) && /tk\("toolOff", \{ tid: x\.tid, back: 0, note: why \}\)/.test(bare) && /tk\("toolOff", \{ tid: id, back: 1/.test(bare) && /Pick why it is being deleted/.test(bare));
H.ok("a name not on the list goes in only with + Add as new", /data-act="cb-new"/.test(bare) && /is not on the list - pick it, or tap “\+ Add as new”/.test(bare));
H.ok("the libraries load only when a download is pressed, from this site", /"\.\.\/assets\/jspdf\/jspdf\.umd\.min\.js"/.test(js) && /"\.\.\/assets\/exceljs\/exceljs\.min\.js"/.test(js) && fs.existsSync(path.join(__dirname, "..", "..", "assets/exceljs/exceljs.min.js")));
H.ok("the photo opens full on a tap", /data-act="zoom"/.test(bare) && /S\.zoom/.test(bare));
H.done();
