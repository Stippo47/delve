"""Round 24 art lane e24-undead: the pieces. Each function builds one SVG into art/r24/e24-undead/.
python tools/e24-undead/build.py [name ...]   (no names = all)"""
import sys
from kit import *          # noqa  (kit.py: the Rattler's parts, colours, Sprite)

# ------------------------------------------------------------------ shared flesh pieces (the heroes' bust build)
ZSKIN, ZSKIN_D = "#9DB08A", "#6E8462"        # zombie: grey-green
RAG, RAG_D = "#6E6A86", "#4A4660"            # zombie: a dull blue-grey shirt
LINEN, LINEN_D, LINEN_L = "#D8CDAE", "#A99C7A", "#EFE6CC"
FLESH_DEFS = (
    '<radialGradient id="gZHand" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#B6C8A0"/><stop offset="1" stop-color="#7E9470"/></radialGradient>'
    '<linearGradient id="gZFace" x1="0" y1="50" x2="0.2" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#B8C9A4"/><stop offset="1" stop-color="#8CA27C"/></linearGradient>'
    '<linearGradient id="gZSide" x1="100" y1="0" x2="152" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2E3A2A" stop-opacity="0"/><stop offset="1" stop-color="#2E3A2A" stop-opacity="0.32"/></linearGradient>'
    '<linearGradient id="gLinen" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#EFE6CC"/><stop offset="1" stop-color="#C4B690"/></linearGradient>'
    '<linearGradient id="gLinSide" x1="100" y1="0" x2="152" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4A3E2A" stop-opacity="0"/><stop offset="1" stop-color="#4A3E2A" stop-opacity="0.34"/></linearGradient>'
)


def arm_reach(S, s, x0=100, sh=(44, 108), hand=(56, 168), w0=24, w1=17, col=RAG, handfill="url(#gZHand)", fingers=4,
              torn=True, k=1.0):
    """A reaching arm: a tapered sleeve from the shoulder forward, a hand at its end with fingers pointing on (+y)."""
    sx, sy = (sh[0] if s < 0 else 200 - sh[0]), sh[1]
    hx, hy = (hand[0] if s < 0 else 200 - hand[0]), hand[1]
    mx, my = (sx + hx) / 2 + s * -2, (sy + hy) / 2
    S.shape(taper([(sx, sy), (mx, my), (hx, hy - 14)], w0, w1, 0.8), col, shadow=0,
            decor=(strokes(f"M {f(hx - 8)} {f(hy - 22)} L {f(hx - 3)} {f(hy - 15)} L {f(hx + 2)} {f(hy - 22)} L {f(hx + 7)} {f(hy - 16)}",
                           shade(col, 0.6), 2.4, 0.7) if torn else ""))
    T = frame(hx, hy, 0) + (f" scale({k})" if k != 1 else "")
    for i in range(fingers):
        S.shape(rr(-7.5 + i * 5, 11, 4.4, 10 + (1.5 if i in (1, 2) else 0), 2.2), fill=handfill, T=T, shadow=0, side=False)
    S.shape(rr(0, 0, 21, 17, 7), fill=handfill, T=T, shadow=3, side=False)


# ================================================================== 1. SKELETON KNIGHT
@piece
def skeleton_knight():
    S = new("SKELETON KNIGHT (round 24, e24-undead): the Rattler's own skull and jaw under a dented iron kettle helm with a "
            "rust-red crest running back, rounded iron pauldrons in place of the bare shoulder balls, a ragged court-purple "
            "cape hanging behind (#back, sways), a straight longsword in the right hand (not the Rattler's notched one), the "
            "left hand an open bone claw. Parts: #back (cape), #arm-r (sword), #body (skull, helm, pauldrons), #arm-l (claw).")
    S.group("back", (100, 96), "the ragged cape")
    S.shape(blob([(52, 104), (100, 90), (148, 104), (152, 70), (142, 40), (128, 30), (118, 40), (108, 26), (96, 36), (84, 26),
                  (72, 40), (58, 34), (48, 70)], 0.85), PURPLE, shadow=0,
            decor=strokes("M 82 92 C 80 70 78 50 76 36 M 118 92 C 120 70 122 52 124 38", PURPLE_D, 3, 0.55) + hi(76, 70, 14, 20, 0.12))
    S.group("arm-r", (160, 110), "longsword")
    T = frame(162, 120, -8)
    sword(S, T, blade=50, w=19, grip=24, notched=False, rusty=False, guard=IRON_D, col="#C3C6CC", fuller="#7E828C")
    bone_fist(S, T, y=16, side=-1)
    S.group("body")
    # pauldrons: iron caps where the Rattler has shoulder balls
    for s in (-1, 1):
        S.shape(blob([(100 + s * 40, 92), (100 + s * 62, 96), (100 + s * 68, 112), (100 + s * 60, 128), (100 + s * 42, 128),
                      (100 + s * 36, 110)], 0.9), IRON, shadow=3,
                decor=strokes(f"M {f(100 + s * 46)} 100 Q {f(100 + s * 62)} 104 {f(100 + s * 62)} 122", "#C4BDB4", 3, 0.5)
                + strokes(f"M {f(100 + s * 40)} 116 Q {f(100 + s * 52)} 122 {f(100 + s * 64)} 116", IRON_D, 2.5, 0.6))
    skull(S)
    # the kettle helm over the dome: a round iron cap with a brim lip at the brow, a crest down the middle running back
    S.shape("M 50 104 C 46 66 70 42 100 42 C 130 42 154 66 150 104 C 142 98 128 95 116 95 C 108 95 104 98 100 98 "
            "C 96 98 92 95 84 95 C 72 95 58 98 50 104 Z", IRON, shadow=4,
            decor=hi(78, 62, 16, 10, 0.3) + strokes("M 56 98 C 70 90 90 91 100 94 C 110 91 130 90 144 98", IRON_D, 3, 0.7)
            + f'<circle cx="64" cy="94" r="2.6" fill="{IRON_D}"/><circle cx="136" cy="94" r="2.6" fill="{IRON_D}"/>'
            + strokes("M 120 52 L 126 60 L 122 66", IRON_D, 2.4, 0.7))
    S.shape(strip([(100, 92), (101, 70), (98, 48), (102, 26), (99, 8)], 15, 0.1, 2, (0.75, 1.0)), "#A8343A", shadow=3,
            decor=strokes("M 100 86 C 102 66 96 46 101 16 M 94 80 C 95 62 92 50 95 30 M 106 80 C 108 62 104 48 106 30", "#6E1E26", 2.4, 0.6)
            + hi(96, 60, 4, 16, 0.25))
    S.group("arm-l", (40, 110), "open claw")
    bone_hand(S, 40, 140, a=8)
    return save("skeleton-knight", S)


# ================================================================== 2. ZOMBIE SHAMBLER
@piece
def zombie():
    S = new("ZOMBIE, shambler (round 24, e24-undead): the heroes' bust build gone grey-green: a round head tipped a little to "
            "one side, a few lank dark strands left on the crown, a slack lopsided open mouth with two teeth, a stitched scar "
            "over the brow, no eyes; a torn blue-grey shirt on hunched shoulders; both arms held straight out in front, torn "
            "sleeves, grey-green hands reaching. Parts: #arm-r, #arm-l (the reaching arms, drawn under the head), #body.")
    S.add_def(FLESH_DEFS)
    S.group("arm-r", (154, 108), "reaching arm")
    arm_reach(S, 1, hand=(78, 182), sh=(46, 106))
    S.group("arm-l", (46, 108), "reaching arm")
    arm_reach(S, -1, hand=(74, 172), sh=(46, 106))
    S.group("body")
    S.shape(blob([(28, 112), (38, 88), (70, 78), (100, 80), (132, 76), (164, 86), (174, 110), (166, 132), (130, 140), (100, 136),
                  (68, 142), (34, 134)], 0.9), RAG, shadow=0,
            decor=hi(60, 92, 18, 8, 0.14) + strokes("M 150 86 L 156 98 L 150 106 L 160 116", RAG_D, 2.6, 0.7)
            + f'<path d="{ell(46, 122, 9, 6)}" fill="{ZSKIN_D}"/>')
    T = "translate(4 0) rotate(-8 100 100)"
    S.shape(HEAD, fill="url(#gZFace)", T=T, shadow=5,
            decor=('<rect x="100" y="40" width="56" height="120" fill="url(#gZSide)"/>' + hi(80, 68, 16, 10, 0.25)
                   # the lank hair: a few dark strands lying back over the crown
                   + f'<path d="{blob([(70, 70), (84, 52), (100, 48), (104, 60), (96, 76), (90, 92), (82, 80), (74, 86)], 0.8)}" fill="#3E3E34"/>'
                   + f'<path d="{blob([(112, 52), (126, 58), (134, 72), (126, 70), (122, 82), (114, 68)], 0.8)}" fill="#3E3E34"/>'
                   + strokes("M 80 62 C 84 56 92 52 98 54", "#6A6A58", 2.4, 0.7)
                   # a stitched scar over the brow
                   + strokes("M 70 100 L 94 92", "#5E4E46", 2.6, 0.8)
                   + "".join(strokes(f"M {f(x - 2)} {f(y - 4)} L {f(x + 2)} {f(y + 4)}", "#5E4E46", 2, 0.8)
                             for x, y in ((74, 98.5), (81, 96.5), (88, 94)))
                   # sunken cheeks
                   + f'<path d="{ell(72, 128, 9, 7)}" fill="{ZSKIN_D}" opacity="0.5"/><path d="{ell(128, 128, 9, 7)}" fill="{ZSKIN_D}" opacity="0.5"/>'
                   # the slack open mouth, lower at one side, two teeth from the top lip
                   + '<path d="M 82 132 C 90 128 110 129 118 134 C 118 146 108 152 98 151 C 88 150 82 142 82 132 Z" fill="#3A2630"/>'
                   + '<path d="M 90 146 C 96 142 106 142 112 145 C 108 150 96 151 90 146 Z" fill="#7A4048"/>'
                   + '<path d="M 89 130.6 h 5 v 4.5 a 1.6 1.6 0 0 1 -1.6 1.6 h -1.8 a 1.6 1.6 0 0 1 -1.6 -1.6 Z" fill="#E8DEC0"/>'
                   + '<path d="M 106 131.4 h 4.6 v 3.6 a 1.6 1.6 0 0 1 -1.6 1.6 h -1.4 a 1.6 1.6 0 0 1 -1.6 -1.6 Z" fill="#E8DEC0"/>'))
    return save("zombie", S)


# ================================================================== 3. MUMMY (redo)
@piece
def mummy():
    S = new("MUMMY (round 24 redo, e24-undead): a buried king in the heroes' bust build, all wound in old linen: a striped "
            "blue-and-gold royal headcloth over the crown whose two flaps fall over the shoulders, a broad gold-and-turquoise "
            "collar, the face bound in crossing bands with one gap where a small amber light burns (no button on the face); "
            "bandaged fists held low in front. Parts: #arm-r, #arm-l, #body.")
    S.add_def(FLESH_DEFS)
    NAVY, NAVY_D, GOLDS, TURQ = "#3E5A8C", "#2A3E64", "#D9A944", "#3FB3A6"
    for s, gid in ((1, "arm-r"), (-1, "arm-l")):
        S.group(gid, (100 + s * 52, 110), "bandaged fist")
        hx = 100 + s * 46
        S.shape(taper([(100 + s * 54, 112), (100 + s * 52, 136), (hx, 156)], 24, 20, 0.8), fill="url(#gLinen)", shadow=0,
                decor=strokes(f"M {f(hx - 12)} 128 L {f(hx + 12)} 136 M {f(hx - 12)} 142 L {f(hx + 12)} 150", LINEN_D, 2.4, 0.7))
        S.shape(rr(hx, 162, 23, 22, 8), fill="url(#gLinen)", shadow=3, side=False,
                decor=strokes(f"M {f(hx - 12)} 158 L {f(hx + 12)} 164 M {f(hx - 12)} 166 L {f(hx + 10)} 171", LINEN_D, 2.2, 0.7))
    S.group("body")
    # wrapped shoulders
    S.shape(SHOULDERS, fill="url(#gLinen)", shadow=0,
            decor='<rect x="100" y="60" width="80" height="90" fill="url(#gLinSide)"/>'
            + strokes("M 30 100 L 58 118 M 38 88 L 64 104 M 170 100 L 142 118 M 162 88 L 136 104", LINEN_D, 2.6, 0.6))
    # the headcloth's two flaps falling over the shoulders, striped
    for s in (-1, 1):
        pts = [(100 + s * 28, 74), (100 + s * 52, 92), (100 + s * 58, 132), (100 + s * 40, 138), (100 + s * 34, 112)]
        stripes = "".join(strokes(f"M {f(100 + s * (30 + i * 6))} {f(78 + i * 3)} L {f(100 + s * (36 + i * 5))} 140", GOLDS, 3.4, 0.95)
                          for i in range(4))
        S.shape(blob(pts, 0.7), NAVY, shadow=3, decor=stripes)
    # the broad collar on the chest, under the chin
    S.shape("M 64 126 C 74 146 126 146 136 126 C 140 136 138 148 130 154 C 116 162 84 162 70 154 C 62 148 60 136 64 126 Z",
            GOLDS, shadow=3, decor=strokes("M 66 136 C 80 154 120 154 134 136", TURQ, 4.5, 1)
            + strokes("M 68 146 C 82 158 118 158 132 146", NAVY, 3, 0.9))
    # the head: wrapped in linen, bands crossing at angles (painted on, one form)
    bands = "".join(strokes(d, LINEN_D, 2.6, 0.75) for d in (
        "M 52 92 C 70 86 100 84 148 98", "M 54 112 C 80 104 110 104 146 116", "M 56 130 C 80 124 120 128 140 138",
        "M 62 74 C 90 64 120 70 142 82"))
    S.shape(HEAD, fill="url(#gLinen)", shadow=5,
            decor='<rect x="100" y="40" width="56" height="120" fill="url(#gLinSide)"/>' + bands
            # the one dark gap across the eyes, with a small amber light burning in it on one side
            + '<path d="M 66 114 C 82 108 108 108 136 114 C 134 120 130 123 126 123 C 104 120 86 120 70 122 C 67 120 66 117 66 114 Z" fill="#2B2230"/>'
            + '<circle cx="84" cy="117" r="7" fill="#FFB43A" opacity="0.35"/><circle cx="84" cy="117" r="3.4" fill="#FFC85A"/>'
            + '<circle cx="83.2" cy="116.2" r="1.4" fill="#FFF4CC"/>')
    # the headcloth over the crown: a domed cap, gold band at the brow, stripes running back
    S.shape("M 52 96 C 48 62 72 42 100 42 C 128 42 152 62 148 96 C 132 88 116 86 100 86 C 84 86 68 88 52 96 Z", NAVY, shadow=4,
            decor="".join(strokes(f"M {f(x)} 92 C {f(x + (x - 100) * 0.1)} 70 {f(100 + (x - 100) * 0.6)} 52 {f(100 + (x - 100) * 0.4)} 42", GOLDS, 4, 0.95)
                          for x in (62, 81, 100, 119, 138)) + hi(80, 58, 14, 8, 0.22))
    S.shape("M 52 96 C 68 88 84 86 100 86 C 116 86 132 88 148 96 C 148 100 147 103 146 105 C 130 97 116 95 100 95 "
            "C 84 95 70 97 54 105 C 53 102 52 100 52 96 Z", GOLDS, shadow=2, side=False)
    return save("mummy", S)


import bones, flesh, spirits   # noqa: the other pieces (they register themselves in BUILD)

if __name__ == "__main__":
    names = sys.argv[1:] or list(BUILD)
    for n in names:
        print("built", BUILD[n]())
