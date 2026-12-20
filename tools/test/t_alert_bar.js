/* 6.9.1150 - one row of alerts in four colours; the Attendance day board */
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } };
function fn(name) { const i = SRC.indexOf("function " + name + "("); let d = 0, k = SRC.indexOf("{", i);
  for (; k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}") { d--; if (!d) break; } } return SRC.slice(i, k + 1); }
const tone = SRC.match(/var AL_TONE = (\{[^;]+\});/)[1], ord = SRC.match(/var AL_ORDER = (\{[^;]+\});/)[1];
const S = { alOpen: "" };
const alBar = new Function("S", "esc", "var AL_TONE=" + tone + ",AL_ORDER=" + ord + ";" + fn("alBar") + "; return alBar;")(S, x => String(x));
let h = alBar([{ k: "a", tone: "black", label: "Idea", html: "<p>IDEA</p>" }, { k: "b", tone: "red", label: "Warn", html: "<p>WARN</p>" }, { k: "c", tone: "yellow", label: "Do", html: "" }]);
ok(h.indexOf("Warn") < h.indexOf("Idea") && h.indexOf("Do ") < 0, "red first, an empty band draws no chip");
ok(!/WARN|IDEA/.test(h), "closed: only the chips, no box");
ok(/#b91c1c/.test(h) && /#111827/.test(h) && /min-height:44px/.test(h), "his colours, a 44px tap");
S.alOpen = "b"; h = alBar([{ k: "a", tone: "black", label: "Idea", html: "<p>IDEA</p>" }, { k: "b", tone: "red", label: "Warn", html: "<p>WARN</p>" }]);
ok(/WARN/.test(h) && !/IDEA/.test(h), "a tap opens that one box only");
ok(alBar([]) === "", "nothing waiting, nothing drawn");
ok(/red: \["#b91c1c"/.test(tone) && /yellow: \["#facc15"/.test(tone) && /black: \["#111827"/.test(tone) && /green: \["#15803d"/.test(tone), "red / yellow / black / green");
ok(/'<main>' \+ _rst \+ alBar\(_al\) \+ body/.test(SRC), "the shell draws the row, not the stacked bands");
ok(/\["Attendance", \["attendance"\]\]/.test(SRC) && /attDayBoard\(S\.attD \|\| today\(\)\)/.test(SRC), "Attendance has its own chip and opens on the day board");
const alFirstN = new Function(fn("alFirstN") + "; return alFirstN;")();
ok(alFirstN('<div>&#9888; Money still waiting &mdash; not yet</div><span>57</span> x') === 57, "the count is 57, not the 9888 of the warning sign");
S.alOpen = ""; h = alBar([{ k: "hsb_fin", tone: "red", act: "hsb-tile", v: "fin", on: true, label: "Not finalised" }]);
ok(/data-act="hsb-tile" data-v="fin"/.test(h) && /border:2px solid #0f172a/.test(h), "6.9.1152: a HISAB tile is a chip that keeps its own tap");
ok(/_take\("digest"/.test(SRC) && /_chip\("unsent", "yellow"/.test(SRC) && !/h \+= hsbTileStrip\(/.test(SRC), "6.9.1152: Today's boxes and the HISAB tiles go to the row");
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
