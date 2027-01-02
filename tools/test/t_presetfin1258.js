/* 6.9.1258 - the preset of each brand on the bill at Finalise, changed from there with the PIN. */
var H = require("./harness"), T = require("fs").readFileSync(require("path").join(__dirname, "../../team/app.src.js"), "utf8");
var NOW = { toto: 47, drp: 0 }, THEN = { toto: 45, drp: 0 };
var F = H.lift("team", ["hsbPresetCell"], { discRowOn: function (c, b, d) { var m = d === "now" ? NOW : THEN, k = b.toLowerCase(); return k in m ? { pct: m[k] } : null; }, today: function () { return "now"; }, presRealBrand: function (b) { return b !== "Accessory"; }, pctTxt: function (x) { return x + "%"; }, esc: String }, []);
var P = { cl: "A", id: "c9", day: "old" }, c = function (n, d, e) { return F.hsbPresetCell({ name: n, disc: d }, P, e !== 0); };
H.ok("the preset now, and the other one it was that day", /47%/.test(c("TOTO", 47)) && /45% that day/.test(c("TOTO", 47)));
H.ok("amber when this bill is at another figure, not when it is the same", /#b45309/.test(c("TOTO", 40)) && !/#b45309/.test(c("TOTO", 47)));
H.ok("no preset: said in red, with Set", /not set/.test(c("INAIR", 40)) && />Set<\/button>/.test(c("INAIR", 40))); H.ok("0% saved on purpose is a figure, not missing", /0%/.test(c("DRP", 0)) && />Change<\/button>/.test(c("DRP", 0)));
H.ok("a heading that is not a brand, and labour, ask nothing", !/button/.test(c("Accessory", 0)) && F.hsbPresetCell({ job: 1, name: "x" }, P, 1) === ""); H.ok("who may not change it sees no button", !/button/.test(c("TOTO", 47, 0)));
H.ok("it opens the one preset sheet and comes back to this challan", /data-act="dpe-open"[^>]*data-back="c9"/.test(c("TOTO", 47)) && /act === "dpe-back"/.test(T) && /P\.hold\.modal = modalAddToHisab\(P\.back\)/.test(T));
var N = {}, D = []; (T.match(/^  function \w+\(/gm) || []).forEach(function (x) { if (N[x]) D.push(x.trim()); N[x] = 1; });
H.eq("no two functions of the CRM carry one name (the later one silently wins)", D.join(), "");
H.ok("the preset sheet keeps the ceiling of a brand", /discOverCeil\(P\.brand, o\.pct\)/.test(T));
H.done();
