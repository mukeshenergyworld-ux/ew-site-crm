/* CRM 6.9.1236 - HIS WORDS: "in between challan no and PTRS show vehicle type - tempo/auto/rikshaw/porter/rapido, show in every statement" */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), rd = function (p) { return fs.readFileSync(path.join(__dirname, "..", "..", p), "utf8"); };
var cut = function (t) { return t.slice(t.indexOf("/* ==EW-VEHTYPE:START== */"), t.indexOf("/* ==EW-VEHTYPE:END== */")); };
var js = rd("team/app.src.js"), ch = rd("challan/index.src.html"), pa = rd("collect/index.src.html"), B = cut(js);
H.ok("the same rule in three apps", B.length > 2000 && cut(ch) === B && cut(pa) === B && cut(rd("tools/shared/ew-vehtype.js")) === B);
var T = function (n, t, v) { return { action: "driver:type", createdAt: "2026-10-01", detail: JSON.stringify({ name: n, vehicleType: t, vehicle: v || "" }) }; };
var S = { data: { audit: [T("Aman Singh", "Other", "HR67E1111"), T("Bala", "Auto / Tempo", "HR67D2222"), T("Chand Rishskaw", "Pickup", ""), T("Deep Auto", "Auto / Tempo", ""), T("PORTER", "Bike", ""), T("Esha Tempo", "Auto / Tempo", "HR67E7987"), T("Gopi", "Rikshaw", "")],
  drivers: [{ name: "ESHA", vehicle: "HR 67-E7987" }, { name: "RAPIDO" }, { name: "Hari", vehicleType: "Auto" }] } };
var f = new Function("S", B + "return ewVehType")(S), g = function (d, v) { return f({ driver: d, vehicle: v }); };
H.ok("Porter and Rapido by name, whatever type was saved", g("PORTER") === "Porter" && g("Rapido") === "Rapido");
H.ok("the old Auto / Tempo reads Tempo, or Auto when his name says so", g("Bala") === "Tempo" && g("Deep Auto") === "Auto");
H.ok("rikshaw by his name, and by the new choice", g("Chand Rishskaw") === "Rikshaw" && g("Gopi") === "Rikshaw");
H.ok("the register's own type wins", g("hari") === "Auto");
H.ok("no type of his own, the same plate on another record", g("ESHA", "HR67E7987") === "Tempo" && g("Someone", "HR67 E7987") === "Tempo");
H.ok("SELF is Self; first name alone finds him", g("", "SELF") === "Self" && g("Bala Ram") === "Tempo");
H.ok("not known is blank, never a guess", g("Aman Singh", "HR67E1111") === "" && g("", "") === "" && g("New Man", "HR10A9999") === "");
H.ok("in the PDF between Challan No and PTRS", /doc\.text\("VEHICLE", xV \+ 1, y\)/.test(js) && /xV = cX\[2\] - 4/.test(js));
var X = new Function("XL", js.slice(js.indexOf("  function xlVehicle("), js.indexOf("  function hisabMiniXlsx(")) + "return xlVehicle")({ HEAD: 1 });
var row = ["d", "no", "p"], pay = ["a", "b", "c"], o = [["Date", "Challan No", "PTRS"], row, [], ["note"], pay]; row._veh = "Tempo"; pay._pay = 1; var w = X(o, [1, 2, 3]);
H.ok("in both spreadsheets, third column; notes and bank details not moved", o[0][2].v === "Vehicle" && row.join() === "d,no,Tempo,p" && pay.length === 3 && o[3].length === 1 && w.join() === "1,2,12,3" && (js.match(/xlVehicle\(out, \[/g) || []).length === 2);
H.ok("Payment app statement and the combined one too", /ewVehType\(c\)/.test(pa) && /\['VEHICLE', 0\]/.test(js));
H.done();
