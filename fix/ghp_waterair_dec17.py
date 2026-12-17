# 17 Dec 2026 - HIS WORDS: "go with C & D" then "change ghp logo everywhere, in crm and everywhere where to replace old one".
# GHP+ descriptor changes from "HOT WATER & PLUMBING" to "WATER & AIR SYSTEMS" (fresh air / ventilation joins the range).
# Same artwork, colours (#00539F / #ED1D24), TM and pixel size (900x402 white JPEG) as the 11 Nov swap - only the line
# under the letters changes. Also swaps the email-signature image (served from brand/sig, so live signatures follow).
import re, sys, shutil
GHP = 'data:image/jpeg;base64,' + open('/home/claude/crmfix/EW_GHP_waterair.b64').read().strip()
def must(c, m):
    if not c: sys.exit('ABORT: ' + m)
def sub_const(s, name, new):
    pat = re.compile(r'(var ' + name + r' ?= ?")data:image/jpeg;base64,[A-Za-z0-9+/=]+(")')
    must(len(pat.findall(s)) == 1, name + ' once')
    return pat.sub(lambda m: m.group(1) + new + m.group(2), s)
def ver(s, old, new, note):
    a = 'var APP_VERSION = "' + old + '";'
    must(s.count(a) == 1, 'version ' + old)
    return s.replace(a, 'var APP_VERSION = "' + new + '";   /* ' + new + ' (17 Dec 2026) - ' + note + ' */')
NOTE = 'GHP+ logo line now WATER & AIR SYSTEMS (was HOT WATER & PLUMBING) on PDFs, quotes, challans and QR centres'
out = {}
for f, old, new in (('team/app.src.js', '6.9.1146', '6.9.1147'), ('visit/index.src.html', '1.43.0', '1.43.1'), ('collect/index.src.html', '1.86.0', '1.86.1')):
    s = open(f, encoding='utf8').read(); s = sub_const(s, 'EW_GHP', GHP); out[f] = ver(s, old, new, NOTE)
s = open('brand/qpdf.js', encoding='utf8').read(); out['brand/qpdf.js'] = sub_const(s, 'EW_GHP', GHP)
for f, s in out.items(): open(f, 'w', encoding='utf8').write(s)
shutil.copy('/home/claude/crmfix/ew_ghp_sig.png', 'brand/sig/ew_ghp_sig.png')
print('patched', list(out) + ['brand/sig/ew_ghp_sig.png'])
