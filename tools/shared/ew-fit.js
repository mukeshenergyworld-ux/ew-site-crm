  /* ==EW-FIT:START== */
  /* ===== EVERY TABLE FITS THE SCREEN  (27 Dec 2026) =====
     HIS WORDS: "Redesign the layout of our web app screens so that no horizontal scrolling is needed and the full content fits on a
     single screen on a laptop or iPad." One helper, the same in every app, for screens 700 px and wider (a phone keeps its own layout).
     A table wider than its place is made to fit in steps, and stops at the first one that is enough:
       1. tighter cells, and words may wrap (figures and dates never do);
       2. the less needed columns move under the main name of the row, each with its heading - nothing is hidden;
       3. a grid of boxes (discounts by brand) wraps, each box under its own heading.
     No row is added and no cell is removed, so a search, a sort or a tap works as before. A strip of buttons wraps to a second line. */
  (function () {
    if (window.__ewFit) return; window.__ewFit = 1;
    var MIN = 700, FIG = /^[\s\u20b9Rs.,\d%()+\-\u2212\u2013\u2014\/:]+$/, DATE = /^\s*\d{1,2}([\/\-. ])(\d{1,2}|[A-Za-z]{3,9})\1?\d{0,4}\s*$/;
    var MONEY = /\b(to collect|due|total|amount|amt|owe[sd]?|balance|pending|net|value|still to pay|to pay|payable|debit|credit|limit|profit|stock|qty)\b/i;
    var NAME = /^(client|customer|name|staff name|site|product|item|particulars|code \/ product|description|partner|tool|party|what)/i;
    var css = document.createElement("style"); css.id = "ewfit";
    css.textContent = "@media (min-width:700px){" +
      "table.fit1{min-width:0!important;width:100%!important;table-layout:auto!important}" +
      "table.fit1>*>tr>th,table.fit1>*>tr>td{padding:6px 6px!important;white-space:normal!important;min-width:0!important}" +
      "table.fit1>*>tr>th{font-size:12px!important;letter-spacing:0!important;line-height:1.25}" +
      "table.fit1>*>tr>td.fnum{white-space:nowrap!important}" +
      "table.fit1>*>tr>td>div,table.fit1>*>tr>td>a,table.fit1>*>tr>td>b,table.fit1>*>tr>td>span:not(.pill):not(.hlp){white-space:normal!important}" +
      "table.fit1>*>tr>.fgone{display:none!important}" +
      ".fitx{margin-top:4px;display:flex;flex-wrap:wrap;gap:3px 12px;font-size:12px;font-weight:400;line-height:1.4;white-space:normal!important}" +
      ".fitx>span{display:inline-flex;flex-wrap:wrap;gap:0 4px;align-items:baseline;min-width:0;max-width:100%}.fitx .fk{color:#64748b;font-weight:600}" +
      "table.fitm,table.fitm>tbody,table.fitm>thead{display:block!important;width:100%!important;min-width:0!important}" +
      "table.fitm>*>tr{display:flex!important;flex-wrap:wrap;gap:4px 6px;padding:6px 0;border-top:1px solid #e2e8f0}" +
      "table.fitm>*>tr.fhead,table.fitm>*>tr>.fgone{display:none!important}" +
      "table.fitm>*>tr>td:not(.fgone){display:block!important;position:static!important;flex:0 0 104px;width:104px!important;min-width:0!important;max-width:104px!important;white-space:normal!important;border:0!important;padding:3px 5px!important}" +
      "table.fitm>*>tr>td:first-child{flex:1 0 100%;max-width:100%!important;font-weight:700}" +
      "table.fitm>*>tr>td[data-fh]:before{content:attr(data-fh);display:block;font-size:12px;line-height:1.25;color:#64748b;font-weight:600;white-space:normal;overflow-wrap:anywhere;min-height:30px}" +
      ".swp{display:none!important}" + ".ewstrip{flex-wrap:wrap!important;overflow-x:visible!important;row-gap:7px!important}}";
    var kids = function (r) { return Array.prototype.slice.call(r.cells || []); };
    var rowsOf = function (t) { return Array.prototype.slice.call(t.rows || []).filter(function (r) { return r.closest("table") === t; }); };
    var txt = function (e) { return String(e.textContent || "").replace(/\s+/g, " ").trim(); };
    var head = function (e) { return String(e.innerText || e.textContent || "").replace(/[\u25b2\u25bc\u25b4\u25be\u21c5\u2195]/g, "").replace(/\s+/g, " ").trim(); };
    var room = function (t) { var p = t.parentElement, s = p && getComputedStyle(p); return p ? p.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0) : 0; };
    var over = function (t, w) { return t.offsetWidth > w + 2; };
    function plan(t) {   /* what each column is, read once from the heading and the first rows */
      var R = rowsOf(t), hr = null; for (var i = 0; i < R.length && i < 3; i++) { var k = kids(R[i]); if (k.length > 3 && k.every(function (c) { return c.colSpan === 1; }) && (k[0].tagName === "TH" || R[i].parentNode.tagName === "THEAD" || (i === 0 && k.every(function (c) { return txt(c).length < 40 && !c.querySelector("button,input,select"); })))) { hr = R[i]; break; } }
      if (!hr) return null;
      var H = kids(hr), n = H.length, body = R.filter(function (r) { return r !== hr && r.cells.length === n && kids(r).every(function (c) { return c.colSpan === 1; }); }), S = body.slice(0, 14), C = [];
      for (var j = 0; j < n; j++) {
        var f = 0, b = 0, m = 0, box = 0, len = 0; S.forEach(function (r) { var c = r.cells[j], x = txt(c); if (!x || x === "\u2014" || x === "-") m++; else if (x.length < 26 && (FIG.test(x) || DATE.test(x))) f++; len += x.length; if (c.querySelector("button,select,[data-act]")) b++; if (c.querySelector("input,select")) box++; });
        C.push({ h: head(H[j]), num: f > 0 && f + m >= S.length * 0.8, btn: b > S.length * 0.4, box: box > S.length * 0.4, len: S.length ? len / S.length : 0 });
      }
      var host = -1; for (j = 0; j < Math.min(n, 5) && host < 0; j++) if (NAME.test(C[j].h)) host = j;
      if (host < 0) { var best = -1; for (j = 0; j < Math.min(n, 4); j++) if (!C[j].num && !C[j].box && C[j].len > best) { best = C[j].len; host = j; } }
      if (host < 0) host = 0;
      return { hr: hr, n: n, C: C, host: host, gone: {}, grid: n >= 12 && host === 0 && C.filter(function (c) { return c.box || c.len <= 4; }).length >= n - 3 };
    }
    function order(P) {   /* the least needed first, from the right */
      var A = [], B = [], D = [], E = []; for (var j = P.n - 1; j > 0; j--) { if (j === P.host || P.gone[j]) continue; var c = P.C[j]; if (c.btn && !c.h) E.push(j); else if (c.num && MONEY.test(c.h)) D.push(j); else if (c.num) B.push(j); else if (c.btn) E.push(j); else A.push(j); }
      return A.concat(B, E, D.length > 1 ? D.slice(0, -1) : []);
    }
    function dress(t, P) {   /* put every row, old or new, in the shape the table has now */
      rowsOf(t).forEach(function (r) {
        if (r.cells.length !== P.n || kids(r).some(function (c) { return c.colSpan !== 1; })) return; var K = kids(r), head = r === P.hr;
        if (!r.__fd) { r.__fd = {}; if (!head) K.forEach(function (c, j) { var x = txt(c); if (x && x.length < 26 && (FIG.test(x) || DATE.test(x))) c.classList.add("fnum"); }); }
        Object.keys(P.gone).forEach(function (j) {
          if (r.__fd[j]) return; r.__fd[j] = 1; var c = K[j]; c.classList.add("fgone"); if (head) { K[P.host].style.width = "30%"; return; } var x = txt(c), live = c.querySelector("button,input,select,a,img,[data-act]"); if (!live && (!x || x === "\u2014" || x === "-")) return;
          var h = K[P.host], box = null; for (var q = h.lastElementChild; q; q = q.previousElementSibling) if (q.classList.contains("fitx")) { box = q; break; }
          if (!box) { box = document.createElement("div"); box.className = "fitx"; h.appendChild(box); }
          var s = document.createElement("span"); if (P.C[j].h) { var k = document.createElement("span"); k.className = "fk"; k.textContent = P.C[j].h.charAt(0).toUpperCase() + P.C[j].h.slice(1).toLowerCase() + ":"; s.appendChild(k); }
          var v = document.createElement("span"); while (c.firstChild) v.appendChild(c.firstChild); s.appendChild(v); s.__at = +j; s.__c = c; s.__v = v; var after = null; Array.prototype.forEach.call(box.children, function (z) { if (after === null && z.__at > +j) after = z; }); box.insertBefore(s, after);
        });
      });
    }
    function gridOf(t, P) {
      t.classList.remove("fit1"); t.classList.add("fitm"); P.m = 1; P.hr.classList.add("fhead");
      rowsOf(t).forEach(function (r) { if (r === P.hr || r.cells.length !== P.n) return; kids(r).forEach(function (c, j) { if (j && P.C[j].h) c.setAttribute("data-fh", P.C[j].h); if (j && !txt(c) && !c.querySelector("*")) c.classList.add("fgone"); }); });
    }
    function fit(t) {
      var P = t.__fit, w = room(t); if (w < 560) return;
      if (P) { if (P.m) gridOf(t, P); else dress(t, P); if (!over(t, w)) return; if (P.stop) return; }
      else {
        if (!over(t, w)) return; P = plan(t); if (!P) return; t.__fit = P;
        t.classList.add("fit1"); dress(t, P); if (!over(t, w)) return;
        if (P.grid) { gridOf(t, P); return; }
      }
      if (P.m) return;
      for (var turn = 0; turn < 14 && over(t, w); turn++) {   /* the widths of the columns now say how many must go */
        var O = order(P), need = t.offsetWidth - w, got = 0, K = kids(P.hr); if (!O.length) break;
        for (var i = 0; i < O.length && got < need; i++) { got += K[O[i]].offsetWidth; P.gone[O[i]] = 1; }
        dress(t, P);
      }
      if (over(t, w)) { P.stop = 1; t.parentElement.style.overflowX = "auto"; }   /* never cut off: the last resort can be slid */
    }
    var WAS = window.innerWidth;
    function undo(t) {   /* the window got wider (an iPad turned, a window pulled open): every column goes back to its own place, then it is fitted afresh */
      var P = t.__fit; if (!P || P.m) return; t.__fit = null; t.classList.remove("fit1");
      rowsOf(t).forEach(function (r) {
        Array.prototype.slice.call(r.querySelectorAll(".fitx")).forEach(function (b) { if (b.closest("table") !== t) return; Array.prototype.slice.call(b.children).forEach(function (s) { if (s.__c) while (s.__v.firstChild) s.__c.appendChild(s.__v.firstChild); }); b.parentNode.removeChild(b); });
        kids(r).forEach(function (c) { c.classList.remove("fgone"); }); r.__fd = null; if (r === P.hr) r.cells[P.host].style.width = "";
      });
    }
    function all() {
      if (window.innerWidth !== WAS) { if (window.innerWidth > WAS) Array.prototype.forEach.call(document.querySelectorAll("table.fit1"), function (t) { try { undo(t); } catch (e) { } }); WAS = window.innerWidth; }
      if (window.innerWidth < MIN) return; if (!css.isConnected) document.head.appendChild(css);
      var L = document.querySelectorAll("table"), i; for (i = 0; i < L.length; i++) { try { if (L[i].offsetWidth && !L[i].closest("[data-nofit]")) fit(L[i]); } catch (e) { } }
      L = document.querySelectorAll('.chips,[style*="overflow-x:auto"],[style*="overflow-x: auto"],[data-strip]'); for (i = 0; i < L.length; i++) { var e = L[i]; if (e.classList.contains("ewstrip") || e.scrollWidth <= e.clientWidth + 2 || e.querySelector("table")) continue; if (getComputedStyle(e).display === "flex") e.classList.add("ewstrip"); }
    }
    var ob = null, run = function () { try { all(); } catch (e) { } if (ob) ob.takeRecords(); };
    var start = function () { if (!document.body) { setTimeout(start, 40); return; } run(); try { ob = new MutationObserver(run); ob.observe(document.body, { childList: true, subtree: true }); } catch (e) { } window.addEventListener("resize", function () { clearTimeout(window.__ewFitT); window.__ewFitT = setTimeout(run, 120); }); };
    start();
  })();
  /* ==EW-FIT:END== */
