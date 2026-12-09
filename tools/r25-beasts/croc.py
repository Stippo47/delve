"""r25-beasts: the croc. The designer on round 24's redo: "Worse". So today's croc (art/enemies/croc.svg) is kept as it
is, byte for byte, except its two axe heads ("at most fix the axe"): the rust blotches and the pale streak down each
edge (a line highlight, lesson 2) come off, and the blades get a plain matte steel fill like the heroes' steel.
python croc.py -> art/r25/r25-beasts/croc.svg"""
import re
from kit import ROOT, OUT

src = (ROOT / "art" / "enemies" / "croc.svg").read_text(encoding="utf-8")
t = src
# 1. the rust: the painted group inside each blade's clip (the blotches and pits)
n_rust = len(re.findall(r'<g transform="[^"]*translate\(40 136\) rotate\(-12\)"><path d="M-2 20 .*?</g>', t))
t = re.sub(r'<g transform="[^"]*translate\(40 136\) rotate\(-12\)"><path d="M-2 20 .*?</g>', '', t)
# 2. the pale streak down each blade's edge
n_streak = len(re.findall(r'<path d="M -27 9 C -37 22 -38 40 -28 55"[^>]*/>', t))
t = re.sub(r'<path d="M -27 9 C -37 22 -38 40 -28 55"[^>]*/>', '', t)
# 3. the blade fill: today's grey-brown (g13) -> the heroes' plain steel, matte
t2 = re.sub(r'(<linearGradient id="g13"[^>]*>)<stop offset="0" stop-color="#B8AC9E"/><stop offset="1" stop-color="#74685E"/>',
            r'\1<stop offset="0" stop-color="#CDD2DB"/><stop offset="1" stop-color="#8E96A4"/>', t)
assert n_rust == 2 and n_streak == 2 and t2 != t, (n_rust, n_streak)
t = t2.replace("<!-- CROC (round 8:", "<!-- CROC (round 25, lane r25-beasts: today's croc kept, only its axe heads cleaned: no rust blotches, no pale edge streak, plain matte steel). CROC (round 8:", 1)
OUT.mkdir(parents=True, exist_ok=True)
(OUT / "croc.svg").write_text(t, encoding="utf-8")
print("art/r25/r25-beasts/croc.svg")
