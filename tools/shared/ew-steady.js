  /* ==EW-STEADY:START== */
  /* ===== THE SCREEN STAYS STILL  (30 Dec 2026) =====
     HIS WORDS: "during file upload, or while Claude is working in Chrome, every screen everywhere fluctuates; this must be fixed".
     MEASURED on the live CRM (HISAB): each background redraw took all 155 health badges off and put them back 60 ms later, so the page
     jumped 6,863 -> 6,769 -> 6,863 px; a receipt going up redrew the whole screen every second only to count its seconds; and a save made
     on ANY device makes every open screen pull the book and redraw. One block, the same in every app:
       1. a picture already on the screen is kept through a redraw, so it never blinks;
       2. a redraw nobody asked for waits while a finger is down, a list is being picked from or words are being typed (a minute at most);
       3. a record saved a moment ago is not "stuck": the red bar waits 10 seconds before it speaks, unless the save was refused. */
  (function () {
    if (window.__ewSteady) return;
    var W = window, D = document, keyAt = 0, selAt = 0, downAt = 0, upAt = 0, wait = null, timer = null, fresh = null;
    var now = function () { return Date.now(); };
    var on = function (n, f) { try { D.addEventListener(n, f, true); } catch (e) { } };
    on("input", function () { keyAt = now(); });
    on("pointerdown", function (e) { downAt = now(); selAt = e.target && e.target.tagName === "SELECT" ? now() : 0; });
    on("pointerup", function () { downAt = 0; upAt = now(); }); on("pointercancel", function () { downAt = 0; upAt = now(); });
    on("change", function () { selAt = 0; }); on("focusout", function () { selAt = 0; });
    function held() { var t = now(); return (downAt && t - downAt < 3000) || t - upAt < 350 || (selAt && t - selAt < 20000); }
    function typing() {
      var a = D.activeElement, g = a && a.tagName; if (!g || now() - keyAt > 4000) return false;
      return g === "TEXTAREA" || (g === "INPUT" && !/^(checkbox|radio|file|button|submit|range|color)$/.test(String(a.type || "").toLowerCase()));
    }
    function later(fn) {
      if (!held() && !typing()) { wait = null; fn(); return; }
      wait = { fn: fn, at: wait ? wait.at : now() };
      if (!timer) timer = setInterval(function () {
        if (wait && (held() || typing()) && now() - wait.at < 60000) return;
        clearInterval(timer); timer = null; var w = wait; wait = null; if (w) w.fn();
      }, 300);
    }
    function isFresh(list, again) {
      var t = now(), old = (list || []).some(function (x) { var a = typeof x.at === "number" ? x.at : Date.parse(x.at || ""); return x.err || !(t - a < 10000); });
      if (!list || !list.length || old) return false;
      if (!fresh && again) fresh = setTimeout(function () { fresh = null; try { again(); } catch (e) { } }, 10200);
      return true;
    }
    W.__ewSteady = { held: held, typing: typing, later: later, fresh: isFresh };
    (function hook() {
      var R = D.getElementById("root"), P = W.Element && Object.getOwnPropertyDescriptor(W.Element.prototype, "innerHTML");
      if (!P || !P.set) return; if (!R) { setTimeout(hook, 40); return; }
      Object.defineProperty(R, "innerHTML", { configurable: true, get: function () { return P.get.call(this); }, set: function (v) {
        wait = null;   /* this redraw carries the waiting one */
        var K = {}, n = 0, i, L = R.getElementsByTagName("img");
        for (i = 0; i < L.length; i++) { var s = L[i].getAttribute("src"); if (s && L[i].complete && L[i].naturalWidth) { (K[s] = K[s] || []).push(L[i]); n++; } }
        P.set.call(this, v); if (!n) return;
        L = Array.prototype.slice.call(R.getElementsByTagName("img"));
        for (i = 0; i < L.length; i++) {
          var a = L[i], q = K[a.getAttribute("src")], o = q && q.shift(), j; if (!o) continue;
          for (j = o.attributes.length - 1; j >= 0; j--) if (o.attributes[j].name !== "src" && !a.hasAttribute(o.attributes[j].name)) o.removeAttribute(o.attributes[j].name);
          for (j = 0; j < a.attributes.length; j++) if (o.getAttribute(a.attributes[j].name) !== a.attributes[j].value) o.setAttribute(a.attributes[j].name, a.attributes[j].value);
          a.parentNode.replaceChild(o, a);
        }
      } });
    })();
  })();
  /* ==EW-STEADY:END== */
