"""e24-beasts, batch 3: the giant bat, the vulture, the monitor lizard and the basilisk, the giant centipede, the
owlbear.  python beasts3.py [name ...]"""
import sys
from beasts import P_, bear, BEARS
from kit import *


# ------------------------------------------------------------------ giant bat
def bat(name="giant-bat", fur="#6E5C56", wing="#54454E", bone="#8A7680", ear="#A07C86"):
    S = Sprite("GIANT BAT: a dog-sized cave bat from above, wings spread: one membrane per wing with a scalloped trailing "
               "edge and the finger bones painted on it, a small hooked thumb claw on the leading edge, a furry body, "
               "a tail membrane between the feet behind, a round head with two tall ears turned forward and a pug "
               "snout. Parts: #wing-l / #wing-r (wings, flap), #body. " + LAYOUT)
    for s, g in ((-1, "wing-l"), (1, "wing-r")):
        S.group(g, (100 + s * 14, 104), "wing")
        P = P_(s)
        w = P([(88, 114), (72, 120), (54, 118), (34, 110), (14, 98), (4, 86), (14, 84), (22, 82), (24, 70), (34, 78), (42, 64),
               (52, 78), (64, 62), (72, 80), (86, 84)])
        ribs = P([(54, 114), (8, 88), (54, 114), (26, 72), (54, 114), (44, 66), (54, 114), (66, 66)])
        rd = " ".join(f"M {f(ribs[i][0])} {f(ribs[i][1])} L {f(ribs[i + 1][0])} {f(ribs[i + 1][1])}" for i in range(0, 8, 2))
        S.shape(blob(w, 0.55), wing, shadow=0, decor=strokes(rd, bone, 3.5, 0.85)
                + strokes(" ".join(f"M {f(a)} {f(b)} L {f(c)} {f(d)}" for (a, b), (c, d) in [P([(88, 112), (54, 116)])]), bone, 5, 0.9))
        S.shape(blob(P([(54, 112), (48, 120), (50, 128), (54, 121), (58, 116)]), 0.6), "#E8E0D2", shadow=2, side=False)
    S.group("body")
    S.shape(blob(sym([(100, 62), (88, 66), (84, 80), (90, 92), (100, 90)]), 0.8), wing, shadow=0)
    S.shape(ragged(100, 100, 20, 27, 9, 0.1, 4, 0.75), fur, shadow=3, sop=0.2,
            decor=f'<path d="{ell(100, 94, 8, 14)}" fill="{shade(fur, 0.8)}" opacity="0.5"/>')
    for s in (-1, 1):
        ear_ = blob([(100 + s * 6, 124), (100 + s * 16, 140), (100 + s * 28, 150), (100 + s * 27, 126), (100 + s * 17, 114)], 0.6)
        S.shape(ear_, fur, shadow=2, sop=0.2,
                decor=f'<path d="{blob([(100 + s * 13, 124), (100 + s * 23, 142), (100 + s * 23, 127)], 0.6)}" fill="{ear}" opacity="0.85"/>')
    S.shape(ell(100, 126, 18, 17), fur, shadow=3, sop=0.18, decor=strokes("M 100 112 L 100 128", light(fur, 1.15), 4, 0.5))
    S.shape(ell(100, 141, 9.5, 7), light(fur, 1.15), shadow=2, sop=0.2,
            decor="".join(f'<path d="{ell(100 + s * 3.4, 142, 2, 2.6)}" fill="#3A2A30"/>' for s in (-1, 1)))
    return save(name, S)


# ------------------------------------------------------------------ vulture
def vulture(name="vulture", cover="#6A5444", prim="#3E3432", ruff="#EAE0CE", skin="#C99286", beak="#D8CBAE"):
    S = Sprite("VULTURE: a griffon vulture from above, wings spread wide: long broad wings with brown coverts and dark "
               "primaries splayed like fingers at the tips, a short dark tail fan, a fluffy pale ruff round the base of "
               "the neck, a bare pinkish head and a heavy pale hooked beak. Parts: #wing-l / #wing-r (wings), #back "
               "(tail fan), #body. " + LAYOUT)
    S.group("back", (100, 70), "tail fan")
    S.shape(blob([(100, 76), (86, 64), (84, 44), (92, 38), (100, 42), (108, 38), (116, 44), (114, 64)], 0.7), prim, shadow=0)
    for s, g in ((-1, "wing-l"), (1, "wing-r")):
        S.group(g, (100 + s * 18, 100), "wing, spread")
        P = P_(s)
        # the trailing edge (back, -y) is the long one; five primaries splay at the tip like fingers
        w = P([(86, 124), (60, 128), (36, 124), (22, 118), (6, 116), (12, 110), (-2, 104), (8, 98), (-4, 90), (8, 86), (0, 76),
               (14, 78), (12, 66), (26, 74), (34, 76), (46, 70), (58, 76), (72, 72), (88, 82)])
        dark = blob(P([(36, 124), (22, 118), (6, 116), (12, 110), (-2, 104), (8, 98), (-4, 90), (8, 86), (0, 76), (14, 78), (12, 66),
                       (26, 74), (34, 78), (42, 100)]), 0.6)
        lite = blob(P([(86, 122), (60, 124), (44, 118), (50, 106), (70, 104), (88, 106)]), 0.8)
        quills = " ".join(f"M {f(a_)} {f(b_)} L {f(c_)} {f(d_)}" for (a_, b_), (c_, d_) in
                          zip(P([(40, 114), (38, 104), (36, 94), (36, 86)]), P([(8, 112), (4, 102), (4, 90), (12, 76)])))
        S.shape(blob(w, 0.6), cover, shadow=0,
                decor=f'<path d="{dark}" fill="{prim}"/>' + f'<path d="{lite}" fill="{light(cover, 1.2)}" opacity="0.6"/>'
                      + strokes(quills, shade(prim, 0.6), 2.4, 0.7))
    S.group("body")
    S.shape(ell(100, 98, 20, 30), cover, shadow=3, sop=0.2, decor=f'<path d="{ell(100, 90, 9, 18)}" fill="{shade(cover, 0.8)}" opacity="0.5"/>')
    S.shape(ragged(100, 122, 24, 15, 10, 0.18, 2, 0.7), ruff, shadow=3, sop=0.2)
    S.shape(circles([(100, 130, 8), (100, 140, 11.5)]), skin, shadow=2, sop=0.2,
            decor=f'<path d="{ell(96, 136, 4, 4)}" fill="#FFFFFF" opacity="0.2"/>' + f'<path d="{ell(100, 132, 6, 5)}" fill="{shade(skin, 0.8)}" opacity="0.5"/>')
    S.shape(blob([(92, 146), (108, 146), (109, 154), (104, 164), (100, 167), (96, 164), (91, 154)], 0.8), beak, shadow=2, sop=0.25,
            decor='<path d="M 92 158 L 108 158 L 100 170 Z" fill="#4A3E36" opacity="0.7"/>')
    return save(name, S)


# ------------------------------------------------------------------ lizards
def lizard(name="monitor", skin="#7E7660", band="#A69E80", dark="#55503E", tongue="#C0506A", basilisk=False):
    desc = {"monitor": "MONITOR LIZARD: a big lizard from above: a long body low to the ground, four legs sprawled out "
                       "to the sides with the elbows and knees bent and three clawed toes each, a long tail swinging in "
                       "an S behind, a long narrow head with a forked tongue out, pale bands of spots across the back.",
            "basilisk": "BASILISK: the lizard grown into a monster: six legs, a tall sail of spines down the back, a crown "
                        "of horn spikes round the back of the skull, a heavier jaw, a greener scaled hide with gold "
                        "bands."}[name]
    S = Sprite(desc + " Parts: #back (tail, sways), #legs, #body. " + LAYOUT)
    S.group("back", (100, 64), "tail")
    sp = curve((100, 70), (84, 40), (104, 18), 8) + curve((104, 18), (124, -4), (108, -16), 6)[1:]
    S.shape(taper(sp, 15, 3), skin, shadow=0,
            decor="".join(strokes(f"M {x - 9} {y} L {x + 9} {y}", band, 3, 0.55) for x, y in sp[2:-2:2]))
    S.group("legs", None, "legs sprawled to the sides, under the body")
    hips = ((82, 82, 1), (80, 132, -1)) if not basilisk else ((82, 76, 1), (79, 104, 0), (80, 134, -1))
    for s in (-1, 1):
        P = P_(s)
        for hx, hy, d in hips:
            knee = (hx - 26, hy + (-6 if d > 0 else 4) + (2 if d == 0 else 0))
            foot = (hx - 30, hy + (18 * d if d else 14) * (-1 if d > 0 else 1))
            S.shape(taper(P([(hx, hy), knee, foot]), 7, 5.5), skin, shadow=0)
            fx, fy = P([foot])[0]
            for a in (-40, 0, 40):
                S.shape(taper([(fx, fy), (fx + 9 * math.sin(math.radians(a + (180 if d > 0 else 0) * 0 + (-s) * 20)),
                                         fy + 9 * math.cos(math.radians(a + (180 if d > 0 else 0))))], 2.6, 1.4), skin, shadow=0)
    S.group("body")
    body = blob(sym([(100, 62), (88, 68), (80, 86), (78, 110), (80, 132), (88, 146), (100, 150)]), 0.95)
    rows = ((80, ((-11, 3), (2, 3.8), (13, 2.6))), (96, ((-6, 3.6), (8, 3.2))), (112, ((-13, 2.8), (0, 3.8), (12, 3))),
            (128, ((-6, 3.2), (7, 3.4))), (142, ((0, 2.8),)))
    spots = "".join(f'<path d="{ell(100 + dx, y, r, r * 0.8)}" fill="{band}" opacity="0.8"/>' for y, row in rows for dx, r in row)
    S.shape(body, skin, shadow=0, decor=f'<path d="{ell(100, 106, 8, 34)}" fill="{dark}" opacity="0.35"/>' + spots)
    if basilisk:
        # a serrated gold ridge down the spine (one form), and the crown: a fan of horn spikes behind the skull
        S.shape(tufts(100, 100, 9, 9, 0.5, 0, 1.0, 4.6, 0.5), "#C9A24A", shadow=2, sop=0.25)
        S.shape(tufts(100, 156, 34, 6, 0.5, 0, 1.0, 1.0, 0.5, arc=210), "#D8BE78", shadow=3, sop=0.25,
                decor=f'<path d="{circ(100, 156, 22)}" fill="#A8883E" opacity="0.5"/>')
    hd = blob([(100, 140), (112, 146), (114, 160), (108, 176), (100, 184), (92, 176), (86, 160), (88, 146)] if not basilisk else
              [(100, 138), (116, 144), (118, 160), (111, 177), (100, 186), (89, 177), (82, 160), (84, 144)], 0.9)
    S.shape(hd, skin, shadow=3, sop=0.18, decor=strokes("M 100 146 L 100 166", band, 3.5, 0.5))
    S.raw(f'<path d="M 100 184 L 100 194 M 100 194 L 96 199 M 100 194 L 104 199" fill="none" stroke="{tongue}" stroke-width="2.4" stroke-linecap="round"/>')
    return save(name, S)


# ------------------------------------------------------------------ centipede
def centipede(name="centipede", body="#7A3326", plate="#A0442E", head="#C2502E", leg="#E2A040"):
    S = Sprite("GIANT CENTIPEDE: a long centipede from above in a loose S: one tapering body with its plates painted on "
               "(a lighter plate per segment, dark joints), a pair of yellow legs from every segment, a red head with two "
               "long antennae and a pair of hooked poison fangs. Parts: #legs, #body. " + LAYOUT)
    spine = curve((100, 166), (150, 128), (104, 94), 7) + curve((104, 94), (52, 62), (100, 22), 7)[1:] + [(110, 8)]
    S.group("legs", None, "a pair of legs per segment")
    n = len(spine)
    for i in range(1, n - 1, 1):
        x, y = spine[i]
        a, b = spine[i - 1], spine[i + 1]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        for s in (-1, 1):
            L = 26
            kx, ky = x + nx * s * L * 0.7 - dx / d * 4, y + ny * s * L * 0.7 - dy / d * 4
            tx, ty = x + nx * s * L * 1.05 - dx / d * 12, y + ny * s * L * 1.05 - dy / d * 12
            S.shape(taper([(x, y), (kx, ky), (tx, ty)], 2.6, 1.6), leg, shadow=0, side=False)
    S.group("body")
    w0 = 18
    trunk = taper(list(reversed(spine)), 6, w0)
    joints = ""
    for i in range(1, n - 1):
        x, y = spine[i]
        a, b = spine[i - 1], spine[i + 1]
        ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) - 90
        joints += f'<path d="M -19 0 Q 0 6 19 0" transform="{frame(x, y, ang)}" fill="none" stroke="#3A1712" stroke-width="2.6" opacity="0.55"/>'
        joints += f'<path d="{ell(0, -6, 10, 4)}" transform="{frame(x, y, ang)}" fill="{plate}" opacity="0.7"/>'
    S.shape(trunk, body, shadow=0, decor=joints)
    hx, hy = spine[0]
    for s in (-1, 1):
        S.shape(taper([(hx + s * 7, hy + 10), (hx + s * 19, hy + 24), (hx + s * 12, hy + 32)], 4.5, 2.2), "#2E2024", shadow=2, sop=0.25)
        S.shape(taper([(hx + s * 8, hy + 10), (hx + s * 26, hy + 30), (hx + s * 30, hy + 46)], 2.6, 1.6), head, shadow=0, side=False)
    S.shape(ell(hx, hy + 4, 19, 15), head, shadow=3, sop=0.2, decor=strokes(f"M {hx} {hy - 6} L {hx} {hy + 8}", "#3A1712", 2.6, 0.4))
    return save(name, S)


# ------------------------------------------------------------------ owlbear
def owlbear(name="owlbear", fur="#7A5E46", feather="#B4A488", disc="#EDE2C8", beak="#E0CC92", tuft="#6E5A48"):
    S = Sprite("OWLBEAR: the bear's heavy body with an owl's head and a mantle of feathers: overlapping rows of "
               "scalloped feathers over the shoulders where the bear has its ruff, a round feathered head with two "
               "tall ear tufts, a pale facial disc showing at the front and a big dark hooked beak; the bear's big paws "
               "and claws. No eyes. Parts: #back (stub tail), #arm-l / #arm-r (forepaws), #body. " + LAYOUT)
    c = BEARS["bear"]
    S.group("back", (100, 32), "stub tail")
    S.shape(ell(100, 28, 11, 10), shade(fur, 0.88), shadow=0)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 36, 128), "forepaw, under the body")
        paw(S, fur, 100 + s * 43, 165, -s * 12, 1.5, claws=3, cl=9, claw="#3E3638")
    S.group("body")
    body = blob(sym([(100, 28), (76, 32), (58, 46), (52, 70), (54, 94), (48, 114), (50, 136), (64, 152), (100, 158)]), 0.95)
    S.shape(body, fur, shadow=0, decor=f'<path d="{ell(100, 74, 24, 40)}" fill="{shade(fur, 0.82)}" opacity="0.5"/>')
    for R, y, k in ((54, 106, 0.95), (46, 114, 1.05), (38, 122, 1.12)):   # three rows of feathers, back to front
        S.shape(cloud(100, y, R, 11, 0.62, 16), light(feather, k) if k > 1 else shade(feather, 0.95), shadow=3, sop=0.2,
                T=f"translate(100 {y}) scale(1.05 0.62) translate(-100 {-y})")
    for s in (-1, 1):
        S.shape(blob([(100 + s * 16, 128), (100 + s * 26, 110), (100 + s * 40, 98), (100 + s * 36, 114), (100 + s * 30, 134)], 0.6),
                tuft, shadow=2, sop=0.2)
    S.shape(ell(100, 142, 32, 28), feather, shadow=3, sop=0.15,
            decor=f'<path d="M 66 150 C 80 160 120 160 134 150 L 134 176 L 66 176 Z" fill="{disc}"/>'
                  + strokes("M 100 118 L 100 140", light(feather, 1.2), 4, 0.5)
                  + "".join(strokes(f"M {100 + s * 4} {y} L {100 + s * 14} {y - 5}", shade(feather, 0.72), 2.6, 0.55) for s in (-1, 1) for y in (126, 134, 142)))
    S.shape(blob([(87, 150), (113, 150), (114, 162), (106, 178), (100, 186), (94, 178), (86, 162)], 0.8), beak, shadow=3, sop=0.3,
            decor='<path d="M 88 172 L 112 172 L 100 190 Z" fill="#4A4038" opacity="0.7"/>' + f'<path d="{ell(95, 158, 3, 5)}" fill="#FFFFFF" opacity="0.3"/>')
    return save(name, S)


BUILD = {"giant-bat": bat, "vulture": vulture, "monitor": lizard,
         "basilisk": lambda: lizard("basilisk", skin="#6E7A4E", band="#C9A24A", dark="#44502E", basilisk=True),
         "centipede": centipede, "owlbear": owlbear}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
