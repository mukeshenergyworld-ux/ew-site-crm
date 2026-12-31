  /* ==EW-VEHTYPE:START== */
  /* ===== WHAT IT WENT IN  (31 Dec 2026) =====
     HIS WORDS: "in between challan no and PTRS show vehicle type - tempo/auto/rikshaw/porter/rapido, show in every statement".
     Read from the driver on the delivery; one rule, the same in the CRM, Challan and Payment apps:
       booked by app: Porter, Rapido - from the driver's name. The client took it himself (vehicle SELF): Self.
       then the type on the driver's record (the register, or the driver:type row beside it); "Auto / Tempo", the old single choice, reads
       Tempo unless his name says auto or rikshaw; then the same number plate on another driver's record.
     Not known (no driver on the delivery, or a type of "Other"): blank, never a guess. */
  var EW_VTYPES = ["Tempo", "Auto", "Rikshaw", "Bike", "Chhota Hathi", "Pickup", "Truck", "Tractor-trolley", "Other"], _evC = null;
  function ewVehKey(n) { return String(n || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function ewVehPlate(v) { v = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return /\d{3}/.test(v) && v.length > 5 ? v : ""; }
  function ewVehWord(name, type) {
    var n = ewVehKey(name), t = String(type || "").trim();
    if (/\bporter\b/.test(n)) return "Porter"; if (/\brapido\b/.test(n)) return "Rapido";
    if (/^(tempo|auto|rikshaw)$/i.test(t)) return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
    if (/ri[ck]*sh?[a-z]*w\b|riksha|rickshaw/.test(n)) return "Rikshaw";
    if (/\bauto\b/.test(n)) return "Auto"; if (/\btempo\b/.test(n)) return "Tempo";
    if (/^auto ?\/ ?tempo$/i.test(t)) return "Tempo"; return /^other$/i.test(t) ? "" : t;
  }
  function ewVehMap() {
    var D = S.data || {}, au = D.audit || [], dr = D.drivers || []; if (_evC && _evC.a === au && _evC.n === au.length && _evC.d === dr && _evC.m === dr.length) return _evC;
    var rec = {}, by = {}, plate = {}, first = {};
    au.forEach(function (r) { if (!r || r.action !== "driver:type") return; var d = {}; try { d = JSON.parse(r.detail || "{}") || {}; } catch (e) { return; } var k = ewVehKey(d.name); if (k && (!rec[k] || String(r.createdAt || "") >= rec[k].at)) rec[k] = { at: String(r.createdAt || ""), name: d.name, type: d.vehicleType, veh: d.vehicle }; });
    dr.forEach(function (d) { var k = ewVehKey(d && d.name); if (!k) return; var o = rec[k] || {}; rec[k] = { name: d.name, type: d.vehicleType || o.type, veh: d.vehicle || o.veh }; });
    Object.keys(rec).forEach(function (k) { var w = ewVehWord(rec[k].name, rec[k].type), p = ewVehPlate(rec[k].veh), f = k.split(" ")[0]; by[k] = w; if (w && p && !plate[p]) plate[p] = w; first[f] = first[f] === undefined ? k : ""; });
    return (_evC = { a: au, n: au.length, d: dr, m: dr.length, by: by, plate: plate, first: first });
  }
  function ewVehType(c) {
    if (!c) return ""; var n = ewVehKey(c.driver), v = String(c.vehicle || "").trim(); if (!n && !v) return "";
    if (/^self\b/i.test(v) || /^self\b/.test(n)) return "Self";
    var M = ewVehMap(), w = M.by[n] || ewVehWord(c.driver, ""); if (w) return w;
    if (M.by[n] === undefined && n && M.first[n.split(" ")[0]]) w = M.by[M.first[n.split(" ")[0]]];
    return w || M.plate[ewVehPlate(v)] || "";
  }
  /* ==EW-VEHTYPE:END== */
