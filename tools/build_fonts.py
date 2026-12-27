"""The one font of every Energy World app and PDF: IBM Plex Sans Condensed (SIL OFL 1.1). 27 Dec 2026, his words: "ok use IBM font".
Usage: python3 tools/build_fonts.py <folder of @ibm/plex-sans-condensed>  <folder of @fontsource/ibm-plex-sans-devanagari>
Writes the same small set into every app: woff2 for the screen (400, 600, 700), and TTF PP_R / PP_B / PP_I for jsPDF."""
import sys, io, re, base64
from fontTools.ttLib import TTFont
from fontTools import subset
SRC, DEV = sys.argv[1], sys.argv[2]
U = list(range(0x20, 0x7f)) + list(range(0xa0, 0x100)) + [0x2010,0x2011,0x2012,0x2013,0x2014,0x2015,0x2018,0x2019,0x201a,0x201c,0x201d,0x201e,0x2022,0x2026,0x2032,0x2033,0x20b9,0x2122,0x2212,0x2190,0x2191,0x2192,0x2193,0x2264,0x2265,0x2248]
def cut(name, flavor, web):
    f = TTFont(SRC + "/fonts/complete/woff2/IBMPlexSansCondensed-%s.woff2" % name); assert "glyf" in f, "needs TrueType outlines"
    o = subset.Options(); o.hinting = False; o.layout_features = ["kern", "ccmp", "mark"] if web else []; o.name_IDs = [0, 1, 2, 4, 5, 6, 13, 14]; o.notdef_outline = True; o.glyph_names = False; o.legacy_kern = False
    if not web: o.drop_tables += ["GPOS", "GSUB", "GDEF", "DSIG", "meta"]
    s = subset.Subsetter(o); s.populate(unicodes=U); s.subset(f)
    f["head"].created = f["head"].modified = 3800000000
    f.flavor = flavor; b = io.BytesIO(); f.save(b); return b.getvalue()
def b64(b): return base64.b64encode(b).decode()
web = {400: b64(cut("Regular", "woff2", 1)), 600: b64(cut("SemiBold", "woff2", 1)), 700: b64(cut("Bold", "woff2", 1))}
ttf = {"R": b64(cut("Regular", None, 0)), "B": b64(cut("Bold", None, 0)), "I": b64(cut("Italic", None, 0))}
for w in (400, 700): open("assets/fonts/plex-devanagari-%d.woff2" % w, "wb").write(open(DEV + "/files/ibm-plex-sans-devanagari-devanagari-%d-normal.woff2" % w, "rb").read())
css = "/* ==EW-FONT:START== IBM Plex Sans Condensed (SIL OFL), written by tools/build_fonts.py */\n" + \
  "".join("@font-face{font-family:'EW Plex';font-weight:%s;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % ({400: "100 500", 600: "501 699", 700: "700 900"}[w], b) for w, b in web.items()) + \
  "".join("@font-face{font-family:'EW Plex Hindi';font-weight:%d;font-display:swap;unicode-range:U+0900-097F,U+200C-200D;src:url(../assets/fonts/plex-devanagari-%d.woff2) format('woff2')}\n" % (w, w) for w in (400, 700)) + \
  "html,body,body *:not([data-ff]):not(svg *){font-family:'EW Plex','EW Plex Hindi','Noto Sans',system-ui,-apple-system,'Segoe UI',Roboto,'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif!important}\n/* ==EW-FONT:END== */\n"
print({k: len(v) for k, v in web.items()}, {k: len(v) for k, v in ttf.items()}, len(css))
for p in ["team/index.html", "challan/index.src.html", "collect/index.src.html", "visit/index.src.html", "service/index.src.html", "tooltrack/index.html", "toolsearch/index.html", "complaint/index.html", "brand/index.html"]:
    s = open(p, encoding="utf-8").read()
    if "==EW-FONT:START==" in s: s = re.sub(r"/\* ==EW-FONT:START==[\s\S]*?==EW-FONT:END== \*/\n", lambda m: css, s)
    else: i = s.index("<style>") + 8 if s[s.index("<style>") + 7] == "\n" else s.index("<style>") + 7; s = s[:i] + css + s[i:]
    s = re.sub(r'<link[^>]*fonts\.g(oogleapis|static)\.com[^>]*>\n?', '', s)
    open(p, "w", encoding="utf-8").write(s)
for p in ["team/app.src.js", "visit/index.src.html"]:
    s = open(p, encoding="utf-8").read()
    for k, v in ttf.items(): s, n = re.subn(r'var PP_%s = "[^"]+"' % k, 'var PP_%s = "%s"' % (k, v), s); assert n == 1, (p, k, n)
    open(p, "w", encoding="utf-8").write(s)
PP = '  /* ==EW-PDFFONT:START== the same font on this app\'s PDFs, written by tools/build_fonts.py */\n  var PP_R = "%s";\n  var PP_B = "%s";\n  function ppEmbed(doc){ try { if(!doc.__pp){ doc.addFileToVFS("PPr.ttf",PP_R); doc.addFont("PPr.ttf","PP","normal"); doc.addFileToVFS("PPb.ttf",PP_B); doc.addFont("PPb.ttf","PP","bold"); doc.__pp=1; } return "PP"; } catch(e){ return "helvetica"; } }\n  /* ==EW-PDFFONT:END== */\n' % (ttf["R"], ttf["B"])
for p in ["challan/index.src.html", "collect/index.src.html"]:
    s = open(p, encoding="utf-8").read()
    if "==EW-PDFFONT:START==" in s: s = re.sub(r"  /\* ==EW-PDFFONT:START==[\s\S]*?==EW-PDFFONT:END== \*/\n", lambda m: PP, s)
    else: a = "  /* ==EW-HEALTH:START== */\n"; assert s.count(a) == 1; s = s.replace(a, PP + a)
    open(p, "w", encoding="utf-8").write(s)
TT = PP.replace("EW-PDFFONT:END", "EW-PDFFONT:END").replace("  /* ==EW-PDFFONT:END== */\n", """  (function () { var hook = function () { var J = window.jspdf && window.jspdf.jsPDF; if (!J || J.__pf || !J.API || !J.API.events) return; J.__pf = 1;
    J.API.events.push(["initialized", function () { var doc = this, sf = doc.setFont; doc.setFont = function (n, st, w) { if (!n || /^(helvetica|arial)$/i.test(n)) return sf.call(doc, ppEmbed(doc), /bold/i.test(String(st || "") + String(w || "")) ? "bold" : "normal"); return sf.apply(doc, arguments); }; try { doc.setFont("helvetica", "normal"); } catch (e) { } }]); };
    try { hook(); document.addEventListener("load", hook, true); } catch (e) { } })();
  /* ==EW-PDFFONT:END== */
""")
p = "tooltrack/index.html"; s = open(p, encoding="utf-8").read()
if "==EW-PDFFONT:START==" in s: s = re.sub(r"  /\* ==EW-PDFFONT:START==[\s\S]*?==EW-PDFFONT:END== \*/\n", lambda m: TT, s)
else: a = "  /* ==EW-FIT:START== */\n"; assert s.count(a) == 1; s = s.replace(a, TT + a)
open(p, "w", encoding="utf-8").write(s)
