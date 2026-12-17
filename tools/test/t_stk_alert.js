/* CRM 6.9.1145 / Challan 1.187.0 / Visit 1.43.0 - HIS WORDS: "challan alert for godown ... if any item's available stock is below", and quotes; his choice: more than the free stock. */
var H = require("./harness.js"), fs = require("fs"), path = require("path");
var R = path.join(__dirname, "..", "..");
var src = { crm: fs.readFileSync(path.join(R, "team/app.src.js"), "utf8"), ch: fs.readFileSync(path.join(R, "challan/index.src.html"), "utf8"), vq: fs.readFileSync(path.join(R, "visit/index.src.html"), "utf8") };
function fnIn(js, n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); }
["stkShortOf", "stkShortOk"].forEach(function (n) { H.ok(n + " is byte-identical in the three apps", fnIn(src.crm, n) === fnIn(src.ch, n) && fnIn(src.crm, n) === fnIn(src.vq, n)); });
var asked = [], answer = true;
var F = new Function("STOCK_LOADED", "chStkMap", "window", fnIn(src.crm, "stkShortOf") + fnIn(src.crm, "stkShortOk") + " return { of: stkShortOf, ok: stkShortOk };")(
  true, function () { return { A: { free: 12, onhand: 15 }, B: { free: 100, onhand: 100 }, C: { free: -3, onhand: 0 } }; },
  { confirm: function (m) { asked.push(m); return answer; } });
var lines = [{ code: "A", desc: "HR Elbow 20", qty: 15 }, { code: "A", desc: "HR Elbow 20", qty: 5 }, { code: "B", desc: "Pipe", qty: 50 }, { code: "C", desc: "Clamp", qty: 2 }, { code: "Z", desc: "Never counted", qty: 9 }];
var L = F.of(lines, "");
H.ok("two lines of one product are added; only the ones over free are named", L.map(function (x) { return x.code + ":" + x.want + "/" + x.free; }).join() === "A:20/12,C:2/0");
H.ok("a product never counted is not judged", !L.some(function (x) { return x.code === "Z"; }));
var holder = {};
H.ok("he says yes: Save goes on", F.ok(lines, "challan", holder, "") === true && asked.length === 1 && /only 12 free/.test(asked[0]) && /Check with the godown/.test(asked[0]));
H.ok("the same list again is not asked twice", F.ok(lines, "challan", holder, "") === true && asked.length === 1);
answer = false;
H.ok("he says no: Save stops", F.ok([{ code: "A", desc: "x", qty: 30 }], "quote", {}, "") === false && /Save the quote anyway/.test(asked[1]));
H.ok("enough stock: no question at all", F.ok([{ code: "B", qty: 5 }], "challan", {}, "") === true && asked.length === 2);
H.ok("CRM challan and quote Save ask", /stkShortOk\(lines, "challan", S\.ch/.test(src.crm) && /stkShortOk\(z\.items, "quote", z, ""\)/.test(src.crm));
H.ok("Challan app Save asks", /stkShortOk\(lines, "challan", z, /.test(src.ch));
H.ok("Visit & Quote Save asks", /stkShortOk\(z\.items, "quote", z, ""\)/.test(src.vq));
H.ok("CRM: Polish on the top bar for the owner", /roleIs\("admin"\) \? '<a class="btn sm ghost" href="https:\/\/claude\.ai\/artifact\/RfU9PTYyVPZsdvfm5RS7Q5"/.test(src.crm));
H.done();
