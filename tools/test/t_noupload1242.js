/* 6.9.1242 - nobody is asked to upload bills or GST files; the sales bills on Billing come from the Tally feed. */
var fs = require("fs"), path = require("path"), RAW = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8"), src = RAW.replace(/\/\*[\s\S]*?\*\//g, " "), pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
function fn(name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
ok(!/is not uploaded<\/h2>|not uploaded<\/h2>|stk2bDue/.test(src), "no sign-in reminder to upload");
ok(!/Upload bills \/ register|Upload Tally bills|Upload Sales Register|id="sr_file"/.test(src), "no upload button for bills, registers or GST files");
ok((src.match(/data-act="stock-import"/g) || []).length === 1 && /adm \? '<div[^\n]*data-act="stock-import"/.test(fn("viewTally")), "one hand entry left, for the owner only");
ok(!/GSTR-2B/.test(fn("viewTally")) && !/billFilesCard\(\)/.test(fn("viewTally")), "the Tally screen does not speak of GSTR-2B or the purchase PDFs");
var S = { tf: { d: { at: "z", sales: [{ id: "1", d: "2026-12-10", s: "Alpha", g: "06aa", n: "GST/2026-27/380", t: 500 }, { id: "2", d: "2026-12-11", s: "Beta", n: "GST/2026-27/381", t: 700 }] } },
  data: { audit: [{ action: "sales:reg", createdAt: "1", detail: JSON.stringify({ file: "old", bills: [{ n: "380", d: "2026-12-10", a: 499, p: "Alpha" }, { n: "100", d: "2026-08-10", a: 9, p: "Old" }] }) }] } };
var bills = new Function("S", "tfSales", fn("stkNoNorm") + fn("tfNo") + fn("srBills") + " return srBills();")(S, function (d) { return d.sales.map(function (b) { return { b: b, ch: b.id === "2" ? [{ id: "c9" }] : [] }; }); });
ok(bills.length === 3, "a bill in both the old upload and Tally is one bill");
ok(bills[1].a === 500 && bills[1].p === "Alpha" && bills[1].g === "06AA" && bills[1]._file === "Tally", "and Tally's figure is the one used");
ok(bills[2]._on.length === 1 && bills[1]._on.length === 0, "a bill already on a challan is known as such, however its number was written");
ok(bills[0].n === "100", "older uploads stay");
console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
