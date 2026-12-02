"""e24-folk: orcs (warrior, shaman, berserker). Deep grey-green skin, a heavy jaw, the tusks at the corners of the mouth
pointing up and out (never in it), small pointed ears. Drawn a little bigger than a hero."""
from greens24 import *

ORC = "#5A7E40"
OJAW = ("M 100 47.8 C 131 47.8 150 68.7 150 98.3 C 150 118 148 130 142 140 C 132 152 116 158 100 158 C 84 158 68 152 58 140 "
        "C 52 130 50 118 50 98.3 C 50 68.7 69 47.8 100 47.8 Z")   # the heroes' head with a squarer, heavier jaw


def orc_ears(S):
    for s_ in (-1, 1):
        S.shape(taper([(100 + s_ * 46, 104), (100 + s_ * 58, 98), (100 + s_ * 68, 88)], 16, 4, 0.9), ORC, shadow=0)


def orc_tusks(S, y=136, dx=24, L=16):
    for s_ in (-1, 1):
        S.shape(blob([(100 + s_ * (dx - 5), y), (100 + s_ * (dx + 5), y - 1), (100 + s_ * (dx + 6), y + L * 0.6), (100 + s_ * (dx + 2), y + L)], 0.7),
                "#F0E6CC", shadow=2, side=False, decor=f'<path d="M {f(100 + s_ * dx)} {f(y - 2)} h {s_ * 12} v {L + 4} h {-s_ * 12} Z" fill="#C9B894"/>')


def warrior():
    """The orc warrior: a black crest of hair from brow to nape, an iron pauldron moulded over the left shoulder, a
    heavy cleaver held forward, the other fist up."""
    S = Sprite("ORC WARRIOR (e24-folk): deep green, heavy jaw, side tusks, a tall black crest of hair, an iron pauldron on "
               "the left shoulder, a broad cleaver in the right fist, the left fist up.")
    sk = skin_defs(S, "orc")
    S.group("arm-r", PR, "the cleaver")
    T = frame(152, 138, -8)
    S.shape(rr(0, -2, 9, 26, 4), "#4A2E1E", T=T, shadow=0)
    clv = blob([(-12, 10), (14, 10), (20, 40), (22, 68), (10, 76), (-10, 74), (-12, 40)], 0.45)
    S.shape(clv, "#A8AEB8", T=T, shadow=2, decor='<path d="M 4 6 L 6 80 H 40 V 6 Z" fill="#6E747E"/>' + f'<path d="{circ(-2, 22, 3)}" fill="#3E4046"/>')
    hand(S, sk, 0, -2, T=T, w=23, h=27)
    S.group("body")
    S.shape(SHOULDERS, "#5E4632", decor=hi(56, 92, 18, 6, 0.16) + strokes("M 150 80 L 56 138", "#3E2E22", 8, 0.9))
    S.shape(blob([(22, 112), (24, 88), (40, 76), (64, 78), (72, 98), (66, 124), (44, 134), (28, 128)], 0.85), "#7E848E", shadow=3,
            decor=hi(40, 90, 12, 6, 0.3) + strokes("M 30 104 C 40 96 58 94 70 100", "#5E646E", 3, 0.7))
    orc_ears(S)
    face(S, sk, ears=False, d=OJAW, bald=ORC)
    orc_tusks(S)
    mouth(S, 140, sk[3])
    # the hair: shaved sides; a broad black ridge from the brow back over the crown, tufted along its edges, bound
    # into a short tail at the nape
    S.shape(blob([(50, 104), (52, 74), (70, 52), (100, 44), (130, 52), (148, 74), (150, 104)] + tufts([(150, 104), (134, 94), (118, 90), (100, 94), (82, 90), (66, 94), (50, 104)], -5)[1:-1], 0.85),
            "#2A2630", shadow=4, decor=hi(80, 62, 14, 7, 0.14, -20) + strokes("M 70 60 C 82 70 88 80 90 92 M 130 60 C 118 70 112 80 110 92", "#18161C", 2.4, 0.6))
    S.shape(circ(100, 50, 14), "#2A2630", shadow=3, decor=hi(96, 46, 5, 3, 0.18))   # the topknot
    S.shape(rr(100, 60, 20, 7, 3.5), "#B8382E", shadow=2)
    S.group("arm-l", PL, "the left fist, up")
    hand(S, sk, 50, 150, -10, w=23, h=27)
    return save("orc-warrior", S)


def shaman():
    """The orc shaman: older, a grey mane with black and red feathers tied in at the crown, bone beads, a bone-white
    handprint painted over the brow, a crooked staff with a green spirit-fire caught in its fork."""
    S = Sprite("ORC SHAMAN (e24-folk): a grey mane, black and red feathers tied in at the crown, a bone bead necklace, a "
               "white handprint painted on the brow, a hide mantle, a forked staff holding green spirit-fire.")
    sk = skin_defs(S, "orc")
    S.add_def('<radialGradient id="gSpirit" cx="0.5" cy="0.45" r="0.55"><stop offset="0" stop-color="#F4FFD8"/>'
              '<stop offset="0.45" stop-color="#9AF06A"/><stop offset="1" stop-color="#3AA048"/></radialGradient>')
    S.group("back", (100, 90), "the feathers")
    for a, c, L in ((-26, "#26222A", 52), (-6, "#B8382E", 60), (16, "#26222A", 50)):
        out, half = feather(curve((100, 60), (100 + a * 0.5, 30), (100 + a * 1.2, 60 - L), 13), 10, (0.6,), 0.5)
        S.shape(out, c, shadow=0, decor=f'<path d="{half}" fill="{shade(c, 0.75)}"/>')
    S.group("arm-r", PR, "the staff")
    T = frame(156, 70, -4)
    S.shape(taper([(0, 0), (1, 40), (-1, 80), (0, 110)], 8, 9), "#6A4A30", T=T, shadow=0)
    for s_ in (-1, 1):
        S.shape(taper([(0, 104), (s_ * 8, 118), (s_ * 12, 132)], 7, 4), "#6A4A30", T=T, shadow=0)
    S.shape(blob([(0, 112), (12, 118), (16, 130), (10, 142), (0, 148), (-10, 142), (-16, 130), (-12, 118)], 0.9), fill="url(#gSpirit)",
            T=T, shadow=0, side=False)
    hand(S, sk, 0, 74, T=T, w=22, h=26)
    S.group("body")
    mantle = blob(tufts(arc(100, 106, 76, 36, 130, 410, 18), 5) + [(116, 140), (100, 144), (84, 140)], 0.75)
    S.shape(mantle, "#8A6A48", decor=hi(56, 92, 18, 6, 0.18))
    orc_ears(S)
    # the mane: long grey hair over the crown and down the back of the shoulders
    # the mane falls behind the head over the mantle
    S.shape(blob(tufts([(40, 124), (36, 96), (48, 64), (76, 46)], 5) + [(100, 44)] + tufts([(124, 46), (152, 64), (164, 96), (160, 124)], 5) + [(130, 110), (100, 104), (70, 110)], 0.85),
            "#A8A4A0", shadow=3)
    face(S, sk, ears=False, d=OJAW, bald=ORC)
    orc_tusks(S, 136, 22, 13)
    mouth(S, 140, sk[3])
    S.shape(blob([(50, 104), (52, 74), (70, 52), (100, 44), (130, 52), (148, 74), (150, 104)] + tufts([(150, 104), (134, 94), (118, 90), (100, 94), (82, 90), (66, 94), (50, 104)], -5)[1:-1], 0.85),
            "#B4B0AA", shadow=4, decor=hi(80, 62, 14, 7, 0.22, -20) + strokes("M 100 46 V 90", "#8E8A86", 2.5, 0.5))
    S.group("arm-l", PL, "the free fist")
    hand(S, sk, 48, 150, 0, w=22, h=26)
    return save("orc-shaman", S)


def berserker():
    """The orc berserker: bare-shouldered (the green skin is the body), a shaved head with two long braids falling
    back, a red warpaint band across the face, a hand axe in each fist."""
    S = Sprite("ORC BERSERKER (e24-folk): bare green shoulders with a leather strap, a shaved head with two long braids "
               "behind, a red warpaint band across the face, a hand axe in each fist.")
    sk = skin_defs(S, "orc")
    def axe(x, y, a, s_):
        T = frame(x, y, a)
        S.shape(rr(0, 24, 8, 70, 4), "#7A5030", T=T, shadow=0)
        hd = blob([(0, 44), (s_ * 10, 40), (s_ * 26, 36), (s_ * 32, 50), (s_ * 28, 66), (s_ * 10, 62), (0, 58)], 0.6)
        S.shape(hd, "#A8AEB8", T=T, shadow=2, decor=f'<path d="M {s_ * 20} 30 L {s_ * 40} 30 L {s_ * 40} 70 L {s_ * 20} 70 Z" fill="#6E747E" opacity="0.6"/>')
        hand(S, sk, 0, 4, T=T, w=23, h=27)
    S.group("arm-r", PR, "a hand axe")
    axe(152, 140, -6, 1)
    S.group("body")
    S.shape(SHOULDERS, ORC, decor=hi(56, 92, 20, 7, 0.2) + strokes("M 48 82 L 152 136", "#5E3C26", 8, 0.95)
            + strokes("M 66 96 C 72 106 72 118 66 128 M 134 96 C 128 106 128 118 134 128", "#3E5A2E", 3, 0.45))
    for s_ in (-1, 1):   # two long braids from the temples, falling forward over the shoulders
        sp = [(100 + s_ * 44, 92), (100 + s_ * 54, 108), (100 + s_ * 58, 124), (100 + s_ * 58, 140)]
        S.shape(taper(sp, 15, 10), "#26222A", shadow=3,
                decor="".join(strokes(f"M {x - 6} {y - 2} Q {x} {y + 3} {x + 6} {y - 2}", "#3E3A42", 2, 0.8) for x, y in sp[1:]))
        S.shape(circ(100 + s_ * 58, 146, 5), "#C9A050", shadow=1)
    orc_ears(S)
    face(S, sk, ears=False, d=OJAW, bald=ORC, decor='<path d="M 40 104 C 70 98 130 98 160 104 L 160 122 C 130 116 70 116 40 122 Z" fill="#B8382E" opacity="0.9"/>')
    orc_tusks(S)
    mouth(S, 140, sk[3])
    S.group("arm-l", PL, "a hand axe")
    axe(48, 140, 6, -1)
    return save("orc-berserker", S)


ALL = {"warrior": warrior, "shaman": shaman, "berserker": berserker}

if __name__ == "__main__":
    import sys as _s
    for k in (_s.argv[1:] or ALL):
        print(ALL[k]())
