/* 6.9.1112 - plan steps 5, 6, 8: website enquiries, statement QR, who did what. Real functions, stubbed book. */
var H = require("./harness");
var fs = require("fs"), path = require("path");
var now = new Date(), iso = function (dAgo) { return new Date(now.getTime() - dAgo * 864e5).toISOString(); };
var S = { user: "Mukesh Verma", tab: "leads", data: {
  team: [{ name: "Mukesh Verma", role: "admin" }, { name: "Vivek Verma", role: "admin,sales" }, { name: "Gautam", role: "accounts" }, { name: "ZZ Test", role: "sales" }],
  challans: [{ createdAt: iso(1), createdBy: "Mukesh Verma", approvedBy: "Mukesh Verma", approvedAt: iso(1) }, { createdAt: iso(2), createdBy: "Vivek Verma" }, { createdAt: iso(10), createdBy: "Gautam" }],
  quotes: [{ createdAt: iso(3), createdBy: "Vivek Verma" }],
  audit: [{ createdAt: iso(1), actor: "Mukesh Verma", action: "cmp:open" }, { createdAt: iso(1), actor: "Gautam", action: "nav:use" }, { createdAt: iso(2), actor: "Mukesh Verma", action: "bill:set" }],
  clients: [{ name: "Ramesh - Sec 11", mobile: "9812083516" }] } };
var stubs = { S: S, roleIs: function (r) { return r === "admin"; }, dkey: function (s) { return String(s || "").trim().toLowerCase(); },
  rolesOn: function (v) { return String(v || "").toLowerCase().split(/[^a-z]+/).filter(Boolean); }, esc: function (s) { return String(s == null ? "" : s); },
  TAB_LABEL: {}, dmy: function (v) { return v; }, isCancelled: function () { return false; }, CO_GAS: "x", fetch: function () { return Promise.reject(new Error("offline")); },
  keepScroll: false, renderBg: function () { } };
var A = H.lift("team", ["wdwKind", "wdwWeek", "whoDidCard", "mobHits", "wlNew", "viewWebLeads", "wlLoad", "wlCall"], stubs, ["WDW_SKIP", "_wlq", "_wlqBusy", "_wlqErr"]);
var wk = A.wdwWeek(iso(7), now.toISOString());
H.eq("who did what: Mukesh's week counts his challan, its pass, the complaint and the bill (not nav:use)", wk["mukesh verma"].n, 4);
H.eq("Vivek: a challan and a quote", wk["vivek verma"].n, 2);
H.ok("Gautam's 10-day-old challan and his screen counts are not this week", !wk["gautam"]);
var card = A.whoDidCard();
H.ok("card: a share line and the aim", /% of all entries are yours/.test(card) && /under 40%/.test(card));
H.ok("card: Gautam in orange with nothing entered, and his accounts guide", /Gautam[\s\S]*nothing entered/.test(card) && /handover-accounts\.html/.test(card));
H.ok("card: test users are left out", !/ZZ Test/.test(card));
H.ok("card: Vivek's admin guide link", /Vivek Verma[\s\S]*handover-admin\.html/.test(card));
/* website enquiries */
var html = A.viewWebLeads();
H.ok("enquiries: loading or error shown before the server answers", /Website enquiries/.test(html));
var src = H.read("team");
H.ok("enquiries tab on the Leads hub for the owner, with the New count", /tabs\.push\(\["web", "Website enquiries"/.test(src) && /sub === "web" \? viewWebLeads\(\)/.test(src));
H.ok("Make lead opens New lead with the enquiry in its notes", /notes: "Website enquiry " \+ _ww\.wid/.test(src));
/* statement QR */
var hp = H.fnOf(src, "hisabPdf");
H.ok("statement: the complaint-page QR in the banner, with the words beside it", /complaint\/\?from=statement/.test(hp) && /Warranty or a complaint\?/.test(hp) && /pdfQr\(doc, _qu/.test(hp));
/* the server block */
var gs = fs.readFileSync(path.join(H.ROOT, "tools/server/wl_companion.gs"), "utf8");
var rowsW = [], cache = {};
var GS = new Function("ctx", "with (ctx) { " + gs + "\n return { wlPost_: wlPost_, wlClean_: wlClean_, wlTry_: wlTry_ }; }")({
  BX_TABS: {}, bxSh_: function () { return { getRange: function () { return { setNumberFormat: function () { } }; } }; },
  bxWrite_: function (n, r, o) { rowsW.push(o); }, bxMob_: function (v) { return String(v || "").replace(/\D/g, "").slice(-10); },
  bxRand_: function () { return "abcd"; }, bxOut_: function (o) { return o; }, bxOwner_: function () { return false; }, bxRows_: function () { return []; },
  CacheService: { getScriptCache: function () { return { get: function (k) { return cache[k] || null; }, put: function (k, v) { cache[k] = v; } }; } },
  LockService: { getScriptLock: function () { return { waitLock: function () { }, releaseLock: function () { } }; } },
  Utilities: { formatDate: function () { return "2612101"; } } });
var r1 = GS.wlPost_({ name: "=HYPERLINK(1)", mobile: "+91 98120 83516", city: "Panipat", need: "Hot water", message: "3 bathrooms", page: "/" });
H.ok("server: a good enquiry is saved with a reference", r1.ok && /^WL-/.test(r1.ref) && rowsW.length === 1);
H.ok("server: a formula in a field is made plain text", rowsW[0].name.charAt(0) === "'");
H.ok("server: the mobile is the last 10 digits", rowsW[0].mobile === "9812083516");
var r2 = GS.wlPost_({ name: "x", mobile: "9812083516" });
H.ok("server: the same mobile again within 10 minutes is one line", r2.ok && r2.again && rowsW.length === 1);
H.ok("server: a bad mobile is refused", !GS.wlPost_({ mobile: "12345" }).ok);
H.ok("server: the hidden field filled (a bot) is thanked and dropped", GS.wlPost_({ website: "x", mobile: "9999999999" }).ok && rowsW.length === 1);
H.ok("server: owner list refused without the owner's sign-in", GS.wlTry_({ postData: { contents: JSON.stringify({ action: "wlAdmin", op: "list" }) } }).ok === false);
/* 6.9.1112 - quote: a GST-ticked brand gives the GST + PRICE column; list and dist. price stay before GST */
var qs = H.fnOf(src, "quotePdf0").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("quote: list and dist. price no longer have GST baked in", /price: i\.price, disc: d,/.test(qs) && /net: net, gnet: _gi \? Math\.round\(net \* 1\.18\) : 0/.test(qs));
H.ok("quote: GST mode headers LIST PRICE / DIST % / DIST. PRICE / GST + PRICE / TOTAL AMOUNT", /_h2\("LIST", "PRICE"/.test(qs) && /_h2\("GST \+", "PRICE", X\.gp\)/.test(qs) && /_h2\("TOTAL", "AMOUNT"/.test(qs));
H.ok("quote (6.9.1113): a brand not ticked prints GST Incl. in that column", /doc\.text\(_oldQ \? "\+ GST" : "GST Incl\.", X\.gp, mid/.test(qs));
H.ok("quote: room copies keep the GST-in total", /total: Math\.round\(\(r\.gnet \|\| r\.net\) \* n\)/.test(qs));
H.ok("quote: no rooms + GST brand among several = one band per brand", /GST 18% added" : \(_oldQ \? "   -   GST extra" : "   -   prices incl\. GST"\)/.test(qs) && /brandBand: 1/.test(qs));
H.ok("quote: summary shows each group's value before GST, GST, total", /x\.gst = x\.amt - x\.mrp;/.test(qs) && /"DIST\. VALUE"/.test(qs));
/* 6.9.1114 - TOTO / Oyster / FIMA warn when not ticked GST extra */
var gx = H.lift("team", ["gstExtraBrand"], {});
H.ok("GST-extra brands: TOTO, Oyster Lifestyle, FIMA Carlo Frattini warn; Jaquar does not", gx.gstExtraBrand("TOTO") && gx.gstExtraBrand("Oyster Lifestyle") && gx.gstExtraBrand("fima") && !gx.gstExtraBrand("Jaquar") && !gx.gstExtraBrand(""));
H.ok("builder shows the amber warning and the PDF toasts it", /_gw = !_gi && gstExtraBrand\(b\)/.test(src) && /not ticked GST extra - this quote shows their prices as GST Incl\./.test(src));
/* 6.9.1115 - the review line under the builder table follows the same GST rule as the PDF */
H.ok("review line: 18% only on the ticked brands, others named GST Incl., grand total incl. all taxes", /if \(_gb\[i\.brand\]\) \{ _gOn \+= /.test(src) && /Grand total incl\. all taxes ' \+ money\(tt\.net \+ _gOn\)/.test(src));
/* 6.9.1116 - no brand ticked: the quote is inclusive of all taxes */
H.ok("no tick: GRAND TOTAL - Inclusive of all taxes (no more { GST as Actual })", /doc\.text\(_oldQ \? "\{ GST as Actual \}" : "Inclusive of all taxes", 110, y \+ 5\.4\);/.test(qs));
H.ok("no tick: PRICES & GST term says inclusive; Show 18% GST keeps 'charged additionally'", /\(!anyGin && \(showGst \|\| _oldQ\)\)\) return tx;/.test(qs) && /if \(!anyGin\) return "PRICES & GST - All prices are inclusive of GST/.test(qs));
/* 6.9.1117 - hisab: GST extra ticked per challan + brand, nothing moves by itself; old quotes keep their wording */
var gxA = [];
var GX = H.lift("team", ["gstxCk", "gstxMap", "gstxPreOn", "gstxOn", "chGstx"], {
  S: { data: { audit: gxA } },
  pricedLines: function (c) { return [{ brand: "TOTO", amt: 10000 }, { brand: "Jaquar", amt: 5000 }, { brand: "Labour", amt: 700, job: true }]; }
}, ["_gxCache", "_gxN"]);
var ch1 = { id: "CH1", customerName: "X" };
H.ok("hisab: nothing ticked - no GST added to any challan (old hisab unchanged)", GX.chGstx(ch1) === 0);
gxA.push({ action: "hisab:gstx", createdAt: "2026-12-10T10:00:00Z", detail: JSON.stringify({ chId: "CH1", brand: "TOTO", on: 1 }) });
H.ok("hisab: TOTO ticked on CH1 - 18% of TOTO lines only (1,800), not Jaquar, not labour", GX.chGstx(ch1) === 1800);
H.ok("hisab: another challan of the same client is untouched", GX.chGstx({ id: "CH2", customerName: "X" }) === 0);
gxA.push({ action: "hisab:gstx", createdAt: "2026-12-10T11:00:00Z", detail: JSON.stringify({ chId: "CH1", brand: "TOTO", on: 0 }) });
H.ok("hisab: untick (latest row wins) - back to 0", GX.chGstx(ch1) === 0);
H.ok("challanNet carries the ticked GST", /\) \+ chGstx\(c\);   \/\* 6\.9\.1117/.test(src));
H.ok("old quote (before 10 Dec): SUB-TOTAL { GST as Actual } and '+ GST' kept", /_oldQ = !!q\.createdAt && String\(q\.createdAt\)\.slice\(0, 10\) < "2026-12-10"/.test(src) && /_oldQ \? "SUB-TOTAL" : "GRAND TOTAL"/.test(src) && /_oldQ \? "\+ GST" : "GST Incl\."/.test(src));
/* 6.9.1119 / Challan 1.180.0 - a client preset counts from its moment; a delivery tick wins; the Challan app agrees */
var gyA = [{ action: "hisab:gstxPreset", createdAt: "2026-12-10T12:00:00Z", detail: JSON.stringify({ client: "Ram Builders", brand: "TOTO", on: 1, at: "2026-12-10T12:00:00Z" }) }];
var lines = function () { return [{ brand: "TOTO", amt: 10000 }, { brand: "Jaquar", amt: 5000 }]; };
["team", "challan"].forEach(function (app) {
  var GY = H.lift(app, ["gstxCk", "gstxMap", "gstxPreOn", "gstxOn", "chGstx"], { S: { data: { audit: gyA } }, pricedLines: lines }, ["_gxCache", "_gxN"]);
  var old = { id: "O1", customerName: "Ram Builders", createdAt: "2026-12-09T10:00:00Z" }, nw = { id: "N1", customerName: "ram builders ", createdAt: "2026-12-11T10:00:00Z" };
  H.ok(app + ": preset - a delivery made BEFORE it is untouched", GY.chGstx(old) === 0);
  H.ok(app + ": preset - a delivery made after it starts GST extra on TOTO only", GY.chGstx(nw) === 1800);
  gyA.push({ action: "hisab:gstx", createdAt: "2026-12-11T11:00:00Z", detail: JSON.stringify({ chId: "N1", brand: "TOTO", on: 0 }) });
  H.ok(app + ": a tick on the delivery wins over the preset", GY.chGstx(nw) === 0);
  gyA.pop();
});
var chs = H.read("challan");
H.ok("Challan app: finalise shows the GST extra tick and the value carries it", /data-act="hsb-gstx"/.test(chs) && /return net \+ freight \+ chGstx\(c\);/.test(chs) && /return v \+ chGstx\(c\);/.test(chs));
H.ok("CRM Discounts: GST extra row per brand, written only with Save", /class="gstxp"/.test(src) && /_gxPend\.forEach\(function \(p\) \{ try \{ gstxPresetSave/.test(src));
H.done();
