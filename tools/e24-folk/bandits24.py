"""DROPPED (round 24): the designer says the bandits were already redone in round 19 (art/enemies/bandit*.svg); this family is not part of the lane any more. Kept only as a record of the study. e24-folk: the bandit family. One mark on all of them, the oxblood cloth (a neckerchief, a hood lining, a sash), on
dirty leather and olive; each member a different head shape and weapon so they read apart at game size."""
from folk24 import *


def thug():
    """The thug: a shaggy dark mop falling forward over the brow, heavy stubble running up into sideburns, a thick
    oxblood neckerchief knotted under the chin with its ends forward, a grey-green jerkin with leather straps, a big
    nail-studded cudgel forward; the other fist up."""
    S = Sprite("BANDIT THUG (e24-folk): a shaggy dark mop, stubble and sideburns, a thick oxblood neckerchief knotted "
               "under the chin, a grey-green jerkin, a nail-studded cudgel in the right fist (drawn before the body), the "
               "left fist up.")
    sk = skin_defs(S, "ruddy")
    S.group("arm-r", PR, "the cudgel")
    T = frame(150, 140, -12)
    club = taper([(0, -14), (0, 18), (1, 42), (2, 62), (2, 80)], 10, 28, 0.8)
    nails = "".join(f'<path d="{circ(x, y, 3.2)}" fill="#D6DAE0"/><path d="{circ(x + 1, y + 1, 1.5)}" fill="#5E646E"/>'
                    for x, y in ((-8, 54), (7, 48), (-2, 64), (9, 70), (-9, 76), (3, 84)))
    S.shape(club, "#A0703F", T=T, shadow=0, decor=strokes("M -5 6 C -6 30 -6 52 -4 80", "#C08E5C", 3, 0.6) + nails)
    S.shape(rr(0, 10, 14, 9, 3), "#5E3C26", T=T, shadow=1)
    hand(S, sk, 0, -2, T=T)
    S.group("body")
    JERK = "#6F7A62"
    S.shape(SHOULDERS, JERK, decor=hi(56, 92, 18, 6, 0.2)
            + strokes("M 56 80 C 60 100 62 120 60 138", DLEATHER, 9, 0.95) + strokes("M 144 80 C 140 100 138 120 140 138", DLEATHER, 9, 0.95)
            + "".join(f'<path d="{circ(x, 120, 2.6)}" fill="#C9A050"/>' for x in (60, 140)))
    face(S, sk, ears=False, decor=stubble("#3A2620", 0.2, 120))
    # sideburns and stubble: one shape with the hair at the temples, thinning down the jaw
    for s_ in (-1, 1):
        S.shape(blob([(100 + s_ * 46, 92), (100 + s_ * 49, 112), (100 + s_ * 44, 130), (100 + s_ * 38, 128), (100 + s_ * 40, 110), (100 + s_ * 38, 94)], 0.8),
                "#3A2A26", shadow=2)
    # the mop: a lumpy crown, locks falling forward over the brow
    mop = blob(tufts([(48, 104), (46, 80), (56, 58), (76, 44), (100, 40), (124, 44), (144, 58), (154, 80), (152, 104)], 5) + [(142, 98),
                (134, 108), (124, 96), (114, 106), (104, 96), (94, 106), (84, 96), (74, 108), (64, 98), (56, 106)], 0.8)
    S.shape(mop, "#3E2C26", shadow=4, decor=hi(80, 58, 16, 7, 0.12, -25)
            + strokes("M 70 64 C 76 72 80 80 82 92 M 100 52 C 102 66 102 80 100 92 M 130 64 C 124 72 120 82 118 92", "#2A1C18", 2.4, 0.55))
    mouth(S, 137, sk[3])
    # the neckerchief: a roll round the neck showing under the chin, a fat knot at the front, the two ends forward
    S.shape("M 64 140 C 76 150 88 154 100 154 C 112 154 124 150 136 140 L 138 150 C 126 162 112 166 100 166 C 88 166 74 162 62 150 Z",
            OXBLOOD, shadow=3)
    S.shape(blob([(92, 164), (100, 162), (108, 164), (114, 182), (106, 190), (100, 180), (94, 190), (86, 182)], 0.75), shade(OXBLOOD, 0.92), shadow=2)
    S.shape(ell(100, 162, 9, 7), OXBLOOD, shadow=2, decor=hi(97, 159, 4, 2, 0.3))
    S.group("arm-l", PL, "the left fist, up")
    hand(S, sk, 50, 148, -10)
    return save("bandit-thug", S)


def archer():
    """The archer: a lean woman, her hair bound up in the oxblood kerchief (the whole crown, knotted at the nape, the
    ends hanging back), a dark fringe showing at the brow and a long braid down her back; a leather jerkin, a quiver
    of fletched arrows over the left shoulder; a short recurve bow held out in front with an arrow drawn to the cheek."""
    S = Sprite("BANDIT ARCHER (e24-folk): hair bound in an oxblood kerchief knotted at the nape, a long dark braid down the "
               "back, a quiver over the left shoulder, a short recurve bow held forward, an arrow drawn (both fists on it).")
    sk = skin_defs(S, "tan")
    HAIR = "#2E2220"
    S.group("back", (100, 90), "the quiver and the braid")
    Tq = frame(62, 62, 150)
    S.shape(rr(0, 8, 22, 64, 8), DLEATHER, T=Tq, shadow=0, decor=strokes("M -11 -4 L 11 -4 M -11 26 L 11 26", "#3E2818", 3, 0.8))
    for dx, a in ((-6, -10), (1, -2), (8, 8)):
        Tf = frame(*to_global(62, 62, 150, dx, 40), 150 + a)
        S.shape(rr(0, -4, 3, 14, 1.5), "#B88456", T=Tf, shadow=0)
        S.shape(blob([(-5, 0), (0, -2), (5, 0), (5, 16), (0, 20), (-5, 16)], 0.7), "#EFE6D2", T=Tf, shadow=1,
                decor='<path d="M 0 -4 V 24 H 8 V -4 Z" fill="#B8B0A0"/>')
    braid = [(122, 58), (130, 48), (136, 38), (140, 28)]
    S.shape(taper(braid, 16, 9), HAIR, shadow=0,
            decor="".join(strokes(f"M {x - 7} {y - 2} Q {x} {y + 4} {x + 7} {y - 2}", "#4A3834", 2.2, 0.8) for x, y in braid[1:]))
    S.shape(circ(141, 24, 5), OXBLOOD, shadow=1)
    S.group("arm-r", PR, "both fists on the bow")
    bow = ("M 32 150 C 44 176 78 188 100 188 C 122 188 156 176 168 150 C 171 145 178 147 176 153 C 164 186 128 198 100 198 "
           "C 72 198 36 186 24 153 C 22 147 29 145 32 150 Z")
    S.shape(bow, "#7A4E2C", shadow=0, decor=strokes("M 32 154 C 48 180 80 190 100 190 C 120 190 152 180 168 154", "#A8744A", 2.2, 0.8))
    S.raw('<path d="M 28 152 L 116 142 L 172 152" fill="none" stroke="#EDE3CC" stroke-width="2"/>')
    S.shape(rr(108, 168, 4.5, 64, 2), "#B88456", shadow=0)
    S.shape("M 108 208 L 101 194 L 108 197 L 115 194 Z", STEEL, shadow=0, decor='<path d="M 108 190 V 210 H 120 V 190 Z" fill="#9AA2AE"/>')
    hand(S, sk, 104, 192, 90, w=19, h=23)
    S.group("body")
    S.shape(SHOULDERS, LEATHER, decor=hi(56, 92, 18, 6, 0.18) + strokes("M 150 82 L 54 136", DLEATHER, 7, 0.95)
            + strokes("M 34 104 C 60 112 140 112 166 104", "#6E4A30", 2.2, 0.5))
    face(S, sk, ears=False)
    # the dark fringe and the hair at the temples, under the kerchief
    S.shape(blob([(52, 106), (54, 84), (70, 70), (100, 66), (130, 70), (146, 84), (148, 106), (136, 98), (122, 92), (110, 98),
                  (100, 92), (88, 98), (76, 92), (62, 100)], 0.85), HAIR, shadow=4)
    # the kerchief: over the whole crown, its front edge back off the brow, the knot and two ends at the nape
    S.shape(blob([(54, 92), (58, 68), (76, 50), (100, 44), (124, 50), (142, 68), (146, 92), (128, 84), (100, 80), (72, 84)], 0.85),
            OXBLOOD, shadow=4, decor=hi(80, 58, 16, 7, 0.2, -25))
    for s_, pts in ((-1, [(98, 44), (90, 34), (80, 28)]), (1, [(102, 44), (106, 32), (104, 20)])):
        S.shape(taper(pts, 12, 8), shade(OXBLOOD, 0.92), shadow=2)
    S.shape(ell(100, 46, 8, 6), OXBLOOD, shadow=2)
    mouth(S, 137, sk[3])
    S.group("arm-l", PL, "the drawing hand, at the cheek")
    hand(S, sk, 120, 140, 0, w=19, h=23)
    return save("bandit-archer", S)


def chief():
    """The chief: a wolf's pelt worn as a hood and mantle (the wolf's head over his brow, its ears up, its muzzle on
    his forehead), a thick braided beard, an oxblood sash, a heavy notched falchion; the other fist forward."""
    S = Sprite("BANDIT CHIEF (e24-folk): a grey wolf pelt worn as hood and mantle, the wolf's head over his brow; a big "
               "braided red-brown beard; an oxblood sash across the chest; a heavy notched falchion in the right fist "
               "(drawn before the body), the left fist forward.")
    sk = skin_defs(S, "ruddy")
    FUR, DFUR = "#8C8178", "#5C524C"
    S.group("arm-r", PR, "the falchion")
    T = frame(152, 142, -16)
    blade(S, T, 74, w=20, curve=7, guard=(30, "#5E5A58"), grip="#4A2E1E", pommel="#B08A4A", sk=sk, back=4)
    S.group("body")
    # the mantle: the pelt over both shoulders, ragged at the front edge
    # the mantle: the pelt over both shoulders, its outer edge in soft tufts (clockwise from the left front round the back)
    edge = arc(100, 106, 80, 40, 120, 420, 22)
    mantle = blob(tufts(edge, 6) + [(120, 142), (100, 146), (80, 142)], 0.75)
    S.shape(mantle, FUR, decor=hi(58, 90, 22, 8, 0.2)
            + strokes("M 40 100 C 46 110 44 120 38 126 M 60 96 C 64 108 62 118 58 128 M 160 100 C 154 110 156 120 162 126 "
                      "M 140 96 C 136 108 138 118 142 128", DFUR, 2.4, 0.6))
    S.shape("M 36 98 C 70 104 112 124 140 146 L 128 152 C 100 132 66 114 34 110 Z", OXBLOOD, shadow=3)   # the sash
    face(S, sk, ears=False)
    # the beard: one shape with the sideburns, three braids hanging forward, a moustache over it
    beard = blob([(56, 112), (66, 128), (80, 140), (100, 144), (120, 140), (134, 128), (144, 112), (148, 128), (140, 150),
                  (122, 164), (100, 170), (78, 164), (60, 150), (52, 128)], 0.8)
    S.shape(beard, "#8A4A2A", shadow=3, decor=hi(80, 150, 12, 5, 0.15))
    for x, y in ((86, 166), (100, 172), (114, 166)):
        S.shape(taper([(x, y - 6), (x + (x - 100) * 0.1, y + 10), (x + (x - 100) * 0.15, y + 22)], 10, 7), "#7A3E22", shadow=2,
                decor=strokes(f"M {x - 5} {y + 4} L {x + 5} {y + 6} M {x - 5} {y + 12} L {x + 5} {y + 14}", "#5A2C18", 1.6, 0.7))
        S.shape(rr(x + (x - 100) * 0.15, y + 24, 8, 4, 2), "#C9A050", shadow=1)
    moustache(S, "#7A3E22", 131, 1.0, 3)
    # the wolf's head as a hood: skull over the crown, the muzzle lying forward on his brow, the ears up at the back
    # the wolf's head as a hood, one moulded shape: skull over the crown, the snout running forward down his brow, the
    # cheek fur in tufts either side, a darker saddle down the middle, a lighter muzzle, a dark nose pad at the tip
    rimR = tufts([(156, 112), (142, 100), (124, 94)], 4)
    rimL = tufts([(76, 94), (58, 100), (44, 112)], 4)
    snout = [(112, 98), (110, 110), (106, 120), (100, 123), (94, 120), (90, 110), (88, 98)]
    S.shape(blob([(44, 112), (46, 76), (64, 50), (100, 40), (136, 50), (154, 76)] + rimR + snout + rimL, 0.85), FUR, shadow=4,
            decor=hi(70, 64, 14, 8, 0.2, -25)
            + f'<path d="{blob([(86, 44), (100, 40), (114, 44), (112, 76), (106, 100), (100, 104), (94, 100), (88, 76)], 0.8)}" fill="{DFUR}" opacity="0.6"/>'
            + f'<path d="{blob([(92, 100), (100, 98), (108, 100), (107, 114), (100, 121), (93, 114)], 0.8)}" fill="#C8C0B6" opacity="0.8"/>')
    for s_ in (-1, 1):
        S.shape(blob([(100 + s_ * 18, 54), (100 + s_ * 28, 30), (100 + s_ * 44, 44), (100 + s_ * 38, 60)], 0.7), FUR, shadow=2,
                decor=f'<path d="{ell(100 + s_ * 31, 45, 4, 8)}" fill="#C79A8E" opacity="0.7" transform="rotate({s_ * -30} {100 + s_ * 31} 45)"/>')
    S.shape(blob([(94, 116), (100, 113), (106, 116), (104, 123), (100, 125), (96, 123)], 0.8), "#3E3638", shadow=2, side=False,
            decor=hi(98, 117, 2.5, 1.5, 0.35))
    S.shape("M 88 106 L 91 118 L 93 108 Z M 112 106 L 109 118 L 107 108 Z", "#F2EAD8", shadow=1, side=False)
    S.group("arm-l", PL, "the left fist, forward")
    hand(S, sk, 50, 152, -6)
    return save("bandit-chief", S)


ALL = {"thug": thug, "archer": archer, "chief": chief}

if __name__ == "__main__":
    import sys as _s
    for k in (_s.argv[1:] or ALL):
        print(ALL[k]())
