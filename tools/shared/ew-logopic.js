  /* ==EW-LOGOPIC:START== */
  /* ===== THE LOGO IS NOT A SIGNED RECEIPT  (31 Dec 2026) =====
     HIS WORDS, over a client's hisab: "energy world logo is showing instead of receipt attached, fix this permanently".
     MEASURED: 5 of 627 filed receipts were the firm's own logo. A receipt given as a PDF was read by taking the FIRST picture in it,
     and the first picture in our own challan PDF is the logo at its top. The same block in the CRM, Challan and Payment apps:
       ewIsLogo(b64)  - is this picture the logo (a 16 x 9 copy compared with the logo's; the 5 scored 0.98 and over, the next picture 0.46)
       ewLogoBad(id)  - was this filed receipt found to be the logo: it then counts as NO receipt, so it is asked for again. Nothing is deleted.
       ewLogoScan()   - looks at each filed receipt's small picture once per device, a few at a time, when the app is idle. */
  var EW_LOGO_REF = "/f39/v7+/v7+/v7+/v7+/v7+/v7+/f7+/f79/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+////////7vbsvuG8kc6KZbdgR6lAQ6c9fMR58/r1/////////////////////v7+////////8fjwisaPKJg6L5k7OKE5P6g3Q6k3kM6Q/////////////////////v7+////////////////qtazEIU9Eoc8G407JJQ6QqlS/////////////////////v7+////////////////////rdG2DG84BnE2B3Y4OJpebruMX7SAtd3E/////////v7+////////2+bt0t/p5u7z4erxstDCb5Z5i5R95NzV89jV3c3F5fPr/////////v7+////////3efv1OHqt83cx9jjoLzR+Pb37cK/8dXT8tjW8dPS/////////////v7+9/f40M7Z3t3l9fX37tTS7tbU6cjF8uDe7dLQ7tTT8NvZ7tXS7dTT79bU/v7+/f39/v7+/v7+/v7+/v7+/v7+/v7+/f39/v7+/v7+/v7+/f7+/v7+/v7+/v7+/v7+", _elRef = null, _elBad = null, _elSeen = {}, _elOn = false;
  function ewPicVec(b64) {
    return new Promise(function (res) {
      if (!b64) return res(null); var im = new Image();
      im.onload = function () { try {
        var c = document.createElement("canvas"); c.width = 16; c.height = 9; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 16, 9); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, 16, 9);
        var d = x.getImageData(0, 0, 16, 9).data, v = []; for (var i = 0; i < d.length; i += 4) v.push(d[i], d[i + 1], d[i + 2]); res(v);
      } catch (e) { res(null); } };
      im.onerror = function () { res(null); }; im.src = /^data:/.test(b64) ? b64 : "data:image/jpeg;base64," + b64;
    });
  }
  function ewPicLike(a, b) {
    if (!a || !b || a.length !== b.length) return 0; var n = a.length, p = 0, q = 0, r = 0, s = 0, t = 0, i;
    for (i = 0; i < n; i++) { p += a[i]; q += b[i]; } p /= n; q /= n;
    for (i = 0; i < n; i++) { var u = a[i] - p, w = b[i] - q; r += u * w; s += u * u; t += w * w; } return s && t ? r / Math.sqrt(s * t) : 0;
  }
  function ewIsLogo(b64) {
    if (!_elRef) { var z = atob(EW_LOGO_REF); _elRef = []; for (var i = 0; i < z.length; i++) _elRef.push(z.charCodeAt(i)); }
    return ewPicVec(b64).then(function (v) { return ewPicLike(v, _elRef) > 0.85; });
  }
  function ewLogoMem() { if (!_elBad) { try { _elBad = JSON.parse(localStorage.getItem("ew_logo_bad2") || "null"); } catch (e) { } _elBad = _elBad && _elBad.bad ? _elBad : { at: "", bad: {} }; } return _elBad; }
  function ewLogoBad(id) { return !!(id && ewLogoMem().bad[id]); }
  /* rows: the audit rows of the book. done() is called only when a new one was found. */
  function ewLogoScan(rows, done) {
    if (_elOn) return Promise.resolve(0);
    var m = ewLogoMem(), L = (rows || []).filter(function (r) { return r && r.action === "challan:proof" && r.id && !_elSeen[r.id] && !m.bad[r.id] && (!m.at || String(r.createdAt || "") > m.at); });
    if (!L.length) return Promise.resolve(0);
    _elOn = true; var i = 0, found = 0, top = m.at;
    return new Promise(function (res) {
      var step = function () {
        var part = L.slice(i, i + 12); i += 12;
        Promise.all(part.map(function (r) {
          /* only a receipt filed with its photograph on its own (pic): there the small picture IS that photograph. On six older ones the
             small picture is the logo but the document holds the real signed paper - opened and looked at, 31 Dec 2026 - so they stand. */
          var t = ""; try { var dd = JSON.parse(r.detail || "{}"); t = dd.pic ? String(dd.thumb || "") : ""; } catch (e) { }
          _elSeen[r.id] = 1; if (String(r.createdAt || "") > top) top = String(r.createdAt || "");
          return t ? ewIsLogo(t).then(function (y) { if (y) { m.bad[r.id] = 1; found++; } }) : null;
        })).then(function () {
          if (i < L.length) { setTimeout(step, 30); return; }
          _elOn = false; m.at = top ? new Date(Date.parse(top) - 172800000).toISOString() : ""; try { localStorage.setItem("ew_logo_bad2", JSON.stringify(m)); } catch (e) { }
          if (found && done) { try { done(); } catch (e) { } } res(found);
        });
      }; step();
    });
  }
  /* ==EW-LOGOPIC:END== */
