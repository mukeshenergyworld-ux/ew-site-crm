/* CRM 6.9.1099 - quarter extra: EVERY month of the quarter at 60 x salary = +0.25%, at 80 x = +0.5%, on the whole quarter. */
var H = require("./harness.js");
function run(nets, ym) {
  var ctx = { xpRule: function () { return { qmult: [60, 80] }; }, xpPay: function () { return { salary: 20000 }; }, XP_QPCT: [0.25, 0.5],
    xpMonth: function (n, mm) { var v = nets[Number(mm.slice(5, 7)) - 1]; return { net: v, cnt: v, ip: { paid: v, lap: 0 } }; } };
  return H.lift("team", ["xpQuarter"], ctx, []).xpQuarter("V", ym);
}
var a = run([1300000, 1250000, 1400000], "2027-03");
H.ok("all three months >= 60 x (12 L): +0.25% on 39.5 L = 9,875", a.qk === 0 && Math.round(a.extra) === 9875);
var b = run([1700000, 1650000, 1600000], "2027-03");
H.ok("all three >= 80 x (16 L): +0.5% on 49.5 L = 24,750", b.qk === 1 && Math.round(b.extra) === 24750);
var c = run([2500000, 1100000, 1500000], "2027-03");
H.ok("one month below 60 x: nothing, however big the total", c.qk === -1 && c.extra === 0);
var d = run([1300000, 1250000, 0], "2027-02");
H.ok("mid-quarter: not paid yet, but still on track for level 1", d.qk === -1 && d.alive[0] === true && d.alive[1] === false);
var s = H.read("team");
H.ok("from Q1 2027, not Dec 2026", /\{ from: "2026-12", mult: \[30, 40, 50, 60, 80\], qmult: \[\], grace: 2 \}/.test(s) && /\{ from: "2027-01", mult: \[30, 40, 50, 60, 80\], qmult: \[60, 80\]/.test(s) && /XP_QPCT = \[0\.25, 0\.5\]/.test(s));
H.done();
