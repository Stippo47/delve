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


if __name__ == "__main__":
    try:
        import folk25  # noqa: F401  (registers the humanoids too)
    except ImportError:
        pass
    names = sys.argv[1:] or list(BUILD)
    for n in names:
        print("built", BUILD[n]())
