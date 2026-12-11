/* CRM 6.9.1124 - brands outside the target pay a flat 0.25% from 15 Dec 2026, whatever the discount; Stellar nothing. */
var H = require("./harness.js");
var SEED = { HELIROMA: { inT: 1, upto: 55 }, TOTO: { sep: [[45, 0.5], [50, 0.25]] }, FIMA: { sep: [[45, 0.5], [50, 0.25]] },
  OYSTER: { sep: [[32, 0.5], [37, 0.25]] }, GEBERIT: { sep: [[32, 0.5], [37, 0.25]] }, ADANI: { flat: 0.25 }, STELLAR: {}, IONCARE: {} };
function mk(audit) {
  return H.lift("team", ["xpTb", "xpSepFlat", "xpLine"], { S: { data: { audit: audit || [] } }, XP_TB_SEED: SEED },
    ["XP_SEP_FLAT_FROM", "XP_SEP_FLAT", "XP_SEP_FLAT_BRANDS", "_xpFlatC"]);
}
var A = mk([]), R = { grace: 2 };
var before = A.xpTb("2026-12-14"), after = A.xpTb("2026-12-15");
H.ok("before 15 Dec: TOTO keeps its discount bands", before.TOTO.sep && before.TOTO.sep.length === 2);
H.ok("from 15 Dec: TOTO, FIMA, Oyster, Geberit, Adani, IonCare flat 0.25%",
  ["TOTO", "FIMA", "OYSTER", "GEBERIT", "ADANI", "IONCARE"].every(function (k) { return after[k] && after[k].flat === 0.25; }));
H.ok("Stellar pays nothing", !after.STELLAR.flat && !(after.STELLAR.sep || []).length);
H.ok("target brands untouched", after.HELIROMA.inT === 1 && after.HELIROMA.upto === 55);
H.ok("TOTO at 60% discount pays 0.25% after 15 Dec (was nothing)", Math.abs(A.xpLine(R, after, "TOTO", 60, 10000).sep - 25) < 1e-6 && A.xpLine(R, before, "TOTO", 60, 10000).sep === 0);
H.ok("TOTO at 40% pays 0.25% after 15 Dec (was 0.5%)", Math.abs(A.xpLine(R, after, "TOTO", 40, 10000).sep - 25) < 1e-6 && Math.abs(A.xpLine(R, before, "TOTO", 40, 10000).sep - 50) < 1e-6);
H.ok("IonCare pays 0.25% after 15 Dec", Math.abs(A.xpLine(R, after, "IONCARE", 20, 10000).sep - 25) < 1e-6);
H.ok("the seed itself is not changed", SEED.TOTO.sep.length === 2 && !SEED.IONCARE.flat);
var own = { from: "2026-12-20", rows: { TOTO: { sep: [[40, 1]] }, HELIROMA: { inT: 1, upto: 55 } } };
var B = mk([{ action: "xtb:set", detail: JSON.stringify(own), createdAt: "2026-12-16T10:00:00Z" }]);
H.ok("his own card saved from a date on or after 15 Dec is used as it is", B.xpTb("2026-12-21").TOTO.sep[0][1] === 1);
var old = { from: "2026-12-01", rows: { TOTO: { sep: [[45, 0.5]] }, IONCARE: {} } };
var C = mk([{ action: "xtb:set", detail: JSON.stringify(old), createdAt: "2026-12-06T10:00:00Z" }]);
H.ok("a card saved from before 15 Dec gets the flat rule from 15 Dec", C.xpTb("2026-12-16").TOTO.flat === 0.25 && C.xpTb("2026-12-10").TOTO.sep.length === 1);
H.done();
