/* CRM 6.9.1259 - the remarks sent for billing reach accounts on every billing screen, whole, before and after the bill. */
var H = require("./harness.js");
var LONG = "PO 4512, split in two bills, first one only for the pipes, second for the fittings and freight, call before sending";
var note = "Bill to: Test Traders - 06AAAAA0000A1ZZ\nDelivery: Driver One · HR00A0000 · freight 500\n" + LONG;
var row = function (id, n, to, on, at) { return { action: "bill:ask", target: id, actor: "Owner", createdAt: at || "2027-01-02T05:00:00Z", detail: JSON.stringify({ on: on, note: n, billTo: to }) }; };
var ctx = { S: { data: { challans: [{ id: "A", challanNo: "684", customerName: "Test Client" }], audit: [row("A", note, "Test Traders - 06AAAAA0000A1ZZ", 1), row("OLD", "Bill to Maa, PO 9", "", 1), row("NONE", "Bill to: X\nDelivery: no driver on the challan", "X", 1), row("OFF", "", "", 0)] } },
  esc: function (s) { return String(s == null ? "" : s); }, dmy: function (s) { return s; }, localDay: function (s) { return String(s).slice(0, 10); }, _bmkKey: "", _bmkMap: null,
  canBill: function () { return true; }, canHisabRole: function () { return true; }, clientByName: function () { return {}; }, challanCount: function () { return { lines: 1, units: 1 }; }, billPick: function (c, p, cur) { return "[PICK " + cur + "]"; }, billDrvHtml: function () { return ""; } };
var F = H.lift("team", ["billAskMap", "billAskOf", "billMarkMap", "billMarkWhen", "billMarkWho", "billRemark", "billRemarkBox", "billMarkLine", "billAskBox", "modalBill", "miniBillCell"], ctx);
var c = ctx.S.data.challans[0];
H.eq("the remarks alone, whole", F.billRemark(c).text, LONG);
H.eq("a note typed before 6.9.1052 is kept whole", F.billRemark({ id: "OLD" }).text, "Bill to Maa, PO 9");
H.ok("nothing typed, or taken back: no empty box", F.billRemark({ id: "NONE" }) === null && F.billRemark({ id: "OFF" }) === null && F.billRemarkBox({ id: "NONE" }) === "");
var bx = F.billAskBox(F.billAskOf(c), c);
H.ok("waiting: name, delivery, then the remarks once", /Bill to: Test Traders/.test(bx) && bx.split(LONG).length === 2 && /Remarks: PO 4512/.test(bx));
H.ok("the + bill sheet shows the remarks and picks the name sent", F.modalBill("A").indexOf(LONG) > 0 && /\[PICK Test Traders/.test(F.modalBill("A")));
var cell = function (b) { return F.miniBillCell({ kind: "ch", id: "A", bill: b }); };
H.ok("HISAB, billed: the remarks whole, not cut", cell({ no: "405", at: "02/01/2027", to: "Test Traders", by: "Man", st: "Billed" }).indexOf("Remarks: " + LONG) > 0);
H.ok("HISAB, sent by an executive: the remarks too", cell({ st: "Sent for billing" }).indexOf(LONG) > 0);
H.ok("HISAB, with accounts: the remarks too", cell({ st: "" }).indexOf("Remarks: " + LONG) > 0);
c.billNo = "405";
H.ok("billed: the sheet, the Billed tab and Billed lately still carry them", F.billMarkLine(c).indexOf(LONG) > 0 && F.modalBill("A").indexOf(LONG) > 0);
ctx.canBill = function () { return false; };
H.ok("someone who does not bill never sees them on the row", cell({ no: "405", st: "Billed" }).indexOf("PO 4512") < 0);
H.done();
