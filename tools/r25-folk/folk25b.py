"""Round 25 art lane r25-folk: the other humanoid foes (cult, outlaws, goblin, orc, beast-folk, dwarf), redone from
round 24's art/r24/e24-folk (tools/e24-folk), every lesson applied. Built with: python tools/r25-folk/folk25.py [name]"""
from folk25 import *       # noqa: F401,F403
from k25 import FK
import greens24 as GR      # noqa: F401  (adds the goblin and orc skins to folk24.SKINS)
import folk24b as FB      # snout_head (the beast heads)


def skin(S, key):
    return FK.skin_defs(S, key)


def hand(S, sk, cx, cy, a=0, T=None, w=21, h=25):
    fist(S, cx, cy, a, T=T, w=w, h=h, hand=sk[1])


def face(S, sk, decor="", d=HEAD, bald=None):
    """The heroes' head (no ears), paint clipped to it; bald = a scalp colour lit like any other shape."""
    if bald:
        return S.shape(d, bald, shadow=5, decor=decor)
    return S.shape(d, fill=sk[0], shadow=5, decor='<rect x="100" y="40" width="56" height="120" fill="url(#gFaceSide)"/>' + decor)


def mouth_(S, y, col):
    S.raw(f'<path d="M96 {f(y)} Q100 {f(y + 2.5)} 104 {f(y)}" fill="none" stroke="{col}" stroke-width="2.5" stroke-linecap="round"/>')


def inked(S, d, fill, T="", w=2.6):
    """Ammo with its own outline over the weapon."""
    tr = f' transform="{T}"' if T else ""
    S.raw(f'<path d="{d}"{tr} fill="{fill}" stroke="#2B2230" stroke-width="{w}" stroke-linejoin="round"/>')


GOLDG = ('<radialGradient id="gGold" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#F6D27A"/>'
         '<stop offset="1" stop-color="#C98E2A"/></radialGradient>')
HOOD = "M 42 126 C 32 78 60 40 100 40 C 140 40 168 78 158 126 C 152 104 132 92 100 92 C 68 92 48 104 42 126 Z"


# ================================================================== CULT ACOLYTE
@piece
def cult_acolyte():
    """Round 24: a light oval and a fold line on the hood, a fold line on the robe, a thin gold line on the mask.
    Round 25: matte crimson hood and robe (nothing on them), the blank mask with one broad gold band painted down it,
    the sickle one clean form, the prayer beads four big beads."""
    S = Sprite("CULT ACOLYTE (round 25, r25-folk): a matte crimson hood and robe, a blank bone-white mask with one broad "
               "gold band painted down it, a sickle in the right fist, four big prayer beads hanging from the left. " + LAY)
    sk = skin(S, "fair")
    RED = "#8E2430"
    S.group("arm-r", PR, "the sickle")
    T = frame(150, 140, -10)
    S.shape(rr(0, 4, 8, 34, 3), "#4A2E1E", T=T, shadow=0)
    hook = "M -4 20 C -10 40 -6 62 14 72 C 30 78 40 70 38 60 C 30 66 18 64 10 54 C 2 44 2 32 4 20 Z"
    S.shape(hook, BLADE_L, T=T, shadow=2, decor='<path d="M 0 30 C 2 44 10 56 24 64 L 40 64 L 40 20 L 0 20 Z" fill="#9AA2AE" opacity="0.7"/>')
    hand(S, sk, 0, -2, T=T)
    S.group("body")
    S.shape(SHOULDERS, RED, shadow=0)
    S.shape(HEAD, "#ECE6DA", shadow=5, decor='<path d="M 96 92 H 104 V 128 H 96 Z" fill="#C9A044"/>')
    S.shape(HOOD, RED, shadow=4)
    S.group("arm-l", PL, "the beads")
    for i in range(4):
        S.shape(circ(44 + i * 2, 162 + i * 7.5, 4.6), "#4A342C", shadow=0, side=False)
    hand(S, sk, 50, 148, 0)
    return save("cult-acolyte", S)


# ================================================================== CULT HIEROPHANT
@piece
def cult_hierophant():
    """Round 24: the antlers stood off behind the hood (the fault the designer named elsewhere: "Antlers not on head"),
    eight thin rays on the sun ring, a light oval on the hood. Round 25: a gold circlet on the hood with the antlers
    growing out of it (each antler one moulded form rooted on the circlet), a sun disc of six broad blunt rays as one
    gold shape, a matte hood whose gold edge is part of it."""
    S = Sprite("CULT HIEROPHANT (round 25, r25-folk): the cult's leader: a crimson robe with gold trim, a gilded mask, a gold "
               "circlet on the hood with bone-white antlers growing from it, a staff topped by a six-rayed gold sun disc in the "
               "right fist, the left fist raised. " + LAY)
    sk = skin(S, "fair")
    S.add_def(GOLDG)
    RED, GOLD, BONEC = "#8E2430", "#D9A441", "#EDE4D0"
    S.group("arm-r", PR, "the sun staff")
    T = frame(156, 62, -2)
    S.shape(rr(0, 50, 8, 110, 4), "#4A2E1E", T=T, shadow=0)
    sun = unary_union([g_circ(0, 116, 15)] + [g_cap([(0, 116), (24 * math.cos(math.radians(a)), 116 + 24 * math.sin(math.radians(a)))], 9, 6)
                                               for a in range(-90, 270, 60)])
    S.shape(fused(sun.difference(g_circ(0, 116, 6)), r=1.5), fill="url(#gGold)", T=T, shadow=2, side=False)
    hand(S, sk, 0, 62, T=T)
    S.group("body")
    robe(S, RED, GOLD, 8)
    S.shape(HEAD, fill="url(#gGold)", shadow=5, decor='<rect x="100" y="40" width="56" height="120" fill="url(#gFaceSide)"/>'
            + '<path d="M 74 112 C 80 106 90 106 95 112 C 90 115 80 115 74 112 Z M 126 112 C 120 106 110 106 105 112 C 110 115 120 115 126 112 Z" fill="#3A2410"/>')
    hood = g_path(HOOD)
    edge = hood.difference(affinity.translate(hood, 0, -7))
    S.shape(HOOD, RED, shadow=4, decor=f'<path d="{to_d(edge)}" fill="{GOLD}"/>')
    S.shape("M 58 76 C 76 64 124 64 142 76 L 140 84 C 122 72 78 72 60 84 Z", GOLD, shadow=2, side=False)
    for s_ in (-1, 1):
        ant = unary_union([g_cap([(100 + s_ * 30, 72), (100 + s_ * 44, 52), (100 + s_ * 56, 30), (100 + s_ * 60, 12)], 13, 8),
                           g_cap([(100 + s_ * 44, 52), (100 + s_ * 62, 48), (100 + s_ * 76, 40)], 9, 6),
                           g_cap([(100 + s_ * 54, 32), (100 + s_ * 70, 22), (100 + s_ * 78, 14)], 8, 5.5)])
        S.shape(fused(ant, r=2.5), BONEC, shadow=3)
    S.group("arm-l", PL, "the left fist, raised")
    hand(S, sk, 48, 146, -8)
    return save("cult-hierophant", S)


# ================================================================== PIRATE DECKHAND
@piece
def pirate_deckhand():
    """Round 24: a light oval on the rag, a fold line on the jerkin. Round 25: the rag matte, its knot and trailing ends
    one form, the stripes painted following the rag's dome; the hook one clean form."""
    S = Sprite("PIRATE DECKHAND (round 25, r25-folk): the pirate captain's crew: a red-and-cream striped head rag knotted "
               "behind (knot and trailing ends one form), stubble, a gold hoop, a tarred jerkin, a boarding hook in the right "
               "fist, a belaying pin in the left. " + LAY)
    sk = skin(S, "tan")
    RAGC, CREAM = "#B8382E", "#EDE3CC"
    S.group("back", (100, 90), "the rag's knot and ends")
    knot = unary_union([g_ell(106, 50, 10, 8), g_cap([(108, 50), (124, 40), (140, 34)], 12, 7), g_cap([(108, 52), (126, 50), (142, 52)], 11, 7)])
    S.shape(fused(knot, r=2), shade(RAGC, 0.9), shadow=0)
    S.group("arm-r", PR, "the boarding hook")
    T = frame(150, 138, -10)
    S.shape(rr(0, 18, 9, 50, 4), "#6A4A2A", T=T, shadow=0)
    hook = "M -5 40 C -6 56 -2 68 10 74 C 22 78 30 70 28 58 C 24 64 16 66 10 60 C 4 54 4 48 5 40 Z"
    S.shape(hook, "#8E949E", T=T, shadow=2, decor='<path d="M 0 46 C 2 56 8 64 18 68 L 30 68 L 30 40 L 0 40 Z" fill="#5E646E" opacity="0.6"/>')
    hand(S, sk, 0, -2, T=T)
    S.group("body")
    S.shape(SHOULDERS, "#4E5A62", shadow=0)
    face(S, sk, decor=FK.stubble("#3A2620", 0.2, 120))
    S.shape(ring(148, 124, 6, 3.4), "#E2B04A", shadow=1, side=False, rule="evenodd")
    rag = blob([(52, 100), (54, 72), (70, 52), (100, 46), (130, 52), (146, 72), (148, 100), (126, 92), (100, 90), (74, 92)], 0.85)
    stripes = "".join(f'<path d="M {x} 30 C {x + (x - 100) * 0.05} 60 {x + (x - 100) * 0.12} 80 {x + (x - 100) * 0.16} 110" stroke="{CREAM}" stroke-width="9" fill="none"/>'
                      for x in (66, 90, 114, 138))
    S.shape(rag, RAGC, shadow=4, decor=stripes)
    mouth_(S, 137, sk[3])
    S.group("arm-l", PL, "the belaying pin")
    T2 = frame(50, 146, 8)
    S.shape(blob([(-5, 0), (5, 0), (7, 30), (6, 44), (0, 48), (-6, 44), (-7, 30)], 0.7), "#9A6A3E", T=T2, shadow=0)
    hand(S, sk, 0, 2, T=T2)
    return save("pirate-deckhand", S)


# ================================================================== SEA RAIDER
@piece
def sea_raider():
    """Round 24: light ovals on the shield, the helm and the beard, rib lines scratched on the helm, braids drawn with
    little stroke ties. Round 25: the helm in the people's steel (one soft light, the ridge split light/dark), the beard
    one moulded form ending in a point with an iron ring (two braids read as legs, so they went), the shield flat paint, the axe blade split light and dark."""
    S = Sprite("SEA RAIDER (round 25, r25-folk): a conical steel helm with a nasal (the ridge split light and dark), a big "
               "blond beard ending in a point with an iron ring, a fur collar, a half-painted round shield in the left fist, a "
               "bearded axe in the right. " + LAY)
    sk = skin(S, "ruddy")
    BL = "#C8A468"
    S.group("arm-r", PR, "the bearded axe")
    T = frame(152, 132, -8)
    S.shape(rr(0, 24, 9, 76, 4), "#7A5030", T=T, shadow=0)
    ax = "M 2 44 C 14 44 26 40 34 34 C 38 46 38 64 32 76 C 24 70 14 66 4 66 Z"
    S.shape(ax, BLADE_L, T=T, shadow=2, decor='<path d="M 18 30 L 44 30 L 44 80 L 18 80 Z" fill="#8E96A4"/>')
    hand(S, sk, 0, 2, T=T, w=22, h=26)
    S.group("body")
    S.shape(SHOULDERS, "#3E5A7A", shadow=0)
    collar = blob(FK.tufts(FK.arc(100, 110, 62, 30, 150, 390, 14), 5) + [(118, 136), (100, 140), (82, 136)], 0.75)
    S.shape(collar, "#8E7A62", shadow=3)
    face(S, sk)
    beard = unary_union([g_smooth([(54, 112), (66, 128), (82, 136), (100, 138), (118, 136), (134, 128), (146, 112), (150, 132), (142, 152),
                                   (124, 162), (110, 176), (100, 180), (90, 176), (76, 162), (58, 152), (50, 132)], 8)])
    S.shape(fused(beard, r=3), BL, shadow=3, decor='<path d="M 92 168 H 108 V 174 H 92 Z" fill="#8E929A"/>')
    moustache(S, shade(BL, 0.92), 124, 1.05, 5)
    S.shape(blob([(50, 104), (52, 72), (68, 52), (100, 44), (132, 52), (148, 72), (150, 104), (126, 96), (100, 94), (74, 96)], 0.85), HSTEEL,
            shadow=5, decor=soft_hi(80, 64, 14, 9, 0.3) + ridge(100, 45, 95, 7))
    S.shape("M 50 100 C 70 90 130 90 150 100 L 150 110 C 130 100 70 100 50 110 Z", HSTEEL_RIM, shadow=2)
    S.shape(blob([(94, 106), (106, 106), (104, 124), (100, 128), (96, 124)], 0.8), HSTEEL_RIM, shadow=3)
    S.group("arm-l", PL, "the shield")
    S.shape(circ(46, 150, 32), "#EDE3CC", shadow=0, side=False, decor=f'<path d="M 46 118 A 32 32 0 0 0 46 182 Z" fill="#3E5A7A"/>'
            + f'<path d="{ring(46, 150, 32, 26)}" fill="#7A5030" fill-rule="evenodd"/>' + f'<path d="{circ(46, 150, 8)}" fill="#9AA0AA"/>')
    return save("sea-raider", S)


# ================================================================== DESERTER KNIGHT
@piece
def deserter_knight():
    """Round 24: mail as a texture of tiny rings, rust ellipses and a dent stroke on the bascinet, a light oval and a dark
    blot on the tabard, light dots on the gauntlets. Round 25: the mail hood one flat steel-grey form, the bascinet dull
    steel built like the people's helm (ridge split light/dark, one soft light), rust one painted patch following the
    dome, a matte tabard with a torn hem, plain steel gauntlets."""
    S = Sprite("DESERTER KNIGHT (round 25, r25-folk): a dull steel bascinet with one rust patch over a plain mail hood, a "
               "grizzled scarred face, a torn faded-blue tabard over steel pauldrons, a notched longsword held point-forward "
               "in both gauntlets. " + LAY)
    sk = skin(S, "fair")
    S.group("arm-r", PR, "(both gauntlets are on the sword, in arm-l)")
    S.group("body")
    S.shape(SHOULDERS, "#56708E", shadow=0, decor=f'<path d="{ell(38, 108, 22, 30)} {ell(162, 108, 22, 30)}" fill="#9AA0AA"/>')
    tab = blob([(60, 78), (140, 78), (146, 108), (140, 132), (126, 140), (118, 128), (110, 140), (90, 140), (80, 128), (62, 132), (54, 108)], 0.7)
    S.shape(tab, "#56708E", shadow=3)
    mail = "M 40 112 C 34 70 62 40 100 40 C 138 40 166 70 160 112 C 160 140 140 160 100 162 C 60 160 40 140 40 112 Z"
    S.shape(mail, "#A2A8B2", shadow=4)
    face(S, sk, d="M 100 72 C 124 72 140 90 140 112 C 140 134 124 152 100 152 C 76 152 60 134 60 112 C 60 90 76 72 100 72 Z",
         decor=FK.stubble("#6E6660", 0.3, 120) + '<path d="M 116 96 L 121 95 L 128 124 L 123 125 Z" fill="#C58A6A"/>')
    mouth_(S, 138, sk[3])
    S.shape(blob([(54, 100), (56, 70), (70, 48), (100, 30), (130, 48), (144, 70), (146, 100), (124, 92), (100, 90), (76, 92)], 0.85), "#9AA0AA",
            shadow=5, decor=soft_hi(78, 58, 14, 8, 0.25) + ridge(100, 32, 90, 7, "#DCE0E6", "#5E626A")
            + f'<path d="{to_d(g_smooth([(112, 56), (128, 54), (140, 70), (138, 86), (124, 84), (116, 70)], 8))}" fill="#9A6440" opacity="0.6"/>')
    S.shape("M 54 96 C 72 86 128 86 146 96 L 146 104 C 128 94 72 94 54 104 Z", "#6E727A", shadow=2)
    S.group("arm-l", PL, "the longsword, both gauntlets")
    T = frame(100, 134, 0)
    S.shape(rr(0, 0, 8, 30, 3), "#3A2A24", T=T, shadow=0)
    L = 50
    bl = blob([(-8, 20), (-7, 20 + L * 0.6), (-4, 20 + L * 0.9), (0, 20 + L + 6), (4, 20 + L * 0.9), (7, 20 + L * 0.6), (8, 20)], 0.5)
    S.shape(bl, BLADE_L, T=T, shadow=2, decor=f'<path d="M 0 16 L 0 {20 + L + 8} L 20 {20 + L + 8} L 20 16 Z" fill="#8E96A4"/>'
            + '<path d="M 9 44 L 3 48 L 9 52 Z M -9 64 L -3 67 L -9 70 Z" fill="#5A6070"/>')
    S.shape(rr(0, 18, 40, 7, 3), "#6E747E", T=T, shadow=0)
    for x in (-13, 13):
        S.shape(rr(x, 2, 21, 25, 8), "#8E949E", T=T, shadow=3)
    return save("deserter-knight", S)


# ================================================================== POACHER
@piece
def poacher():
    """Round 24: a light oval on the hood, a light streak on the stock, its own crossbow. Round 25: a matte hide hood with
    its fur ruff, and the Crossbowman hero's crossbow (stock, steel prod with dark tips, the bolt with its own outline)
    held the same way in both fists, so the two match."""
    S = Sprite("POACHER (round 25, r25-folk): a brown hide hood with a pale fur ruff round the face, the Crossbowman hero's "
               "heavy crossbow held forward in both fists (the bolt with its own outline). " + LAY)
    sk = skin(S, "fair")
    HOODC, FUR = "#7A5A3A", "#D8C8A8"
    S.group("arm-r", PR, "(both fists are on the crossbow, in arm-l)")
    S.group("body")
    S.shape(SHOULDERS, "#5E6A44", shadow=0)
    face(S, sk)
    mouth_(S, 137, sk[3])
    S.shape("M 44 126 C 34 80 60 40 100 40 C 140 40 166 80 156 126 C 150 104 132 92 100 92 C 68 92 50 104 44 126 Z", HOODC, shadow=4)
    ruff = FK.tufts([(44, 126), (46, 108), (58, 96), (78, 88), (100, 86), (122, 88), (142, 96), (154, 108), (156, 126)], -5)
    inner = [(148, 118), (130, 100), (100, 96), (70, 100), (52, 118)]
    S.shape(blob(ruff + inner, 0.8), FUR, shadow=3)
    S.group("arm-l", PL, "the crossbow, both fists")
    T = frame(100, 112, 0)
    S.shape(rr(0, 40, 16, 84, 6), "#B57944", T=T, shadow=0)
    S.raw(f'<path d="M -46 70 L 0 74 L 46 70" transform="{T}" fill="none" stroke="#F3EDE0" stroke-width="2.5" stroke-linejoin="round"/>')
    S.shape(blob([(-50, 66), (-30, 76), (0, 80), (30, 76), (50, 66), (52, 76), (30, 88), (0, 92), (-30, 88), (-52, 76)], 0.7),
            "#B3BAC6", T=T, shadow=3, decor='<path d="M -60 60 L -40 70 L -44 90 L -64 86 Z M 60 60 L 40 70 L 44 90 L 64 86 Z" fill="#4A4450"/>')
    inked(S, "M -2.2 64 H 2.2 V 90 H -2.2 Z", "#7A4E2C", T=T, w=3)
    inked(S, "M -6 90 L 6 90 L 0 101 Z", "#D3D8E0", T=T, w=3)
    hand(S, sk, -12, 52, T=T, w=19, h=25)
    hand(S, sk, 12, 52, T=T, w=19, h=25)
    return save("poacher", S)


# ================================================================== GOBLIN POT-HELM
@piece
def goblin_pothelm():
    """Round 24: a light oval and a dent stroke on the pot, a light streak on the nose, stroke lines in the ears.
    Round 25: the game's goblin build (its yellow-green, long pointed ears, the long nose), a matte cast-iron pot whose
    handle is part of it, the ears one flat shape each, a long spear in both fists."""
    S = Sprite("GOBLIN POT-HELM (round 25, r25-folk): the game's goblin build: yellow-green, long pointed ears out under "
               "the rim of a cooking pot worn as a helmet (cast iron, matte, its handle part of it), a long nose, a long "
               "spear held forward in both fists. " + LAY)
    sk = skin(S, "goblin")
    G = "#9AB644"
    S.group("arm-r", PR, "the spear, both fists")
    T = frame(132, 30, -4)
    S.shape(rr(0, 70, 7, 160, 3.5), "#9A6A3E", T=T, shadow=0)
    S.shape(rr(0, 122, 10, 8, 2), "#6A4A2A", T=T, shadow=0)
    S.shape(blob([(0, 126), (8, 136), (6, 150), (0, 164), (-6, 150), (-8, 136)], 0.7), BLADE_L, T=T, shadow=0,
            decor='<path d="M 0 120 V 170 H 12 V 120 Z" fill="#8E96A4"/>')
    hand(S, sk, 0, 80, T=T, w=18, h=22)
    hand(S, sk, 0, 116, T=T, w=18, h=22)
    S.group("body")
    S.shape(SHOULDERS, "#6E6A50", shadow=0)
    for s_ in (-1, 1):
        ear = g_smooth([(100 + s_ * 40, 96), (100 + s_ * 72, 94), (100 + s_ * 98, 84), (100 + s_ * 80, 108), (100 + s_ * 44, 114)], 8)
        S.shape(to_d(ear), G, shadow=0)
    face(S, sk)
    S.shape(to_d(g_cap([(100, 104), (100, 120), (100, 134)], 13, 6)), "#A6C24C", shadow=3)
    # (p25-foes polish: a wide oval dome with a dark band at its front edge read as a bowler hat.) Now plainly a
    # saucepan turned upside down: round, not oval; its rolled rim a darker ring all the way round; its flat base a
    # paler disc in the middle (what you see of an upturned pan from above); the long handle out to the back-left with
    # its hanging hole, joined to the pot by a riveted strap. Matte cast iron, no light.
    IRON, IRON_D, IRON_L = "#5E6068", "#45474E", "#6C6E76"
    pot = unary_union([g_circ(100, 80, 46), g_cap([(70, 58), (50, 42), (34, 30)], 11, 10)])
    hole = g_circ(36, 32, 3.2)
    potg = pot.buffer(2.5, 16).buffer(-2.5, 16).difference(hole)
    rim = g_circ(100, 80, 46).difference(g_circ(100, 80, 39))
    S.shape(to_d(potg), IRON, shadow=5, rule="evenodd",
            decor=f'<path d="{to_d(rim)}" fill="{IRON_D}" fill-rule="evenodd"/>'
                  f'<path d="{to_d(g_circ(100, 80, 27))}" fill="{IRON_L}"/>'
                  f'<path d="{to_d(g_circ(68, 56, 2.4))} {to_d(g_circ(60, 50, 2.4))}" fill="{IRON_D}"/>')
    S.group("arm-l", PL, "(both fists are on the spear)")
    return save("goblin-pothelm", S)


# ================================================================== ORC BERSERKER
OJAW = ("M 100 47.8 C 131 47.8 150 68.7 150 98.3 C 150 118 148 130 142 140 C 132 152 116 158 100 158 C 84 158 68 152 58 140 "
        "C 52 130 50 118 50 98.3 C 50 68.7 69 47.8 100 47.8 Z")


@piece
def orc_berserker():
    """Round 24: a plain green ball with a red band (a light oval on the shoulders, muscle strokes, braid ties as
    strokes). Round 25: the crown carries the identity, as a hero's hat does: three red claw-mark stripes of war paint
    running back over the shaved dome (following its curve), two heavy braids falling forward (one form each, a gold
    ring at the end), tusks at the mouth corners, a hand axe in each fist with the blade split light and dark."""
    S = Sprite("ORC BERSERKER (round 25, r25-folk): deep green, a shaved dome with three red claw-mark stripes of war paint "
               "running back over it, two heavy black braids falling forward over the shoulders with gold rings, tusks at "
               "the corners of the mouth, a leather strap across bare green shoulders, a hand axe in each fist. " + LAY)
    sk = skin(S, "orc")
    ORC = "#5A7E40"

    def axe(x, y, a, s_):
        T = frame(x, y, a)
        S.shape(rr(0, 24, 8, 70, 4), "#7A5030", T=T, shadow=0)
        hd = blob([(0, 44), (s_ * 10, 40), (s_ * 26, 36), (s_ * 32, 50), (s_ * 28, 66), (s_ * 10, 62), (0, 58)], 0.6)
        S.shape(hd, BLADE_L, T=T, shadow=2, decor=f'<path d="M {s_ * 18} 30 L {s_ * 40} 30 L {s_ * 40} 70 L {s_ * 18} 70 Z" fill="#8E96A4"/>')
        hand(S, sk, 0, 4, T=T, w=23, h=27)
    S.group("arm-r", PR, "a hand axe")
    axe(152, 140, -6, 1)
    S.group("body")
    S.shape(SHOULDERS, ORC, shadow=0, decor='<path d="M 44 80 L 54 78 L 160 132 L 150 138 Z" fill="#5E3C26"/>')
    for s_ in (-1, 1):
        braid = unary_union([g_cap([(100 + s_ * 44, 92), (100 + s_ * 54, 110), (100 + s_ * 58, 128), (100 + s_ * 58, 140)], 15, 11)]
                            + [g_circ(100 + s_ * x, y, 7.5) for x, y in ((50, 104), (56, 120), (58, 134))])
        S.shape(fused(braid, r=2), "#26222A", shadow=3)
        S.shape(rr(100 + s_ * 58, 146, 12, 7, 3), "#C9A050", shadow=1)
    for s_ in (-1, 1):
        S.shape(to_d(g_cap([(100 + s_ * 46, 104), (100 + s_ * 58, 98), (100 + s_ * 68, 88)], 16, 6)), ORC, shadow=0)
    paint = ""
    for x0 in (72, 96, 120):
        g = g_cap([(x0 + 4, 100), (x0 + 4 + (x0 - 96) * 0.15, 74), (100 + (x0 - 96) * 0.55, 50)], 10, 6)
        paint += f'<path d="{to_d(g)}" fill="#B8382E"/>'
    face(S, sk, d=OJAW, bald=ORC, decor=paint)
    for s_ in (-1, 1):
        S.shape(blob([(100 + s_ * 19, 136), (100 + s_ * 29, 135), (100 + s_ * 30, 146), (100 + s_ * 26, 152)], 0.7), "#F0E6CC", shadow=2, side=False)
    mouth_(S, 140, sk[3])
    S.group("arm-l", PL, "a hand axe")
    axe(48, 140, 6, -1)
    return save("orc-berserker", S)


# ================================================================== KOBOLD
@piece
def kobold():
    """Round 24: "busy" at game size (cap, candle, horns, snout all at once), a candle flame baked in, a light oval on the
    head. Round 25: fewer, bigger shapes: a rust-red reptile head that is clearly a snout (one form, long and blunt,
    nostrils at the tip), two pale horns growing from the back of the skull, a darker stripe of scales down the crown
    painted on, a leather strap, a miner's pick. No cap, no candle."""
    S = Sprite("KOBOLD (round 25, r25-folk): small; a rust-red reptile head with a long blunt snout and two pale horns "
               "growing back from the skull, a darker stripe of scales down the crown, a leather strap on the shoulders, a "
               "miner's pick in the right claw, the left claw free. " + LAY)
    # (p25-foes polish: it was the plainest of the beast-folk: a red snout on a strap with two little horns.) Now it
    # carries the kobold's own things, each a big shape: swept-back horns curling out from the back of the skull (not
    # standing up like a bull's), a thin tail straight back (its own part, for the game to swing), and a bulging loot
    # sack slung on its back, tied at the neck; the miner's pick kept. The stripe down the crown is gone (no line down
    # the middle of a head); a few darker scales painted on.
    SC, SC_D, HORN = "#C8623A", "#8E3E22", "#E8DCC0"
    SACK, SACK_D = "#B89A6A", "#8A7048"
    S.group("back", (100, 72), "the tail: straight back, for the game to swing")
    S.shape(to_d(g_cap([(100, 70), (100, 40), (100, 14), (100, 2)], 14, 5)), SC, shadow=0,
            decor=f'<path d="M 80 20 H 120 V -10 H 80 Z" fill="{SC_D}" opacity="0.55"/>')
    S.group("arm-r", PR, "the pick")
    T = frame(150, 134, -12)
    S.shape(rr(0, 20, 8, 60, 4), "#8A5A34", T=T, shadow=0)
    S.shape(to_d(g_poly([(-28, 50), (-10, 45), (10, 45), (28, 50), (10, 55), (-10, 55)]).buffer(2.5, 12)), BLADE_L, T=T, shadow=0,
            decor='<path d="M -40 50 H 40 V 70 H -40 Z" fill="#8E96A4"/>')
    S.shape(rr(0, 0, 22, 24, 8), SC, T=T, shadow=3, side=False)
    S.group("body")
    S.shape(SHOULDERS, "#6E5A44", shadow=0, decor='<path d="M 40 84 L 50 80 L 160 134 L 150 140 Z" fill="#4A3828"/>')
    # the loot sack on its back: one bulging form behind the left shoulder, its neck tied off with a cord and the
    # gathered cloth of its mouth tufted out past the tie
    sack = unary_union([g_ell(60, 64, 26, 23, -30), g_cap([(44, 48), (37, 41)], 11, 10),
                        g_circ(30, 37, 6), g_circ(36, 31, 6), g_circ(27, 45, 5.5)])   # the gathered mouth, a tuft past the tie
    S.shape(to_d(sack.buffer(1.5, 16).buffer(-1.5, 16)), SACK, shadow=3,
            decor=f'<path d="{to_d(g_cap([(46, 50), (38, 42)], 4.5).buffer(0).intersection(g_cap([(41, 45), (41, 45)], 14)))}" fill="{SACK_D}"/>')
    for s_ in (-1, 1):   # horns: from the top of the skull, swept back and a little out, tapering
        S.shape(to_d(g_cap([(100 + s_ * 19, 70), (100 + s_ * 26, 58), (100 + s_ * 30, 46), (100 + s_ * 30, 36), (100 + s_ * 27, 28)], 12, 4.5)), HORN, shadow=2)
    head = unary_union([g_ell(100, 84, 38, 34), g_smooth([(72, 96), (128, 96), (118, 130), (110, 160), (104, 174), (96, 174), (90, 160), (82, 130)], 8)])
    S.shape(fused(head, r=6), SC, shadow=5,
            decor=f'<path d="{ell(95, 166, 2.4, 3.2)} {ell(105, 166, 2.4, 3.2)}" fill="#3A1A10"/>'
            + "".join(f'<path d="{ell(x, y, 4.5, 3.5)}" fill="{SC_D}" opacity="0.45"/>' for x, y in ((80, 74), (120, 74), (86, 98), (114, 98), (100, 120))))
    S.group("arm-l", PL, "the free claw")
    S.shape(rr(52, 146, 22, 24, 8), SC, shadow=3, side=False)
    return save("kobold", S)


# ================================================================== GNOLL
@piece
def gnoll():
    """Round 24: light ovals, the ears stuck on top of the head, the shoulders a brown saddle wider than the head, small
    chain links, a light oval on the flail's stone. Round 25: the ears grow from the skull (one form with the head), the
    spots and dark muzzle painted on, the mane its own part behind, the shoulders narrower, a flail of two big links and
    a matte stone."""
    S = Sprite("GNOLL (round 25, r25-folk): a spotted sandy hyena head with a dark muzzle, round ears growing from the "
               "skull, a dark bristling mane behind (#back), a stone-headed flail in the right fist, the left claw free. " + LAY)
    SC, DK = "#C8A86A", "#3E3028"
    S.group("back", (100, 90), "the mane")
    S.shape(blob(FK.tufts([(80, 70), (76, 52), (82, 38)], 5) + [(100, 32)] + FK.tufts([(118, 38), (124, 52), (120, 70)], 5), 0.8), DK, shadow=0)
    S.group("arm-r", PR, "the flail")
    T = frame(150, 136, -10)
    S.shape(rr(0, 8, 9, 34, 4), "#7A5030", T=T, shadow=0)
    S.shape(chain([(0, 32), (2, 44)], 6, 2.6), "#8E929A", T=T, shadow=0, side=False, rule="evenodd")
    S.shape(to_d(g_smooth([(-12, 54), (8, 52), (18, 64), (16, 78), (2, 84), (-12, 76), (-16, 64)], 8)), "#8A8478", T=T, shadow=0)
    S.shape(rr(0, -2, 21, 25, 8), SC, T=T, shadow=3, side=False)
    S.group("body")
    S.shape("M 34 108 C 34 86 60 78 100 78 C 140 78 166 86 166 108 C 166 130 140 138 100 138 C 60 138 34 130 34 108 Z", "#7A5A3A", shadow=0)
    head = unary_union([g_path(FB.snout_head(70, 32, 44, 46, 118)), g_ell(62, 54, 15, 19, -20), g_ell(138, 54, 15, 19, 20)])
    spots = "".join(f'<path d="{ell(x, y, rx, ry)}" fill="#6A4E32" opacity="0.75"/>' for x, y, rx, ry in
                    ((74, 82, 6, 5), (126, 80, 5, 6), (88, 68, 4, 4), (114, 66, 5, 4), (70, 104, 5, 4), (132, 104, 4, 5)))
    S.shape(fused(head, r=4), SC, shadow=5, decor=spots
            + f'<path d="{to_d(g_ell(62, 54, 7, 11, -20))} {to_d(g_ell(138, 54, 7, 11, 20))}" fill="#5E4A3A"/>'
            + f'<path d="{blob([(88, 144), (100, 140), (112, 144), (110, 160), (100, 172), (90, 160)], 0.8)}" fill="{DK}" opacity="0.85"/>'
            + f'<path d="{blob([(94, 44), (106, 44), (104, 90), (100, 96), (96, 90)], 0.8)}" fill="{DK}" opacity="0.8"/>')
    S.shape(ell(100, 166, 6, 4.5), "#1E1814", shadow=2, side=False)
    S.group("arm-l", PL, "the free claw")
    S.shape(rr(50, 148, 21, 25, 8), SC, shadow=3, side=False)
    return save("gnoll", S)


# ================================================================== JACKAL GUARD
@piece
def jackal_guard():
    """The game's jackal, redone for quality (the designer on it: "Good overall shape and colours, bad quality"); round
    24's try had the ears stuck on, a gold stroke down the head, a light dot on the nose and a cream saddle of shoulders.
    Round 25: one moulded head whose tall ears grow out of the skull, their gold lining painted in, a broad gold band
    painted down the brow, the nemes and collar flat bands, a flat gold shield and spear head."""
    S = Sprite("JACKAL GUARD (round 25, r25-folk, the game's jackal redone): a black jackal head with a long snout and tall "
               "ears growing from the skull (gold lining painted in), a gold band down the brow, a gold-and-blue striped "
               "nemes, a broad collar in teal, gold and terracotta, a gold-headed spear in the right fist, a round gold "
               "shield in the left. " + LAY)
    SC = "#2E2A34"
    S.add_def(GOLDG)
    S.group("arm-r", PR, "the spear")
    T = frame(150, 36, -3)
    S.shape(rr(0, 72, 7, 156, 3.5), "#7A5030", T=T, shadow=0)
    S.shape(blob([(0, 130), (10, 144), (8, 160), (0, 174), (-8, 160), (-10, 144)], 0.7), fill="url(#gGold)", T=T, shadow=0, side=False,
            decor='<path d="M 0 126 V 178 H 12 V 126 Z" fill="#A8741E" opacity="0.5"/>')
    S.shape(rr(0, 106, 21, 25, 8), "#3E3A44", T=T, shadow=3, side=False)
    S.group("body")
    col = "M 30 106 C 30 86 60 78 100 78 C 140 78 170 86 170 106 C 170 126 140 136 100 136 C 60 136 30 126 30 106 Z"
    S.shape(col, "#2E8A8A", shadow=0, decor='<path d="M 30 112 C 60 128 140 128 170 112 L 170 122 C 140 138 60 138 30 122 Z" fill="#D9A441"/>'
            '<path d="M 30 124 C 60 140 140 140 170 124 L 170 134 C 140 150 60 150 30 134 Z" fill="#B85A3A"/>')
    nem = "M 62 70 C 80 56 120 56 138 70 L 156 116 C 140 110 126 108 118 112 L 100 96 L 82 112 C 74 108 60 110 44 116 Z"
    S.shape(nem, "#D9A441", shadow=3, decor="".join(
        f'<path d="M {100 + s_ * k - 3} 60 L {100 + s_ * (k * 1.9 + 8) - 3} 116 L {100 + s_ * (k * 1.9 + 8) + 3} 116 L {100 + s_ * k + 3} 60 Z" fill="#2E5A8A"/>'
        for s_ in (-1, 1) for k in (16, 30)))
    head = unary_union([g_path(FB.snout_head(74, 28, 42, 50, 118))]
                       + [g_smooth([(100 + s_ * 16, 66), (100 + s_ * 30, 14), (100 + s_ * 46, 60)], 8) for s_ in (-1, 1)])
    lining = "".join(f'<path d="{to_d(g_smooth([(100 + s_ * 24, 56), (100 + s_ * 30, 26), (100 + s_ * 38, 56)], 8))}" fill="#D9A441"/>' for s_ in (-1, 1))
    S.shape(fused(head, r=3), SC, shadow=5, decor=lining + '<path d="M 96 64 H 104 L 103 140 H 97 Z" fill="#D9A441"/>')
    S.shape(ell(100, 170, 6, 4.5), "#141218", shadow=2, side=False)
    S.group("arm-l", PL, "the shield")
    S.shape(circ(46, 152, 30), fill="url(#gGold)", shadow=0, side=False,
            decor=f'<path d="{ring(46, 152, 22, 17)}" fill="#A8741E" fill-rule="evenodd"/>' + f'<path d="{circ(46, 152, 7)}" fill="#2E8A8A"/>')
    return save("jackal-guard", S)


# ================================================================== DWARF DELVER
@piece
def dwarf_delver():
    """Round 24: the beard swallowed the face, a glowing lamp (a baked light), light ovals on the helm, the beard and the
    shoulders, stroke lines in the beard. Round 25: the helm sits higher and the beard starts at the mouth so the face
    shows (a nose, the cheeks), the beard one moulded form with one gold band (two braids read as legs, so they went), the lamp a flat brass lamp
    with a pale lens (an effect point for its light), the helm in the people's steel, matte shoulders."""
    S = Sprite("DWARF DELVER (round 25, r25-folk): wide and low, a great soot-black beard with a gold band, "
               "the face showing above it, a steel mining helm with a brass lamp on the brow (flat; an effect point for its "
               "light, data-fx), a heavy pick forward in the right fist, the left fist free. " + LAY)
    sk = skin(S, "ruddy")
    S.group("arm-r", PR, "the pick")
    T = frame(156, 132, -14)
    S.shape(rr(0, 22, 10, 64, 4), "#7A5030", T=T, shadow=0)
    S.shape(to_d(g_poly([(-34, 58), (-12, 51), (12, 51), (34, 58), (12, 63), (-12, 63)]).buffer(2.8, 12)), BLADE_L, T=T, shadow=0,
            decor='<path d="M -40 57 H 40 V 70 H -40 Z" fill="#8E96A4"/>')
    hand(S, sk, 0, 0, T=T, w=24, h=27)
    S.group("body")
    S.shape("M 12 110 C 12 82 50 74 100 74 C 150 74 188 82 188 110 C 188 136 150 144 100 144 C 50 144 12 136 12 110 Z", "#5E5E66", shadow=0)
    face(S, sk)
    beard = unary_union([g_smooth([(54, 118), (70, 132), (86, 136), (100, 134), (114, 136), (130, 132), (146, 118), (152, 140), (144, 164),
                                   (124, 182), (108, 194), (100, 198), (92, 194), (76, 182), (56, 164), (48, 140)], 8)])
    S.shape(fused(beard, r=3), "#4A3C38", shadow=3, decor='<path d="M 90 182 H 110 V 189 H 90 Z" fill="#D9A441"/>')
    moustache(S, "#4A3C38", 126, 1.1, 4)
    S.shape(ell(100, 118, 9, 7), "#D08A6A", shadow=2, side=False)
    S.shape(blob([(48, 98), (50, 68), (68, 46), (100, 38), (132, 46), (150, 68), (152, 98), (130, 88), (100, 86), (70, 88)], 0.85),
            HSTEEL, shadow=5, decor=soft_hi(78, 58, 14, 8, 0.3) + ridge(100, 39, 86, 7))
    S.shape("M 46 94 C 68 82 132 82 154 94 L 154 104 C 132 92 68 92 46 104 Z", HSTEEL_RIM, shadow=2)
    S.shape(rr(100, 90, 24, 16, 5), "#B08A3A", shadow=2, decor=f'<path d="{ell(100, 91, 7, 5.5)}" fill="#F2E4B0"/>')
    fx(S, 100, 91)
    S.group("arm-l", PL, "the free fist")
    hand(S, sk, 40, 146, 0, w=24, h=27)
    return save("dwarf-delver", S)
