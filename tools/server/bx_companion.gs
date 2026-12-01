/* =====================================================================================================
   EW BRAND FOLLOWUP - SERVER BLOCK FOR THE COMPANION (Saathi's) APPS SCRIPT  -  BX1  (17 Nov 2026)
   -----------------------------------------------------------------------------------------------------
   WHAT IT IS. The server for the Brand Followup app (mukeshenergyworld-ux.github.io/ew-site-crm/brand/).
   A brand executive signs in here with his mobile + PIN and gets ONLY the sites the owner put him on.
   He never talks to the CRM's server. Everything he can see was sent here by the owner's CRM
   ("Send to brand app") - per man, his sites, nothing else.

   WHERE ITS DATA LIVES. Its own spreadsheet "EW Brand Followup" (made by bxSetup), not the main book:
     BX_People  id, name, mobile, brand, company, city, active, pinHash, salt, updatedAt
     BX_Book    bxId, json, at            (his sites, as the CRM sent them)
     BX_Fu      fid, at, bxId, bxName, client, brand, status, remark, next, fileName, fileUrl
     BX_Log     at, who, what, detail     (sign-ins, opens, refusals)
   Quote files go to the Drive folder "EW Brand Quotes", private to the owner's Google account.

   SAFETY. PINs are kept only as a salted SHA-256; five wrong PINs lock that mobile for 10 minutes.
   A sign-in lasts 6 hours. Every request re-checks that he is still active, so Block works at once.
   A follow-up is refused for a client he is not on. The owner's calls (sync / pin / pull) are
   checked against the CRM's own sign-in (teamAuth) and must be an admin.

   SET-UP (once) - see the paste steps.
   ===================================================================================================== */
var BX_V = "BX7";   /* BX7 (1 Dec 2026) - HIS WORDS: "for brand executives, make provision to make quote on behalf of Energy World, will show their name also in quote as brand executive, will show only related brand items to brand executives". His choices: discount up to the brand's max (above it waits for his approval); the brand executive sends the PDF himself. BX_Cat holds each brand's price list as the CRM sends it (code, name, MRP, unit, the max discount); bxQuote: "cat" gives him HIS brand's list only, "save" prices every line again HERE from that list (the phone's prices are never trusted), numbers it BQ/<brand>/<yymmdd>/<n>, and marks it ready or waiting; "pdf" files the PDF in EW Brand Quotes and writes it as a follow-up, so it reaches the CRM by the usual pull. The owner's "quotes" / "qdecide" read and decide them. */
/* before: */   /* BX6 - BX6 (27 Nov 2026) - HIS WORDS: "plumber and architect name also to avoid duplicate entry, type initial name or initial phone no will show drop down to select ... add new if not there, option to attach quotation by brand executive, if any site won he can mark won and type model no which won or can mark any quote won, can also enter payment details, finalized at what amount, GST extra or included, payment received details advance received, part payment received, cash, upi or cheque". bxPartners: search Energy World's plumbers and architects by name, code or the first digits of the mobile - the answer is name, code, town, never a number. A new one typed with a mobile already on the book is turned into that partner. bxSave: Won carries {models, quote, amount, gst, pays[]}. */
/* before: */   /* BX5 (26 Nov 2026) - HIS WORDS: "executive can enter new site which is in their followup not in ours list, to avoid duplicate make provision to check by entering phone no initially, site added by brand executives will auto add to our CRM if brand executive search client by entering phone no and found its there in our record, show him he is our client for which brand and quoted for which brand, do not show any quote or any download option... he can only view site assigned to him or sites added by him". bxCheck: the mobile first, nothing else; the CRM now sends, per mobile fingerprint, the client name, code, area and the BRAND NAMES won and quoted (never a value, never a quote). A mobile already with Energy World goes on his list at once (linked); a new one goes on his list at once too and the owner's CRM adds it as a lead by itself. A site added by him shows in his list until the owner says Not taken. 60 checks an hour per man, every check logged. */   /* BX4 (17 Nov 2026) - the owner check is made BEFORE the lock, read-only ops take no lock, and the book's fingerprints are kept over as many cells as they need. MEASURED: one owner call sat 177 s inside the lock waiting on the CRM server's teamAuth, and every call after it failed "Lock timeout"; the fingerprints were 2,400+ keys, more than one cell holds, so the cut JSON would not read. */
var BX_CRM_URL = "https://script.google.com/macros/s/AKfycbzVkPHWyPq-w8RFD_HdG0vCjmrfQvEUpcq_hhF9eDGa0ZbZ3rIx7N37an2DQRGmsxPK/exec";
var BX_TABS = {
  BX_People: ["id", "name", "mobile", "brand", "company", "city", "active", "pinHash", "salt", "updatedAt"],
  BX_Book:   ["bxId", "json", "at"],
  BX_Fu:     ["fid", "at", "bxId", "bxName", "client", "brand", "status", "remark", "next", "fileName", "fileUrl", "won"],   /* BX6 - won: JSON {models, quote, amount, gst, pays} */
  BX_Log:    ["at", "who", "what", "detail"],
  /* BX3 - sites a brand executive adds himself; the CRM pulls them, the owner decides */
  BX_Leads:  ["lid", "at", "bxId", "bxName", "brand", "client", "mobile", "city", "area", "address", "type", "stage", "architect", "plumber", "remark", "dup", "dupWhat", "status", "note", "decidedAt", "archCode", "archMob", "plumCode", "plumMob"],   /* BX6 - the partner picked (code) or a new one with his mobile */
  /* BX3 - the CRM's book, as fingerprints only: never a name or a number in the clear */
  BX_Dup:    ["json", "at"],
  /* BX6 - Energy World's plumbers and architects {n, c, t, r, m}, sent by the CRM; searched here, the mobile never leaves */
  BX_Partners: ["json", "at"],
  /* BX7 - each brand's price list from the CRM: {items:[{c,d,p,u}], max}, as many rows as it needs */
  BX_Cat: ["brand", "json", "at"],
  /* BX7 - quotes a brand executive made on behalf of Energy World */
  BX_Quotes: ["qid", "at", "bxId", "bxName", "brand", "client", "qno", "json", "net", "status", "decidedAt", "decidedBy", "note", "fid"]
};
var BX_STATUS = ["Ongoing", "Won", "Lost", "Not required"];
var BX_FILE_MAX = 6 * 1024 * 1024;
var BX_FILE_TYPES = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/* ---------- the one line doPost needs:  var _bx = bxTry_(e); if (_bx) return _bx;  ---------- */
function bxTry_(e) {
  var body = null;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || "{}"); } catch (x) { return null; }
  var a = String((body && body.action) || "");
  if (["bxPing", "bxLogin", "bxBook", "bxSave", "bxAdmin", "bxAddSite", "bxCheck", "bxPartners", "bxQuote"].indexOf(a) < 0) return null;
  var lock = LockService.getScriptLock();
  try {
    if (a === "bxAdmin") {   /* BX4 - who he is is asked first, outside the lock */
      if (!bxOwner_(body)) { bxLog_(body.crmUser, "admin refused", String(body.op || "")); return bxOut_({ ok: false, err: "owner sign-in not accepted" }); }
      body._owned = 1;
      if (["sync", "pin", "leadset", "qdecide"].indexOf(String(body.op || "")) >= 0) lock.waitLock(20000);
    }
    if (a === "bxSave" || a === "bxAddSite" || (a === "bxQuote" && String(body.op || "") !== "cat")) lock.waitLock(20000);
    if (a === "bxPing") return bxOut_({ ok: true, v: BX_V });
    if (a === "bxLogin") return bxOut_(bxLogin_(body));
    if (a === "bxBook") return bxOut_(bxBook_(body));
    if (a === "bxSave") return bxOut_(bxSave_(body));
    if (a === "bxAddSite") return bxOut_(bxAddSite_(body));
    if (a === "bxCheck") return bxOut_(bxCheck_(body));   /* BX5 */
    if (a === "bxPartners") return bxOut_(bxPartners_(body));   /* BX6 */
    if (a === "bxQuote") return bxOut_(bxQuote_(body));   /* BX7 */
    return bxOut_(bxAdmin_(body));
  } catch (err) {
    return bxOut_({ ok: false, err: "server: " + String((err && err.message) || err).slice(0, 200) });
  } finally { try { lock.releaseLock(); } catch (x2) { } }
}

/* ---------- set-up: run once from the editor ---------- */
function bxSetup() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty("BX_SHEET_ID"), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create("EW Brand Followup"); props.setProperty("BX_SHEET_ID", ss.getId()); }
  Object.keys(BX_TABS).forEach(function (n) {
    var sh = ss.getSheetByName(n) || ss.insertSheet(n), h = BX_TABS[n];
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight("bold"); sh.setFrozenRows(1);
  });
  var s1 = ss.getSheetByName("Sheet1"); if (s1 && ss.getSheets().length > 1) ss.deleteSheet(s1);
  ss.getSheetByName("BX_People").getRange("C:C").setNumberFormat("@");
  bxFolder_();
  return "ready: " + ss.getUrl();
}

/* ---------- plumbing ---------- */
function bxOut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function bxSs_() {
  var id = PropertiesService.getScriptProperties().getProperty("BX_SHEET_ID");
  if (!id) throw new Error("run bxSetup once in the editor");
  return SpreadsheetApp.openById(id);
}
function bxSh_(n) {
  var ss = bxSs_(), sh = ss.getSheetByName(n);
  if (sh && BX_TABS[n] && sh.getLastColumn() < BX_TABS[n].length) sh.getRange(1, 1, 1, BX_TABS[n].length).setValues([BX_TABS[n]]).setFontWeight("bold");   /* BX6 - a column added later gets its heading */
  if (!sh && BX_TABS[n]) { sh = ss.insertSheet(n); sh.getRange(1, 1, 1, BX_TABS[n].length).setValues([BX_TABS[n]]).setFontWeight("bold"); sh.setFrozenRows(1); if (n === "BX_Leads") sh.getRange("G:G").setNumberFormat("@"); }   /* BX3 - a tab added later makes itself */
  return sh;
}
function bxRows_(n) {
  var sh = bxSh_(n), v = sh.getDataRange().getValues(); if (v.length < 2) return [];
  var h = v[0];
  return v.slice(1).map(function (r, i) { var o = { _r: i + 2 }; h.forEach(function (k, j) { o[k] = r[j] instanceof Date ? r[j].toISOString() : r[j]; }); return o; });
}
function bxWrite_(n, rowNo, obj) {
  var sh = bxSh_(n), h = BX_TABS[n], line = h.map(function (k) { return obj[k] == null ? "" : obj[k]; });
  if (rowNo) sh.getRange(rowNo, 1, 1, h.length).setValues([line]); else sh.appendRow(line);
}
function bxLog_(who, what, detail) { try { bxSh_("BX_Log").appendRow([new Date().toISOString(), String(who || ""), String(what || ""), String(detail || "").slice(0, 400)]); } catch (e) { } }
function bxHash_(pin, salt) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(salt) + ":" + String(pin).trim(), Utilities.Charset.UTF_8);
  return raw.map(function (b) { b = (b + 256) % 256; return (b < 16 ? "0" : "") + b.toString(16); }).join("");
}
function bxRand_(n) { var a = "abcdefghjkmnpqrstuvwxyz23456789ABCDEFGHJKLMNPQRSTUVWXYZ", s = ""; for (var i = 0; i < n; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
function bxMob_(v) { return String(v == null ? "" : v).replace(/\D/g, "").slice(-10); }
function bxFolder_() {
  var it = DriveApp.getFoldersByName("EW Brand Quotes");
  return it.hasNext() ? it.next() : DriveApp.createFolder("EW Brand Quotes");
}

/* ---------- the brand executive ---------- */
function bxLogin_(b) {
  var mob = bxMob_(b.mobile), pin = String(b.pin || "").trim(), cache = CacheService.getScriptCache(), lk = "bx_lock_" + mob;
  if (mob.length !== 10 || !/^\d{4,6}$/.test(pin)) return { ok: false, err: "Mobile (10 digits) and PIN (4 to 6 digits)." };
  if (Number(cache.get(lk) || 0) >= 5) { bxLog_(mob, "locked", ""); return { ok: false, err: "Too many wrong tries. Wait 10 minutes." }; }
  var p = bxRows_("BX_People").filter(function (x) { return bxMob_(x.mobile) === mob; })[0];
  var ok = !!(p && String(p.active).toUpperCase() === "Y" && p.pinHash && p.salt && bxHash_(pin, p.salt) === String(p.pinHash));
  if (!ok) {
    cache.put(lk, String(Number(cache.get(lk) || 0) + 1), 600);
    bxLog_(mob, "login refused", p ? (String(p.active).toUpperCase() !== "Y" ? "not active" : (!p.pinHash ? "no PIN set" : "wrong PIN")) : "unknown mobile");
    if (p && String(p.active).toUpperCase() === "Y" && !p.pinHash) return { ok: false, err: "Your PIN is not set yet. Ask Energy World." };
    return { ok: false, err: "Mobile or PIN not right." };
  }
  cache.remove(lk);
  var tok = bxRand_(40);
  cache.put("bx_tok_" + tok, String(p.id), 21600);
  bxLog_(p.name, "login", mob);
  return { ok: true, tok: tok, me: bxMe_(p) };
}
function bxMe_(p) { return { id: String(p.id), name: String(p.name), mobile: bxMob_(p.mobile), brand: String(p.brand || ""), company: String(p.company || ""), city: String(p.city || "") }; }
function bxWho_(b) {   /* the signed-in man, re-read now: Block works on the next tap */
  var tok = String(b.tok || ""); if (!/^[A-Za-z0-9]{40}$/.test(tok)) return null;
  var id = CacheService.getScriptCache().get("bx_tok_" + tok); if (!id) return null;
  var p = bxRows_("BX_People").filter(function (x) { return String(x.id) === id; })[0];
  if (!p || String(p.active).toUpperCase() !== "Y") { CacheService.getScriptCache().remove("bx_tok_" + tok); return null; }
  return p;
}
function bxSites_(id) {
  var r = bxRows_("BX_Book").filter(function (x) { return String(x.bxId) === String(id); })[0];
  if (!r) return [];
  try { return JSON.parse(r.json || "[]") || []; } catch (e) { return []; }
}
/* BX5 - his list: what the owner gave him, and every site he added himself that the owner has not turned down */
function bxMySites_(p, ix0) {
  var book = bxSites_(p.id), have = {};
  book.forEach(function (x) { have[bxNameKey_(x.client)] = 1; });
  var ix = null;
  bxRows_("BX_Leads").forEach(function (x) {
    if (String(x.bxId) !== String(p.id) || String(x.status || "new") === "rejected") return;
    var k = bxNameKey_(x.client); if (!k || have[k]) return; have[k] = 1;
    if (!ix) ix = ix0 || bxDupIx_();
    var hit = bxIxHit_(ix, bxMob_(x.mobile));
    book.push({ client: String(x.client), code: hit ? hit.c : "", area: String(x.area || (hit && hit.a) || ""), city: String(x.city || ""), stage: String(x.stage || ""),
      brand: String(x.brand || p.brand || ""), kind: hit ? hit.kind : "Lead", ew: hit ? "" : "Added by you", quotes: 0, lastQuote: "",
      won: hit ? hit.w : [], quoted: hit ? hit.q : [], architect: x.architect ? { name: String(x.architect), code: String(x.archCode || ""), town: "" } : null,   /* BX6 - with his code when picked */
      plumber: x.plumber ? { name: String(x.plumber), code: String(x.plumCode || ""), town: "" } : null, exec: { name: "", mobile: "" }, mine: 1 });
  });
  return book;
}
/* BX5 - what the CRM sent for one mobile: old CRMs sent "CL" / "LD", 6.9.1064 sends {k, n, c, a, w, q} */
function bxIxHit_(ix, mob) {
  if (!mob || mob.length !== 10) return null;
  var v = ix.m[bxFp_("m", mob)]; if (!v) return null;
  if (typeof v === "string") return { kind: v === "CL" ? "Client" : "Lead", n: "", c: "", a: "", w: [], q: [] };
  return { kind: v.k === "CL" ? "Client" : "Lead", n: String(v.n || ""), c: String(v.c || ""), a: String(v.a || ""), w: Array.isArray(v.w) ? v.w : [], q: Array.isArray(v.q) ? v.q : [] };
}
/* BX5 - the mobile first. Says only: yours already / with Energy World (who, which brands bought, which quoted) / sent by a brand executive / new */
function bxCheck_(b) {
  var p = bxWho_(b); if (!p) return { ok: false, err: "signed out", out: 1 };
  var mob = bxMob_(b.mobile); if (mob.length !== 10) return { ok: false, err: "The client's 10-digit mobile." };
  var cache = CacheService.getScriptCache(), ck = "bx_chk_" + p.id + "_" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyyMMddHH"), n = Number(cache.get(ck) || 0);
  if (n >= 60) { bxLog_(p.name, "check refused", "over 60 an hour"); return { ok: false, err: "Too many checks this hour. Try after some time." }; }
  cache.put(ck, String(n + 1), 3700);
  var ix = bxDupIx_(), hit = bxIxHit_(ix, mob), mine = bxMySites_(p, ix);
  var own = bxRows_("BX_Leads").filter(function (x) { return bxMob_(x.mobile) === mob && String(x.status || "new") !== "rejected"; });
  var ownMe = own.filter(function (x) { return String(x.bxId) === String(p.id); })[0];
  var out = { ok: true, mobile: mob, found: "" };
  if (hit) {
    var onMine = hit.n && mine.some(function (x) { return bxNameKey_(x.client) === bxNameKey_(hit.n); });
    out.found = onMine || ownMe ? "yours" : "ew";
    out.ew = { kind: hit.kind, name: hit.n, code: hit.c, area: hit.a, won: hit.w, quoted: hit.q };
  } else if (ownMe) { out.found = "yours"; out.ew = { kind: "", name: String(ownMe.client), code: "", area: String(ownMe.area || ""), won: [], quoted: [] }; }
  else if (own.length) {
    var same = own.some(function (x) { return String(x.brand || "").toUpperCase() === String(p.brand || "").toUpperCase(); });
    out.found = "sent"; out.sameBrand = same; out.name = String(own[0].client);
  }
  bxLog_(p.name, "check", mob.slice(0, 2) + "******" + mob.slice(-2) + " " + (out.found || "new"));
  return out;
}
function bxBook_(b) {
  var p = bxWho_(b); if (!p) return { ok: false, err: "signed out", out: 1 };
  var fus = bxRows_("BX_Fu").filter(function (x) { return String(x.bxId) === String(p.id); }).slice(-400).reverse()
    .map(function (x) { return { fid: x.fid, at: x.at, client: x.client, brand: x.brand, status: x.status, remark: x.remark, next: x.next, fileName: x.fileName, hasFile: !!x.fileUrl, won: bxWonRead_(x.won) }; });   /* his own file name, never its link; BX6 - won */
  var adds = bxRows_("BX_Leads").filter(function (x) { return String(x.bxId) === String(p.id); }).slice(-200).reverse()
    .map(function (x) { return { lid: x.lid, at: x.at, client: x.client, city: x.city, area: x.area, stage: x.stage, dup: x.dup, status: x.status || "new", note: x.note }; });   /* BX3 */
  bxLog_(p.name, "open", "");
  var qs = bxRows_("BX_Quotes").filter(function (x) { return String(x.bxId) === String(p.id); }).slice(-200).reverse().map(bxQuoteOut_);   /* BX7 */
  return { ok: true, me: bxMe_(p), sites: bxMySites_(p), fus: fus, adds: adds, quotes: qs, v: BX_V };   /* BX5 - and his own adds */
}
function bxSave_(b) {
  var p = bxWho_(b); if (!p) return { ok: false, err: "signed out", out: 1 };
  var f = b.fu || {}, client = String(f.client || "").trim(), status = String(f.status || ""), remark = String(f.remark || "").trim().slice(0, 1000);
  var site = bxMySites_(p).filter(function (s) { return String(s.client).trim().toLowerCase() === client.toLowerCase(); })[0];   /* BX5 - his own adds too */
  if (!site) { bxLog_(p.name, "save refused", "not his site: " + client); return { ok: false, err: "This site is not given to you." }; }
  if (BX_STATUS.indexOf(status) < 0) return { ok: false, err: "Pick Ongoing, Won, Lost or Not required." };
  if (!remark) return { ok: false, err: "Write a remark." };
  var next = String(f.next || "").slice(0, 10); if (next && !/^\d{4}-\d{2}-\d{2}$/.test(next)) next = "";
  var won = "";
  if (status === "Won") { var wv = bxWonCheck_(f.won, p, client); if (wv.err) return { ok: false, err: wv.err }; won = wv.json; }   /* BX6 */
  var fileName = "", fileUrl = "";
  if (b.file && b.file.b64) {
    var type = String(b.file.type || ""), ext = BX_FILE_TYPES[type];
    if (!ext) return { ok: false, err: "Attach a PDF or a photo (JPG / PNG)." };
    var bytes = Utilities.base64Decode(String(b.file.b64));
    if (bytes.length > BX_FILE_MAX) return { ok: false, err: "The file is over 6 MB." };
    fileName = (site.brand || p.brand) + "_" + client.replace(/[^A-Za-z0-9]+/g, "_").slice(0, 40) + "_" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyyMMdd_HHmm") + "." + ext;
    var file = bxFolder_().createFile(Utilities.newBlob(bytes, type, fileName));
    file.setDescription("Brand Followup - " + p.name + " (" + p.company + ") - " + client);
    fileUrl = file.getUrl();   /* private: the owner's account opens it */
  }
  var row = { fid: "BF-" + Date.now() + "-" + bxRand_(5), at: new Date().toISOString(), bxId: String(p.id), bxName: String(p.name),
    client: site.client, brand: String(site.brand || p.brand || ""), status: status, remark: remark, next: next, fileName: fileName, fileUrl: fileUrl, won: won };
  bxWrite_("BX_Fu", 0, row);
  bxLog_(p.name, "follow-up", client + " - " + status);
  return { ok: true, fu: { fid: row.fid, at: row.at, client: row.client, brand: row.brand, status: status, remark: remark, next: next, fileName: fileName, hasFile: !!fileUrl, won: bxWonRead_(won) } };
}
/* BX6 - what a Won follow-up carries. Models won, the quote that won (one of his own attached quotes, by its fid),
   the final amount, GST extra or included, and the payments the client has made: advance / part / full, cash / UPI /
   cheque, amount, date, reference. A later follow-up may carry only a new payment. */
var BX_PAY_KIND = ["Advance", "Part payment", "Full payment"], BX_PAY_MODE = ["Cash", "UPI", "Cheque", "Bank transfer"];
function bxWonCheck_(w, p, client) {
  w = (w && typeof w === "object") ? w : {};
  var models = String(w.models || "").replace(/\s+\n/g, "\n").trim().slice(0, 600), quote = String(w.quote || "").slice(0, 60);
  var amount = Math.round(Number(w.amount) || 0), gst = String(w.gst || "");
  if (amount < 0 || amount > 100000000) return { err: "The final amount does not look right." };
  if (amount && ["extra", "incl"].indexOf(gst) < 0) return { err: "GST extra or included?" };
  if (quote) {
    var q = bxRows_("BX_Fu").filter(function (x) { return String(x.fid) === quote && String(x.bxId) === String(p.id) && x.fileUrl; })[0];
    if (!q || String(q.client).trim().toLowerCase() !== String(client).trim().toLowerCase()) return { err: "That quote is not one of yours on this site." };
  }
  var pays = (Array.isArray(w.pays) ? w.pays : []).slice(0, 12).map(function (x) {
    return { kind: BX_PAY_KIND.indexOf(String(x.kind)) >= 0 ? String(x.kind) : "", amt: Math.round(Number(x.amt) || 0), mode: BX_PAY_MODE.indexOf(String(x.mode)) >= 0 ? String(x.mode) : "",
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(x.date || "")) ? String(x.date) : "", ref: String(x.ref || "").trim().slice(0, 60) };
  });
  for (var i = 0; i < pays.length; i++) {
    var y = pays[i];
    if (!y.kind || !y.mode || !(y.amt > 0) || !y.date) return { err: "Each payment needs advance / part / full, cash / UPI / cheque, the amount and the date." };
    if (y.mode === "Cheque" && !y.ref) return { err: "Write the cheque number." };
  }
  if (!models && !quote && !amount && !pays.length) return { json: "" };
  return { json: JSON.stringify({ models: models, quote: quote, amount: amount, gst: amount ? gst : "", pays: pays }) };
}
function bxWonRead_(v) { if (!v) return null; try { return JSON.parse(String(v)); } catch (e) { return null; } }

/* ---------- BX3: a site the brand executive adds himself ----------
   Checked at once against (1) his own sites, (2) Energy World's whole book - by fingerprint of the mobile and of the
   name, sent by the CRM; never the book itself - and (3) what any brand executive has already sent. A duplicate is
   said to him in plain words; he may still send it ("confirm"), and the owner links it to the client already there. */
function bxFp_(kind, v) {   /* the same fingerprint the CRM makes: first 16 hex of SHA-256("ew|" + kind + "|" + value) */
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "ew|" + kind + "|" + v, Utilities.Charset.UTF_8);
  return raw.map(function (b) { b = (b + 256) % 256; return (b < 16 ? "0" : "") + b.toString(16); }).join("").slice(0, 16);
}
function bxNameKey_(v) { return String(v == null ? "" : v).toLowerCase().replace(/^(mr|mrs|ms|dr|shri|smt|er|ar)\.?\s+/, "").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim(); }
function bxDupIx_() {
  var rs = bxRows_("BX_Dup"); if (!rs.length) return { m: {}, n: {} };
  try { var j = JSON.parse(rs.map(function (r) { return String(r.json || ""); }).join("") || "{}") || {}; return { m: j.m || {}, n: j.n || {} }; } catch (e) { return { m: {}, n: {} }; }   /* BX4 - read over every row */
}
function bxAddSite_(b) {
  var p = bxWho_(b); if (!p) return { ok: false, err: "signed out", out: 1 };
  var s = b.site || {}, client = String(s.client || "").replace(/\s+/g, " ").trim().slice(0, 120), mob = bxMob_(s.mobile);
  if (mob.length !== 10) return { ok: false, err: "The client's 10-digit mobile." };
  /* BX5 - a mobile already with Energy World: on his list at once, under Energy World's own name for the client */
  var ix5 = bxDupIx_(), hit5 = bxIxHit_(ix5, mob);
  if (hit5 && hit5.n) {
    var mine5 = bxMySites_(p, ix5);
    if (mine5.some(function (x) { return bxNameKey_(x.client) === bxNameKey_(hit5.n); })) return { ok: false, dup: "yours", err: "This site is already in your list." };
    var r5 = { lid: "BL-" + Date.now() + "-" + bxRand_(5), at: new Date().toISOString(), bxId: String(p.id), bxName: String(p.name), brand: String(p.brand || ""),
      client: hit5.n, mobile: mob, city: String(s.city || "").trim().slice(0, 40), area: hit5.a, address: "", type: String(s.type || "").slice(0, 30), stage: String(s.stage || "").slice(0, 40),
      architect: "", plumber: "", remark: String(s.remark || "").trim().slice(0, 500), dup: "ew", dupWhat: "Already with Energy World (" + hit5.kind + ")" + (client ? "; he typed " + client : ""),
      status: "linked", note: "On your list - already with Energy World", decidedAt: new Date().toISOString() };
    bxWrite_("BX_Leads", 0, r5);
    bxLog_(p.name, "site linked", hit5.n);
    return { ok: true, linked: 1, add: { lid: r5.lid, at: r5.at, client: r5.client, city: r5.city, area: r5.area, stage: r5.stage, dup: "ew", status: "linked", note: r5.note }, dup: "ew", msg: "Already with Energy World - now on your list." };
  }
  if (client.length < 3) return { ok: false, err: "Write the client's name." };
  var city = String(s.city || "").trim().slice(0, 40);
  if (!city) return { ok: false, err: "Pick the district." };
  var key = bxNameKey_(client), dup = "", what = "";
  /* 1. already his */
  if (bxSites_(p.id).some(function (x) { return bxNameKey_(x.client) === key; })) { dup = "yours"; what = "This site is already in your list."; }
  /* 2. with Energy World */
  if (!dup) {
    var ix = bxDupIx_(), fm = bxFp_("m", mob), fn = bxFp_("n", key);
    if (ix.m[fm]) { dup = "ew"; what = "This mobile is already with Energy World (" + (ix.m[fm] === "CL" ? "a client" : "a lead") + ")."; }
    else if (ix.n[fn]) { dup = "ew"; what = "A client of this name is already with Energy World."; }
  }
  /* 3. already sent by a brand executive */
  if (!dup) {
    var prev = bxRows_("BX_Leads").filter(function (x) { return String(x.status || "new") !== "rejected" && (bxMob_(x.mobile) === mob || bxNameKey_(x.client) === key); })[0];   /* BX5 - a site turned down may be sent again */
    if (prev) { dup = "sent"; what = String(prev.bxId) === String(p.id) ? "You sent this site on " + String(prev.at).slice(0, 10) + "." : "Another brand executive has already sent this site."; }
    /* BX5 - another BRAND following the same site is normal: no question asked; the CRM puts both on the one client */
    if (prev && String(prev.bxId) !== String(p.id) && String(prev.brand || "").toUpperCase() !== String(p.brand || "").toUpperCase()) { dup = "other-brand"; what = ""; }
    if (prev && String(prev.bxId) === String(p.id)) dup = "yours";
  }
  if (dup === "yours") return { ok: false, dup: dup, err: what };
  if (dup && dup !== "other-brand" && !b.confirm) return { ok: false, dup: dup, ask: 1, err: what };
  var A6 = bxPartnerOf_(s.architect, s.archCode, s.archMob, "architect"), P6 = bxPartnerOf_(s.plumber, s.plumCode, s.plumMob, "plumber");   /* BX6 */
  s.architect = A6.n; s.plumber = P6.n;
  var row = { lid: "BL-" + Date.now() + "-" + bxRand_(5), at: new Date().toISOString(), bxId: String(p.id), bxName: String(p.name), brand: String(p.brand || ""),
    client: client, mobile: mob, city: city, archCode: A6.c, archMob: A6.m, plumCode: P6.c, plumMob: P6.m, area: String(s.area || "").trim().slice(0, 60), address: String(s.address || "").trim().slice(0, 200),
    type: String(s.type || "").slice(0, 30), stage: String(s.stage || "").slice(0, 40), architect: String(s.architect || "").trim().slice(0, 80),
    plumber: String(s.plumber || "").trim().slice(0, 80), remark: String(s.remark || "").trim().slice(0, 500), dup: dup, dupWhat: what, status: "new", note: "", decidedAt: "" };
  bxWrite_("BX_Leads", 0, row);
  bxLog_(p.name, "site added", client + (dup ? " (" + dup + ")" : ""));
  return { ok: true, add: { lid: row.lid, at: row.at, client: client, city: city, area: row.area, stage: row.stage, dup: dup, status: "new", note: "" }, dup: dup, msg: what };
}

/* ---------- BX6: Energy World's plumbers and architects, searched by name, code or the first digits of the mobile ---------- */
function bxPartnerDir_() {
  var cache = CacheService.getScriptCache(), c = cache.get("bx_partners");
  if (c) { try { return JSON.parse(c); } catch (e) { } }
  var rs = bxRows_("BX_Partners"), L = [];
  try { L = JSON.parse(rs.map(function (r) { return String(r.json || ""); }).join("") || "[]") || []; } catch (e2) { L = []; }
  try { var j = JSON.stringify(L); if (j.length < 95000) cache.put("bx_partners", j, 600); } catch (e3) { }
  return L;
}
function bxRoleOk_(r, kind) { return !kind || (kind === "architect" ? /archit/i : /plumb/i).test(String(r || "")); }
function bxPartners_(b) {
  var p = bxWho_(b); if (!p) return { ok: false, err: "signed out", out: 1 };
  var cache = CacheService.getScriptCache(), ck = "bx_pq_" + p.id + "_" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyyMMddHH"), n = Number(cache.get(ck) || 0);
  if (n >= 400) return { ok: false, err: "Too many searches this hour." };
  cache.put(ck, String(n + 1), 3700);
  var q = String(b.q || "").trim(), kind = String(b.kind || ""), dig = q.replace(/\D/g, "");
  var byMob = dig.length >= 3 && dig.length >= q.replace(/\s/g, "").length - 1;   /* mostly digits: the mobile */
  var words = bxNameKey_(q).split(" ").filter(Boolean);
  if (!byMob && (!words.length || q.length < 2)) return { ok: true, rows: [] };
  var out = bxPartnerDir_().filter(function (x) {
    if (!bxRoleOk_(x.r, kind)) return false;
    if (byMob) return String(x.m || "").indexOf(dig) === 0;
    var nk = bxNameKey_(x.n) + " " + String(x.c || "").toLowerCase();
    return words.every(function (w) { return (" " + nk).indexOf(" " + w) >= 0; });
  }).slice(0, 8).map(function (x) { return { n: x.n, c: x.c, t: x.t, r: x.r }; });   /* never the mobile */
  return { ok: true, rows: out, exact: byMob && dig.length === 10 && out.length ? 1 : 0 };
}
/* a partner typed on the add-site form: picked (code), or new with a mobile - a mobile already on the book is that partner */
function bxPartnerOf_(name, code, mob, kind) {
  name = String(name || "").replace(/\s+/g, " ").trim().slice(0, 80); code = String(code || "").trim().slice(0, 20); mob = bxMob_(mob);
  if (!name && !code) return { n: "", c: "", m: "" };
  var dir = bxPartnerDir_();
  if (code) { var hc = dir.filter(function (x) { return String(x.c) === code; })[0]; if (hc) return { n: hc.n, c: hc.c, m: "" }; }
  if (mob.length === 10) { var hm = dir.filter(function (x) { return x.m === mob && bxRoleOk_(x.r, kind); })[0] || dir.filter(function (x) { return x.m === mob; })[0]; if (hm) return { n: hm.n, c: hm.c, m: "" }; }
  return { n: name, c: "", m: mob.length === 10 ? mob : "" };
}

/* ---------- the owner, through his CRM sign-in ---------- */
function bxOwner_(b) {
  var user = String(b.crmUser || ""), pin = String(b.crmPin || ""), tok = String(b.crmTok || "");
  if (!user || (!pin && !tok)) return false;
  var key = "bx_own_" + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, user + "|" + pin + "|" + tok));
  var cache = CacheService.getScriptCache();
  if (cache.get(key) === "1") return true;
  var url = PropertiesService.getScriptProperties().getProperty("BX_CRM_URL") || BX_CRM_URL;
  var res = UrlFetchApp.fetch(url, { method: "post", contentType: "text/plain;charset=utf-8", muteHttpExceptions: true, followRedirects: true,
    payload: JSON.stringify({ action: "teamAuth", user: user, pin: pin, tok: tok, app: "Companion " + BX_V }) });
  var r = {}; try { r = JSON.parse(res.getContentText() || "{}"); } catch (e) { r = {}; }
  var ok = !!(r && r.ok && /admin/i.test(String((r.user && r.user.role) || r.role || "")));
  if (ok) cache.put(key, "1", 600);
  return ok;
}
function bxAdmin_(b) {
  if (!b._owned && !bxOwner_(b)) { bxLog_(b.crmUser, "admin refused", String(b.op || "")); return { ok: false, err: "owner sign-in not accepted" }; }
  var op = String(b.op || "");
  if (op === "sync") {
    var ppl = Array.isArray(b.people) ? b.people : [], have = {};
    bxRows_("BX_People").forEach(function (x) { have[String(x.id)] = x; });
    var seen = {}, now = new Date().toISOString();
    ppl.forEach(function (x) {
      var id = String(x.id || ""); if (!id) return; seen[id] = 1;
      var cur = have[id] || {};
      bxWrite_("BX_People", cur._r || 0, { id: id, name: String(x.name || ""), mobile: bxMob_(x.mobile), brand: String(x.brand || ""), company: String(x.company || ""),
        city: String(x.city || ""), active: String(x.active || "N").toUpperCase() === "Y" ? "Y" : "N", pinHash: cur.pinHash || "", salt: cur.salt || "", updatedAt: now });
    });
    Object.keys(have).forEach(function (id) { if (!seen[id] && String(have[id].active).toUpperCase() === "Y") { var c = have[id]; c.active = "N"; c.updatedAt = now; bxWrite_("BX_People", c._r, c); } });   /* not sent = not active */
    var sh = bxSh_("BX_Book"), books = Array.isArray(b.books) ? b.books : [];
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, BX_TABS.BX_Book.length).clearContent();
    if (books.length) sh.getRange(2, 1, books.length, 3).setValues(books.map(function (x) { return [String(x.bxId || ""), JSON.stringify(x.sites || []).slice(0, 49000), now]; }));
    if (b.dup && typeof b.dup === "object") {   /* BX3 - fingerprints of the book, replaced whole */
      var dsh = bxSh_("BX_Dup"); if (dsh.getLastRow() > 1) dsh.getRange(2, 1, dsh.getLastRow() - 1, 2).clearContent();
      var dj = JSON.stringify({ m: b.dup.m || {}, n: b.dup.n || {} }), dparts = [];   /* BX4 - as many cells as it needs */
      for (var di = 0; di < dj.length; di += 45000) dparts.push([dj.slice(di, di + 45000), now]);
      if (dparts.length) dsh.getRange(2, 1, dparts.length, 2).setValues(dparts);
    }
    if (Array.isArray(b.partners)) {   /* BX6 - the plumbers and architects, replaced whole */
      var psh = bxSh_("BX_Partners"); if (psh.getLastRow() > 1) psh.getRange(2, 1, psh.getLastRow() - 1, 2).clearContent();
      var pj = JSON.stringify(b.partners.slice(0, 5000).map(function (x) { return { n: String(x.n || "").slice(0, 80), c: String(x.c || "").slice(0, 20), t: String(x.t || "").slice(0, 40), r: String(x.r || "").slice(0, 20), m: bxMob_(x.m) }; })), pparts = [];
      for (var pi = 0; pi < pj.length; pi += 45000) pparts.push([pj.slice(pi, pi + 45000), now]);
      if (pparts.length) psh.getRange(2, 1, pparts.length, 2).setValues(pparts);
      CacheService.getScriptCache().remove("bx_partners");
    }
    if (b.cats && typeof b.cats === "object") {   /* BX7 - the price lists, replaced whole */
      var csh = bxSh_("BX_Cat"); if (csh.getLastRow() > 1) csh.getRange(2, 1, csh.getLastRow() - 1, 3).clearContent();
      var cparts = [];
      Object.keys(b.cats).forEach(function (br) {
        var c = b.cats[br] || {}, cj = JSON.stringify({ max: Number(c.max) || 0, items: (Array.isArray(c.items) ? c.items : []).slice(0, 3000).map(function (x) {
          return { c: String(x.c || "").slice(0, 40), d: String(x.d || "").slice(0, 140), p: Math.round(Number(x.p) || 0), u: String(x.u || "").slice(0, 20) }; }).filter(function (x) { return x.c && x.p > 0; }) });
        for (var ci = 0; ci < cj.length; ci += 45000) cparts.push([String(br).toUpperCase(), cj.slice(ci, ci + 45000), now]);
      });
      if (cparts.length) csh.getRange(2, 1, cparts.length, 3).setValues(cparts);
    }
    bxLog_(b.crmUser, "sync", ppl.length + " people, " + books.length + " books");
    return { ok: true, people: ppl.length, books: books.length };
  }
  if (op === "pin") {
    var pin = String(b.pin || "").trim();
    if (!/^\d{4,6}$/.test(pin)) return { ok: false, err: "4 to 6 digits" };
    var p = bxRows_("BX_People").filter(function (x) { return String(x.id) === String(b.id || ""); })[0];
    if (!p) return { ok: false, err: "send him to the brand app first" };
    p.salt = bxRand_(12); p.pinHash = bxHash_(pin, p.salt); p.updatedAt = new Date().toISOString();
    bxWrite_("BX_People", p._r, p);
    bxLog_(b.crmUser, "pin set", p.name);
    return { ok: true };
  }
  if (op === "pull") {
    var since = String(b.since || "");
    var rows = bxRows_("BX_Fu").filter(function (x) { return String(x.at || "") > since; }).slice(0, 500).map(function (x) {
      return { fid: x.fid, at: x.at, bxId: x.bxId, bxName: x.bxName, client: x.client, brand: x.brand, status: x.status, remark: x.remark, next: x.next,
        file: x.fileUrl ? { name: x.fileName, url: x.fileUrl } : null, won: bxWonRead_(x.won) };   /* BX6 */
    });
    return { ok: true, rows: rows };
  }
  if (op === "all") {   /* BX2 - the owner's own view in the Brand Followup app: every man, his sites, every follow-up */
    var people = bxRows_("BX_People").map(function (x) { return { id: String(x.id), name: x.name, mobile: bxMob_(x.mobile), brand: x.brand, company: x.company, city: x.city, active: x.active, hasPin: !!x.pinHash }; });
    var books = bxRows_("BX_Book").filter(function (x) { return x.bxId; }).map(function (x) { var st = []; try { st = JSON.parse(x.json || "[]") || []; } catch (e) { st = []; } return { bxId: String(x.bxId), sites: st }; });
    var fus = bxRows_("BX_Fu").slice(-2000).reverse().map(function (x) {
      return { fid: x.fid, at: x.at, bxId: String(x.bxId), bxName: x.bxName, client: x.client, brand: x.brand, status: x.status, remark: x.remark, next: x.next, file: x.fileUrl ? { name: x.fileName, url: x.fileUrl } : null, won: bxWonRead_(x.won) };   /* BX6 */
    });
    bxLog_(b.crmUser, "admin view", people.length + " people");
    return { ok: true, people: people, books: books, fus: fus };
  }
  if (op === "quotes") {   /* BX7 - every quote the brand executives made */
    var qsince = String(b.since || "");
    return { ok: true, rows: bxRows_("BX_Quotes").filter(function (x) { return !qsince || String(x.at || "") > qsince || String(x.decidedAt || "") > qsince; }).map(bxQuoteOut_) };
  }
  if (op === "qdecide") {   /* BX7 - the owner approves or declines a quote over the limit */
    var Q = bxRows_("BX_Quotes").filter(function (x) { return String(x.qid) === String(b.qid || ""); })[0];
    if (!Q) return { ok: false, err: "no such quote" };
    if (String(Q.status) !== "waiting") return { ok: false, err: "already " + Q.status };
    Q.status = b.ok ? "approved" : "declined"; Q.decidedAt = new Date().toISOString(); Q.decidedBy = String(b.crmUser || ""); Q.note = String(b.note || "").slice(0, 200);
    bxWrite_("BX_Quotes", Q._r, Q);
    bxLog_(b.crmUser, "quote " + Q.status, Q.qno);
    return { ok: true, quote: bxQuoteOut_(Q) };
  }
  if (op === "leads") {   /* BX3 - every site the brand executives added, newest last */
    return { ok: true, rows: bxRows_("BX_Leads").map(function (x) { var o = {}; BX_TABS.BX_Leads.forEach(function (k) { o[k] = x[k]; }); o.mobile = bxMob_(x.mobile); return o; }) };
  }
  if (op === "leadset") {   /* BX3 - the owner's decision, shown to the brand executive in his app */
    var st = String(b.status || "");
    if (["accepted", "linked", "rejected", "new"].indexOf(st) < 0) return { ok: false, err: "bad status" };
    var L = bxRows_("BX_Leads").filter(function (x) { return String(x.lid) === String(b.lid || ""); })[0];
    if (!L) return { ok: false, err: "no such site" };
    L.status = st; L.note = String(b.note || "").slice(0, 200); L.decidedAt = new Date().toISOString();
    bxWrite_("BX_Leads", L._r, L);
    bxLog_(b.crmUser, "site " + st, L.client);
    return { ok: true };
  }
  return { ok: false, err: "unknown op" };
}

/* ===================== BX7 - A QUOTE MADE BY A BRAND EXECUTIVE, ON BEHALF OF ENERGY WORLD ===================== */
function bxCatOf_(brand) {   /* his brand's list: the CRM sends it keyed by the brand name it knows; matched loosely, as the CRM does */
  var want = String(brand || "").toUpperCase().replace(/[^A-Z0-9]+/g, ""), rows = bxRows_("BX_Cat"), by = {};
  rows.forEach(function (r) { var k = String(r.brand || ""); (by[k] = by[k] || []).push(String(r.json || "")); });
  var key = Object.keys(by).filter(function (k) { var kk = k.replace(/[^A-Z0-9]+/g, ""); return kk === want; })[0] ||
    Object.keys(by).filter(function (k) { var kk = k.replace(/[^A-Z0-9]+/g, ""); return want && (kk.indexOf(want) === 0 || want.indexOf(kk) === 0); })[0];
  if (!key) return null;
  try { var j = JSON.parse(by[key].join("")); j.brand = key; return j; } catch (e) { return null; }
}
function bxQuoteOut_(x) {
  var j = {}; try { j = JSON.parse(String(x.json || "{}")) || {}; } catch (e) { j = {}; }
  return { qid: x.qid, at: x.at, bxId: String(x.bxId), bxName: x.bxName, brand: x.brand, client: x.client, qno: x.qno, lines: j.lines || [], gross: j.gross || 0,
    net: Number(x.net) || 0, gst: j.gst || 0, total: j.total || 0, max: j.max || 0, me: j.me || null, remark: j.remark || "", status: x.status, decidedAt: x.decidedAt, decidedBy: x.decidedBy, note: x.note, fid: x.fid };
}
function bxQuote_(b) {
  var p = bxWho_(b); if (!p) return { ok: false, err: "signed out", out: 1 };
  var op = String(b.op || "");
  var cat = bxCatOf_(p.brand);
  if (op === "cat") {
    if (!cat) return { ok: false, err: "Your price list has not been sent yet. Ask Energy World to send it." };
    bxLog_(p.name, "price list", (cat.items || []).length + " items");
    return { ok: true, brand: cat.brand, max: Number(cat.max) || 0, items: cat.items || [] };
  }
  if (op === "save") {
    if (!cat) return { ok: false, err: "Your price list has not been sent yet." };
    var client = String(b.client || "").trim();
    var site = bxMySites_(p).filter(function (x) { return String(x.client).trim().toLowerCase() === client.toLowerCase(); })[0];
    if (!site) { bxLog_(p.name, "quote refused", "not his site: " + client); return { ok: false, err: "This site is not given to you." }; }
    var ix = {}; (cat.items || []).forEach(function (x) { ix[String(x.c)] = x; });
    var max = Number(cat.max) || 0, over = false, gross = 0, net = 0, lines = [];
    var L = Array.isArray(b.lines) ? b.lines.slice(0, 150) : [];
    for (var i = 0; i < L.length; i++) {
      var it = ix[String(L[i].c || "")]; if (!it) return { ok: false, err: "Item " + String(L[i].c || "") + " is not in your price list." };
      var q = Math.round((Number(L[i].q) || 0) * 100) / 100; if (!(q > 0)) return { ok: false, err: "Quantity missing for " + it.c + "." };
      var d = Math.round(Math.max(0, Math.min(90, Number(L[i].d) || 0)) * 100) / 100;
      if (d > max + 1e-9) over = true;
      var rate = Math.round(it.p * (1 - d / 100)), amt = Math.round(rate * q);
      gross += Math.round(it.p * q); net += amt;
      lines.push({ c: it.c, d: it.d, u: it.u, q: q, mrp: it.p, disc: d, rate: rate, amt: amt });
    }
    if (!lines.length) return { ok: false, err: "Add at least one item." };
    var gst = Math.round(net * 0.18), now = new Date(), ymd = Utilities.formatDate(now, "Asia/Kolkata", "yyMMdd");
    var bshort = String(cat.brand || p.brand).replace(/[^A-Z0-9]+/gi, "").toUpperCase().slice(0, 6);
    var pre = "BQ/" + bshort + "/" + ymd + "/", n = bxRows_("BX_Quotes").filter(function (x) { return String(x.qno || "").indexOf(pre) === 0; }).length + 1;
    var me = bxMe_(p);
    var row = { qid: "BQ-" + now.getTime() + "-" + bxRand_(5), at: now.toISOString(), bxId: String(p.id), bxName: String(p.name), brand: String(site.brand || p.brand || ""),
      client: site.client, qno: pre + ("00" + n).slice(-3),
      json: JSON.stringify({ lines: lines, gross: gross, gst: gst, total: net + gst, max: max, me: { name: me.name, mobile: me.mobile, company: me.company, brand: me.brand }, remark: String(b.remark || "").slice(0, 300) }),
      net: net, status: over ? "waiting" : "ready", decidedAt: "", decidedBy: "", note: "", fid: "" };
    bxWrite_("BX_Quotes", 0, row);
    bxLog_(p.name, "quote " + row.status, row.qno + " - " + client + " - " + net);
    return { ok: true, quote: bxQuoteOut_(row) };
  }
  if (op === "pdf") {   /* the PDF he made on his phone: filed with the owner, and written as a follow-up */
    var Q = bxRows_("BX_Quotes").filter(function (x) { return String(x.qid) === String(b.qid || "") && String(x.bxId) === String(p.id); })[0];
    if (!Q) return { ok: false, err: "No such quote." };
    if (["ready", "approved"].indexOf(String(Q.status)) < 0) return { ok: false, err: Q.status === "waiting" ? "This quote is waiting for Energy World's approval." : "This quote was declined." };
    if (Q.fid) return { ok: true, fid: Q.fid, already: 1 };
    var bytes = Utilities.base64Decode(String(b.b64 || ""));
    if (!bytes.length || bytes.length > BX_FILE_MAX) return { ok: false, err: "The PDF did not come through." };
    var fname = String(Q.qno).replace(/[^A-Za-z0-9]+/g, "_") + "_" + String(Q.client).replace(/[^A-Za-z0-9]+/g, "_").slice(0, 40) + ".pdf";
    var file = bxFolder_().createFile(Utilities.newBlob(bytes, "application/pdf", fname));
    file.setDescription("Brand executive quote " + Q.qno + " - " + p.name + " (" + p.company + ") - " + Q.client);
    var fu = { fid: "BF-" + Date.now() + "-" + bxRand_(5), at: new Date().toISOString(), bxId: String(p.id), bxName: String(p.name), client: Q.client, brand: Q.brand,
      status: "Ongoing", remark: "Quote " + Q.qno + " made in the app on behalf of Energy World - net " + Q.net + " + GST", next: "", fileName: fname, fileUrl: file.getUrl(), won: "" };
    bxWrite_("BX_Fu", 0, fu);
    Q.fid = fu.fid; bxWrite_("BX_Quotes", Q._r, Q);
    bxLog_(p.name, "quote pdf", Q.qno);
    return { ok: true, fid: fu.fid, fu: { fid: fu.fid, at: fu.at, client: fu.client, brand: fu.brand, status: fu.status, remark: fu.remark, next: "", fileName: fname, hasFile: true, won: null } };
  }
  return { ok: false, err: "unknown" };
}
