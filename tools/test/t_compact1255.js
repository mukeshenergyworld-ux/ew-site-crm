/* 6.9.1255 - opens on HISAB; the owner-only part is one block; the client's own name is not printed as a site. */
var H = require("./harness"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "../.."), T = fs.readFileSync(path.join(R, "team/app.src.js"), "utf8"), C = fs.readFileSync(path.join(R, "collect/index.src.html"), "utf8");
var roles = "admin", F = H.lift("team", ["homeTab"], { canSee: function (t) { return roles !== "godown" && t === "billing"; }, myTabs: function () { return ["proformas", "dash"]; } }, []);
H.eq("the CRM opens on HISAB whatever is first in the list", F.homeTab(), "billing"); roles = "godown"; H.eq("a role with no HISAB keeps its own page", F.homeTab(), "proformas");
H.ok("both ways in use it", (T.match(/homeTab\(\)/g) || []).length === 3 && !/return myTabs\(\)\[0\] \|\| "dash";\n  }\n  function myTabs/.test(T));
H.ok("the Payment app opens on HISAB, which is first in its bar", !/S\.tab = "today"/.test(C) && (C.match(/S\.tab = "list"/g) || []).length >= 3 && C.indexOf('data-t="list"><b>&#8377;</b>HISAB') < C.indexOf('data-t="today"><b>'));
var G = H.lift("team", ["stSite"], { hlNorm: function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); } }, []);
H.eq("the client's own name as the site is left out", G.stSite("Test  Ji - Sec 11", "Test Ji - Sec 11", "x"), ""); H.eq("also when the account is looked at under his main name", G.stSite("Main Name", "Other", "main name"), "");
H.eq("a real site prints", G.stSite("Plot 5", "Test Ji", "Test Ji"), " \u00b7 Plot 5"); H.eq("no site, nothing", G.stSite("", "a", "a"), "");
H.ok("the account line uses it", (T.match(/stSite\(\w+\.site/g) || []).length === 1);
H.ok("the save buttons keep what their handlers read", /class="hltb" data-n/.test(T) && /class="hltb-l"/.test(T) && /class="hltb-e"/.test(T) && /data-act="adm-save" data-cl/.test(T));
var K = H.lift("team", ["resumeWork"], {}, []);
H.ok("a quote begun or a form open is unfinished work", K.resumeWork({ st: { qz: { client: "A", items: [] } } }) && K.resumeWork({ modal: "<x>", st: {} })); H.ok("just a page is not", !K.resumeWork({ st: { tab: "proformas", qz: { items: [], client: "" } } }) && !K.resumeWork(null));
H.ok("after a minute only unfinished work comes back", /if \(!resumeWork\(r\) && Date\.now\(\) - \(Number\(r\.at\) \|\| 0\) > 60000\) return "";/.test(T));
H.done();
