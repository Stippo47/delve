"""e24-folk: the cult (acolyte, leader), and the beast-folk and dwarf (kobold, lizardfolk, gnoll, dwarf miner).
Beast-folk heads are one moulded shape: the skull and the snout running forward from it (front = +y), no eyes, the
heroes' light, side shade and shadow; the rest of the body plan is the heroes' (shoulder band, two fists)."""
from folk24 import *

SPIRIT = ('<radialGradient id="gGold" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFE9A0"/>'
          '<stop offset="1" stop-color="#C98E2A"/></radialGradient>')


def snout_head(L=56, w=34, skull=48, back=46, cheek=118):
    """A beast's head from above: a round skull (back edge at y=back), the snout narrowing forward to y=100+L."""
    hw = skull
    return blob([(100 - hw, 96), (100 - hw + 4, 70), (100 - hw * 0.6, 52), (100, back), (100 + hw * 0.6, 52), (100 + hw - 4, 70),
                 (100 + hw, 96), (100 + hw * 0.8, cheek), (100 + w / 2 + 2, 100 + L * 0.62), (100 + w / 2 - 2, 100 + L * 0.9),
                 (100, 100 + L), (100 - w / 2 + 2, 100 + L * 0.9), (100 - w / 2 - 2, 100 + L * 0.62), (100 - hw * 0.8, cheek)], 0.8)


def claw_hand(S, cx, cy, col, a=0, w=20, h=24, T=None):
    """A beast's fist: the heroes' fist in the beast's colour, three claw tips over the knuckles."""
    if T is None:
        T = frame(cx, cy, a); cx = cy = 0
    S.shape(rr(cx, cy, w, h, 8), col, T=T, shadow=3, side=False)
    for i in (-1, 0, 1):
        S.shape(taper([(cx + w / 2 - 2, cy + i * 7), (cx + w / 2 + 5, cy + i * 7 + 1)], 5, 1.5), "#EDE6D6", T=T, shadow=0, side=False)


# ------------------------------------------------------------------ the cult

def cultist():
    """The acolyte: a deep crimson hood and robe, a smooth bone-white mask with nothing on it but a thin gold ring on
    the brow, a hooked sickle held forward, the other fist clenched on a string of prayer beads."""
    S = Sprite("CULT ACOLYTE (e24-folk): a crimson hood and robe, a blank bone-white mask with a thin gold ring on the brow, "
               "a sickle in the right fist, prayer beads in the left.")
    sk = skin_defs(S, "fair")
    RED = "#8E2430"
    S.group("arm-r", PR, "the sickle")
    T = frame(150, 140, -10)
    S.shape(rr(0, 4, 8, 34, 3), "#4A2E1E", T=T, shadow=0)
    hook = "M -4 20 C -10 40 -6 62 14 72 C 30 78 40 70 38 60 C 30 66 18 64 10 54 C 2 44 2 32 4 20 Z"
    S.shape(hook, STEEL, T=T, shadow=2, decor='<path d="M 0 30 C 2 44 10 56 24 64 L 40 64 L 40 20 L 0 20 Z" fill="#9AA2AE" opacity="0.7"/>')
    hand(S, sk, 0, -2, T=T)
    S.group("body")
    S.shape(SHOULDERS, RED, decor=hi(56, 92, 18, 6, 0.16) + strokes("M 100 120 V 140", "#5E1820", 3, 0.5))
    # the mask: the face's shape, smooth, bone-white, its own light; a gold ring on the brow
    S.shape(HEAD, "#ECE6DA", shadow=5, decor=strokes("M 100 96 V 126", "#C9A044", 3.4, 1)
            + strokes("M 92 140 Q 100 143 108 140", "#B8AE9C", 2.2, 0.7))
    # the hood: pulled low, the edge over the top of the mask, the cloth falling to the shoulders
    S.shape("M 42 126 C 32 78 60 40 100 40 C 140 40 168 78 158 126 C 152 104 132 92 100 92 C 68 92 48 104 42 126 Z", RED, shadow=4,
            decor=hi(74, 58, 18, 9, 0.18, -30) + strokes("M 100 42 V 90", "#5E1820", 2.4, 0.45))
    S.group("arm-l", PL, "the beads")
    for i in range(6):
        S.shape(circ(40 + i * 2.5, 158 + i * 5, 3.4), "#3A2A24", shadow=0, side=False)
    hand(S, sk, 50, 150, 0)
    return save("cult-acolyte", S)


def cult_leader():
    """The hierophant: bigger, a crimson robe edged in gold, a gilded mask, a crown of bone-white antlers branching back
    over the hood, a staff topped with a gold sun-ring held forward."""
    S = Sprite("CULT HIEROPHANT (e24-folk): crimson robe with gold trim, a gilded mask, a crown of bone-white antlers over "
               "the hood, a sun-ring staff in the right fist, the left fist raised.")
    sk = skin_defs(S, "fair")
    S.add_def(SPIRIT)
    RED = "#8E2430"
    S.group("back", (100, 90), "the antlers")
    BONE = "#EDE4D0"
    for s_ in (-1, 1):
        main = [(100 + s_ * 30, 60), (100 + s_ * 46, 40), (100 + s_ * 58, 20), (100 + s_ * 62, 2)]
        S.shape(taper(main, 12, 6), BONE, shadow=0)
        S.shape(taper([(100 + s_ * 44, 42), (100 + s_ * 64, 40), (100 + s_ * 80, 32)], 9, 5), BONE, shadow=0)
        S.shape(taper([(100 + s_ * 56, 24), (100 + s_ * 72, 14), (100 + s_ * 82, 6)], 8, 4), BONE, shadow=0)
        S.shape(taper([(100 + s_ * 52, 30), (100 + s_ * 46, 14), (100 + s_ * 44, 2)], 7, 4), BONE, shadow=0)
    S.group("arm-r", PR, "the staff")
    T = frame(154, 74, -2)
    S.shape(rr(0, 60, 8, 130, 4), "#4A2E1E", T=T, shadow=0)
    S.shape(ring(0, 136, 18, 11), fill="url(#gGold)", T=T, shadow=0, side=False, rule="evenodd")
    for k in range(8):
        a = math.radians(k * 45)
        S.shape(taper([(math.cos(a) * 18, 136 + math.sin(a) * 18), (math.cos(a) * 26, 136 + math.sin(a) * 26)], 6, 2), fill="url(#gGold)",
                T=T, shadow=0, side=False)
    hand(S, sk, 0, 74, T=T)
    S.group("body")
    robe(S, RED, "#D9A441", 8)
    S.shape(HEAD, fill="url(#gGold)", shadow=5, decor=f'<path d="{ell(100, 112, 12, 4)}" fill="#8E5E1A" opacity="0.35"/>'
            + strokes("M 92 140 Q 100 143 108 140", "#8E5E1A", 2.2, 0.7) + '<rect x="100" y="40" width="56" height="120" fill="url(#gFaceSide)"/>')
    S.shape("M 42 126 C 32 78 60 40 100 40 C 140 40 168 78 158 126 C 152 104 132 92 100 92 C 68 92 48 104 42 126 Z", RED, shadow=4,
            decor=hi(74, 58, 18, 9, 0.18, -30) + strokes("M 44 122 C 50 100 70 88 100 88 C 130 88 150 100 156 122", "#D9A441", 5, 1))
    S.group("arm-l", PL, "the left fist, raised")
    hand(S, sk, 48, 146, -8)
    return save("cult-hierophant", S)


# ------------------------------------------------------------------ beast-folk and the dwarf

def kobold():
    """The kobold: small, rust-red scales, a blunt snout, two little horns swept back, a stub of candle stuck on a
    leather cap, a miner's pick over the shoulder."""
    S = Sprite("KOBOLD (e24-folk): small; rust-red scales, a blunt snout, little swept-back horns, a candle stub on a "
               "leather cap, a pick held forward in the right fist.")
    SC = "#C8623A"
    S.add_def(FLAME)
    S.group("arm-r", PR, "the pick")
    T = frame(150, 134, -12)
    S.shape(rr(0, 20, 8, 60, 4), "#8A5A34", T=T, shadow=0)
    S.shape(blob([(-30, 50), (-10, 44), (10, 44), (30, 50), (10, 56), (-10, 56)], 0.6), "#8E96A2", T=T, shadow=0,
            decor='<path d="M -40 50 H 40 V 70 H -40 Z" fill="#5E646E" opacity="0.5"/>')
    claw_hand(S, 0, 0, SC, T=T)
    S.group("body")
    S.shape(SHOULDERS, "#6E5A44", decor=hi(56, 92, 18, 6, 0.16))
    for s_ in (-1, 1):
        S.shape(taper([(100 + s_ * 30, 64), (100 + s_ * 40, 46), (100 + s_ * 44, 34)], 12, 4), "#E0D4B8", shadow=0)
    S.shape(snout_head(48, 40, 46, 48, 118), SC, shadow=5, decor=hi(80, 66, 14, 8, 0.2, -25)
            + "".join(f'<path d="{ell(x, y, 5, 3.5)}" fill="{shade(SC, 0.8)}" opacity="0.6"/>' for x, y in ((80, 84), (96, 76), (114, 82), (88, 96), (108, 98)))
)
    # the cap and the candle stub on it
    S.shape(blob([(72, 70), (78, 56), (100, 50), (122, 56), (128, 70), (100, 76)], 0.85), "#5E4632", shadow=3)
    S.shape(rr(100, 62, 11, 12, 3), "#EFE6CC", shadow=2)
    S.shape(blob([(100, 48), (106, 54), (104, 62), (100, 64), (96, 62), (94, 54)], 0.9), fill="url(#gFlame)", shadow=1, side=False)
    S.group("arm-l", PL, "the free claw")
    claw_hand(S, 52, 146, SC, 0)
    return save("kobold", S)


def lizardfolk():
    """The lizardfolk: a long teal snout, a fan of frill spines down the back of the skull (soft, rounded, not
    spikes), a paler throat, a bone-headed spear held forward in both fists."""
    S = Sprite("LIZARDFOLK (e24-folk): teal scales, a long snout forward, a rounded frill fan at the back of the skull, a "
               "paler throat, a bone-tipped spear held forward in both fists.")
    SC = "#3E8A7A"
    S.group("back", (100, 90), "the frill")
    fr = blob([(78, 66), (72, 46), (82, 30), (92, 34), (100, 18), (108, 34), (118, 30), (128, 46), (122, 66)], 0.8)
    S.shape(fr, "#D9733A", shadow=0, decor=strokes("M 100 64 L 100 22 M 92 64 L 84 34 M 108 64 L 116 34", "#A8502A", 2.6, 0.7))
    S.group("arm-r", PR, "the spear, both fists")
    T = frame(134, 70, -4)
    S.shape(rr(0, 70, 7, 150, 3.5), "#9A7A4E", T=T, shadow=0)
    S.shape(blob([(0, 130), (9, 142), (7, 158), (0, 170), (-7, 158), (-9, 142)], 0.7), "#EDE4D0", T=T, shadow=0,
            decor='<path d="M 0 126 V 176 H 12 V 126 Z" fill="#C9BCA0"/>')
    S.shape(rr(0, 128, 10, 7, 2), "#6A4A2A", T=T, shadow=0)
    claw_hand(S, 0, 50, SC, T=T)
    claw_hand(S, 0, 92, SC, T=T)
    S.group("body")
    S.shape(SHOULDERS, "#8A6A48", decor=hi(56, 92, 18, 6, 0.18) + strokes("M 40 86 L 150 136", "#5E4630", 8, 0.95))
    LHEAD = blob([(60, 66), (72, 52), (100, 48), (128, 52), (140, 66), (146, 90), (142, 110), (128, 130), (118, 156), (112, 174), (100, 182),
                  (88, 174), (82, 156), (72, 130), (58, 110), (54, 90)], 0.8)
    S.shape(LHEAD, SC, shadow=5, decor=hi(80, 70, 14, 10, 0.22, -25)
            + "".join(strokes(f"M {100 - w_} {y} Q 100 {y + 6} {100 + w_} {y}", shade(SC, 0.7), 5, 0.55) for y, w_ in ((60, 22), (74, 30)))
            + f'<path d="{ell(95, 176, 2.2, 1.6)} {ell(105, 176, 2.2, 1.6)}" fill="#1E3A32"/>')
    S.group("arm-l", PL, "(both claws are on the spear)")
    return save("lizardfolk", S)


def gnoll():
    """The gnoll: a hyena's head, sandy with dark spots, a dark muzzle, round ears, a bristling dark mane running down
    from the crown to the shoulders, a crude flail (a spiked-free stone on a chain) and a hide shield-less fist."""
    S = Sprite("GNOLL (e24-folk): a spotted sandy hyena head, a dark muzzle, round ears, a dark mane down the back of the "
               "head, a stone-headed flail in the right fist, the left claw free.")
    SC = "#C8A86A"
    S.group("back", (100, 90), "the mane")
    S.shape(blob(tufts([(80, 70), (76, 52), (82, 38)], 5) + [(100, 32)] + tufts([(118, 38), (124, 52), (120, 70)], 5), 0.8),
            "#3E3028", shadow=0)
    S.group("arm-r", PR, "the flail")
    T = frame(150, 136, -10)
    S.shape(rr(0, 8, 9, 34, 4), "#7A5030", T=T, shadow=0)
    S.shape(chain([(0, 30), (2, 40), (4, 50)], 4.5, 2), "#8E929A", T=T, shadow=0, side=False, rule="evenodd")
    S.shape(blob([(-10, 56), (8, 54), (18, 64), (16, 78), (2, 84), (-12, 76), (-16, 64)], 0.8), "#8A8478", T=T, shadow=0,
            decor=hi(-4, 62, 6, 4, 0.3) + '<path d="M 4 50 L 20 90 L 30 50 Z" fill="#5E5850" opacity="0.4"/>')
    claw_hand(S, 0, -2, SC, T=T)
    S.group("body")
    S.shape(SHOULDERS, "#7A5A3A", decor=hi(56, 92, 18, 6, 0.16) + strokes("M 30 110 C 60 120 140 120 170 110", "#5A3E26", 6, 0.5))
    for s_ in (-1, 1):
        S.shape(ell(100 + s_ * 38, 52, 14, 20), "#B0915A", shadow=0, decor=f'<path d="{ell(100 + s_ * 38, 54, 7, 12)}" fill="#5E4A3A"/>')
    spots = "".join(f'<path d="{ell(x, y, rx, ry)}" fill="#6A4E32" opacity="0.75"/>' for x, y, rx, ry in
                    ((74, 80, 6, 5), (126, 78, 5, 6), (88, 66, 4, 4), (114, 64, 5, 4), (68, 102, 5, 4), (134, 104, 4, 5)))
    S.shape(snout_head(70, 32, 44, 46, 118), SC, shadow=5, decor=hi(80, 66, 14, 8, 0.2, -25) + spots
            + f'<path d="{blob([(88, 144), (100, 140), (112, 144), (110, 160), (100, 172), (90, 160)], 0.8)}" fill="#3E3028" opacity="0.85"/>'
            + f'<path d="{blob([(94, 44), (106, 44), (104, 90), (100, 96), (96, 90)], 0.8)}" fill="#3E3028" opacity="0.8"/>')
    S.shape(ell(100, 166, 6, 4.5), "#1E1814", shadow=2, side=False)
    S.group("arm-l", PL, "the free claw")
    claw_hand(S, 50, 148, SC, -6)
    return save("gnoll", S)


def dwarf():
    """The dwarf gone bad: wide and low, a great soot-black beard braided with iron rings covering the chest, an iron
    mining helm with a lit lamp on its brow, a heavy pick held forward."""
    S = Sprite("DWARF DELVER (e24-folk): wide and low, a great black beard with iron rings, an iron mining helm with a "
               "glowing lamp on the brow, a heavy pick forward in the right fist, the left fist free.")
    sk = skin_defs(S, "ruddy")
    S.add_def('<radialGradient id="gLamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFF8D0"/>'
              '<stop offset="1" stop-color="#F2B53A"/></radialGradient>')
    S.group("arm-r", PR, "the pick")
    T = frame(156, 132, -14)
    S.shape(rr(0, 22, 10, 64, 4), "#7A5030", T=T, shadow=0)
    S.shape(blob([(-36, 58), (-12, 50), (12, 50), (36, 58), (12, 64), (-12, 64)], 0.6), "#7E848E", T=T, shadow=0,
            decor='<path d="M -40 57 H 40 V 70 H -40 Z" fill="#4E545E" opacity="0.55"/>')
    hand(S, sk, 0, 0, T=T, w=24, h=27)
    S.group("body")
    S.shape("M 12 110 C 12 82 50 74 100 74 C 150 74 188 82 188 110 C 188 136 150 144 100 144 C 50 144 12 136 12 110 Z", "#5E5E66",
            decor=hi(48, 90, 22, 7, 0.2) + strokes("M 20 108 C 60 120 140 120 180 108", "#3E3E46", 6, 0.5))
    face(S, sk, ears=False)
    beard = blob([(50, 108), (60, 124), (80, 130), (100, 128), (120, 130), (140, 124), (150, 108), (156, 130), (150, 160), (132, 182),
                   (112, 194), (100, 196), (88, 194), (68, 182), (50, 160), (44, 130)], 0.8)
    S.shape(beard, "#4A3C38", shadow=3, decor=hi(80, 150, 14, 6, 0.12)
            + strokes("M 84 140 C 86 160 88 176 92 190 M 116 140 C 114 160 112 176 108 190", "#2E2624", 2.4, 0.6))
    for x, y in ((87, 176), (113, 176)):
        S.shape(rr(x, y, 12, 6, 2.5), "#D9A441", shadow=1, side=False)
    moustache(S, "#4A3C38", 124, 1.1, 4)
    # the helm: an iron dome, a rim, the lamp on the brow throwing light
    S.shape(blob([(48, 104), (50, 72), (68, 50), (100, 42), (132, 50), (150, 72), (152, 104), (130, 94), (100, 92), (70, 94)], 0.85),
            "#7E848E", shadow=5, decor=hi(76, 60, 16, 8, 0.3, -25) + strokes("M 100 44 V 90", "#5E646E", 3, 0.6))
    S.shape("M 46 100 C 68 88 132 88 154 100 L 154 110 C 132 98 68 98 46 110 Z", "#5E646E", shadow=2)
    S.shape(rr(100, 96, 22, 16, 5), "#6A4A2A", shadow=2)
    S.shape(circ(100, 100, 7), fill="url(#gLamp)", shadow=1, side=False)
    S.group("arm-l", PL, "the free fist")
    hand(S, sk, 40, 146, 0, w=24, h=27)
    return save("dwarf-delver", S)


def jackal():
    """The jackal guard, redone (the designer: "Good overall shape and colours, bad quality"): kept the black jackal
    head, gold ears, the broad teal-and-gold collar, the gold spear and round shield; rebuilt as one moulded head with a
    long narrow snout, tall ears lined gold, the collar as a clean ring of bands over the shoulders."""
    S = Sprite("JACKAL GUARD (e24-folk, redo): a black jackal head with a long snout and tall gold-lined ears, a broad collar "
               "in teal, gold and terracotta bands, a gold-headed spear in the right fist, a round gold shield in the left.")
    SC = "#2E2A34"
    S.add_def(SPIRIT)
    S.group("arm-r", PR, "the spear")
    T = frame(150, 60, -3)
    S.shape(rr(0, 72, 7, 156, 3.5), "#7A5030", T=T, shadow=0)
    S.shape(blob([(0, 130), (10, 144), (8, 160), (0, 174), (-8, 160), (-10, 144)], 0.7), fill="url(#gGold)", T=T, shadow=0, side=False,
            decor='<path d="M 0 126 V 178 H 12 V 126 Z" fill="#A8741E" opacity="0.5"/>')
    claw_hand(S, 0, 84, "#3E3A44", T=T)
    S.group("body")
    S.shape(SHOULDERS, "#EDE3CC", decor=hi(56, 92, 18, 6, 0.2))
    col = "M 30 106 C 30 86 60 78 100 78 C 140 78 170 86 170 106 C 170 126 140 136 100 136 C 60 136 30 126 30 106 Z"
    S.shape(col, "#2E8A8A", shadow=2, decor=strokes("M 34 112 C 60 126 140 126 166 112", "#D9A441", 7, 1)
            + strokes("M 40 120 C 64 132 136 132 160 120", "#B85A3A", 5, 1))
    # the nemes headcloth: falling from behind the head over the collar, gold and blue stripes
    nem = "M 62 70 C 80 56 120 56 138 70 L 156 116 C 140 110 126 108 118 112 L 100 96 L 82 112 C 74 108 60 110 44 116 Z"
    S.shape(nem, "#D9A441", shadow=3, decor="".join(strokes(f"M {100 + s_ * k} 60 L {100 + s_ * (k * 1.9 + 8)} 116", "#2E5A8A", 6, 1)
                                                  for s_ in (-1, 1) for k in (16, 30)))
    for s_ in (-1, 1):   # the ears, tall, standing up behind the crown (seen from above they point back)
        S.shape(blob([(100 + s_ * 18, 62), (100 + s_ * 30, 18), (100 + s_ * 44, 58)], 0.6), SC, shadow=2,
                decor=f'<path d="{blob([(100 + s_ * 24, 56), (100 + s_ * 30, 28), (100 + s_ * 38, 56)], 0.6)}" fill="#D9A441"/>')
    S.shape(snout_head(74, 28, 42, 50, 118), SC, shadow=5, decor=hi(82, 70, 12, 9, 0.18, -25)
            + strokes("M 100 60 V 150", "#D9A441", 3, 0.8))
    S.shape(ell(100, 170, 6, 4.5), "#141218", shadow=2, side=False, decor=hi(98, 168, 2, 1.2, 0.4))
    S.group("arm-l", PL, "the shield")
    S.shape(circ(46, 152, 30), fill="url(#gGold)", shadow=0, side=False,
            decor=f'<path d="{ring(46, 152, 22, 18)}" fill="#A8741E" fill-rule="evenodd"/>' + f'<path d="{circ(46, 152, 7)}" fill="#2E8A8A"/>')
    return save("jackal-guard", S)


ALL = {"jackal": jackal, "cultist": cultist, "leader": cult_leader, "kobold": kobold, "lizard": lizardfolk, "gnoll": gnoll, "dwarf": dwarf}

if __name__ == "__main__":
    import sys as _s
    for k in (_s.argv[1:] or ALL):
        print(ALL[k]())
