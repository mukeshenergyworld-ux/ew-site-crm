/* ==EWONEWIN:START== ONE APP, ONE WINDOW (1 Jan 2027). Word for word in every staff app and the Apps page.
   What a browser allows: (1) a link from one of our pages can go back to the tab it opened before, without reloading it; (2) an installed
   app is brought forward by launch_handler in its manifest; (3) a page opened by hand can only SAY it is already open elsewhere - no browser
   lets one tab jump to another, or close a tab it did not open. So: 1 and 2 are done, and 3 is said in one line. */
(function () {
  try {
    var mm = /\/([a-z]+)\/(?:index\.html)?$/.exec(location.pathname); if (!mm || window.top !== window) return;
    if (/[?&]sitelead=1(?:&|$)/.test(location.search) || window.name === "ewsitelead") return;
    var NM = { team: "CRM", challan: "Challan", visit: "Visit & Quote", collect: "Payment", service: "Service", tooltrack: "Tool Tracking", toolsearch: "Tool Search", brand: "Brand Followup", apps: "Apps" };
    var dir = mm[1], root = location.pathname.slice(0, mm.index + 1), me = Date.now() + "-" + Math.random().toString(36).slice(2), t0 = Date.now();
    var mq = function (q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } };
    var inApp = mq("(display-mode: standalone)") || window.navigator.standalone === true, desk = mq("(pointer: fine)");
    if (!window.name) window.name = "ew-" + dir;
    /* an installed app that was brought forward: go to what the link asked for, and leave the screen alone when it asked for nothing */
    if (window.launchQueue && window.launchQueue.setConsumer) window.launchQueue.setConsumer(function (p) {
      if (!p || !p.targetURL || Date.now() - t0 < 6000) return;
      var u = new URL(p.targetURL), q = u.search.replace(/[?&][uv]=\d+/g, "");
      if (q) location.assign(u.href); else if (u.hash && u.hash !== location.hash) location.hash = u.hash;
    });
    /* a link to another of our apps: the tab opened before is used again, as it stands */
    document.addEventListener("click", function (ev) {
      if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || inApp) return;
      var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null; if (!a || a.origin !== location.origin || a.hasAttribute("download")) return;
      var rest = a.pathname.indexOf(root) === 0 ? /^([a-z]+)\/(?:index\.html)?$/.exec(a.pathname.slice(root.length)) : null;
      if (!rest || !NM[rest[1]] || rest[1] === dir || (a.target !== "_blank" && !desk)) return;
      var w = null; try { w = window.open("", "ew-" + rest[1]); } catch (e) { } if (!w) return;
      ev.preventDefault();
      var at = ""; try { at = w.location.pathname; } catch (e) { }
      if (at !== a.pathname || a.search || a.hash) w.location.href = a.href;
      try { w.focus(); } catch (e) { }
    });
    if (!window.BroadcastChannel) return;
    var bc = new BroadcastChannel("ew-one-window"), said = 0, kept = ""; try { kept = sessionStorage.getItem("ewOneKeep") || ""; } catch (e) { }
    var flash = function () { var was = document.title; document.title = "\uD83D\uDC49 " + NM[dir] + " is here"; try { window.focus(); } catch (e) { } setTimeout(function () { document.title = was; }, 12000); };
    var bar = function (app) {
      if (said || kept || !document.body) return; said = 1;
      var b = document.createElement("div"); b.id = "ew_onewin"; b.setAttribute("role", "status");
      b.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:2147483000;max-width:620px;margin:0 auto;background:#1e293b;color:#fff;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.4;display:flex;flex-wrap:wrap;gap:8px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.3)";
      var s = document.createElement("span"); s.style.cssText = "flex:1 1 220px"; s.textContent = NM[dir] + " is already open " + (app ? "in its own app window." : "in another tab.");
      var mk = function (txt, bg, fn) { var x = document.createElement("button"); x.type = "button"; x.textContent = txt; x.style.cssText = "min-height:44px;padding:0 14px;border:0;border-radius:10px;font-size:14px;font-weight:700;color:#fff;background:" + bg; x.onclick = fn; return x; };
      var go = mk("Close this one", "#0f766e", function () {
        bc.postMessage({ t: "show", d: dir }); window.close();
        setTimeout(function () { go.remove(); s.textContent = "The browser does not let this page close itself. Please close it (" + (desk ? (/Mac/.test(navigator.platform) ? "\u2318 W" : "Ctrl + W") : "swipe it away") + "). The open one is marked \uD83D\uDC49 in its tab name."; }, 400);
      });
      b.appendChild(s); b.appendChild(go);
      b.appendChild(mk("Keep both", "#475569", function () { try { sessionStorage.setItem("ewOneKeep", "1"); } catch (e) { } b.remove(); }));
      document.body.appendChild(b); setTimeout(function () { if (b.parentNode) b.remove(); }, 30000);
    };
    bc.onmessage = function (e) {
      var d = (e && e.data) || {}; if (d.d !== dir || d.from === me) return;
      if (d.t === "hi") bc.postMessage({ t: "here", d: dir, from: me, to: d.from, app: inApp });
      else if (d.t === "here" && d.to === me) bar(d.app);
      else if (d.t === "show" && !said) flash();
    };
    if (!kept && dir !== "apps") setTimeout(function () { bc.postMessage({ t: "hi", d: dir, from: me }); }, 1200);
  } catch (eOne) { }
})();
/* ==EWONEWIN:END== */
