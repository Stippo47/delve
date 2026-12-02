"""DROPPED (round 24): the designer says the bandits were already redone in round 19 (art/enemies/bandit*.svg); this family is not part of the lane any more. Kept only as a record of the study. e24-folk: the bandit family, part two (cutthroat, brute, torch)."""
from folk24 import *


def cutthroat():
    """The cutthroat: wiry, a shaved head with a long black topknot tail falling back, a thin drooping moustache, a gold
    hoop in one ear, an oxblood sash over a dark vest, two long knives held point-forward."""
    S = Sprite("BANDIT CUTTHROAT (e24-folk): shaved head, black topknot falling back, thin drooping moustache, gold "
               "earring, oxblood sash over a dark vest, a long knife in each fist pointing forward.")
    sk = skin_defs(S, "fair")
    HAIR = "#262024"
    S.group("back", (100, 90), "the topknot's tail")
    S.shape(taper([(100, 50), (104, 34), (112, 20), (122, 8), (130, 0)], 14, 7), HAIR, shadow=0)
    S.group("arm-r", PR, "a long knife")
    blade(S, frame(148, 146, -6), 46, w=10, curve=2.5, guard=(18, "#6A6E76"), grip="#3A2A24", pommel="#8E96A2", sk=sk)
    S.group("body")
    VEST = "#3E3A40"
    S.shape(SHOULDERS, VEST, decor=hi(56, 92, 18, 6, 0.16) + strokes("M 40 86 C 80 104 120 122 150 140", OXBLOOD, 11, 1))
    face(S, sk, ear_y=110)
    S.shape(ring(149, 124, 6, 3.4), "#E2B04A", shadow=1, side=False, rule="evenodd")
    # the shaved scalp: a faint grey-blue shadow of stubble over the crown, the topknot's root at the back
    S.shape(circ(100, 56, 11), HAIR, shadow=3, decor=hi(97, 52, 4, 3, 0.18))
    S.shape(rr(100, 66, 16, 6, 3), OXBLOOD, shadow=2)
    # the moustache: thin, long, drooping past the corners of the mouth
    S.shape(taper([(72, 152), (78, 138), (90, 129), (100, 128)], 3, 7), HAIR, shadow=2)
    S.shape(taper([(128, 152), (122, 138), (110, 129), (100, 128)], 3, 7), HAIR, shadow=2)
    mouth(S, 138, sk[3])
    S.group("arm-l", PL, "a long knife")
    blade(S, frame(52, 146, 6), 46, w=10, curve=-2.5, guard=(18, "#6A6E76"), grip="#3A2A24", pommel="#8E96A2", sk=sk)
    return save("bandit-cutthroat", S)


def brute():
    """The brute: big (drawn bigger than a hero), a battered iron kettle hat pushed back on his head, a heavy jaw with a
    short black box beard, a broken iron collar with a chain end, a great maul in both fists held across in front."""
    S = Sprite("BANDIT BRUTE (e24-folk): big; a dented iron kettle hat tilted back, a short black box beard, a broken iron "
               "collar, a great maul held across in front in both fists.")
    sk = skin_defs(S, "tan")
    S.group("arm-r", PR, "the maul, both fists")
    T = frame(150, 118, -8)                         # the haft forward past the right shoulder, the head out in front
    S.shape(rr(0, 22, 12, 84, 5), "#8A5A34", T=T, shadow=0, decor=strokes("M -3 -16 V 60", "#A8744A", 2.4, 0.6))
    mh = blob([(-30, 62), (30, 62), (34, 68), (34, 96), (30, 102), (-30, 102), (-34, 96), (-34, 68)], 0.5)
    S.shape(mh, "#8A8C92", T=T, shadow=0, decor=hi(-14, 72, 12, 5, 0.32) + '<path d="M 0 50 H 40 V 110 H 0 Z" fill="#5E6068" opacity="0.45"/>')
    S.shape(rr(0, 57, 18, 10, 3), "#5E6068", T=T, shadow=0)
    hand(S, sk, 0, 12, T=T, w=24, h=28)
    hand(S, sk, 0, 40, T=T, w=24, h=28)
    S.group("body")
    S.shape("M 14 108 C 14 78 50 70 100 70 C 150 70 186 78 186 108 C 186 138 150 146 100 146 C 50 146 14 138 14 108 Z", "#6A5A48",
            decor=hi(50, 88, 22, 7, 0.18) + strokes("M 20 112 C 50 126 150 126 180 112", OXBLOOD, 9, 1))   # an oxblood sash round the middle
    S.shape(ell(100, 140, 40, 14), "#6E7078", shadow=3, decor=hi(86, 136, 10, 3, 0.3))   # the iron collar
    face(S, sk, ears=True, decor=stubble("#2E2422", 0.25, 116))
    beard = blob([(58, 118), (72, 132), (100, 138), (128, 132), (142, 118), (146, 134), (138, 152), (118, 162), (100, 164), (82, 162),
                  (62, 152), (54, 134)], 0.75)
    S.shape(beard, "#2A2224", shadow=3, decor=hi(84, 152, 12, 4, 0.12))
    mouth(S, 137, "#C48A70")
    # the kettle hat, pushed back: a wide brim ringing the crown, its front edge riding up off the brow
    S.shape(ell(100, 54, 64, 44), "#8E929A", shadow=5,
            decor=hi(70, 36, 22, 10, 0.28, -15) + f'<path d="{ell(100, 52, 42, 30)}" fill="#5E6068" opacity="0.35"/>')
    S.shape(blob([(66, 58), (68, 36), (84, 20), (100, 16), (116, 20), (132, 36), (134, 58), (118, 70), (100, 72), (82, 70)], 0.85), "#A2A6AE",
            shadow=4, decor=hi(86, 30, 10, 6, 0.4, -20) + strokes("M 100 18 V 70", "#6E7078", 3, 0.6)
            + strokes("M 120 34 C 124 40 124 46 122 50", "#5E6068", 2, 0.6))
    S.group("arm-l", PL, "(both fists are on the maul)")
    return save("bandit-brute", S)


def torch():
    """The torch: a rag pulled up over the nose against the smoke (the only masked one, and it has a reason), wild
    ginger hair, soot on the crown, a burning torch held forward, a stoppered oil flask in the other fist."""
    S = Sprite("BANDIT TORCH (e24-folk): wild ginger hair, soot, an oxblood rag over nose and mouth, a burning torch held "
               "forward in the right fist, an oil flask in the left.")
    sk = skin_defs(S, "fair")
    S.add_def(FLAME)
    S.add_def('<radialGradient id="gFlameCore" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFF6C8"/>'
              '<stop offset="1" stop-color="#FFC94A"/></radialGradient>')
    S.group("arm-r", PR, "the torch")
    T = frame(150, 140, -14)
    S.shape(rr(0, 20, 10, 64, 4), "#7A4E2C", T=T, shadow=0)
    S.shape(rr(0, 52, 16, 18, 6), "#5A4A3A", T=T, shadow=0)
    fl = blob([(0, 46), (16, 50), (26, 62), (24, 78), (16, 88), (18, 100), (6, 94), (0, 108), (-8, 94), (-20, 100), (-16, 86),
               (-26, 76), (-26, 60), (-16, 50)], 0.85)
    S.shape(fl, fill="url(#gFlame)", T=T, shadow=0, side=False)
    S.shape(blob([(0, 56), (12, 62), (14, 74), (6, 84), (0, 92), (-6, 84), (-14, 74), (-12, 62)], 0.9), fill="url(#gFlameCore)", T=T, shadow=0, side=False)
    hand(S, sk, 0, 2, T=T)
    S.group("body")
    S.shape(SHOULDERS, "#7E6A4E", decor=hi(56, 92, 18, 6, 0.18))
    face(S, sk, ears=False)
    # the bandana: a triangle over nose and mouth, its point hanging below the chin
    S.shape("M 52 112 C 70 120 86 122 100 122 C 114 122 130 120 148 112 C 150 130 136 146 118 158 L 100 176 L 82 158 C 64 146 50 130 52 112 Z",
            OXBLOOD, shadow=3, decor=hi(80, 128, 14, 4, 0.16))
    # ginger tufts at the temples under the cap
    for s_ in (-1, 1):
        S.shape(blob(tufts([(100 + s_ * 40, 80), (100 + s_ * 52, 88), (100 + s_ * 56, 104)], 5) + [(100 + s_ * 46, 108), (100 + s_ * 40, 96)], 0.8),
                "#C8642E", shadow=3)
    # the knit cap: a mustard dome, a fat rolled brim round its edge, soot on one side
    S.shape(blob([(48, 96), (50, 70), (66, 50), (100, 42), (134, 50), (150, 70), (152, 96), (130, 88), (100, 86), (70, 88)], 0.85), "#C9A044",
            shadow=4, decor=hi(80, 58, 16, 8, 0.2, -25) + f'<path d="{ell(128, 62, 16, 10)}" fill="#3A2E2E" opacity="0.35"/>'
            + "".join(strokes(f"M {x} 48 C {x + (x - 100) * 0.1} 64 {x + (x - 100) * 0.15} 76 {x + (x - 100) * 0.2} 86", "#9E7A2C", 2, 0.5) for x in (78, 90, 100, 110, 122)))
    S.shape("M 48 96 C 66 84 134 84 152 96 L 152 108 C 134 96 66 96 48 108 Z", "#B08A38", shadow=2)
    S.group("arm-l", PL, "the oil flask")
    S.shape(blob([(40, 150), (56, 150), (60, 164), (48, 172), (36, 164)], 0.8), "#6E8A6A", shadow=0, decor=hi(44, 156, 4, 3, 0.4))
    S.shape(rr(48, 176, 8, 8, 2), "#B88456", shadow=1)
    hand(S, sk, 48, 148, 0)
    return save("bandit-torch", S)


ALL = {"cutthroat": cutthroat, "brute": brute, "torch": torch}

if __name__ == "__main__":
    import sys as _s
    for k in (_s.argv[1:] or ALL):
        print(ALL[k]())
