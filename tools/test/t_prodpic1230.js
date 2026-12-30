/* 6.9.1230 - product pictures on paper: whole, clear, in the middle of the cell */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), rd = function (a) { return fs.readFileSync(path.join(__dirname, "..", "..", a), "utf8"); };
var cut = function (s) { return s.slice(s.indexOf("/* ==EW-PRODPIC:START== */"), s.indexOf("/* ==EW-PRODPIC:END== */")); }, T = rd("team/app.src.js"), C = rd("challan/index.src.html"), V = rd("visit/index.src.html");
H.ok("the same in the CRM, Challan and Visit & Quote", cut(T).length > 2500 && cut(T) === cut(C) && cut(T) === cut(V));
var f = new Function(cut(T) + " return { scan: prodScan, fit: picFit };")();
var im = function (w, h, fn) { var d = []; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var v = fn(x, y); d.push(v, v, v, 255); } return d; };
var pale = f.scan(im(100, 100, function (x, y) { return x >= 20 && x < 80 && y >= 30 && y < 60 ? 249 : 255; }), 100, 100);
H.ok("a white seat (249 of 255) is kept whole", pale.x <= 20 && pale.x + pale.w >= 80 && pale.y <= 30 && pale.y + pale.h >= 60 && pale.pale === 1);
H.ok("its white border goes", pale.w < 70 && pale.h < 40);
H.ok("a dark product is not touched up", f.scan(im(50, 50, function (x) { return x > 10 && x < 30 ? 60 : 255; }), 50, 50).pale === 0); H.ok("a blank picture: left alone", f.scan(im(20, 20, function () { return 255; }), 20, 20) === null);
var at; var doc = { getImageProperties: function () { return { width: 400, height: 200 }; }, addImage: function (i, t, x, y, w, h) { at = [x, y, w, h]; } };
f.fit(doc, "data:image/jpeg;base64,x", 10, 20, 16, 16); H.eq("its own shape, in the middle", at.join(), "10,24,16,8");
H.ok("no product picture is stretched to a square any more", !/addImage\(img, [^)]*PIC, PIC/.test(T) && !/10\.5, 10\)/.test(T)); H.ok("proforma: middle of the cell", /picFit\(doc, img, L \+ 1\.5, y \+ \(rh - 16\) \/ 2, 16, 16\)/.test(T));
H.ok("old cut copies on the device are not used again", !/"P\|" \+ url/.test(T + V));
var w = H.lift("team", ["piWords", "pdfSafe"], { itCodeOf: function (l) { return l.code; }, itKnown: function (c) { return /^CW/.test(c); }, itStrip: function (t, o, k) { return t.replace(/\s*CW\w+(\s*\/)?/g, "").trim(); } }).piWords;
H.eq("proforma words: lines kept, bullets print, one code", w({ code: "TC512AW", desc: "Slim Seat\n\u25CF Sleek\nfor toilets CW362MUNW1 / CW522MUNW1" }), "Slim Seat\n\u00B7 Sleek\nfor toilets");
H.done();
