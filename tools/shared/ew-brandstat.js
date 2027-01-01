  /* ==EWBRANDST:START== WHERE EACH BRAND STANDS WITH ONE CLIENT (1 Jan 2027, CRM 6.9.1249 / Visit 1.70.0 / Payment 1.125.0).
     HIS WORDS: "for each client, the system should show which brands they buy from us, which brands we quoted but did not win, and
     which brands we have not yet quoted. Brand status should update automatically when a challan is generated."
     Nothing is stored twice: the status is read off the challans, returns, quotes, per-brand answers and the follow-up rows each time.
       won   on a challan (less what came back; a tool of ours does not count), or won on a quote, or marked Won by hand
       nr    marked Not required          live  an open quote, or being talked about
       lost  quoted and not taken         none  never quoted
     THIS BLOCK IS THE SAME, BYTE FOR BYTE, IN THE CRM, THE VISIT APP AND THE PAYMENT APP (tools/shared/ew-brandstat.js). */
  var BS_OLD = 60, BS_TX = /^(PRESS(ELEC|MANUAL)|PC\d{3,}|PR\d{3,}|[IE]BS\d{2,})$/i, BS_TD = /\b(punching (tool|machine|jaw)|press(ing)? (tool|machine|jaw)|pipe cutter|reamer|bending spring)s?\b/i;
  var BS_GROUPS = [["Adani", ["adani"]], ["CPVC", ["cpvc"]], ["FIMA", ["fima"]], ["Geberit", ["geberit"]], ["Green Heat", ["green heat", "greenheat"]], ["Grundfos", ["grundfos"]],
    ["Heliroma", ["heliroma", "drp", "ppr"]], ["Huliot", ["huliot", "ht pro", "htpro", "ultra silent", "ultrasilent"]], ["INAIR", ["inair", "lunos"]], ["LEO", ["leo"]], ["MEA", ["mea"]],
    ["Oyster", ["oyster"]], ["Pentair", ["pentair"]], ["Stellar", ["stellar", "sanitaar", "sanitar"]], ["TOTO", ["toto"]]];
  var BS_RANK = { won: 5, live: 4, lost: 3, none: 2, nr: 1 }, BS_LBL = { won: "Buys from us", live: "Quoted, not won", none: "Yet to quote", lost: "Lost", nr: "Not needed" };
  var BS_INK = { won: ["#dcfce7", "#166534", "#16a34a"], live: ["#fef9c3", "#854d0e", "#eab308"], none: ["#f8fafc", "#334155", "#94a3b8"], lost: ["#fee2e2", "#991b1b", "#dc2626"], nr: ["#f1f5f9", "#64748b", "#cbd5e1"] };
  var _bsI = null, _bsSig = "";
  function bsT(k) { return (S.bsD && S.bsD[k]) || (S.data && S.data[k]) || []; }
  function bsJ(x) { try { return JSON.parse(x || "[]") || []; } catch (e) { return []; } }
  function bsSplit(x) { return String(x || "").split(/,\s*/).map(function (s) { return s.trim(); }).filter(Boolean); }
  function bsDay(v) { var t = Date.parse(String(v || "")); if (!t) return String(v || "").slice(0, 10); var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function bsAge(v) { var t = Date.parse(String(v || "")); return t ? Math.max(0, Math.floor((Date.now() - t) / 864e5)) : 0; }
  function bsDm(v) { var s = bsDay(v).split("-"); return s.length === 3 ? Number(s[2]) + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(s[1]) - 1] + (s[0] !== String(new Date().getFullYear()) ? " " + s[0].slice(2) : "") : ""; }
  function bsGroupOf(b) {
    var s = " " + String(b == null ? "" : b).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
    for (var i = 0; i < BS_GROUPS.length; i++) for (var j = 0; j < BS_GROUPS[i][1].length; j++) if (s.indexOf(" " + BS_GROUPS[i][1][j] + " ") > -1) return BS_GROUPS[i][0];
    return "";
  }
  function bsIx() {
    var sig = ["challans", "returns", "quotes", "pitch", "audit"].map(function (k) { var a = bsT(k), z = a[a.length - 1] || {}; return a.length + ":" + (z.id || ""); }).join("|") + "|" + PRODUCTS.length;
    if (_bsI && _bsSig === sig) return _bsI;
    var I = { ch: {}, q: {}, p: {}, a: {} }, at = function (m, k, z) { return m[k] || (m[k] = z); }, site = {};
    bsT("challans").forEach(function (c) {
      if (!c || isCancelled("challans", c.id) || /cancel|reject/i.test(String(c.status || ""))) return;
      var m = at(I.ch, dkey(c.customerName), {}), L = bsJ(c.itemsJson), here = {}, hb = bsSplit(c.brand);
      var add = function (b, code, q) { var k = dkey(b); if (!k) return; var e = at(m, k, { b: b, codes: {}, L: [], net: 0 }); e.codes[code] = (e.codes[code] || 0) + q; if (!here[k]) { here[k] = 1; e.L.push({ id: String(c.id), no: String(c.challanNo || ""), d: String(c.createdAt || "") }); } };
      if (!L.length) { hb.forEach(function (b) { add(b, "#" + c.id, 1); }); return; }
      L.forEach(function (i) {
        if (!i || i.job === true || BS_TX.test(String(i.code || "").trim()) || BS_TD.test(String(i.desc || i.name || ""))) return;
        add(String(i.brand || productBrandByCode(i.code) || (hb.length === 1 ? hb[0] : "")).trim(), String(i.code || i.desc || "?").trim(), Number(i.qty) || 0);
      });
    });
    bsT("returns").forEach(function (r) {
      if (!r || isCancelled("returns", r.id) || String(r.status || "").trim().toLowerCase() !== "received") return;
      var m = I.ch[dkey(r.customerName)]; if (!m) return;
      bsJ(r.itemsJson).forEach(function (i) {
        if (!i) return; var c = String(i.code || i.desc || "?").trim(), q = Number(i.qty) || 0;
        Object.keys(m).forEach(function (k) { if (q > 0 && m[k].codes[c] > 0) { var t = Math.min(q, m[k].codes[c]); m[k].codes[c] -= t; q -= t; } });
      });
    });
    Object.keys(I.ch).forEach(function (n) { Object.keys(I.ch[n]).forEach(function (k) { var e = I.ch[n][k]; e.L.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }); e.net = Object.keys(e.codes).some(function (c) { return e.codes[c] > 0; }) ? 1 : 0; }); });
    bsT("quotes").forEach(function (q) { if (q && !isCancelled("quotes", q.id)) at(I.q, dkey(q.client), []).push(q); });
    bsT("sites").forEach(function (s) { if (s && s.id) site[s.id] = s.client || s.name; });
    bsT("pitch").forEach(function (p) { if (!p || !p.brand) return; var n = dkey(p.clientName) || dkey(site[p.siteId]); if (n) { var m = at(I.p, n, {}); at(m, dkey(p.brand), []).push(p); } });
    bsT("audit").forEach(function (r) {
      if (!r || String(r.action || "") !== "quote:brand") return;
      var d = null; try { d = JSON.parse(r.detail || "{}"); } catch (e) { } if (!d || !d.qId || !d.brand) return;
      var k = String(d.qId) + "|" + dkey(d.brand), w = String(r.createdAt || "");
      if (!I.a[k] || w >= I.a[k].at) I.a[k] = { st: String(d.state || ""), at: w, by: r.actor || d.by || "", why: String(d.why || ""), auto: !!d.auto, ch: String(d.ch || ""), no: String(d.chNo || ""), on: String(d.on || ""), was: String(d.was || ""), cl: String(d.client || "") };
    });
    _bsSig = sig; return (_bsI = I);
  }
  function bsTaken(cl) { return bsIx().ch[dkey(cl)] || {}; }
  function bsQuotes(cl) { return bsIx().q[dkey(cl)] || []; }
  /* an answer the app gave by itself falls when its challan is cancelled or everything of it came back */
  function bsVoid(a, cl, b) { if (!a || !a.auto || !a.ch) return false; if (isCancelled("challans", a.ch)) return true; var t = bsTaken(cl)[dkey(b)]; return !!(t && !t.net); }
  function bsAns(q, b) { var a = bsIx().a[String(q.id) + "|" + dkey(b)]; return a && a.st && a.st !== "Open" && !bsVoid(a, q.client, b) ? a : null; }
  function bsOpenQ(q, b) { var a = bsAns(q, b); return a ? a.st === "Later" : ["Draft", "Sent", "Negotiating", "Revised"].indexOf(String(q.status || "Draft")) >= 0; }
  function bsAmt(q, b) {
    var L = bsJ(q.items), one = bsSplit(q.brand).length < 2, t = 0, hit = 0;
    L.forEach(function (i) { if (!i || i.optional || (!one && dkey(i.brand) !== dkey(b))) return; hit = 1; var d = i.disc != null && i.disc !== "" ? i.disc : (i.bd != null ? i.bd : q.discountPct); t += Math.round(Math.round((Number(i.price) || 0) * (1 - (Number(d) || 0) / 100)) * (Number(i.qty) || 0)); });
    return hit ? t : one ? Number(q.net) || 0 : 0;
  }
  function bsOne(cl, b) {
    var k = dkey(b), t = bsTaken(cl)[k], qs = bsQuotes(cl).filter(function (q) { return bsSplit(q.brand).some(function (x) { return dkey(x) === k; }); }), P = (bsIx().p[dkey(cl)] || {})[k] || [], ps = String((P[0] || {}).status || "");
    var open = qs.filter(function (q) { return bsOpenQ(q, b); }).sort(function (x, y) { return String(y.createdAt).localeCompare(String(x.createdAt)); });
    var o = { b: b, st: "none", n: 0, last: "", no: "", hand: 0, back: t && !t.net ? 1 : 0, open: open, qn: qs.length, why: String((P[0] || {}).note || "") };
    var wq = qs.some(function (q) { var a = bsAns(q, b); return a ? a.st === "Won" : q.status === "Won"; });
    if (t && t.net) { o.st = "won"; o.n = t.L.length; o.ids = t.L.map(function (x) { return x.id; }); o.last = t.L[t.L.length - 1].d; o.no = t.L[t.L.length - 1].no; }
    else if (wq || P.some(function (p) { return p.status === "Won"; })) { o.st = "won"; o.hand = 1; }
    else if (ps === "Not required" || ps === "Not applicable") o.st = "nr";
    else if (open.length || ["Pitched", "Negotiating", "Ongoing"].indexOf(ps) >= 0 || (ps === "Quoted" && !qs.length)) o.st = "live";
    else if (ps === "Lost" || qs.length) o.st = "lost";
    return o;
  }
  /* the client, brand by brand as he speaks of them: Huliot is one, HT PRO and ULTRA SILENT under it */
  function bsClient(cl) {
    var mem = {}, out = { won: [], live: [], none: [], lost: [], nr: [] }, add = function (b) { var g = bsGroupOf(b); if (g) { mem[g] = mem[g] || {}; if (!mem[g][dkey(b)]) mem[g][dkey(b)] = b; } };
    Object.keys(bsTaken(cl)).forEach(function (k) { add(bsTaken(cl)[k].b); }); bsQuotes(cl).forEach(function (q) { bsSplit(q.brand).forEach(add); });
    Object.keys(bsIx().p[dkey(cl)] || {}).forEach(function (k) { add(bsIx().p[dkey(cl)][k][0].brand); });
    bsT("brands").forEach(function (b) { if (b && b.brand && String(b.active || "Y").toUpperCase() !== "N") add(b.brand); });
    BS_GROUPS.forEach(function (G) {
      var L = Object.keys(mem[G[0]] || {}).map(function (k) { return bsOne(cl, mem[G[0]][k]); }), z = { g: G[0], st: "none", L: L, n: 0, last: "", no: "", hand: 0, open: [], back: 0, why: "" }, ids = {};
      L.forEach(function (o, i) { if (!i || BS_RANK[o.st] > BS_RANK[z.st]) z.st = o.st; });
      L.forEach(function (o) {
        (o.ids || []).forEach(function (x) { ids[x] = 1; }); if (o.last > z.last) { z.last = o.last; z.no = o.no; } if (o.back) z.back = 1;
        o.open.forEach(function (q) { z.open.push({ q: q, b: o.b }); }); if (o.st === z.st && o.why && !z.why) z.why = o.why;
      });
      z.n = Object.keys(ids).length; z.hand = z.st === "won" && !z.n ? 1 : 0; z.open.sort(function (x, y) { return String(y.q.createdAt).localeCompare(String(x.q.createdAt)); });
      out[z.st].push(z);
    });
    return out;
  }
  function bsNote(o) {
    if (o.st === "won") return o.hand ? "marked by hand" : o.n + (o.n === 1 ? " challan" : " challans") + " \u00b7 " + bsDm(o.last);
    var q = o.open && o.open[0]; if (q && q.q) { var a = bsAmt(q.q, q.b); } else if (q) { a = bsAmt(q, o.b); }
    if (o.st === "live") { if (!q) return "talked about, no quote"; var d = bsAge((q.q || q).createdAt); return money(a) + " \u00b7 " + (d ? d + (d === 1 ? " day" : " days") : "today") + (d > BS_OLD ? " \u00b7 old" : ""); }
    if (o.back) return "bought before, returned";
    return o.st === "lost" || o.st === "nr" ? String(o.why || "").slice(0, 40) : "";
  }
  /* the card in a client's account. btn(z) gives the buttons of a row; none in an app that only looks. */
  function bsPanel(cl, btn, wide) {
    var C = bsClient(cl), say = ["won", "live", "none"].map(function (k) { return { won: "buys ", live: "quoted ", none: "yet to quote " }[k] + C[k].length; }).join(" \u00b7 ");
    var sec = function (k) {
      if (!C[k].length) return k === "lost" || k === "nr" ? "" : '<div style="margin-top:10px;font-size:13px;font-weight:700;color:' + BS_INK[k][1] + '">' + BS_LBL[k] + ' \u00b7 none</div>';
      var ink = BS_INK[k], rows = C[k].map(function (z) {
        var nt = bsNote(z), nq = k === "won" && z.open.length ? ' <span style="font-size:12px;color:#854d0e;background:#fef9c3;border-radius:6px;padding:1px 6px">new quote open</span>' : "", bt = btn ? btn(z) : "";
        return '<div style="display:flex;align-items:center;gap:8px;min-height:' + (bt ? 48 : 36) + 'px;border-top:1px solid #e2e8f0;padding:2px 0;flex-wrap:wrap"><span style="flex:1 1 110px;min-width:0;font-size:14px"><b>' + esc(z.g) + '</b>' + nq + (nt ? '<div style="font-size:12px;color:' + (/old$/.test(nt) ? '#b45309' : '#64748b') + '">' + esc(nt) + '</div>' : '') + '</span>' + bt + '</div>';
      }).join("");
      return '<div class="bs-sec" style="margin-top:10px"><div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:' + ink[1] + ';background:' + ink[0] + ';border-left:4px solid ' + ink[2] + ';border-radius:6px;padding:6px 8px">' + BS_LBL[k] + ' \u00b7 ' + C[k].length + '</div>' + rows + '</div>';
    };
    return '<details id="bs_panel" class="card" style="margin:0 0 10px"' + (wide ? ' open' : '') + '><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:14px;list-style:none"><b style="font-size:15px">Brands</b><span style="font-size:13px;color:#475569">' + say + '</span></summary>' + ["won", "live", "none", "lost", "nr"].map(sec).join("") + '</details>';
  }
  /* the brand step of a quote: what he buys first, then what is quoted, then what was never quoted */
  function bsPicker(cl, brands, f, chip) {
    var seen = {}, by = { won: [], live: [], none: [], lost: [], nr: [], oth: [] };
    brands.forEach(function (b) { var k = dkey(b); if (!k || seen[k]) return; seen[k] = 1; var o = bsOne(cl, b); by[o.st === "none" && !bsGroupOf(b) ? "oth" : o.st].push(o); });
    var O = ["won", "live", "none", "lost", "nr", "oth"], L = Object.assign({ oth: "Other items" }, BS_LBL), ink = Object.assign({ oth: BS_INK.none }, BS_INK);
    if (f && !(by[f] || []).length) f = "";
    var fb = function (k, t, n) { var on = (f || "") === k; return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-act="bs-f" data-k="' + k + '" style="min-height:44px">' + t + ' <b>' + n + '</b></button>'; };
    return '<div class="chips" id="bs_f">' + fb("", "All", Object.keys(seen).length) + O.map(function (k) { return by[k].length ? fb(k, L[k], by[k].length) : ""; }).join("") + '</div>' +
      O.map(function (k) { if (!by[k].length || (f && f !== k)) return ""; return '<div style="margin:12px 0 4px;font-size:13px;font-weight:700;color:' + ink[k][1] + ';background:' + ink[k][0] + ';border-left:4px solid ' + ink[k][2] + ';border-radius:6px;padding:6px 8px">' + L[k] + '</div><div class="chips">' + by[k].map(function (o) { return chip(o.b, bsNote(o), o); }).join("") + '</div>'; }).join("");
  }
  /* ==EWBRANDST:END== */
