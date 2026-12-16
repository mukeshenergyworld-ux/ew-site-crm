/* CRM 6.9.1142 / Challan 1.186.0 / Collect 1.86.0 / Visit 1.42.3 - HIS WORDS: "on downloading statement in android showing this txt file, pdf not downloaded, fix this for all".
   The download panel shares the file alone: a title made an Android Save target write an empty "Text share" file. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
["core/ew-core.js", "team/app.src.js", "challan/index.src.html", "collect/index.src.html", "visit/index.src.html", "team/app.js", "challan/index.html", "collect/index.html", "visit/index.html"].forEach(function (f) {
  var s = fs.readFileSync(path.join(__dirname, "..", "..", f), "utf8");
  H.ok(f + ": the panel shares the file with no title", !/files:\s*\[file\],\s*title:\s*fname/.test(s) && /navigator\.share\(\{\s*files:\s*\[file\]\s*\}\)/.test(s));
});
H.done();
