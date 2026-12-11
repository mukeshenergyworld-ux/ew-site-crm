/* CRM 6.9.1121 / Challan 1.181.0 - partner incentive inside the discount limit. Real functions, both apps. */
var H = require("./harness.js");
var rates;
var names = ["incZeroBrand", "incRuleCap", "incNewClient", "incGiveOver", "incOverSay"];
["team", "challan"].forEach(function (app) {
  rates = { architect: 4, pmc: 2, plumber: 5 };
  var F = H.lift(app, names, {
    incKey: function (s) { return String(s == null ? "" : s).toUpperCase().replace(/[^A-Z0-9]/g, ""); },
    clientByName: function (n) { return n === "New Client" ? { createdAt: "2026-12-12T10:00:00Z" } : { createdAt: "2026-05-01T10:00:00Z" }; },
    localDay: function (v) { return String(v || "").slice(0, 10); },
    xpTb: function () { return { HELIROMA: { inT: 1, upto: 55 }, DRAINCHAMBERS: { inT: 1, upto: 0 }, TOTO: { sep: [[45, 0.5]] } }; },
    xpKey: function (b) { return String(b).toUpperCase().replace(/[^A-Z0-9]/g, ""); },
    incBasicF: function () { return 1 / 1.18; },
    incRate: function (cl, b, role) { return rates[role] || 0; }
  }, ["INC_RULE_FROM", "INC_NEWCL_FROM", "INC_PLUMB_MAX"]);
  H.ok(app + ": plumber capped at 5% from 15 Dec, untouched before", F.incRuleCap(7, "Heliroma", "plumber", "2026-12-15") === 5 && F.incRuleCap(7, "Heliroma", "plumber", "2026-12-14") === 7);
  H.ok(app + ": nobody earns on Accessory / Drain Chambers / Net Price Items from 15 Dec", F.incRuleCap(3, "Drain Chambers", "plumber", "2026-12-20") === 0 && F.incRuleCap(3, "Accessory", "architect", "2026-12-20") === 0 && F.incRuleCap(3, "Net Price Items", "pmc", "2026-12-20") === 0);
  H.ok(app + ": the executive is never capped here (his slab decides)", F.incRuleCap(3, "Drain Chambers", "exec", "2026-12-20") === 3);
  H.ok(app + ": a client registered from 11 Dec is new", F.incNewClient("New Client") && !F.incNewClient("Old Client"));
  var c = { customerName: "Old Client", createdAt: "2026-12-16T09:00:00Z" };
  var lines = [{ brand: "Heliroma", disc: 55, amt: 10000 }, { brand: "Heliroma", disc: 50, amt: 5000 }, { brand: "TOTO", disc: 45, amt: 9000 }];
  var ov = F.incGiveOver(c, lines, [{ role: "architect", name: "A" }]);
  /* on the value before GST: 55 + 4 x 0.45 = 56.8 > 55 ; 50 + 4 x 0.5 = 52 within */
  H.ok(app + ": architect 4% on Heliroma at 55% goes over (56.8%); at 50% stays within; TOTO not checked", ov.length === 1 && ov[0].disc === 55 && Math.abs(ov[0].give - 56.8) < 0.01 && ov[0].lim === 55);
  /* HIS EXAMPLE: Rs 100 before GST sold at Rs 50, 5% each to plumber, architect, builder = Rs 42.50 = 57.5% off */
  rates = { architect: 5, builder: 5, plumber: 5 };
  var ex = F.incGiveOver(c, [{ brand: "Heliroma", disc: 50, amt: 59 }], [{ role: "plumber", name: "P" }, { role: "architect", name: "A" }, { role: "builder", name: "B" }]);
  H.ok(app + ": his example - 50% off + 5% x 3 = 57.5%, over 55%: red", ex.length === 1 && Math.abs(ex[0].give - 57.5) < 0.001);
  H.ok(app + ": the plumber's share counts too (50% + plumber 5% x 0.5 = 52.5%, within)", F.incGiveOver(c, [{ brand: "Heliroma", disc: 50, amt: 59 }], [{ role: "plumber", name: "P" }]).length === 0 && F.incGiveOver(c, [{ brand: "Heliroma", disc: 53, amt: 59 }], [{ role: "plumber", name: "P" }]).length === 1);
  rates = { architect: 4, pmc: 2, plumber: 5 };
  H.ok(app + ": deliveries before 15 Dec are not checked", F.incGiveOver({ customerName: "Old Client", createdAt: "2026-12-14T09:00:00Z" }, lines, [{ role: "architect", name: "A" }]).length === 0);
  H.ok(app + ": the red line reads brand, total and limit", F.incOverSay(ov) === "Heliroma 56.8% (limit 55%)");
});
var t = H.read("team"), ch = H.read("challan");
names.concat(["incRate"]).forEach(function (n) { H.ok("the CRM and the Challan app carry the same " + n, H.fnOf(t, n) === H.fnOf(ch, n)); });
H.ok("CRM: over the limit blocks Finalise unless the owner writes why", /if \(!roleIs\("admin"\)\) \{ toast\("Over the discount limit/.test(t) && /action: "hisab:overOk"/.test(t));
H.ok("Challan: over the limit needs the reason", /hWhy\.length < 3\) \{ toast\("Over the discount limit/.test(ch));
H.ok("both: Finalise starts with incTickDefault (his choice, else nobody for a new client)", /incTickDefault\(cl, m\.role/.test(t) && /incTickDefault\(c\.customerName, m\.role/.test(ch) && /return st !== null \? st : !incNewClient\(client\)/.test(t));
H.done();
