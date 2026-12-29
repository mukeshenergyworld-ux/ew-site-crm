#!/usr/bin/env python3
"""EW weekly price check (29 Dec 2026). READS ONLY: the price lists in the Apple Books folder are set against the live catalogue
and what differs is printed as one JSON for the CRM's Products > Price updates screen. It changes no price and no file.

  python3 pricecheck.py FOLDER CATALOG.json OUT.json [PREV.json]

CATALOG.json = the server's ?action=catalog reply. PREV.json = last week's OUT (says which files are new or changed).
Row: {b brand, c code, n name, p new MRP incl. GST, k price|new, s Ready|Check, w why, f file no, g page, l price as printed, fam, cat}
"Ready" = the code matches and the price is clear. Everything in doubt is "Check". A code missing from a list is only counted."""
import sys, os, re, json, html, subprocess, collections, datetime
SKIP = re.compile(r'quote|\bppt|pptx|proposal|project list|company ?profile|fraunhofer|residential', re.I)
RISE = 25

def run(a, t=170):
    try: return subprocess.run(a, capture_output=True, timeout=t).stdout.decode('utf8', 'ignore')
    except Exception: return ''
def num(s):
    s = re.sub(r'[^\d.]', '', str(s)); return float(s) if re.match(r'^\d+(\.\d+)?$', s) else 0
def tidy(s): return re.sub(r'\s+', ' ', str(s).replace('\ufb01', 'fi').replace('\ufb02', 'fl')).strip()
def eff(t):
    m = re.search(r'(?:w\.?\s*e\.?\s*f\.?|effective(?: from)?)[\s.:\-]*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{1,2}(?:st|nd|rd|th)? \w+,? \d{4}|\w+ \d{4})', t, re.I)
    return m[1] if m else ''

def p_toto(path, txt):
    out = []
    for n, pg in enumerate(txt.split('\f'), 1):
        for l in pg.split('\n'):
            m = re.search(r'\b([A-Z][A-Z0-9#/\-]{4,})\s+(\d{8})\b(.*?)\s([\d,]{3,})\s*$', l.rstrip())
            if not m: continue
            k = re.search(r'\(?\b(\d+)\s*nos?\b', m[3], re.I)
            out.append(dict(c=m[1], l=num(m[4]), n=tidy(m[3]), g=n, per=int(k[1]) if k else 1))
    return out
def p_fimasan(path, txt):
    out = []
    for n, pg in enumerate(txt.split('\f'), 1):
        for l in pg.split('\n'):
            m = re.search(r'\b(F[A-Z]?\d{4,5}[A-Z0-9/\-]*)\b(.*?)([\d,]{5,})\s*$', l.rstrip())
            if m: out.append(dict(c=m[1], l=num(m[3]), n=tidy(m[2]), g=n, per=1))
    return out
def cap(s):
    s = tidy(s); return s if re.search('[a-z]', s) else re.sub(r'\bL(\d+)', r'L\1', s.capitalize()).replace('l170', 'L170').replace('l220', 'L220')
def p_geberit(path, txt):
    """Several columns to a page: an article's price is the one under it in ITS column."""
    out, box = [], run(['pdftotext', '-bbox-layout', path, '-'])
    for n, p in enumerate(box.split('<page ')[1:], 1):
        W = float(re.search(r'width="([\d.]+)"', p)[1]); L = []
        for m in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>', p, re.S):
            L.append((float(m[1]), float(m[2]), float(m[4]) - float(m[2]), tidy(html.unescape(' '.join(re.findall(r'<word[^>]*>(.*?)</word>', m[5]))))))
        A = [(q, re.match(r'\W*Article No\.?\s*:?\s*(\d{3}\.[0-9A-Z]{3}\.[0-9A-Z]{2}\.\d)', q[3])) for q in L]
        A = [(q, m[1]) for q, m in A if m]
        for q, a in A:
            x, y = q[0], q[1]; ny = min([r[0][1] for r in A if abs(r[0][0] - x) < 8 and r[0][1] > y + 2] or [1e9]); g, last = [], y
            for r in sorted((r for r in L if abs(r[0] - x) < 8 and y < r[1] < ny - 1), key=lambda r: r[1]):
                if r[1] - last > 22: break
                last = r[1]; g.append(r[3])
            t = ' ~ '.join(g); mp = re.search(r'MRP:?\s*`?\s*([\d,]{3,})', t)
            if not mp: continue
            d = [re.sub(r'^(?:Colour|Desc\w*|Disc\w*|Operation|Length|Size|Application)\s*:\s*', lambda m: '' if m[0][0] in 'CDO' else m[0], z, flags=re.I) for z in t.split('MRP')[0].split(' ~ ') if z]
            half = lambda r: (r[0] > W / 2 - 20) == (x > W / 2 - 20)
            top = [r for r in L if r[2] >= 24 and r[1] < 75 and half(r)]
            top = top or [r for r in L if r[2] >= 24 and r[1] < 75]   # a right-hand page without its own heading
            fam = ' '.join(cap(r[3]) for r in sorted(top, key=lambda r: r[1])[:1]) or 'Geberit'
            fam = re.sub(r'^(?:Public solutions|Solutions for dry drains)$', 'Geberit', fam)
            H = []
            for lo, hi in ((16, 24), (13, 16), (11.5, 13), (8.5, 10)):
                c = [r for r in L if lo <= r[2] < hi and r[1] < y and half(r) and r[0] <= x + 110 and re.search('[A-Za-z]{4}', r[3]) and 'MRP' not in r[3] and 'Article' not in r[3]]
                if hi == 10: c = [r for r in c if abs(r[0] - x) < 8 and re.match('CleanLine', r[3])]
                if c:
                    h = max(c, key=lambda r: (r[1] // 12, r[0])); H.append(h)
                    if hi == 10: H += [r for r in L if abs(r[0] - x) < 8 and 0 < r[1] - h[1] < 21 and r[2] < 10 and 'Article' not in r[3]]
            H = [cap(r[3]) for r in sorted(H, key=lambda r: r[1])]
            if a in NAMES: H.append(NAMES[a])
            z = [r for r in g if re.match(r'Grating (?:screw|square|round)', r)]; d += z
            nm = tidy(' - '.join([fam] + [h for h in H if h.lower() != fam.lower()] + [' '.join(d)]))
            out.append(dict(c=a, l=num(mp[1]), n=nm.strip(' -')[:170], g=n, per=1))
    return out
NAMES = {'154.150.00.1': 'Installation set', '154.153.00.1': 'Installation set', '154.050.00.1': 'Installation set with basic grating', '154.053.00.1': 'Installation set with basic grating',
    '154.450.KS.1': 'CleanLine20', '154.461.KS.1': 'CleanLine20', '154.451.KS.1': 'CleanLine20', '154.453.KS.1': 'CleanLine20',   # their heading stands in the next column
    '388.011.00.3': 'Aquorea floor drain with silicon membrane, type 1 (see the picture)', '388.012.00.3': 'Aquorea floor drain with silicon membrane, type 2 (see the picture)'}
FAM = [('Monolith', 'monolith'), ('Urinal Systems', 'urinal'), ('Public Taps', r'\btaps?\b|geberit public'), ('Shower and Floor Drains', 'shower|drain|setaplano|grating|dry balcony|washing machine')]
def fam_of(n): return next((f for f, r in FAM if re.search(r, n, re.I)), '')
KNOWN = [('TOTO', re.compile(r'toto.*price', re.I), p_toto, 1.0), ('Geberit', re.compile(r'geberit.*mrp', re.I), p_geberit, 1.18), ('FIMA', re.compile(r'sanitary ware price ?list', re.I), p_fimasan, 1.0)]

def generic(txt, codes):
    """A list nobody taught this script: a code we already sell, and the last price on its line."""
    out = []
    for n, pg in enumerate(txt.split('\f'), 1):
        for l in pg.split('\n'):
            hit = [t for t in re.split(r'[\s|]+', l) if len(t) >= 5 and re.search(r'\d', t) and t in codes]
            if len(set(hit)) != 1: continue
            v = [num(x) for x in re.findall(r'(?<![\w.#/-])\d{1,3}(?:,\d{2,3})+(?:\.\d+)?(?![\w#/-])|(?<![\w.#/-])\d{3,6}(?:\.\d{1,2})?(?![\w.#/-])', l.split(hit[0], 1)[1])]
            v = [x for x in v if x >= 20]
            if v: out.append(dict(c=hit[0], l=v[-1], n='', g=n, per=1))
    return out
def xlsx_text(path):
    try:
        import openpyxl
        w = openpyxl.load_workbook(path, read_only=True, data_only=True)
        return '\f'.join('\n'.join('  '.join('' if c is None else str(c) for c in r) for r in s.iter_rows(values_only=True)) for s in w)
    except Exception: return ''

def main():
    D, C, O = sys.argv[1:4]; prev = {}
    if len(sys.argv) > 4 and os.path.exists(sys.argv[4]):
        prev = {f['n']: f for f in json.load(open(sys.argv[4])).get('files', [])}
    cat, old = {}, {}
    for r in json.load(open(C))[3:]:
        if len(r) > 8 and str(r[1]).strip():
            c = str(r[1]).strip(); cat[c] = dict(d=tidy(r[3])[:120], p=num(r[6]) if r[6] != '' else 0, b=str(r[8]).strip())
            for o in re.split(r'[,;\n]+', str(r[12]) if len(r) > 12 else ''):
                if o.strip(): old[o.strip()] = c
    files, jobs = [], collections.defaultdict(list)
    for n in sorted(os.listdir(D)):
        p = os.path.join(D, n)
        if n.startswith('.') or not os.path.isfile(p): continue
        st = os.stat(p); f = dict(n=n, z=st.st_size, t=datetime.date.fromtimestamp(st.st_mtime).isoformat(), k='', s=''); files.append(f)
        q = prev.get(n); f['new'] = 0 if (q and q['z'] == f['z']) else (1 if prev else 0)
        k = [x for x in KNOWN if x[1].search(n)]
        if SKIP.search(n): f['k'] = 'client file'
        elif k: jobs[k[0][0]].append((st.st_mtime, f, p, k[0]))
        elif not re.search(r'\.(pdf|xlsx)$', n, re.I): f['k'] = 'other'
        elif st.st_size > 1.2e8: f['k'] = 'too big'; f['s'] = 'Too big to read every week; read by hand when it changes'
        elif re.search(r'price|mrp|rate|list|DOC-', n, re.I) or f['new']: jobs[n].append((st.st_mtime, f, p, None))
        else: f['k'] = 'catalogue'
    rows = []
    for _, L in jobs.items():
        L.sort(key=lambda x: -x[0])
        for i, (_, f, p, k) in enumerate(L):
            if i: f['k'] = 'older list'; continue
            txt = xlsx_text(p) if p.lower().endswith('.xlsx') else run(['pdftotext', '-layout', p, '-']); f['e'] = eff(txt[:20000])
            got = k[2](p, txt) if k else generic(txt, cat)
            if not k and len({g['c'] for g in got}) < 5:
                f['k'] = 'price list' if re.search('price|mrp|rate', f['n'], re.I) else 'catalogue'
                f['s'] = 'Pages are pictures, not text' if len(txt.strip()) < 200 * max(1, txt.count('\f')) else 'No code on it matches our price list'; continue
            f['k'] = 'price list'; by = collections.OrderedDict()
            for g in got: by.setdefault(old.get(g['c'], g['c']) if g['c'] not in cat else g['c'], []).append(g)
            brand = k[0] if k else collections.Counter(cat[c]['b'] for c in by if c in cat).most_common(1)[0][0]; f['b'] = brand
            gst = k[3] if k else 1.0
            if not k:   # is the list with or without GST? ask the prices already on file
                T = collections.Counter(x for c, G in by.items() if c in cat and cat[c]['p'] for x in (1.0, 1.18) if abs(G[0]['l'] * x - cat[c]['p']) <= 2)
                R = [round(cat[c]['p'] / G[0]['l'], 3) for c, G in by.items() if c in cat and cat[c]['p'] and G[0]['l']]; mode = collections.Counter(R).most_common(1)
                if T: gst = T.most_common(1)[0][0]
                elif mode and mode[0][1] >= 5 and mode[0][1] >= .6 * len(R): gst = mode[0][0]   # our own rule on this brand, e.g. list x 1.357
                else: gst = 1.0; mode = 0
                f['s'] = 'General reader; ' + ('our MRP = list x %g' % gst if mode else 'GST not known')
            same = nn = np = 0
            for c, G in by.items():
                P = sorted({round(g['l'] * gst / g['per']) for g in G if g['l'] > 0})
                if not P: continue
                o = cat.get(c); g = G[0]; v = P[-1]; why = []
                if o and o['p'] and any(abs(x - o['p']) <= max(2, x * .001) for x in P): same += 1; continue
                if len(P) > 1: why.append('two prices on the list: ' + ' and '.join(format(x, ',') for x in P))
                if not o: why.insert(0, 'not in the CRM'); nn += 1
                else:
                    np += 1
                    if not o['p']: why.append('no MRP in the CRM')
                    else:
                        ch = (v - o['p']) / o['p'] * 100
                        if ch < 0: why.append('price falls')
                        elif ch > RISE: why.append('up more than %d%%' % RISE)
                if not k: why.append('new kind of list')
                rows.append(dict(b=o['b'] if o else brand, c=c, n=(o['d'] if o else g['n']), p=v, k='price' if o else 'new', fam='' if o else fam_of(g['n']), s='Check' if why else 'Ready', w='; '.join(why), f=files.index(f), g=g['g'], l=g['l']))
            f.update(codes=len(by), same=same, add=nn, diff=np, gst=gst, missing=sum(1 for c, o in cat.items() if o['b'].lower() == brand.lower() and c not in by) if k else 0)
    json.dump(dict(v=1, at=datetime.datetime.now(datetime.timezone.utc).isoformat()[:19] + 'Z', products=len(cat), files=files, rows=rows), open(O, 'w'), separators=(',', ':'), ensure_ascii=False)
    print(len(files), 'files,', sum(1 for f in files if f.get('new')), 'new or changed,', len(rows), 'rows:', dict(collections.Counter((r['b'], r['k'], r['s']) for r in rows)))
    for f in files:
        if f['k'] in ('price list', 'older list', 'too big') or f.get('new'): print(' ', {x: f[x] for x in f if x not in ('z',)})
if __name__ == '__main__': main()
