"""r25-beasts: the scorpion (tail in segments for the strike, pincers with no arms), the centipede (head, repeatable
middle segment, tail end) and the scarab (round 24's body with today's legs and head).
python shells.py [name ...] -> art/r25/r25-beasts/<name>.svg
Notes (round 24): scorpion "I feel like the tail needs special consideration/ be separate so it can animate striking.
Claws are off. Probably no arms on claws"; centipede "BAD"; scarab "I like body more on new. Legs and head more on old.
Mix around including having old head in new head/ merge into 1"."""
import sys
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


BUILD = {"scorpion": scorpion}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
