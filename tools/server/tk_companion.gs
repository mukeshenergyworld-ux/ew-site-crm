/* =====================================================================================================
   EW TOOL TRACKING - SERVER BLOCK FOR THE COMPANION (Saathi's) APPS SCRIPT  -  TK1  (17 Nov 2026)
   -----------------------------------------------------------------------------------------------------
   HIS WORDS: "create a tool tracking app. 1. we will register manually which tool is with whom, contractor
   or at godown; later will assign bar code; now we don't even know which tool is with whom. 2. I will make
   a tool list manually, assigning tool will be picked from that list only. 3. everyone can login with their
   CRM or Challan app login. 4. tools transferred from one site to other will be marked at the time of
   transferring, like debit credit. 5. linked to CRM, Visit, Service and Challan app. 6. in Saathi app it will
   show the plumbing contractor which tool he is having."
   HIS ANSWERS: any staff can transfer; the giver's entry is enough; every piece separately; a damaged or
   lost tool is logged with the site and by whom, and what is to be recovered; numbering starts fresh.

   WHAT IT IS. One tool, one holder at a time: the godown, a site, a partner (plumber / contractor), a staff
   member, or "not traced". Every movement is a line added to TK_Moves (from -> to) and never edited. A tool
   damaged or lost is a line in TK_Events with the site, the man and the amount to recover.
   It lives in the Brand block's spreadsheet (BX_SHEET_ID) and uses its plumbing (bxSh_, bxRows_, bxWrite_).
   PASTE this AFTER the Brand block. The second line doPost needs, after the bx one:
       var _tk = tkTry_(e); if (_tk) return _tk;
   Staff sign in once with the CRM's name + PIN (teamAuth, checked by the CRM); after that this server's own token.
   ===================================================================================================== */
/* TOOL SEARCH (24 Dec 2026) - the site by site search for lost tools (the toolsearch app): TK_HSites is the list, TK_HLog one line per mark, only ever added to.
   Who and when come from the sign-in here, never from the phone. */
/* TK8 (24 Dec 2026) - a tool moves only with the tools incharge's consent. A move by anyone but the tools incharge (role "tools") or the
   owner is now an ASK: one line in TK_Asks, the tool stays where it is. The incharge (or the owner) says OK - then the move is written, "by" the man
   who asked, with "OK by ..." in the note - or No, with a reason. The man who asked can take his own ask back. If the tool has moved since, the ask is closed
   by itself. Accounts placing a piece they have just added (within 30 minutes) still goes straight in. The book carries the asks. */
/* TK9 (24 Dec 2026) - a tool has a category (cat, at the END): empty = worked out from its name by the app; toolCat sets it for many pieces at once. */
var TK_V = "TK9";         /* TK6 (21 Dec 2026) - the tools incharge role ("tools"), and roles read as a list */ /* was TK5 */   /* TK5 (7 Dec 2026) - HIS WORDS: "everywhere show with tool pic". tkMine (the Saathi app's "tools with him") also sends the tool's photo and its return-within days. */   /* TK4 (6 Dec 2026) - HIS WORDS: "tool picture". TK_Tools gets a photo column at the END (tkHdr_ names it once); toolAdd and toolEdit take a photo (to Drive "EW Tool Photos" before the lock, like a damage photo) or a photoId already there, and every piece of the batch carries it. */   /* TK3 (18 Nov 2026) - HIS WORDS: "do all" (the tool tracking extras). (1) a photo with a damage / loss entry, kept in Drive
   ("EW Tool Photos"), and a photo can be added to an entry later; (2) each tool has a "return within" number of days, so a tool held too long is
   flagged; (3) the book carries every unrecovered amount (not only the last 600 lines), which the owner's CRM files and cuts from the partner's
   incentive; (4) a recovery says how: "cash" or "waived" (an unrecovered amount on a partner is cut from his incentive by the CRM).
   New columns go at the END of the tabs (dueDays; photo, recVia) and tkHdr_ writes the new header names onto the live tabs once. */   /* TK2 (17 Nov 2026) - staff sign in HERE once with the CRM name + PIN and get this server's own tool token; the CRM's saved token is no longer passed on.
   MEASURED on TK1, live: a call carrying "Mukesh Verma" + his saved CRM token made this server's sign-in check to the CRM hang until Apps Script killed it at 360 s
   ("Timeout: .../exec"), three times in three; the same call with the PIN, or the Brand block's owner check, answers in 5-7 s. So: the PIN is checked once (the path the
   Saathi staff sign-in has used since October), a token of our own is kept (only its fingerprint, 60 days), and the owner's CRM sends the pick lists through the Brand
   block's owner check. A staff member no longer on the CRM's team list (sent with the pick lists) is signed out. */
BX_TABS.TK_Sess = ["th", "name", "role", "at"];
BX_TABS.TK_Tools  = ["tid", "code", "name", "make", "model", "serial", "value", "notes", "cond", "hType", "hName", "hRef", "hCode", "site", "since", "addedAt", "addedBy", "updatedAt", "off", "dueDays", "photo", "cat"];   /* TK4 - photo at the END */
BX_TABS.TK_Moves  = ["mid", "at", "tid", "code", "tool", "kind", "fType", "fName", "fRef", "fSite", "tType", "tName", "tRef", "tCode", "tSite", "note", "by"];
BX_TABS.TK_Events = ["eid", "at", "tid", "code", "tool", "kind", "hType", "hName", "hRef", "site", "who", "whoRef", "note", "amount", "recovered", "recAt", "recBy", "by", "photo", "recVia"];
BX_TABS.TK_Dir    = ["json", "at"];
/* tools sent to a site on a challan (from the owner's CRM, with the pick lists); a mark on one: back / listed (tools are never sold), the newest line per id wins */
BX_TABS.TK_ChMarks = ["id", "st", "at", "by"];
BX_TABS.TK_Asks   = ["aid", "at", "tid", "code", "tool", "fType", "fName", "fSite", "tType", "tName", "tRef", "tCode", "tSite", "note", "by", "st", "ansAt", "ansBy", "why"];
BX_TABS.TK_HSites = ["sid", "area", "site", "house", "mat", "years", "src", "why", "plumber", "pri", "tools", "off", "at", "by", "mob", "pmob"];   /* mob, pmob - the customer's and the plumber's mobile, seen only after sign-in */
BX_TABS.TK_HLog   = ["hid", "at", "by", "sid", "tool", "st", "note"];
var TK_HTYPES = ["godown", "site", "partner", "staff", "unknown"];
var TK_EVENTS = { "Damaged": "Damaged", "Lost": "Lost", "Repaired": "OK", "Found": "OK", "Scrapped": "Scrapped" };
var TK_WRITES = ["toolAdd", "toolEdit", "toolOff", "move", "event", "recover", "photo", "askAns", "chMark", "toolCat"];
var TK_PHOTO_MAX = 3 * 1024 * 1024;
/* bxSh_ writes the header row only when it makes a tab, and bxRows_ reads by that row: a column added later must be named on it */
function tkHdr_() {
  var c = CacheService.getScriptCache(); if (c.get("tk_hdr_" + TK_V)) return;
  ["TK_Tools", "TK_Events"].forEach(function (n) {
    var sh = bxSh_(n), want = BX_TABS[n], have = sh.getRange(1, 1, 1, want.length).getValues()[0];
    if (want.some(function (k, i) { return String(have[i] || "") !== k; })) sh.getRange(1, 1, 1, want.length).setValues([want]).setFontWeight("bold");
  });
  c.put("tk_hdr_" + TK_V, "1", 21600);
}
function tkDueDays_(v) { var n = Math.round(Number(v) || 0); return n > 0 ? Math.min(365, n) : ""; }
/* a photo: a JPEG / PNG data URL from the phone (made small there), kept in Drive, readable by its link. Returns the file id or "" */
function tkPhoto_(data, label) {
  var m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+\/=]+)$/.exec(String(data || ""));
  if (!m) return { err: "That photo could not be read. Take it again." };
  var bytes = Utilities.base64Decode(m[2]);
  if (bytes.length > TK_PHOTO_MAX) return { err: "The photo is too big." };
  var it = DriveApp.getFoldersByName("EW Tool Photos"), fo = it.hasNext() ? it.next() : DriveApp.createFolder("EW Tool Photos");
  var f = fo.createFile(Utilities.newBlob(bytes, "image/" + m[1], String(label || "tool").replace(/[^A-Za-z0-9-]+/g, "_").slice(0, 60) + "_" + Date.now() + "." + (m[1] === "png" ? "png" : "jpg")));
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { }
  return { id: f.getId() };
}

function tkTry_(e) {
  var body = null;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || "{}"); } catch (x) { return null; }
  var a = String((body && body.action) || "");
  if (["tkPing", "tkLogin", "tkLogout", "tkStaff", "tkAdmin", "tkMine"].indexOf(a) < 0) return null;
  if (a === "tkPing") return bxOut_({ ok: true, v: TK_V });
  var lock = LockService.getScriptLock(), locked = false;
  try {
    if (a === "tkMine") return bxOut_(tkMine_(body));
    if (a === "tkLogin") return bxOut_(tkLogin_(body));
    if (a === "tkLogout") return bxOut_(tkLogout_(body));
    if (a === "tkAdmin") {                                      /* the owner's CRM: the Brand block's own owner check */
      if (!bxOwner_(body)) return bxOut_({ ok: false, err: "owner sign-in not accepted" });
      if (String(body.op || "") !== "dirSync" && String(body.op || "") !== "huntSeed") return bxOut_({ ok: false, err: "unknown op" });
      lock.waitLock(20000); locked = true;
      if (body.op === "huntSeed") return bxOut_(tkHuntSeed_(body, String(body.crmUser || "")));
      return bxOut_(tkOp_("dirSync", body, { name: String(body.crmUser || ""), role: "admin" }));
    }
    var me = tkStaff_(body);                                   /* who he is: asked first, outside the lock */
    if (!me) return bxOut_({ ok: false, out: 1, err: "Sign in again." });
    var op = String(body.op || "book");
    if (op === "huntBook") return bxOut_(tkHuntBook_(body, me));
    if (op === "huntSave" || op === "huntSite") { lock.waitLock(20000); locked = true; return bxOut_(op === "huntSave" ? tkHuntSave_(body, me) : tkHuntSite_(body, me)); }
    if (op === "dirSync") return bxOut_({ ok: false, err: "owner only" });   /* the pick lists come through tkAdmin */
    tkHdr_();
    if ((op === "event" || op === "photo" || op === "toolAdd" || op === "toolEdit") && body.photo) {   /* TK4 - and the tool's own picture */   /* TK3 - the photo goes to Drive before the lock is taken */
      var ph = tkPhoto_(body.photo, body.code || op); if (ph.err) return bxOut_({ ok: false, err: ph.err });
      body.photoId = ph.id; delete body.photo;
    }
    if (TK_WRITES.indexOf(op) >= 0) { lock.waitLock(20000); locked = true; }
    return bxOut_(tkOp_(op, body, me));
  } catch (err) {
    return bxOut_({ ok: false, err: "server: " + String((err && err.message) || err).slice(0, 200) });
  } finally { if (locked) { try { lock.releaseLock(); } catch (x2) { } } }
}

/* ---------- sign-in: the CRM's name + PIN, checked by the CRM once; after that, this server's own token ---------- */
function tkHashTok_(tok) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "ewtk|" + String(tok), Utilities.Charset.UTF_8);
  return raw.map(function (b) { b = (b + 256) % 256; return (b < 16 ? "0" : "") + b.toString(16); }).join("");
}
function tkLogin_(b) {
  var user = String(b.user || "").trim(), pin = String(b.pin || "").trim();
  if (!user || !pin) return { ok: false, err: "Type your name and PIN." };
  var url = PropertiesService.getScriptProperties().getProperty("BX_CRM_URL") || BX_CRM_URL;
  var res = UrlFetchApp.fetch(url, { method: "post", contentType: "text/plain;charset=utf-8", muteHttpExceptions: true, followRedirects: true,
    payload: JSON.stringify({ action: "teamAuth", user: user, pin: pin, app: "Companion " + TK_V }) });
  var r = {}; try { r = JSON.parse(res.getContentText() || "{}"); } catch (e) { r = {}; }
  if (!(r && r.ok)) return { ok: false, err: String((r && r.error) || "Name or PIN not right.").slice(0, 200) };
  var me = { name: String((r.user && r.user.name) || user), role: String((r.user && r.user.role) || r.role || "").toLowerCase() };
  var tok = bxRand_(40), now = new Date().toISOString();
  bxWrite_("TK_Sess", 0, { th: tkHashTok_(tok), name: me.name, role: me.role, at: now });
  bxLog_(me.name, "tools sign-in", me.role);
  return { ok: true, tok: tok, me: me, v: TK_V };
}
function tkLogout_(b) {
  var th = tkHashTok_(String(b.tkTok || ""));
  bxRows_("TK_Sess").forEach(function (x) { if (String(x.th) === th) bxWrite_("TK_Sess", x._r, { th: "", name: x.name, role: "signed out", at: x.at }); });
  try { CacheService.getScriptCache().remove("tk_s_" + th); } catch (e) { }
  return { ok: true };
}
function tkStaff_(b) {
  var tok = String(b.tkTok || "").trim(); if (tok.length < 30) return null;
  var th = tkHashTok_(tok), cache = CacheService.getScriptCache(), hit = cache.get("tk_s_" + th);
  if (hit) { try { return JSON.parse(hit); } catch (e) { } }
  var row = bxRows_("TK_Sess").filter(function (x) { return String(x.th) === th; })[0];
  if (!row) return null;
  if (Date.now() - (Date.parse(row.at) || 0) > 60 * 86400000) return null;          /* 60 days, then the PIN again */
  var me = { name: String(row.name), role: String(row.role || "").toLowerCase() };
  var dir = tkDir_();                                                                 /* the CRM's team list, when it has been sent */
  if (dir && dir.staff && dir.staff.length) {
    var st = dir.staff.filter(function (x) { return tkKey_(x.n) === tkKey_(me.name); })[0];
    if (!st) return null;                                                             /* no longer on the team */
    if (st.r) me.role = String(st.r).toLowerCase();
  }
  cache.put("tk_s_" + th, JSON.stringify(me), 600);
  return me;
}
/* TK6 (21 Dec 2026) - HIS WORDS: "for tool tracking want to make Manoj Incharge". A role is a LIST ("service,tools", "admin,sales"):
   the old exact match also left an "admin,sales" owner without his rights. "tools" = the Tool Tracking incharge: he adds, edits,
   takes off, scraps and marks recoveries, like the owner. Waiving a recovery and the name-list sync stay the owner's. */
function tkHas_(me, r) { return !!me && String(me.role || "").toLowerCase().split(/[^a-z]+/).indexOf(r) >= 0; }
function tkBoss_(me) { return tkHas_(me, "admin") || tkHas_(me, "accounts") || tkHas_(me, "tools"); }
function tkOwner_(me) { return tkHas_(me, "admin"); }
function tkConsent_(me) { return tkHas_(me, "admin") || tkHas_(me, "tools"); }   /* TK7 - whose word moves a tool */
function tkChMarks_() { var m = {}; bxRows_("TK_ChMarks").forEach(function (x) { if (x.st) m[String(x.id)] = [String(x.st), String(x.by), String(x.at)]; else delete m[String(x.id)]; }); return m; }
/* the asks: every one still waiting, and the last answered ones */
function tkAsks_() {
  var L = bxRows_("TK_Asks"), wait = [], done = [];
  L.forEach(function (x) { var o = {}; Object.keys(x).forEach(function (k) { if (k !== "_r") o[k] = x[k]; }); (String(x.st || "") === "" ? wait : done).push(o); });
  return wait.concat(done.slice(-60));
}
function tkKey_(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
function tkClean_(s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n || 120); }
function tkPub_(t) {
  return { tid: t.tid, code: t.code, name: t.name, make: t.make, model: t.model, serial: t.serial, value: Number(t.value) || 0, notes: t.notes, cond: t.cond || "OK",
    hType: t.hType || "unknown", hName: t.hName, hRef: t.hRef, hCode: t.hCode, site: t.site, since: t.since, off: String(t.off || "") === "1" ? 1 : 0, dueDays: Number(t.dueDays) || 0, photo: String(t.photo || ""), cat: String(t.cat || "") };
}
function tkDir_() {
  var rs = bxRows_("TK_Dir"); if (!rs.length) return null;
  try { return JSON.parse(rs.map(function (r) { return String(r.json || ""); }).join("") || "null"); } catch (e) { return null; }
}

/* ---------- TOOL SEARCH ---------- */
function tkHC_() { return CacheService.getScriptCache(); }
function tkHSiteV_(bump) { var p = PropertiesService.getScriptProperties(), v = p.getProperty("TK_HSV") || "1"; if (bump) { v = String(Date.now()); p.setProperty("TK_HSV", v); } return v; }
function tkMob_(v) { v = String(v == null ? "" : v).replace(/\D/g, "").slice(-10); return v.length === 10 ? v : ""; }
function tkHPub_(x) { var t = []; try { t = JSON.parse(x.tools || "[]") || []; } catch (e) { t = []; }
  return { sid: String(x.sid), area: String(x.area), site: String(x.site), house: String(x.house || ""), mat: String(x.mat || ""), years: String(x.years || ""), src: String(x.src || ""), why: String(x.why || ""), plumber: String(x.plumber || ""), pri: Number(x.pri) || 3, tools: t, by: String(x.by || ""), mob: tkMob_(x.mob), pmob: tkMob_(x.pmob) }; }
function tkHLogPub_(x) { return [String(x.hid), String(x.at), String(x.by), String(x.sid), String(x.tool || ""), String(x.st || ""), String(x.note || "")]; }
/* a phone says what it already has (n lines, site list sv); nothing new is answered from the cache, without opening the sheet */
function tkHuntBook_(b, me) {
  var have = Math.max(0, Math.round(Number(b.n) || 0)), sv = tkHSiteV_(), c = tkHC_(), n = c.get("tk_hn"), wantS = String(b.sv || "") !== sv;
  if (n !== null && Number(n) === have && !wantS) return { ok: true, v: TK_V, me: me, n: have, sv: sv, log: [] };
  var L = bxRows_("TK_HLog"); c.put("tk_hn", String(L.length), 21600);
  if (have > L.length) have = 0;
  var out = { ok: true, v: TK_V, me: me, n: L.length, sv: sv, from: have, log: L.slice(have).map(tkHLogPub_) };
  if (wantS) out.sites = bxRows_("TK_HSites").filter(function (x) { return String(x.off || "") !== "1"; }).map(tkHPub_);
  return out;
}
var TK_HST = { visited: 1, phoned: 1, found: 2, notfound: 2, clear: 3 };
function tkHuntSave_(b, me) {
  var items = Array.isArray(b.items) ? b.items.slice(0, 60) : []; if (!items.length) return { ok: false, err: "Nothing to save." };
  var L = bxRows_("TK_HLog"), seen = {}, S = {}, now = new Date().toISOString(), rows = [], bad = [];
  L.forEach(function (x) { seen[String(x.hid)] = 1; });
  bxRows_("TK_HSites").forEach(function (x) { S[String(x.sid)] = 1; });
  items.forEach(function (it) {
    var hid = tkClean_(it.hid, 40), tool = tkClean_(it.tool, 90), st = String(it.st || ""), k = TK_HST[st];
    if (!hid || seen[hid]) return;
    if (!S[String(it.sid)] || !k || (k === 1 && tool) || (k === 2 && !tool)) { bad.push(hid); return; }
    seen[hid] = 1; rows.push([hid, now, me.name, String(it.sid), tool, st, tkClean_(it.note, 300)].map(tkHSafe_));
  });
  if (rows.length) { var sh = bxSh_("TK_HLog"); sh.getRange(L.length + 2, 1, rows.length, BX_TABS.TK_HLog.length).setValues(rows); }
  tkHC_().put("tk_hn", String(L.length + rows.length), 21600);
  var out = tkHuntBook_({ n: b.n, sv: b.sv }, me); out.saved = rows.length; out.bad = bad; return out;
}
function tkHSafe_(v) { v = String(v == null ? "" : v); return /^[=+\-@0-9]/.test(v) ? "'" + v : v; }   /* a typed "=..." stays words in the sheet, and house 12-13 is not turned into a date */
/* a site that is not on the list, added by anyone on the team */
function tkHuntSite_(b, me) {
  var area = tkClean_(b.area, 60), site = tkClean_(b.site, 90); if (area.length < 2 || site.length < 2) return { ok: false, err: "Write the area and the site name." };
  var L = bxRows_("TK_HSites"), dup = L.filter(function (x) { return String(x.off || "") !== "1" && tkKey_(x.site) === tkKey_(site) && tkKey_(x.area) === tkKey_(area); })[0];
  if (dup) return { ok: false, err: "That site is already on the list." };
  if (tkClean_(b.sid, 40) && L.some(function (x) { return String(x.sid) === String(b.sid); })) return { ok: false, err: "Already added." };
  var row = { sid: tkClean_(b.sid, 40) || "HS" + Date.now().toString(36) + bxRand_(4), area: tkHSafe_(area), site: tkHSafe_(site), house: tkHSafe_(tkClean_(b.house, 90)), mob: tkHSafe_(tkMob_(b.mob)), pmob: "", mat: "", years: "", src: "added in the app", why: "", plumber: "", pri: 1, tools: JSON.stringify([{ k: "any", n: "Any other Energy World tool" }]), off: "", at: new Date().toISOString(), by: me.name };
  bxWrite_("TK_HSites", 0, row); tkHSiteV_(true);
  var out = tkHuntBook_({ n: b.n, sv: "" }, me); out.sid = row.sid; return out;
}
/* the list, sent by the owner's CRM: a site already there (same sid) is brought up to date, nothing is taken away */
function tkHuntSeed_(b, by) {
  var inS = Array.isArray(b.sites) ? b.sites.slice(0, 600) : []; if (!inS.length) return { ok: false, err: "No sites sent." };
  var L = bxRows_("TK_HSites"), at = {}, now = new Date().toISOString(), add = 0, upd = 0, h = BX_TABS.TK_HSites;
  L.forEach(function (x, i) { at[String(x.sid)] = i; });
  inS.forEach(function (x) {
    var r = { sid: tkClean_(x.sid, 40), area: tkClean_(x.area, 60), site: tkClean_(x.site, 90), house: tkClean_(x.house, 90), mat: tkClean_(x.mat, 60), years: tkClean_(x.years, 80), src: tkClean_(x.src, 40), why: tkClean_(x.why, 240), plumber: tkClean_(x.plumber, 60),
      pri: Math.max(1, Math.min(9, Number(x.pri) || 3)), tools: JSON.stringify((x.tools || []).slice(0, 30)), off: x.off ? "1" : "", at: now, by: by, mob: tkMob_(x.mob), pmob: tkMob_(x.pmob) };
    if (!r.sid || !r.site) return;
    if (at[r.sid] !== undefined) { L[at[r.sid]] = r; upd++; } else { at[r.sid] = L.length; L.push(r); add++; }
  });
  bxSh_("TK_HSites").getRange(2, 1, L.length, h.length).setValues(L.map(function (r) { return h.map(function (k) { return k === "pri" ? r[k] : tkHSafe_(r[k]); }); }));
  tkHSiteV_(true); bxLog_(by, "tool search list", add + " added, " + upd + " updated");
  return { ok: true, added: add, updated: upd, total: L.length };
}

function tkOp_(op, b, me) {
  var now = new Date().toISOString();
  if (op === "book") {
    var tools = bxRows_("TK_Tools").map(tkPub_), dirB = tkDir_();
    var mv = bxRows_("TK_Moves"), ev = bxRows_("TK_Events");
    var strip = function (x) { var o = {}; Object.keys(x).forEach(function (k) { if (k !== "_r") o[k] = x[k]; }); return o; };
    var dues = ev.filter(function (x) { return Number(x.amount) > 0 && String(x.recovered || "") !== "Y"; }).map(strip);   /* TK3 - every one, however old */
    return { ok: true, v: TK_V, me: me, tools: tools, moves: mv.slice(-600).map(strip), events: ev.slice(-600).map(strip), dues: dues, asks: tkAsks_(), chal: (dirB && dirB.chal) || [], chm: tkChMarks_(), dir: b.wantDir ? dirB : undefined };
  }
  if (op === "dirSync") {
    if (!tkOwner_(me)) return { ok: false, err: "owner only" };
    var d = b.dir || {}, j = JSON.stringify({ partners: d.partners || [], sites: d.sites || [], staff: d.staff || [], chal: (d.chal || []).slice(0, 1500) }), parts = [];
    var sh = bxSh_("TK_Dir"); if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).clearContent();
    for (var i = 0; i < j.length; i += 45000) parts.push([j.slice(i, i + 45000), now]);
    if (parts.length) sh.getRange(2, 1, parts.length, 2).setValues(parts);
    return { ok: true, chars: j.length };
  }
  if (op === "toolAdd") {
    if (!tkBoss_(me)) return { ok: false, err: "Only the owner, accounts and the tools incharge add to the tool list." };
    var nm = tkClean_(b.name, 80), n = Math.max(1, Math.min(50, Math.round(Number(b.count) || 1)));
    if (nm.length < 2) return { ok: false, err: "Write the tool's name." };
    var have = bxRows_("TK_Tools"), max = 0;
    have.forEach(function (t) { var m = /^EWT-(\d+)$/.exec(String(t.code || "")); if (m) max = Math.max(max, Number(m[1])); });
    var made = [];
    for (var k = 1; k <= n; k++) {
      var num = max + k, row = { tid: "TL" + Date.now().toString(36) + bxRand_(4), code: "EWT-" + (num < 1000 ? ("000" + num).slice(-3) : String(num)), name: nm,
        make: tkClean_(b.make, 60), model: tkClean_(b.model, 60), serial: n === 1 ? tkClean_(b.serial, 60) : "", value: Math.max(0, Math.round(Number(b.value) || 0)), notes: tkClean_(b.notes, 300),
        photo: tkClean_(b.photoId, 120), cond: "OK", hType: b.inGodown ? "godown" : "unknown", hName: b.inGodown ? "Godown" : "", hRef: "", hCode: "", site: "", since: now, addedAt: now, addedBy: me.name, updatedAt: now, off: "", dueDays: tkDueDays_(b.dueDays), cat: tkHSafe_(tkClean_(b.cat, 40)) };
      bxWrite_("TK_Tools", 0, row); made.push(tkPub_(row));
    }
    bxLog_(me.name, "tool added", nm + " x" + n);
    return { ok: true, tools: made };
  }
  var all = bxRows_("TK_Tools");
  var find = function (tid) { return all.filter(function (t) { return String(t.tid) === String(tid); })[0] || null; };
  if (op === "toolEdit") {
    if (!tkBoss_(me)) return { ok: false, err: "Only the owner, accounts and the tools incharge change the tool list." };
    var t = find(b.tid); if (!t) return { ok: false, err: "That tool is not on the list." };
    var nm2 = tkClean_(b.name, 80); if (nm2.length < 2) return { ok: false, err: "Write the tool's name." };
    t.name = nm2; t.make = tkClean_(b.make, 60); t.model = tkClean_(b.model, 60); t.serial = tkClean_(b.serial, 60);
    t.value = Math.max(0, Math.round(Number(b.value) || 0)); t.notes = tkClean_(b.notes, 300); t.updatedAt = now;
    if (b.dueDays !== undefined) t.dueDays = tkDueDays_(b.dueDays);
    if (b.photoId) t.photo = tkClean_(b.photoId, 120);   /* TK4 */
    bxWrite_("TK_Tools", t._r, t); bxLog_(me.name, "tool edited", t.code);
    return { ok: true, tool: tkPub_(t) };
  }
  if (op === "toolCat") {
    if (!tkBoss_(me)) return { ok: false, err: "Only the owner, accounts and the tools incharge change the tool list." };
    var ids = (Array.isArray(b.tids) ? b.tids.slice(0, 300) : []).map(String), ct = tkHSafe_(tkClean_(b.cat, 40)), doneC = [];
    all.forEach(function (tc) { if (ids.indexOf(String(tc.tid)) < 0) return; tc.cat = ct; tc.updatedAt = now; bxWrite_("TK_Tools", tc._r, tc); doneC.push(tkPub_(tc)); });
    if (!doneC.length) return { ok: false, err: "That tool is not on the list." };
    bxLog_(me.name, "tool category", doneC[0].name + " x" + doneC.length + " -> " + (ct || "by the name"));
    return { ok: true, tools: doneC };
  }
  if (op === "toolOff") {
    if (!tkOwner_(me) && !tkHas_(me, "tools")) return { ok: false, err: "Only the owner and the tools incharge take a tool off the list." };
    var t2 = find(b.tid); if (!t2) return { ok: false, err: "That tool is not on the list." };
    t2.off = b.back ? "" : "1"; t2.updatedAt = now; bxWrite_("TK_Tools", t2._r, t2);
    bxWrite_("TK_Events", 0, { eid: "TE" + Date.now().toString(36) + bxRand_(4), at: now, tid: t2.tid, code: t2.code, tool: t2.name, kind: b.back ? "Back on the list" : "Taken off the list",
      hType: t2.hType, hName: t2.hName, hRef: t2.hRef, site: t2.site, who: "", whoRef: "", note: tkClean_(b.note, 300), amount: 0, recovered: "", recAt: "", recBy: "", by: me.name });
    return { ok: true, tool: tkPub_(t2) };
  }
  if (op === "move") {
    var tids = Array.isArray(b.tids) ? b.tids.slice(0, 60) : [], tType = String(b.tType || "");
    if (!tids.length) return { ok: false, err: "Pick the tool." };
    if (TK_HTYPES.indexOf(tType) < 0) return { ok: false, err: "Pick who it goes to." };
    var tName = tType === "godown" ? "Godown" : tType === "unknown" ? "" : tkClean_(b.tName, 120);
    if ((tType === "site" || tType === "partner" || tType === "staff") && tName.length < 2) return { ok: false, err: "Pick the name from the list." };
    var tSite = tType === "site" ? tName : (tType === "godown" || tType === "unknown" ? "" : tkClean_(b.tSite, 120));
    var done = [], skipped = [], kind = b.opening ? "Opening" : (tType === "godown" ? "Back to godown" : "Handed over");
    if (!tkConsent_(me)) {   /* TK7 - an ask, not a move */
      var fresh = function (t) { return tkBoss_(me) && tkKey_(t.addedBy) === tkKey_(me.name) && Date.now() - (Date.parse(t.addedAt) || 0) < 30 * 60000; };
      var asked = [], direct = [], waiting = bxRows_("TK_Asks").filter(function (x) { return String(x.st || "") === ""; }), still = [];
      tids.forEach(function (tid) {
        var ta = find(tid); if (!ta || String(ta.off || "") === "1") { skipped.push(String(tid)); return; }
        if (fresh(ta)) { direct.push(tid); return; }
        if (String(ta.hType || "unknown") === tType && tkKey_(ta.hName) === tkKey_(tName) && tkKey_(ta.site) === tkKey_(tSite)) { skipped.push(ta.code); return; }
        still.push(tkPub_(ta));
        var dup = waiting.filter(function (x) { return String(x.tid) === String(ta.tid) && x.tType === tType && tkKey_(x.tName) === tkKey_(tName) && tkKey_(x.tSite) === tkKey_(tSite) && tkKey_(x.by) === tkKey_(me.name); })[0];
        if (dup) { delete dup._r; asked.push(dup); return; }
        var ak = { aid: "TQ" + Date.now().toString(36) + bxRand_(4), at: now, tid: ta.tid, code: ta.code, tool: ta.name, fType: ta.hType || "unknown", fName: ta.hName, fSite: ta.site,
          tType: tType, tName: tName, tRef: tkClean_(b.tRef, 60), tCode: tkClean_(b.tCode, 20), tSite: tSite, note: tkClean_(b.note, 300), by: me.name, st: "", ansAt: "", ansBy: "", why: "" };
        bxWrite_("TK_Asks", 0, ak); delete ak._r; asked.push(ak);
      });
      if (asked.length || !direct.length) {
        if (!asked.length) return { ok: false, err: skipped.length ? "It is already there." : "Nothing moved." };
        return { ok: true, asked: asked.length, asks: asked, tools: still, skipped: skipped };
      }
      tids = direct;
    }
    tids.forEach(function (tid) {
      var t3 = find(tid); if (!t3 || String(t3.off || "") === "1") { skipped.push(String(tid)); return; }
      var same = String(t3.hType || "unknown") === tType && tkKey_(t3.hName) === tkKey_(tName) && tkKey_(t3.site) === tkKey_(tSite);
      if (same) { skipped.push(t3.code); return; }
      bxWrite_("TK_Moves", 0, { mid: "TM" + Date.now().toString(36) + bxRand_(4), at: now, tid: t3.tid, code: t3.code, tool: t3.name, kind: (!t3.hType || t3.hType === "unknown") && kind === "Handed over" ? "Opening" : kind,
        fType: t3.hType || "unknown", fName: t3.hName, fRef: t3.hRef, fSite: t3.site, tType: tType, tName: tName, tRef: tkClean_(b.tRef, 60), tCode: tkClean_(b.tCode, 20), tSite: tSite, note: tkClean_(b.note, 300), by: me.name });
      t3.hType = tType; t3.hName = tName; t3.hRef = tkClean_(b.tRef, 60); t3.hCode = tkClean_(b.tCode, 20); t3.site = tSite; t3.since = now; t3.updatedAt = now;
      bxWrite_("TK_Tools", t3._r, t3); done.push(tkPub_(t3));
    });
    if (!done.length) return { ok: false, err: skipped.length ? "It is already there." : "Nothing moved." };
    return { ok: true, tools: done, skipped: skipped };
  }
  if (op === "chMark") {
    if (!tkBoss_(me)) return { ok: false, err: "Only the owner, accounts and the tools incharge mark these." };
    var cst = String(b.st || ""), cid = tkClean_(b.id, 120);
    if (!cid || ["", "back", "listed"].indexOf(cst) < 0) return { ok: false, err: "Pick what happened." };
    bxWrite_("TK_ChMarks", 0, { id: cid, st: cst, at: now, by: me.name });
    return { ok: true, chm: tkChMarks_() };
  }
  if (op === "askAns") {   /* TK7 - OK / No to an ask; or the asker takes it back */
    var aids = Array.isArray(b.aids) ? b.aids.slice(0, 60).map(String) : [], no = !b.yes;
    var AL = bxRows_("TK_Asks"), out = [], movedT = [], old = 0, whyA = tkClean_(b.why, 200);
    if (!aids.length) return { ok: false, err: "Pick the request." };
    for (var qi = 0; qi < aids.length; qi++) {
      var q = AL.filter(function (x) { return String(x.aid) === aids[qi]; })[0];
      if (!q) continue;
      if (String(q.st || "") !== "") { var q0 = {}; Object.keys(q).forEach(function (k) { if (k !== "_r") q0[k] = q[k]; }); out.push(q0); continue; }
      var mineQ = tkKey_(q.by) === tkKey_(me.name);
      if (!tkConsent_(me) && !(no && mineQ)) return { ok: false, err: "Only the tools incharge or the owner says OK." };
      var tq = find(q.tid), same2 = tq && String(tq.hType || "unknown") === String(q.fType || "unknown") && tkKey_(tq.hName) === tkKey_(q.fName) && tkKey_(tq.site) === tkKey_(q.fSite);
      q.ansAt = now; q.ansBy = me.name; q.why = whyA;
      if (no) q.st = mineQ && !tkConsent_(me) ? "back" : "no";
      else if (!tq || String(tq.off || "") === "1" || !same2) { q.st = "old"; q.why = "the tool had already moved"; old++; }
      else {
        q.st = "ok";
        bxWrite_("TK_Moves", 0, { mid: "TM" + Date.now().toString(36) + bxRand_(4), at: now, tid: tq.tid, code: tq.code, tool: tq.name,
          kind: q.tType === "godown" ? "Back to godown" : (!tq.hType || tq.hType === "unknown") ? "Opening" : "Handed over",
          fType: tq.hType || "unknown", fName: tq.hName, fRef: tq.hRef, fSite: tq.site, tType: q.tType, tName: q.tName, tRef: q.tRef, tCode: q.tCode, tSite: q.tSite,
          note: tkClean_([q.note, "OK by " + me.name].filter(Boolean).join(" - "), 300), by: q.by });
        tq.hType = q.tType; tq.hName = q.tName; tq.hRef = q.tRef; tq.hCode = q.tCode; tq.site = q.tSite; tq.since = now; tq.updatedAt = now;
        bxWrite_("TK_Tools", tq._r, tq); movedT.push(tkPub_(tq));
      }
      bxWrite_("TK_Asks", q._r, q);
      var o2 = {}; Object.keys(q).forEach(function (k) { if (k !== "_r") o2[k] = q[k]; }); out.push(o2);
    }
    if (!out.length) return { ok: false, err: "That request is not on the list." };
    return { ok: true, asks: out, tools: movedT, old: old };
  }
  if (op === "event") {
    var kindE = String(b.kind || ""); if (!TK_EVENTS[kindE]) return { ok: false, err: "Pick what happened." };
    if (kindE === "Scrapped" && !tkBoss_(me)) return { ok: false, err: "Only the owner, accounts and the tools incharge scrap a tool." };
    var t4 = find(b.tid); if (!t4) return { ok: false, err: "That tool is not on the list." };
    var note = tkClean_(b.note, 400);
    if ((kindE === "Damaged" || kindE === "Lost") && note.length < 4) return { ok: false, err: "Write what happened, in a line." };
    var amt = (kindE === "Damaged" || kindE === "Lost") ? Math.max(0, Math.round(Number(b.amount) || 0)) : 0;
    var who = tkClean_(b.who, 120) || (t4.hType === "partner" || t4.hType === "staff" ? t4.hName : "");
    if (amt > 0 && !who) return { ok: false, err: "Pick who it is to be recovered from." };
    var ev2 = { eid: "TE" + Date.now().toString(36) + bxRand_(4), at: now, tid: t4.tid, code: t4.code, tool: t4.name, kind: kindE, hType: t4.hType, hName: t4.hName, hRef: t4.hRef,
      site: tkClean_(b.site, 120) || t4.site, who: who, whoRef: tkClean_(b.whoRef, 60) || (who === t4.hName ? t4.hRef : ""), note: note, amount: amt, recovered: "", recAt: "", recBy: "", by: me.name,
      photo: tkClean_(b.photoId, 120), recVia: "" };
    bxWrite_("TK_Events", 0, ev2);
    t4.cond = TK_EVENTS[kindE]; t4.updatedAt = now; bxWrite_("TK_Tools", t4._r, t4);
    delete ev2._r;
    return { ok: true, tool: tkPub_(t4), event: ev2 };
  }
  if (op === "recover") {
    if (!tkBoss_(me)) return { ok: false, err: "Only the owner, accounts and the tools incharge mark a recovery." };
    var e5 = bxRows_("TK_Events").filter(function (x) { return String(x.eid) === String(b.eid); })[0];
    if (!e5 || !(Number(e5.amount) > 0)) return { ok: false, err: "Nothing to recover on that line." };
    var via = String(b.via || "cash"); if (["cash", "waived"].indexOf(via) < 0) return { ok: false, err: "Say how: cash or waived." };
    if (via === "waived" && !tkOwner_(me)) return { ok: false, err: "Only the owner waives a recovery." };
    e5.recovered = b.undo ? "" : "Y"; e5.recAt = b.undo ? "" : now; e5.recBy = b.undo ? "" : me.name; e5.recVia = b.undo ? "" : via;
    bxWrite_("TK_Events", e5._r, e5); bxLog_(me.name, b.undo ? "tool recovery undone" : "tool recovered (" + via + ")", e5.code + " " + e5.amount);
    return { ok: true, eid: e5.eid, recovered: e5.recovered, recVia: e5.recVia };
  }
  if (op === "photo") {   /* TK3 - a photo added to a damage / loss line afterwards (no signal at the site, say). Anyone on the team; the line is kept as it was */
    if (!b.photoId) return { ok: false, err: "Take the photo." };
    var e6 = bxRows_("TK_Events").filter(function (x) { return String(x.eid) === String(b.eid); })[0];
    if (!e6) return { ok: false, err: "That line is not in the log." };
    if (String(e6.photo || "")) return { ok: false, err: "That line already has a photo." };
    e6.photo = tkClean_(b.photoId, 120); bxWrite_("TK_Events", e6._r, e6); delete e6._r;
    return { ok: true, event: e6 };
  }
  return { ok: false, err: "unknown op" };
}

/* ---------- Saathi: the tools a partner is holding. His own sign-in, or a staff member looking at him ---------- */
function tkMine_(b) {
  var ref = "", name = "";
  if (b.crmUser) {
    var cs = coCrmStaff_(b); if (!cs || !cs.ok) return { ok: false, err: "Sign in again." };
    ref = String(b.refId || ""); name = String(b.refName || "");
    if (!ref && !name) return { ok: true, tools: [] };
  } else {
    var s = coAuth_(b, false); if (!s || !s.ok) return { ok: false, err: "Sign in again." };
    ref = String(s.refId || ""); name = String(s.name || "");
  }
  var nk = tkKey_(name);
  var mine = bxRows_("TK_Tools").filter(function (t) {
    if (String(t.off || "") === "1" || String(t.hType) !== "partner") return false;
    return (ref && String(t.hRef) === ref) || (nk && tkKey_(t.hName) === nk);
  }).map(function (t) { return { code: t.code, name: t.name, make: t.make, model: t.model, site: t.site, since: t.since, cond: t.cond || "OK", photo: String(t.photo || ""), dueDays: Number(t.dueDays) || 0 }; });   /* TK5 - his photo and return-within days, for Saathi */
  return { ok: true, tools: mine, v: TK_V };
}
