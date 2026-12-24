/* CRM 6.9.1181 / Collect 1.92.0 - HIS WORDS: "show payment bifurcation narration / remarks everywhere ... here it seems only 410000 payment received, fix this for all and for old entries also". */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "..", "..");
function lib(p) { var raw = fs.readFileSync(path.join(R, p), "utf8"), js = raw.replace(/\/\*[\s\S]*?\*\//g, " ");
  return { raw: raw, js: js, fn: function (n) { var i = js.indexOf("function " + n + "("), d = 0, k = js.indexOf("{", i); if (i < 0) throw new Error(n); for (; k < js.length; k++) { if (js[k] === "{") d++; else if (js[k] === "}") { d--; if (!d) break; } } return js.slice(i, k + 1); } }; }
var T = lib("team/app.src.js"), C = lib("collect/index.src.html");
var N = "Part of ₹4,54,106 from All Sites on 02/12/2026 (MR-261202-9530), oldest dues first";
var P = [{ id: "a", client: "Site One", amount: 410868, mode: "Bank transfer", ref: "HK", notes: N }, { id: "b", client: "Site Two", amount: 43238, mode: "Bank transfer", ref: "HK", notes: N + " — for November bills" },
  { id: "c", client: "X", amount: 500, mode: "Cash", notes: "cash at showroom" }, { id: "d", client: "X", amount: 5000, mode: "Cash", notes: "Entered in the collection app · Photo: https://x/y.jpg" }, { id: "e", client: "X", amount: 100, mode: "Cheque", ref: "445120", notes: "By cheque" },
  { id: "f", client: "X", amount: 900, mode: "UPI", notes: "Advance — against Huliot" }, { id: "g", client: "Z", amount: 700, mode: "UPI", notes: "Part of ₹700 from Z on 01/12/2026 (MR-261201-0001), oldest dues first" }];
var base = { S: { data: { payments: P, audit: [] } }, isCancelled: function () { return false; }, payAmt: function (p) { return Number(p.amount) || 0; }, money: function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); } };
var L = ["mrIndex", "paySplit", "paySplitTxt", "payRemark", "payNarr"];
function build(l, x, ctx) { return new Function("ctx", "with (ctx) { var MR_RE = " + /var MR_RE = (\/.*\/);/.exec(l.raw)[1] + "; var _mrC = null, _mrN = ''; " + L.concat(x).map(l.fn).join("\n") + " return {" + L.concat(x).map(function (n) { return n + ":" + n; }).join(",") + "}; }")(ctx || base); }
var A = build(T, ["payWords"]), K = build(C, []);
var t = A.payWords(P[0], "in", 410868).ptrs;
H.ok("the line names the whole amount and both sites: " + t, t === "By bank transfer · HK · part of ₹4,54,106 received 02/12/2026 (MR-261202-9530) - Site One - ₹4,10,868 & Site Two - ₹43,238");
H.ok("this account's own share comes first", /\) - Site Two - ₹43,238 & Site One/.test(A.paySplitTxt(P[1])));
H.ok("a remark typed on it is kept", /^HK · for November bills · part of/.test(A.payNarr(P[1])));
H.ok("a plain remark shows; the app's own words, the photo link and 'By cheque' do not", A.payNarr(P[2]) === "cash at showroom" && A.payNarr(P[3]) === "" && A.payNarr(P[4]) === "445120" && A.payNarr(P[5]) === "against Huliot");
H.ok("a payment that went whole to one account is a receipt number, not a split", A.payNarr(P[6]) === "receipt MR-261201-0001");
H.ok("Collect says the same, word for word", P.every(function (p) { return K.payNarr(p) === A.payNarr(p); }) && L.every(function (n) { return T.fn(n) === C.fn(n); }));
var b2 = Object.assign({}, base, { S: { data: { payments: [P[0]], audit: [{ action: "mst:pay", recId: "MR-261202-9530", detail: JSON.stringify({ parts: [{ client: "Site One", id: "a", amt: 410868 }, { client: "Site Two", id: "b", amt: 43238 }] }) }] } } });
H.ok("a login without the other site's rows reads the split from the record", /Site Two - ₹43,238/.test(build(T, [], b2).payNarr(P[0])));
var b3 = Object.assign({}, base, { S: { data: { payments: [P[0]], audit: [] } } });
H.ok("and with neither, says the rest went elsewhere", /& other accounts - ₹43,238/.test(build(T, [], b3).payNarr(P[0])));
/* the statement's table, real jsPDF */
global.window = global; global.self = global; global.jspdf = require(path.join(R, "assets/jspdf/jspdf.umd.min.js"));
var doc = new (global.jspdf.jsPDF)({ unit: "mm", format: "a4", orientation: "landscape" });
var draw = new Function("ctx", "with (ctx) { " + /var MINI_HEAD = .*;/.exec(T.js)[0] + /var MINI_MONEY = .*;/.exec(T.js)[0] + T.fn("pdfSafe") + T.fn("drawAccountTable") + " return drawAccountTable; }")({ miniRcptWord: String, pendWord: function () { return ""; } });
var RS = function (n) { return "Rs." + Math.round(n).toLocaleString("en-IN"); };
var rows = [{ kind: "ch", date: "21/11/2026", no: "21/11/2026/433", ptrs: "24 items + freight · a long site name that never fitted in this column before", type: "Supply", book: "", debit: 113359, bal: 454107 },
  { kind: "pay", date: "02/12/2026", no: "", ptrs: t, type: "Payment received", book: "", credit: 410868, bal: 43239 }, { kind: "ch", date: "14/12/2026", no: "14/12/2026/545", ptrs: "18 items + freight", type: "Supply", book: "", debit: 25868, bal: 69107 }];
var y = draw(doc, { rows: rows }, { L: 14, R: 283, y: 30, F: function (w) { doc.setFont("helvetica", w); }, RS: RS, RSs: RS, limit: 190, cX: [14, 34, 71, 115, 140, 156, 175, 208, 235, 262, 264] });
var out = doc.output().replace(/\) Tj[\s\S]*?\(/g, " ").replace(/\s+/g, " ");
H.ok("statement PDF prints both shares and the whole", /Site One - Rs\.4,10,868/.test(out) && /Site Two - Rs\.43,238/.test(out) && /4,54,106/.test(out));
H.ok("the rows below move down for it", y > 30 + 6.4 + 3 * 4.8 + 3);
if (process.env.NARR) fs.writeFileSync(process.env.NARR, Buffer.from(doc.output("arraybuffer")));
H.done();
