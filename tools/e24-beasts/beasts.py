"""e24-beasts: every piece of the lane (v2 on; first3.py kept as the stopped agent's first try).
python beasts.py [name ...]  ->  art/r24/e24-beasts/<name>.svg"""
import sys
from kit import *


def P_(s):
    return (lambda pts: pts) if s < 0 else mx


def hump(fur, cx, cy, R, n, depth, sy, sweep=18):
    return tufts(cx, cy, R, n, depth, 0, 1.0, sy, 0.75, sweep=sweep)


# ------------------------------------------------------------------ bears
BEARS = {
    "bear": dict(fur="#7A5A44", hump="#8C6B52", snout="#9A7A5E", muzzle="#CDB494", ear="#5A4032", claw="#E4DCCB"),
    "cave-bear": dict(fur="#5E5A58", hump="#8E8780", snout="#7C7672", muzzle="#B4ABA2", ear="#423E3E", claw="#E8E2D6"),
}


def bear(name="bear", armour=False, scars=False):
    c = BEARS["cave-bear" if name == "cave-bear" else "bear"]
    fur = c["fur"]
    desc = {"bear": "BEAR: a brown bear from above, the wolves' family made heavy: one pear of a body, wide at the "
                    "haunches and wider at the shoulders, a stub tail, a tufted shoulder hump, a big round skull with "
                    "small round ears, a broad snout with a pale muzzle and a big dark nose, two heavy forepaws with "
                    "four short claws under the shoulders.",
            "cave-bear": "CAVE BEAR: the old grey giant of the caves: the bear's build made bigger in the shoulder: a "
                         "great shaggy mane of pointed tufts over the shoulders (the dire wolf's, heavier), a pale ridge "
                         "of stiff hair down the spine, a longer domed skull, a grey coat and three old claw scars.",
            "war-bear": "WAR BEAR: the brown bear barded for war: a riveted iron back-plate in three overlapping lames "
                        "over the back and hump with two spikes jutting out at each side, and an iron chamfron down the "
                        "bridge of the snout; the bear's own ears, muzzle and paws."}[name]
    S = Sprite(desc + " Parts: #back (stub tail), #arm-l / #arm-r (forepaws, under the body), #body. " + LAYOUT)
    cave = name == "cave-bear"
    S.group("back", (100, 32), "stub tail")
    S.shape(ell(100, 28, 11, 10), shade(fur, 0.88), shadow=0)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 36, 128), "forepaw, under the body")
        paw(S, fur, 100 + s * 43, 165, -s * 12, 1.5, claws=4, cl=6.5, claw=c["claw"])
    S.group("body")
    body = blob(sym([(100, 28), (76, 32), (58, 46), (52, 70), (54, 94), (48, 114), (50, 136), (64, 152), (100, 158)]), 0.95)
    S.shape(body, fur, shadow=0, decor=f'<path d="{ell(100, 74, 24, 40)}" fill="{shade(fur, 0.82)}" opacity="0.5"/>')
    if cave:   # a pale ridge of stiff hair down the spine, then the great mane
        S.shape(tufts(100, 70, 12, 8, 0.4, 0, 1.0, 3.6, 0.6), light(fur, 1.22), shadow=2, sop=0.2)
        S.shape(tufts(100, 116, 60, 12, 0.26, 0, 1.0, 0.8, 0.8, sweep=22), c["hump"], shadow=3, sop=0.2,
                decor=f'<path d="{tufts(100, 118, 42, 11, 0.22, 14, 1.0, 0.8, 0.8, sweep=20)}" fill="{light(c["hump"], 1.08)}" opacity="0.55"/>')
    else:
        hd = cloud(100, 118, 44, 16, 0.5, 11)
        S.shape(hd, c["hump"], shadow=3, sop=0.2, T="translate(100 118) scale(1.12 0.72) translate(-100 -118)",
                decor=f'<path d="{cloud(100, 112, 34, 13, 0.5, 14)}" fill="{light(c["hump"], 1.07)}" opacity="0.5"/>')
    if armour:   # the back-plate: three overlapping lames, rivets, two spikes out at each side
        for sd in (-1, 1):
            for y, a in ((66, 70), (90, 84)):
                S.shape(blob([(-6, 0), (0, 20), (6, 0)], 0.55), "#C9CED8", T=frame(100 + sd * 44, y, -sd * a), shadow=2, sop=0.25,
                        decor='<path d="M 0 0 L 6 0 L 0 20 Z" fill="#7A8290" opacity="0.5"/>')
        plate = blob(sym([(100, 44), (78, 46), (60, 58), (54, 80), (56, 100), (68, 110), (100, 112)]), 0.9)
        lames = "".join(strokes(f"M 52 {y} Q 100 {y + 12} 148 {y}", "#5E6674", 3, 0.6) for y in (68, 88))
        rivets = "".join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#EEF1F5"/>' for x, y in ((66, 60), (134, 60), (62, 82), (138, 82), (66, 102), (134, 102)))
        S.shape(plate, "#8E96A4", shadow=3, sop=0.3,
                decor=lames + rivets + strokes("M 100 48 L 100 108", "#C9CED8", 4, 0.6) + f'<path d="{ell(80, 62, 8, 14)}" fill="#FFFFFF" opacity="0.2"/>')
    for s in (-1, 1):
        S.shape(circ(100 + s * 27, 124, 12), fur, shadow=2, sop=0.18,
                decor=f'<path d="{circ(100 + s * 27.5, 125, 6.5)}" fill="{c["ear"]}" opacity="0.9"/>')
    skull = ell(100, 143, 34, 30) if not cave else ell(100, 144, 31, 34)
    scar = ""
    if scars:
        scar = "".join(strokes(f"M {118 + i * 8} {122 + i * 2} Q {112 + i * 8} {136 + i * 2} {116 + i * 8} {152 + i * 2}", "#35302F", 3.5, 0.5) for i in range(3))
    S.shape(skull, fur, shadow=3, sop=0.15, decor=scar)
    sy = 6 if cave else 0
    sn = blob([(100, 140), (115, 145), (120, 162 + sy), (114, 180 + sy), (100, 187 + sy), (86, 180 + sy), (80, 162 + sy), (85, 145)], 0.9)
    S.shape(sn, c["snout"], shadow=4,
            decor=f'<path d="M 76 {168 + sy} C 88 {176 + sy} 112 {176 + sy} 124 {168 + sy} L 124 {196 + sy} L 76 {196 + sy} Z" fill="{c["muzzle"]}"/>'
                  + strokes(f"M 100 146 L 100 {166 + sy}", light(c["snout"], 1.15), 5, 0.6))
    if armour:   # the chamfron down the bridge of the snout
        S.shape(blob(sym([(100, 118), (90, 120), (86, 134), (90, 160), (96, 168), (100, 168)]), 0.85), "#8E96A4", shadow=3, sop=0.3,
                decor=strokes("M 100 122 L 100 164", "#C9CED8", 3.5, 0.7) + '<circle cx="100" cy="130" r="3" fill="#EEF1F5"/>')
    nose(S, 100, 181 + sy, 11, 7.5)
    return save(name, S)


# ------------------------------------------------------------------ toad
def toad(name="toad", skin="#866A3E", lip="#E4D3A0", wart="#B4935A", dark="#55402A", gland="#A8875A", eye="#B0A064"):
    S = Sprite("GIANT TOAD: a squat warty toad from above, one fused round body and head with no neck: fat folded "
               "thighs at the hips, long webbed hind feet tucked forward along the sides, short forelegs with splayed "
               "fingers at the front corners, two eye domes bulging out of the front corners (no pupils, a lid crease), "
               "bean glands behind them, a wide pale lip, a few big warts and soft darker mottling. Parts: #leg-l / "
               "#leg-r (hind legs), #arm-l / #arm-r (forelegs), #body. " + LAYOUT)
    web = shade(skin, 0.92)
    for s, g in ((-1, "leg-l"), (1, "leg-r")):
        S.group(g, (100 + s * 42, 80), "hind leg: the webbed foot tucked forward along the side, then the thigh")
        P = P_(s)
        foot = blob(P([(44, 96), (34, 104), (26, 120), (20, 138), (24, 140), (30, 128), (28, 144), (33, 145), (36, 130), (38, 147), (43, 146), (42, 128), (48, 138), (52, 135), (48, 112)]), 0.55)
        S.shape(foot, web, shadow=0)
        S.shape(ell(0, 0, 19, 33), skin, T=f"translate({100 + s * 50} 86) rotate({s * 14})", shadow=2, sop=0.2,
                decor=f'<path d="{ell(0, 4, 9, 18)}" fill="{dark}" opacity="0.3"/>')
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 38, 142), "foreleg, splayed fingers")
        P = P_(s)
        S.shape(taper(P([(64, 140), (54, 152), (50, 166)]), 8, 7), skin, shadow=0)
        for (x, y), a in (((40, 170), 52), ((44, 177), 22), ((52, 179), -6), ((59, 176), -34)):
            xx = x if s < 0 else 200 - x
            S.shape(f"{ell(0, 4, 3, 6)} {circ(0, 9, 3.6)}", skin, T=frame(xx, y - 6, a if s < 0 else -a), shadow=0, side=False)
        S.shape(circ(P([(50, 166)])[0][0], 166, 7.5), skin, shadow=2, sop=0.2)
    S.group("body")
    body = blob(sym([(100, 44), (78, 46), (60, 58), (50, 80), (48, 104), (50, 126), (55, 144), (68, 160), (84, 167), (100, 169)]), 0.95)
    mott = "".join(f'<path d="{ell(x, y, rx, ry)}" fill="{dark}" opacity="0.28"/>'
                   for x, y, rx, ry in ((80, 70, 11, 13), (121, 68, 10, 12), (100, 92, 8, 9), (70, 108, 8, 10), (130, 108, 8, 10)))
    stripe = strokes("M 100 52 L 100 120", light(skin, 1.18), 5, 0.45)
    lipd = f'<path d="M 44 150 C 70 170 130 170 156 150 L 156 190 L 44 190 Z" fill="{lip}"/>' + strokes("M 62 157 C 80 166 120 166 138 157", dark, 2.5, 0.45)
    S.shape(body, skin, shadow=0, decor=mott + stripe + lipd)
    for x, y, r in ((86, 58, 5), (114, 56, 4.5), (66, 88, 5.5), (134, 86, 5), (88, 112, 4), (114, 108, 5), (100, 140, 4), (78, 146, 3)):
        S.shape(circ(x, y, r), wart, shadow=2, sop=0.22)
    for s in (-1, 1):
        S.shape(ell(0, 0, 7.5, 16), gland, T=f"translate({100 + s * 24} 100) rotate({s * 12})", shadow=2, sop=0.22)
        ex = 100 + s * 37
        S.shape(circ(ex, 128, 14), eye, shadow=3, sop=0.3,
                decor=strokes(f"M {ex - 12} 128 Q {ex} 120 {ex + 12} 128", dark, 3.2, 0.7)
                + f'<path d="{ell(ex - 4, 123, 4.5, 3)}" fill="#FFFFFF" opacity="0.22"/>')
    return save(name, S)


# ------------------------------------------------------------------ scorpion
def scorpion(name="scorpion", shell="#B9813F", plate="#C9954E", dark="#7C4E26", tip="#3A2A2C", big=False):
    S = Sprite("SCORPION: a desert scorpion from above: one smooth tear of a body with its back plates painted on, a "
               "head shield, four thin legs a side tucked under it, two heavy pincers held forward and one tapering "
               "segmented tail curled up over to one side with a dark hooked sting. Parts: #back (tail, sways), #legs, "
               "#arm-l / #arm-r (pincers), #body. " + LAYOUT)
    S.group("back", (100, 62), "tail: one tapering curl, segments painted on, then the sting")
    spine = [(100, 62), (100, 44), (104, 28), (114, 16), (128, 10), (142, 13), (150, 24)]
    tail = taper(spine, 13, 8.5)
    segs = "".join(f'<path d="M {-w} 0 Q 0 4.5 {w} 0" transform="{frame(x, y, a)}" fill="none" stroke="{dark}" '
                   f'stroke-width="3" stroke-linecap="round" opacity="0.55"/>'
                   for (x, y), a, w in (((100, 48), 0, 14), ((102, 34), 14, 13), ((108, 22), 40, 12), ((120, 13), 68, 11), ((134, 10), 95, 11)))
    S.shape(tail, shell, shadow=0, decor=segs)
    S.shape(blob([(144, 22), (156, 22), (162, 34), (158, 48), (151, 60), (149, 46), (142, 34)], 0.8), tip, shadow=3, sop=0.3)
    S.group("legs", None, "four legs a side, under the body")
    for s in (-1, 1):
        P = P_(s)
        for hip, knee, foot in (((80, 76), (52, 62), (38, 40)), ((76, 90), (44, 84), (26, 70)),
                                ((76, 104), (42, 106), (24, 104)), ((80, 116), (50, 126), (34, 136))):
            S.shape(taper(P(bend(hip, knee, foot)), 5.5, 3), dark, shadow=0)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 24, 128), "pincer")
        P = P_(s)
        S.shape(taper(P(bend((82, 128), (54, 134), (50, 156))), 8.5, 7.5), shell, shadow=0)
        claw = blob(P([(50, 146), (36, 152), (32, 168), (36, 184), (44, 198), (48, 186), (50, 176), (54, 186), (62, 196),
                       (66, 180), (66, 164), (60, 150)]), 0.75)
        S.shape(claw, plate, shadow=3,
                decor=f'<path d="{blob(P([(40, 184), (44, 204), (49, 184)]), 0.6)} {blob(P([(55, 184), (62, 202), (68, 182)]), 0.6)}" fill="{tip}" opacity="0.85"/>')
    S.group("body")
    body = blob(sym([(100, 56), (84, 60), (72, 76), (68, 98), (72, 120), (76, 136), (84, 148), (100, 151)]), 0.95)
    lines = "".join(strokes(f"M 62 {y} Q 100 {y + 9} 138 {y}", dark, 4, 0.5) for y in (72, 85, 98, 111))
    S.shape(body, shell, shadow=0, decor=lines)
    head = blob(sym([(100, 118), (82, 121), (76, 134), (82, 148), (92, 154), (100, 153)]), 0.9)
    S.shape(head, plate, shadow=3, sop=0.25,
            decor=strokes("M 100 124 L 100 142", dark, 3.5, 0.4))
    return save(name, S)


BUILD = {"bear": bear, "toad": toad, "scorpion": scorpion,
         "cave-bear": lambda: bear("cave-bear", scars=True),
         "war-bear": lambda: bear("war-bear", armour=True)}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
