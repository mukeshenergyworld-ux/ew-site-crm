/* 6.9.1148 - HISAB money lines in plain words; the Prompt Polisher in every app (owner's device only) */
const fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..", "..");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } };
const SRC = fs.readFileSync(path.join(R, "team/app.src.js"), "utf8");
function fn(name) {
  const i = SRC.indexOf("function " + name + "(");
  let d = 0, k = SRC.indexOf("{", i);
  for (; k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}") { d--; if (!d) break; } }
  return SRC.slice(i, k + 1);
}
const money = n => "\u20B9" + Math.round(Math.abs(n)).toLocaleString("en-IN");
const payWords = new Function("money", fn("payWords") + "; return payWords;")(money);
let w = payWords({ mode: "Adjustment", ref: "ADJ-261106-7968", notes: "Advance moved to Sachin Bansal (ADJ-261106-7968) - on finalising 02/11/2026/370" }, "refund", -369215);
ok(/^Advance moved to Sachin Bansal\u2019s account · used on challan 02\/11\/2026\/370 · ADJ-261106-7968$/.test(w.ptrs) && w.type === "Moved to another account", "a moved advance says where it went, not Refund");
w = payWords({ mode: "Adjustment", ref: "ADJ-261106-7968", notes: "From National Hardware - Sandeep Gupta's advance (ADJ-261106-7968) - on finalising 02/11/2026/370" }, "in", 369215);
ok(/^Advance brought in from National Hardware - Sandeep Gupta\u2019s account/.test(w.ptrs) && w.type === "Brought in from another account", "and on the other side, where it came from");
w = payWords({ mode: "Bank transfer", notes: "Part of \u20B91,20,210 from X on 02/10/2026 (MR-261002-9721), oldest dues first" }, "in", 120210);
ok(w.ptrs === "By bank transfer · receipt MR-261002-9721" && w.type === "Payment received", "a whole payment is not called 'out of' itself");
w = payWords({ mode: "Cash", notes: "Part of \u20B92,00,000 from X on 02/10/2026 (MR-1), oldest dues first" }, "in", 50000);
ok(/part of \u20B92,00,000 received 02\/10\/2026 \(MR-1\)/.test(w.ptrs), "a real part says part of the whole");
ok(payWords({ mode: "Cash" }, "refund", -500).type === "Refund paid", "a real refund is a refund");
ok(/balWordsHtml\(r\.bal\)/.test(SRC) && /advance<\/div>/.test(fn("balWordsHtml")), "the running balance says advance, not a minus");
ok(/hisabStoryHtml\(m\)/.test(SRC), "the account opens with its story");
ok(/localStorage\.setItem\("ew_polish_owner", roleIs\("admin"\)/.test(SRC), "the CRM marks the owner's device");
const blk = s => { const m = s.match(/<!-- EW-POLISH:BEGIN[\s\S]*?<!-- EW-POLISH:END -->/); return m ? m[0] : null; };
const first = blk(fs.readFileSync(path.join(R, "challan/index.src.html"), "utf8"));
["challan/index.src.html", "collect/index.src.html", "visit/index.src.html", "service/index.src.html", "social/index.src.html",
 "console/index.html", "tooltrack/index.html", "saathi/index.html", "brand/index.html", "help/index.html"].forEach(f => {
  ok(blk(fs.readFileSync(path.join(R, f), "utf8")) === first, f + ": the same Polisher block");
});
["challan", "collect", "visit", "service", "social"].forEach(a => ok(/ew_polish_owner/.test(fs.readFileSync(path.join(R, a, "index.html"), "utf8")), a + ": shipped build carries it"));
ok(/ew_polish_owner/.test(fs.readFileSync(path.join(R, "apps/index.html"), "utf8")), "the apps page has the Polisher tile for the owner");
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
