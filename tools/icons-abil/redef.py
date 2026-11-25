# Round 19 (icons-abil): replaces def('<id>', ...) blocks in abilities.mjs / g*.mjs with the ones in a patch file.
#   python tools/icons-abil/redef.py patch.mjs      (a patch file: def('id', ...) blocks, each ending at the next "def(" or EOF)
import re, sys, glob, os
here = os.path.dirname(os.path.abspath(__file__))
patch = open(sys.argv[1], encoding='utf8').read()
blocks = re.split(r'\n(?=def\()', '\n' + patch.strip())
files = [os.path.join(here, 'abilities.mjs')] + sorted(glob.glob(os.path.join(here, 'g[0-9].mjs')))
src = {f: open(f, encoding='utf8').read() for f in files}
for b in blocks:
    b = b.strip()
    if not b: continue
    m = re.match(r"def\('([A-Za-z0-9]+)'", b)
    if not m: print('skip', b[:40]); continue
    id_ = m.group(1); done = False
    for f, s in src.items():
        a = s.find("def('%s'" % id_)
        if a < 0: continue
        nxt = [i for i in (s.find('\ndef(', a + 5), s.find('\n\n', a + 5), s.find('\n//', a + 5)) if i >= 0]
        e = min(nxt) if nxt else len(s)
        src[f] = s[:a] + b + s[e:]; done = True; print('replaced', id_, 'in', os.path.basename(f)); break
    if not done: print('NOT FOUND', id_)
for f, s in src.items(): open(f, 'w', encoding='utf8').write(s)
