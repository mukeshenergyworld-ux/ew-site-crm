/* 7 Dec 2026 - Tools inside Challan / Service / Visit & Quote, and the challan / return that survives a phone call. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var raw = function (a) { return fs.readFileSync(path.join(__dirname, "..", "..", a, "index.src.html"), "utf8"); };
var blk = function (s) { var i = s.indexOf("/* ==EW-TOOLS== "), j = s.indexOf("</script>", i); return i < 0 ? "" : s.slice(i, j); };
var c = blk(raw("challan")), sv = blk(raw("service")), v = blk(raw("visit"));
H.ok("the Tools block is in all three apps", c.length > 1000 && sv.length > 1000 && v.length > 1000);
H.ok("byte-identical in the three", c === sv && sv === v);
["challan", "service", "visit"].forEach(function (a) { H.ok(a + " tells it the client / site on screen", /window\.ewToolsCtx = function/.test(raw(a))); });
H.ok("each app's own sign-in is used", ["ew_challan_session", "ew_service_session", "ew_vq_session"].every(function (k) { return c.indexOf('"' + k + '"') > 0; }));
H.ok("a row opens Take / Give, and the tool page is one link away", /data-ewt="mv"/.test(c) && /\.\.\/tooltrack\/\?t=/.test(c));
H.ok("the sheet is never repainted under a typed PIN", /if \(!T\.open\) draw\(\)/.test(c));
H.ok("Take / Give uses the server move with the picked name", /op: "move", tkTok: t, tids: \[x\.i\]/.test(c) && /data-ewt="take"/.test(c) && /data-ewt="give"/.test(c) && /is not on the list/.test(c));
H.ok("the block stays out of the brand quote PDF kit (indented inside its IIFE)", !/^  function ewtMove/m.test(c) && /^    function ewtMove/m.test(c));
["visit", "service"].forEach(function (a) { var t = raw(a); H.ok(a + " keeps an open form in localStorage when the app goes behind", /localStorage\.setItem\(KEY \+ "_L"/.test(t) && /if \(document\.hidden\) flush\(\)/.test(t) && /localStorage\.getItem\(KEY \+ "_L"\)/.test(t)); });
var ch = raw("challan");
H.ok("hidden / pagehide / freeze commit the box and keep the screen", /visibilitychange", function \(\) \{ if \(document\.hidden\) flush\(\); \}/.test(ch) && /addEventListener\("pagehide", flush\)/.test(ch) && /addEventListener\("freeze", flush\)/.test(ch) && /a\.blur\(\)/.test(ch));
H.ok("a form is kept in localStorage, which a killed app does not lose", /localStorage\.setItem\(KEY \+ "_L"/.test(ch) && /localStorage\.getItem\(KEY \+ "_L"\)/.test(ch));
H.ok("a return has its own draft, banner, and is cleared when saved or cancelled", /function rtDraftKeep/.test(ch) && /rtDraftBanner\(\) \+/.test(ch) && /S\.rt = null; rtDraftClear\(\)/.test(ch) && /S\.tab = "return"; rtDraftClear\(\)/.test(ch));
H.done();
