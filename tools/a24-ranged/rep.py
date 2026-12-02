# lane a24-ranged: exact replacements in a file, whatever its line endings (my editing helper)
import sys
def edit(path, pairs):
    s = open(path, encoding='utf8', newline='').read()
    crlf = '\r\n' in s
    for a, b in pairs:
        if crlf: a, b = a.replace('\n', '\r\n'), b.replace('\n', '\r\n')
        n = s.count(a)
        if n != 1: raise SystemExit(f'{path}: {n} matches for: {a[:80]!r}')
        s = s.replace(a, b)
    open(path, 'w', encoding='utf8', newline='').write(s)
