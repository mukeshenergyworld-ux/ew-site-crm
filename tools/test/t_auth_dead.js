/* CRM 6.9.1071 - his screen: "Loading your book..." for ever with "14 items waiting to upload"; his words
   "make sure and do provisions that this will not happen again". Lifts the REAL authDead / authRefusedSave. */
var H = require("./harness.js");
var ls = {}, dels = [], raws = [], shown = [];
global.localStorage = { getItem: function (k) { return k in ls ? ls[k] : null; }, setItem: function (k, v) { ls[k] = String(v); }, removeItem: function (k) { delete ls[k]; } };
var S = { user: "Mukesh Verma", pin: "1234", tok: "deadtoken", data: { ok: true }, tab: "billing" };
var ctx = {
  S: S, STORE: "ew_team_session", APP_VERSION: "6.9.1071", _authAsked: 0,
  bigDel: function (k) { dels.push(k); }, snapKey: function () { return "ew_snap_" + S.user; }, rawForget: function (u) { raws.push(u); },
  pendCount: function () { return 14; }, plural: function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); },
  renderLogin: function (m) { shown.push(m); }
};
var F = H.lift("team", ["authLog", "authDead", "authRefusedSave"], ctx, ["AUTH_REFUSED", "AUTH_GONE"]);
ls.ew_team_session = "{}";
F.authDead("opening the app", "wrong name or PIN", false);
H.eq("a refused sign-in clears the PIN", S.pin, "");
H.eq("...AND the token (the bug: the token stayed, so the screen said Loading your book for ever)", S.tok, "");
H.eq("the saved session is dropped", "ew_team_session" in ls, false);
H.eq("his own book stays on the device", dels.length + raws.length, 0);
H.eq("...and stays in memory", !!S.data, true);
H.eq("the sign-in screen is held up", S.authDead, true);
H.ok("it shows the server's words and that the 14 held records are kept", /wrong name or PIN/.test(shown[0]) && /14 records kept/.test(shown[0]));
H.ok("the refusal is in the crash log", /sign-in refused - opening the app/.test(ls.ew_crash_log || ""));
S.pin = "1"; S.tok = "t"; S.data = { ok: true };
F.authDead("opening the app", "removed from the team", true);
H.eq("off the team: the book is thrown away (v6.9.262 rule kept)", dels.length === 1 && raws.length === 1 && S.data === null, true);
var n = shown.length;
F.authRefusedSave("Refused: bad token"); F.authRefusedSave("Refused: bad token");
H.eq("a held save refused for a dead token asks once per flush, not per record", shown.length, n + 1);
F.authRefusedSave("quantity must be a number");
H.eq("an ordinary refusal does not sign him out", shown.length, n + 1);
var src = H.read("team/app.src.js").replace(/\/\*[\s\S]*?\*\//g, " ");
H.ok("render() holds the sign-in screen while the sign-in is dead", /if \(S\.authDead\) \{ if \(!el\("lp"\)\) renderLogin/.test(src));
H.ok("no place clears the PIN on a refusal and leaves the token", !/S\.pin = ""; S\.data = null; S\.warmStart = false;\s*try \{ localStorage\.removeItem\(STORE\)/.test(src) && /S\.pin = ""; S\.tok = ""; renderLogin\(loginWhy\(e\)\)/.test(src));
H.ok("a pull that fails is said on the Loading screen with Sign in again", /data-act="auth-again"/.test(src) && /S\.bookWhy = \(e && e\.message\)/.test(src));
H.ok("a typed PIN starts clean, without the dead token", /S\.user = name; S\.pin = pin; S\.tok = "";/.test(src));
H.ok("his PIN typed to pass a challan renews the saved sign-in", /extra\.pin && !S\.authDead\) body\.keep = 1/.test(src));
H.done();
