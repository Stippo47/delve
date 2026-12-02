"""e24-beasts, batch 4: redos of today's weak beasts, kept recognisable: the croc (its axes fixed), the jackal guard,
the cobra, the scarab.  python beasts4.py [name ...]"""
import sys
from beasts import P_
from kit import *
from common import SHOULDERS

STEEL, DSTEEL, WOOD, DWOOD, GOLD = "#D3D8E0", "#8E96A4", "#9A6A40", "#6A4528", "#E9B23C"


def axe(S, T, out=1, haft=58, steel=STEEL, wood=WOOD):
    """A bearded war axe in the frame T: the fist at y=0, the haft along +y, the head at the far end with its blade
    turned to the side `out` (+1 = local +x): an iron cheek on the haft, the bearded blade sweeping back, a bright edge."""
    S.shape(taper([(0, -12), (0, haft * 0.5), (0, haft + 4)], 4.2, 3.6), wood, T=T, shadow=0,
            decor=strokes(f"M -1.5 -8 L -1.5 {haft}", light(wood, 1.3), 1.6, 0.6))
    o = out
    blade = blob([(0, haft - 14), (o * 12, haft - 16), (o * 24, haft - 22), (o * 30, haft - 10), (o * 30, haft + 6),
                  (o * 24, haft + 10), (o * 12, haft + 4), (0, haft + 6)], 0.75)
    S.shape(blade, steel, T=T, shadow=3, sop=0.3,
            decor=f'<path d="M {o * 26} {haft - 18} Q {o * 34} {haft - 4} {o * 26} {haft + 10}" fill="none" stroke="#FFFFFF" stroke-width="4" opacity="0.7"/>'
                  + f'<path d="{rr(o * 6, haft - 4, 12, 22, 3)}" fill="{DSTEEL}"/>'
                  + f'<circle cx="{o * 6}" cy="{haft - 4}" r="2.2" fill="#F4F6F9"/>')


# ------------------------------------------------------------------ croc
def croc(name="croc", hide="#5E7A44", belly="#B8B07A", scute="#4A6236", fist="#6E8A50", tooth="#F2ECDA"):
    S = Sprite("CROC (redo of today's croc, kept recognisable: the swamp croc-man with two axes): a heavy croc-man from "
               "above: a thick tail swinging behind, broad rounded shoulders, a double row of armour scutes down the "
               "back of the neck, a long broad flat snout pushed forward with two eye bumps (no pupils) at its root, "
               "the tips of three teeth a side showing along the jaw. Two real bearded war axes, one in each clawed "
               "fist under the shoulders, wooden hafts, iron heads with a bright edge, blades turned out, both whole "
               "inside the box. Parts: #back (tail), #arm-r / #arm-l (fist + axe, before the body), #body. " + LAYOUT)
    S.group("back", (100, 80), "thick tail")
    sp = curve((100, 84), (86, 50), (110, 22), 8) + [(122, 8)]
    S.shape(taper(sp, 17, 5), hide, shadow=0,
            decor="".join(f'<path d="{ell(x, y, 4, 3)}" fill="{scute}" opacity="0.8"/>' for x, y in sp[1:-2]))
    for s, g in ((1, "arm-r"), (-1, "arm-l")):
        S.group(g, (100 + s * 60, 108), "clawed fist with a bearded axe, the blade turned out")
        x, y = 100 + s * 60, 132
        T = frame(x, y, s * 8)
        axe(S, T, out=s, haft=52)
        S.shape(rr(0, 0, 24, 26, 9), fist, T=T, shadow=3, sop=0.3,
                decor=strokes("M -12 -4 L 12 -4 M -12 4 L 12 4", shade(fist, 0.75), 2, 0.5))
        for dx in (-7, 0, 7):
            S.shape(blob([(-2.6, 0), (0, 7), (2.6, 0)], 0.6), tooth, T=f"{T} translate({dx} 11)", shadow=0, side=False)
    S.group("body")
    S.shape(blob(sym([(100, 64), (72, 68), (48, 82), (40, 104), (48, 126), (70, 134), (100, 132)]), 0.95), hide, shadow=0,
            decor=f'<path d="{ell(100, 96, 30, 22)}" fill="{shade(hide, 0.82)}" opacity="0.5"/>')
    for s in (-1, 1):   # two rows of scutes down the back of the neck
        S.shape(" ".join(rr(100 + s * 8, y, 9, 11, 4) for y in (70, 84)), scute, shadow=2, sop=0.25)
    head = blob(sym([(100, 92), (76, 96), (64, 112), (66, 136), (70, 160), (74, 180), (86, 192), (100, 194)]), 0.9)
    teeth = "".join(f'<path d="M {100 + s * (30 - (y - 152) * 0.08)} {y} l {s * 5} 3 l {-s * 5} 3 Z" fill="{tooth}"/>' for s in (-1, 1) for y in (152, 166, 180))
    S.shape(head, hide, shadow=3, sop=0.18,
            decor=f'<path d="{ell(100, 166, 20, 26)}" fill="{light(hide, 1.1)}" opacity="0.6"/>'
                  + "".join(f'<path d="{ell(100 + s * 6, 187, 2.6, 3.2)}" fill="#2E3A24"/>' for s in (-1, 1)))
    S.raw(teeth)
    for s in (-1, 1):
        S.shape(ell(100 + s * 22, 116, 11, 12), light(hide, 1.06), shadow=3, sop=0.25)
    return save(name, S)


# ------------------------------------------------------------------ jackal guard
def jackal(name="jackal", fur="#34303A", furl="#4A4552", gold=GOLD, linen="#EDE6D6", turq="#3FAE9E", lapis="#3E5AA8",
           bronze="#C08A3E"):
    S = Sprite("JACKAL GUARD (redo of today's jackal, its shape and colours kept): a tomb guard with a jackal's head "
               "in the heroes' bust build: white linen shoulders, a broad usekh collar over them in bands of gold, "
               "turquoise and lapis with a row of gold drop beads at its edge, a black jackal head the heroes' size: a "
               "round skull, two tall pointed ears standing up and back with gold inside, a long tapering snout with a "
               "gold stripe and a dark nose. A gold-bladed spear in the right fist (arm-r, it thrusts), a round bronze "
               "shield with a gold sun boss on the left arm (arm-l). No eyes. Parts: #arm-r, #body, #arm-l. " + LAYOUT)
    S.group("arm-r", (154, 108), "spear in the right fist")
    T = frame(156, 120, 0)
    S.shape(taper([(0, -60), (0, 0), (0, 52)], 3.6, 3.4), DWOOD, T=T, shadow=0,
            decor=strokes("M -1.2 -56 L -1.2 50", light(DWOOD, 1.4), 1.4, 0.6))
    S.shape(blob([(-7, 44), (7, 44), (13, 58), (9, 74), (0, 88), (-9, 74), (-13, 58)], 0.8), gold, T=T, shadow=3, sop=0.3,
            decor='<path d="M -2 48 L -2 84" stroke="#FFF4CC" stroke-width="3" opacity="0.8"/>' + f'<path d="{rr(0, 45, 18, 6, 2.5)}" fill="{shade(gold, 0.75)}"/>')
    S.shape(rr(0, 0, 21, 25, 8), furl, T=T, shadow=3, sop=0.3)
    S.group("body")
    S.shape(SHOULDERS, linen, shadow=0, decor=f'<path d="M 26 108 C 26 82 54 76 100 76 L 100 140 C 54 140 26 134 26 108 Z" fill="#FFFFFF" opacity="0.25"/>')
    collar = blob(sym([(100, 70), (72, 74), (46, 86), (36, 104), (44, 124), (64, 134), (100, 136)]), 0.95)
    bands = (f'<path d="{blob(sym([(100, 78), (74, 82), (54, 92), (46, 106), (54, 120), (70, 128), (100, 130)]), 0.95)}" fill="{turq}"/>'
             + f'<path d="{blob(sym([(100, 84), (78, 88), (62, 96), (56, 108), (62, 118), (76, 124), (100, 126)]), 0.95)}" fill="{gold}"/>'
             + f'<path d="{blob(sym([(100, 88), (80, 92), (68, 100), (64, 108), (70, 116), (80, 120), (100, 122)]), 0.95)}" fill="{lapis}"/>')
    S.shape(collar, gold, shadow=3, sop=0.2, decor=bands)
    beads = [(100 + s * dx, y) for s in (-1, 1) for dx, y in ((60, 122), (50, 114), (42, 104), (46, 92), (56, 84))]
    S.shape(circles([(x, y, 3.6) for x, y in beads]), gold, shadow=2, sop=0.2)
    for s in (-1, 1):
        ear = blob([(100 + s * 14, 96), (100 + s * 26, 30), (100 + s * 36, 26), (100 + s * 44, 92), (100 + s * 36, 108)], 0.55)
        inner = blob([(100 + s * 22, 92), (100 + s * 29, 42), (100 + s * 34, 42), (100 + s * 38, 92)], 0.55)
        S.shape(ear, fur, shadow=2, sop=0.2, decor=f'<path d="{inner}" fill="{gold}"/>')
    S.shape(ell(100, 104, 40, 36), fur, shadow=3, sop=0.18, decor=f'<path d="{ell(88, 90, 16, 11)}" fill="{furl}" opacity="0.8"/>')
    sn = blob([(100, 108), (117, 116), (118, 142), (110, 170), (100, 182), (90, 170), (82, 142), (83, 116)], 0.85)
    S.shape(sn, furl, shadow=4, decor=strokes("M 100 116 L 100 160", gold, 6, 1)
            + f'<path d="M 82 160 C 90 168 110 168 118 160 L 118 190 L 82 190 Z" fill="{fur}" opacity="0.6"/>')
    nose(S, 100, 175, 9, 6.5, col="#1E1A22", dot="#5A5462")
    S.group("arm-l", (46, 108), "round bronze shield on the left arm")
    S.shape(circ(48, 128, 30), bronze, shadow=3, sop=0.3,
            decor=f'<path d="{circ(48, 128, 24)}" fill="none" stroke="{shade(bronze, 0.75)}" stroke-width="3"/>'
                  + "".join(f'<path d="M 48 128 L {f(48 + 22 * math.cos(math.radians(a)))} {f(128 + 22 * math.sin(math.radians(a)))}" stroke="{shade(bronze, 0.82)}" stroke-width="2.4"/>' for a in range(0, 360, 30)))
    S.shape(circ(48, 128, 9), gold, shadow=2, sop=0.3, decor='<circle cx="45" cy="125" r="3" fill="#FFF4CC" opacity="0.8"/>')
    return save(name, S)


# ------------------------------------------------------------------ cobra
def spiral(cx, cy, r0, r1, turns, a0=90, n=40):
    return [(cx + (r0 + (r1 - r0) * i / (n - 1)) * math.cos(math.radians(a0 + 360 * turns * i / (n - 1))),
             cy + (r0 + (r1 - r0) * i / (n - 1)) * math.sin(math.radians(a0 + 360 * turns * i / (n - 1)))) for i in range(n)]


def cobra(name="cobra", scale_="#C8A35A", band="#7A5A30", hoodc="#D6B068", belly="#EEDCAA", dark="#5A3E22"):
    S = Sprite("COBRA (redo of today's cobra, kept recognisable: sandy gold, banded brown, reared with its hood spread): "
               "seen from above: the body lies in one smooth spiral coil behind (one continuous form tapering to a thin "
               "tail tip out to the side, dark bands painted across it), the neck rises from the coil's middle into a "
               "broad spade-shaped hood showing the spectacle mark on its back and a pale rim, a small wedge of a head "
               "at the front and a forked tongue. Parts: #back (the coil), #top-hood (the hood), #front (tongue), #top "
               "(head). " + LAYOUT)
    S.group("back", (100, 76), "the coil, one continuous body")
    # the neck end sits in the middle of the coil (under the hood); the body winds out from it, thinning, and the
    # tail tip trails off to the side
    sp = spiral(100, 74, 4, 46, 1.25, a0=70, n=44)
    sp += [(sp[-1][0] + 8, sp[-1][1] - 14), (sp[-1][0] + 22, sp[-1][1] - 20)]
    S.shape(taper(sp, 20, 3), scale_, shadow=0,
            decor="".join(f'<path d="{ell(0, 0, 16, 4)}" transform="{frame(x, y, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) - 90)}" fill="{band}" opacity="0.75"/>'
                          for i, (a, (x, y), b) in enumerate(zip(sp, sp[1:], sp[2:])) if i % 3 == 2))
    S.group("top-hood", (100, 106), "the hood")
    hood = blob(sym([(100, 80), (76, 84), (56, 98), (50, 118), (58, 138), (78, 150), (100, 154)]), 0.9)
    spect = (f'<path d="{blob(sym([(100, 86), (88, 94), (84, 118), (90, 140), (100, 146)]), 0.9)}" fill="{band}" opacity="0.7"/>'
             + "".join(strokes(f"M {100 + sd * 16} {y} Q {100 + sd * 32} {y + 2} {100 + sd * 44} {y + 10}", band, 3, 0.55)
                       for sd in (-1, 1) for y in (98, 112, 126)))
    rim = f'<path d="{hood}" fill="none" stroke="{belly}" stroke-width="7" opacity="0.8"/>'
    S.shape(hood, hoodc, shadow=4, sop=0.3, decor=rim + spect)
    S.group("front", (100, 150), "the tongue, it flicks")
    S.raw('<path d="M 100 168 L 100 184 M 100 184 L 95 191 M 100 184 L 105 191" fill="none" stroke="#C0404E" stroke-width="2.6" stroke-linecap="round"/>')
    S.group("top")
    hd = blob([(100, 134), (114, 139), (118, 153), (111, 167), (100, 172), (89, 167), (82, 153), (86, 139)], 0.85)
    S.shape(hd, scale_, shadow=4, sop=0.3,
            decor=strokes("M 90 142 Q 100 147 110 142", dark, 3.4, 0.5) + f'<path d="{ell(100, 160, 9, 7)}" fill="{light(scale_, 1.15)}" opacity="0.7"/>')
    return save(name, S)


# ------------------------------------------------------------------ scarab
def scarab(name="scarab", shell="#2E9C82", shell2="#2C6C9A", leg="#2A3A3E", sheen="#B8F0DC"):
    S = Sprite("SCARAB (redo of today's scarab, kept recognisable: the iridescent teal-to-blue beetle): from above: two "
               "domed wing cases meeting down a seam with faint grooves along them and a bright sheen, a broad rounded "
               "shield (pronotum) behind the head, a flat head with the scarab's toothed rake at the front, six thin "
               "jointed legs, the front pair broad and toothed for digging. No eyes. Parts: #back (the four back legs), "
               "#arm-l / #arm-r (the front legs), #body. " + LAYOUT)
    S.group("back", (100, 100), "the four back legs")
    for s in (-1, 1):
        P = P_(s)
        for hip, knee, foot in (((80, 104), (52, 96), (40, 70)), ((82, 86), (50, 70), (46, 40))):
            S.shape(taper(P([hip, knee, foot]), 4.5, 2.5), leg, shadow=0,
                    decor="".join(f'<path d="{circ(x, y, 1.6)}" fill="#6A8288"/>' for x, y in P([((knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2)])))
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 30, 124), "front leg, broad and toothed for digging")
        P = P_(s)
        S.shape(taper(P([(80, 128), (56, 134), (46, 158)]), 5, 4), leg, shadow=0)
        S.shape(blob(P([(42, 150), (40, 168), (44, 172), (46, 166), (50, 172), (52, 164), (55, 168), (54, 154)]), 0.6), leg, shadow=2, sop=0.25)
    S.group("body")
    S.add_def(f'<linearGradient id="scBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{shell2}" stop-opacity="0.75"/>'
              f'<stop offset="0.6" stop-color="{shell2}" stop-opacity="0"/></linearGradient>')
    shellp = blob(sym([(100, 36), (78, 38), (62, 52), (56, 78), (58, 102), (68, 118), (100, 120)]), 0.95)
    grooves = "".join(strokes(f"M {100 + s * dx} 50 Q {100 + s * (dx + 6)} 80 {100 + s * dx} 112", shade(shell, 0.7), 2, 0.45) for s in (-1, 1) for dx in (12, 24))
    S.shape(shellp, shell, shadow=0,
            decor=f'<rect x="40" y="30" width="120" height="90" fill="url(#scBlue)"/>'
                  + grooves + strokes("M 100 44 L 100 118", shade(shell, 0.55), 3, 0.8)
                  + f'<path d="{ell(82, 74, 7, 20)}" fill="{sheen}" opacity="0.4"/>' + f'<path d="{ell(118, 70, 4, 12)}" fill="{sheen}" opacity="0.25"/>')
    S.shape(blob(sym([(100, 108), (78, 110), (66, 120), (68, 134), (82, 142), (100, 144)]), 0.9), shell, shadow=4, sop=0.3,
            decor=f'<path d="{ell(88, 122, 9, 5)}" fill="{sheen}" opacity="0.4"/>')
    rake = blob(sym([(100, 138), (84, 140), (78, 150), (80, 160), (86, 158), (88, 164), (94, 160), (100, 166)]), 0.7)
    S.shape(rake, shade(shell, 0.85), shadow=3, sop=0.3, decor=f'<path d="{ell(100, 148, 10, 5)}" fill="{shell2}" opacity="0.5"/>')
    return save(name, S)


BUILD = {"croc": croc, "scarab": scarab}   # jackal() and cobra() were tried and dropped (docs/e24-beasts.md)
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
