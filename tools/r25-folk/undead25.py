"""Round 25 art lane r25-folk: the undead foes, redone (round 24's were art/r24/e24-undead; the designer's notes are in
~/Dev/delve-wt/r25-notes/r24-e24-undead.txt and answered in docs/r25-folk.md).
python tools/r25-folk/undead25.py [name ...]   (no names = all)   -> art/r25/r25-folk/<name>.svg"""
import sys
from k25 import *          # noqa: F401,F403
from k25 import UK

BONE, BONE_D, TOOTH, SOCK = UK.BONE, UK.BONE_D, UK.TOOTH, UK.SOCK
PURPLE, PURPLE_D, GOLD_T, DIRON = UK.PURPLE, UK.PURPLE_D, UK.GOLD_T, UK.DIRON

# the bandit hero's helm (art/enemies/bandit.svg s10 and its rim s11), the approved armour of the people
BANDIT_HELM = ("M 49 100 C 41.4 94.9 44.2 76.2 46 68 C 47.8 59.8 54.4 47.1 62 42 C 69.7 36.9 89.2 32 100 32 C 110.8 32 130.3 36.9 "
               "138 42 C 145.7 47.1 152.2 59.8 154 68 C 155.8 76.2 158.7 94.9 151 100 C 143.3 105.1 114.5 104 100 104 C 85.5 104 56.6 "
               "105.1 49 100 Z")
BANDIT_RIM = ("M47 90 C60 99 80 104 100 104 C120 104 140 99 153 90 C155 96 154 103 151 107 C138 115 120 119 100 119 C80 119 62 115 49 107 "
              "C46 103 45 96 47 90 Z")


def new(comment):
    S = Sprite(comment + " " + LAY)
    S.add_def(UK.RATTLER_DEFS)
    return S


def rivets(pts, r=3, col=RIVET):
    return "".join(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{col}"/>' for x, y in pts)


# ================================================================== SKELETON KNIGHT
@piece
def skeleton_knight():
    """Designer: "Good from afar. Bad when u look close. Armour style looks different". Round 25: the armour is the
    approved people's armour (the bandit's helm: bright steel, one soft oval of light, the ridge split light and dark, a
    rim with rivets), the plume one solid lobed shape like the paladin's, plain round steel pauldrons, the heroes' blade.
    No scratches, rust streaks or rim lines."""
    S = new("SKELETON KNIGHT (round 25, r25-folk): the Rattler's own skull and jaw in the people's armour: the bandit's "
            "steel helm (one soft light, the ridge split light and dark, a rivetted rim at the brow) with a red horsehair "
            "plume behind, round steel pauldrons in place of the shoulder balls, the heroes' straight sword in the right "
            "fist, the left an open bone claw. Parts: #arm-r (sword), #body (plume, pauldrons, skull, helm), #arm-l (claw).")
    S.group("arm-r", (160, 110), "longsword")
    T = frame(166, 146, -8)
    FK.blade(S, T, 54, w=17, steel=BLADE_L, guard=(30, GOLD_T), grip=UK.WRAP, pommel=GOLD_T)
    UK.bone_fist(S, T, y=-4, side=-1)
    S.group("body")
    # the plume: one lobed fan of red hair behind the helm (the paladin's plume, in the court's red)
    plume = g_smooth([(64, 44), (66, 14), (82, -2), (100, -6), (118, -2), (134, 14), (136, 44), (100, 52)], 10)
    plume = unary_union([plume] + [g_circ(100 + dx, 2 + abs(dx) * 0.5, 15) for dx in (-26, -13, 0, 13, 26)])
    S.shape(fused(plume, r=3), "#B23A36", shadow=0)
    # pauldrons: plain round steel where the Rattler has shoulder balls
    for x in (40, 160):
        S.shape(fused(g_ell(x, 110, 20, 18)), HSTEEL, shadow=3,
                decor=soft_hi(x - 6, 103, 7, 4.5, 0.3) + f'<path d="M {x - 22} 116 C {x - 12} 126 {x + 12} 126 {x + 22} 116 L {x + 22} 132 L {x - 22} 132 Z" fill="{HSTEEL_RIM}"/>')
    UK.skull(S)
    T2 = "translate(0 -13)"
    S.shape(BANDIT_HELM, HSTEEL, T=T2, shadow=5,
            decor=soft_hi(80, 56, 20, 13, 0.35) + ridge(100, 31, 104, 10))
    S.shape(BANDIT_RIM, HSTEEL_RIM, T=T2, shadow=3,
            decor=rivets([(58, 103), (78, 110), (100, 112), (122, 110), (142, 103)]))
    S.group("arm-l", (40, 110), "open claw")
    UK.bone_hand(S, 42, 142, a=8)
    return save("skeleton-knight", S)


# ================================================================== ZOMBIE (shambler)
ZSKIN, ZSKIN_D = UK.ZSKIN, UK.ZSKIN_D
RAG, RAG_D = "#6A6478", "#4A4458"


def zombie_hand(S, x, y, a, flip=False, k=1.0):
    """No arms: an open reaching hand, palm and fingers one moulded form (round 24's were a block with four nubs)."""
    S.shape(fused(place(open_hand(spread=3.0, fl=17, fw=6.2, palm=(20, 16)), x, y, a, k, flip), r=0.8),
            fill="url(#gZHand)", shadow=3, side=False)


MOUTHS = {
    # slack: the jaw hangs open, a heavy lower lip, two teeth left in the top
    "slack": ('<path d="M 84 131 C 92 127 110 128 117 132 C 118 145 109 152 99 151 C 89 150 83 142 84 131 Z" fill="#3A2630"/>'
              '<path d="M 89 133 h 6 v 5 a 2 2 0 0 1 -2 2 h -2 a 2 2 0 0 1 -2 -2 Z" fill="#E8DEC0"/>'
              '<path d="M 105 133.5 h 5.5 v 4 a 2 2 0 0 1 -2 2 h -1.5 a 2 2 0 0 1 -2 -2 Z" fill="#E8DEC0"/>'),
    # crooked: a wide grimace pulled down at one corner, a row of uneven teeth bared on that side
    "crooked": ('<path d="M 80 132 C 92 129 108 130 121 128 C 122 136 117 143 108 145 C 98 147 86 142 80 132 Z" fill="#3A2630"/>'
                '<path d="M 94 131 L 121 128.5 C 121.4 131 120.8 133 120 135 L 96 136.5 Z" fill="#E8DEC0"/>'
                '<path d="M 101 131 L 101 136.2 M 108 130.4 L 108 135.6 M 114.5 129.6 L 114.5 135.2" stroke="#B9AE8E" stroke-width="1.8"/>'),
    # gape: a round open moan
    "gape": '<path d="M 100 128 C 109 128 113 135 113 141 C 113 148 107 152 100 152 C 93 152 87 148 87 141 C 87 135 91 128 100 128 Z" fill="#3A2630"/>'
            '<path d="M 91 146 C 96 142 104 142 109 146 C 106 150 94 150 91 146 Z" fill="#6E3C44"/>',
}


def zombie_head(S, mouth, T=""):
    hair = (f'<path d="{to_d(g_smooth([(62, 84), (66, 62), (82, 48), (100, 45), (118, 48), (134, 60), (139, 82), (131, 76), (126, 92), (118, 70), (108, 78), (100, 66), (90, 86), (82, 68), (72, 80), (66, 94)], 10))}" fill="#3C3A33"/>')
    S.shape(HEAD, fill="url(#gZFace)", T=T, shadow=5,
            decor=('<rect x="100" y="40" width="56" height="120" fill="url(#gZSide)"/>' + hair
                   + MOUTHS[mouth]))


def zombie_build(mouth="crooked", name="zombie"):
    S = new(f"ZOMBIE, shambler (round 25, r25-folk; mouth '{mouth}'): the heroes' bust gone grey-green: lank dark hair "
            "with a bald patch, sunken cheeks, no eyes; a torn dull shirt on hunched shoulders; no arms (the designer: "
            "\"No arms\"), two open hands reaching forward, each palm and its fingers one moulded form. Parts: #arm-r, "
            "#body, #arm-l.")
    S.add_def(UK.FLESH_DEFS)
    S.group("arm-r", (150, 112), "reaching hand")
    zombie_hand(S, 146, 150, -10, flip=True)
    S.group("body")
    torn = g_smooth([(28, 110), (36, 88), (66, 78), (100, 80), (134, 78), (164, 88), (172, 110), (164, 132), (150, 138),
                     (140, 132), (126, 140), (110, 134), (96, 140), (82, 134), (68, 141), (54, 134), (38, 134)], 8)
    S.shape(to_d(torn), RAG, shadow=0)
    zombie_head(S, mouth, T="translate(3 0) rotate(-7 100 100)")
    S.group("arm-l", (50, 112), "reaching hand")
    zombie_hand(S, 54, 154, 12)
    return save(name, S)


@piece
def zombie():
    return zombie_build("crooked")


@piece
def zombie_slack():
    return zombie_build("slack", "zombie-mouth-slack")


@piece
def zombie_gape():
    return zombie_build("gape", "zombie-mouth-gape")


def inked(S, d, fill, T="", w=2.6):
    """Ammo drawn with its own outline over the weapon (the designer: "arrows/ammo should be separate/ rendered with own
    outline on weapon"): an ink stroke round the shape, then its fill."""
    tr = f' transform="{T}"' if T else ""
    S.raw(f'<path d="{d}"{tr} fill="{fill}" stroke="#2B2230" stroke-width="{w}" stroke-linejoin="round"/>')


# ================================================================== SKELETON SHIELDBEARER
@piece
def skeleton_shield():
    """Designer: "Decent". Kept: the Rattler behind a kite shield with its own notched sword. Round 25 takes off what the
    lessons name: the shield's highlight oval, its crack strokes and rust blotches; the cross is painted flat in bone on a
    red field inside a plain iron rim (the paladin's shield is built the same way: rim, field, one emblem)."""
    S = new("SKELETON SHIELDBEARER (round 25, r25-folk): the Rattler, jaw and all, behind a kite shield held over its left "
            "side (an iron rim round a red field with a bone-white cross painted on), the Rattler's own notched sword low "
            "on the right. Parts: #arm-r (sword), #body, #arm-l (the shield, drawn last).")
    S.group("arm-r", (160, 110), "notched sword")
    T = frame(160, 124, -6)
    UK.sword(S, T, blade=46, w=20, grip=22)
    UK.bone_fist(S, T, y=14, side=-1)
    S.group("body")
    UK.balls(S)
    UK.skull(S)
    S.group("arm-l", (40, 110), "kite shield")
    TS = frame(64, 152, -10)
    kite = g_smooth([(-34, -30), (0, -36), (34, -30), (32, 4), (18, 28), (0, 42), (-18, 28), (-32, 4)], 10)
    S.shape(to_d(kite), "#8E8A90", T=TS, shadow=5)
    inner = kite.buffer(-6.5, 16)
    cross = unary_union([g_poly([(-4.5, -32), (4.5, -32), (4.5, 36), (-4.5, 36)]), g_poly([(-30, -10), (30, -10), (30, -1), (-30, -1)])])
    S.shape(to_d(inner), "#8E3434", T=TS, shadow=0, decor=f'<path d="{to_d(cross.intersection(inner))}" fill="#E6D8B4"/>')
    return save("skeleton-shield", S)


# ================================================================== SKELETON MAGE
@piece
def skeleton_mage():
    """Designer: "Don't like wand. Weird glow effect for hand and wand. Eyes cool". Round 25: no glow anywhere: the
    claw is open and empty with an effect point on its palm, the wand is now a long bone staff topped by a small horned
    skull (bone, nothing lit) with an effect point on it; the eyes keep their soul blue, but painted flat in the sockets
    (no halo, no white core), so they stay "cool" without glowing. The hood is matte: no light oval, no fold lines."""
    S = new("SKELETON MAGE (round 25, r25-folk): the Rattler's skull and jaw under a court-purple hood that falls over its "
            "shoulders, soul-blue painted flat in the sockets (no glow), a long bone staff in the right fist topped by a small "
            "horned skull, the left claw open (an effect point on its palm, data-fx; the staff's skull has one too). Parts: "
            "#arm-r (staff), #body (hood, skull), #arm-l (open claw).")
    S.group("arm-r", (160, 110), "bone staff")
    T = frame(164, 120, -4)
    shaft = g_cap([(0, -56), (1, -10), (-1, 30), (0, 56)], 8.5, 7.5)
    knobs = unary_union([g_ell(0, -58, 7, 6), g_ell(0, 22, 6, 5)])
    S.shape(fused(shaft, knobs, r=2), fill="url(#gBone2)", T=T, shadow=0)
    # the staff's head: a small skull with two short horns, one moulded bone form, pointing forward
    head = unary_union([g_ell(0, 68, 14, 13), g_ell(0, 80, 9, 6)])
    S.shape(fused(head, r=1.5), fill="url(#gBone)", T=T, shadow=2,
            decor=f'<path d="{ell(-5.5, 70, 4.2, 4.6)} {ell(5.5, 70, 4.2, 4.6)}" fill="{SOCK}"/><path d="M 0 75 L 2 79 L -2 79 Z" fill="{SOCK}"/>')
    UK.bone_fist(S, T, y=14, side=-1)
    fx(S, *[round(v, 1) for v in (164 - 68 * math.sin(math.radians(-4)), 120 + 68 * math.cos(math.radians(-4)))])
    S.group("body")
    robe = g_smooth([(26, 116), (34, 90), (64, 80), (100, 78), (136, 80), (166, 90), (174, 116), (160, 134), (100, 128), (40, 134)], 10)
    S.shape(to_d(robe), PURPLE, shadow=0)
    flat_eyes = ''.join(f'<path d="{ell(x, 112, 6.2, 6.6)}" fill="#7FD8F4"/>' for x in (81, 119))
    UK.skull(S, extra=flat_eyes)
    hood = ("M 50 114 C 44 70 68 40 100 40 C 132 40 156 70 150 114 C 144 100 136 92 126 90 C 116 88 106 92 100 96 "
            "C 94 92 84 88 74 90 C 64 92 56 100 50 114 Z")
    S.shape(hood, PURPLE, shadow=4)
    S.group("arm-l", (40, 110), "open claw")
    UK.bone_hand(S, 44, 140, a=10)
    fx(S, 42, 158)
    return save("skeleton-mage", S)


# ================================================================== SKELETON CROSSBOWMAN
@piece
def skeleton_crossbow():
    """Designer: "Good in theory. I like the quiver if it was done well. Placement of it is also off. Cross bow bad."
    Round 25: the crossbow is the Crossbowman hero's (stock, steel prod with dark tips, string, the bolt in the groove)
    held the same way in both bone fists, the bolt drawn with its own outline. The quiver is a proper leather quiver worn
    across the back, its mouth at the right shoulder, three fletched bolts showing (each with its own outline), not a
    stick out of the head."""
    S = new("SKELETON CROSSBOWMAN (round 25, r25-folk): the Rattler with its jaw, the Crossbowman hero's heavy crossbow "
            "held level in front in both bone fists (the bolt with its own outline), a leather quiver worn across the back "
            "with its mouth at the right shoulder, three fletched bolts in it. Parts: #back (quiver), #body, #arm-r "
            "(crossbow and both fists).")
    S.group("back", (100, 90), "quiver across the back")
    TQ = frame(150, 64, 75)
    for i, dx in enumerate((-6, 0, 6)):
        inked(S, f"M {dx - 1.6} -18 H {dx + 1.6} V 6 H {dx - 1.6} Z", "#8A5E3A", T=TQ, w=3)
        inked(S, f"M {dx} -30 L {dx + 4.5} -24 L {dx + 4.5} -14 L {dx} -18 L {dx - 4.5} -14 L {dx - 4.5} -24 Z",
              ("#E8E2D2", "#B8443E", "#E8E2D2")[i], T=TQ, w=3)
    S.shape(to_d(g_cap([(0, -2), (0, 50)], 24)), "#7A4E30", T=TQ, shadow=0,
            decor='<path d="M -14 0 H 14 V 7 H -14 Z" fill="#5A3820"/><path d="M -14 34 H 14 V 40 H -14 Z" fill="#5A3820"/>')
    S.group("body")
    UK.balls(S)
    UK.skull(S)
    S.group("arm-r", (100, 150), "crossbow in both fists")
    T = frame(100, 108, 0) + " scale(0.92)"
    S.shape(rr(0, 78, 15, 40, 6), "#B57944", T=T, shadow=0)
    S.raw(f'<path d="M -46 82 L 0 70 L 46 82" transform="{T}" fill="none" stroke="#F3EDE0" stroke-width="2.5" stroke-linejoin="round"/>')
    S.shape(blob([(-50, 78), (-30, 88), (0, 92), (30, 88), (50, 78), (52, 88), (30, 100), (0, 104), (-30, 100), (-52, 88)], 0.7),
            "#B3BAC6", T=T, shadow=3, decor='<path d="M -60 72 L -40 82 L -44 102 L -64 98 Z M 60 72 L 40 82 L 44 102 L 64 98 Z" fill="#4A4450"/>')
    inked(S, "M -2.2 70 H 2.2 V 100 H -2.2 Z", "#7A4E2C", T=T, w=3)
    inked(S, "M -6 100 L 6 100 L 0 111 Z", "#D3D8E0", T=T, w=3)
    UK.bone_fist(S, frame(84, 176, 0), y=0, side=1, k=0.8)
    UK.bone_fist(S, frame(116, 176, 0), y=0, side=-1, k=0.8)
    return save("skeleton-crossbow", S)


# ================================================================== LICH
@piece
def lich():
    """Designer: "Could be better. As a first pass not bad". Round 25 keeps the idea (the court sorcerer: circlet, a high
    fanned collar, robed shoulders, a phylactery) and takes off every glow: dark sockets, no flame in the claw (an effect
    point on it instead), a flat gem in the circlet, a phylactery that is a small gold reliquary with a blue stone.
    The collar's gold edge is part of the collar (one gold shape, the purple laid inside it), not a painted line."""
    S = new("LICH (round 25, r25-folk): the Bone King's sorcerer: the Rattler's skull and jaw with a gold circlet and a flat "
            "blue gem, a tall stiff court-purple collar fanned up behind it inside a gold edge, robed purple shoulders with a "
            "gold hem, a gold reliquary with a blue stone held out in the left claw, the right claw open (an effect point on "
            "it, data-fx). No glow. Parts: #back (collar), #arm-r (open claw), #body, #arm-l (reliquary).")
    S.group("back", (100, 90), "high collar")
    pts = [(38, 112), (30, 78), (44, 48), (64, 30), (82, 40), (100, 22), (118, 40), (136, 30), (156, 48), (170, 78), (162, 112), (100, 100)]
    outer = g_smooth(pts, 10)
    S.shape(fused(outer, r=2), GOLD_T, shadow=0)
    S.shape(to_d(outer.buffer(-6, 16)), PURPLE, shadow=0, side=True)
    S.group("arm-r", (158, 110), "open claw")
    UK.bone_hand(S, 160, 142, a=-10)
    fx(S, 160, 160)
    S.group("body")
    robe = g_smooth([(26, 118), (36, 90), (66, 80), (100, 80), (134, 80), (164, 90), (174, 118), (160, 136), (100, 128), (40, 136)], 10)
    hem = robe.difference(robe.buffer(-7, 16))
    S.shape(to_d(robe), PURPLE, shadow=0, decor=f'<path d="{to_d(hem.intersection(g_poly([(0, 116), (200, 116), (200, 200), (0, 200)])))}" fill="{GOLD_T}"/>')
    circlet = ('<path d="M 55 92 C 70 80 130 80 145 92 L 145 99 C 130 87 70 87 55 99 Z" fill="#C9A24A"/>'
               '<path d="M 100 76 L 108 85 L 100 94 L 92 85 Z" fill="#C9A24A"/><path d="M 100 79.5 L 105 85 L 100 90.5 L 95 85 Z" fill="#4FA8D8"/>')
    UK.skull(S, extra=circlet)
    S.group("arm-l", (42, 110), "reliquary")
    UK.bone_hand(S, 40, 140, a=10)
    box = unary_union([g_circ(0, 0, 13), g_cap([(0, -12), (0, -17)], 9)])
    S.shape(fused(place(box, 38, 170), r=1.5), GOLD_T, shadow=3,
            decor=f'<path d="{ell(38, 171, 7.5, 8)}" fill="#3E86B8"/><path d="M 24 171 H 52" stroke="#9A7A30" stroke-width="2.6"/>')
    return save("lich", S)


# ================================================================== DEATH KNIGHT
@piece
def death_knight():
    """Designer: "Gauntlet. Horns don't line up. Idk if I like the eye glow you've been doing. Don't like sword".
    Round 25: a closed helm of dark steel lit like the heroes' (one fill, a dark right side, one soft light) with the
    horns grown out of its sides as one moulded form, mirrored so they match; a dark T opening, nothing lit in it; real
    plate gauntlets (a cuffed fist with a knuckle plate); a greatsword in the heroes' blade style, broad and plain, with a
    heavy dark guard. Spiked pauldrons are now rounded plates."""
    S = new("DEATH KNIGHT (round 25, r25-folk): the Bone King's champion: a closed dark-steel helm, curved horns growing "
            "from its sides (one form, mirrored), a dark T opening with nothing lit, rounded dark plate pauldrons, plate gauntlets, a broad greatsword in the right gauntlet. Parts: "
            "#arm-r (greatsword), #body, #arm-l (gauntlet).")
    DK, DK_L = "#64606F", "#8A8698"
    S.group("arm-r", (160, 110), "greatsword")
    T = frame(166, 130, -10)
    FK.blade(S, T, 70, w=25, steel=BLADE_L, grip="#3A3440", pommel=DK)
    S.shape(rr(0, 6, 38, 9, 4), DK, T=T, shadow=2)
    gauntlet(S, T, DK, DK_L)
    S.group("body")
    for s_ in (-1, 1):
        S.shape(to_d(g_ell(100 + s_ * 52, 110, 24, 20)), DK, shadow=3,
                decor=f'<path d="M {100 + s_ * 52 - 26} 118 C {100 + s_ * 52 - 12} 128 {100 + s_ * 52 + 12} 128 {100 + s_ * 52 + 26} 118 L {100 + s_ * 52 + 26} 134 L {100 + s_ * 52 - 26} 134 Z" fill="{shade(DK, 0.75)}"/>')
    helm = g_smooth([(52, 96), (58, 62), (78, 44), (100, 40), (122, 44), (142, 62), (148, 96), (144, 132), (130, 152), (100, 160), (70, 152), (56, 132)], 10)
    horn = g_cap([(140, 72), (156, 62), (166, 46), (166, 28), (160, 16)], 15, 6)
    S.shape(fused(helm, sym_g(horn), r=4), DK, shadow=5,
            decor=soft_hi(80, 62, 16, 10, 0.22) + ridge(100, 42, 100, 7, DK_L, shade(DK, 0.6))
            + '<path d="M 66 104 C 80 100 120 100 134 104 L 134 114 C 120 111 110 111 105 112 L 105 142 L 95 142 L 95 112 C 90 111 80 111 66 114 Z" fill="#1E1A24"/>')
    S.group("arm-l", (40, 110), "gauntlet")
    gauntlet(S, frame(46, 146, 6), DK, DK_L)
    return save("death-knight", S)


def gauntlet(S, T, dk, dkl):
    """A plate gauntlet: a fist with a flared cuff behind it and a knuckle plate across the front, one form."""
    g = unary_union([g_poly([(-6, -8), (6, -8), (6, 8), (-6, 8)]).buffer(7.5, 16), g_poly([(-14, -20), (14, -20), (10, -8), (-10, -8)]).buffer(2, 8)])
    S.shape(fused(g, r=1.5), dk, T=T, shadow=3, decor=f'<path d="M -16 4 H 16 V 9 H -16 Z" fill="{dkl}"/><path d="M -16 -12 H 16 V -9 H -16 Z" fill="{shade(dk, 0.7)}"/>')


# ================================================================== BLOATED ZOMBIE
@piece
def zombie_bloated():
    """Designer: "Same as prev. Can't tell what's going on with blue strap". Round 25: no arms, the zombie's hands, its
    crooked mouth; the blue band is gone: the shirt is stretched over the whole swollen body and split in three rips with
    the skin bulging through, so it reads as one fat body in a too-small shirt (no boils, no highlights)."""
    S = new("BLOATED ZOMBIE (round 25, r25-folk): one huge round swollen body filling the box, the shirt stretched over it "
            "and split in three rips with grey-green skin bulging through, a small zombie head sunk into the front of "
            "it with the shambler's crooked mouth, two small open hands at its front. No arms. Parts: #arm-r, #body, #arm-l.")
    S.add_def(UK.FLESH_DEFS)
    S.group("arm-r", (150, 130), "hand")
    zombie_hand(S, 146, 168, -14, flip=True, k=0.95)
    S.group("body")
    # (p25-foes polish: the three rips were plain lens shapes cut in the shirt.) The body is one heavy swollen mass,
    # wider at the flanks than at the back, in the shambler's dull shirt stretched over all of it; the shirt has burst in
    # three real tears (uneven torn outlines, different sizes, not lenses), and the swollen skin domes up
    # through each (lit like the hands: a round soft light, so it bulges), the torn cloth's edge dark against it.
    belly = unary_union([g_ell(100, 92, 80, 70), g_ell(100, 140, 70, 32), g_ell(42, 116, 36, 38), g_ell(158, 116, 36, 38)])
    belly = belly.buffer(4, 16).buffer(-4, 16)
    tears = [  # torn outlines, uneven (each a split the swelling opened along the stretch of the cloth)
        [(46, 70), (58, 52), (72, 40), (86, 34), (98, 38), (92, 46), (100, 52), (86, 60), (76, 72), (66, 76), (60, 86), (52, 84)],
        [(150, 86), (160, 78), (170, 84), (176, 98), (172, 112), (166, 106), (160, 110), (156, 98)],
        [(118, 30), (132, 30), (140, 38), (130, 40), (122, 44), (116, 38)],
    ]
    holes = unary_union([Polygon(tp).buffer(3, 8).buffer(-2.2, 8) for tp in tears])
    holes = holes.intersection(belly.buffer(-3, 16))
    edge = holes.buffer(1.8, 8).difference(holes)
    S.add_def('<radialGradient id="gZBulge" cx="0.4" cy="0.38" r="0.7"><stop offset="0" stop-color="#B9CAA4"/><stop offset="1" stop-color="#7E9470"/></radialGradient>')
    S.shape(to_d(belly), RAG, shadow=0,
            decor=f'<path d="{to_d(edge)}" fill="{RAG_D}"/><path d="{to_d(holes)}" fill="url(#gZBulge)"/>'
                  f'<path d="{to_d(holes.intersection(affinity.translate(edge, 0, 3.5)))}" fill="#4A4458" opacity="0.35"/>')
    TH = "translate(100 128) scale(0.8) translate(-100 -100)"
    hair = f'<path d="{to_d(g_smooth([(62, 84), (66, 62), (82, 48), (100, 45), (118, 48), (134, 60), (139, 82), (131, 76), (126, 92), (118, 70), (108, 78), (100, 66), (90, 86), (82, 68), (72, 80), (66, 94)], 10))}" fill="#3C3A33"/>'
    S.shape(HEAD, fill="url(#gZFace)", T=TH, shadow=6, decor='<rect x="100" y="40" width="56" height="120" fill="url(#gZSide)"/>' + hair + MOUTHS["crooked"])
    S.group("arm-l", (50, 130), "hand")
    zombie_hand(S, 54, 172, 14, k=0.95)
    return save("zombie-bloated", S)


# ================================================================== CRAWLER
@piece
def zombie_crawler():
    """Designer: "Could be done better". Round 25: no arms; the crawler is the zombie's head and shoulders with its back
    and torn waist dragging behind it (one long form, seen from above, a ragged end where the legs were), its two hands
    planted wide ahead, fingers splayed, pulling it along. The slack mouth (hanging open with effort)."""
    S = new("ZOMBIE CRAWLER (round 25, r25-folk): legless: the zombie's head low at the front, its back and torn waist "
            "dragging behind as one long form ending in a ragged edge, two hands planted wide ahead pulling it along, the "
            "slack open mouth. No arms. Parts: #back (the dragging body, sways), #arm-r, #body, #arm-l.")
    S.add_def(UK.FLESH_DEFS)
    S.group("back", (100, 96), "dragging back and torn waist")
    back = g_smooth([(48, 100), (52, 60), (66, 30), (80, 14), (88, 22), (96, 10), (106, 20), (116, 8), (124, 22), (136, 30), (148, 60), (152, 100), (100, 108)], 8)
    S.shape(to_d(back), RAG, shadow=0, decor=f'<path d="M 96 26 C 100 50 98 80 100 100" stroke="{RAG_D}" stroke-width="4" fill="none" opacity="0.5"/>')
    S.group("arm-r", (150, 110), "hand planted ahead")
    zombie_hand(S, 168, 146, -40, flip=True)
    S.group("body")
    sh = g_smooth([(22, 116), (34, 92), (66, 84), (100, 86), (134, 84), (166, 92), (178, 116), (164, 136), (100, 132), (36, 136)], 10)
    S.shape(to_d(sh), RAG, shadow=0)
    zombie_head(S, "slack", T="translate(0 10)")
    S.group("arm-l", (50, 110), "hand planted ahead")
    zombie_hand(S, 32, 150, 40)
    return save("zombie-crawler", S)


# ================================================================== GHOUL
GHOUL, GHOUL_D = "#A49AB4", "#6E6480"


def ghoul_build(forearm=False, name="ghoul"):
    """Designer: "Could be better. Good from afar. A bunch of small problems. Let me see without arms but maybe a forearm
    leading out from hand itself". Round 25: two versions, hands only, and a hand with a short forearm growing out of it
    (one moulded form, ending a little behind the wrist, no elbow, no upper arm). The small problems fixed: one big ear
    shape a side with nothing painted inside, four big fangs instead of a row of tiny teeth, no light oval on the scalp,
    a plain brow ridge painted flat, long claws that are part of the fingers."""
    S = new(f"GHOUL (round 25, r25-folk{', forearms' if forearm else ''}): a lean grave-eater: grey-violet, a bald narrow head, "
            "long ears swept back, no eyes, a plain brow, a wide grin with four big fangs, bony shoulders, " +
            ("a clawed hand a side with a short forearm growing back out of it (no elbow, no upper arm). " if forearm else "a clawed hand a side, no arms. ")
            + "Parts: #arm-r, #body, #arm-l.")
    S.add_def('<radialGradient id="gGHand" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#BEB4CC"/><stop offset="1" stop-color="#8A7E9C"/></radialGradient>'
              '<linearGradient id="gGFace" x1="0" y1="50" x2="0.2" y2="160" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#C2B8D0"/><stop offset="1" stop-color="#968AA8"/></linearGradient>')
    S.add_def(UK.FLESH_DEFS)

    def claw(x, y, a, flip):
        g = open_hand(spread=2.2, fl=19, fw=6.4, palm=(20, 16), thumb=True)
        if forearm:
            g = unary_union([g, g_cap([(0, -4), (0, -18)], 15, 11)])
        tips = '<path d="M -20 22 Q 0 18 20 22 L 20 40 L -20 40 Z" fill="#3A3040"/>'
        S.shape(fused(place(g, x, y, a, 1.0, flip), r=0.8), fill="url(#gGHand)", shadow=3, side=False,
                decor=f'<g transform="{frame(x, y, a)}{" scale(-1 1)" if flip else ""}">{tips}</g>')
    S.group("arm-r", (150, 110), "clawed hand")
    claw(148, 166 if forearm else 156, -10, True)
    S.group("body")
    sh = g_smooth([(34, 112), (44, 88), (72, 78), (100, 82), (128, 78), (156, 88), (166, 112), (150, 128), (100, 124), (50, 128)], 10)
    S.shape(to_d(sh), GHOUL_D, shadow=0)
    for s_ in (-1, 1):
        ear = g_smooth([(100 + s_ * 36, 114), (100 + s_ * 44, 90), (100 + s_ * 60, 66), (100 + s_ * 74, 56), (100 + s_ * 68, 78), (100 + s_ * 56, 104), (100 + s_ * 46, 120)], 8)
        S.shape(to_d(ear), GHOUL, shadow=3)
    head = g_smooth([(100, 56), (128, 64), (140, 96), (134, 130), (118, 156), (100, 162), (82, 156), (66, 130), (60, 96), (72, 64)], 10)
    fangs = "".join(f'<path d="M {f(x - 4)} {f(y)} L {f(x + 4)} {f(y)} L {f(x)} {f(y + 10)} Z" fill="#F4ECDC"/>' for x, y in ((84, 134), (116, 134)))
    fangs += "".join(f'<path d="M {f(x - 3.5)} {f(y)} L {f(x + 3.5)} {f(y)} L {f(x)} {f(y - 8)} Z" fill="#F4ECDC"/>' for x, y in ((92, 150), (108, 150)))
    S.shape(to_d(head), fill="url(#gGFace)", shadow=5,
            decor='<rect x="100" y="40" width="56" height="130" fill="url(#gZSide)"/>'
            + f'<path d="M 74 130 C 86 138 114 138 126 130 C 124 146 112 154 100 154 C 88 154 76 146 74 130 Z" fill="#2E2430"/>' + fangs)
    S.group("arm-l", (50, 110), "clawed hand")
    claw(52, 166 if forearm else 156, 10, False)
    return save(name, S)


@piece
def ghoul():
    return ghoul_build(False)


@piece
def ghoul_forearm():
    return ghoul_build(True, "ghoul-forearm")


# ================================================================== MUMMY
# the game's mummy (art/enemies/mummy.svg), path for path: the trailing strips, shoulders, collar, loose end, head
MUMMY_STRIP_A = ("M 154.4 103.5 C 158.5 102.4 174 90.2 176.5 84.7 C 178.9 79.2 170.7 67.7 172.6 62.3 C 174.5 56.9 189.1 49.9 190.7 44 "
                 "C 192.3 38.1 187.3 21.1 184.8 18.2 C 182.2 15.2 172.2 18.9 171.2 21.8 C 170.3 24.8 178.9 35.2 177.3 40 C 175.7 44.8 161.2 "
                 "52.4 159.4 57.7 C 157.6 62.9 165.4 74.6 163.5 79.3 C 161.7 83.9 146.9 89.3 145.6 92.5 C 144.4 95.8 150.3 104.5 154.4 103.5 Z")
MUMMY_STRIP_B = ("M 55.1 93.7 C 53.6 91 40.1 89.4 37.6 85.9 C 35.2 82.4 38.2 71.9 36.6 67.5 C 34.9 63.2 28.3 54.2 25.4 53.5 C 22.5 52.8 14.9 "
                 "60 14.6 62.5 C 14.4 65 21.9 68.2 23.4 72.5 C 25 76.7 23 89.6 26.4 94.1 C 29.7 98.6 45 106.3 48.9 106.3 C 52.7 106.2 56.6 "
                 "96.5 55.1 93.7 Z")
MUMMY_COLLAR = ("M 60 108 C 64.8 104.3 88.7 100 100 100 C 111.3 100 135.2 104.3 140 108 C 144.8 111.7 139.7 122.3 134 126 C 128.3 129.7 "
                "109.6 134 100 134 C 90.4 134 71.7 129.7 66 126 C 60.3 122.3 55.2 111.7 60 108 Z")


@piece
def mummy():
    """Designer: "We already had base mummy art. I kinda like how the opening on this one is closed on the sides though.
    Don't like eye glow but royal clothing isn't bad". Round 25 starts from the game's mummy (its trailing strips,
    wrapped shoulders, gold collar, wrapped head and colours, path for path) and adds the two liked ideas: the dark eye
    gap closed at both ends (a slot in the wrappings, not a band right across), and the royal headcloth (blue and gold
    stripes over the crown, its flaps falling to the shoulders). Nothing lit in the gap."""
    S = new("MUMMY (round 25, r25-folk): the game's mummy (trailing strips, wrapped shoulders, gold collar, wrapped head) "
            "with a royal blue-and-gold striped headcloth over the crown, its flaps on the shoulders, and the eye gap closed "
            "at both ends: a dark slot in the wrappings with nothing in it. No arms, as the game's. Parts: #back (strips), #body.")
    LIN = "#D8D2BE"
    S.add_def('<linearGradient id="gMLin" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#E2DDCB"/><stop offset="1" stop-color="#C2B58E"/></linearGradient>'
              '<linearGradient id="gMLinS" x1="0.45" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#73663C" stop-opacity="0"/><stop offset="1" stop-color="#73663C" stop-opacity="0.42"/></linearGradient>')
    bands = lambda y0, n, dy, sl: "".join(f'<path d="M 20 {y0 + i * dy} L 180 {y0 + i * dy + sl} L 180 {y0 + i * dy + sl + 9} L 20 {y0 + i * dy + 9} Z" fill="#857A62" opacity="0.28"/>' for i in range(n))
    NAVY, GOLDS = "#3E5A8C", "#D9A944"
    S.group("back", (100, 90), "trailing strips")
    for d in (MUMMY_STRIP_A, MUMMY_STRIP_B):
        S.shape(d, fill="url(#gMLin)", over="url(#gMLinS)", shadow=0, decor=bands(4, 5, 20, 4))
    S.group("body")
    S.shape(SHOULDERS, "#B9B09A", shadow=0, decor=bands(70, 5, 18, -10))
    # the headcloth's flaps falling on the shoulders, striped (painted, following the flap)
    for s_ in (-1, 1):
        flap = g_smooth([(100 + s_ * 30, 76), (100 + s_ * 52, 90), (100 + s_ * 60, 128), (100 + s_ * 42, 136), (100 + s_ * 34, 110)], 8)
        stripes = "".join(f'<path d="M {f(100 + s_ * (28 + i * 7))} 70 L {f(100 + s_ * (34 + i * 7))} 140" stroke="{GOLDS}" stroke-width="3.6" fill="none"/>' for i in range(5))
        S.shape(to_d(flap), NAVY, shadow=3, decor=stripes)
    S.shape(MUMMY_COLLAR, "#F5B030", shadow=3, decor='<path d="M 62 116 C 80 128 120 128 138 116" stroke="#3FB3A6" stroke-width="4.5" fill="none"/>')
    slot = '<path d="M 72 113 C 84 109 116 109 128 113 C 129 117 127 121 124 122 C 110 119 90 119 76 122 C 73 121 71 117 72 113 Z" fill="#2A262E"/>'
    S.shape(HEAD, fill="url(#gMLin)", over="url(#gMLinS)", shadow=5,
            decor=bands(84, 1, 0, 8).replace('opacity="0.28"', 'opacity="0.3"') + bands(128, 3, 20, -7) + slot)
    # the headcloth over the crown: a domed cap down to the brow, a gold band at its edge, stripes running back
    cap = "M 52 98 C 48 62 72 42 100 42 C 128 42 152 62 148 98 C 132 90 116 88 100 88 C 84 88 68 90 52 98 Z"
    stripes = "".join(f'<path d="M {f(x)} 96 C {f(x + (x - 100) * 0.1)} 72 {f(100 + (x - 100) * 0.6)} 52 {f(100 + (x - 100) * 0.4)} 40" stroke="{GOLDS}" stroke-width="4.2" fill="none"/>' for x in (64, 82, 100, 118, 136))
    S.shape(cap, NAVY, shadow=4, decor=stripes)
    S.shape("M 52 98 C 68 90 84 88 100 88 C 116 88 132 90 148 98 C 148 102 147 105 146 107 C 130 99 116 97 100 97 "
            "C 84 97 70 99 54 107 C 53 104 52 102 52 98 Z", GOLDS, shadow=2, side=False)
    return save("mummy", S)


# ================================================================== GRAVEDIGGER
@piece
def gravedigger():
    """Round 24 (never reviewed): the hat's brim hid the whole figure, sleeves (no arms), a lantern with a lit pane and a
    glow dot, a highlight on the hat and a stroke on the brim. Round 25: a narrower flat-crowned hat so the grey face and
    slack mouth show under it, a coat on the shoulders, no arms: a spade held in the right fist (blade forward, like a
    weapon), a lantern in the left fist whose pane is painted a flat warm yellow (no glow; an effect point on it)."""
    S = new("GRAVEDIGGER (round 25, r25-folk): a corpse still at his trade: a battered flat-crowned hat, the grey-green face "
            "and slack mouth under it, a dark coat on thin shoulders, a spade in the right fist with its iron blade forward, "
            "a lantern hanging from the left fist (flat warm pane, an effect point, data-fx). No arms. Parts: #arm-r "
            "(spade), #body, #arm-l (lantern).")
    S.add_def(UK.FLESH_DEFS)
    COAT, HAT, CROWN = "#5E6458", "#6E5A44", "#54432F"
    S.group("arm-r", (150, 106), "spade")
    T = frame(156, 122, -8)
    S.shape(rr(0, 20, 8, 70, 3), UK.WOODC, T=T, shadow=0)
    S.shape(fused(g_smooth([(-14, 54), (14, 54), (15, 78), (0, 92), (-15, 78)], 8), g_poly([(-3, 48), (3, 48), (3, 56), (-3, 56)])), "#8E8A86", T=T, shadow=2)
    S.shape(rr(0, 0, 18, 22, 7), fill="url(#gZHand)", T=T, shadow=3, side=False)
    S.group("body")
    S.shape(SHOULDERS, COAT, shadow=0)
    S.shape(HEAD, fill="url(#gZFace)", shadow=5,
            decor='<rect x="100" y="40" width="56" height="120" fill="url(#gZSide)"/>' + MOUTHS["slack"])
    brim = g_smooth([(40, 76), (52, 46), (80, 32), (100, 30), (120, 32), (148, 46), (160, 76), (148, 102), (128, 108), (118, 100),
                     (100, 104), (82, 100), (72, 108), (52, 102)], 8)
    S.shape(to_d(brim), HAT, shadow=5)
    S.shape(rr(100, 66, 56, 46, 20), CROWN, shadow=4, decor='<path d="M 70 76 C 86 82 114 82 130 76 L 130 84 C 114 90 86 90 70 84 Z" fill="#2E241C"/>')
    S.group("arm-l", (50, 106), "lantern")
    S.shape(rr(48, 146, 18, 20, 7), fill="url(#gZHand)", shadow=3, side=False)
    lant = unary_union([g_poly([(-10, -9), (10, -9), (10, 9), (-10, 9)]).buffer(3, 8), g_cap([(-6, -13), (6, -13)], 5)])
    S.shape(fused(place(lant, 48, 172), r=1), "#3E3A3C", shadow=3,
            decor='<path d="M 41 165 H 55 V 179 H 41 Z" fill="#F2C35A"/><path d="M 48 164 V 180 M 40 172 H 56" stroke="#3E3A3C" stroke-width="2.4"/>')
    fx(S, 48, 172)
    return save("gravedigger", S)


# ================================================================== PLAGUE-BEARER
@piece
def plague_bearer():
    """Round 24 (never reviewed): green fumes baked into the art (an effect), sleeves (no arms), a highlight on the
    sackcloth, a thin bandage band with a highlight line. Round 25: no fumes (the censer carries an effect point, the
    smoke is the effect system's), no arms: the censer hangs from the right fist on a short chain, the left fist
    bandaged; the hood is matte with one broad band of dirty linen round it."""
    S = new("PLAGUE-BEARER (round 25, r25-folk): a dead pilgrim of the sickness: a deep sackcloth hood pulled forward (only "
            "a grey-green chin and dark mouth show), a broad band of dirty linen round it, a censer hanging from the right "
            "fist on a short chain (no smoke drawn: an effect point, data-fx), the left fist bandaged. No arms. Parts: "
            "#arm-r (censer), #body, #arm-l.")
    S.add_def(UK.FLESH_DEFS)
    SACK, SACK_D = "#8E7E5C", "#5E5038"
    S.group("arm-r", (150, 108), "censer")
    S.raw('<path d="M 152 158 L 154 168 L 152 176" stroke="#4E4744" stroke-width="3" fill="none" stroke-linecap="round"/>')
    cen = unary_union([g_circ(152, 190, 14), g_ell(152, 176, 9, 6)])
    S.shape(fused(cen, r=1), "#8A7A5A", shadow=3, decor='<path d="M 137 184 H 167" stroke="#5E5038" stroke-width="3.4"/><circle cx="146" cy="194" r="3" fill="#3A3226"/><circle cx="158" cy="194" r="3" fill="#3A3226"/><circle cx="152" cy="200" r="3" fill="#3A3226"/>')
    fx(S, 152, 190)
    S.shape(rr(150, 150, 19, 18, 7), fill="url(#gZHand)", shadow=3, side=False)
    S.group("body")
    S.shape(SHOULDERS, SACK, shadow=0)
    S.shape(HEAD, fill="url(#gZFace)", shadow=5,
            decor=f'<path d="M 86 140 C 92 136 108 136 114 140 C 114 148 106 152 100 152 C 94 152 86 148 86 140 Z" fill="#3A2630"/>')
    S.shape("M 46 112 C 40 66 66 40 100 40 C 134 40 160 66 154 112 C 152 126 146 136 138 142 C 136 126 128 118 116 116 "
            "C 108 115 92 115 84 116 C 72 118 64 126 62 142 C 54 136 48 126 46 112 Z", SACK, shadow=4,
            decor='<path d="M 62 142 C 64 126 72 118 84 116 C 92 115 108 115 116 116 C 128 118 136 126 138 142 '
                  'C 130 132 116 128 100 128 C 84 128 70 132 62 142 Z" fill="#2B2230" opacity="0.55"/>'
            + '<path d="M 44 94 C 70 80 130 80 156 94 L 156 106 C 130 92 70 92 44 106 Z" fill="#C9BFA0"/>')
    S.group("arm-l", (50, 108), "bandaged fist")
    S.shape(rr(52, 150, 20, 22, 7), fill="url(#gLinen)", shadow=3, side=False,
            decor='<path d="M 40 146 L 64 152 L 64 156 L 40 150 Z M 40 156 L 64 162 L 64 166 L 40 160 Z" fill="#A99C7A" opacity="0.7"/>')
    return save("plague-bearer", S)


# ================================================================== BONE GIANT
@piece
def bone_giant():
    """Round 24 (never reviewed): long arm bones hanging to the fists (no arms), highlight streaks on the bones, the
    ribcage's bars drawn as dark strokes. Round 25: a small Rattler skull sunk between a great collarbone yoke, the
    ribcage behind it one moulded bone barrel with the gaps between the ribs painted dark, no arms: two huge bone hands
    at the yoke's front, the right gripping a giant's thighbone club."""
    S = new("BONE GIANT (round 25, r25-folk): a skeleton built the other way round from the Rattlers: a small Rattler skull "
            "sunk forward between a great yoke of collarbones and shoulder blades, a ribcage barrel behind, no arms: two "
            "huge bone hands at the front of the yoke, the right gripping a giant's thighbone as a club. Parts: #back "
            "(ribcage), #arm-r (club), #body (yoke, skull), #arm-l (open hand).")
    S.group("back", (100, 80), "ribcage")
    cage = g_smooth([(56, 76), (58, 40), (76, 20), (100, 14), (124, 20), (142, 40), (144, 76), (100, 84)], 10)
    gaps = "".join(f'<path d="M 60 {y} C 72 {y + 7} 86 {y + 5} 93 {y + 1} L 93 {y + 7} C 84 {y + 10} 70 {y + 11} 60 {y + 7} Z M 140 {y} C 128 {y + 7} 114 {y + 5} 107 {y + 1} L 107 {y + 7} C 116 {y + 10} 130 {y + 11} 140 {y + 7} Z" fill="{SOCK}" opacity="0.85"/>' for y in (30, 46, 62))
    S.shape(to_d(cage), fill="url(#gBone2)", over="url(#shX)", shadow=0, decor=gaps)
    S.group("arm-r", (150, 110), "thighbone club")
    TC = frame(160, 140, -8)
    femur = unary_union([g_cap([(0, -6), (0, 54)], 13, 15), g_circ(-6, 62, 11), g_circ(7, 62, 11), g_circ(-4, -10, 8), g_circ(5, -10, 8)])
    S.shape(fused(femur, r=2), fill="url(#gBone)", over="url(#shB)", T=TC, shadow=3)
    UK.bone_fist(S, TC, y=10, side=-1, k=1.45)
    S.group("body")
    yoke = g_smooth([(14, 110), (24, 84), (62, 72), (100, 78), (138, 72), (176, 84), (186, 110), (172, 126), (136, 114), (100, 122), (64, 114), (28, 126)], 10)
    S.shape(to_d(yoke), fill="url(#gBone2)", over="url(#shX)", shadow=0)
    for x in (34, 166):
        S.shape(circ(x, 106, 17), fill="url(#gBone2)", over="url(#shX)", shadow=3)
    UK.skull(S, T=scl(0.62, 100, 120, 0, 6))
    S.group("arm-l", (40, 110), "open hand")
    UK.bone_hand(S, 40, 150, a=8, k=1.6)
    return save("bone-giant", S)


# ================================================================== BONE HOUND
@piece
def bone_hound():
    """Round 24 (never reviewed): soul-blue glowing eyes, a light streak down the ribs, a whip of tail curling into the
    box. Round 25: dark sockets with nothing lit, the ribs' gaps painted flat, the spine one painted bar, the tail its
    own part lying straight back (the game poses it), the paws one moulded bone form each."""
    S = new("BONE HOUND (round 25, r25-folk): a wolf's skeleton in the wolves' capsule build: a long canine skull with dark "
            "sockets and teeth along the snout, a ribcage barrel with dark gaps and a spine bar, a straight tail of "
            "vertebrae behind (#back, its own part), bone front paws. Parts: #back (tail), #body, #arm-l / #arm-r (paws).")
    S.group("back", (100, 62), "tail, straight back")
    tail = unary_union([g_cap([(100, 70), (100, 4)], 10, 6)] + [g_ell(100, y, 7 - i * 0.6, 4) for i, y in enumerate((60, 46, 32, 18))])
    S.shape(fused(tail, r=1), fill="url(#gBone2)", shadow=0)
    S.group("body")
    gaps = "".join(f'<path d="M 72 {y} C 82 {y + 6} 92 {y + 4} 95 {y} L 95 {y + 6} C 90 {y + 9} 80 {y + 10} 72 {y + 6} Z M 128 {y} C 118 {y + 6} 108 {y + 4} 105 {y} L 105 {y + 6} C 110 {y + 9} 120 {y + 10} 128 {y + 6} Z" fill="{SOCK}" opacity="0.85"/>' for y in (72, 88, 104))
    S.shape(rr(100, 100, 72, 92, 34), fill="url(#gBone2)", over="url(#shX)", shadow=0, decor=gaps + f'<rect x="96" y="58" width="8" height="84" rx="4" fill="{BONE_D}"/>')
    head = unary_union([g_ell(100, 140, 29, 26), g_smooth([(100, 140), (113, 146), (115, 166), (110, 186), (100, 192), (90, 186), (85, 166), (87, 146)], 8)])
    teeth = "".join(f'<path d="M {x} {y} l 3 6 l 3 -6 Z" fill="{TOOTH}"/>' for x, y in ((86, 170), (86.5, 179), (108, 170), (107.5, 179)))
    S.shape(fused(head, r=3), fill="url(#gSkull)", over="url(#shX)", shadow=4,
            decor=f'<path d="M 84 166 L 90 166 L 92 190 L 84 186 Z" fill="{SOCK}"/><path d="M 116 166 L 110 166 L 108 190 L 116 186 Z" fill="{SOCK}"/>'
            + teeth + f'<path d="{ell(100, 184, 5, 4)}" fill="{SOCK}"/>' + f'<path d="{to_d(g_ell(87, 144, 7.5, 5.5, 30))}" fill="{SOCK}"/><path d="{to_d(g_ell(113, 144, 7.5, 5.5, -30))}" fill="{SOCK}"/>')
    for gid, s_ in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s_ * 30, 130), "front paw")
        paw = unary_union([g_ell(0, 0, 12, 9)] + [g_cap([(dx, 4), (dx * 1.1, 14)], 5) for dx in (-6.5, 0, 6.5)])
        S.shape(fused(place(paw, 100 + s_ * 32, 164, -s_ * 8), r=1), fill="url(#gBone)", over="url(#shB)", shadow=3)
    return save("bone-hound", S)


# ================================================================== BONE RAT
@piece
def bone_rat():
    """Round 24 (never reviewed): soul-blue pin lights in the sockets, a curling tail. Round 25: dark sockets, the tail
    its own part lying straight back, ribs painted flat, the skull and its yellow buck teeth one form."""
    S = new("BONE RAT (round 25, r25-folk): one rat of a skeletal swarm, drawn big in the box (the game draws it small): a "
            "pointed rat skull with dark sockets and two yellowed buck teeth, a little ribcage with dark gaps, tiny bone "
            "paws, a long thin tail straight back (#back, its own part). Parts: #back (tail), #body.")
    S.group("back", (100, 62), "tail, straight back")
    S.shape(to_d(g_cap([(100, 66), (100, -6)], 11, 5)), fill="url(#gBone2)", shadow=0)
    S.group("body", T="translate(0 -10)")
    for s_ in (-1, 1):
        for yy in (88, 124):
            S.shape(to_d(g_cap([(100 + s_ * 30, yy), (100 + s_ * 40, yy + 4)], 12)), fill="url(#gBone)", shadow=0, side=False)
    gaps = "".join(f'<path d="M 74 {y} C 82 {y + 5} 92 {y + 3} 95 {y} L 95 {y + 5} C 90 {y + 8} 80 {y + 8} 74 {y + 5} Z M 126 {y} C 118 {y + 5} 108 {y + 3} 105 {y} L 105 {y + 5} C 110 {y + 8} 120 {y + 8} 126 {y + 5} Z" fill="{SOCK}" opacity="0.85"/>' for y in (90, 106))
    S.shape(ell(100, 104, 34, 36), fill="url(#gBone2)", over="url(#shX)", shadow=0, decor=gaps + f'<rect x="96" y="72" width="8" height="62" rx="4" fill="{BONE_D}"/>')
    head = unary_union([g_smooth([(100, 118), (120, 126), (122, 146), (110, 168), (100, 178), (90, 168), (78, 146), (80, 126)], 8),
                        g_poly([(94, 172), (106, 172), (106, 190), (94, 190)]).buffer(2, 8)])
    S.shape(fused(head, r=2), fill="url(#gSkull)", over="url(#shX)", shadow=4,
            decor=f'<path d="{ell(89, 142, 6.5, 8)}" fill="{SOCK}"/><path d="{ell(111, 142, 6.5, 8)}" fill="{SOCK}"/>'
            + f'<path d="M 92 178 H 108 V 196 H 92 Z" fill="#EBD58A"/><path d="M 100 178 V 196" stroke="{SOCK}" stroke-width="2"/>'
            + f'<path d="{ell(100, 168, 3.5, 2.8)}" fill="{SOCK}"/>')
    return save("bone-rat", S)


# ================================================================== BONE GOLEM
@piece
def bone_golem():
    """Round 24 (never reviewed): soul-blue glowing cracks (an effect, baked in), skulls and long bones pressed onto the
    surface like stickers, highlight streaks. Round 25: one moulded mass of fused bone whose skulls bulge out of its
    outline (they are part of the form, the outline goes round them), a few dark seams painted between the fused bones,
    following the hump, two huge bone fists, nothing lit."""
    S = new("BONE GOLEM (round 25, r25-folk): one hump of fused bone, three skulls bulging out of its edge as part of the "
            "form, dark seams between the fused bones painted on, a Rattler skull at its front, two huge bone fists. "
            "Nothing lit. Parts: #arm-r, #body, #arm-l (fists).")
    for gid, s_ in (("arm-r", 1), ("arm-l", -1)):
        if s_ == -1:
            continue
        S.group(gid, (150, 120), "fist")
        UK.bone_fist(S, frame(158, 158, -6), y=0, side=-1, k=1.6)
    S.group("body")
    hump = g_smooth([(18, 120), (22, 74), (48, 36), (100, 20), (152, 36), (178, 74), (182, 120), (160, 150), (100, 156), (40, 150)], 10)
    knobs = []
    for (x, y, a_) in ((60, 30, -40), (140, 32, 40), (22, 96, -90), (178, 92, 90), (100, 18, 0)):
        ux, uy = math.sin(math.radians(a_)), -math.cos(math.radians(a_))
        px, py = uy, -ux
        knobs += [g_circ(x + px * 7, y + py * 7, 8.5), g_circ(x - px * 7, y - py * 7, 8.5)]
    # (p25-foes polish: one beige hump with faint seams read as a lump at game size.) Now it is a cage of bone over a
    # dark hollow: the hump is its rim of fused bone (the knobs at its edge kept), inside it the dark of the body shows
    # between four pairs of thick ribs that sweep out from a spine of big vertebrae, so the light/dark of bone over
    # shadow carries it at game size. Ribs and vertebrae are moulded bone with contact shadows; nothing is lit.
    S.shape(fused(hump, *knobs, r=3), fill="url(#gBone2)", over="url(#shX)", shadow=0,
            decor=f'<path d="{to_d(hump.buffer(-11, 16).intersection(g_poly([(0, 0), (200, 0), (200, 128), (0, 128)])))}" fill="#3E3442"/>')
    ribs = []
    for y0, w in ((38, 46), (58, 62), (78, 68), (98, 66)):
        for s_ in (-1, 1):
            ribs.append(g_cap([(100 + s_ * 6, y0), (100 + s_ * w * 0.55, y0 - 3), (100 + s_ * w * 0.9, y0 + 6), (100 + s_ * w, y0 + 18)], 9, 6.5))
    S.shape(to_d(unary_union(ribs).intersection(hump.buffer(-4, 16))), fill="url(#gBone)", over="url(#shB)", shadow=3)
    spine = unary_union([g_ell(100, y, 9 - (y - 28) * 0.012, 6.5) for y in range(28, 122, 12)])
    S.shape(to_d(spine), fill="url(#gBone)", over="url(#shB)", shadow=3)
    UK.skull(S, T=scl(0.78, 100, 120, 0, 12))
    S.group("arm-l", (50, 120), "fist")
    UK.bone_fist(S, frame(42, 158, 6), y=0, side=1, k=1.6)
    return save("bone-golem", S)


# ================================================================== POSSESSED ARMOUR
@piece
def possessed_armour():
    """Round 24 (never reviewed): a soul-blue glowing T slit, a rounded helm that read as a robot, highlight streaks
    and a brass band with a shine line. Round 25: the people's armour standing empty: a closed steel bucket helm built
    like the bandit's (one soft light, the ridge split light and dark, a rivetted brow band), a dark visor slit with
    nothing in it, round steel pauldrons, steel gauntlets, a halberd in the right gauntlet."""
    S = new("POSSESSED ARMOUR (round 25, r25-folk): empty steel plate walking: a closed bucket helm (one soft light, the "
            "ridge split light and dark, a rivetted brow band) with a dark visor slit, nothing in it, round steel pauldrons, "
            "steel gauntlets, a halberd in the right gauntlet. Parts: #arm-r (halberd), #body, #arm-l (gauntlet).")
    S.group("arm-r", (160, 110), "halberd")
    T = frame(160, 112, -4)
    S.shape(rr(0, 6, 8, 116, 3), "#7A5434", T=T, shadow=0)
    head = unary_union([g_smooth([(2, 54), (24, 50), (28, 64), (24, 80), (2, 76)], 8), g_poly([(-4, 52), (-14, 58), (-4, 64)]).buffer(1.5, 8),
                        g_poly([(-3, 76), (3, 76), (0, 96)]).buffer(1.5, 8)])
    S.shape(fused(head, r=1), BLADE_L, T=T, shadow=2, decor='<path d="M 2 40 H 40 V 100 H 2 Z" fill="#8E96A4" opacity="0.55"/>')
    gauntlet(S, frame(160, 140, -4), HSTEEL, RIVET)
    S.group("body")
    S.shape(SHOULDERS, "#6E7482", shadow=0)
    for x in (40, 160):
        S.shape(to_d(g_ell(x, 110, 22, 19)), HSTEEL, shadow=3,
                decor=soft_hi(x - 7, 102, 7, 4.5, 0.3) + f'<path d="M {x - 24} 117 C {x - 12} 127 {x + 12} 127 {x + 24} 117 L {x + 24} 134 L {x - 24} 134 Z" fill="{HSTEEL_RIM}"/>')
    helm = g_smooth([(54, 96), (58, 64), (76, 46), (100, 40), (124, 46), (142, 64), (146, 96), (142, 130), (126, 150), (100, 156), (74, 150), (58, 130)], 10)
    S.shape(to_d(helm), HSTEEL, shadow=5,
            decor=soft_hi(80, 62, 16, 10, 0.35) + ridge(100, 41, 98, 8)
            + f'<path d="M 54 92 C 70 100 130 100 146 92 L 146 106 C 130 114 70 114 54 106 Z" fill="{HSTEEL_RIM}"/>'
            + rivets([(64, 100), (82, 105), (118, 105), (136, 100)])
            + '<path d="M 68 120 C 84 116 116 116 132 120 L 131 128 C 116 125 84 125 69 128 Z" fill="#1E1A24"/>')
    S.group("arm-l", (40, 110), "gauntlet")
    gauntlet(S, frame(46, 146, 6), HSTEEL, RIVET)
    return save("possessed-armour", S)


# ================================================================== WRAITH
@piece
def wraith():
    """Designer: spirits "REDO, none of them". Round 24's wraith was a black void hood with two soul-blue lights. Round
    25 builds it in the game's ghost language (a soft teardrop seen from above, the head at the front, eyes as dark
    holes, no glow): a ragged slate cloak whose torn tail trails back as its own part, a deep hood with a pale bony face
    in it (two dark eye holes, a thin dark mouth), two pale bony hands at the front. No arms."""
    S = new("WRAITH (round 25, r25-folk): a cloaked spectre in the ghost's teardrop build: a ragged slate-blue cloak whose "
            "torn tail trails back (#back, its own part, sways), a deep hood with a pale bony face inside it (dark eye "
            "holes, a thin dark mouth, nothing lit), two pale bony hands in front. No arms. Parts: #back (tail), #arm-r, "
            "#body, #arm-l.")
    # (p25-foes polish: it read cute: a round pale mask with two round eyes and a little frown, and mitten hands.) Now
    # it is gaunt: the hood is taller and peaked, its cloak and train end in long torn points; inside the hood's dark the
    # face is a narrow skull with its brow in the hood's shadow, deep slanted sockets and a nose hole; the hands are long
    # bony fingers, reaching. Still nothing lit.
    CL, CL_D, FACE = "#454B66", "#2E3348", "#CDD0DB"
    S.group("back", (100, 86), "the cloak's torn train")
    tail = g_smooth([(60, 96), (66, 64), (74, 36), (76, 4), (88, 30), (96, -2), (104, 26), (114, 0), (120, 30), (130, 8), (134, 50), (140, 96), (100, 104)], 4)
    S.shape(to_d(tail), CL_D, shadow=0)
    hand = open_hand(spread=1.3, fl=23, fw=4.3, palm=(16, 13))
    S.group("arm-r", (146, 120), "bony hand, long fingers")
    S.shape(fused(place(hand, 150, 152, -14, 1.0, True), r=0.6), FACE, shadow=3, side=False)
    S.group("body")
    cloak = g_smooth([(24, 128), (34, 92), (60, 76), (100, 70), (140, 76), (166, 92), (176, 128), (160, 138), (150, 126), (138, 146), (124, 130),
                      (112, 148), (100, 132), (88, 148), (76, 130), (62, 146), (50, 126), (40, 138)], 4)
    S.shape(to_d(cloak), CL, shadow=0)
    hood = g_smooth([(54, 122), (54, 84), (68, 54), (90, 36), (100, 24), (110, 36), (132, 54), (146, 84), (146, 122), (132, 150), (100, 162), (68, 150)], 8)
    opening = g_smooth([(70, 122), (74, 98), (100, 86), (126, 98), (130, 122), (122, 148), (100, 158), (78, 148)], 10)
    S.shape(to_d(hood), CL, shadow=5, decor=f'<path d="{to_d(opening)}" fill="#1C1A24"/>')
    face = g_smooth([(84, 112), (90, 102), (100, 99), (110, 102), (116, 112), (115, 128), (109, 144), (100, 154), (91, 144), (85, 128)], 10)
    brow = g_smooth([(70, 104), (100, 92), (130, 104), (130, 117), (110, 111), (100, 113), (90, 111), (70, 117)], 6)
    S.shape(to_d(face), FACE, shadow=4,
            decor=f'<path d="{to_d(brow)}" fill="#1C1A24" opacity="0.85"/>'
                  '<path d="M 86 116 L 98 121 L 97 128 L 88 126 Z M 114 116 L 102 121 L 103 128 L 112 126 Z" fill="#1C1A24"/>'
                  '<path d="M 100 131 L 103 138 L 97 138 Z" fill="#1C1A24"/>')
    S.group("arm-l", (54, 120), "bony hand, long fingers")
    S.shape(fused(place(hand, 50, 152, 14), r=0.6), FACE, shadow=3, side=False)
    return save("wraith", S)


# ================================================================== BANSHEE
@piece
def banshee():
    """Designer: spirits "REDO, none of them". Round 24's banshee read as a hooded tooth. Round 25: the game's ghost
    (its pale teardrop sheet, its dark eye holes) as a wailing woman: a long mass of dark hair streaming back as its own
    part, a pale face with two grieving dark eyes and a long open wailing mouth, two small ghost hands at her cheeks.
    No glow."""
    S = new("BANSHEE (round 25, r25-folk): the game's ghost as a wailing woman: a pale lavender sheet-body, a long mass "
            "of dark blue-grey hair streaming back (#back, its own part, sways), a pale face with two dark grieving eyes "
            "and a long open wailing mouth, two small ghost hands held to her cheeks. Nothing lit. Parts: #back (hair), "
            "#arm-r, #body, #arm-l.")
    S.add_def('<linearGradient id="gGhost" x1="60" y1="20" x2="150" y2="160" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/>'
              '<stop offset="0.55" stop-color="#E8E8F6"/><stop offset="1" stop-color="#CBCDEA"/></linearGradient>')
    HAIR, HAIR_D = "#4A5070", "#363B56"
    S.group("back", (100, 80), "hair streaming back")
    hair = g_smooth([(56, 104), (54, 70), (64, 40), (74, 16), (86, 2), (92, 20), (100, 0), (108, 20), (116, 4), (126, 18), (136, 40), (146, 70), (144, 104), (100, 96)], 8)
    S.shape(to_d(hair), HAIR, shadow=0,
            decor=f'<path d="M 84 90 C 80 60 82 34 88 12 M 116 90 C 120 60 118 34 112 12" stroke="{HAIR_D}" stroke-width="5" fill="none" opacity="0.6"/>')
    for gid, s_ in (("arm-r", 1), ("arm-l", -1)):
        S.group(gid, (100 + s_ * 40, 120), "ghost hand at the cheek")
        hand = g_smooth([(0, -12), (9, -6), (10, 8), (4, 14), (-4, 14), (-10, 8), (-9, -6)], 8)
        S.shape(to_d(place(hand, 100 + s_ * 46, 140, s_ * -20)), fill="url(#gGhost)", shadow=3, side=False)
        if s_ == 1:
            S.group("body")
            body = g_smooth([(100, 164), (70, 156), (56, 132), (54, 104), (62, 78), (78, 62), (100, 56), (122, 62), (138, 78), (146, 104), (144, 132), (130, 156)], 10)
            S.shape(to_d(body), fill="url(#gGhost)", shadow=0, decor='<rect x="100" y="40" width="60" height="140" fill="#1A1030" opacity="0.08"/>')
            locks = unary_union([g_smooth([(58, 112), (60, 80), (76, 62), (100, 58), (124, 62), (140, 80), (142, 112), (130, 100), (124, 84), (112, 78), (100, 86), (88, 78), (76, 84), (70, 100)], 8)])
            S.shape(to_d(locks), HAIR, shadow=4)
            S.raw(f'<path d="{ell(86, 116, 7, 8)} {ell(114, 116, 7, 8)}" fill="#2A2238"/>'
                  '<path d="M 100 128 C 107 128 110 134 110 142 C 110 152 106 158 100 158 C 94 158 90 152 90 142 C 90 134 93 128 100 128 Z" fill="#2A2238"/>')
    return save("banshee", S)


if __name__ == "__main__":
    try:
        import folk25  # noqa: F401  (registers the humanoids too)
    except ImportError:
        pass
    names = sys.argv[1:] or list(BUILD)
    for n in names:
        print("built", BUILD[n]())
