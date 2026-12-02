"""e24-beasts, batch 2: boars (the thornback redo, the old tusker), rats, the panther, the stag.
python beasts2.py [name ...]"""
import sys
from beasts import P_
from kit import *

PINK_ = "#9C7E8C"   # the wolves' dusky inner ear


def union(*ds):
    return " ".join(ds)


# ------------------------------------------------------------------ boars
def boar(name="thornback", fur="#6E5546", ridge="#4E3A30", snout="#B88C80", tusk="#EFE6D2", thorn="#D9CBA8",
         thorns=True, tusks=1.0):
    desc = {"thornback": "THORNBACK BOAR (redo of today's boar): a wedge of a wild boar from above, heavy at the "
                         "shoulders, a dark bristle ridge down the back with two rows of pale thorns growing out of it, "
                         "small pointed ears, a long tapering head ending in a flat pink snout disc with two nostrils, "
                         "and curved tusks out to the sides.",
            "tusker": "OLD TUSKER: a wild boar without thorns, older and bigger in the head: a shaggy grey-brown coat "
                      "with a long mane of bristles from the crown down the spine, one torn ear, and great tusks that "
                      "curl up and back past the cheeks."}[name]
    S = Sprite(desc + " Parts: #back (tail), #arm-l / #arm-r (front trotters, under the body), #body. " + LAYOUT)
    tusker = name == "tusker"
    S.group("back", (100, 36), "tail with a tuft")
    S.shape(taper([(100, 40), (98, 26), (102, 14)], 3.5, 3), shade(fur, 0.9), shadow=0)
    S.shape(ell(102, 12, 6, 7), ridge, shadow=2)
    for sd, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + sd * 38, 130), "front trotter, under the body")
        S.shape(blob([(-9, -8), (9, -8), (10, 6), (3, 12), (0, 6), (-3, 12), (-10, 6)], 0.8), "#3E322E",
                T=frame(100 + sd * 42, 154, -sd * 8), shadow=0)
    S.group("body")
    body = blob(sym([(100, 28), (78, 30), (60, 42), (50, 66), (48, 92), (44, 114), (46, 134), (60, 150), (100, 154)]), 0.95)
    S.shape(body, fur, shadow=0, decor=f'<path d="{ell(100, 80, 22, 44)}" fill="{shade(fur, 0.82)}" opacity="0.45"/>')
    if thorns:
        S.shape(tufts(100, 80, 13, 9, 0.35, 0, 1.0, 4.2, 0.6), ridge, shadow=2, sop=0.2)
        for i, y in enumerate((44, 62, 80, 98)):
            for sd in (-1, 1):
                L = 24 - i * 1.5
                S.shape(blob([(-5.5, 0), (0, L), (5.5, 0)], 0.5), thorn, T=frame(100 + sd * 8, y + 6, sd * 30 + 180), shadow=2, sop=0.25,
                        decor=f'<path d="M 0 0 L 6 0 L 0 {L} Z" fill="{shade(thorn, 0.75)}" opacity="0.5"/>')
    else:   # the tusker's long bristle crest, from the crown down the spine
        S.shape(tufts(100, 78, 13, 11, 0.32, 0, 1.0, 4.0, 0.6), light(ridge, 1.35), shadow=2, sop=0.2)
    # the bristly shoulder ruff that sets the head off the body (the wolves' ruff, stiffer)
    ruffc = light(fur, 1.06) if not tusker else light(fur, 1.12)
    S.shape(tufts(100, 120, 52 if tusker else 50, 13 if tusker else 12, 0.2, 0, 1.0, 0.7, 0.6, sweep=22), ruffc, shadow=3, sop=0.2)
    for sd in (-1, 1):
        torn = (tusker and sd == 1)
        ear = blob([(100 + sd * 14, 126), (100 + sd * 28, 102), (100 + sd * 36, 110)]
                   + ([(100 + sd * 33, 116), (100 + sd * 37, 120)] if torn else []) + [(100 + sd * 30, 130)], 0.55)
        S.shape(ear, fur, shadow=2, sop=0.18,
                decor=f'<path d="{blob([(100 + sd * 19, 123), (100 + sd * 28, 108), (100 + sd * 31, 114), (100 + sd * 27, 126)], 0.6)}" fill="{PINK_}" opacity="0.7"/>')
    head = blob(sym([(100, 110), (80, 113), (67, 127), (69, 146), (80, 165), (87, 178), (100, 182)]), 0.9)
    S.shape(head, fur, shadow=3, sop=0.18, decor=strokes("M 100 120 L 100 162", light(fur, 1.14), 5, 0.55))
    for sd in (-1, 1):
        k = tusks
        S.shape(taper([(100 + sd * 10, 166), (100 + sd * 22 * k, 162), (100 + sd * 28 * k, 148 - 6 * (k - 1)),
                       (100 + sd * 26 * k, 136 - 14 * (k - 1))], 5.5 * min(k, 1.25), 2), tusk, shadow=2, sop=0.25)
    S.shape(ell(100, 176, 13.5, 10), snout, shadow=3, sop=0.25,
            decor="".join(f'<path d="{ell(100 + sd * 5, 177, 2.6, 3.6)}" fill="#5A3A38" opacity="0.8"/>' for sd in (-1, 1)))
    return save(name, S)


# ------------------------------------------------------------------ rats
def rat(name="giant-rat", fur="#7B6E66", belly="#A2968C", skin="#D9A0A0", mange=False):
    desc = {"giant-rat": "GIANT RAT: a dog-sized rat from above, one pear of a body with the weight at the rump, a long "
                         "bare pink tail in an S behind, a pointed head with round pink-lined ears, a pink nose tip, two "
                         "small pink forepaws. Not a stack of small rats: one animal.",
            "plague-rat": "PLAGUE RAT: the giant rat gone sick: thinner, hunched, a ragged coat of spiky clumps with bald "
                          "patches of sore skin, greenish boils on the back, a kinked tail, one ear chewed."}[name]
    S = Sprite(desc + " Parts: #back (tail, sways), #arm-l / #arm-r (forepaws, under the body), #body. " + LAYOUT)
    S.group("back", (100, 52), "the tail, one bare S curve")
    if not mange:
        sp = curve((100, 52), (130, 30), (112, 4), 9) + curve((112, 4), (96, -14), (76, -6), 6)[1:]
    else:
        sp = curve((100, 52), (128, 34), (114, 14), 8) + [(104, 2), (82, -4), (72, 2)]
    S.shape(taper(sp, 7.5, 2.5), skin, shadow=0,
            decor="".join(strokes(f"M {x - 6} {y} L {x + 6} {y}", shade(skin, 0.75), 1.8, 0.5) for x, y in sp[1:-2:2]))
    for sd, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + sd * 22, 140), "forepaw")
        S.shape(blob([(-7, -6), (7, -6), (8, 6), (4, 11), (0, 9), (-4, 11), (-8, 6)], 0.8), skin,
                T=frame(100 + sd * 26, 162, -sd * 8), shadow=0, side=False)
    S.group("body")
    hw = 40 if not mange else 34
    body = blob(sym([(100, 40), (100 - hw * 0.6, 44), (100 - hw, 64), (100 - hw * 1.02, 88), (100 - hw * 0.9, 112),
                     (100 - hw * 0.68, 132), (100 - hw * 0.5, 146), (100, 152)]), 0.95)
    deco = f'<path d="{ell(100, 80, hw * 0.5, 34)}" fill="{shade(fur, 0.84)}" opacity="0.45"/>'
    if mange:   # one big bald sore on the haunch, the skin showing through, its edge ragged
        deco += f'<path d="{ell(84, 74, 9, 12)}" fill="#B88C84"/>' + f'<path d="{ell(86, 71, 4, 5)}" fill="#D4A8A0" opacity="0.6"/>'
    S.shape(body if not mange else ragged(100, 96, 35, 56, 11, 0.13, 3, 0.75), fur, shadow=0, decor=deco)
    if mange:   # a cluster of three sick boils on the right shoulder, one form
        S.shape(circles([(116, 84, 6.5), (124, 92, 5), (112, 94, 4.5)]), "#9DAA62", shadow=2, sop=0.25)
        S.shape(ragged(100, 128, 33, 20, 9, 0.16, 5, 0.7), light(fur, 1.05), shadow=3, sop=0.18)
    else:
        S.shape(cloud(100, 128, 30, 12, 0.5, 8), light(fur, 1.06), shadow=3, sop=0.18, T="translate(100 128) scale(1.1 0.7) translate(-100 -128)")
    for sd in (-1, 1):
        chew = mange and sd == -1
        S.shape(circ(100 + sd * 20, 126, 10.5 if not chew else 9), fur, shadow=2, sop=0.18,
                decor=f'<path d="{circ(100 + sd * 20.5, 127, 6.5 if not chew else 5)}" fill="{skin}" opacity="0.85"/>'
                      + (f'<path d="{circ(100 + sd * 28, 120, 4)}" fill="{fur}"/>' if chew else ""))
    hd = blob([(100, 120), (117, 126), (120, 142), (111, 161), (100, 174), (89, 161), (80, 142), (83, 126)], 0.9)
    S.shape(hd, fur, shadow=3, sop=0.18,
            decor=f'<path d="M 84 156 C 92 164 108 164 116 156 L 116 180 L 84 180 Z" fill="{belly}"/>'
                  + strokes("M 100 130 L 100 152", light(fur, 1.15), 4, 0.5))
    S.shape(ell(100, 170, 5.5, 4.5), skin, shadow=2, side=False, decor='<circle cx="98.5" cy="168.5" r="1.6" fill="#FFFFFF" opacity="0.5"/>')
    return save(name, S)


# ------------------------------------------------------------------ panther
def panther(name="panther", fur="#46424F", muzzle="#625E6E"):
    S = Sprite("PANTHER: a black big cat from above, long and low: broad shoulders over two big round forepaws, a "
               "narrow waist and hips, ghost rosettes in the black coat, a long thin tail in a lazy S, a round head "
               "with rounded ears and a short broad muzzle; no ruff. Reads against the wolves by its length, the round "
               "cat head and the tail. Parts: #back (tail, sways), #arm-l / #arm-r (forepaws, under the body), #body. " + LAYOUT)
    S.group("back", (100, 40), "long tail")
    sp = curve((100, 44), (94, 16), (118, 2), 8) + curve((118, 2), (140, -10), (146, 10), 5)[1:]
    S.shape(taper(sp, 7, 5.5), fur, shadow=0)
    for sd, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + sd * 28, 128), "forepaw, under the body")
        S.shape(blob([(-11, -10), (0, -14), (11, -10), (12, 4), (6, 11), (0, 12), (-6, 11), (-12, 4)], 0.9), fur,
                T=frame(100 + sd * 32, 156, -sd * 6), shadow=0,
                decor="".join(f'<path d="{ell(dx, 8, 2.4, 3)}" fill="{shade(fur, 0.7)}" opacity="0.8"/>' for dx in (-6, 0, 6)))
    S.group("body")
    body = blob(sym([(100, 30), (88, 33), (80, 46), (78, 70), (75, 96), (66, 114), (64, 132), (74, 146), (100, 150)]), 0.95)
    ros = "".join(f'<path d="{circ(x, y, r)}" fill="none" stroke="{shade(fur, 0.72)}" stroke-width="2.6" opacity="0.6"/>'
                  for x, y, r in ((88, 56, 5), (112, 60, 5.5), (94, 78, 5), (110, 90, 5), (86, 100, 5.5), (116, 112, 5), (100, 46, 4)))
    blades = "".join(f'<path d="{ell(100 + sd * 17, 118, 12, 18)}" fill="{light(fur, 1.2)}" opacity="0.45" '
                     f'transform="rotate({sd * -16} {100 + sd * 17} 118)"/>' for sd in (-1, 1))
    S.shape(body, fur, shadow=0, decor=f'<path d="{ell(100, 72, 12, 38)}" fill="{shade(fur, 0.8)}" opacity="0.5"/>' + ros + blades)
    for sd in (-1, 1):
        S.shape(blob([(100 + sd * 11, 136), (100 + sd * 17, 118), (100 + sd * 27, 116), (100 + sd * 30, 126), (100 + sd * 27, 138)], 0.8),
                fur, shadow=2, sop=0.18, decor=f'<path d="{ell(100 + sd * 22, 127, 4.5, 6)}" fill="#8A7088" opacity="0.55"/>')
    S.shape(ell(100, 146, 27, 24), fur, shadow=3, sop=0.15)
    S.shape(blob([(100, 148), (113, 152), (116, 162), (110, 171), (100, 174), (90, 171), (84, 162), (87, 152)], 0.9), muzzle, shadow=3, sop=0.2,
            decor=strokes("M 100 151 L 100 160", light(muzzle, 1.15), 3.5, 0.5))
    nose(S, 100, 165, 6, 4.5, col="#7A5868", dot="#B08898")
    return save(name, S)


# ------------------------------------------------------------------ stag
def antler(side, k=1.0):
    """One antler as one fused shape (a union of tapers, one fill): a beam sweeping out and back, four tines."""
    P = P_(side)
    d = taper(P([(88, 128), (70, 118), (54, 112), (40, 98), (34, 80)]), 5 * k, 3)
    for root, tip in (((70, 118), (66, 142)), ((54, 112), (44, 130)), ((44, 102), (26, 104)), ((38, 92), (22, 84))):
        d += " " + taper(P([root, ((root[0] + tip[0]) / 2 + 2, (root[1] + tip[1]) / 2), tip]), 3.6 * k, 2)
    return d


def stag(name="stag", fur="#9A6A44", pale="#E6D6BE", bone="#E8DCC2", dark="#6E4A30"):
    S = Sprite("STAG: a red deer stag from above: a slim long body with a pale rump patch and a short tail, a long "
               "neck carrying a narrow head, big ears out to the sides, a dark nose, and the silhouette: a wide crown "
               "of branching antlers, each antler one fused shape. Parts: #back (tail), #body. " + LAYOUT)
    S.group("back", (100, 34), "short tail")
    S.shape(blob(sym([(100, 34), (92, 30), (90, 20), (96, 14), (100, 16)]), 0.8), pale, shadow=0,
            decor=f'<path d="{ell(100, 16, 4, 4)}" fill="{dark}"/>')
    S.group("body")
    body = blob(sym([(100, 26), (84, 28), (71, 40), (66, 60), (71, 82), (69, 102), (71, 118), (84, 128), (100, 130)]), 0.95)
    S.shape(body, fur, shadow=0, decor=f'<path d="{ell(100, 80, 16, 40)}" fill="{shade(fur, 0.78)}" opacity="0.55"/>'
            + "".join(f'<path d="{ell(100 + sd * 26, 86, 6, 26)}" fill="{light(fur, 1.15)}" opacity="0.4"/>' for sd in (-1, 1)))
    # the neck with its darker shaggy mane
    S.shape(tufts(100, 122, 24, 9, 0.22, 0, 1.0, 1.0, 0.6, sweep=20), shade(fur, 0.78), shadow=3, sop=0.18)
    for sd in (-1, 1):
        S.shape(antler(sd), bone, shadow=3, sop=0.25)
        S.shape(ell(0, 0, 7.5, 15), fur, T=f"translate({100 + sd * 22} 142) rotate({sd * -62})", shadow=2, sop=0.2,
                decor=f'<path d="{ell(0, 1, 3.5, 9)}" fill="{pale}" opacity="0.6"/>')
    hd = blob([(100, 128), (113, 134), (115, 150), (110, 172), (100, 181), (90, 172), (85, 150), (87, 134)], 0.9)
    S.shape(hd, fur, shadow=3, sop=0.15, decor=f'<path d="M 84 166 C 92 172 108 172 116 166 L 116 186 L 84 186 Z" fill="{pale}"/>'
            + strokes("M 100 136 L 100 160", light(fur, 1.15), 4, 0.5))
    nose(S, 100, 177, 6.5, 4.5)
    return save(name, S)


BUILD = {"thornback": boar, "tusker": lambda: boar("tusker", fur="#6A5E54", ridge="#3E3632", thorns=False, tusks=1.35),
         "giant-rat": rat, "plague-rat": lambda: rat("plague-rat", fur="#6E6E5C", belly="#8E8C76", mange=True),
         "panther": panther, "stag": stag}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
