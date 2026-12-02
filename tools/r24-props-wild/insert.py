# Pastes a file of pieces into gen.py (a drafting helper). A piece whose name is already there is replaced in place
# (from its @piece line to the next top-level block); new ones go just above the write section. Blocks in the file are
# separated by two blank lines.
#   python tools/r24-props-wild/insert.py <pieces.py> [--drop name,name]
import os
import re
import sys

p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen.py')
t = open(p, encoding='utf8').read()
mark = '# ------------------------------------------------------------------------------------------------ write'


def span(text, name):
    m = re.search(r"^@piece\('%s'" % re.escape(name), text, re.M) or re.search(r"^def %s\(" % re.escape(name), text, re.M)
    if not m:
        return None
    e = re.search(r'\n\n\n(?=\S)', text[m.end():])
    return m.start(), m.end() + e.start() + 3


args = sys.argv[1:]
drop = []
if '--drop' in args:
    i = args.index('--drop')
    drop = args[i + 1].split(',')
    del args[i:i + 2]
for n in drop:
    s = span(t, n)
    if s:
        t = t[:s[0]] + t[s[1]:]
        print('dropped', n)
for fn in args:
    b = open(fn, encoding='utf8').read().strip('\n')
    for blk in re.split(r'\n\n\n(?=\S)', b):
        m = re.search(r"^@piece\('([^']+)'", blk, re.M) or re.match(r"def (\w+)\(", blk)
        s = span(t, m.group(1)) if m else None
        if s:
            t = t[:s[0]] + blk + '\n\n\n' + t[s[1]:]
            print('replaced', m.group(1))
        else:
            i = t.index(mark)
            t = t[:i] + blk + '\n\n\n' + t[i:]
            print('added', m.group(1) if m else blk.split('\n')[0][:40])
open(p, 'w', encoding='utf8', newline='\n').write(t)
