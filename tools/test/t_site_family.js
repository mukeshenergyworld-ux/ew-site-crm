/* 6.9.1105 - his words: "apply suggestion 1 and 2". The real mstKinRec / sitesNoCard / stuckWords, lifted; the book stubbed
   with the shapes measured on his book (Gurjinder Sec 18, Naveen Kundu Hk Textiles, Lucky Residents, a lead with no card). */
var H = require("./harness.js");
var src = H.read("team");
var body = ["dgKey", "mstKinRec", "stuckWords", "sitesNoCard"].map(function (n) { return H.fnOf(src, n); }).join("\n");
var alias = {};   /* "Ar. Gurjinder Singh" / "Ar Gurjinder Singh": one dgKey - the merge cannot alias them, the key joins them */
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
/* the partial merge measured on his book: LD063 main, LD033 an alias, LD159 kept apart from each, all in one millisecond */
var body2 = ["dgKey", "dupDecisions", "dupAliasMap", "dupMainName"].map(function (n) { return H.fnOf(src, n); }).join("\n");
var T = "2026-12-08T16:00:00.000Z", S2 = { data: { audit: [
  { action: "dup:keep", createdAt: T, target: "L3 L1", detail: "{}" },
  { action: "dup:keep", createdAt: T, target: "L3 L5", detail: "{}" },
  { action: "dup:fix", createdAt: T, target: "L1 L5", detail: JSON.stringify({ main: "L1", mainName: "Mahavir Traders", aliases: [{ id: "L5", name: "Mahabir Traders" }] }) },
  { action: "dup:fix", createdAt: "2026-12-08T16:00:01.000Z", target: "L9", detail: JSON.stringify({ main: "L9", mainName: "Vijay Gupta", aliases: [{ id: "L9", name: "Viajy Gupta" }] }) },
  { action: "dup:keep", createdAt: "2026-12-08T16:00:02.000Z", target: "L9 L7", detail: "{}" } ] } };
var lib2 = new Function("S", "DUP_ACTIONS", "var _aliasCache = null;\n" + body2 + "\nreturn { main: dupMainName };")(S2,
  { "dup:keep": 1, "dup:fix": 1, "dup:reopen": 1, "dup:manage": 1 });
H.ok("a partial merge holds: Mahabir is filed under Mahavir after the site was kept apart from both", lib2.main("Mahabir Traders") === "Mahavir Traders");
H.ok("a rename is not undone by an answer about another pair", lib2.main("Viajy Gupta") === "Vijay Gupta");
S2.data.audit.push({ action: "dup:keep", createdAt: "2026-12-08T17:00:00.000Z", target: "L1 L5", detail: "{}" });
var lib3 = new Function("S", "DUP_ACTIONS", "var _aliasCache = null;\n" + body2 + "\nreturn { main: dupMainName };")(S2,
  { "dup:keep": 1, "dup:fix": 1, "dup:reopen": 1, "dup:manage": 1 });
H.ok("\"different people\" on the pair itself still takes them apart", lib3.main("Mahabir Traders") === "Mahabir Traders");
H.done();
