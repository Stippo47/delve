"""e24-beasts: the three study pieces (bear, toad, scorpion). python first3.py [name ...]"""
import sys
from kit import *


def bear(name="bear", fur="#7A5A44", snout="#A98A6C", muzzle="#D6C2A4", hump="#8A6850"):
    S = Sprite("BEAR: a brown bear from above, the wolves' family: one heavy pear of a body (wide haunches, wider "
               "shoulders), a stub tail, a scalloped shoulder hump, a wide round skull with small round ears, a short "
               "broad snout with a pale muzzle and big dark nose, two big forepaws with white claws under the "
               "shoulders. Parts: #back (stub tail), #arm-l / #arm-r (forepaws, under the body), #body. " + LAYOUT)
    S.group("back", (100, 34), "stub tail")
    S.shape(ell(100, 27, 12, 10), shade(fur, 0.85), shadow=0)
    S.group("arm-l", (62, 130), "forepaw, under the body")
    paw(S, fur, 57, 163, 12, 1.55, claws=4, cl=10)
    S.group("arm-r", (138, 130), "forepaw, under the body")
    paw(S, fur, 143, 163, -12, 1.55, claws=4, cl=10)
    S.group("body")
    body = blob(sym([(100, 28), (74, 32), (55, 48), (50, 72), (53, 94), (47, 114), (50, 136), (66, 152), (100, 156)]), 0.95)
    S.shape(body, fur, shadow=0,
            decor=f'<path d="{ell(100, 78, 26, 44)}" fill="{shade(fur, 0.8)}" opacity="0.5"/>')
    hd = cloud(100, 122, 44, 12, 0.5, 15)
    S.shape(hd, hump, shadow=3, T="translate(100 122) scale(1.2 0.78) translate(-100 -122)")
    for s in (-1, 1):
        S.shape(circ(100 + s * 27, 124, 12), fur, shadow=2, sop=0.18,
                decor=f'<path d="{circ(100 + s * 27.5, 125, 6.5)}" fill="{shade(fur, 0.62)}" opacity="0.8"/>')
    S.shape(ell(100, 143, 34, 30), fur, shadow=3, sop=0.15)
    sn = blob([(100, 142), (115, 147), (119, 162), (114, 178), (100, 185), (86, 178), (81, 162), (85, 147)], 0.9)
    S.shape(sn, snout, shadow=4,
            decor=f'<path d="M 76 166 C 88 174 112 174 124 166 L 124 192 L 76 192 Z" fill="{muzzle}"/>'
                  + strokes("M 100 147 L 100 166", light(snout, 1.18), 5, 0.7))
    nose(S, 100, 179, 11, 8)
    return save(name, S)


def toad(name="toad", skin="#7E8650", lip="#CFCB9C", wart="#96A062", dark="#5C6540"):
    S = Sprite("GIANT TOAD: a squat toad from above, one fused body and head (no neck), widest at the hips; folded "
               "hind legs bulging at the rear with webbed feet out to the sides, small forelegs turned in under the "
               "chin, two eye domes (no pupils), bean glands behind them, a pale lip, a pale stripe down the back and "
               "a few big warts. Parts: #leg-l / #leg-r (hind legs), #arm-l / #arm-r (forelegs), #body. " + LAYOUT)
    web = shade(skin, 0.86)
    for s, g in ((-1, "leg-l"), (1, "leg-r")):
        S.group(g, (100 + s * 44, 70), "hind leg: webbed foot, then the folded thigh")
        P = (lambda pts: pts) if s < 0 else mx
        foot = blob(P([(52, 78), (30, 70), (22, 74), (26, 84), (14, 90), (22, 100), (16, 110), (28, 112), (50, 100)]), 0.7)
        S.shape(foot, web, shadow=0)
        S.shape(ell(0, 0, 21, 33), skin, T=f"translate({100 + s * 44} 62) rotate({s * -22})", shadow=2)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 40, 128), "foreleg, hand turned in")
        P = (lambda pts: pts) if s < 0 else mx
        S.shape(taper(P(bend((60, 124), (38, 136), (48, 156))), 10, 8), skin, shadow=0)
        hand = blob(P([(40, 152), (38, 166), (44, 170), (48, 164), (52, 174), (58, 172), (58, 164), (66, 168), (68, 160), (56, 150)]), 0.7)
        S.shape(hand, web, shadow=2)
    S.group("body")
    body = blob(sym([(100, 26), (74, 30), (56, 46), (50, 72), (54, 100), (58, 122), (62, 142), (72, 160), (86, 172), (100, 175)]), 0.95)
    stripe = strokes("M 100 34 L 100 118", light(skin, 1.22), 7, 0.55)
    lipd = f'<path d="M 50 150 C 70 172 130 172 150 150 L 150 190 L 50 190 Z" fill="{lip}"/>'
    blot = "".join(f'<path d="{ell(x, y, rx, ry)}" fill="{dark}" opacity="0.55"/>'
                   for x, y, rx, ry in ((76, 62, 13, 17), (124, 62, 13, 17), (72, 104, 9, 12), (128, 104, 9, 12)))
    S.shape(body, skin, shadow=0, decor=blot + stripe + lipd)
    for x, y, r in ((82, 44, 6), (120, 46, 5), (66, 84, 5.5), (135, 82, 6), (88, 92, 4.5), (114, 96, 5)):
        S.shape(circ(x, y, r), wart, shadow=2, sop=0.25)
    for s in (-1, 1):
        S.shape(ell(0, 0, 8, 14), wart, T=f"translate({100 + s * 30} 124) rotate({s * 24})", shadow=2, sop=0.22)
        S.shape(circ(100 + s * 24, 146, 11.5), light(skin, 1.08), shadow=3, sop=0.25,
                decor=strokes(f"M {100 + s * 24 - 9} 149 Q {100 + s * 24} 155 {100 + s * 24 + 9} 149", dark, 3.5, 0.8))
    return save(name, S)


def scorpion(name="scorpion", shell="#B9813F", plate="#C9954E", dark="#7C4E26", tip="#3A2A2C"):
    S = Sprite("SCORPION: a desert scorpion from above: one smooth tear of a body with its back plates painted on, a "
               "head shield, four legs a side tucked under it, two heavy pincers held forward and a beaded tail curled "
               "round to one side with a dark sting. Parts: #back (tail, sways), #legs, #arm-l / #arm-r (pincers), "
               "#body. " + LAYOUT)
    S.group("back", (100, 62), "tail: five beads and the sting")
    beads = [(100, 52, 13), (103, 34, 12), (113, 19, 11), (129, 11, 10.5), (145, 15, 10)]
    for x, y, r in beads:
        S.shape(circ(x, y, r), shell, shadow=3, sop=0.25)
    S.shape(blob([(146, 22), (158, 24), (163, 36), (157, 50), (150, 60), (149, 48), (143, 38), (141, 28)], 0.8), tip, shadow=3)
    S.group("legs", None, "four legs a side, under the body")
    for s in (-1, 1):
        P = (lambda pts: pts) if s < 0 else mx
        for hip, knee, foot in (((78, 76), (50, 62), (36, 40)), ((74, 90), (42, 84), (24, 70)),
                                ((74, 104), (40, 106), (22, 104)), ((78, 116), (48, 126), (32, 136))):
            S.shape(taper(P(bend(hip, knee, foot)), 6.5, 3.5), dark, shadow=0)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 24, 128), "pincer")
        P = (lambda pts: pts) if s < 0 else mx
        S.shape(taper(P(bend((80, 128), (50, 136), (50, 158))), 9, 8), shell, shadow=0)
        claw = blob(P([(50, 146), (36, 152), (32, 168), (36, 184), (44, 198), (48, 186), (50, 176), (54, 186), (62, 196),
                       (66, 180), (66, 164), (60, 150)]), 0.75)
        S.shape(claw, plate, shadow=3,
                decor=f'<path d="{blob(P([(40, 184), (44, 204), (49, 184)]), 0.6)} {blob(P([(55, 184), (62, 202), (68, 182)]), 0.6)}" fill="{tip}" opacity="0.85"/>')
    S.group("body")
    body = blob(sym([(100, 56), (84, 60), (72, 76), (68, 98), (72, 120), (76, 136), (84, 148), (100, 151)]), 0.95)
    lines = "".join(strokes(f"M 62 {y} Q 100 {y + 9} 138 {y}", dark, 4, 0.5) for y in (72, 85, 98, 111))
    S.shape(body, shell, shadow=0, decor=lines)
    head = blob(sym([(100, 118), (80, 121), (74, 134), (80, 148), (92, 154), (100, 153)]), 0.9)
    S.shape(head, plate, shadow=3, sop=0.25, decor=strokes("M 100 124 L 100 144", dark, 4, 0.45))
    return save(name, S)


BUILD = {"bear": bear, "toad": toad, "scorpion": scorpion}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
