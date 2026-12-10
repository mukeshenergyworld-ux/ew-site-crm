/* =====================================================================================================
   EW WEBSITE ENQUIRIES - SERVER BLOCK FOR THE COMPANION (Saathi's) APPS SCRIPT  -  WL1  (10 Dec 2026)
   -----------------------------------------------------------------------------------------------------
   HIS WORDS: "build step 5,6,8" - step 5 of the simplification plan: "Website enquiries become CRM leads.
   The website form records the lead in the CRM, not only a WhatsApp message."

   WHAT IT IS. The enquiry form on energyworld.co.in (name, mobile, district, interested in, message) posts
   here BEFORE it opens WhatsApp. Each enquiry is one line in WL_Leads. The owner's CRM reads them (the Brand
   block's owner check) and shows "Website enquiries" on Leads with Make lead / Not a lead.

   GUARDS (anyone on the internet can post to this):
     - a hidden field ("website") that a person never fills: filled = a bot, thanked and dropped;
     - a 10-digit Indian mobile (6-9 first) or nothing is saved;
     - every field cut to size, and a leading = + - @ is made plain text, so a cell can never be a formula;
     - one enquiry per mobile in 10 minutes, and at most 60 an hour from everyone together.
   Nothing here can read the book; the public call only ADDS a line and returns a reference.

   PASTE this AFTER the Brand and Tool blocks. One more line in doPost, after the tk one:
       var _wl = wlTry_(e); if (_wl) return _wl;
   Then Deploy > Manage deployments > pencil > New version > Deploy.
   ===================================================================================================== */
var WL_V = "WL1";
BX_TABS.WL_Leads = ["wid", "at", "name", "mobile", "city", "need", "message", "page", "status", "doneAt", "doneBy", "note"];

function wlClean_(v, n) {
  var s = String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n || 80);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function wlSheet_() {
  var sh = bxSh_("WL_Leads");
  try { sh.getRange("D:D").setNumberFormat("@"); } catch (e) { }
  return sh;
}
function wlPost_(b) {
  if (String(b.website || "").trim()) return { ok: true, ref: "WL-0" };           /* the hidden field: a bot */
  var mob = bxMob_(b.mobile);
  if (!/^[6-9]\d{9}$/.test(mob)) return { ok: false, err: "Please type a 10-digit mobile number." };
  var c = CacheService.getScriptCache();
  if (c.get("wl_m_" + mob)) return { ok: true, ref: c.get("wl_m_" + mob), again: 1 };   /* the same man twice in 10 min: one line */
  var hr = "wl_h_" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyyMMddHH"), cnt = Number(c.get(hr) || 0);
  if (cnt >= 60) return { ok: false, err: "Too many enquiries just now. Please WhatsApp us." };
  c.put(hr, String(cnt + 1), 3700);
  var wid = "WL-" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyMMdd") + "-" + bxRand_(4);
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    wlSheet_();
    bxWrite_("WL_Leads", 0, { wid: wid, at: new Date().toISOString(), name: wlClean_(b.name, 60), mobile: mob, city: wlClean_(b.city, 40),
      need: wlClean_(b.need, 60), message: wlClean_(b.message, 600), page: wlClean_(b.page, 120), status: "New", doneAt: "", doneBy: "", note: "" });
  } finally { lock.releaseLock(); }
  c.put("wl_m_" + mob, wid, 600);
  return { ok: true, ref: wid };
}
function wlAdmin_(b) {
  if (!bxOwner_(b)) return { ok: false, err: "owner sign-in not accepted" };
  var op = String(b.op || "list");
  if (op === "list") {
    var rows = bxRows_("WL_Leads").slice(-400).map(function (r) {
      return { wid: String(r.wid), at: String(r.at), name: String(r.name || ""), mobile: String(r.mobile || "").replace(/\D/g, "").slice(-10),
        city: String(r.city || ""), need: String(r.need || ""), message: String(r.message || ""), page: String(r.page || ""),
        status: String(r.status || "New"), doneAt: String(r.doneAt || ""), doneBy: String(r.doneBy || ""), note: String(r.note || "") };
    });
    return { ok: true, v: WL_V, rows: rows };
  }
  if (op === "mark") {                                     /* Lead made / Not a lead: the line is kept, only its status moves */
    var st = String(b.status || ""); if (["Lead made", "Not a lead", "New"].indexOf(st) < 0) return { ok: false, err: "unknown status" };
    var lock = LockService.getScriptLock(); lock.waitLock(15000);
    try {
      var hit = bxRows_("WL_Leads").filter(function (r) { return String(r.wid) === String(b.wid || ""); })[0];
      if (!hit) return { ok: false, err: "That enquiry is not on the list." };
      hit.status = st; hit.doneAt = new Date().toISOString(); hit.doneBy = wlClean_(b.crmUser, 40); hit.note = wlClean_(b.note, 120);
      bxWrite_("WL_Leads", hit._r, hit);
    } finally { lock.releaseLock(); }
    return { ok: true };
  }
  return { ok: false, err: "unknown op" };
}
function wlTry_(e) {
  var body = null;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || "{}"); } catch (x) { return null; }
  var a = String((body && body.action) || "");
  if (["wlPing", "wlPost", "wlAdmin"].indexOf(a) < 0) return null;
  try {
    if (a === "wlPing") return bxOut_({ ok: true, v: WL_V });
    if (a === "wlPost") return bxOut_(wlPost_(body));
    return bxOut_(wlAdmin_(body));
  } catch (err) {
    return bxOut_({ ok: false, err: String((err && err.message) || err) });
  }
}
