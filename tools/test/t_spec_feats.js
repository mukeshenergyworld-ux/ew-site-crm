/* 6.9.1111 - Oyster's features print as bullets, not one "Note" cell. Real qxSpecAnnex, real jsPDF. */
var H = require("./harness");
var fs = require("fs");
var src = H.read("team");
var jsPDF = require("../../assets/jspdf/jspdf.umd.min.js").jsPDF;
var names = ["qxSpecAnnex", "specLines", "specLinesFor", "fitCell"];
var body = names.map(function (n) { return H.fnOf(src, n); }).join("\n");
var make = new Function("pdfSafe", "descLines", "prodByCode", "totoTechLineKeys", body + "\nreturn qxSpecAnnex;");
var ann = make(function (s) { return String(s).replace(/[^\x20-\x7e]/g, function (c) { return ({ "°": " deg", "±": "+/-", "”": "\"" })[c] || ""; }); },
  function (d) { return { title: String(d || "").split("\n")[0] }; }, function () { return null; }, function () { return []; });
var C = { DEEP: [11, 59, 54], GREY: [100, 116, 139], INK: [15, 23, 42] };
var F = null;
var doc = new jsPDF({ unit: "mm", format: "a4" });
F = function (st) { doc.setFont("helvetica", st || "normal"); };
var feat = "Acrylic Bathtub | Hydro Massage Jets - 4 | 20 Slim Jets | 1.5 HP Whirlpool Motor for Hydro Massage | 300W Motor for Air Massage | Water Filler with thermostatic | Bathtub with pop-up hand shower | Designer Headrest x 2 | Chromotherapy Light with micro air jets | Water Shortage Protection";
var ag = "Offers multiple water outlets: head shower, hand shower, faucet, and body jet | Temperature adjustable from 25-45°C with precise control within ±1°C | Powered by 12V DC overheat protection | Touch control for effortless operation";
ann(doc, F, [
  { code: "OY-DREAMWAVE-WH", desc: "OYSTER Dreamwave {1920x1550x680 mm} Finish: White", brand: "OYSTER", specs: feat },
  { code: "OY-AGUAAI3WAY-CH", desc: "OYSTER Agua AI 3 Way - Thermostatic digital diverter Finish: Chrome", brand: "OYSTER", specs: ag },
  { code: "OY-AGUAAI3WAY-MB", desc: "OYSTER Agua AI 3 Way - Thermostatic digital diverter Finish: Matte Black", brand: "OYSTER", specs: ag },
  { code: "TLG04310B2", desc: "GA Wall-mounted faucet", brand: "TOTO", specs: "Material: Brass | Flow: 5 L/min" }
], 14, 196, C);
var raw = doc.output();
H.ok("a features box for OYSTER (bullets, not a Note cell)", /OYSTER  \\267  FEATURES|OYSTER  .  FEATURES/.test(raw) || /FEATURES\)/.test(raw));
H.ok("no 'Note' label printed for the Oyster list", !/\(Note\)/.test(raw));
H.ok("finishes of one model share a box", /OY-AGUAAI3WAY-CH \+1 finishes/.test(raw));
H.ok("labelled specs (TOTO) still go to the table path", /TOTO/.test(raw) && /Brass/.test(raw));
H.ok("every feature line printed", /Water Shortage Protection/.test(raw) && /Hydro Massage Jets - 4/.test(raw));
if (process.env.FEAT_PDF) fs.writeFileSync(process.env.FEAT_PDF, Buffer.from(doc.output("arraybuffer")));
H.done();
