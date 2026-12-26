/* CRM 6.9.1131 - HIS WORDS: "2026 material receivings, i will only reply challan no as caption, telegram auto fetch it,
   or telegram identify challan no by itself by zooming pic and let me know which is not identified".
   The real decision and batch functions are lifted and driven against a small book; the text a photo reader
   returns is fed in as it would come back. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(name) { var i = js.indexOf("function " + name + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
var PROOF = { c1: 1 }, ATT = [], MARKS = [], READ = {};
var ctx = {
  S: { data: { challans: [
    { id: "c1", challanNo: "01/12/2026/500", customerName: "Anil Bansal", status: "Received" },
    { id: "c2", challanNo: "12/12/2026/537", customerName: "Rajesh Mittal Sec 12", status: "Dispatched" },
    { id: "c3", challanNo: "12/12/2026/543", customerName: "Sushil Garg Ji", status: "Approved" },
    { id: "c4", challanNo: "11/12/2026/528", customerName: "Kainos Developers", status: "Dispatched" },
    { id: "c5", challanNo: "02/10/2026/278", customerName: "Old One", status: "Cancelled" },
    { id: "c6", challanNo: "03/10/2026/278", customerName: "New One", status: "Received" },
    { id: "c7", challanNo: "12/12/2026/531", customerName: "Vijay Gupta", status: "Dispatched" },
    { id: "c8", challanNo: "KAPIL2660/180826/001", customerName: "Kapil", status: "Received" } ] } },
  challanProof: function (id) { return PROOF[id] ? { url: "x" } : null; },
  rcfQueued: function () { return {}; },
  rcfAttach: function (groups, each, done) { groups.forEach(function (g) { ATT.push({ id: g.c.id, n: g.files.length }); PROOF[g.c.id] = 1; }); done(groups.length, groups.map(function (g) { return g.c.challanNo.split("/").pop(); })); },
  rcvBlob: function (b, mid) { return { name: "tg-" + mid + ".jpg" }; },
  rcvRead: function (blob, it) { return Promise.resolve(READ[it.mid] || ""); },
  api: function (a, x) { if (a === "rcvMark") MARKS = MARKS.concat(x.marks); return Promise.resolve({ ok: true }); },
  PRF_MAX_PHOTOS: 4,
  RCV_FULL: /(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(20\d\d)\s*[\/\-.]\s*(\d{1,4})(?!\d)/g
};
var F = new Function("ctx", "with (ctx) { " + ["rcfIndex", "rcvKey", "rcvBook", "rcvFromText", "rcvFromPaper", "rcvGuess", "rcvHas", "rcvLooksChallan", "rcvIsBill", "rcvDecide", "rcvBatch"].map(fn).join("\n") +
  " return { rcvDecide: rcvDecide, rcvFromText: rcvFromText, rcvBatch: rcvBatch }; }")(ctx);
var D = F.rcvDecide;
/* 6.9.1194 - "10 receipt uploaded, action mention only for 5": photos in hand when the page closes are handed back */
var LS = {}, HB = new Function("localStorage", "var RCV_HELD = 'h', _rcvHeld = ['168','169'];" + fn("rcvHeldGone") + fn("rcvHeldTake") + "return { gone: rcvHeldGone, take: rcvHeldTake, set: function (x) { _rcvHeld = x; } };")(
  { getItem: function (k) { return LS[k] || null; }, setItem: function (k, v) { LS[k] = v; }, removeItem: function (k) { delete LS[k]; } });
HB.gone(); H.eq("a page closed in the middle leaves its photos to be handed back", HB.take().join(), "168,169"); H.eq("once only", HB.take().length, 0);
HB.set([]); HB.gone(); H.eq("a page closed with nothing in hand hands back nothing", HB.take().length, 0);
/* 6.9.1193 - "if its already attached, why showing here": his photo of 556, the number cut off at the edge */
var it6 = JSON.stringify([{ code: "P-PERTAL.32" }, { code: "XLPE346" }, { code: "40010860" }, { code: "41610040" }, { code: "EBS32" }, { code: "54040300-I" }]), at = "2026-12-15T12:33:59Z",
  sheet = "DELIVERY CHALLAN\nDELIVER TO\nNaveen Chokkar Ji - Naveen Properties\n1 HR PIPE 32 (P-PERTAL.32)\n2 XLPE AL WRAP 32/6 (XLPE346)\n3 HT ELBOW 40/87 Deg (40010860)\n4 HT END CAP 40 M (4161OO40)\n5 Bending Spring 32 E (EBS32)\nTotal items: 6";
var X = { id: "n1", challanNo: "15/12/2026/556", customerName: "Naveen Chokkar Ji - Naveen Properties", status: "Received", createdAt: "2026-12-15T06:00:00Z", itemsJson: it6 }, CH = ctx.S.data.challans; CH.push(X);
H.eq("not attached yet: it says which one it looks like, and does not attach by itself", D({ at: at }, sheet).why, "looks like 15/12/2026/556");
PROOF.n1 = 1; H.ok("already attached: known, so it leaves the list", D({ at: at }, sheet).c === X && D({ at: at }, sheet).how === "items");
H.ok("another client's sheet, an old photo, or too little read: nothing is guessed", !D({ at: at }, sheet.replace(/Naveen/g, "Somebody").replace("Chokkar", "Else").replace("Properties", "x")).c && !D({ at: "2026-12-29T12:00:00Z" }, sheet).c && !D({ at: at }, "Naveen Chokkar (EBS32) nothing else could be read on this sheet").c);
CH.push(Object.assign({}, X, { id: "n2", challanNo: "14/12/2026/550", createdAt: "2026-12-14T06:00:00Z" })); H.eq("two deliveries with the same items: never guessed", D({ at: at }, sheet).why, "could not read the number"); CH.pop();
H.ok("caption 537 picks …/537", (D({ caption: "537" }, null) || {}).c.id === "c2");
H.ok("a reply with the full number wins over the caption", D({ caption: "537", replyNo: "12/12/2026/543" }, null).c.id === "c3");
H.ok("an album photo takes the caption of its album", D({ mgCap: "Challan 528" }, null).c.id === "c4");
H.ok("278 goes to the one not cancelled", D({ caption: "278" }, null).c.id === "c6");
H.ok("a number with no delivery is asked about, not guessed", D({ caption: "999" }, null).ask === true && /no delivery numbered 999/.test(D({ caption: "999" }, null).why));
H.ok("no caption and nothing read yet: read the paper", D({}, null) === null);
var paper = "DELIVERY CHALLAN 12/12/2026/543 | DELIVER TO DATE | Sushil Garg Ji 12/12/2026 | 1 CPVC PIPE";
H.ok("the printed number with the client's name on it is taken", D({}, paper).c.id === "c3" && D({}, paper).how === "read");
H.ok("O and l read for 0 and 1 still match", D({}, "DELIVERY CHALLAN 12/12/2O26/543 Sushil Garg").c.id === "c3");
H.ok("spaces around the slashes still match", D({}, "DELIVERY CHALLAN 11 / 12 / 2026 / 528 Kainos Developers").c.id === "c4");
var mis = D({}, "DELIVERY CHALLAN 12/12/2026/531 Rajesh Mittal Sec 12");
H.ok("a misread digit landing on another delivery is refused (name differs)", !mis.c && mis.ask && /name on it did not match/.test(mis.why));
H.ok("the date printed under DATE alone is not a challan number", D({}, "DELIVERY CHALLAN DATE 12/12/2026 Rajesh").ask === true);
H.ok("a supplier bill is left alone", D({}, "TAX INVOICE FIMA SANITARY GSTIN 06AAA").skip === true);
H.ok("6.9.1179: anything else not matched is called out, not dropped", D({}, "Rutun meterial rajesh mittal sec 12").ask === true);
H.ok("6.9.1179: a photo nothing could be read from is called out", D({}, "").ask === true && D({}, "~ .. l").ask === true);
H.ok("6.9.1179: a bill that also says challan is still asked about", D({}, "TAX INVOICE against DELIVERY CHALLAN").ask === true);
H.ok("old per-client numbers are never matched from a bare number", F.rcvFromText("001").why === "no delivery numbered 1");
READ = { m3: paper, m4: "TAX INVOICE", m5: "DELIVERY CHALLAN smudged", m6: "DELIVERY CHALLAN 12/12/2026/537 Rajesh Mittal" };
F.rcvBatch([
  { mid: "m1", caption: "537", b64: "x" }, { mid: "m2", mg: "G", mgCap: "537", b64: "x" },
  { mid: "m3", b64: "x" }, { mid: "m4", b64: "x" }, { mid: "m5", b64: "x" }, { mid: "m7", caption: "500", b64: "x" }]).then(function (b) {
  var by = {}; MARKS.forEach(function (m) { by[m.mid] = m; });
  H.ok("two photos of one delivery become one receipt of two pages", ATT.some(function (a) { return a.id === "c2" && a.n === 2; }));
  H.ok("the read one is attached", ATT.some(function (a) { return a.id === "c3"; }) && by.m3.st === "done" && by.m3.no === "12/12/2026/543");
  H.ok("each photo is reported back with its challan", by.m1.st === "done" && by.m2.st === "done" && by.m1.no === "12/12/2026/537");
  H.ok("the supplier bill is marked skip (no reply in the group)", by.m4.st === "skip");
  H.ok("a challan photo it could not read is marked unknown with why", by.m5.st === "unknown" && /could not read/.test(by.m5.why));
  H.ok("a delivery that already has a receipt is not given a second", by.m7.st === "have" && !ATT.some(function (a) { return a.id === "c1"; }));
  H.ok("the count says how many were attached", b.n === 2);
  /* a second batch: …/537 now has its receipt */
  MARKS = [];
  return F.rcvBatch([{ mid: "m6", b64: "x" }]);
}).then(function (b) {
  H.ok("a later photo of a delivery that now has its receipt says 'already has one'", MARKS[0].st === "have" && b.n === 0);
  var src = js.replace(/\/\*[\s\S]*?\*\//g, " ");
  H.ok("the Telegram card sits under the folder card", /rcfStatusHtml\(\) \+ rcvStatusHtml\(\)/.test(src));
  H.ok("it starts with the other automatic checks", /rcvStartAuto\(\); \} catch/.test(src));
  H.ok("the next check sends them to the server", /api\("rcvList", \{ max: 6, free: free \}\)/.test(src) && /addEventListener\("pagehide", rcvHeldGone\)/.test(src));
  H.ok("only the owner and accounts run it", /function rcvCan\(\) \{ return roleAny\(\["admin", "accounts"\]\); \}/.test(src));
  H.ok("no bot token anywhere in the app", !/api\.telegram\.org\/bot/.test(src.slice(src.indexOf("RECEIPTS FROM THE TELEGRAM GROUP") - 500)));
  H.done();
});
