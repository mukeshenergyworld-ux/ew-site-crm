/* 6.9.1223 - "click and enter product pic url ... permanently, also to click and change item pic if found wrong, by admin only" */
var H = require("./harness.js"), fs = require("fs"), path = require("path"), js = fs.readFileSync(path.join(__dirname, "..", "..", "team/app.src.js"), "utf8");
function W(role) { return H.lift("team", ["picCan", "picCell"], { _picIx: null, PRODUCTS: [{ code: "A1", pic: "" }, { code: "A2", pic: "https://x/a.jpg" }], roleIs: function (r) { return r === role; }, esc: String, fimaPicWrap: function (c, h) { return h; } }); }
var a = W("admin"), s = W("sales");
H.ok("admin: an empty one can be tapped, and says so", /data-picedit="A1"/.test(a.picCell({ code: "A1", pic: "" })) && /\+ add<br>photo/.test(a.picCell({ code: "A1", pic: "" }))); H.ok("admin: a wrong one can be tapped", /<img[^>]*data-picedit="A2"/.test(a.picCell({ code: "A2", pic: "https://x/a.jpg" })));
H.ok("everybody else: as before", s.picCell({ code: "A1", pic: "" }) === '<div class="noimg">no<br>photo</div>' && !/picedit/.test(s.picCell({ code: "A2", pic: "z" }))); H.ok("not on the price list: nothing to tap", !/picedit/.test(a.picCell({ code: "ZZ", pic: "" })));
var e = H.fnOf(js, "picEdit"); H.ok("the picture alone is sent, never the whole product", /api\("catalogPic"/.test(e) && !/catalogSave/.test(e)); H.ok("on the record, with the old link", /auditFact\("product:pic"/.test(e) && /was: r\.was/.test(e)); H.ok("the door checks the role again", /if \(!picCan\(code\)\) return;/.test(e));
H.done();
