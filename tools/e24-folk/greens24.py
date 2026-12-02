"""e24-folk: goblins, the hobgoblin and orcs in the heroes' build. The designer: "orcs, goblins, trolls, ogre, hob
goblin (all different shades of green)", goblins "No eyes", the orc "Tusks? Not in mouth" then "Move tusks to the side".
Each kind its own green: goblins a sharp yellow-green, the hobgoblin olive-ochre, orcs a deep grey-green."""
from folk24 import *

GREENS = {  # face stops top->bottom, hand light, hand dark, ear light, ear dark, mouth
    "goblin": ("#5E7426", "#7C9632", "#9AB644", "#A0BC4A", "#8AA63E", "#B2CA58", "#84A038", "#A8C24E", "#88A23C", "#3E5418"),
    "hob": ("#6E6224", "#8E8034", "#AE9E48", "#B4A44C", "#9E8E40", "#C0B060", "#94843C", "#B6A650", "#988A40", "#4A3E14"),
    "orc": ("#2E4622", "#40602E", "#54783C", "#5A7E40", "#4A6A36", "#6A8E50", "#486A34", "#5E8244", "#4A6A36", "#1E3014"),
}
SKINS.update(GREENS)


def ears(S, col, span=62, lift=14, w=20, y=104):
    """Goblin ears: long leaves out from the sides of the head, tips raised back."""
    for s_ in (-1, 1):
        pts = [(100 + s_ * 42, y), (100 + s_ * (42 + span * 0.45), y - lift * 0.4), (100 + s_ * (42 + span), y - lift)]
        S.shape(taper(pts, w, 3, 0.9), col, shadow=0,
                decor=strokes(f"M {f(100 + s_ * 48)} {f(y + 1)} L {f(100 + s_ * (42 + span * 0.8))} {f(y - lift * 0.8)}", shade(col, 0.75), 3, 0.5))


def nose(S, col, L=30, w=13, y0=104):
    """A long nose lying forward down the face (seen from above), one tapering shape."""
    S.shape(taper([(100, y0), (100, y0 + L * 0.5), (100, y0 + L)], w, w * 0.45, 0.9), col, shadow=3,
            decor=hi(97, y0 + L * 0.35, 2.5, L * 0.25, 0.25))


def tusks(S, y=134, dx=30, L=14):
    """Tusks at the corners of the mouth, out to the sides and up (forward), never in the mouth."""
    for s_ in (-1, 1):
        S.shape(taper([(100 + s_ * dx, y), (100 + s_ * (dx + 6), y + L * 0.6), (100 + s_ * (dx + 4), y + L)], 9, 2.5, 0.8),
                "#F0E6CC", shadow=2, side=False)


def goblin_knife():
    """The goblin cutter: bare head with a few black wisps, huge ears, a long nose, a brass nose ring, a ragged tunic,
    a crude rusty knife in one fist and a stolen purse in the other. Small (drawn at three quarters of a hero)."""
    S = Sprite("GOBLIN CUTTER (e24-folk): bare green head, a few wisps of black hair, huge ears, a long nose with a brass "
               "ring, a ragged brown tunic, a rusty knife forward in the right fist, a stolen purse in the left.")
    sk = skin_defs(S, "goblin")
    G = "#9AB644"
    S.group("arm-r", PR, "the knife")
    T = frame(146, 140, -8)
    blade(S, T, 40, w=12, steel="#B4A898", curve=3, grip="#5A4030", sk=sk)
    S.group("body")
    S.shape(SHOULDERS, "#7A6044", decor=hi(56, 92, 18, 6, 0.16))
    ears(S, G)
    face(S, sk, ears=False, bald=G)
    # one greasy black lock combed back off the crown
    S.shape(taper([(100, 78), (98, 62), (94, 48), (88, 36)], 16, 6), "#2A2626", shadow=3, decor=hi(97, 62, 3, 8, 0.15))
    nose(S, "#A6C24C", 28, 22, 102)
    S.shape(ring(100, 132, 6, 3.4), "#D9A441", shadow=1, side=False, rule="evenodd")
    S.group("arm-l", PL, "the purse")
    S.shape(blob([(40, 150), (58, 150), (62, 166), (50, 174), (36, 166)], 0.8), "#8A6A40", shadow=0,
            decor=f'<path d="{rr(49, 150, 20, 5, 2)}" fill="#D9A441"/>')
    hand(S, sk, 50, 146, 0, w=18, h=22)
    return save("goblin-cutter", S)


def goblin_pot():
    """The goblin spearman: a dented cooking pot jammed on as a helmet (the handle sticking out behind one ear), the
    ears squashed out under it, a long nose, a long crude spear held forward in both fists."""
    S = Sprite("GOBLIN POT-HELM (e24-folk): a dented cooking pot as a helmet, its handle out behind, the ears out under "
               "its rim, a long nose, a long spear forward in both fists.")
    sk = skin_defs(S, "goblin")
    G = "#9AB644"
    S.group("arm-r", PR, "the spear, both fists")
    T = frame(132, 60, -4)
    S.shape(rr(0, 70, 7, 160, 3.5), "#9A6A3E", T=T, shadow=0)
    S.shape(rr(0, 122, 10, 8, 2), "#6A4A2A", T=T, shadow=0)
    S.shape(blob([(0, 126), (8, 136), (6, 150), (0, 164), (-6, 150), (-8, 136)], 0.7), "#B4A898", T=T, shadow=0,
            decor='<path d="M 0 120 V 170 H 12 V 120 Z" fill="#7E7466"/>')
    hand(S, sk, 0, 52, T=T, w=18, h=22)
    hand(S, sk, 0, 92, T=T, w=18, h=22)
    S.group("body")
    S.shape(SHOULDERS, "#6E6A50", decor=hi(56, 92, 18, 6, 0.16))
    ears(S, G, 58, 8, 20, 108)
    face(S, sk, ears=False)
    nose(S, "#A6C24C", 28, 22, 104)
    # the pot: a dark iron bowl upside down, a rolled rim, a dent, the handle out behind the left ear
    S.shape(taper([(70, 66), (52, 50), (36, 40)], 10, 8), "#4A4C52", shadow=0)
    S.shape(ell(100, 76, 54, 38), "#5E6068", shadow=5, decor=hi(80, 62, 18, 9, 0.25, -20)
            + strokes("M 120 58 C 126 66 126 74 122 80", "#3E4046", 2.4, 0.6))
    S.shape("M 46 86 C 60 104 140 104 154 86 L 156 92 C 142 112 58 112 44 92 Z", "#4A4C52", shadow=2)
    S.group("arm-l", PL, "(both fists are on the spear)")
    return save("goblin-pothelm", S)


def hobgoblin():
    """The hobgoblin: the goblins' bigger, drilled cousin: an iron half-helm with a nasal and a short red horsehair
    crest, the ears out under it, a heavy jaw with short tusks at the corners, a rimmed round shield and a short
    broad sword."""
    S = Sprite("HOBGOBLIN (e24-folk): olive-ochre skin, an iron half-helm with a nasal and a short red crest, ears out "
               "under it, short tusks at the mouth's corners, a round rimmed shield in the left fist, a broad short sword "
               "in the right.")
    sk = skin_defs(S, "hob")
    H = "#AE9E48"
    S.group("arm-r", PR, "the sword")
    blade(S, frame(150, 142, -10), 54, w=16, guard=(26, "#6E747E"), grip="#4A2E1E", pommel="#6E747E", sk=sk)
    S.group("body")
    S.shape(SHOULDERS, "#7A3A2E", decor=hi(56, 92, 18, 6, 0.16) + strokes("M 26 104 C 60 116 140 116 174 104", "#5A2A22", 6, 0.5))
    ears(S, H, 40, 10, 18, 108)
    face(S, sk, ears=False)
    tusks(S, 132, 22, 12)
    mouth(S, 138, sk[3])
    # the half-helm: a steel cap with a brow band, a nasal down the nose, a short red crest front to back
    S.shape(blob([(50, 104), (52, 72), (68, 52), (100, 44), (132, 52), (148, 72), (150, 104), (126, 96), (100, 94), (74, 96)], 0.85),
            "#9AA0AA", shadow=5, decor=hi(78, 60, 16, 8, 0.32, -25))
    S.shape("M 50 100 C 70 90 130 90 150 100 L 150 110 C 130 100 70 100 50 110 Z", "#6E747E", shadow=2)
    S.shape(blob([(94, 106), (106, 106), (104, 124), (100, 128), (96, 124)], 0.8), "#8E949E", shadow=3)
    S.shape(taper([(100, 92), (100, 70), (100, 50), (100, 34)], 14, 10), "#B8382E", shadow=3, decor=hi(97, 60, 3, 14, 0.25))
    S.group("arm-l", PL, "the shield")
    S.shape(circ(48, 154, 30), "#8A5A34", shadow=0, decor=hi(38, 144, 10, 6, 0.25)
            + f'<path d="{ring(48, 154, 30, 25)}" fill="#6E747E" fill-rule="evenodd"/>' + f'<path d="{circ(48, 154, 7)}" fill="#9AA0AA"/>'
            + f'<path d="M 48 126 A 28 28 0 0 1 48 182 Z" fill="#B8382E" opacity="0.9"/>' + f'<path d="{circ(48, 154, 7)}" fill="#9AA0AA"/>')
    return save("hobgoblin", S)


ALL = {"cutter": goblin_knife, "pot": goblin_pot, "hob": hobgoblin}

if __name__ == "__main__":
    import sys as _s
    for k in (_s.argv[1:] or ALL):
        print(ALL[k]())
