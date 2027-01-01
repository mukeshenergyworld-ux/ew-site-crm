  /* ==EWPAYSAFE:START== A PAYMENT CAN NOT BE LOST (1 Jan 2027). HIS WORDS: "how to make sure that such payment issue not happen again ... it can
     lead to dispute with client". MEASURED that evening: a payment was typed, the device counted it (the health colour even changed), but the
     payment itself never reached the server, and no other device could know it existed. It was kept only on the device where it was typed.
     So now, word for word in the CRM and the Payment app:
       1. the payment goes at once, by itself - not behind a document upload, and the browser finishes sending it even when the app is closed;
       2. a second, separate note of it ("pay:note", the whole payment inside) goes at the same moment;
       3. leaving the app sends whatever is still waiting once more;
       4. any office device that sees a note without its payment for 3 minutes puts the payment in the book, under the SAME id - so when the first
          device sends it later it is the same row and can never count twice. A payment set aside on purpose is left alone. */
  var PS_WAIT = 180000, PS_DAYS = 10, _psBusy = 0, _psSent = {};
  function psFire(extra) {
    try {
      var b = Object.assign({ user: S.user, pin: S.pin }, extra); if (S.tok) b.tok = S.tok; try { b.app = PS_APP + " " + APP_VERSION; } catch (e) { }
      var s = JSON.stringify(b);
      return fetch(GAS, { method: "POST", keepalive: s.length < 60000, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: s }).then(function (r) { return r.json(); }).then(function (j) { return !!(j && j.ok); }).catch(function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  function psRow(row) { var o = {}; Object.keys(row || {}).forEach(function (k) { if (k.charAt(0) !== "_") o[k] = row[k]; }); return o; }
  function psNote(row) {
    if (!row || !row.id || !S.user || _psSent[row.id]) return;
    _psSent[row.id] = 1; var at = new Date().toISOString();
    var a = { id: "PN-" + row.id, createdAt: at, actor: S.user, action: "pay:note", target: String(row.client || ""), detail: JSON.stringify({ at: at, row: psRow(row) }), ip: "" };
    psFire({ action: "teamSave", tab: "audit", row: a }).then(function (ok) { if (!ok) delete _psSent[row.id]; });
  }
  function psHeld() { var m = {}; psPend().forEach(function (e) { if (e && e.tab === "payments" && e.row && e.row.id) m[String(e.row.id)] = e.row; }); return m; }
  /* the notes whose payment is not in the book */
  function psMissing(now) {
    if (!S.data || !Array.isArray(S.data.payments)) return [];
    now = now || Date.now(); var have = {}, out = [], held = psHeld();
    S.data.payments.forEach(function (p) { if (p) have[String(p.id)] = 1; });
    (S.data.audit || []).forEach(function (a) {
      if (!a || a.action !== "pay:note") return; var t = Date.parse(a.createdAt) || 0; if (now - t < PS_WAIT || now - t > PS_DAYS * 864e5) return;
      var d = {}; try { d = JSON.parse(a.detail || "{}"); } catch (e) { return; } var r = d.row;
      if (!r || !r.id || have[String(r.id)] || held[String(r.id)] || isCancelled("payments", r.id)) return;
      have[String(r.id)] = 1; out.push({ row: r, by: a.actor || "", at: a.createdAt });
    });
    /* typed again later with the same client, day, amount and mode: that one is the payment */
    return out.filter(function (x) { return !S.data.payments.some(function (p) { return p && dkey(p.client) === dkey(x.row.client) && String(p.date).slice(0, 10) === String(x.row.date).slice(0, 10) && Number(p.amount) === Number(x.row.amount) && String(p.mode || "") === String(x.row.mode || "") && psMade(p) > psMade(x.row); }); });
  }
  function psMade(r) { var m = /-(\d{13})-/.exec(String((r && r.id) || "")); return m ? Number(m[1]) : 0; }
  /* the server (V203) says this is the older copy of a payment that was typed again: it is dropped here, the book already has it */
  function psTwin(r, e, drop) {
    if (!r || !r.twin || !e || e.tab !== "payments") return false;
    drop(e.pk); var id = String((e.row || {}).id); if (S.data && S.data.payments) S.data.payments = S.data.payments.filter(function (p) { return String(p && p.id) !== id; });
    toast(money(e.row.amount) + " from " + e.row.client + " is already in the book. This older copy was not added again."); return true;
  }
  function psTick() {
    if (!S.data || !S.user || _psBusy) return;
    var H = psHeld(); Object.keys(H).forEach(function (k) { psNote(H[k]); });   /* its note did not go either: again */
    if (!roleAny(["admin", "accounts"])) return;
    var m = psMissing()[0]; if (!m) return; _psBusy = 1;
    Promise.resolve(psPut(m.row)).then(function (ok) {
      _psBusy = 0; if (!ok) return;
      toast(money(m.row.amount) + " from " + m.row.client + ", entered by " + m.by + ", had not reached the book. It is in the book now.");
      psFire({ action: "teamSave", tab: "audit", row: { id: "PR-" + m.row.id, createdAt: new Date().toISOString(), actor: S.user, action: "pay:rescue", target: String(m.row.client || ""), detail: JSON.stringify({ id: m.row.id, amount: m.row.amount, by: m.by, typed: m.at }), ip: "" } });
    }, function () { _psBusy = 0; });
  }
  function psLeave() { if (!S.user) return; var H = psHeld(); Object.keys(H).slice(0, 8).forEach(function (k) { psFire({ action: "teamSave", tab: "payments", row: psRow(H[k]) }); }); }
  try {
    window.addEventListener("pagehide", psLeave); document.addEventListener("visibilitychange", function () { if (document.hidden) psLeave(); });
    setInterval(psTick, 45000);
  } catch (e) { }
  /* ==EWPAYSAFE:END== */
