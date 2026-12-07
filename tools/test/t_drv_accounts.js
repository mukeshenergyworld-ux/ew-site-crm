/* CRM 6.9.1101 - "give full control of driver management also to accounts gautam" */
var H = require("./harness.js");
var role = "accounts";
var L = H.lift("team", ["cxOwn", "canManageDrivers"], { roleIs: function (r) { return r === role; }, roleAny: function (l) { return l.indexOf(role) >= 0; } });
H.ok("accounts cancels a driver payout himself", L.cxOwn("driverpay") === true);
H.ok("accounts still asks for anything else (a challan)", L.cxOwn("challans") === false);
role = "godown"; H.ok("the godown asks, as before", L.cxOwn("driverpay") === false);
role = "admin"; H.ok("the owner, everywhere", L.cxOwn("challans") && L.cxOwn("driverpay"));
var s = H.read("team"), f = function (n) { return H.fnOf(s, n).replace(/\/\*[\s\S]*?\*\//g, " "); };
H.ok("the cancel sheet, cancel, bring back and the PIN step all use cxOwn", /var own = cxOwn\(tab\)/.test(f("modalCancelRec")) && /if \(!cxOwn\(_cxt\)\)/.test(s) && /if \(!cxOwn\(_cut\)\)/.test(s) && /_bp\.tab === "driverpay" && sRole\.indexOf\("accounts"\)/.test(s));
H.ok("a vehicle typed at billing goes on the driver's register from accounts too", /if \(canManageDrivers\(\) && _bveh && _bveh !== "SELF" && bch\.driver\)/.test(s));
H.done();
