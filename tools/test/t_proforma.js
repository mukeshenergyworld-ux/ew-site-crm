/* 6.9.1155 - Proforma Invoice: totals, brand GST tick, numbering by financial year, and the PDF draws. */
var fs = require("fs"), path = require("path");
var SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function fn(name) {
  var i = SRC.indexOf("function " + name + "(");
  if (i < 0) throw new Error("no " + name);
  var d = 0, k = SRC.indexOf("{", i);
  for (; k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}") { d--; if (!d) break; } }
  return SRC.slice(i, k + 1);
}
var pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
global.window = global;
global.jspdf = require(path.join(__dirname, "..", "..", "assets/jspdf/jspdf.umd.min.js"));
var audit = [];
var S = { data: { audit: audit } };
var out = null;
var ctx = {
  S: S, PI_VALID_DAYS: 15, PI_LOGOS: [["Huliot", "FIMA", "TOTO", "Grundfos", "Pentair", "GHP"], ["Heliroma", "Geberit", "Oyster", "MEA", "Adani", "INAIR"]],
  dkey: function (s) { return String(s || "").toLowerCase().trim(); },
  ymdLocal: function (d) { return d.toISOString().slice(0, 10); },
  dmy: function (d) { d = String(d).slice(0, 10); return d.slice(8, 10) + "-" + d.slice(5, 7) + "-" + d.slice(0, 4); },
  clientByName: function () { return { address: "Panipat", gstin: "06ABCDE1234F1Z5" }; },
  logosReady: function () { return Promise.resolve(); }, logoFor: function () { return null; },
  picsForQuote: function () { return Promise.resolve([]); }, picMissSay: function () { return ""; },
  firmGstin: function () { return "06AAAAA0000A1Z5"; }, EW_LEAF: "", EW_GHP: "",
  amountWords: function (n) { return String(Math.round(n)); }, toast: function () { },
  ewPayBoxNarrow: function () { return 30; },
  pdfOut: function (doc, fname) { out = { doc: doc, fname: fname }; return Promise.resolve(true); }
};
var _pt = SRC.match(/var PI_TERMS = \{[\s\S]*?\n  \};/)[0];
ctx.PI_TERMS = new Function(_pt + " return PI_TERMS;")();
ctx.itClean = function (L) { return L; }; ctx.pdfSafe = ctx.pdfSafe || String; ctx.itCodeOf = function (l) { return String(l.code || ""); }; ctx.itKnown = function () { return false; }; ctx.itStrip = function (t) { return t; };
ctx.PI_TERM_DAYS = { std: 15, ghp: 30 };
var names = ["piTermsText", "piTermsRows", "piFy", "piRows", "piAll", "piNextNo", "piRate", "piBrandOf", "piCalc", "piValidTill", "piWords", "picFit", "piPdf"];
var body = names.map(fn).join("\n");
var lib = new Function("ctx", "with (ctx) { " + body + " return {" + names.map(function (n) { return n + ":" + n; }).join(",") + "}; }")(ctx);

var p = { id: "PI1", no: "", client: "Asian Handicraft", date: "2026-12-21", gst: { Heliroma: true, Geberit: false }, freight: 1500, pics: false, site: "", ref: "",
  lines: [{ k: "c", brand: "Geberit", code: "458.233.00.3", desc: "Alpha Duofix", qty: 8, mrp: 16414, disc: 10, ch: "15/12/2026/549" },
          { k: "m", brand: "Heliroma", code: "K200020-C", desc: "HR Socket 20", qty: 8, mrp: 120, disc: 50 },
          { k: "b", brand: "", code: "", desc: "Balance due", qty: 1, mrp: 5000, disc: 0 }] };
var C = lib.piCalc(p);
ok(C.groups.length === 3, "three groups: Geberit, Heliroma, Account balance");
ok(C.groups[0].sub === 14773 * 8 && C.groups[0].gst === 0, "Geberit at 10% off, no GST added (not ticked)");
ok(C.groups[1].sub === 480 && C.groups[1].gst === 86, "Heliroma ticked: 480 + 18% = 86");
ok(C.groups[2].bal && C.groups[2].gst === 0, "the balance line never takes GST");
ok(C.total === 118184 + 480 + 86 + 5000 + 1500 + 270, "total = lines + ticked GST + freight with 18%");
ok(lib.piValidTill("2026-12-21") === "2027-01-05", "valid 15 days");
ok(lib.piValidTill("2026-12-21", 30) === "2027-01-20", "6.9.1160: valid days per proforma (30)");
var _g = lib.piTermsRows({ terms: ctx.PI_TERMS.ghp });
ok(_g.length === 8 && _g[2][0] === "Payment Terms" && /Cheques & Drafts/.test(_g[2][1]), "6.9.1160: his heat-pump terms parse to 8 headings, the cheque line stays under Payment Terms");
ok(/100% advance/.test(lib.piTermsText({})) && /15 days/.test(lib.piTermsText({})), "6.9.1160: no terms typed - the standard four");
ok(lib.piNextNo("2026-12-21") === "PI/2026-27/001", "first number of the year");
audit.push({ action: "pi:save", target: "PI/2026-27/001", createdAt: "2026-12-21T10:00:00Z", detail: JSON.stringify({ pi: { id: "A", no: "PI/2026-27/001", client: "X", date: "2026-12-21", lines: [] } }) });
audit.push({ action: "pi:cancel", target: "A", createdAt: "2026-12-21T11:00:00Z", detail: JSON.stringify({ id: "A", no: "PI/2026-27/001" }) });
ok(lib.piNextNo("2026-12-22") === "PI/2026-27/002", "a set-aside number is not given again");
ok(lib.piAll().length === 0, "a set-aside proforma leaves the list");
ok(lib.piNextNo("2027-04-02") === "PI/2027-28/001", "numbering restarts in April");
p.no = "PI/2026-27/002";
lib.piPdf(p).then(function () {
  ok(out && /PI-2026-27-002 Asian Handicraft\.pdf/.test(out.fname), "the PDF is made and named by its number");
  var txt = out.doc.output();
  ok(/NOT A TAX INVOICE/.test(txt), "it says it is not a tax invoice");
  ok(/100% advance/.test(txt) && /As per site requirement/.test(txt), "the terms are printed");
  fs.writeFileSync(path.join(require("os").tmpdir(), "pi_test.pdf"), Buffer.from(out.doc.output("arraybuffer")));
  ok(/Disc %/.test(txt), "with a discount the Disc % column is printed");
  var q = { id: "PI2", no: "PI/2026-27/003", client: "Dr Test", date: "2026-12-21", gst: {}, freight: 0, pics: false, lines: [{ k: "x", brand: "", code: "", desc: "Custom shower panel", qty: 2, mrp: 15000, disc: 0 }] };
  return lib.piPdf(q).then(function () {
    var t2 = out.doc.output();
    ok(!/Disc %/.test(t2) && !/Net rate/.test(t2), "no discount on any line: no Disc % or Net rate column (his rule)");
    ok(/Custom shower panel/.test(t2) && lib.piCalc(q).total === 30000, "an item not in the price list prints at its own rate: 2 x 15,000 = 30,000");
  });
}).then(function () {
  /* 6.9.1163 - a new proforma from the log: find him, or add him as a new client / lead */
  var cS = { data: { clients: [{ name: "Synergy Infra", mobile: "98120 11111", area: "Model Town" }, { name: "Ram Synergy", mobile: "" }, { name: "Vijay Gupta", mobile: "9812022222" }] } };
  var P2 = new Function("S", "esc", fn("pilHits") + fn("pilSugHtml") + " return { hits: pilHits, sug: pilSugHtml };")(cS, function (x) { return String(x); });
  var h1 = P2.hits("syn");
  ok(h1.length === 2 && h1[0].name === "Synergy Infra", "name search: starts-with first, both Synergy cards");
  ok(P2.hits("12022222").length === 1, "a mobile finds him, spaces or not");
  ok(/pil-make" data-n="Synergy Infra"/.test(P2.sug("synergy")) && /pil-newcl/.test(P2.sug("synergy")), "Make PI on each hit; add-new still offered when no name is exact");
  ok(!/pil-newcl/.test(P2.sug("Vijay Gupta")), "an exact name: no add-new button");
  ok(/Nobody on the book/.test(P2.sug("Kohli Builders")) && /pil-newcl" data-n="Kohli Builders"/.test(P2.sug("Kohli Builders")), "not found: says so and offers + Add as a new client / lead");
  var sv = SRC.replace(/\/\*[\s\S]*?\*\//g, " ");
  ok(/back\.modal === "pi"\) \{ toast\([^)]*\); piNewFor\(r\.name \|\| cn\); return; \}/.test(sv) && /S\.clBack = \{ modal: "pi"/.test(sv), "the saved card goes straight into his proforma");
  console.log("\n" + pass + " passed, " + fail + " failed");
  if (fail) process.exit(1);
}).catch(function (e) { console.log("  FAIL  pdf threw " + e.stack); process.exit(1); });
