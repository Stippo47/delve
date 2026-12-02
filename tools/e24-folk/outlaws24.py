"""e24-folk: human outlaws who are not the bandits (those were redone in round 19 and are the style base here): a
pirate deckhand, a sea raider, a deserter knight, a poacher. Same build as the heroes and today's bandits."""
from folk24 import *


def deckhand():
    """The pirate deckhand: a striped red-and-cream head rag knotted behind with the ends flying, stubble, a gold hoop,
    a tarred canvas jerkin, a boarding hook in one fist and a belaying pin in the other. (The pirate hero is the captain;
    this is his crew, no hat, no coat.)"""
    S = Sprite("PIRATE DECKHAND (e24-folk): a striped head rag knotted behind, stubble, a gold hoop, a tarred jerkin, a "
               "boarding hook in the right fist, a belaying pin in the left.")
    sk = skin_defs(S, "tan")
    RAG, CREAM = "#B8382E", "#EDE3CC"
    S.group("back", (100, 90), "the rag's ends")
    for pts in ([(108, 50), (122, 40), (138, 34)], [(108, 52), (124, 48), (140, 48)]):
        S.shape(taper(pts, 12, 7), RAG, shadow=0)
    S.group("arm-r", PR, "the boarding hook")
    T = frame(150, 138, -10)
    S.shape(rr(0, 18, 9, 50, 4), "#6A4A2A", T=T, shadow=0)
    hook = "M -5 40 C -6 56 -2 68 10 74 C 22 78 30 70 28 58 C 24 64 16 66 10 60 C 4 54 4 48 5 40 Z"
    S.shape(hook, "#7E848E", T=T, shadow=2, decor='<path d="M 0 46 C 2 56 8 64 18 68 L 30 68 L 30 40 L 0 40 Z" fill="#4E545E" opacity="0.6"/>')
    hand(S, sk, 0, -2, T=T)
    S.group("body")
    S.shape(SHOULDERS, "#4E5A62", decor=hi(56, 92, 18, 6, 0.18) + strokes("M 100 118 V 140", "#2E3A42", 3, 0.5))
    face(S, sk, ears=False, decor=stubble("#3A2620", 0.2, 120))
    S.shape(ring(148, 124, 6, 3.4), "#E2B04A", shadow=1, side=False, rule="evenodd")
    # the rag: over the whole crown, its front edge across the brow; broad stripes running front to back
    rag = blob([(52, 100), (54, 72), (70, 52), (100, 46), (130, 52), (146, 72), (148, 100), (126, 92), (100, 90), (74, 92)], 0.85)
    stripes = "".join(f'<path d="M {x} 30 C {x + (x - 100) * 0.05} 60 {x + (x - 100) * 0.12} 80 {x + (x - 100) * 0.16} 110" stroke="{CREAM}" stroke-width="9" fill="none"/>'
                      for x in (66, 90, 114, 138))
    S.shape(rag, RAG, shadow=4, decor=stripes + hi(80, 60, 14, 7, 0.2, -25))
    S.shape(ell(106, 50, 9, 7), shade(RAG, 0.88), shadow=2)
    mouth(S, 137, sk[3])
    S.group("arm-l", PL, "the belaying pin")
    T2 = frame(50, 146, 8)
    S.shape(blob([(-5, 0), (5, 0), (7, 30), (6, 44), (0, 48), (-6, 44), (-7, 30)], 0.7), "#9A6A3E", T=T2, shadow=0)
    hand(S, sk, 0, 2, T=T2)
    return save("pirate-deckhand", S)


def raider():
    """The sea raider: a conical iron helm with a nasal, a big straw-blond beard in two braids, a fur collar, a round
    shield painted in halves, a bearded axe."""
    S = Sprite("SEA RAIDER (e24-folk): a conical iron helm with a nasal, a big blond beard in two braids, a fur collar, a "
               "half-painted round shield in the left fist, a bearded axe in the right.")
    sk = skin_defs(S, "ruddy")
    BL = "#C8A468"
    S.group("arm-r", PR, "the bearded axe")
    T = frame(152, 132, -8)
    S.shape(rr(0, 24, 9, 76, 4), "#7A5030", T=T, shadow=0)
    ax = "M 2 44 C 14 44 26 40 34 34 C 38 46 38 64 32 76 C 24 70 14 66 4 66 Z"
    S.shape(ax, "#A8AEB8", T=T, shadow=2, decor='<path d="M 20 30 L 44 30 L 44 80 L 20 80 Z" fill="#6E747E" opacity="0.6"/>')
    hand(S, sk, 0, 2, T=T, w=22, h=26)
    S.group("body")
    S.shape(SHOULDERS, "#3E5A7A", decor=hi(56, 92, 18, 6, 0.18))
    collar = blob(tufts(arc(100, 110, 62, 30, 150, 390, 14), 5) + [(118, 136), (100, 140), (82, 136)], 0.75)
    S.shape(collar, "#8E7A62", shadow=3)
    face(S, sk, ears=False)
    beard = blob([(54, 112), (66, 128), (82, 136), (100, 138), (118, 136), (134, 128), (146, 112), (150, 132), (142, 152), (124, 160),
                  (100, 162), (76, 160), (58, 152), (50, 132)], 0.8)
    S.shape(beard, BL, shadow=3, decor=hi(82, 148, 12, 4, 0.2))
    for s_ in (-1, 1):
        sp = [(100 + s_ * 12, 156), (100 + s_ * 14, 170), (100 + s_ * 15, 184)]
        S.shape(taper(sp, 13, 8), shade(BL, 0.9), shadow=2,
                decor="".join(strokes(f"M {x - 6} {y - 2} Q {x} {y + 3} {x + 6} {y - 2}", shade(BL, 0.7), 2, 0.8) for x, y in sp[1:]))
        S.shape(rr(100 + s_ * 15, 190, 9, 5, 2), "#8E929A", shadow=1)
    moustache(S, shade(BL, 0.95), 124, 1.05, 5)
    # the helm: a cone seen from above (a round with its point at the middle), four ribs, a brow band, the nasal
    S.shape(blob([(50, 104), (52, 72), (68, 52), (100, 44), (132, 52), (148, 72), (150, 104), (126, 96), (100, 94), (74, 96)], 0.85), "#9AA0AA",
            shadow=5, decor=hi(80, 62, 14, 8, 0.3, -25) + strokes("M 100 46 V 94 M 52 88 L 148 88", "#6E747E", 3, 0.55)
            + f'<path d="{circ(100, 76, 4)}" fill="#D3D8E0"/>')
    S.shape("M 50 100 C 70 90 130 90 150 100 L 150 110 C 130 100 70 100 50 110 Z", "#6E747E", shadow=2)
    S.shape(blob([(94, 106), (106, 106), (104, 124), (100, 128), (96, 124)], 0.8), "#8E949E", shadow=3)
    S.group("arm-l", PL, "the shield")
    S.shape(circ(46, 150, 32), "#EDE3CC", shadow=0, decor=f'<path d="M 46 118 A 32 32 0 0 0 46 182 Z" fill="#3E5A7A"/>'
            + f'<path d="{ring(46, 150, 32, 27)}" fill="#7A5030" fill-rule="evenodd"/>' + f'<path d="{circ(46, 150, 8)}" fill="#9AA0AA"/>'
            + hi(36, 138, 10, 6, 0.25))
    return save("sea-raider", S)


def deserter():
    """The deserter knight: an old bascinet, dented and rust-streaked, a mail hood framing a grizzled, scarred face, the
    torn remains of a faded blue tabard over steel pauldrons, a notched longsword held two-handed in front."""
    S = Sprite("DESERTER KNIGHT (e24-folk): a dented, rust-streaked bascinet over a mail hood, a grizzled scarred face, a "
               "torn faded blue tabard over steel pauldrons, a notched longsword in both gauntlets, point forward.")
    sk = skin_defs(S, "fair")
    S.group("arm-r", PR, "(both gauntlets are on the sword, in arm-l)")
    S.group("body")
    S.shape(SHOULDERS, "#56708E", decor=hi(60, 90, 16, 6, 0.16) + f'<path d="{ell(38, 108, 22, 30)} {ell(162, 108, 22, 30)}" fill="#9AA0AA"/>'
            + f'<path d="{ell(32, 96, 8, 10)}" fill="#FFFFFF" opacity="0.3"/>' + f'<path d="M 150 132 L 140 140 L 132 128 Z" fill="#3A4A5E"/>')
    tab = blob([(60, 78), (140, 78), (146, 108), (140, 132), (126, 140), (118, 128), (110, 140), (90, 140), (80, 128), (62, 132), (54, 108)], 0.7)
    S.shape(tab, "#56708E", shadow=3, decor=hi(78, 90, 12, 5, 0.16) + f'<path d="{ell(124, 110, 12, 16)}" fill="#3A4A5E" opacity="0.35"/>')
    # the mail hood: a ring round the face, a fine grid of rings painted on
    mail = "M 40 112 C 34 70 62 40 100 40 C 138 40 166 70 160 112 C 160 140 140 160 100 162 C 60 160 40 140 40 112 Z"
    rings = "".join(f'<path d="{circ(x, y, 2)}" fill="none" stroke="#6E747E" stroke-width="1.2" opacity="0.45"/>' for x in range(40, 162, 7) for y in range(90, 164, 7))
    S.shape(mail, "#A8AEB8", shadow=4, decor=rings)
    face(S, sk, ears=False, d="M 100 72 C 124 72 140 90 140 112 C 140 134 124 152 100 152 C 76 152 60 134 60 112 C 60 90 76 72 100 72 Z",
         decor=stubble("#6E6660", 0.3, 120) + strokes("M 118 98 L 126 124", "#C58A6A", 3, 0.8))
    mouth(S, 138, sk[3])
    # the bascinet: a rounded dome, its point at the back, a raised rim at the brow, rust streaks and a dent
    S.shape(blob([(54, 100), (56, 70), (70, 48), (100, 30), (130, 48), (144, 70), (146, 100), (124, 92), (100, 90), (76, 92)], 0.85), "#868A92",
            shadow=5, decor=hi(78, 58, 16, 8, 0.3, -25) + strokes("M 100 34 V 88", "#5E626A", 2.5, 0.5)
            + f'<path d="{ell(124, 70, 10, 16)}" fill="#8A5A3A" opacity="0.45"/>' + f'<path d="{ell(80, 52, 6, 10)}" fill="#8A5A3A" opacity="0.35"/>'
            + strokes("M 70 72 C 74 78 74 84 70 88", "#5E626A", 2, 0.6))
    S.shape("M 54 96 C 72 86 128 86 146 96 L 146 104 C 128 94 72 94 54 104 Z", "#5E626A", shadow=2)
    S.group("arm-l", PL, "the longsword, both gauntlets (drawn after the body so they show)")
    T = frame(100, 146, 0)
    S.shape(rr(0, 0, 8, 30, 3), "#3A2A24", T=T, shadow=0)
    L = 64
    bl = blob([(-8, 20), (-7, 20 + L * 0.6), (-4, 20 + L * 0.9), (0, 20 + L + 6), (4, 20 + L * 0.9), (7, 20 + L * 0.6), (8, 20)], 0.5)
    S.shape(bl, "#B8BEC8", T=T, shadow=2, decor=f'<path d="M 0 16 L 0 {20 + L + 8} L 20 {20 + L + 8} L 20 16 Z" fill="#7E8696"/>'
            + '<path d="M 9 44 L 4 48 L 9 52 Z M -9 64 L -4 67 L -9 70 Z" fill="#5A6070"/>')
    S.shape(rr(0, 18, 40, 7, 3), "#6E747E", T=T, shadow=0)
    for x in (-13, 13):
        S.shape(rr(x, 2, 21, 25, 8), "#8E949E", T=T, shadow=3, decor=hi(x - 4, -4, 5, 3, 0.35))
    return save("deserter-knight", S)


def poacher():
    """The poacher: a deep brown hood with a ruff of fur round its edge and a hare's ears hanging from the back, a scarf
    of the same fur round the jaw, a heavy crossbow held forward in both hands, a bolt bag at the hip."""
    S = Sprite("POACHER (e24-folk): a brown hood with a fur ruff round the face, a scarf up over the mouth, a heavy "
               "crossbow held forward in both fists, a brace of hares hanging behind.")
    sk = skin_defs(S, "fair")
    HOOD, FUR = "#7A5A3A", "#D8C8A8"
    S.group("arm-r", PR, "(both fists are on the crossbow, in arm-l)")
    S.group("body")
    S.shape(SHOULDERS, "#5E6A44", decor=hi(56, 92, 18, 6, 0.18))
    face(S, sk, ears=False)
    mouth(S, 137, sk[3])
    S.shape("M 44 126 C 34 80 60 40 100 40 C 140 40 166 80 156 126 C 150 104 132 92 100 92 C 68 92 50 104 44 126 Z", HOOD, shadow=4,
            decor=hi(74, 58, 18, 9, 0.18, -30))
    ruff = tufts([(44, 126), (46, 108), (58, 96), (78, 88), (100, 86), (122, 88), (142, 96), (154, 108), (156, 126)], -5)
    inner = [(148, 118), (130, 100), (100, 96), (70, 100), (52, 118)]
    S.shape(blob(ruff + inner, 0.8), FUR, shadow=3)
    S.group("arm-l", PL, "the crossbow, both fists")
    T = frame(100, 140, 0)
    S.shape(rr(0, 22, 16, 72, 6), "#8A5A34", T=T, shadow=0, decor=hi(-3, 20, 3, 20, 0.3))
    S.shape("M -56 52 C -32 38 32 38 56 52 C 58 56 56 62 52 60 C 30 48 -30 48 -52 60 C -56 62 -58 56 -56 52 Z", "#5E4630", T=T, shadow=0)
    S.raw(f'<g transform="{T}"><path d="M -50 54 L 0 30 L 50 54" fill="none" stroke="#EDE3CC" stroke-width="2"/></g>')
    S.shape(rr(0, 40, 4, 40, 2), "#B88456", T=T, shadow=0)
    S.shape("M 0 66 L -5 56 L 5 56 Z", STEEL, T=T, shadow=0)
    hand(S, sk, -12, 8, T=T, w=19, h=23)
    hand(S, sk, 12, 8, T=T, w=19, h=23)
    return save("poacher", S)


ALL = {"deckhand": deckhand, "raider": raider, "deserter": deserter, "poacher": poacher}

if __name__ == "__main__":
    import sys as _s
    for k in (_s.argv[1:] or ALL):
        print(ALL[k]())
