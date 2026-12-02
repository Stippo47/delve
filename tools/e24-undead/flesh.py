"""Round 24, e24-undead: the walking dead in flesh (the heroes' bust build: kit.py HEAD, SHOULDERS, arm_reach)."""
from kit import *   # noqa

SICK, SICK_D = "#B6BE7C", "#7E8A52"          # the bloated one: a yellower, sicklier green
GHOUL, GHOUL_D = "#A49CB4", "#6E6680"        # ghoul: grey-violet
GHOUL_DEFS = ('<radialGradient id="gGHand" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#C2BBD0"/><stop offset="1" stop-color="#857C98"/></radialGradient>'
              '<linearGradient id="gGFace" x1="0" y1="50" x2="0.2" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#C4BDD2"/><stop offset="1" stop-color="#958CA8"/></linearGradient>')
INKM = "#3A2630"   # mouths


def boil(x, y, r):
    return (f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#9A7E9A"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(r * 0.55)}" fill="#C8A0B8"/>'
            f'<circle cx="{f(x - r * 0.3)}" cy="{f(y - r * 0.3)}" r="{f(r * 0.25)}" fill="#F4E4EC"/>')


# ================================================================== BLOATED
@piece
def zombie_bloated():
    S = new("BLOATED ZOMBIE (round 24, e24-undead): a dead man swollen huge: one great round sickly-green back and belly "
            "that fills the box, a burst shirt stretched over it in rags with a row of failing stitches, purple boils, the "
            "zombie's small head pushed forward on top with its slack mouth, two short arms that barely reach round. "
            "Parts: #arm-r, #arm-l (short arms), #body.")
    S.add_def(FLESH_DEFS)
    for gid, s in (("arm-r", 1), ("arm-l", -1)):
        S.group(gid, (100 + s * 62, 120), "short arm")
        arm_reach(S, s, sh=(36, 120), hand=(42, 160), w0=26, w1=20, col=SICK, torn=False, fingers=4)
    S.group("body")
    S.shape(blob([(100, 18), (150, 30), (178, 70), (182, 112), (164, 150), (128, 166), (100, 168), (72, 166), (36, 150), (18, 112),
                  (22, 70), (50, 30)], 0.95), fill="url(#gZFace)", shadow=0,
            decor='<rect x="100" y="0" width="90" height="200" fill="url(#gZSide)"/>' + hi(66, 56, 26, 16, 0.2)
            # the burst shirt: a rag band round the middle, torn edges
            + f'<path d="M 18 84 C 60 70 140 70 182 84 L 182 108 C 170 104 164 112 152 104 C 140 112 128 102 116 108 C 104 100 96 110 84 104 '
              f'C 72 112 62 102 50 108 C 40 102 30 110 18 106 Z" fill="{RAG}"/>'
            + strokes("M 30 82 C 66 70 134 70 170 82", "#8C88A4", 3, 0.6)
            + strokes("M 100 30 C 96 44 100 60 98 74", "#5E4E46", 2.6, 0.8)
            + "".join(strokes(f"M {f(95)} {f(y)} L {f(103)} {f(y + 2)}", "#5E4E46", 2.2, 0.8) for y in (38, 50, 62))
            + boil(56, 44, 6) + boil(140, 50, 7.5) + boil(150, 128, 5) + boil(40, 128, 6.5) + boil(126, 34, 4))
    S.shape(HEAD, fill="url(#gZFace)", T=scl(0.62, 100, 150, 0, 4), shadow=5,
            decor=('<rect x="100" y="40" width="56" height="120" fill="url(#gZSide)"/>' + hi(82, 70, 16, 10, 0.25)
                   + f'<path d="{blob([(72, 64), (90, 52), (104, 54), (96, 70), (84, 74)], 0.8)}" fill="#3E3E34"/>'
                   + f'<path d="M 82 126 C 90 122 110 123 118 128 C 118 142 108 148 98 147 C 88 146 82 138 82 126 Z" fill="{INKM}"/>'
                   + f'<path d="M 90 140 C 96 136 106 136 112 139 C 108 144 96 145 90 140 Z" fill="#7A4048"/>'))
    return save("zombie-bloated", S)


# ================================================================== CRAWLER
@piece
def zombie_crawler():
    S = new("CRAWLER (round 24, e24-undead): a zombie with nothing below the ribs, dragging itself on its arms: the head "
            "low and forward with its slack mouth, the arms bent out wide with elbows up and hands planted flat ahead, the "
            "torso narrowing behind to a torn ragged end with a knob of spine. Parts: #back (the torn end), #arm-r, #arm-l "
            "(crawling arms), #body.")
    S.add_def(FLESH_DEFS)
    S.group("back", (100, 80), "torn end")
    S.shape(blob([(62, 90), (100, 84), (138, 90), (132, 58), (122, 40), (112, 46), (104, 34), (94, 44), (84, 36), (76, 50), (66, 60)], 0.8),
            RAG, shadow=0, decor=hi(80, 64, 10, 12, 0.12) + strokes("M 120 58 L 128 50 M 80 62 L 72 54", RAG_D, 2.6, 0.7))
    S.shape(rr(100, 36, 14, 18, 6), fill="url(#gBone)", shadow=2, side=False)
    for gid, s in (("arm-r", 1), ("arm-l", -1)):
        S.group(gid, (100 + s * 46, 108), "crawling arm")
        S.shape(taper([(100 + s * 46, 106), (100 + s * 78, 122), (100 + s * 72, 160)], 24, 19), RAG, shadow=0,
                decor=strokes(f"M {f(100 + s * 64)} 150 L {f(100 + s * 70)} 156 L {f(100 + s * 76)} 150 L {f(100 + s * 82)} 156", RAG_D, 2.4, 0.7))
        T = frame(100 + s * 70, 172, s * 12)
        for i in range(4):
            S.shape(rr(-9 + i * 6, 12, 5, 13, 2.4), fill="url(#gZHand)", T=T, shadow=0, side=False)
        S.shape(rr(-12 if s < 0 else 12, 2, 6, 11, 3), fill="url(#gZHand)", T=f"{T} rotate({-s * 30})", shadow=0, side=False)
        S.shape(rr(0, 0, 24, 18, 7), fill="url(#gZHand)", T=T, shadow=3, side=False)
    S.group("body")
    S.shape(blob([(42, 112), (50, 90), (76, 82), (100, 84), (124, 82), (150, 90), (158, 112), (144, 128), (100, 132), (56, 128)], 0.9),
            RAG, shadow=0, decor=hi(64, 94, 14, 6, 0.14) + f'<path d="{ell(140, 108, 8, 5)}" fill="{ZSKIN_D}"/>')
    S.shape(HEAD, fill="url(#gZFace)", T=f"translate(-3 14) rotate(6 100 100) {scl(0.9, 100, 100)}", shadow=5,
            decor=('<rect x="100" y="40" width="56" height="120" fill="url(#gZSide)"/>' + hi(80, 68, 16, 10, 0.25)
                   + f'<path d="{blob([(62, 82), (74, 58), (96, 48), (88, 66), (78, 84)], 0.8)}" fill="#3E3E34"/>'
                   + f'<path d="{blob([(114, 50), (136, 60), (142, 80), (130, 70), (118, 66)], 0.8)}" fill="#3E3E34"/>'
                   + f'<path d="M 84 128 C 92 124 112 126 118 131 C 116 144 106 150 98 149 C 88 148 84 140 84 128 Z" fill="{INKM}"/>'
                   + '<path d="M 106 127.6 h 5 v 5 a 1.6 1.6 0 0 1 -1.6 1.6 h -1.8 a 1.6 1.6 0 0 1 -1.6 -1.6 Z" fill="#E8DEC0"/>'))
    return save("zombie-crawler", S)


# ================================================================== GHOUL
@piece
def ghoul():
    S = new("GHOUL (round 24, e24-undead): a lean grave-eater crouched low: grey-violet skin, a bald narrow head with long "
            "pointed ears swept back, no eyes, a wide grin packed with small sharp teeth; bony hunched shoulders with the knobs "
            "of the spine showing behind; long thin arms reaching forward to hands with long dark claws. Parts: #back (spine "
            "knobs), #arm-r, #arm-l (clawed arms), #body.")
    S.add_def(GHOUL_DEFS)
    S.group("back", (100, 76), "spine knobs")
    for i, y in enumerate((74, 62)):
        S.shape(ell(100, y, 8 - i * 1.5, 6.5 - i), GHOUL, shadow=0 if i == 0 else 2)
    for gid, s in (("arm-r", 1), ("arm-l", -1)):
        S.group(gid, (100 + s * 52, 104), "clawed arm")
        S.shape(taper([(100 + s * 54, 102), (100 + s * 66, 132), (100 + s * 54, 164)], 17, 12), GHOUL, shadow=0)
        T = frame(100 + s * 52, 170, s * 10)
        for i, dx in enumerate((-7, 0, 7)):
            S.shape(poly([(dx - 2.8, 8), (dx + 2.8, 8), (dx * 1.3 + s * 1.5, 26 + (3 if i == 1 else 0))]), "#3A3040", T=T, shadow=0, side=False)
            S.shape(rr(dx, 8, 5, 10, 2.5), fill="url(#gGHand)", T=T, shadow=0, side=False)
        S.shape(rr(0, 0, 20, 16, 7), fill="url(#gGHand)", T=T, shadow=3, side=False)
    S.group("body")
    S.shape(blob([(34, 110), (44, 86), (72, 76), (100, 80), (128, 76), (156, 86), (166, 110), (150, 126), (100, 122), (50, 126)], 0.9),
            GHOUL, shadow=0, decor=hi(58, 90, 14, 6, 0.2)
            + strokes("M 60 92 C 70 100 72 110 68 118 M 140 92 C 130 100 128 110 132 118", GHOUL_D, 2.6, 0.6))
    for s in (-1, 1):   # ears swept back
        S.shape(blob([(100 + s * 34, 112), (100 + s * 44, 86), (100 + s * 60, 64), (100 + s * 70, 58), (100 + s * 66, 76), (100 + s * 56, 102), (100 + s * 44, 118)], 0.7),
                GHOUL, shadow=3, decor=f'<path d="{blob([(100 + s * 42, 108), (100 + s * 50, 88), (100 + s * 62, 70), (100 + s * 58, 86), (100 + s * 50, 106)], 0.7)}" fill="#C88A9A" opacity="0.6"/>')
    head = blob([(100, 56), (128, 64), (140, 96), (134, 130), (118, 156), (100, 162), (82, 156), (66, 130), (60, 96), (72, 64)], 0.9)
    teeth = "".join(f'<path d="M {f(x - 2.4)} {f(y)} L {f(x + 2.4)} {f(y)} L {f(x)} {f(y + 6)} Z" fill="#F4ECDC"/>'
                    for x, y in ((84, 137), (90, 139.5), (96, 141), (102, 141), (108, 140), (114, 138)))
    S.shape(head, fill="url(#gGFace)", shadow=5,
            decor=f'<rect x="100" y="40" width="56" height="130" fill="url(#gZSide)"/>' + hi(84, 76, 12, 9, 0.3)
            + f'<path d="M 70 108 C 82 98 94 100 100 106 C 106 100 118 98 130 108 C 122 106 110 108 100 114 C 90 108 78 106 70 108 Z" fill="{GHOUL_D}" opacity="0.55"/>'
            + f'<path d="{ell(100, 124, 4, 3)}" fill="{GHOUL_D}"/>' 
            + f'<path d="M 74 130 C 86 140 114 140 126 130 C 124 146 112 154 100 154 C 88 154 76 146 74 130 Z" fill="{INKM}"/>' + teeth)
    return save("ghoul", S)


# ================================================================== GRAVEDIGGER WITH LANTERN
@piece
def gravedigger():
    S = new("GRAVEDIGGER (round 24, e24-undead): a corpse dug up still at his trade: a wide battered hat with a torn brim "
            "hiding the head, a grey-green chin and slack mouth under it, a long dark coat over thin shoulders, a lantern held "
            "out in front on its bail with a warm yellow light, a spade over the other shoulder, its iron blade behind. Parts: "
            "#back (spade blade), #arm-l (lantern), #arm-r (spade hand), #body.")
    S.add_def(FLESH_DEFS)
    COAT, COAT_D, HAT, HAT_D, CROWN = "#646A5E", "#3E4238", "#7A6248", "#4A3828", "#5A4432"
    S.group("back", (130, 90), "spade")
    T = frame(132, 132, 160)
    S.shape(rr(0, 40, 7, 96, 3), WOODC, T=T, shadow=0)
    S.shape(blob([(-15, 86), (15, 86), (16, 110), (0, 122), (-16, 110)], 0.7), IRON, T=T, shadow=2,
            decor=hi(-6, 96, 4, 8, 0.3) + rust([(6, 108, 4, 3, RUST)]))
    S.group("arm-r", (150, 106), "spade hand")
    S.shape(taper([(150, 104), (152, 126), (138, 140)], 20, 16), COAT, shadow=0)
    S.shape(rr(132, 138, 18, 16, 6), fill="url(#gZHand)", shadow=3, side=False)
    S.group("arm-l", (50, 106), "lantern")
    S.shape(taper([(50, 104), (46, 130), (60, 150)], 20, 16), COAT, shadow=0)
    S.raw(strokes("M 58 156 C 58 150 74 150 74 156", "#3A3436", 2.6))
    S.shape(rr(66, 154, 16, 14, 6), fill="url(#gZHand)", shadow=3, side=False)
    S.shape(rr(66, 176, 22, 26, 5), "#3E3A3C", shadow=4,
            decor=f'<rect x="58" y="166" width="16" height="20" rx="3" fill="#FFD36A"/><circle cx="66" cy="176" r="5" fill="#FFF4C4"/>'
            + strokes("M 66 164 L 66 188 M 56 176 L 76 176", "#3E3A3C", 2.4, 1))
    S.shape(rr(66, 164, 26, 6, 3), "#3E3A3C", shadow=1)
    S.group("body")
    S.shape(SHOULDERS, COAT, shadow=0, decor=hi(56, 90, 16, 7, 0.14) + strokes("M 100 78 L 100 138", COAT_D, 3, 0.6))
    S.shape(HEAD, fill="url(#gZFace)", shadow=5,
            decor=('<rect x="100" y="40" width="56" height="120" fill="url(#gZSide)"/>'
                   + f'<path d="M 88 140 C 94 137 106 137 112 140 C 112 147 106 150 100 150 C 94 150 88 146 88 140 Z" fill="{INKM}"/>'))
    S.shape(BRIM_TORN, HAT, shadow=5, T="translate(0 18)",
            decor=hi(62, 46, 18, 8, 0.15) + strokes("M 40 70 C 56 92 144 92 160 70", HAT_D, 3, 0.5))
    S.shape(rr(100, 62, 52, 42, 19), CROWN, shadow=4, T="translate(0 14)",
            decor=strokes("M 74 74 C 86 80 114 80 126 74", "#A89070", 5, 0.9) + hi(84, 52, 10, 6, 0.2)
            + strokes("M 116 46 L 122 56 L 118 62", HAT_D, 2.2, 0.8))
    return save("gravedigger", S)


BRIM_TORN = ("M 30 68 C 30 42 62 24 100 24 C 138 24 170 42 170 68 C 170 84 160 96 146 104 L 140 96 L 132 108 "
             "C 122 112 112 113 100 113 C 82 113 70 110 60 104 L 56 112 L 48 100 C 36 92 30 80 30 68 Z")


# ================================================================== PLAGUE-BEARER
@piece
def plague_bearer():
    S = new("PLAGUE-BEARER (round 24, e24-undead): a dead pilgrim of the sickness: a deep sackcloth hood pulled forward over "
            "its face (only a grey-green chin and a dark mouth show), a strip of dirty bandage round the hood, a rope belt "
            "of a cloak on hunched shoulders, a censer swung forward on a chain from the right hand pouring thick green "
            "fumes that drift back past it, the left hand bandaged. Parts: #back (the fumes), #arm-r (censer), #arm-l, #body.")
    S.add_def(FLESH_DEFS)
    SACK, SACK_D, FUME, FUME_D = "#8E7E5C", "#5E5038", "#9ACB5A", "#6A9A3A"
    S.group("back", (130, 100), "green fumes")
    for x, y, r, o in ((150, 120, 20, 0.75), (160, 88, 18, 0.65), (146, 58, 16, 0.55), (156, 30, 12, 0.45)):
        S.raw(f'<path d="{cloud(x, y, r, 7, 0.62)}" fill="{FUME}" opacity="{o}"/><path d="{ell(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.3)}" fill="#D8F0A8" opacity="{o * 0.6}"/>')
    S.group("arm-r", (150, 108), "censer")
    S.shape(taper([(150, 106), (156, 128), (150, 146)], 22, 18), SACK, shadow=0)
    S.shape(rr(150, 150, 18, 16, 6), fill="url(#gZHand)", shadow=3, side=False)
    S.raw(strokes("M 150 156 C 152 166 154 172 152 178", "#5E5552", 2.6))
    S.shape(circ(152, 188, 12), "#8A7A5A", shadow=3,
            decor=f'<path d="M 140 188 H 164" stroke="#5E5038" stroke-width="3"/><circle cx="148" cy="194" r="2.4" fill="{FUME}"/>'
            + f'<circle cx="156" cy="182" r="2.4" fill="{FUME}"/>' + hi(148, 184, 4, 3, 0.4))
    S.raw(f'<path d="{cloud(166, 178, 9, 6, 0.62)}" fill="{FUME}" opacity="0.8"/>')
    S.group("arm-l", (50, 108), "bandaged hand")
    S.shape(taper([(50, 106), (44, 128), (52, 148)], 22, 18), SACK, shadow=0)
    S.shape(rr(52, 154, 19, 18, 7), fill="url(#gLinen)", shadow=3, side=False,
            decor=strokes("M 42 150 L 62 156 M 42 158 L 62 163", LINEN_D, 2, 0.7))
    S.group("body")
    S.shape(SHOULDERS, SACK, shadow=0, decor=hi(56, 90, 16, 7, 0.15) + strokes("M 34 112 C 70 130 130 130 166 112", SACK_D, 4, 0.7))
    S.shape(HEAD, fill="url(#gZFace)", shadow=5,
            decor=f'<path d="M 86 140 C 92 136 108 136 114 140 C 114 148 106 152 100 152 C 94 152 86 148 86 140 Z" fill="{INKM}"/>')
    # the hood: deep, forward, its opening a dark shadow down to the chin
    S.shape("M 46 112 C 40 66 66 40 100 40 C 134 40 160 66 154 112 C 152 126 146 136 138 142 C 136 126 128 118 116 116 "
            "C 108 115 92 115 84 116 C 72 118 64 126 62 142 C 54 136 48 126 46 112 Z", SACK, shadow=4,
            decor=hi(78, 60, 16, 9, 0.2) + f'<path d="M 62 142 C 64 126 72 118 84 116 C 92 115 108 115 116 116 C 128 118 136 126 138 142 '
                                              f'C 130 132 116 128 100 128 C 84 128 70 132 62 142 Z" fill="#2B2230" opacity="0.55"/>'
            + strokes("M 50 92 C 74 80 126 80 150 92", LINEN, 7, 1) + strokes("M 52 92 C 76 81 124 81 148 92", LINEN_D, 1.6, 0.6)
            + strokes("M 100 44 L 100 80", SACK_D, 2.4, 0.5))
    return save("plague-bearer", S)
