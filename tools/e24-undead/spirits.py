"""Round 24, e24-undead: spirits (in the ghosts' build: art/enemies/ghost.svg's soft teardrop, dark eyes) and the
Bone King's court (lich, death knight, possessed armour, bone golem; the Rattler's skull where a skull shows)."""
from kit import *   # noqa

GHOST_DEFS = ('<linearGradient id="gGhost" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C4C5E3"/></linearGradient>'
              '<linearGradient id="gWraith" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#4E4C72"/><stop offset="1" stop-color="#2C2A46"/></linearGradient>'
              '<linearGradient id="gSteel" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#E6EAF0"/><stop offset="1" stop-color="#9AA2AE"/></linearGradient>'
              '<linearGradient id="gBlack" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#5A5666"/><stop offset="1" stop-color="#2E2A36"/></linearGradient>')
EYE = "#1A1030"
SHADE = '<rect x="100" y="0" width="90" height="210" fill="url(#shX)"/>'


def teardrop(front=150, back=30, w=46):
    return blob([(100, front + 4), (100 + w * 0.78, front - 14), (100 + w, front - 48), (100 + w * 0.7, front - 84),
                 (100 + w * 0.3, back + 18), (100, back), (100 - w * 0.3, back + 18), (100 - w * 0.7, front - 84),
                 (100 - w, front - 48), (100 - w * 0.78, front - 14)], 0.9)


def ragged_tail(cx=100, top=96, bottom=8, w=34, n=4):
    """A cloak's train seen from above: wide at the shoulders, tapering back to a ragged zig-zag hem."""
    pts = [(cx - w, top), (cx + w, top), (cx + w * 0.8, (top + bottom) / 2 + 10)]
    for i in range(n + 1):
        t = i / n
        x = cx + w * 0.7 - t * w * 1.4
        pts.append((x, bottom + (14 if i % 2 else 0) + abs(t - 0.5) * 18))
    pts.append((cx - w * 0.8, (top + bottom) / 2 + 10))
    return blob(pts, 0.55)


# ================================================================== WRAITH
@piece
def wraith():
    S = new("WRAITH (round 24, e24-undead): a dead lord's shade in a deep blue-black hooded cloak in the ghosts' build: the "
            "hood's round front opening on darkness with two soul-blue eye lights in it, the cloak drawn back into a long "
            "ragged train (#back, sways), wide sleeves reaching forward to bony grey hands with long fingers. Parts: #back "
            "(train), #arm-l / #arm-r (sleeves and hands), #body.")
    S.add_def(GHOST_DEFS)
    S.group("back", (100, 96), "ragged train")
    S.shape(ragged_tail(100, 100, 4, 38, 4), fill="url(#gWraith)", shadow=0,
            decor=strokes("M 86 90 C 84 66 82 44 80 24 M 114 90 C 116 66 118 44 120 24", "#22203A", 3, 0.6))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 36, 118), "sleeve and hand")
        x0 = 100 + s * 44
        S.shape(blob([(x0 - 14, 112), (x0, 104), (x0 + 14, 112), (x0 + 15, 142), (x0 + s * 4, 152), (x0 - 15, 142)], 0.85),
                fill="url(#gWraith)", shadow=0)
        T = frame(x0 + s * 2, 156, s * 6)
        for i in range(4):
            S.shape(rr(-7.5 + i * 5, 12, 3.6, 15 + (2 if i in (1, 2) else 0), 1.8), "#B8B4C8", T=T, shadow=0, side=False)
        S.shape(rr(0, 2, 18, 13, 5.5), "#B8B4C8", T=T, shadow=3, side=False)
    S.group("body")
    S.shape(teardrop(156, 54, 50), fill="url(#gWraith)", shadow=0, decor=hi(80, 86, 18, 22, 0.12))
    # the hood: the front of the teardrop, with a dark opening
    S.shape(blob([(64, 126), (76, 102), (100, 94), (124, 102), (136, 126), (128, 150), (100, 160), (72, 150)], 0.9), EYE, shadow=0,
            decor=eye_glows(y=128, xs=(88, 112), r=4.6))
    S.raw(strokes("M 62 128 C 66 100 84 90 100 90 C 116 90 134 100 138 128", "#6A6890", 3, 0.6))
    return save("wraith", S)


# ================================================================== BANSHEE
@piece
def banshee():
    S = new("BANSHEE (round 24, e24-undead): a wailing woman's ghost in the ghosts' own build and white-to-lilac colour, "
            "with the ghosts' two dark eyes drawn down in grief and a tall open wailing mouth; long silver-lilac hair parted "
            "on the crown, two locks falling by the face and the rest streaming far back (#back, sways); thin sheet arms "
            "flung forward. Parts: #back (hair), #arm-l / #arm-r, #body.")
    S.add_def(GHOST_DEFS)
    HAIR, HAIR_D = "#A8A0CC", "#6E6698"
    S.group("back", (100, 80), "hair streaming back")
    S.shape(strip([(100, 92), (88, 68), (106, 44), (90, 20), (102, -4)], 24, 0.2, 3, (0.7, 1.0)), HAIR, shadow=0,
            decor=strokes("M 100 84 C 92 62 106 40 94 12 M 88 76 C 82 58 92 42 84 24 M 112 74 C 116 56 104 40 112 22", HAIR_D, 3, 0.55))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 40, 118), "sheet arm")
        x0 = 100 + s * 46
        S.shape(blob([(x0 - 10, 116), (x0, 108), (x0 + 10, 116), (x0 + s * 10 + 8, 146), (x0 + s * 12, 158), (x0 + s * 10 - 8, 146)], 0.9),
                fill="url(#gGhost)", shadow=3)
    S.group("body")
    S.shape(teardrop(154, 58, 48), fill="url(#gGhost)", shadow=0, decor=hi(82, 84, 16, 22, 0.3))
    S.shape("M 54 104 C 52 72 70 54 100 54 C 130 54 148 72 146 104 C 146 122 144 136 138 150 C 132 132 130 106 118 92 "
            "C 112 86 104 88 100 92 C 96 88 88 86 82 92 C 70 106 68 132 62 150 C 56 136 54 122 54 104 Z", HAIR, shadow=3,
            decor=strokes("M 100 58 L 100 90", HAIR_D, 3, 0.6) + hi(80, 68, 12, 7, 0.25))
    for x, a in ((85, 14), (115, -14)):   # eyes drawn down at the outer corners
        S.raw(f'<path d="{ell(x, 116, 7.5, 10.5)}" transform="rotate({a} {x} 116)" fill="{EYE}"/>')
    S.raw(f'<path d="{ell(100, 141, 8.5, 12)}" fill="{EYE}"/><path d="{ell(100, 145, 4.5, 5)}" fill="#5A4E6E"/>')
    return save("banshee", S)


# ================================================================== LICH
@piece
def lich():
    S = new("LICH (round 24, e24-undead): a sorcerer of the Bone King's court: the Rattler's skull and jaw with soul-blue "
            "lights in the sockets and a gold circlet set with a soul gem, a tall stiff court-purple collar fanned up behind "
            "the skull with a gold edge, robed shoulders; a caged soul-gem lantern (its phylactery) held out in the left "
            "claw, the right claw raised with soul-blue flame. Parts: #back (the high collar), #arm-r (flame claw), #body, "
            "#arm-l (phylactery).")
    S.add_def(GHOST_DEFS)
    S.group("back", (100, 90), "high collar")
    collar = blob([(40, 112), (30, 78), (44, 48), (64, 30), (82, 38), (100, 22), (118, 38), (136, 30), (156, 48), (170, 78), (160, 112), (100, 96)], 0.6)
    S.shape(collar, PURPLE, shadow=0,
            decor=strokes("M 40 110 L 32 78 L 46 48 L 64 32 L 82 40 L 100 24 L 118 40 L 136 32 L 154 48 L 168 78 L 160 110", GOLD_T, 5, 0.95)
            + strokes("M 64 40 L 76 90 M 100 32 L 100 90 M 136 40 L 124 90", PURPLE_D, 3, 0.6))
    S.group("arm-r", (158, 110), "flame claw")
    bone_hand(S, 160, 142, a=-10)
    S.raw(f'<path d="{flame(160, 162, 180, 34, 11)[0]}" transform="{flame(160, 162, 180, 34, 11)[1]}" fill="{SOUL}"/>')
    S.raw(f'<circle cx="160" cy="160" r="6" fill="{SOUL_L}"/>')
    S.group("body")
    S.shape(blob([(26, 118), (36, 90), (66, 80), (100, 80), (134, 80), (164, 90), (174, 118), (160, 136), (100, 128), (40, 136)], 0.85),
            PURPLE, shadow=0, decor=hi(54, 94, 16, 8, 0.15) + strokes("M 40 132 C 70 124 130 124 160 132", GOLD_T, 4, 0.9))
    skull(S, extra=eye_glows()
          + strokes("M 56 92 C 70 80 130 80 144 92", GOLD_T, 7, 1) + strokes("M 58 90 C 72 79 128 79 142 90", "#F0D27A", 2, 0.8)
          + f'<path d="M 100 76 L 107 84 L 100 92 L 93 84 Z" fill="{SOUL}"/><path d="M 100 78 L 104 84 L 100 86 L 96 84 Z" fill="{SOUL_L}"/>')
    S.group("arm-l", (42, 110), "phylactery")
    bone_hand(S, 40, 140, a=10)
    S.shape(rr(36, 166, 22, 24, 6), GOLD_T, shadow=3,
            decor=f'<rect x="29" y="158" width="14" height="16" rx="4" fill="{SOUL}"/><rect x="31" y="160" width="6" height="8" rx="2" fill="{SOUL_L}"/>'
            + strokes("M 36 156 L 36 176 M 26 166 L 46 166", "#8A6A2A", 2.4, 1))
    S.shape(rr(36, 153, 16, 5, 2), GOLD_T, shadow=1)
    return save("lich", S)


# ================================================================== DEATH KNIGHT
@piece
def death_knight():
    S = new("DEATH KNIGHT (round 24, e24-undead): the Bone King's champion, heavier than the Skeleton Knight: a closed "
            "black iron helm over the Rattler's skull with two horns sweeping back, a T-shaped face opening where the skull's "
            "sockets burn soul-blue, spiked black pauldrons, a black greatsword held point-forward in both claws with a "
            "soul-blue rune line down the blade, a torn court-purple cape (#back). Parts: #back (cape), #arm-r (greatsword "
            "and both claws), #body.")
    S.add_def(GHOST_DEFS)
    S.group("back", (100, 96), "cape")
    S.shape(ragged_tail(100, 100, 10, 52, 5), PURPLE_D, shadow=0, decor=strokes("M 80 92 L 74 30 M 120 92 L 126 30", "#2A1A3A", 3, 0.6))
    S.group("body")
    for s in (-1, 1):
        S.shape(blob([(100 + s * 34, 92), (100 + s * 60, 90), (100 + s * 72, 108), (100 + s * 62, 130), (100 + s * 40, 130), (100 + s * 32, 112)], 0.9),
                fill="url(#gBlack)", shadow=3, decor=strokes(f"M {f(100 + s * 40)} 100 Q {f(100 + s * 60)} 98 {f(100 + s * 66)} 116", "#7A7690", 2.6, 0.6))
        S.shape(blob([(100 + s * 46, 98), (100 + s * 64, 98), (100 + s * 62, 76)], 0.5), DIRON, shadow=2)
    S.shape(SKULL, fill="url(#gBlack)", shadow=5,
            decor=hi(78, 66, 16, 10, 0.25)
            + f'<path d="M 64 102 C 74 98 126 98 136 102 L 134 120 C 124 116 110 116 108 118 L 108 140 L 92 140 L 92 118 C 90 116 76 116 66 120 Z" fill="{EYE}"/>'
            + eye_glows(y=110, xs=(80, 120), r=4.4) + strokes("M 100 52 L 100 96", "#7A7690", 2.6, 0.5)
            + "".join(f'<circle cx="{x}" cy="{y}" r="2.4" fill="#7A7690"/>' for x, y in ((62, 96), (138, 96), (60, 120), (140, 120))))
    for s in (-1, 1):   # horns sweeping back
        S.shape(taper([(100 + s * 38, 66), (100 + s * 52, 46), (100 + s * 50, 24), (100 + s * 38, 10)], 16, 4), BONE_D, shadow=3,
                decor=hi(100 + s * 46, 46, 3, 8, 0.3))
    S.group("arm-r", (100, 150), "greatsword in both claws")
    T = frame(100, 136, 0)
    S.shape(rr(0, 14, 9, 24, 3), WRAP, T=T, shadow=0)
    S.shape(rr(0, 28, 46, 9, 4), "#3A3644", T=T, shadow=3)
    S.shape(poly([(-11, 32), (11, 32), (11, 54), (0, 70), (-11, 54)]), fill="url(#gBlack)", T=T, shadow=3,
            decor=f'<rect x="-1.8" y="32" width="3.6" height="30" fill="{SOUL}"/><rect x="-0.8" y="34" width="1.6" height="24" fill="{SOUL_L}"/>')
    bone_fist(S, T, y=8, side=1, k=0.82)
    return save("death-knight", S)


# ================================================================== POSSESSED ARMOUR
@piece
def possessed_armour():
    S = new("POSSESSED ARMOUR (round 24, e24-undead): an empty suit of bright plate walking on its own: a flat-topped "
            "bucket helm with a cross-shaped eye slit glowing soul-blue from inside, broad rounded steel pauldrons with a "
            "brass edge, soul-blue light showing at the gaps of the neck, steel gauntlets; a halberd held upright in the right "
            "gauntlet, its axe-head forward. Nothing living or bony: the blue light is the whole tenant. Parts: #arm-r "
            "(halberd), #body, #arm-l (gauntlet).")
    S.add_def(GHOST_DEFS)
    BRASS = "#C9A24A"
    S.group("arm-r", (156, 110), "halberd")
    T = frame(156, 40, 0)
    S.shape(rr(0, 70, 8, 150, 3), WOODC, T=T, shadow=0)
    S.shape(blob([(4, 118), (30, 112), (36, 128), (30, 146), (4, 140)], 0.6), fill="url(#gSteel)", T=T, shadow=3,
            decor=hi(18, 122, 6, 4, 0.5))
    S.shape(poly([(-4, 140), (4, 140), (0, 160)]), fill="url(#gSteel)", T=T, shadow=2)
    S.shape(rr(0, 102, 20, 22, 7), fill="url(#gSteel)", T=T, shadow=3, decor=strokes("M -9 98 L 9 98 M -9 106 L 9 106", "#7A828E", 2, 0.8))
    S.group("body")
    S.shape(SHOULDERS, fill="url(#gSteel)", shadow=0, decor=SHADE + strokes("M 100 78 L 100 138", "#7A828E", 2.6, 0.6))
    for s in (-1, 1):
        S.shape(blob([(100 + s * 36, 90), (100 + s * 64, 88), (100 + s * 76, 108), (100 + s * 66, 132), (100 + s * 40, 130)], 0.9),
                fill="url(#gSteel)", shadow=3,
                decor=strokes(f"M {f(100 + s * 40)} 128 Q {f(100 + s * 68)} 130 {f(100 + s * 72)} 106", BRASS, 4, 0.95)
                + strokes(f"M {f(100 + s * 42)} 112 Q {f(100 + s * 60)} 116 {f(100 + s * 68)} 100", "#7A828E", 2.2, 0.7)
                + hi(100 + s * 50 - 6, 98, 8, 4, 0.5))
    for s in (-1, 1):   # the soul light showing in the gaps at the neck
        S.shape(ell(100 + s * 34, 120, 8, 10), SOUL, shadow=0, side=False, decor=f'<circle cx="{100 + s * 34}" cy="120" r="4" fill="{SOUL_L}"/>')
    HELM = blob([(100, 58), (128, 62), (140, 84), (140, 122), (130, 140), (100, 144), (70, 140), (60, 122), (60, 84), (72, 62)], 0.85)
    S.shape(HELM, fill="url(#gSteel)", shadow=4,
            decor=SHADE + hi(84, 80, 14, 10, 0.55)
            + strokes("M 100 60 L 100 112", "#7A828E", 3, 0.6) + strokes("M 62 106 C 80 100 120 100 138 106", BRASS, 4, 0.9)
            + f'<path d="M 72 116 H 128 V 124 H 104 V 136 H 96 V 124 H 72 Z" fill="{EYE}"/>'
            + f'<path d="M 75 118.5 H 125 V 121.5 H 101.5 V 133 H 98.5 V 121.5 H 75 Z" fill="{SOUL}"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r="2" fill="#7A828E"/>' for x, y in ((70, 104), (130, 104), (66, 88), (134, 88))))
    S.group("arm-l", (44, 110), "gauntlet")
    T = frame(44, 146, 8)
    S.shape(rr(0, -8, 20, 18, 5), fill="url(#gSteel)", T=T, shadow=0, decor=strokes("M -10 -6 L 10 -6", BRASS, 3, 0.9))
    for i in range(4):
        S.shape(rr(-7.5 + i * 5, 14, 4.4, 10, 2), fill="url(#gSteel)", T=T, shadow=0, side=False)
    S.shape(rr(0, 4, 22, 16, 6), fill="url(#gSteel)", T=T, shadow=3, decor=hi(-4, 0, 5, 3, 0.5))
    return save("possessed-armour", S)


# ================================================================== BONE GOLEM
@piece
def bone_golem():
    S = new("BONE GOLEM (round 24, e24-undead): a crypt's dead pressed into one body: a great rounded hump moulded of fused "
            "bone, the shapes of ribs, long bones and two small skulls showing in its surface, soul-blue light glowing in the "
            "deep cracks; a big Rattler skull for a head set low at the front; two huge fists of knuckled bone. Parts: "
            "#arm-l / #arm-r (fists), #body.")
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 64, 112), "bone fist")
        S.shape(taper([(100 + s * 64, 108), (100 + s * 72, 136), (100 + s * 64, 160)], 30, 26), fill="url(#gBone2)", over="url(#shX)", shadow=0)
        T = frame(100 + s * 62, 170, s * 6)
        for i in range(4):
            S.shape(ell(-13.5 + i * 9, 12, 5.6, 7), fill="url(#gBone)", T=T, shadow=0, side=False)
        S.shape(rr(0, 0, 38, 28, 12), fill="url(#gBone)", over="url(#shB)", T=T, shadow=3,
                decor=strokes("M -10 -10 L -4 6 M 8 -12 L 10 4", "#8E7C5A", 2.4, 0.8))
    S.group("body")
    mini = lambda x, y, k: (f'<g transform="translate({x} {y}) scale({k}) translate(-100 -100)">'
                            f'<path d="{SKULL}" fill="#D8C8A0"/>{SOCKETS}{NOSE}</g>')
    S.shape(blob([(100, 14), (146, 24), (178, 60), (184, 106), (166, 140), (130, 150), (100, 146), (70, 150), (34, 140), (16, 106),
                  (22, 60), (54, 24)], 0.95), fill="url(#gBone2)", over="url(#shX)", shadow=0,
            decor=(hi(60, 46, 22, 12, 0.3)
                   + "".join(f'<path d="M {a} C {b} {c}" fill="none" stroke="#8E7C5A" stroke-width="5" stroke-linecap="round" opacity="0.7"/>'
                             for a, b, c in (("40 70", "60 58 80 56", "96 62"), ("150 52", "160 70 164 90", "162 110"),
                                             ("120 30", "132 40 140 44", "150 46"), ("36 100", "48 112 52 124", "48 134")))
                   # soul light in the cracks
                   + strokes("M 70 40 L 84 54 L 78 70 L 92 84", SOUL, 4, 0.95) + strokes("M 128 66 L 120 82 L 132 98", SOUL, 4, 0.95)
                   + strokes("M 70 40 L 84 54 L 78 70 L 92 84 M 128 66 L 120 82 L 132 98", SOUL_L, 1.4, 1)
                   + mini(56, 92, 0.28) + mini(140, 36, 0.24) + mini(110, 52, 0.22)
                   # long bones pressed in the surface
                   + f'<path d="{band([(28, 64), (52, 40)], 5)}" fill="#E6D8B4"/><path d="{band([(150, 124), (172, 98)], 5)}" fill="#E6D8B4"/>'))
    skull(S, T=scl(0.78, 100, 120, 0, 18))
    return save("bone-golem", S)
