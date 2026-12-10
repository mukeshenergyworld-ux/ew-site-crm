/* 6.9.1103 - his words: "it must be Bathroom and its name, B1 - First Floor {its name if any, say Kids Bathroom}, can rename any
   bathroom" and "if GST add is clicked for a brand ... show list price and amount with GST, then disc %, then discounted amount,
   then total; do not show the GST calculation at the bottom". The real functions, lifted from the shipped source. */
var H = require("./harness.js");
var src = H.read("team");
var names = ["qzRq", "qzRoomsOf", "qzRoomCmp", "qzRoomsDeclared", "qzBathParse", "qzBathName", "qzBathNextN", "qzRoomRename"];
var body = names.map(function (n) { var f = H.fnOf(src, n); if (!f) throw new Error("missing " + n); return f; }).join("\n");
var lib = new Function("qzRqSync", body + "\nreturn { " + names.map(function (n) { return n + ": " + n; }).join(", ") + " };")(function () { });
var p = lib.qzBathParse("B1 - First Floor (Kids Bathroom)");
H.ok("B1 - First Floor (Kids Bathroom) reads as number 1, First Floor, Kids Bathroom", p && p.n === 1 && p.floor === "First Floor" && p.name === "Kids Bathroom");
H.ok("a bathroom with no name has no brackets", lib.qzBathName(2, "Ground Floor", "") === "B2 - Ground Floor");
H.ok("with a name it is in brackets", lib.qzBathName(3, "Second Floor", "Guest") === "B3 - Second Floor (Guest)");
var z = { rooms: ["B1 - Ground Floor", "B2 - First Floor (Kids Bathroom)", "Kitchen"], items: [] };
H.ok("the next free number is 3", lib.qzBathNextN(z) === 3);
z.rooms.push("B10 - Terrace");
var sorted = lib.qzRoomsDeclared(z);
H.ok("B2 before B10, bathrooms before other rooms", sorted.join("|") === "B1 - Ground Floor|B2 - First Floor (Kids Bathroom)|B10 - Terrace|Kitchen");
var z2 = { rooms: ["B1 - Ground Floor"], items: [{ code: "WC", qty: 1, rq: { "B1 - Ground Floor": 1 } }], room: "B1 - Ground Floor" };
lib.qzRoomRename(z2, "B1 - Ground Floor", "B1 - First Floor (Master)");
H.ok("rename moves the room and its pieces", z2.rooms[0] === "B1 - First Floor (Master)" && z2.items[0].rq["B1 - First Floor (Master)"] === 1 && z2.room === "B1 - First Floor (Master)");
var s2 = src.replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("Review: a 'Rates incl. GST' button on every brand row", /data-act="qz-gstin" data-b=/.test(s2));
H.ok("Save keeps it on each line (gstIn) and an edit reads it back", /if \(z\.gstIn && z\.gstIn\[b\]\) o\.gstIn = 1;/.test(s2) && /gstIn: \(function \(\) \{ var m = \{\}; its\.forEach/.test(s2));
H.ok("PDF (6.9.1112): a ticked brand keeps list / dist. price before GST and adds GST + Price; its amount is x 1.18", /price: i\.price, disc: d,/.test(s2) && /gnet: _gi \? Math\.round\(net \* 1\.18\) : 0, total: Math\.round\(\(_gi \? Math\.round\(net \* 1\.18\) : net\) \* i\.qty\)/.test(s2));
H.ok("PDF: one GRAND TOTAL, 'Inclusive of all taxes', no GST line when rates include it", /doc\.text\("GRAND TOTAL", 110, y \+ 0\.6\)/.test(s2) && /"Inclusive of all taxes"/.test(s2));
H.done();
