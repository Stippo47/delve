"""Round 24 art lane e24-arcane: magical and made foes (elementals, fiends, eldritch things, golems, animated objects,
oozes, fey, mushroom folk, plant monsters). Art only: nothing here is wired into the game.

python tools/e24-arcane/src/arcane.py [name ...]   -> art/r24/e24-arcane/<name>.svg
Built on the A2 library the liked foes were made with (lib.py, common.py); the game draws the ink outline, so the
saved files carry no #outline filter (kit.bare)."""
import sys, math, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from kit import *

LAY = ("Parts in draw order inside #sprite; the game draws the outline. Facing = DOWN (+y), centre (100,100).")


def side(S, col):
    """The house darker-right-side overlay for a shape filled with a custom gradient."""
    return f"url(#{S._grad(col, 'side')})"


def glow_hole(S, d, glow, T="", core="#FFF0B0"):
    """A dark recess with light inside (furnace slots, cracks)."""
    S.shape(d, fill=glow, T=T, shadow=0, side=False)


def pts_ring(cx, cy, rx, ry, a0, a1, n):
    """Points on an ellipse from angle a0 to a1 (degrees, 0 = +y front, 90 = +x right)."""
    out = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * i / (n - 1))
        out.append((cx + rx * math.sin(a), cy + ry * math.cos(a)))
    return out


def flame_body(cx, cy, rx, ry, tips, lean=0.0, valley=0.62, curl=0.5):
    """A body round at the front (+y) breaking into flame tongues behind. tips = [(angle, length k, sway deg)], angle
    0 = front, 180 = back. Each tongue bulges on one side before its tip (curl), so it curves like a flame, not a spike."""
    P = lambda a, k: (cx + rx * k * math.sin(math.radians(a)), cy + ry * k * math.cos(math.radians(a)))
    pts = []
    n = len(tips)
    for i, (a, k, sw) in enumerate(tips):
        side = 1 if sw >= 0 else -1
        if i > 0:
            pa = (tips[i - 1][0] + a) / 2
            pts.append(P(pa, valley))
        pts.append(P(a - side * 9, valley + (k - valley) * 0.55 + curl * 0.12))   # the bulge on the leading side
        pts.append(P(a + sw, k))                                                 # the tip, swept by sw
        pts.append(P(a + side * 6, valley + (k - valley) * 0.35))                # the hollow behind it
    a_last, a_first = tips[-1][0], tips[0][0] + 360
    for p in pts_ring(cx, cy, rx * 0.86, ry * 0.86, a_last + 20, a_first - 20, 7):
        pts.append(p)
    return blob(pts, 0.85)


# ==================================================================== elementals
FIRE = dict(dark="#B8361C", main="#FF8A3D", light="#FFC85A", core="#FFF0B0")


@piece("fire-elemental", 124, "Fire elemental", "Elementals")
def fire_elemental():
    S = Sprite("FIRE ELEMENTAL (round 24, e24-arcane): a hunched spirit of flame seen from above: a body of fire round "
               "at the front and tearing back into tongues behind it, lighter flame inside, two black basalt shoulder "
               "stones cracked with light (the fire kind's mark: stone carried in flame), a white-hot core for a head "
               "(no face) and two fists of flame. #back (the flame, sways), #arm-l/#arm-r, #body. " + LAY)
    S.add_def('<radialGradient id="fFire" cx="0.5" cy="0.72" r="0.7"><stop offset="0" stop-color="#FFC85A"/>'
              '<stop offset="0.45" stop-color="#FF8A3D"/><stop offset="1" stop-color="#C8401F"/></radialGradient>'
              '<radialGradient id="fMid" cx="0.5" cy="0.75" r="0.7"><stop offset="0" stop-color="#FFE08A"/>'
              '<stop offset="1" stop-color="#FF9A44"/></radialGradient>'
              '<radialGradient id="fCore" cx="0.42" cy="0.4" r="0.7"><stop offset="0" stop-color="#FFFBEA"/>'
              '<stop offset="0.5" stop-color="#FFF0B0"/><stop offset="1" stop-color="#FFC85A"/></radialGradient>'
              '<radialGradient id="fFist" cx="0.45" cy="0.62" r="0.7"><stop offset="0" stop-color="#FFF0B0"/>'
              '<stop offset="0.45" stop-color="#FFB04A"/><stop offset="1" stop-color="#E0582A"/></radialGradient>')
    S.group("back", (100, 96), "the flame body")
    # hand-drawn like the wisp's tail: uneven tongues leaning out and back, the tallest one off the middle
    outer = [(40, 132), (32, 106), (34, 84), (20, 60), (44, 68), (40, 40), (62, 54), (66, 22), (82, 44), (96, 4),
             (110, 38), (128, 12), (132, 46), (156, 30), (154, 62), (178, 56), (166, 86), (168, 108), (160, 132),
             (134, 150), (100, 156), (66, 150)]
    S.shape(blob(outer, 0.75), fill="url(#fFire)", shadow=0, side=False, over=side(S, FIRE["dark"]))
    inner = [(66, 130), (58, 104), (62, 82), (54, 62), (72, 70), (76, 44), (92, 62), (100, 30), (110, 60), (124, 42),
             (128, 72), (146, 64), (138, 94), (134, 128), (100, 142)]
    S.shape(blob(inner, 0.75), fill="url(#fMid)", shadow=0, side=False, catch=False)
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 52, 112), "a fist of flame")
        x, y = 100 + s * 54, 154
        S.shape(band_taper([(100 + s * 52, 110), (100 + s * 58, 132), (x, y - 6)], 26, 22), fill="url(#fFire)",
                shadow=0, side=False, over=side(S, FIRE["dark"]))
        fist = blob([(x - 16, y - 2), (x - 10, y - 20), (x - 2, y - 12), (x + 4, y - 26), (x + 10, y - 12), (x + 17, y - 4),
                     (x + 14, y + 12), (x, y + 18), (x - 14, y + 12)], 0.8)
        S.shape(fist, fill="url(#fFist)", shadow=3, side=False, over=side(S, FIRE["dark"]),
                decor=hi(x - 5, y + 2, 7, 6, 0.4, col="#FFFBEA"))
    S.group("body")
    # a broken shell of cracked basalt round the core (the fire kind's mark: stone carried in flame): two shoulder
    # plates and a smaller one at the back, gaps of flame between
    plates = [[(38, 108), (40, 84), (56, 68), (76, 62), (82, 74), (70, 90), (58, 112)],
              [(162, 108), (160, 84), (144, 68), (124, 62), (118, 74), (130, 90), (142, 112)],
              [(86, 56), (100, 50), (114, 56), (110, 68), (90, 68)]]
    cracks = ["M 44 100 L 50 94 L 49 88 L 56 82 L 60 74 M 56 82 L 63 82 L 68 76", "M 156 100 L 150 92 L 152 86 L 145 80 L 142 72 M 145 80 L 137 79", "M 92 58 L 98 62 L 103 59 L 108 63"]
    for pts, cr in zip(plates, cracks):
        S.shape(blob(pts, 0.75), "#4A3E3C", shadow=4, decor=strokes(cr, "#FF9A44", 2.6) + hi(pts[2][0], pts[2][1] + 6, 9, 4, 0.18))
    S.shape(circ(100, 120, 26), fill="url(#fCore)", shadow=5, side=False,
            decor=hi(92, 112, 11, 8, 0.55, col="#FFFFFF"))
    return S


# ==================================================================== golems and constructs
IRON, DIRON, RUST = "#8E94A0", "#5E6472", "#A0583A"


def rivets(pts, r=2.8, col="#6A707E"):
    """Domed rivets: a darker dome with a light glint at its top left (never a pale disc with a dark dot: those read
    as eyes)."""
    return "".join(f'<path d="{circ(x, y, r)}" fill="{col}"/><path d="{circ(x - r * 0.3, y - r * 0.3, r * 0.42)}" '
                   f'fill="#E8EDF3" opacity="0.8"/>' for x, y in pts)


@piece("iron-golem", 136, "Iron golem", "Golems")
def iron_golem():
    S = Sprite("IRON GOLEM (round 24, e24-arcane): a foundry construct seen from above: a broad riveted iron chest with "
               "a squat chimney on its back, heavy rounded pauldrons, a small sunken helm at the front with a furnace "
               "grate glowing in it (its only 'face'), and two huge square riveted fists. Hard plate edges, rivets and "
               "a little rust: the iron kind, never the stone golem's boulders. #arm-l/#arm-r, #body. " + LAY)
    S.add_def('<radialGradient id="gFurn" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stop-color="#FFF0B0"/>'
              '<stop offset="0.5" stop-color="#FFB04A"/><stop offset="1" stop-color="#C8401F"/></radialGradient>')
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 62, 100), "a riveted iron arm and fist")
        S.shape(band_taper([(100 + s * 62, 96), (100 + s * 68, 128), (100 + s * 62, 150)], 30, 26), DIRON, shadow=0,
                decor=strokes(f"M {100 + s * 56} 116 L {100 + s * 76} 116 M {100 + s * 54} 136 L {100 + s * 74} 136", "#3A3E48", 3, 0.6))
        x, y = 100 + s * 60, 166
        S.shape(rpoly([(x - 22, y - 18), (x + 22, y - 18), (x + 24, y + 14), (x + 16, y + 22), (x - 16, y + 22),
                       (x - 24, y + 14)], 8), IRON, shadow=4,
                decor=rivets([(x - 14, y - 10), (x + 14, y - 10)]) + hi(x - 8, y - 8, 10, 6, 0.25))
        for i, kx in enumerate((-15, -5, 5, 15)):   # a row of knuckle plates along the front edge
            S.shape(rr(x + kx, y + 16, 10, 12, 4), shade(IRON, 0.92), shadow=2)
    S.group("body")
    chest = rpoly([(38, 66), (70, 46), (130, 46), (162, 66), (166, 112), (142, 140), (58, 140), (34, 112)], 16)
    S.shape(chest, IRON, shadow=0,
            decor=strokes("M 66 50 L 70 136 M 134 50 L 130 136", "#5E6472", 3.2, 0.5)
            + rivets([(80, 54), (120, 54), (80, 96), (120, 96)])
            + f'<path d="{ell(150, 120, 10, 6)} {ell(56, 62, 7, 4)}" fill="{RUST}" opacity="0.55"/>'
            + hi(70, 62, 26, 10, 0.18, a=-14))
    # one squat chimney on its back, off to the left, a glow deep inside
    S.shape(rpoly([(64, 34), (90, 34), (92, 58), (62, 58)], 6), "#6A707E", shadow=3,
            decor=strokes("M 62 42 L 92 42", "#4E5462", 3, 0.6))
    S.shape(rr(77, 40, 18, 8, 3), fill="#2B2630", shadow=0, side=False, catch=False,
            decor=f'<path d="{ell(77, 42, 6, 2.5)}" fill="#E0582A" opacity="0.8"/>')
    for s in (-1, 1):   # pauldrons: broad flat plates over the shoulders, rivets round the outer rim
        cx = 100 + s * 58
        S.shape(blob([(cx - s * 22, 66), (cx + s * 10, 60), (cx + s * 30, 76), (cx + s * 34, 100), (cx + s * 24, 116),
                      (cx - s * 6, 112), (cx - s * 20, 92)], 0.85), IRON, shadow=4,
                decor=rivets([(cx + s * 8, 68), (cx + s * 24, 82), (cx + s * 26, 102)]) + hi(cx - 6, 74, 12, 5, 0.25, a=-20))
    # the helm at the front, a big flat-topped bucket with a brass rim and a furnace grate for a visor (big, like the
    # liked foes' heads, so the chest never reads as a face with the helm for a nose)
    T = "translate(100 128) scale(1.3) translate(-100 -128)"
    S.shape(rpoly([(74, 100), (126, 100), (130, 146), (118, 158), (82, 158), (70, 146)], 12), "#565C6A", T=T, shadow=7, sop=0.45,
            decor=hi(90, 108, 14, 5, 0.3))
    S.shape(blob([(72, 150), (100, 154), (128, 150), (124, 158), (116, 162), (84, 162), (76, 158)], 0.6), "#C89A48", T=T,
            shadow=1, catch=False)                                                # and a thin brass lip under the visor
    S.shape(rpoly([(84, 128), (116, 128), (113, 142), (87, 142)], 4), fill="url(#gFurn)", T=T, shadow=0, side=False, catch=False,
            decor=strokes("M 80 133 L 120 133 M 80 138 L 120 138", "#3A3E48", 2.4))
    return S


# ==================================================================== mushroom folk
CAP, SPOT, FLESH = "#B5483A", "#F4E8D0", "#E8DCC4"


@piece("toadstool-brute", 118, "Toadstool brute", "Mushroom folk")
def toadstool_brute():
    S = Sprite("TOADSTOOL BRUTE (round 24, e24-arcane): mushroom folk seen from above: one great red cap with cream "
               "spots that is head and body together, its pale gills showing as a lip at the front edge, two small "
               "ochre caps sprouting from its back, and two thick pale stalk arms ending in stubby three-fingered "
               "hands. No face. #back (the back sprouts), #arm-l/#arm-r, #body. " + LAY)
    S.group("back", (100, 70), "sprouts on its back")
    for x, y, r, a in ((132, 40, 15, 25), (150, 58, 10, 0), (62, 50, 8, 0)):
        S.shape(ell(x, y, r, r * 0.86), "#C8964A", shadow=0,
                decor=f'<path d="{ell(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.28)}" fill="#F4E0B0" opacity="0.45"/>')
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 56, 112), "a stalk arm")
        x, y = 100 + s * 62, 158
        S.shape(band_taper([(100 + s * 54, 108), (100 + s * 66, 132), (x, y - 4)], 24, 20), FLESH, shadow=0,
                decor=strokes(f"M {100 + s * 58} 116 L {100 + s * 64} 140", "#C8B898", 2.5, 0.6))
        for dx, L in ((-8, 14), (0, 17), (8, 14)):
            S.shape(rr(x + dx, y + 6 + L / 2, 8, L, 4), shade(FLESH, 0.92), shadow=0)
        S.shape(blob([(x - 14, y - 8), (x, y - 12), (x + 14, y - 8), (x + 15, y + 6), (x, y + 12), (x - 15, y + 6)], 0.85),
                FLESH, shadow=3, decor=hi(x - 4, y - 4, 6, 4, 0.35))
    S.group("body")
    # the gills: a pale lip just under the cap's front edge
    S.shape(ell(100, 132, 50, 26), "#E2D2B0", shadow=0,
            decor=strokes(" ".join(f"M {f(100 + 36 * math.sin(math.radians(a)))} {f(132 + 14 * math.cos(math.radians(a)))} "
                                   f"L {f(100 + 56 * math.sin(math.radians(a)))} {f(132 + 26 * math.cos(math.radians(a)))}"
                                   for a in range(-50, 51, 10)), "#B8A27A", 2.2, 0.8))
    cap = blob([(100, 34), (136, 40), (162, 62), (170, 94), (158, 124), (130, 142), (100, 146), (70, 142), (42, 124),
                (30, 94), (38, 62), (64, 40)], 0.95)
    spots = [(76, 62, 11), (118, 56, 9), (144, 88, 10), (98, 96, 13), (62, 108, 8), (128, 124, 8), (52, 82, 6), (104, 132, 6)]
    S.shape(cap, CAP, shadow=4,
            decor="".join(f'<path d="{ell(x, y, r, r * 0.82)}" fill="{SPOT}"/>'                           f'<path d="{ell(x + r * 0.35, y + r * 0.2, r * 0.7, r * 0.62)}" fill="#D8C8A8" opacity="0.5"/>' for x, y, r in spots)
            + hi(70, 56, 26, 14, 0.2, a=-25))
    return S


if __name__ == "__main__":
    names = sys.argv[1:] or list(PIECES)
    for n in names:
        fn = PIECES[n][0]
        print(save(n, fn()).relative_to(ROOT).as_posix())


ARENAS = {"first3": ("ember", ["fire-elemental", "iron-golem", "toadstool-brute"])}

