/* 6.9.1149 - a master account opens on the whole account; internal advance moves are left out of it */
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } };
function fn(name) { const i = SRC.indexOf("function " + name + "("); let d = 0, k = SRC.indexOf("{", i);
  for (; k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}") { d--; if (!d) break; } } return SRC.slice(i, k + 1); }
const BOOK = {
  M: [{ kind: "bf", bal: -249005 }, { kind: "pay", date: "02/10/2026", credit: 120210, ptrs: "By bank transfer" },
      { kind: "pay", date: "06/11/2026", debit: 369215, mv: "S1", ptrs: "Advance moved to S1’s account · ADJ-261106-7968" }],
  S1: [{ kind: "bf", bal: 0 }, { kind: "ch", date: "30/09/2026", debit: 500000 },
       { kind: "pay", date: "06/11/2026", credit: 369215, mv: "M", ptrs: "Advance brought in from M’s account · ADJ-261106-7968" }]
};
const mstStmtRows = new Function("mstSites", "hisabMiniRows", fn("mstStmtRows") + "; return mstStmtRows;")(
  () => ["S1"], n => ({ rows: BOOK[n] }));
const R = mstStmtRows("M");
ok(R.hidden === 2 && !R.ev.some(e => e.r.mv), "the pair inside the family is left out");
ok(R.close === -249005 + 500000 - 120210, "the closing balance is unchanged (" + R.close + ")");
ok(R.ev.every((e, i, a) => i === 0 || Math.abs(e.bal - a[i - 1].bal) < 600000), "no jump of lakhs and back");
BOOK.S1.pop();
const R2 = mstStmtRows("M");
ok(R2.hidden === 0 && R2.ev.some(e => e.r.mv), "half a pair (site taken out) stays in");
ok(/if \(mstSites\(cl\)\.length\) \{\s+\/\* 6\.9\.1149/.test(SRC) && /mstCard\(cl, "top"\)[\s\S]{0,400}_acct[\s\S]{0,200}mstCard\(cl, "rest"\)/.test(SRC), "a master opens on the whole account, his own below");
ok(/function mstStoryHtml\(master\)/.test(SRC), "the whole account has its story line");
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
