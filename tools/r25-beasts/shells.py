"""r25-beasts: the scorpion (tail in segments for the strike, pincers with no arms), the centipede (head, repeatable
middle segment, tail end) and the scarab (round 24's body with today's legs and head).
python shells.py [name ...] -> art/r25/r25-beasts/<name>.svg
Notes (round 24): scorpion "I feel like the tail needs special consideration/ be separate so it can animate striking.
Claws are off. Probably no arms on claws"; centipede "BAD"; scarab "I like body more on new. Legs and head more on old.
Mix around including having old head in new head/ merge into 1"."""
import sys, re
from kit import *

SC = dict(shell="#B9813F", plate="#C9954E", dark="#7C4E26", tip="#3A2A2C", leg="#7C4E26")


def pincer(s, cx, cy, a, k, col, tip):
    """A scorpion's pincer with no arm: the swollen hand and its two fingers, one shape, the dark finger tips painted.
    Its own frame: base at 0,0, fingers forward (+y); the outer finger on -x (mirrored for the right)."""
    pts = [(0, -6), (12, -1), (16, 12), (14, 26), (13, 34), (10, 42), (5, 47), (2.5, 42), (4.5, 34), (1, 29),
           (-3, 34), (-3.5, 44), (-0.5, 52), (2.5, 56), (-5, 57), (-12, 48), (-17, 34), (-19, 18), (-17, 4), (-11, -3)]
    T = f"{frame(cx, cy, a)} scale({-k if s > 0 else k} {k})"
    tips = (f'<path d="{ell(6, 45, 7, 6)}" fill="{tip}" opacity="0.8"/><path d="{ell(-2, 54, 8, 7)}" fill="{tip}" opacity="0.8"/>')
    return blob(pts, 0.8), T, tips


def scorpion(name="scorpion"):
    c = SC
    S = Sprite("SCORPION (round 25 redo): a desert scorpion from above: one smooth body with its plates painted across, "
               "a head shield, four thin legs a side under it, two heavy pincers growing straight from the front of the "
               "head (no arms), and the tail laid straight back in six parts so the game can curl it over the back and "
               "strike: #back-tail-1..5 (segments, 1 at the root) and #back-tail-6 (the sting), each with its pivot at its "
               "root joint. Parts: #back-tail-6..1, #legs, #arm-l / #arm-r (pincers; pivot at the hand's base), #body. " + LAYOUT)
    # the tail, tip first: five segments then the sting, straight back
    J = [(100, 66), (100, 53), (100, 41), (100, 30), (100, 20), (100, 11)]
    W = [14, 13, 12, 11, 10, 9.5]
    S.group("back-tail-6", J[-1], "the sting: its pivot is its root joint; the barb points straight back")
    S.shape(blob([(100, 14), (109, 8), (110, -2), (105, -9), (101, -15), (99, -19), (97, -14), (92, -7), (90, 0), (92, 9)], 0.8),
            c["plate"], shadow=0, decor=f'<path d="M 94 -8 Q 100 -6 106 -8 L 101 -15 L 99 -19 L 97 -14 Z" fill="{c["tip"]}"/>')
    seg_chain(S, "back-tail", J, W, c["shell"], note="tail segment")
    S.group("legs", None, "four legs a side, under the body")
    for s in (-1, 1):
        P = side(s)
        for hip, knee, foot in (((82, 92), (54, 80), (40, 60)), ((80, 104), (48, 100), (30, 88)),
                                ((80, 116), (46, 118), (28, 118)), ((82, 126), (54, 138), (40, 150))):
            S.shape(taper(P(curve(hip, knee, foot, 7)), 4.2, 2.4), c["leg"], shadow=0)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 15, 140), "pincer: the hand grows from the head's front corner, no arm")
        d, T, tips = pincer(s, 100 + s * 21, 144, -s * 30, 1.05, c["plate"], c["tip"])
        S.shape(d, c["plate"], T=T, shadow=0, decor=tips)
    S.group("body")
    bd = blob(sym([(100, 58), (86, 61), (75, 74), (71, 94), (73, 114), (78, 128), (86, 136), (100, 138)]), 0.95)
    bands = "".join(strokes(f"M 64 {y} Q 100 {y + 8} 136 {y}", c["dark"], 3.2, 0.42) for y in (74, 88, 102, 116))
    S.shape(bd, c["shell"], shadow=0, decor=bands)
    head = blob(sym([(100, 118), (84, 120), (77, 132), (80, 146), (90, 154), (100, 155)]), 0.9)
    S.shape(head, c["plate"], shadow=3, sop=0.25)
    return save(name, S)


def today_paths(file):
    t = (ROOT / "art" / "enemies" / file).read_text(encoding="utf-8")
    return dict(re.findall(r'<path id="(s\d+)" d="([^"]+)"', t))


def scarab(name="scarab", shell="#2E9C82", shell2="#2C6C9A", leg="#2A3A3E"):
    """Round 24's body (the grooved wing cases with the blue cast, its shield) with today's legs and today's head and
    mandibles (art/enemies/scarab.svg, paths copied as they are), the head merged into round 24's broader head plate."""
    T = today_paths("scarab.svg")
    S = Sprite("SCARAB (round 25 redo): round 24's body (two domed wing cases meeting down a seam, faint grooves along "
               "them, a cast of blue towards the back, a broad shield behind the head) with today's six legs and today's "
               "head and curved mandibles, the head grown into one broad head plate. No eyes, no shine spots. Parts: "
               "#back (the four back legs), #arm-l / #arm-r (the front legs), #body. " + LAYOUT)
    S.group("back", (100, 100), "the four back legs (today's)")
    for k in ("s1", "s2", "s3", "s4"):
        S.shape(T[k], leg, shadow=0)
    for g, k, x in (("arm-l", "s5", 70), ("arm-r", "s6", 130)):
        S.group(g, (x, 124), "front leg (today's)")
        S.shape(T[k], leg, shadow=0)
    S.group("body")
    S.add_def(f'<linearGradient id="scBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{shell2}" stop-opacity="0.75"/>'
              f'<stop offset="0.6" stop-color="{shell2}" stop-opacity="0"/></linearGradient>')
    shellp = blob(sym([(100, 34), (78, 36), (61, 50), (55, 76), (57, 102), (67, 120), (100, 123)]), 0.95)
    grooves = "".join(strokes(f"M {100 + sd * dx} 50 Q {100 + sd * (dx + 6)} 80 {100 + sd * dx} 112", shade(shell, 0.7), 2.2, 0.4) for sd in (-1, 1) for dx in (13, 26))
    S.shape(shellp, shell, shadow=0,
            decor=f'<rect x="40" y="28" width="120" height="96" fill="url(#scBlue)"/>' + grooves + strokes("M 100 40 L 100 122", shade(shell, 0.55), 3, 0.75))
    S.shape(blob(sym([(100, 108), (78, 110), (64, 120), (64, 134), (78, 144), (100, 147)]), 0.9), shell, shadow=4, sop=0.3)
    head = blob(sym([(100, 141), (87, 142), (80, 149), (81, 159), (88, 166), (100, 168)]), 0.95)
    S.shape(head, "#2A5C64", shadow=3, sop=0.3)
    for k in ("s10", "s11"):   # today's mandibles
        S.shape(T[k], leg, shadow=2, sop=0.3)
    return save(name, S)


CP = dict(plate="#7A4030", edge="#5A2C22", leg="#C8944A", head="#A4502E", fang="#3A2228")


def centipede(name="centipede", n=6, gap=18.0):
    """Redone from nothing (round 24's was "BAD"). Built as parts that repeat: one head, n copies of one middle segment
    (the same shape, the same legs), one tail end, laid out straight down -y; the game can chain as many middles as it
    wants and trail them like a snake."""
    c = CP
    S = Sprite("GIANT CENTIPEDE (round 25, new): one head, a row of identical middle segments and a tail end, laid "
               "straight back. Each segment is one flat rounded plate with its back edge a shade darker (painted) and one "
               "pair of thin legs that sweep out and back; the head is a rounded shield with two curved fangs and two long "
               "antennae; the tail end carries two long trailing legs. Parts, drawn back to front: #tail, #seg-%d..#seg-1 "
               "(the repeatable middle piece; pivot at its front joint), #head. " % n + LAYOUT)
    y_head = 160
    ys = [y_head - 22 - i * gap for i in range(n)]          # each middle segment's centre
    def legs(cy, w):
        out = ""
        for sd in (-1, 1):
            P = side(sd)
            out += " " + taper(P([(100 - w + 6, cy), (100 - w - 10, cy - 2), (100 - w - 20, cy - 10)]), 2.6, 1.6)
        return out
    def plate(cy, w, h):
        return ell(100, cy, w, h)
    ty = ys[-1] - gap
    S.group("tail", (100, ty + 8), "the tail end: a small plate and two long trailing legs, straight back")
    for sd in (-1, 1):
        S.shape(taper(side(sd)([(94, ty), (88, ty - 16), (86, ty - 34)]), 2.6, 1.5), c["leg"], shadow=0)
    S.shape(plate(ty, 13, 9), c["plate"], shadow=2, sop=0.2, decor=f'<path d="M 80 {ty - 2} Q 100 {ty - 10} 120 {ty - 2} L 120 {ty - 20} L 80 {ty - 20} Z" fill="{c["edge"]}" opacity="0.6"/>')
    for i in range(n - 1, -1, -1):
        cy = ys[i]
        w = 19 - i * 0.6
        S.group(f"seg-{i + 1}", (100, cy + gap / 2), "middle segment (all the same piece): its plate and one pair of legs")
        S.shape(legs(cy, w), c["leg"], shadow=0)
        S.shape(plate(cy, w, 11.5), c["plate"], shadow=2, sop=0.22,
                decor=f'<path d="M {100 - w - 2} {cy - 3} Q 100 {cy - 12} {100 + w + 2} {cy - 3} L {100 + w + 2} {cy - 16} L {100 - w - 2} {cy - 16} Z" fill="{c["edge"]}" opacity="0.6"/>')
    S.group("head", (100, y_head - 8), "the head: shield, fangs, antennae")
    for sd in (-1, 1):   # antennae: out in a V from under the head
        S.shape(taper(side(sd)([(92, y_head + 8), (82, y_head + 26), (70, y_head + 42)]), 1.9, 1.2), c["leg"], shadow=0)
    S.shape(blob(sym([(100, y_head - 13), (84, y_head - 11), (76, y_head - 3), (77, y_head + 7), (85, y_head + 14), (100, y_head + 16)]), 0.95),
            c["head"], shadow=3, sop=0.25)
    for sd in (-1, 1):   # the fangs: two dark hooks over the front of the head, curving in
        S.shape(taper(side(sd)([(86, y_head + 6), (85, y_head + 17), (91, y_head + 25), (96, y_head + 26)]), 4.2, 1.6), c["fang"], shadow=2, sop=0.25)
    return save(name, S)


BUILD = {"scorpion": scorpion, "scarab": scarab, "centipede": centipede}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
