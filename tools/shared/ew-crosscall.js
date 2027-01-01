  /* ==EWXCALL:START== THE WEEKLY CALL LIST: buys Huliot, never quoted TOTO or FIMA (1 Jan 2027, CRM 6.9.1250; one block with the Visit app since 6.9.1251 / 1.71.0).
     His rule of 6.9.800: a Huliot client is the one to bring to the showroom for TOTO and FIMA. Ten for each executive from Monday, the newest Huliot
     supply first (his bathrooms come next). What he said is kept as cross:call {say, need}; he leaves the list for four weeks, and "later", "showroom" and
     "interested" become a follow-up on the executive's own day. THIS BLOCK IS THE SAME, BYTE FOR BYTE, IN THE CRM AND THE VISIT APP (tools/shared/ew-crosscall.js). */
  var XC_N = 10, XC_REST = 28, XC_DD = { yes: 3, show: 7, later: 14 }, XC_SAY = { yes: "Interested", show: "Will come to the showroom", later: "Call later", miss: "Did not pick up", no: "Not needed" };
  var XC_NOTE = { yes: "Follow-up in 3 days", show: "Follow-up in 7 days", later: "Follow-up in 14 days", miss: "Comes again next week", no: "Asks the reason; he leaves the list" };
  function xcDay(n) { var d = new Date(); d.setDate(d.getDate() + n); return bsDay(d.toISOString()); }
  function xcMon() { return xcDay(-((new Date().getDay() + 6) % 7)); }
  function xcRows() { return ((S.data && S.data.audit) || []).filter(function (r) { return r && r.action === "cross:call"; }).map(function (r) { var d = {}; try { d = JSON.parse(r.detail || "{}") || {}; } catch (e) { } return { k: dkey(r.target), at: String(r.createdAt || ""), say: String(d.say || ""), by: r.actor || "" }; }); }
  function xcCalls() { var m = {}; xcRows().forEach(function (r) { if (!m[r.k] || r.at >= m[r.k].at) m[r.k] = r; }); return m; }
  function xcAll() {
    var C = xcCalls(), out = [], mon = xcMon();
    (S.data.clients || []).forEach(function (c) {
      if (!c || !c.name || isCancelled("clients", c.id) || (!seesAllClients() && !isMineClient(c.name))) return;
      var T = bsTaken(c.name), last = "", n = 0; Object.keys(T).forEach(function (k) { if (T[k].net && bsGroupOf(T[k].b) === "Huliot") { n += T[k].L.length; var d = T[k].L[T[k].L.length - 1].d; if (d > last) last = d; } });
      if (!n) return; var need = bsClient(c.name).none.map(function (z) { return z.g; }).filter(function (g) { return g === "TOTO" || g === "FIMA"; }), call = C[dkey(c.name)] || null, done = !!(call && bsDay(call.at) >= mon);
      if (!need.length && !done) return;
      out.push({ c: c, ex: String(c.ownedBy || c.createdBy || "No executive"), need: need, last: last, call: call, done: done, rest: !!(call && !done && call.say !== "miss" && bsAge(call.at) < XC_REST) });
    });
    return out.sort(function (a, b) { return String(b.last).localeCompare(String(a.last)) || alpha(a.c.name, b.c.name); });
  }
  function xcWeek() {   /* {name: {done, todo, all}} */
    var by = {}; xcAll().forEach(function (r) { var e = by[r.ex] = by[r.ex] || { done: [], todo: [], all: 0 }; if (r.need.length) e.all++; if (r.done) e.done.push(r); else if (!r.rest) e.todo.push(r); });
    Object.keys(by).forEach(function (k) { by[k].todo = by[k].todo.slice(0, Math.max(0, XC_N - by[k].done.length)); }); return by;
  }
  function xcLeft() { var W = xcWeek(); return Object.keys(W).reduce(function (a, k) { return a + W[k].todo.length; }, 0); }
  function xcOf(n) { return xcAll().filter(function (x) { return dkey(x.c.name) === dkey(n); })[0] || null; }
  /* what came of the calls, by executive, between two days: clients spoken to, those who said yes, then TOTO / FIMA quoted or sent AFTER the call */
  function xcStats(from, to) {
    var out = {}, first = {}, inR = function (d) { d = bsDay(d); return d >= from && d <= to; }, E = function (n) { return out[n] = out[n] || { called: 0, yes: 0, quoted: 0, won: 0 }; }, seen = {};
    xcRows().sort(function (a, b) { return a.at < b.at ? 1 : -1; }).forEach(function (r) { if (!first[r.k] || r.at < first[r.k]) first[r.k] = r.at; if (!inR(r.at)) return; (seen[r.k] = seen[r.k] || { say: r.say }); });
    (S.data.clients || []).forEach(function (c) {
      var k = c && dkey(c.name); if (!k || !first[k] || isCancelled("clients", c.id)) return; var o = E(String(c.ownedBy || c.createdBy || "No executive")), f = bsDay(first[k]), T = bsTaken(c.name);
      if (seen[k]) { o.called++; if (seen[k].say === "yes" || seen[k].say === "show") o.yes++; }
      if (bsQuotes(c.name).some(function (q) { return bsDay(q.createdAt) >= f && inR(q.createdAt) && bsSplit(q.brand).some(function (b) { return /^(TOTO|FIMA)$/.test(bsGroupOf(b)); }); })) o.quoted++;
      if (Object.keys(T).some(function (b) { return T[b].net && /^(TOTO|FIMA)$/.test(bsGroupOf(T[b].b)) && bsDay(T[b].L[0].d) >= f && inR(T[b].L[0].d); })) o.won++;
    });
    return out;
  }
  function xcWrite(r, v, why) {
    var day = XC_DD[v] ? xcDay(XC_DD[v]) : "", c = r.c;
    if (v === "no") r.need.forEach(function (g) {
      var b = groupMembers(g.toUpperCase())[0] || g, p = clientPitch(c.name, b) || {}, st = siteForClient(c.name) || {};
      save("pitch", { id: p.id || "", createdBy: p.createdBy || S.user, siteId: p.siteId || st.id || "", siteName: p.siteName || st.name || "", clientId: c.id || "", clientName: c.name, brand: b, status: "Not required", quoted: p.quoted || "", won: p.won || "", lostTo: p.lostTo || "", note: why || "" }, true);
    });
    save("audit", { id: "", createdAt: new Date().toISOString(), actor: S.user, action: "cross:call", target: c.name, detail: JSON.stringify({ say: v, need: r.need }), ip: "" }, true);
    if (day) save("followups", { id: "", createdBy: c.ownedBy || S.user, customerId: c.id || "", customerName: c.name, dueDate: day, note: r.need.join(" / ") + ": " + XC_SAY[v].toLowerCase(), status: "Open" }, true);
    _bsI = null; return day;
  }
  /* ==EWXCALL:END== */
