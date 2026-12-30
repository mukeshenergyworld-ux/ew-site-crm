/* 6.9.1233 - "0 of 8 parts up - 461 KB - 117s": a document on a line that will not carry a 64 KB part. The real docParts, a pretend line and server. */
const H = require("./harness.js"), src = H.read("team");
const DOC = Array.from({ length: 461 * 1024 }, (_, i) => String.fromCharCode(65 + (i * 7 + (i >> 9)) % 26)).join("");
function run(carry, o) {
  o = o || {}; const parts = {}, w = { t: 0, calls: 0, sizes: {}, made: null, pieces: 0, lines: [] };
  const lim = [];
  const c = {
    _upNow: { }, upStart: () => true, upEnd: () => { w.ended = 1; }, console: { log: x => w.lines.push(x) }, setTimeout: (f, ms) => { w.t += 0; Promise.resolve().then(f); },
    api: (a, b, ms) => { w.calls++;
      if (a === "docPart") { w.sizes[b.data.length] = 1; if (!b._nopieces) w.pieces++;
        if (b.data.length > carry || (o.flaky && Math.random() < o.flaky)) { w.t += ms; return Promise.reject(new Error("timed out")); }
        (parts[b.key] = parts[b.key] || {})[b.i] = b.data; if (o.drop && w.calls === o.drop) delete parts[b.key][b.i]; return Promise.resolve({ ok: true }); }
      if (b.pdfBase64) return Promise.resolve({ ok: true, url: "whole" });
      const g = parts[b.parts.key] || {}, miss = []; let s = ""; for (let i = 0; i < b.parts.n; i++) { if (g[i] == null) miss.push(i); else s += g[i]; }
      w.n = b.parts.n; if (miss.length) return Promise.resolve({ ok: false, missing: miss }); w.made = s; w.docs = (w.docs || 0) + 1; return Promise.resolve({ ok: true, url: "u", name: b.filename }); }
  };
  const F = new Function("ctx", "with (ctx) { " + H.varOf(src, "DOC_STEPS") + "\n" + H.fnOf(src, "docParts") + "\nreturn docParts; }")(c);
  return F({ pdfBase64: DOC, filename: "a.pdf" }).then(r => Object.assign(w, { r }), e => Object.assign(w, { err: String(e.message) }));
}
(async () => {
  let w = await run(1e9);
  H.ok("a good line: 8 parts of 64 KB, the document whole", w.made === DOC && w.n === 8 && w.docs === 1);
  H.ok("a part never goes by the small-pieces road", w.pieces === 0);
  w = await run(20000); H.ok("64 KB will not go: 16 KB does, the document is exact", w.made === DOC && w.docs === 1 && w.t <= 30000, w.t + " ms lost, " + w.n + " parts");
  w = await run(5000); H.ok("nor 16 KB: 4 KB does", w.made === DOC && w.docs === 1 && w.t <= 60000, w.t + " ms lost, " + w.n + " parts");
  w = await run(0); H.ok("nothing goes: said plainly within two minutes, no document made", !w.made && /Wi-Fi/.test(w.err) && w.t <= 120000 && w.ended === 1, w.t + " ms, " + w.err);
  w = await run(1e9, { drop: 5 }); H.ok("the server lost a part: only that one is sent again", w.made === DOC && w.docs === 1);
  w = await run(1e9, { flaky: 0.2 }); H.ok("a part that drops now and then is sent again", w.made === DOC && w.docs === 1, w.err);
  /* the mark on the phone */
  const store = {}, ls = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
  let now = 1e12; const D = function () { }; D.now = () => now;
  const P = new Function("ctx", "with (ctx) { var PIECE_KEY = 'ew_wire_pieces';" + H.varOf(src, "PIECE_FOR") + H.fnOf(src, "piecesOn") + H.fnOf(src, "piecesSet") + "return { on: piecesOn, set: piecesSet }; }")({ localStorage: ls, Date: D });
  store.ew_wire_pieces = "1"; H.eq("a mark from an older version is over", P.on(), false);
  P.set(true); H.eq("set now: on", P.on(), true); now += 3600001; H.eq("an hour later: off", P.on(), false); P.set(true); P.set(false); H.eq("turned off by hand", P.on(), false);
  H.done();
})();
