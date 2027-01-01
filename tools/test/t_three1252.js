/* 6.9.1252 - a partner is never picked from part of a name; no challan and no quote on a master account; one app, one window. */
var fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", ".."), rd = function (p) { return fs.readFileSync(path.join(root, p), "utf8"); }, pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ok    " + m); } else { fail++; console.log("  FAIL  " + m); } }
var T = rd("team/app.src.js").replace(/\/\*[\s\S]*?\*\//g, " "), V = rd("visit/index.src.html").replace(/\/\*[\s\S]*?\*\//g, " "), C = rd("challan/index.src.html").replace(/\/\*[\s\S]*?\*\//g, " ");
function fn(src, name) { var i = src.indexOf("function " + name + "("), d = 0, k = src.indexOf("{", i); if (i < 0) throw name; for (; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) break; } } return src.slice(i, k + 1); }
var S = { data: { associates: [{ name: "Rajan Mep", code: "PMC002", role: "PMC", mobile: "9000000002" }, { name: "Sachin", code: "PMC001", role: "PMC", mobile: "9000000001" }, { name: "Jas Kumar", code: "BL002", role: "Builder", mobile: "9000000003" }] } };
var W = new Function("S", "function partnerGone(){return false} function ppkTrade(a){return a.role.toLowerCase()}" + fn(T, "ppkWhole") + "return ppkWhole;")(S), pmc = { getAttribute: function () { return "pmc"; } };
ok(["j", "ja", "raj", "rajan", "sachi", "pmc00", "900000000", ""].every(function (q) { return !W(pmc, q); }), "part of a name, a number or a mobile picks nobody");
ok(["Rajan  Mep", "pmc002", "9000000002", "+91 90000 00002"].every(function (q) { return W(pmc, q); }), "the whole name, number or mobile does");
ok(!W(pmc, "Jas Kumar") && !W(pmc, "9000000003"), "a builder's whole name or mobile does not fill the PMC box");
ok(/ppkWhole\(t, qb\.value\)/.test(fn(T, "ppkRefill")), "and the picker asks that question");
S.data.clients = [{ name: "Big" }, { name: "Big - A", billedThrough: "Big" }, { name: "Alone" }];
var ms = function (src, n) { return new Function("S", "function mstKey(n){return String(n==null?'':n).trim().toLowerCase()} function lower(s){return mstKey(s)} function alpha(a,b){return a<b?-1:1}" + fn(src, n) + "return " + n + ";")(S); };
[["CRM", ms(T, "mstSites")], ["Visit", ms(V, "msSites")]].forEach(function (x) { ok(x[1]("big").join() === "Big - A" && !x[1]("Alone").length && !x[1]("Big - A").length && !x[1]("").length, x[0] + ": who is a master"); });
ok(/z\.step > 1 && !z\.parentId && !z\.editId && mstSites\(z\.client\)\.length\) return h \+ qzMsHtml/.test(fn(T, "viewQzWizard")), "CRM: a new quote on a master stops at the sites");
ok(/msSites\(z\.client\)\.length\) return h \+ qzMsHtml/.test(fn(V, "viewQz")), "Visit: the same");
ok(!/siteAsk\) *: *""/.test(T) && /var _msAsk = "";/.test(T) && /return false/.test(fn(C, "msAsked")), "no challan goes on the master's own account, in the CRM or the Challan app");
ok([T, V, C].every(function (s) { return /api\("siteOpen"/.test(s); }), "all three open the site on the server");
var B = rd("tools/shared/ew-onewin.js").trim();
["team/index.html", "challan/index.src.html", "visit/index.src.html", "collect/index.src.html", "service/index.src.html", "tooltrack/index.html", "toolsearch/index.html", "brand/index.html", "apps/index.html"].forEach(function (p) { ok(rd(p).split(B).length === 2, p + " carries the one-window block, letter for letter"); });
["team", "challan", "visit", "collect", "service", "tooltrack", "toolsearch", "brand"].forEach(function (d) { var j = JSON.parse(rd(d + "/manifest.webmanifest")); ok(j.id === "/ew-site-crm/" + d + "/" && j.start_url === "./" && j.launch_handler.client_mode[0] === "focus-existing", d + ": the installed app keeps its identity and comes forward"); });
console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
