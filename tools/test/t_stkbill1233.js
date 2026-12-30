/* 6.9.1233 - a purchase bill reaches stock: the real matching, the real Save, against a pretend server. No figures from the book.
   Every case here is a way a bill was lost, doubled or stuck before. */
const H = require("./harness.js"), fs = require("fs"), path = require("path");
const FILE = process.env.EW_SRC || "team";      /* EW_SRC=/path/old.src.js runs the same cases on an older source */
const src = H.read(FILE), cp = x => JSON.parse(JSON.stringify(x));
const NEW = ["stkPartsOf", "stkMarkIn", "stkOpenBills", "stkRatesSave", "tbOtherFinish", "tbGoes"].filter(n => H.fnOf(src, n));
const NAMES = ["tallyNorm", "tallyCodeInName", "tallyFamilyGuess", "codeNow", "stkMatchIdx", "stkMatchLine", "stkTallyOpen", "stkWaiting", "stkBilledRefs", "stkBkFind", "stkNoNorm", "stkNoTail", "stkNoSame", "stkSupNorm", "stkBillLines", "stkBillKey", "stkReceivedFor", "tbPicked", "fimaFinOf"].concat(NEW);
const a0 = src.indexOf('if (act === "tb-submit") {'), a1 = src.indexOf('if (act === "imp-parse")', a0);
const SUBMIT = "function submit(act, t) {" + src.slice(a0, a1) + "}";

const CAT = [
  { code: "9101-i", desc: "HT PIPE 75", brand: "Huliot", family: "HT", price: 900 },
  { code: "9102-i", desc: "HT PIPE 50", brand: "Huliot", family: "HT", price: 500 },
  { code: "9103", desc: "HT BEND 50", brand: "Huliot", family: "HT", price: 90 },
  { code: "9104-i", desc: "HT TEE", brand: "Huliot", family: "HT", price: 90, was: ["9105"] },
  { code: "9105-I", desc: "HT TEE OTHER", brand: "Huliot", family: "HT", price: 95 },
  { code: "F9067CR", desc: "Hand shower", brand: "FIMA", family: "Shower", price: 7600 }
];
const line = (sl, pn, q, o) => Object.assign({ sl, partNo: pn, desc: "T " + pn, qty: q, rate: 10, net: 10, unit: "pcs", amount: q * 10 }, o || {});
const bill = (no, lines, o) => Object.assign({ billNo: no, supplier: "Huliot Pipes & Fittings", key: "Huliot Pipes & Fittings / " + no, date: "2026-12-28", total: lines.reduce((a, l) => a + l.amount, 0), lines }, o || {});

/* the app's own save against a server that writes a row under its id, as stockSave does */
function world(opt) {
  opt = opt || {};
  const srv = { rows: cp(opt.stock || []), log: [], fail: opt.fail || (() => null) };
  const put = r => { const i = srv.rows.findIndex(x => x.id === r.id); if (i >= 0) srv.rows[i] = cp(r); else srv.rows.push(cp(r)); };
  const ctx = {
    S: { user: "T", stock: cp(opt.stock || []), imp: null, data: { challans: [], returns: [] } }, PRODUCTS: cp(CAT), CODE_WAS: opt.was || {}, _stkSaving: 0, _stkDupSaves: 0, STOCK_LOADED: true, keepScroll: false,
    roleIs: r => r === (opt.role || "admin"), roleAny: a => a.indexOf(opt.role || "admin") >= 0, tbKeep: () => {}, today: () => "2026-12-30",
    toast: m => { ctx.said = m; }, plural: (n, w) => n + " " + w + (n === 1 ? "" : "s"), nAmt: v => Number(v) || 0, findProduct: v => ctx.PRODUCTS.find(p => p.code === v) || null, stkCodesApply: rs => rs.forEach(x => { if (x.ok && x.op === "rename") { const p = ctx.PRODUCTS.find(q => q.code === x.from); if (p) p.code = x.to; } }),
    stkInHtml: () => "", el: () => null, render: () => {}, renderBg: () => {}, stkFresh: () => {}, ensureStock: () => { ctx.S.stock = cp(srv.rows); }, stkReload: () => { ctx.S.stock = cp(srv.rows); }, loadCatalog: () => {}, save: () => Promise.resolve({ ok: true }), window: { scrollTo: () => {} }, esc: x => x, money: x => x, qShow: x => x,
    setTimeout: (f) => { Promise.resolve().then(f); return 1; },
    api: (a, b) => {
      srv.log.push(a === "stockSave" ? b.row.type : a);
      const one = r => { const f = srv.fail(r, srv); if (f === "lost") { put(r); throw new Error("no answer"); } if (f === "down") throw new Error("no answer"); if (f) return { ok: false, error: f }; put(r); return { ok: true, id: r.id }; };
      return Promise.resolve().then(() => a === "stockSave" ? one(b.row) : a === "multi" ? { ok: true, results: b.calls.map(c => one(c.row)) } : a === "catalogCode" ? { ok: true, results: b.ops.map(o => ({ ok: true, op: o.op, from: o.from, to: o.to, code: o.product && o.product.code })) } : { ok: true });
    }
  };
  ["stkNoNorm"].forEach(() => {});
  const vars = ["FIMA_FIN_RE"].map(v => H.varOf(src, v)).join("\n"), code = NAMES.map(n => H.fnOf(src, n)).join("\n");
  const F = new Function("ctx", "with (ctx) { " + vars + "\n" + code + "\n" + SUBMIT + "\nreturn {" + NAMES.join(",") + ", submit: submit}; }")(ctx);
  const settle = async () => { for (let i = 0; i < 400; i++) await Promise.resolve(); await new Promise(r => setImmediate(r)); for (let i = 0; i < 400; i++) await Promise.resolve(); };
  const go = async bills => { if (bills) ctx.S.imp = { step: "tally", bills: F.stkTallyOpen(bills) }; F.submit("tb-submit", {}); await settle(); };
  const qty = () => { ctx.S.stock = cp(srv.rows); const m = {}; F.stkBillLines().forEach(l => { const c = l.code || l.c; m[c] = (m[c] || 0) + (Number(l.qty != null ? l.qty : l.q) || 0); }); return m; };
  return { ctx, F, srv, go, qty };
}
const n = (w, t) => w.srv.rows.filter(r => r.type === t).length;

(async () => {
  let w = world(), ix = w.F.stkMatchIdx(), m = pn => { const l = w.F.stkMatchLine({ partNo: pn, desc: "zz" }, ix); return l.state + ":" + l.code; };
  H.eq("Huliot prints the code without -i: it matches", m("9101"), "close:9101-i");
  H.eq("an exact code is exact", m("9103"), "ok:9103");
  H.eq("the other way round, -i on the bill only", m("9103-i"), "close:9103");
  H.eq("two products answer to it: a person picks", m("9105").split(":")[0], "pick");
  H.eq("an unknown code stays unknown", m("77777"), "none:");

  w = world(); await w.go([bill("A/1", [line(1, "9101", 5), line(2, "9103", 7), line(3, "404", 9)])]);
  let q = w.qty();
  H.ok("matched lines go in, the unknown one waits", q["9103"] === 7 && (q["9101-i"] === 5 || q["9101"] === 5) && n(w, "billwait") === 1, JSON.stringify(q));
  H.ok("and the screen says which line stayed out, and why", !!(w.ctx.S.stkIn && w.ctx.S.stkIn.bills[0].open.length === 1 && /not in the CRM/.test(w.ctx.S.stkIn.bills[0].open[0].why)));

  w = world(); await w.go([
    bill("B/1", [line(1, "9103", 4)]),
    bill("B/2", [line(1, "500", 1, { mode: "new", nb: { code: "500", desc: "x", brand: "Huliot", family: "HT", price: "" } })]),
    bill("B/3", [line(1, "501", 1, { pick: "NOSUCH" })]),
    bill("B/4", [line(1, "9103", 6)])].map(b => b));
  w.ctx.S.imp && w.ctx.S.imp.bills;
  H.eq("one unfinished line does not stop the other bills", w.qty()["9103"], 10);

  w = world(); const twice = () => [bill("C/1", [line(1, "9103", 4), line(2, "9102", 2)])];
  await w.go(twice()); await w.go(twice()); q = w.qty();
  H.ok("the same bill uploaded twice counts once", q["9103"] === 4 && n(w, "bill") === 1, JSON.stringify(q));

  w = world(); const part = () => [bill("D/1", [line(1, "9103", 4), line(2, "404", 2)])];
  await w.go(part()); await w.go(part()); q = w.qty();
  H.eq("a bill in stock in part, uploaded again: its lines are not put in twice", q["9103"], 4);
  w.ctx.PRODUCTS.push({ code: "404", desc: "now added", brand: "Huliot", price: 5 }); w.ctx.S.stock = cp(w.srv.rows);
  await w.go(part()); q = w.qty();
  H.ok("once the product exists, the last line goes in and the bill closes", q["9103"] === 4 && q["404"] === 2 && Object.keys(w.F.stkBilledRefs()).length === 1, JSON.stringify(q));

  let first = true; w = world({ fail: r => r.type === "bill" && first ? ((first = false), "lost") : null });
  await w.go(twice()); q = w.qty();
  H.ok("saved but the answer was lost: asked again, one row", q["9103"] === 4 && n(w, "bill") === 1, JSON.stringify(q));

  let down = true; w = world({ fail: r => r.type === "bill" && down ? "down" : null });
  await w.go(part());
  H.ok("quantities not saved: nothing else of that bill is written", w.srv.rows.length === 0, w.srv.rows.map(r => r.type).join());
  H.ok("and the bill stays on the screen", !!(w.ctx.S.imp && w.ctx.S.imp.bills.length === 1 && w.ctx.S.stkIn.bills[0].err));
  down = false; await w.go(); q = w.qty();
  H.ok("Save again puts it in, once", q["9103"] === 4 && n(w, "bill") === 1 && n(w, "billwait") === 1, JSON.stringify(q));

  let noWait = true; w = world({ fail: r => r.type === "billwait" && noWait ? "refused" : null });
  await w.go(part()); noWait = false;
  H.ok("the open lines were not kept: said, and still on the screen", !!(w.ctx.S.imp && w.ctx.S.stkIn.bills[0].warn));
  await w.go(); q = w.qty();
  H.ok("Save again keeps them, and the first part is not doubled", q["9103"] === 4 && n(w, "billwait") === 1, JSON.stringify(q));

  w = world(); await w.go([bill("E/1", [line(1, "9103", 1), line(2, "9101", 1)]), bill("E/2", [line(1, "9103", 2)])]);
  const L = w.srv.log, lastBill = L.lastIndexOf("bill"), firstRate = L.findIndex(x => x === "rate" || x === "multi");
  H.ok("every bill's quantities go before any rate", lastBill >= 0 && firstRate > lastBill, L.join(" "));
  H.eq("the rates are all there", n(w, "rate"), 3);

  w = world({ role: "accounts" }); await w.go([bill("F/1", [line(1, "9101", 5), line(2, "404", 1, { pick: "9103" })])]); q = w.qty();
  H.ok("accounts: a match goes in at once, a suggestion waits for the owner", q["9101-i"] === 5 && !q["9103"] && w.srv.log.indexOf("catalogCode") < 0 && /owner/.test(w.ctx.S.stkIn.bills[0].open[0].why), JSON.stringify(q));

  w = world(); await w.go([bill("G/1", [line(1, "F9067SN", 1, { prop: { mode: "", pick: "F9067CR" } })], { supplier: "Fima", key: "Fima / G/1" })]);
  H.ok("a satin finish never renames the chrome one", w.srv.log.indexOf("catalogCode") < 0 && !w.qty()["F9067CR"] && !w.qty()["F9067SN"], w.srv.log.join(" "));

  w = world(); w.ctx._stkSaving = 1; await w.go(twice());
  H.eq("Save pressed again while saving writes nothing", w.srv.rows.length, 0);

  if (H.fnOf(src, "stkOpenBills")) {
    w = world(); await w.go(part()); w.ctx.S.stock = cp(w.srv.rows);
    const before = w.srv.rows.length; w.ctx.S.imp = { step: "tally", bills: w.F.stkOpenBills() }; await w.go();
    H.eq("opened from the waiting list and saved with nothing new: no new row", w.srv.rows.length, before);
  }

  /* the copy on the screen has an age */
  const fresh = (o) => { const c = Object.assign({ S: { stock: [{ id: 1, qty: 1 }], tab: "stock" }, STOCK_LOADED: true, STOCK_LOADING: false, _stkSaving: 0, _stkFreshOn: 0, _stkAt: 0, _stkTok: 1, _stkCtx: 1, document: { hidden: false }, renderBg: () => { c.drew = 1; }, codesIn: () => {}, stkLinesFill: () => {}, keepScroll: false }, o || {}); return c; };
  if (H.fnOf(src, "stkFresh")) {
    const run = async c => { H.lift(FILE, ["stkFresh", "stkSig", "stkOnScreen"], c).stkFresh(1000); await new Promise(r => setImmediate(r)); };
    let c = fresh({ api: () => Promise.resolve({ ok: true, rows: [{ id: 1, qty: 9 }] }) }); await run(c);
    H.ok("an open screen takes the new quantities by itself", c.S.stock[0].qty === 9 && c.drew === 1);
    c = fresh({ api: () => Promise.resolve({ ok: false }) }); await run(c); H.eq("a failed read keeps the old figures", c.S.stock[0].qty, 1);
    c = fresh({ api: () => { c.S.stock = c.S.stock.concat([{ id: 2, qty: 3 }]); return Promise.resolve({ ok: true, rows: [{ id: 1, qty: 1 }] }); } }); await run(c);
    H.eq("a read overtaken by a save here is thrown away", c.S.stock.length, 2);
    c = { S: { stock: [], tab: "stock" }, STOCK_LOADED: false, STOCK_LOADING: false, STOCK_FAIL: false, _stkFailAt: 0, _stkTok: 0, _stkAt: 0, _stkCtx: null, calls: 0, api: () => { c.calls++; return Promise.resolve({ ok: false, error: "busy" }); }, renderBg: () => {}, codesIn: () => {}, stkLinesFill: () => {}, stkBillNag: () => {} };
    const E = H.lift(FILE, ["ensureStock", "stkOnScreen", "stkFresh", "stkSig"], c); E.ensureStock(); await new Promise(r => setImmediate(r)); E.ensureStock(); E.ensureStock();
    H.ok("a refusal is a failure, not an empty godown, and is not asked again on every paint", c.STOCK_LOADED === false && c.STOCK_FAIL === true && c.calls === 1, c.calls + " calls");
  } else H.ok("an open screen takes the new quantities by itself", false, "stock is read once");
  H.done();
})().catch(e => { console.log("  FAIL  the test itself broke - " + (e && e.stack || e)); process.exit(1); });
