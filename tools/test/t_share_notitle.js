/* CRM 6.9.1142 / Challan 1.186.0 / Collect 1.86.0 / Visit 1.42.3 - HIS WORDS: "on downloading statement in android showing this txt file, pdf not downloaded, fix this for all".
   The download panel shares the file alone: a title made an Android Save target write an empty "Text share" file. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
["core/ew-core.js", "team/app.src.js", "challan/index.src.html", "collect/index.src.html", "visit/index.src.html", "team/app.js", "challan/index.html", "collect/index.html", "visit/index.html"].forEach(function (f) {
  var s = fs.readFileSync(path.join(__dirname, "..", "..", f), "utf8");
  H.ok(f + ": the panel shares the file with no title", !/files:\s*\[file\],\s*title:\s*fname/.test(s) && /navigator\.share\(\{\s*files:\s*\[file\]\s*\}\)/.test(s));
});
/* 26 Dec 2026 - said again: "hisab pdf not downloaded in android, its showing txt file only". The phone's own browser (a web view) saves nothing a page makes. */
var src = fs.readFileSync(path.join(__dirname, "..", "..", "collect/index.src.html"), "utf8");
var fn = function (n) { var i = src.indexOf("function " + n + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); };
var weak = function (ua) { return new Function("navigator", fn("dlWeak") + " return dlWeak();")({ userAgent: ua }); };
var W = "Mozilla/5.0 (Linux; Android 16; V2515) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.200 Mobile Safari/537.36 VivoBrowser/15.0", C = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36",
  I = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", SM = "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36";
H.ok("the vivo browser is known; Chrome, Samsung and iPhone are not touched", weak(W) && !weak(C) && !weak(SM) && !weak(I) && !weak("Mozilla/5.0 (Macintosh) Version/18 Safari"));
H.eq("the server link becomes a plain download address", new Function(fn("dlHostUrl") + " return dlHostUrl;")()("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view?usp=drivesdk"), "https://drive.usercontent.google.com/download?id=1AbCdEfGhIjKlMnOpQrStUvWxYz012345&export=download");
["team/app.src.js", "challan/index.src.html", "collect/index.src.html", "visit/index.src.html"].forEach(function (f) { var s = fs.readFileSync(path.join(__dirname, "..", "..", f), "utf8");
  H.ok(f + ": such a phone gets the file from the server, and nothing on Android is called Save", /if \(dlWeak\(\)\) dlPanel\(_bl, _fn, false\);/.test(s) && /btn\(andr \? "Send" :/.test(s) && /Not saved\?/.test(s)); });
H.done();
