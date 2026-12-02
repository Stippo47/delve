"""Round 24 art lane e24-arcane: fiend, eldritch, ooze, fey, mushroom and plant foes (demon brute, watcher, tar
ooze, pixie, sporeling, snapjaw)."""
from arcane import *


# ==================================================================== demon brute
@piece("demon-brute", 136, "Demon brute", "Fiends")
def demon_brute():
    S = Sprite("DEMON BRUTE (round 24, e24-arcane): the liked imp grown into a brute, in the imp's colours (violet hide, "
               "magenta wings, pale horns): a huge hunched violet back with two small folded magenta wings, a thick "
               "tail running straight back with the imp's spade tip, a heavy head pushed forward with two great pale "
               "horns curling out to the sides, no eyes, a glowing ember maw low on the face; two big fists with dark "
               "claws. #back (wings, tail), #arm-l/#arm-r, #body. " + LAY)
    HIDE, DHIDE, WING, HORN = "#8A62B8", "#5A3A80", "#C24E9E", "#E6DED2"
    S.group("back", (100, 70), "folded wings and a straight tail")
    S.shape(strip([(100, 70), (100, 44), (100, 20), (100, 2)], 8, taper=(0.9, 1.0)), DHIDE, shadow=0)
    S.shape(rpoly([(100, -8), (110, 6), (100, 14), (90, 6)], 3), WING, shadow=2)
    for s in (-1, 1):
        S.shape(blob([(100 + s * 30, 74), (100 + s * 52, 42), (100 + s * 80, 26), (100 + s * 88, 46), (100 + s * 80, 58),
                      (100 + s * 82, 72), (100 + s * 66, 78), (100 + s * 50, 84)], 0.7), WING, shadow=0,
                decor=strokes(f"M {100 + s * 34} 74 L {100 + s * 80} 32 M {100 + s * 50} 80 L {100 + s * 80} 56", "#7C125C", 2.6, 0.6))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 62, 108), "a big clawed fist")
        x, y = 100 + s * 54, 170
        S.shape(band_taper([(100 + s * 64, 104), (100 + s * 66, 138), (x, y - 8)], 34, 28), HIDE, shadow=0)
        for dx in (-11, 0, 11):
            S.shape(rpoly([(x + dx - 3.5, y + 10), (x + dx + 3.5, y + 10), (x + dx, y + 22)], 2), "#2E2238", shadow=0)
        S.shape(rr(0, 0, 34, 30, 13), HIDE, T=frame(x, y, s * 20), shadow=3, decor=hi(-6, -6, 8, 5, 0.3))
    S.group("body")
    S.shape(blob(sym([(100, 50), (56, 56), (22, 80), (16, 114), (34, 138), (100, 142)]), 0.9), HIDE, shadow=0,
            decor=strokes("M 100 56 L 100 100 M 66 70 Q 60 96 70 120 M 134 70 Q 140 96 130 120", DHIDE, 3, 0.4) + hi(70, 70, 22, 8, 0.2, a=-15))
    T = "translate(100 132) scale(0.56) translate(-100 -100)"
    for s in (-1, 1):   # horns curling out and back from the brow
        S.shape(band_taper([(100 + s * 34, 78), (100 + s * 66, 56), (100 + s * 96, 60), (100 + s * 112, 84), (100 + s * 104, 104)], 26, 6),
                HORN, T=T, shadow=3, decor=strokes(f"M {100 + s * 50} 60 L {100 + s * 56} 76 M {100 + s * 72} 52 L {100 + s * 76} 68 M {100 + s * 92} 58 L {100 + s * 92} 74", "#8A7A6A", 3, 0.5))
    S.shape(HEAD, HIDE, T=T, shadow=6, sop=0.4, decor=hi(86, 66, 16, 10, 0.2))
    S.shape(blob([(80, 130), (100, 126), (120, 130), (116, 142), (100, 146), (84, 142)], 0.8), fill="#2A1A34", T=T, shadow=0,
            side=False, decor=f'<path d="{ell(100, 138, 12, 5)}" fill="#FF8A3D"/><path d="{ell(100, 138, 6, 2.5)}" fill="#FFF0B0"/>')
    for s in (-1, 1):
        S.shape(rpoly([(100 + s * 12, 128), (100 + s * 18, 128), (100 + s * 15, 140)], 1.5), "#F2E8DA", T=T, shadow=0, side=False)
    return S


# ==================================================================== watcher (eldritch)
@piece("watcher", 112, "Watcher", "Eldritch")
def watcher():
    S = Sprite("WATCHER (round 24, e24-arcane): an eldritch floater seen from above: a soft fleshy violet orb with one huge "
               "eye looking up out of the top of it, heavy folded lids round the eye, a crown of short horn-nubs, and six "
               "tentacles trailing behind it, banded paler underneath. One eye, kept big and simple so it reads. "
               "#back (tentacles, sway), #body. " + LAY)
    FLESH, DFLESH, PALE = "#8E5E9E", "#5E3A6E", "#D8B8DE"
    S.group("back", (100, 96), "tentacles")
    for a, L, w, curl in ((-78, 54, 12, 16), (-48, 70, 13, 14), (-16, 80, 14, 12), (16, 80, 14, -12), (48, 70, 13, -14), (78, 54, 12, -16)):
        pts = []
        for i in range(7):
            t = i / 6
            ang = math.radians(180 + a + curl * math.sin(t * math.pi * 1.2))
            r = 36 + L * t
            pts.append((100 + r * math.sin(ang), 100 + r * math.cos(ang)))
        S.shape(band_taper(pts, w * 2, 3), FLESH, shadow=0,
                decor="".join(f'<path d="{circ(x, y, 2.6)}" fill="{PALE}" opacity="0.7"/>' for x, y in pts[2:6]))
    S.group("body")
    S.shape(circ(100, 104, 52), FLESH, shadow=0,
            decor=hi(76, 78, 18, 10, 0.2, a=-25))
    for a in (-50, -25, 0, 25, 50):   # horn nubs round the back of the crown
        x, y = 100 + 46 * math.sin(math.radians(180 + a)), 104 + 46 * math.cos(math.radians(180 + a))
        S.shape(rpoly([(-6, 0), (6, 0), (0, 14)], 2.5), "#E6DED2", T=f"translate({f(x)} {f(y)}) rotate({180 + a})", shadow=2)
    # the eye: lids, white, iris, slit pupil
    S.shape(ell(100, 108, 34, 26), DFLESH, shadow=4)
    S.add_def('<radialGradient id="gIris" cx="0.45" cy="0.42" r="0.6"><stop offset="0" stop-color="#F6F09A"/>'
              '<stop offset="0.6" stop-color="#C8D84A"/><stop offset="1" stop-color="#6E8E2A"/></radialGradient>')
    S.shape(ell(100, 108, 27, 19), "#F4EEE4", shadow=0,
            decor=f'<path d="{ell(100, 98, 27, 7)}" fill="#C8A8B8" opacity="0.5"/>')
    S.shape(circ(100, 110, 14), fill="url(#gIris)", shadow=0, side=False, catch=False,
            decor=f'<path d="{ell(100, 110, 3.6, 11)}" fill="#1E1428"/><path d="{circ(94, 104, 3.4)}" fill="#FFFFFF" opacity="0.9"/>')
    S.shape(blob([(66, 104), (80, 88), (100, 84), (120, 88), (134, 104), (120, 98), (100, 96), (80, 98)], 0.8), FLESH, shadow=3)
    return S


# ==================================================================== tar ooze
@piece("tar-ooze", 120, "Tar ooze", "Oozes")
def tar_ooze():
    S = Sprite("TAR OOZE (round 24, e24-arcane): a wide glossy puddle of black tar seen from above, its edge running in "
               "drips and lobes, two thick pseudopods reaching forward, bubbles swelling on its back and the things it "
               "has swallowed half-sunk in it (an old helm, a rib cage, a coin). No face. Wider and flatter than any "
               "slime. #arm-l/#arm-r (pseudopods), #body. " + LAY)
    TAR, DTAR = "#3E3644", "#221C28"
    S.add_def('<radialGradient id="gTar" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#5E5468"/>'
              '<stop offset="0.6" stop-color="#3A3240"/><stop offset="1" stop-color="#241E2A"/></radialGradient>')
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 34, 120), "a pseudopod")
        S.shape(band_taper([(100 + s * 34, 116), (100 + s * 46, 142), (100 + s * 40, 168)], 30, 20), fill="url(#gTar)", shadow=0,
                side=False, decor=hi(100 + s * 40 - 4, 150, 5, 9, 0.35, col="#D8D0E8"))
    S.group("body")
    body = blob([(30, 112), (22, 92), (34, 72), (30, 56), (48, 58), (62, 44), (82, 50), (100, 40), (118, 50), (138, 44),
                 (152, 58), (170, 56), (166, 76), (178, 94), (170, 114), (176, 132), (156, 138), (130, 150), (100, 148),
                 (70, 150), (44, 138), (24, 132)], 0.9)
    S.shape(body, fill="url(#gTar)", shadow=0, side=False,
            decor=f'<path d="{ell(80, 62, 26, 7)}" fill="#D8D0E8" opacity="0.22" transform="rotate(-12 80 62)"/>')
    # half-sunk things: a helm, ribs, a coin
    S.shape(blob([(52, 90), (60, 76), (76, 74), (84, 86), (78, 98), (58, 100)], 0.9), "#8E96A4", shadow=0,
            decor=strokes("M 56 92 L 80 90", "#5E6472", 2.6, 0.8))
    S.shape(rr(130, 98, 30, 22, 6), "#E6DCC4", shadow=0,
            decor=strokes("M 118 92 L 142 92 M 118 98 L 142 98 M 118 104 L 142 104", "#A89C84", 2.2, 0.8))
    S.shape(ell(108, 74, 7, 5), "#F2B53A", shadow=0)
    S.raw(f'<path d="{ell(56, 100, 26, 5)} {ell(130, 110, 20, 4)}" fill="{DTAR}" opacity="0.7"/>')   # tar lapping over them
    for x, y, r in ((96, 102, 9), (150, 74, 6), (66, 124, 5), (114, 126, 4)):
        S.shape(circ(x, y, r), fill="url(#gTar)", shadow=2, side=False, decor=hi(x - r * 0.35, y - r * 0.4, r * 0.35, r * 0.25, 0.7, col="#FFFFFF"))
    return S


# ==================================================================== pixie
@piece("pixie", 64, "Pixie", "Fey")
def pixie():
    S = Sprite("PIXIE (round 24, e24-arcane): a tiny fey seen from above: four big dragonfly wings, pale and veined, a "
               "small body in a dress of a folded petal, a mop of hair that is a rose-pink flower, and two little hands. No eyes. #back (wings, flutter), #arm-l/#arm-r, #body. " + LAY)
    WING, PET, HAIR = "#DFF4F0", "#8EC86A", "#E888B0"
    S.group("back", (100, 96), "dragonfly wings")
    for s in (-1, 1):
        for a, L, w in ((38, 84, 22), (78, 70, 18)):
            T = f"translate({100 + s * 8} 96) rotate({180 + a if s > 0 else 180 - a})"
            S.shape(ell(0, L / 2, w, L / 2), fill=WING, T=T, shadow=0, side=False,
                    over=f"url(#{S._grad('#9BC8C0', 'side')})",
                    decor=strokes(f"M 0 4 L 0 {L - 6} M 0 {L * 0.3} L {w * 0.6} {L * 0.5} M 0 {L * 0.5} L -{w * 0.6} {L * 0.7}", "#9BC8C0", 2, 0.8))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 24, 112), "a little hand")
        S.shape(band_taper([(100 + s * 24, 110), (100 + s * 36, 132)], 12, 10), "#F2C7A0", shadow=0)
        S.shape(circ(100 + s * 38, 140, 9), fill="url(#gHand)", shadow=2, side=False)
    S.group("body")
    S.shape(blob([(68, 112), (78, 86), (100, 78), (122, 86), (132, 112), (120, 136), (100, 142), (80, 136)], 0.9), PET, shadow=0,
            decor=strokes("M 100 82 L 100 136 M 80 96 Q 90 116 84 134 M 120 96 Q 110 116 116 134", "#5E9A44", 2.6, 0.5))
    S.shape(cloud(100, 112, 24, 7, 0.7, 10), HAIR, shadow=5,
            decor=f'<path d="{circ(100, 112, 9)}" fill="#C25A88" opacity="0.6"/>' + hi(92, 104, 7, 5, 0.35))
    return S


# ==================================================================== sporeling
@piece("sporeling", 82, "Sporeling", "Mushroom folk")
def sporeling():
    S = Sprite("SPORELING (round 24, e24-arcane): the toadstool brute's small cousin seen from above: a "
               "funnel cap of golden chanterelle with a frilled wavy rim and ridges running into its hollow (a "
               "different mushroom, never a small copy of the brute) and little stalk arms. No face. #arm-l/#arm-r, #body. " + LAY)
    CAP, DCAP, FLESH = "#B88A5A", "#7E5A3A", "#EADCC0"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 40, 112), "stalk arm")
        S.shape(band_taper([(100 + s * 40, 108), (100 + s * 52, 132), (100 + s * 48, 148)], 16, 14), FLESH, shadow=0)
        S.shape(circ(100 + s * 48, 152, 11), FLESH, shadow=2, decor=hi(100 + s * 48 - 3, 148, 4, 3, 0.4))
    S.group("body")
    # a chanterelle: a funnel cap with a wavy, frilled rim and ridges running down into its hollow middle
    rim = []
    for i in range(72):
        a = math.radians(i * 5)
        r = 46 + 3 * math.sin(i * 5 * 9 * math.pi / 180) + 1.5 * math.sin(i * 5 * 4 * math.pi / 180)
        rim.append((100 + r * math.sin(a), 104 + r * 0.94 * math.cos(a)))
    S.add_def('<radialGradient id="gChant" cx="0.5" cy="0.5" r="0.55"><stop offset="0" stop-color="#B07A2E"/>'
              '<stop offset="0.4" stop-color="#E0A048"/><stop offset="0.85" stop-color="#F0BC64"/><stop offset="1" stop-color="#D8963E"/></radialGradient>')
    S.shape(blob(rim, 0.9), fill="url(#gChant)", over=side(S, CAP), shadow=0,
            decor=strokes(" ".join(f"M {f(100 + 14 * math.sin(math.radians(a)))} {f(104 + 13 * math.cos(math.radians(a)))} "
                                   f"L {f(100 + 42 * math.sin(math.radians(a + 6)))} {f(104 + 40 * math.cos(math.radians(a + 6)))}"
                                   for a in range(0, 360, 30)), "#B87A30", 2.4, 0.45)
            + hi(84, 84, 12, 7, 0.3))
    return S


# ==================================================================== snapjaw
@piece("snapjaw", 128, "Snapjaw", "Plants")
def snapjaw():
    S = Sprite("SNAPJAW (round 24, e24-arcane): a walking flytrap in the Ent's family seen from above: a rosette of broad "
               "leaves spread behind it like the Ent's crown, a thick green stalk, and a great two-lobed trap for a head "
               "held open forward, red inside, its rim lined with pale spines; two root-claw feet-hands at the sides in "
               "the Ent's bark. No eyes. #back (leaf rosette), #arm-l/#arm-r (roots), #body. " + LAY)
    LEAF, DLEAF, BARK, TRAP, MAW = "#6EA048", "#4A7A34", "#7E5E40", "#8AB04E", "#C8453D"
    S.group("back", (100, 80), "leaf rosette")
    for a in (-70, -40, -12, 16, 44, 72):
        T = f"translate(100 88) rotate({180 + a})"
        L = 70 if abs(a) < 30 else 58
        S.shape(blob([(0, 0), (16, L * 0.3), (18, L * 0.6), (0, L), (-18, L * 0.6), (-16, L * 0.3)], 0.85), LEAF if abs(a) < 30 else DLEAF,
                T=T, shadow=0, decor=strokes(f"M 0 6 L 0 {L - 8}", "#3E6A2A", 2.6, 0.6))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 46, 104), "a root claw")
        S.shape(band_taper([(100 + s * 40, 100), (100 + s * 58, 126), (100 + s * 56, 150)], 22, 16), BARK, shadow=0)
        for dx, L in ((-7, 16), (0, 20), (7, 16)):
            S.shape(band_taper([(100 + s * 56 + dx, 150), (100 + s * 56 + dx * 1.6, 150 + L)], 7, 3), shade(BARK, 0.85), shadow=0)
        S.shape(circ(100 + s * 56, 150, 11), BARK, shadow=2)
    S.group("body")
    S.shape(circ(100, 96, 30), "#6E8E3E", shadow=0, decor=hi(90, 86, 10, 6, 0.2))
    for s in (-1, 1):   # the two trap lobes, hinged at the stalk, opening out to the sides
        lobe = blob([(100, 102), (100 + s * 20, 96), (100 + s * 44, 110), (100 + s * 52, 138), (100 + s * 40, 162), (100 + s * 14, 166),
                     (100 + s * 6, 140)], 0.9)
        S.shape(lobe, TRAP, shadow=4,
                decor=f'<path d="{blob([(100 + s * 6, 112), (100 + s * 22, 110), (100 + s * 38, 124), (100 + s * 42, 144), (100 + s * 32, 156), (100 + s * 14, 156), (100 + s * 8, 136)], 0.9)}" fill="{MAW}"/>'
                + hi(100 + s * 30, 112, 8, 5, 0.25))
        for i in range(6):   # pale spines round the outer rim
            t = i / 5
            x = 100 + s * (44 + 8 * math.sin(t * math.pi)) - s * 6 * t
            y = 112 + 46 * t
            S.shape(rpoly([(0, -3.5), (13, 0), (0, 3.5)], 1.2), "#F2EAD0", T=f"translate({f(x)} {f(y)}) rotate({0 if s > 0 else 180} 0 0) rotate({s * (20 * t - 10)})",
                    shadow=0, side=False)
    return S


# ==================================================================== bramble brute
def thorn_hand(S, cx, cy, a, col):
    """The Ent's gnarled wooden hand (grove8.wood_hand), in vine, with a thorn on the knuckle."""
    T = frame(cx, cy, a)
    for dx, L in ((-8, 16), (0, 20), (8, 16)):
        S.shape(blob([(dx - 3.5, 4), (dx + 3.5, 4), (dx + 2, L), (dx, L + 4), (dx - 2, L)], 0.7), shade(col, 0.85), T=T, shadow=0)
    S.shape(blob([(-15, -12), (0, -16), (15, -12), (16, 4), (8, 12), (-8, 12), (-16, 4)], 0.85), col, T=T, shadow=3,
            decor=f'<path d="{ell(-5, -4, 4, 3)}" fill="{shade(col, 0.7)}" opacity="0.6"/>')
    S.shape(rpoly([(-4, -12), (4, -12), (0, -24)], 1.5), "#E8DCC0", T=T, shadow=1, side=False)


@piece("bramble-brute", 132, "Bramble brute", "Plants")
def bramble_brute():
    S = Sprite("BRAMBLE BRUTE (round 24, e24-arcane): a hunched beast of woven bramble in the Ent's family, seen from "
               "above: one mass of dark green-brown vines wound round each other, pale thorns all along its outline, a "
               "single big wild rose blooming on one shoulder and a bud on the other side's back, a hooded head of "
               "tangled vine with the Ent's dark knot-hole mouth under it, and two thorned wooden hands. No eyes. "
               "#arm-l/#arm-r, #body. " + LAY)
    VINE, DVINE, THORN, ROSE = "#5E7A3E", "#3E5228", "#E8DCC0", "#D8506E"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 58, 104), "a vine arm and thorned hand")
        S.shape(band_taper([(100 + s * 58, 100), (100 + s * 70, 128), (100 + s * 60, 152)], 28, 22), VINE, shadow=0,
                decor=strokes(f"M {100 + s * 52} 106 Q {100 + s * 76} 120 {100 + s * 58} 146 M {100 + s * 70} 104 Q {100 + s * 56} 124 {100 + s * 66} 146",
                              DVINE, 3, 0.6))
        thorn_hand(S, 100 + s * 58, 162, s * -6, "#6E5A3E")
    S.group("body")
    outline = [(24, 110), (28, 80), (52, 58), (84, 48), (116, 48), (148, 58), (172, 80), (176, 110), (160, 134), (130, 144),
               (100, 146), (70, 144), (40, 134)]
    for i in range(len(outline)):   # thorns poking out all round the back edge
        (x0, y0), (x1, y1) = outline[i], outline[(i + 1) % len(outline)]
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        if my > 120:
            continue
        ang = math.degrees(math.atan2(my - 100, mx - 100)) - 90
        S.shape(rpoly([(-5, 0), (5, 0), (0, 15)], 1.5), THORN, T=f"translate({f(mx)} {f(my)}) rotate({f(ang)}) translate(0 -4)", shadow=0, side=False)
    S.shape(blob(outline, 0.9), "#46582E", shadow=0, decor=hi(70, 64, 24, 8, 0.12, a=-15))
    # thick vines wound over the dark core, each casting its shadow on what is under it, thorns along them
    vines = [[(28, 104), (52, 72), (90, 56), (130, 56)], [(172, 106), (150, 74), (112, 62), (72, 70)],
             [(40, 128), (70, 98), (112, 88), (160, 92)], [(160, 128), (128, 104), (84, 106), (44, 112)],
             [(98, 48), (88, 76), (96, 104)]]
    for i, sp in enumerate(vines):
        pts = curve(sp[0], sp[1], sp[2], 7) + ([sp[3]] if len(sp) > 3 else [])
        S.shape(band_taper(pts, 15, 11), VINE, shadow=3,
                decor=strokes("M " + " L ".join(f"{f(x)} {f(y - 2)}" for x, y in pts[1:-1]), "#8EA65E", 2.2, 0.5))
        for j in (2, 4):
            (x0, y0), (x1, y1) = pts[j - 1], pts[j + 1]
            ang = math.degrees(math.atan2(y1 - y0, x1 - x0)) + (180 if (i + j) % 2 else 0)
            S.shape(rpoly([(-4, 0), (4, 0), (0, 12)], 1.2), THORN, T=f"translate({f(pts[j][0])} {f(pts[j][1])}) rotate({f(ang - 90)}) translate(0 5)",
                    shadow=1, side=False)
    # one wild rose on the left shoulder, a bud at the right of the back (never a matched pair: they'd read as eyes)
    S.shape(cloud(58, 84, 15, 6, 0.8, 10), ROSE, shadow=4,
            decor=strokes("M 58 84 m -2 0 a 2.5 2.5 0 1 1 4 2 a 6 6 0 1 1 -9 -5 a 10 10 0 1 1 13 9", "#9A2844", 2.4, 0.75)
            + hi(52, 78, 5, 3, 0.3))
    S.shape(ell(142, 66, 6, 8), ROSE, T="rotate(30 142 66)", shadow=3)
    S.shape(blob([(136, 72), (142, 62), (148, 72), (142, 78)], 0.8), "#6E9A44", shadow=0)
    # the hooded head: tangled vine over a dark hollow, pushed forward
    S.shape(blob([(100, 96), (126, 102), (136, 124), (128, 148), (100, 158), (72, 148), (64, 124), (74, 102)], 0.9), "#6A8648",
            shadow=6, sop=0.4,
            decor=strokes("M 72 118 Q 100 98 130 116 M 70 132 Q 96 112 134 130", DVINE, 4, 0.55) + hi(88, 108, 10, 5, 0.2))
    S.shape(blob([(90, 140), (100, 137), (110, 140), (112, 149), (100, 154), (88, 149)], 0.9), fill="#241C1A", shadow=0, side=False)
    return S
