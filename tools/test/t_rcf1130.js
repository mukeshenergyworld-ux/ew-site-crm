/* CRM 6.9.1130 - HIS WORDS: "Challan receipt saved in folder but its not updating in crm ... fix this permanently".
   The linked CRM CHALLANS folder's newest photo was 520.jpeg of 10 Dec; 521-543 were being saved into another
   folder of the same name. The real functions are lifted and driven against a small book. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(name) { var i = js.indexOf("function " + name + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var META = {}, PROOF = { c1: 1 }, LS = {};
var ctx = {
  S: { data: { challans: [
    { id: "c1", challanNo: "01/12/2026/500", date: "2026-12-01", status: "Received" },
    { id: "c2", challanNo: "12/12/2026/521", date: "2026-12-12", status: "Dispatched" },
    { id: "c3", challanNo: "12/12/2026/540", date: "2026-12-12", status: "Approved" },
    { id: "c4", challanNo: "12/12/2026/541", date: "2026-12-12", status: "Approved" },
    { id: "c5", challanNo: "02/10/2026/278", date: "2026-10-02", status: "Cancelled" },
    { id: "c6", challanNo: "03/10/2026/278", date: "2026-10-03", status: "Received" } ] } },
  challanProof: function (id) { return PROOF[id] ? { url: "x" } : null; },
  rcfMeta: function () { return META; }, rcfMetaSet: function (o) { Object.assign(META, o); },
  esc: function (x) { return String(x); },
  plural: function (n, w) { return n + " " + (n === 1 ? w : (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s")); },
  localStorage: { getItem: function (k) { return LS[k] || null; }, setItem: function (k, v) { LS[k] = v; } },
  RCF_IMG: /\.(jpe?g|png|webp|heic|heif)$/i, RCF_DONE: "ew_rcf_done", PRF_MAX_PHOTOS: 4
};
var F = new Function("ctx", "with (ctx) { " + ["rcfSerial", "rcfIndex", "rcfPlan", "rcfScan", "rcfDone", "rcfStaleInfo", "rcfStaleHtml"].map(fn).join("\n") +
  " return { rcfPlan: rcfPlan, rcfScan: rcfScan, rcfDone: rcfDone, rcfStaleInfo: rcfStaleInfo, rcfStaleHtml: rcfStaleHtml }; }")(ctx);
/* a fake folder: two photos at the top, one in a sub-folder */
function file(n, t) { return { kind: "file", name: n, getFile: function () { return Promise.resolve({ name: n, lastModified: t }); } }; }
function dir(n, items) { return { kind: "directory", name: n, values: function () { var i = 0; return { next: function () { return Promise.resolve(i < items.length ? { done: false, value: items[i++] } : { done: true }); } }; } }; }
var t10 = Date.parse("2026-12-10T06:25:00Z");
var root = dir("CRM CHALLANS", [file("500.jpg", t10 - 9e8), file("520.jpeg", t10), dir("December", [file("540.jpg", t10 + 3e8)]), file(".DS_Store", 1)]);
F.rcfScan(root).then(function (fs1) {
  H.ok("photos in a sub-folder are read too", fs1.map(function (f) { return f.name; }).sort().join() === "500.jpg,520.jpeg,540.jpg");
  H.ok("the newest photo and the count are remembered for the card", META.newest === "540.jpg" && META.files === 3);
  var P = F.rcfPlan(fs1);
  H.ok("540.jpg from the sub-folder matches delivery …/540", P.list.some(function (g) { return g.c.id === "c3"; }));
  var P2 = F.rcfPlan([{ name: "278.jpg", lastModified: 1 }]);
  H.ok("a number used twice goes to the one that is not cancelled", P2.list.length === 1 && P2.list[0].c.id === "c6");
  /* stale folder: newest photo 10 Dec, three deliveries after it with no receipt */
  var M = { newest: "520.jpeg", newestAt: t10, files: 275 };
  var I = F.rcfStaleInfo(M);
  H.ok("deliveries made a day after the newest photo, with no receipt, are counted", I.late.length === 3);
  var h = F.rcfStaleHtml(M);
  H.ok("the card names the newest photo and its date", /Newest photo in it: <b>520\.jpeg<\/b>/.test(h) && /275 photos in all/.test(h));
  H.ok("and says plainly the photos are going into another folder of the same name", /different folder with the same name/.test(h) && /Link the right folder/.test(h) && /3 deliveries made after/.test(h));
  H.ok("a healthy folder says nothing alarming", !/different folder/.test(F.rcfStaleHtml({ newest: "541.jpg", newestAt: Date.parse("2026-12-12T10:00:00Z"), files: 9 })));
  /* a folder receipt that never arrived is retried after a day */
  LS.ew_rcf_done = JSON.stringify({ c2: Date.now() - 2 * 86400000, c4: Date.now() - 3600000, c1: Date.now() - 5 * 86400000 });
  var D = F.rcfDone();
  H.ok("sent over a day ago and still no receipt: tried again", !D.c2);
  H.ok("sent an hour ago: left alone while it uploads", !!D.c4);
  H.ok("sent and now on file: stays done", !!D.c1);
  H.ok("the card has a Link the right folder button that opens the picker", /data-act="rcf-link"[^>]*>&#128193; Link the right folder/.test(js) && /act === "rcf-link"\) \{ rcfFromLinked\(true\)/.test(js));
  H.done();
});
