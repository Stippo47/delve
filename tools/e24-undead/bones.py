"""Round 24, e24-undead: the skeleton variants and bone beasts (the Rattler's own parts from kit.py)."""
from kit import *   # noqa


# ================================================================== SKELETON SHIELDBEARER
@piece
def skeleton_shield():
    S = new("SKELETON SHIELDBEARER (round 24, e24-undead): the Rattler, jaw and all, behind a tall wooden tower shield held "
            "in front of its left side (iron rim, planks, a rusty boss, one plank split), the Rattler's short notched sword "
            "low on the right. Parts: #arm-r (sword), #body (skull, shoulder balls), #arm-l (the shield, drawn last so it "
            "covers the jaw's corner).")
    S.group("arm-r", (160, 110), "notched sword")
    T = frame(160, 124, -6)
    sword(S, T, blade=46, w=20, grip=22)
    bone_fist(S, T, y=14, side=-1)
    S.group("body")
    balls(S)
    skull(S)
    S.group("arm-l", (40, 110), "kite shield")
    TS = frame(66, 154, -10)
    kite = blob([(-34, -30), (0, -36), (34, -30), (32, 4), (18, 28), (0, 40), (-18, 28), (-32, 4)], 0.7)
    inner = blob([(-27, -24), (0, -29), (27, -24), (25, 3), (14, 22), (0, 32), (-14, 22), (-25, 3)], 0.7)
    S.shape(kite, IRON, T=TS, shadow=5, decor=hi(-16, -22, 12, 5, 0.3))
    S.shape(inner, "#7A3A3A", T=TS, shadow=0,
            decor=f'<path d="M -4 -29 H 4 V 32 H -4 Z" fill="{BONE_D}"/><path d="M -25 -8 H 25 V 0 H -25 Z" fill="{BONE_D}"/>'
            + hi(-12, -14, 10, 8, 0.15) + strokes("M 14 -26 L 18 -10 L 12 0", "#3E1E22", 2.4, 0.8)
            + rust([(-18, 12, 5, 3, RUST), (16, -18, 4, 3, RUST_D)]))
    return save("skeleton-shield", S)


# ================================================================== SKELETON MAGE
@piece
def skeleton_mage():
    S = new("SKELETON MAGE (round 24, e24-undead): the Rattler's skull under a ragged court-purple hood that falls over its "
            "shoulders (the Bone King's colours), soul-blue lights in its sockets, a crooked bone staff in the right hand "
            "topped by a little skull in a soul-blue flame, a soul-blue spark cupped in the open left claw. Parts: #back (the "
            "hood's ragged tail), #arm-r (staff), #body, #arm-l (claw with spark).")
    S.group("back", (100, 80), "hood tail")
    S.shape(strip([(100, 84), (96, 60), (104, 38), (98, 18)], 26, 0.1, 2, (0.7, 1.0)), PURPLE_D, shadow=0)
    S.group("arm-r", (160, 110), "bone staff")
    T = frame(160, 112, -4)
    S.shape(taper([(0, -40), (2, 0), (-2, 40), (1, 78)], 10, 8), fill="url(#gBone2)", T=T, shadow=0,
            decor=strokes("M -3 -10 L 3 -6 M -3 30 L 3 34", BONE_D, 2, 0.8))
    S.shape(circ(1, 88, 20), fill="url(#gGlow)", T=T, shadow=0, side=False)
    S.shape(blob([(-9, 76), (0, 70), (9, 76), (10, 86), (5, 92), (-5, 92), (-10, 86)], 0.9), fill="url(#gSkull)", T=T, shadow=2,
            decor=f'<circle cx="-4" cy="82" r="2.6" fill="{SOCK}"/><circle cx="4" cy="82" r="2.6" fill="{SOCK}"/>')
    bone_fist(S, T, y=26, side=-1)
    S.group("body")
    S.shape(blob([(26, 118), (34, 92), (64, 80), (100, 78), (136, 80), (166, 92), (174, 118), (162, 134), (140, 126), (124, 132),
                  (100, 124), (76, 132), (60, 126), (38, 134)], 0.85), PURPLE, shadow=0,
            decor=hi(54, 96, 16, 8, 0.14) + strokes("M 48 100 C 52 112 54 122 50 130 M 152 100 C 148 112 146 122 150 130", PURPLE_D, 3, 0.6))
    skull(S, extra=eye_glows())
    S.shape("M 50 112 C 44 70 68 40 100 40 C 132 40 156 70 150 112 C 144 100 136 92 126 90 C 116 88 106 92 100 96 "
            "C 94 92 84 88 74 90 C 64 92 56 100 50 112 Z", PURPLE, shadow=4,
            decor=hi(78, 58, 16, 9, 0.2) + strokes("M 100 44 L 100 92", PURPLE_D, 2.6, 0.45)
            + strokes("M 56 104 C 66 94 78 90 92 94 M 144 104 C 134 94 122 90 108 94", PURPLE_D, 2.4, 0.6))
    S.group("arm-l", (40, 110), "claw with spark")
    bone_hand(S, 44, 140, a=10)
    S.raw(glow(40, 158, 14) + f'<circle cx="40" cy="158" r="5" fill="{SOUL_L}"/>')
    return save("skeleton-mage", S)


# ================================================================== SKELETON CROSSBOW
@piece
def skeleton_crossbow():
    S = new("SKELETON CROSSBOWMAN (round 24, e24-undead): the Rattler with its jaw, holding a heavy wooden crossbow level in "
            "front of it in both claws (the Bone Archer has a bow and no jaw; this one sits behind a stock), a quiver of "
            "bolts slung across its back. Parts: #back (quiver), #body (skull, shoulder balls), #arm-r (the crossbow and "
            "both claws).")
    S.group("back", (100, 80), "quiver")
    TQ = frame(70, 70, 140)
    for dx in (-7, 0, 7):
        S.shape(rr(dx, 44, 4, 22, 2), "#7A5A3A", T=TQ, shadow=0)
        S.shape(poly([(dx - 5, 52), (dx + 5, 52), (dx, 60)]), "#D8D4CC", T=TQ, shadow=0)
    S.shape(rr(0, 18, 26, 48, 9), WOODC, T=TQ, shadow=0, decor=strokes("M -13 6 L 13 6 M -13 34 L 13 34", WRAP, 3, 0.9))
    S.group("body")
    balls(S)
    skull(S)
    S.group("arm-r", (100, 150), "crossbow in both claws")
    S.shape(rr(100, 178, 16, 40, 5), WOODC, shadow=4, decor=hi(96, 168, 3, 12, 0.3))
    S.shape(taper([(46, 182), (70, 193), (100, 196), (130, 193), (154, 182)], 10, 10), IRON, shadow=3,
            decor=strokes("M 52 184 L 100 194 L 148 184", "#C4BDB4", 2, 0.5) + rust([(62, 188, 4, 2.5, RUST)]))
    S.raw(strokes("M 48 183 L 100 172 L 152 183", "#E8DEC6", 1.8, 0.9))
    S.shape(rr(100, 194, 5, 12, 2), "#7A5A3A", shadow=1)
    S.shape(poly([(95, 198), (105, 198), (100, 206)]), "#D8D4CC", shadow=1)
    bone_fist(S, frame(87, 176, 0), y=0, side=1, k=0.78)
    bone_fist(S, frame(113, 176, 0), y=0, side=-1, k=0.78)
    return save("skeleton-crossbow", S)


# ================================================================== BONE GIANT
@piece
def bone_giant():
    S = new("BONE GIANT (round 24, e24-undead): a skeleton built the other way round from the Rattlers: a small Rattler "
            "skull sunk forward between a great yoke of collarbones and shoulder blades, a spine of knuckled vertebrae "
            "running back, long heavy arm bones hanging forward to huge bone fists; the right drags a giant's thighbone as a "
            "club. Parts: #back (spine), #arm-r (club arm), #arm-l (fist arm), #body (the yoke and skull).")
    S.group("back", (100, 80), "ribcage and spine")
    S.shape(rr(100, 58, 104, 76, 38), fill="url(#gBone2)", over="url(#shX)", shadow=0,
            decor="".join(f'<path d="M 56 {y} C 70 {y + 7} 86 {y + 5} 93 {y} M 107 {y} C 114 {y + 5} 130 {y + 7} 144 {y}" '
                          f'fill="none" stroke="{SOCK}" stroke-width="6.5" stroke-linecap="round" opacity="0.9"/>' for y in (36, 52, 68))
            + f'<rect x="94" y="18" width="12" height="70" rx="6" fill="{BONE}"/>' + hi(70, 36, 10, 14, 0.25))
    for gid, s in (("arm-r", 1), ("arm-l", -1)):
        S.group(gid, (100 + s * 66, 100), "long arm")
        sx = 100 + s * 66
        S.shape(taper([(sx, 100), (sx + s * 10, 130), (sx + s * 4, 160)], 18, 14), fill="url(#gBone2)", over="url(#shB)", shadow=0)
        if s > 0:
            TC = frame(sx + 6, 140, -6)
            S.shape(blob([(-10, 0), (0, -6), (10, 0), (7, 20), (8, 52), (14, 62), (10, 74), (0, 70), (-10, 74), (-14, 62), (-8, 52), (-7, 20)], 0.8),
                    fill="url(#gBone)", over="url(#shB)", T=TC, shadow=3, decor=hi(-3, 30, 2.5, 16, 0.4))
            bone_fist(S, TC, y=16, side=-1, k=1.5)
        else:
            bone_hand(S, sx - 4, 168, a=6, k=1.6)
    S.group("body")
    S.shape(blob([(16, 108), (26, 82), (62, 70), (100, 76), (138, 70), (174, 82), (184, 108), (170, 124), (136, 112), (100, 120),
                  (64, 112), (30, 124)], 0.85), fill="url(#gBone2)", over="url(#shX)", shadow=0,
            decor=f'<path d="{blob([(44, 84), (74, 78), (76, 96), (50, 104)], 0.7)}" fill="#8E7C5A" opacity="0.45"/>'
                  f'<path d="{blob([(156, 84), (126, 78), (124, 96), (150, 104)], 0.7)}" fill="#8E7C5A" opacity="0.45"/>'
                  + hi(48, 88, 14, 6, 0.3))
    for x in (34, 166):
        S.shape(circ(x, 104, 17), fill="url(#gBone2)", over="url(#shX)", shadow=3)
    skull(S, T=scl(0.62, 100, 120, 0, 6))
    return save("bone-giant", S)


# ================================================================== BONE HOUND
@piece
def bone_hound():
    S = new("BONE HOUND (round 24, e24-undead): a wolf's skeleton in the wolves' capsule build: a long canine skull with "
            "deep sockets lit soul-blue, its snout full of teeth; a ribcage seen from above as one moulded bone barrel with "
            "dark gaps between the ribs, a ridge of spine down it; a whip of tail vertebrae behind; the wolves' front paws "
            "as bone. Parts: #back (tail), #body, #arm-l / #arm-r (front paws).")
    S.group("back", (100, 62), "tail vertebrae")
    S.shape(taper([(100, 70), (104, 44), (98, 20), (102, 2)], 12, 6), fill="url(#gBone2)", shadow=0,
            decor="".join(strokes(f"M 92 {y} L 108 {y}", "#8E7C5A", 2.2, 0.8) for y in (58, 46, 34, 22, 10)))
    S.group("body")
    S.shape(rr(100, 100, 72, 92, 34), fill="url(#gBone2)", over="url(#shX)", shadow=0,
            decor="".join(f'<path d="M 70 {y} C 82 {y + 6} 92 {y + 4} 95 {y} M 105 {y} C 108 {y + 4} 118 {y + 6} 130 {y}" '
                          f'fill="none" stroke="{SOCK}" stroke-width="5.5" stroke-linecap="round" opacity="0.9"/>' for y in (74, 90, 106))
            + f'<rect x="95.5" y="56" width="9" height="88" rx="4" fill="{BONE}"/>' + hi(80, 76, 8, 16, 0.3))
    S.shape(ell(100, 140, 29, 26), fill="url(#gSkull)", over="url(#shX)", shadow=4, decor=hi(90, 130, 10, 7, 0.35))
    sn = blob([(100, 140), (113, 146), (115, 166), (110, 186), (100, 192), (90, 186), (85, 166), (87, 146)], 0.85)
    teeth = "".join(f'<path d="M {x} {y} l 2.5 5 l 2.5 -5 Z" fill="{TOOTH}"/>' for x, y in ((86, 172), (86.5, 180), (109, 172), (108.5, 180)))
    S.shape(sn, fill="url(#gSkull)", over="url(#shX)", shadow=4,
            decor=f'<path d="M 84 168 L 90 168 L 92 190 L 84 186 Z" fill="{SOCK}"/><path d="M 116 168 L 110 168 L 108 190 L 116 186 Z" fill="{SOCK}"/>'
                  + teeth + f'<path d="{ell(100, 184, 5, 4)}" fill="{SOCK}"/>')
    S.raw(f'<path d="{ell(86, 146, 8, 9)}" fill="{SOCK}"/><path d="{ell(114, 146, 8, 9)}" fill="{SOCK}"/>' + eye_glows(r=3.6, y=147, xs=(86, 114)))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 30, 130), "front paw")
        T = frame(100 + s * 32, 166, -s * 8)
        for dx in (-6.5, 0, 6.5):
            S.shape(rr(dx, 12, 4.6, 11, 2.3), fill="url(#gBone)", T=T, shadow=0, side=False)
        S.shape(blob([(-12, -8), (0, -12), (12, -8), (12, 6), (0, 10), (-12, 6)], 0.9), fill="url(#gBone)", over="url(#shB)", T=T, shadow=3)
    return save("bone-hound", S)


# ================================================================== BONE RAT
@piece
def bone_rat():
    S = new("BONE RAT (round 24, e24-undead): one rat of a skeletal swarm, drawn big in the box (the game would draw it "
            "small): a pointed rat skull with two long yellowed front teeth and soul-blue pin lights, a little ribcage barrel "
            "with dark gaps, tiny bone paws, a long thin segmented tail curling behind. Parts: #back (tail), #body.")
    S.group("back", (100, 70), "tail")
    S.shape(taper([(100, 74), (112, 50), (98, 28), (78, 22), (64, 6)], 12, 4), fill="url(#gBone2)", shadow=0,
            decor="".join(strokes(f"M {x - 5} {y - 4} L {x + 5} {y + 4}", "#8E7C5A", 1.8, 0.8)
                          for x, y in ((106, 62), (108, 44), (98, 30), (84, 24), (72, 14))))
    S.group("body")
    for s in (-1, 1):
        for yy in (88, 124):
            S.shape(rr(100 + s * 34, yy, 12, 18, 6), fill="url(#gBone)", shadow=0, side=False)
    S.shape(ell(100, 104, 34, 36), fill="url(#gBone2)", over="url(#shX)", shadow=0,
            decor="".join(f'<path d="M 72 {y} C 82 {y + 5} 92 {y + 3} 95 {y} M 105 {y} C 108 {y + 3} 118 {y + 5} 128 {y}" '
                          f'fill="none" stroke="{SOCK}" stroke-width="5" stroke-linecap="round" opacity="0.9"/>' for y in (92, 108))
            + f'<rect x="96" y="70" width="8" height="66" rx="4" fill="{BONE}"/>')
    head = blob([(100, 118), (120, 126), (122, 146), (110, 168), (100, 178), (90, 168), (78, 146), (80, 126)], 0.85)
    S.shape(head, fill="url(#gSkull)", over="url(#shX)", shadow=4, decor=hi(92, 132, 8, 6, 0.35)
            + f'<path d="{ell(89, 142, 6.5, 8)}" fill="{SOCK}"/><path d="{ell(111, 142, 6.5, 8)}" fill="{SOCK}"/>'
            + eye_glows(r=2.6, y=143, xs=(89, 111)) + f'<path d="{ell(100, 170, 3.5, 2.8)}" fill="{SOCK}"/>')
    S.shape(rr(96.8, 182, 5.6, 10, 2), "#EBD58A", shadow=1, side=False)
    S.shape(rr(103.2, 182, 5.6, 10, 2), "#EBD58A", shadow=1, side=False)
    return save("bone-rat", S)
