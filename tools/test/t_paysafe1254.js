/* 6.9.1254 - a payment can not be lost: sent at once, noted twice, put in the book by another device under the same id. */
var fs = require("fs"), path = require("path"), R = path.join(__dirname, "../.."), rd = function (p) { return fs.readFileSync(path.join(R, p), "utf8"); };
var pass = 0, fail = 0, ok = function (c, m) { c ? pass++ : fail++; console.log((c ? "  ok    " : "  FAIL  ") + m); };
var B = rd("tools/shared/ew-paysafe.js"), T = rd("team/app.src.js"), C = rd("collect/index.src.html");
ok(T.split(B).length === 2 && C.split(B).length === 2, "the same block, letter for letter, in the CRM and the Payment app");
ok(/"teamSave:pay": 1/.test(T) && /extra\.tab === "payments"\)\)\) return batchPush/.test(T) && /_money\) opt\.keepalive = true/.test(T) && /opts\.keepalive = true/.test(C), "a payment never waits for a document or a batch, and outlives the app");
ok(/_chgNew\) \{ try \{ psNote\(fullRow\)/.test(T) && /psNote\(row\); \} catch \(ePs\)/.test(C), "both apps send the second note");
ok(/e\.tab === "payments"; \}\)\) return 0;/.test(T), "the health colour is not published from a payment the book does not have");
var sent = [], put = [], up = true, J = [], can = {}, roles = ["admin"], said = [], ev = {}, S = { user: "A", pin: "x", data: { payments: [], audit: [] } };
var X = new Function("S", "GAS", "APP_VERSION", "PS_APP", "fetch", "psPend", "psPut", "isCancelled", "roleAny", "toast", "money", "window", "document", "setInterval", "dkey", B + ";return {note:psNote,miss:psMissing,tick:psTick,leave:psLeave,twin:psTwin};")(
  S, "u", "1", "CRM", function (u, o) { var b = JSON.parse(o.body); b._k = o.keepalive; sent.push(b); return up ? Promise.resolve({ json: function () { return Promise.resolve({ ok: true }); } }) : Promise.reject(new Error("no")); },
  function () { return J; }, function (r) { put.push(r); S.data.payments.push(r); return Promise.resolve(true); }, function (t, id) { return !!can[id]; }, function (L) { return L.some(function (r) { return roles.indexOf(r) >= 0; }); },
  function (m) { said.push(m); }, function (n) { return "Rs" + n; }, { addEventListener: function (k, f) { ev[k] = f; } }, { addEventListener: function () { }, hidden: false }, function () { }, function (x) { return String(x).toLowerCase(); });
var W = function () { return new Promise(function (r) { setTimeout(r, 15); }); }, P = { id: "P-1", client: "Client K", amount: 100000, mode: "Cash", date: "2027-01-01", _lid: "z" }, old = new Date(Date.now() - 4 * 60000).toISOString();
(async function () {
  X.note(P); X.note(P); await W();
  ok(sent.length === 1 && sent[0].tab === "audit" && sent[0].row.id === "PN-P-1" && sent[0]._k === true && JSON.parse(sent[0].row.detail).row.amount === 100000 && !("_lid" in JSON.parse(sent[0].row.detail).row), "one note, the whole payment inside, kept alive when the app closes");
  var N = Object.assign({}, sent[0].row, { createdAt: new Date().toISOString() }); S.data.audit = [N];
  ok(X.miss().length === 0, "three minutes are given to the first device");
  N.createdAt = old; ok(X.miss().length === 1, "after that it is missing");
  roles = ["sales"]; X.tick(); await W(); ok(!put.length, "an executive's phone does not put it in");
  roles = ["accounts"]; X.tick(); X.tick(); await W();
  ok(put.length === 1 && put[0].id === "P-1" && put[0].client === "Client K" && /not reached the book/.test(said[0]), "the office device puts it in once, under the same id, and says so");
  X.tick(); await W(); ok(put.length === 1 && X.miss().length === 0, "never a second time");
  S.data.payments = []; can["P-1"] = 1; ok(X.miss().length === 0, "a payment set aside on purpose stays out"); can = {};
  J = [{ tab: "payments", row: P }, { tab: "audit", row: { id: "a" } }]; ok(X.miss().length === 0, "still on its way from this device: left to it");
  sent.length = 0; X.leave(); await W(); ok(sent.length === 1 && sent[0].tab === "payments" && sent[0].row.id === "P-1" && sent[0]._k === true, "leaving the app sends what is waiting, same id");
  up = false; J = [{ tab: "payments", row: { id: "P-2", client: "B", amount: 5 } }]; sent.length = 0; X.tick(); await W(); up = true; X.tick(); await W(); X.tick(); await W();
  ok(sent.filter(function (b) { return b.row.id === "PN-P-2"; }).length === 2, "a note that did not go is sent again, then not repeated");
  J = []; S.data = { audit: [{ action: "pay:note", actor: "A", createdAt: old, detail: JSON.stringify({ row: { id: "P-1-1798816930000-1", client: "K", date: "2027-01-01", amount: 100000, mode: "Cash" } }) }], payments: [{ id: "P-1-1798822751469-2", client: "k", date: "2027-01-01", amount: "100000", mode: "Cash" }] };
  ok(X.miss().length === 0, "typed again later: the first copy is not put in beside it"); S.data.payments[0].mode = "UPI"; ok(X.miss().length === 1, "a different payment of the same amount does not hide it");
  var dr = []; S.data.payments = [{ id: "x" }]; ok(X.twin({ ok: false, twin: 1 }, { pk: "k", tab: "payments", row: { id: "x", client: "K", amount: 1 } }, function (k) { dr.push(k); }) && dr[0] === "k" && !S.data.payments.length && !X.twin({ ok: false }, { pk: "k", tab: "payments", row: {} }, function () { }), "the server says it is the older copy: dropped on that phone, and only then");
  console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);
})();
