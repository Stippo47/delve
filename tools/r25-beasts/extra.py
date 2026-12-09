"""r25-beasts: round 24's pieces the designer never reached (panther, giant bat, vulture, monitor), given the lessons
their notes on the others taught: tails laid straight back in parts, no line down the middle of a head, no shine dots.
Their round 24 source (tools/e24-beasts/beasts2.py, beasts3.py) is read and changed here, line by line, so what was
not named stays exactly as it was. The basilisk is cut (see docs/r25-beasts.md).
python extra.py [name ...] -> art/r25/r25-beasts/<name>.svg"""
import sys, math, inspect, re, pathlib
from kit import *
from vermin import ragged

SRC = {"panther": "beasts2.py", "giant-bat": "beasts3.py", "vulture": "beasts3.py", "monitor": "beasts3.py"}
FN = {"panther": "panther", "giant-bat": "bat", "vulture": "vulture", "monitor": "lizard"}


def source(file, fn):
    t = (ROOT / "tools" / "e24-beasts" / file).read_text(encoding="utf-8")
    i = t.index(f"def {fn}(")
    j = t.find("\ndef ", i + 10)
    k = t.find("\n# ---", i + 10)
    end = min(x for x in (j, k, len(t)) if x > 0)
    return t[i:end]


EDITS = {
    "panther": [
        # the tail: one S curve -> five parts laid straight back
        ('''    S.group("back", (100, 40), "long tail")
    sp = curve((100, 44), (94, 16), (118, 2), 8) + curve((118, 2), (140, -10), (146, 10), 5)[1:]
    S.shape(taper(sp, 7, 5.5), fur, shadow=0)''',
         '''    seg_chain(S, "back-tail", [(100, 44), (100, 32), (100, 20), (100, 8), (100, -2), (100, -10)], [7, 6.6, 6.2, 5.8, 5.4, 5], fur)'''),
        ("#back (tail, sways)", "#back-tail-5..1 (the long tail in five parts, 1 at the root, laid straight back)"),
        ("a long thin tail in a lazy S", "a long tail laid straight back in five parts"),
        # the light blades on the shoulders read as shine on a matte coat: kept, much fainter
        ('fill="{light(fur, 1.2)}" opacity="0.45"', 'fill="{light(fur, 1.12)}" opacity="0.25"'),
        # no line down the muzzle
        (''',
            decor=strokes("M 100 151 L 100 160", light(muzzle, 1.15), 3.5, 0.5))''', ")"),
        # a pink dot on a dark nose reads as a red eye at game size ("No red eye"): the wolves' nose instead
        ('nose(S, 100, 165, 6, 4.5, col="#7A5868", dot="#B08898")', 'nose(S, 100, 165, 6, 4.5)'),
    ],
    "giant-bat": [
        (''', decor=strokes("M 100 112 L 100 128", light(fur, 1.15), 4, 0.5))''', ")"),
    ],
    "vulture": [
        ('''decor=f'<path d="{ell(96, 136, 4, 4)}" fill="#FFFFFF" opacity="0.2"/>' + f'<path''', '''decor=f'<path'''),
    ],
    "monitor": [
        ('''    S.group("back", (100, 64), "tail")
    sp = curve((100, 70), (84, 40), (104, 18), 8) + curve((104, 18), (124, -4), (108, -16), 6)[1:]
    S.shape(taper(sp, 15, 3), skin, shadow=0,
            decor="".join(strokes(f"M {x - 9} {y} L {x + 9} {y}", band, 3, 0.55) for x, y in sp[2:-2:2]))''',
         '''    J = [(100, 70), (100, 52), (100, 35), (100, 19), (100, 5), (100, -7)]
    seg_chain(S, "back-tail", J, [14, 12, 10, 7.5, 5, 2.8], skin,
              decor=lambda i, x0, y0, x1, y1, w0, w1: strokes(f"M {x0 - w0 * 0.7} {(y0 + y1) / 2} L {x0 + w0 * 0.7} {(y0 + y1) / 2}", band, 3, 0.55))'''),
        ("#back (tail, sways)", "#back-tail-5..1 (the tail in five parts, 1 at the root, laid straight back)"),
        ('swinging in "', '"'), ("an S behind", "laid straight back in five parts"),
        (''', decor=strokes("M 100 146 L 100 166", band, 3.5, 0.5))''', ")"),
    ],
}


def build(name):
    src = source(SRC[name], FN[name])
    for a, b in EDITS[name]:
        assert a in src, (name, a[:60])
        src = src.replace(a, b)
    src = src.replace("P_(", "side(").replace('Sprite("', 'Sprite("(round 25: round 24\'s piece with the lessons applied) ', 1)
    ns = dict(globals())
    exec(src, ns)
    return ns[FN[name]]()


BUILD = {n: (lambda n=n: build(n)) for n in SRC}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
