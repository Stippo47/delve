"""r25-beasts: the boars (Thornback, Old Tusker) and the stag. python hunters.py [name ...]
Notes (round 24): thornback "Back detail is too centered. Tusks look off how they attach to head"; the redo-vs-today
board "Old tusks are def better. Everything else is an improvement"; tusker "Same as prev. Idk about this line down the
middle of the head for all of the animals"; stag "Antlers not on head. Almost good. Ears also seem off and tail"."""
import sys
from kit import *

PINK_ = "#9C7E8C"   # the wolves' dusky inner ear
# today's boar's tusks (art/enemies/boar.svg, #front, s16 / s17), word for word: crescents that come out from under the
# snout disc and curve out and up
TUSK_L = ("M 88 172 C 87.1 173.1 80.2 173.2 78 172 C 75.8 170.8 70.5 165 69 162 C 67.5 159 64.8 147.1 65 146 C 65.2 144.9 "
          "69.5 151.4 71 153 C 72.5 154.6 76.2 158.8 78 160 C 79.8 161.2 84.8 161.6 86 163 C 87.2 164.4 88.9 170.9 88 172 Z")
TUSK_R = ("M 112 172 C 112.9 173.1 119.8 173.2 122 172 C 124.2 170.8 129.5 165 131 162 C 132.5 159 135.2 147.1 135 146 C 134.8 "
          "144.9 130.5 151.4 129 153 C 127.5 154.6 123.8 158.8 122 160 C 120.2 161.2 115.2 161.6 114 163 C 112.8 164.4 111.1 "
          "170.9 112 172 Z")
TUSK_C = "#EFE6CF"


def boar(name="thornback", fur="#6E5546", ridge="#4E3A30", snout="#B88C80", thorn="#D9CBA8"):
    tusker = name == "tusker"
    desc = {"thornback": "THORNBACK BOAR (round 25 redo): a wedge of a wild boar from above, heavy at the shoulders: "
                         "pale thorns spread over the whole back in staggered rows that lean out to the sides (not one "
                         "row down the middle), a bristly ruff that sets off the head, small pointed ears, a long "
                         "tapering head (no line down it) ending in a pink snout disc, and today's boar's tusks coming "
                         "out from under the disc.",
            "tusker": "OLD TUSKER (round 25 redo): a big old boar with no thorns: a grey-brown coat, a broad shaggy "
                      "saddle of pale bristles over the shoulders and back (not a crest down the middle), one torn ear, "
                      "and today's boar's tusks grown big and old, still coming out from under the snout disc."}[name]
    S = Sprite(desc + " Parts: #back (tail; pivot at its root), #arm-l / #arm-r (front trotters, under the body), #body. " + LAYOUT)
    S.group("back", (100, 36), "tail with a tuft, straight back")
    S.shape(taper([(100, 40), (100, 26), (100, 14)], 3.5, 3), shade(fur, 0.9), shadow=0)
    S.shape(ell(100, 11, 6, 7), ridge, shadow=2)
    for sd, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + sd * 38, 130), "front trotter, under the body")
        S.shape(blob([(-9, -8), (9, -8), (10, 6), (3, 12), (0, 6), (-3, 12), (-10, 6)], 0.8), "#3E322E",
                T=frame(100 + sd * 42, 154, -sd * 8), shadow=0)
    S.group("body")
    bd = blob(sym([(100, 28), (78, 30), (60, 42), (50, 66), (48, 92), (44, 114), (46, 134), (60, 150), (100, 154)]), 0.95)
    if tusker:   # a broad saddle of bristles painted over the shoulders and back, its back edge ragged
        sad = tufts(100, 98, 46, 14, 0.18, 0, 1.0, 1.25, 0.7, sweep=14)
        deco = (f'<path d="{ell(100, 80, 30, 44)}" fill="{shade(fur, 0.84)}" opacity="0.4"/>'
                f'<path d="{sad}" fill="{light(fur, 1.5)}" opacity="0.8"/>')
    else:
        deco = f'<path d="{ell(100, 80, 30, 44)}" fill="{shade(fur, 0.84)}" opacity="0.45"/>'
    S.shape(bd, fur, shadow=0, decor=deco)
    if not tusker:   # thorns over the whole back: staggered rows, each thorn leaning back and out from where it stands
        rows = ((50, (-16, 16)), (70, (-32, 0, 32)), (92, (-38, -13, 13, 38)))
        for i, (y, xs) in enumerate(rows):
            for x in xs:
                L = 26 - i * 1.5 - abs(x) * 0.12
                a = 180 + x * 1.1                 # straight back in the middle, leaning out towards the flanks
                S.shape(blob([(-6.5, 0), (0, L), (6.5, 0)], 0.5), thorn, T=frame(100 + x, y + 4, a), shadow=2, sop=0.25,
                        decor=f'<path d="M 0 0 L 6.5 0 L 0 {L} Z" fill="{shade(thorn, 0.75)}" opacity="0.45"/>')
    ruffc = light(fur, 1.06) if not tusker else light(fur, 1.12)
    S.shape(tufts(100, 120, 52 if tusker else 50, 13 if tusker else 12, 0.2, 0, 1.0, 0.7, 0.6, sweep=22), ruffc, shadow=3, sop=0.2)
    for sd in (-1, 1):
        torn = (tusker and sd == 1)
        ear = blob([(100 + sd * 14, 126), (100 + sd * 28, 102), (100 + sd * 36, 110)]
                   + ([(100 + sd * 33, 116), (100 + sd * 37, 120)] if torn else []) + [(100 + sd * 30, 130)], 0.55)
        S.shape(ear, fur, shadow=2, sop=0.18,
                decor=f'<path d="{blob([(100 + sd * 19, 123), (100 + sd * 28, 108), (100 + sd * 31, 114), (100 + sd * 27, 126)], 0.6)}" fill="{PINK_}" opacity="0.7"/>')
    head = blob(sym([(100, 110), (80, 113), (67, 127), (69, 146), (79, 162), (84, 172), (100, 178)]), 0.9)
    S.shape(head, fur, shadow=3, sop=0.18)
    # today's tusks, then the disc over their roots (as today's boar draws them); the old tusker's grown 1.3x from the root
    for d, sd in ((TUSK_L, -1), (TUSK_R, 1)):
        T = f"translate({100 + sd * 12} 172) scale(1.3) translate({-(100 + sd * 12)} -172)" if tusker else ""
        S.shape(d, TUSK_C, T=T, shadow=2, sop=0.25)
    S.shape(ell(100, 174, 15, 11), snout, shadow=3, sop=0.25,
            decor="".join(f'<path d="{ell(100 + sd * 6, 174.5, 3.2, 4.4)}" fill="#6E4A48"/>' for sd in (-1, 1)))
    return save(name, S)


def antler(side, k=1.0):
    """One antler as one shape (tapers joined, one fill): its base inside the skull's outline, the beam going out to
    the side and then back, four tines."""
    P = side_fn(side)
    beam = [(89, 142), (76, 138), (62, 130), (50, 116), (44, 98)]
    d = taper(P(beam), 5.4 * k, 3) + " " + circ(*P([beam[0]])[0], 5.6 * k)   # a round base, part of the antler
    for root, tip in (((74, 138), (66, 154)), ((60, 129), (42, 132)), ((51, 118), (30, 110)), ((46, 104), (28, 92))):
        d += " " + taper(P([root, ((root[0] + tip[0]) / 2 + 1, (root[1] + tip[1]) / 2), tip]), 3.6 * k, 1.9)
    return d


def side_fn(s):
    return side(s)


def stag(name="stag", fur="#9A6A44", pale="#E6D6BE", bone="#E8DCC2", dark="#6E4A30"):
    S = Sprite("STAG (round 25 redo): a red deer stag from above: a slim body and a "
               "short tail straight back, a soft neck mane, a long head (no line down it) with the antlers growing out "
               "of the top of the skull (each from a burr on the head, one shape with its tines), big leaf ears out to "
               "the sides below them, a pale muzzle and a dark nose. Parts: #back (tail; pivot at its root), #body. " + LAYOUT)
    # (p25-foes polish: the stag's rump was a plain round end with a dark peg of a tail, which read as a nub or a second
    # head.) A red deer's rump from above: the haunches a little fuller than the waist, a pale rump patch painted over
    # the back end (it reaches the body's edge, so it reads as the coat's colour, not a hole), and a short tail of the
    # coat's colour lying on the patch, just past the body.
    S.group("back", (100, 32), "short tail, straight back, out of the pale rump patch")
    S.shape(blob(sym([(100, 34), (93.5, 31), (92.5, 20), (95.5, 13), (100, 11.5)]), 0.8), shade(fur, 0.92), shadow=0)
    S.group("body")
    bd = blob(sym([(100, 27), (91, 24), (79, 27), (69.5, 37), (66, 50), (70, 66), (74.5, 82), (71, 100), (71, 118), (84, 128), (100, 130)]), 0.95)
    rump = f'<path d="{ell(100, 25, 21, 19)}" fill="{pale}" opacity="0.95"/>'
    S.shape(bd, fur, shadow=0, decor=f'<path d="{ell(100, 84, 15, 30)}" fill="{shade(fur, 0.8)}" opacity="0.4"/>' + rump)
    S.shape(cloud(100, 124, 22, 10, 0.55, 9), shade(fur, 0.84), shadow=3, sop=0.18, T="translate(100 124) scale(1.15 0.85) translate(-100 -124)")
    for sd in (-1, 1):   # the ears: out to the sides, a little back, tucked under the skull
        S.shape(blob([(0, -2), (6, 4), (8, 14), (4, 24), (0, 27), (-4, 24), (-8, 14), (-6, 4)], 0.85), fur,
                T=f"translate({100 + sd * 18} 156) rotate({sd * -94})", shadow=2, sop=0.2,
                decor=f'<path d="{ell(0, 14, 3.4, 8)}" fill="{pale}" opacity="0.6"/>')
    hd = blob([(100, 124), (115, 128), (123, 142), (119, 160), (110, 174), (100, 184), (90, 174), (81, 160), (77, 142), (85, 128)], 0.9)
    S.shape(hd, fur, shadow=3, sop=0.15, decor=f'<path d="M 82 164 C 92 171 108 171 118 164 L 118 190 L 82 190 Z" fill="{pale}"/>')
    for sd in (-1, 1):   # antlers on the skull: the burr sits on the head, the beam grows out of it
        S.shape(antler(sd), bone, shadow=3, sop=0.25)
    nose(S, 100, 178, 6.5, 4.5)
    return save(name, S)


BUILD = {"thornback": boar, "tusker": lambda: boar("tusker", fur="#6A5E54", ridge="#3E3632"), "stag": stag}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
