/* 6.9.1105 - his words: "apply suggestion 1 and 2". The real mstKinRec / sitesNoCard / stuckWords, lifted; the book stubbed
   with the shapes measured on his book (Gurjinder Sec 18, Naveen Kundu Hk Textiles, Lucky Residents, a lead with no card). */
var H = require("./harness.js");
var src = H.read("team");
var body = ["mstKinRec", "stuckWords", "sitesNoCard"].map(function (n) { return H.fnOf(src, n); }).join("\n");
var alias = { "ar. gurjinder singh": "Ar Gurjinder Singh" };
var S = { data: {
  clients: [
    { name: "Ar Gurjinder Singh" }, { name: "Ar. Gurjinder Singh" },
    { name: "Ar. Gurjinder Singh - Sec 18 Site", billedThrough: "Ar Gurjinder Singh" },
    { name: "Naveen Kundu" }, { name: "Naveen Kundu - Hk Textiles", billedThrough: "Naveen Kundu Ji - All Sites" },
    { name: "Lucky" }, { name: "Other Man" } ],
  sites: [
    { id: "s1", name: "Lucky", client: "Lucky", stage: "Plaster", status: "Active", createdAt: "2026-08-01" },
    { id: "s2", name: "Residents", client: "Lucky", stage: "Fit-out", status: "Active", createdAt: "2026-08-14" },
    { id: "s3", name: "Naveen Kundu", client: "Naveen Kundu", stage: "Plaster", status: "Active" },
    { id: "s4", name: "Hk Textiles (Naveen Kundu)", client: "Naveen Kundu", stage: "Concealed Plumbing", status: "Active" },
    { id: "s5", name: "Sec 24 1352", client: "Sumit Gupta", stage: "Foundation - DPC", status: "Active", createdAt: "2026-10-14" },
    { id: "s6", name: "Model Town L 372", client: "Lucky", stage: "Plaster", status: "Active" } ],
  audit: [ { action: "site:nocard-ok", detail: JSON.stringify({ siteId: "s6" }) } ] } };
var lib = new Function("S", "mstKey", "dupMainName", "mobPersonOf", "siteForClient", "isCancelled",
  body + "\nreturn { kin: mstKinRec, list: sitesNoCard };")(S,
  function (n) { return String(n == null ? "" : n).trim().toLowerCase(); },
  function (n) { var k = String(n || "").trim().toLowerCase(); return alias[k] || String(n || "").trim(); },
  function (n) { return String(n || "").split(" - ")[0].trim(); },
  function (n) { var t = String(n).toLowerCase(); return S.data.sites.filter(function (x) { return x.client.toLowerCase() === t || x.name.toLowerCase() === t; })[0] || null; },
  function () { return false; });
var C = function (n) { return S.data.clients.filter(function (c) { return c.name === n; })[0]; };
H.ok("a site card and its master are one family", lib.kin(C("Ar. Gurjinder Singh - Sec 18 Site"), C("Ar Gurjinder Singh")));
H.ok("... and the name merged into the master too", lib.kin(C("Ar. Gurjinder Singh - Sec 18 Site"), C("Ar. Gurjinder Singh")));
H.ok("two unrelated cards are not", !lib.kin(C("Lucky"), C("Other Man")));
var L = lib.list(), ids = L.map(function (x) { return x.s.id; }).sort().join(",");
H.ok("listed: Lucky's second site and the lead with no card (" + ids + ")", ids === "s2,s5");
H.ok("a card's own row is not listed", ids.indexOf("s1") < 0 && ids.indexOf("s3") < 0);
H.ok("a site already made as a card is not listed (Hk Textiles)", ids.indexOf("s4") < 0);
H.ok("one answered Not a separate site is not listed", ids.indexOf("s6") < 0);
H.ok("the lead with no card says so", L.filter(function (x) { return x.s.id === "s5"; })[0].c === null);
var s2 = src.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("the save question leaves his family out", /return !mstKinRec\(_dsr, hc\);/.test(s2));
H.ok("the Duplicate check leaves his family out", /return !ids\.some\(function \(o\) \{ return o !== id && mstKinRec\(rr, byId\[o\]\); \}\);/.test(s2));
H.ok("making the card files site:card, the row is never written", /action: "site:card"/.test(s2) && !/save\("sites", \{ id: _mk/.test(s2));
H.done();
