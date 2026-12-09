"""Round 25 art lane r25-arcane: the fiends and growing things redone (replaces round 24's wild.py pieces of the same
name; wild.py stays for the ones not redone here)."""
from arcane import *
import wild  # noqa: F401  (registers round 24's pieces first; the ones below replace them)


def mix(a, b, t):
    """Colour a moved t of the way to colour b (things sunk in tar take its colour)."""
    A, B = [int(a[i:i + 2], 16) for i in (1, 3, 5)], [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02X%02X%02X" % tuple(round(x + (y - x) * t) for x, y in zip(A, B))


# ==================================================================== tar ooze
@piece("tar-ooze", 120, "Tar ooze", "Oozes")
def tar_ooze():
    S = Sprite("TAR OOZE (round 25, r25-arcane): a wide, low puddle of black tar seen from above, its edge in a few soft "
               "round lobes, with the things it has swallowed half-sunk in it: an old helm, a rib cage, a coin. Round 25 "
               "(the designer: 'Good in theory but some things take from it like arms. And things in it aren't tinted. And "
               "weird blobs of shading'): no arms (the body alone, like the game's slime; the game squashes it whole), "
               "everything in it stained the tar's colour, matte: the house shading only, no shine, no bubble glints. "
               "#body only. " + LAY)
    TAR = "#4A4254"
    S.group("body")
    body = blob([(26, 108), (24, 84), (40, 64), (62, 54), (84, 56), (100, 46), (118, 52), (140, 52), (162, 64), (176, 86),
                 (174, 110), (178, 128), (160, 144), (132, 150), (100, 156), (68, 152), (42, 146), (24, 130)], 0.95)
    S.shape(body, TAR, shadow=0)
    stain = lambda c, t=0.55: mix(c, "#2E2834", t)
    # an old helm, sunk on its side up to the brim, at the front left (iron stained dark, a dull visor slot); a sword
    # sunk point-first at the back right, tipped over, only its crossguard, grip and pommel out; a coin beside it.
    # Each is drawn as just the part above the tar (its lower edge is the tar line) and casts the usual contact shadow
    # onto the tar. (Placed off any face pattern: two things side by side over a third read as eyes over a mouth.)
    S.shape("M 44 124 C 42 108 52 96 66 95 C 80 94 90 104 89 118 C 80 115 72 121 64 119 C 56 118 50 124 44 124 Z",
            stain("#8E96A4"), shadow=3, sop=0.35,
            decor=f'<path d="{rr(66, 108, 24, 5, 2.5)}" fill="#2A2430" transform="rotate(-6 66 108)"/>')
    TS = frame(128, 92, 150)
    S.shape(rr(0, 0, 40, 8, 4), stain("#8E7A5A", 0.5), T=TS, shadow=3, sop=0.35)
    S.shape(rr(0, 16, 9, 26, 4), stain("#6A4E3A", 0.45), T=TS, shadow=2, sop=0.35)
    S.shape(circ(0, 31, 6.5), stain("#C9D2DE"), T=TS, shadow=2, sop=0.35)
    S.shape("M 142 106 A 8 6 0 0 1 158 106 Q 150 109 142 106 Z", stain("#F2B53A", 0.45), shadow=2, sop=0.35)
    return S


# ==================================================================== demon brute
@piece("demon-brute", 136, "Demon brute", "Fiends")
def demon_brute():
    S = Sprite("DEMON BRUTE (round 25, r25-arcane): the liked imp grown into a brute, in the imp's colours: a huge hunched "
               "violet back with two small folded magenta wings, the tail running straight back on its own part "
               "(procedural animation bends it), a heavy head pushed forward with two pale horns growing back out of "
               "its brow, and big clawed fists (no arms). Round 25 (the designer: 'No teeth where the eye would go for "
               "this body type. Larger eye, top half of eye slightly bowed up. Like a waning gibbous. Maybe eye a bit "
               "more up too'): one big eye, set higher, its top edge a full round arch and its lower edge a shallow "
               "curve; flat painted ember colour, no glow, no teeth. #back (the tail), #arm-l/#arm-r, #body. " + LAY)
    HIDE, DHIDE, WING, HORN = "#8A62B8", "#5A3A80", "#C24E9E", "#E6DED2"
    S.group("back", (100, 64), "the tail, straight back (its own part, so it can be posed)")
    S.shape(strip([(100, 72), (100, 46), (100, 22), (100, 4)], 9, taper=(0.9, 1.0)), DHIDE, shadow=0)
    S.shape(rpoly([(100, -8), (112, 6), (100, 16), (88, 6)], 3), WING, shadow=2)
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 58, 128), "a big clawed fist")
        x, y = 100 + s * 58, 160
        for dx in (-11, 0, 11):   # three dark claws growing out of the fist's front edge
            S.shape(rpoly([(dx - 4.5, 8), (dx + 4.5, 8), (dx + 1, 24), (dx - 1, 24)], 2), "#3A2A48", T=frame(x, y, s * 16), shadow=0)
        S.shape(rr(0, 0, 36, 32, 14), HIDE, T=frame(x, y, s * 16), shadow=4)
    S.group("body")
    for s in (-1, 1):   # round 24's wings, kept (not faulted): spread out behind the shoulders, under the hump
        S.shape(blob([(100 + s * 30, 74), (100 + s * 52, 42), (100 + s * 80, 26), (100 + s * 88, 46), (100 + s * 80, 58),
                      (100 + s * 82, 72), (100 + s * 66, 78), (100 + s * 50, 84)], 0.7), WING, shadow=0,
                decor=strokes(f"M {100 + s * 34} 74 L {100 + s * 80} 32 M {100 + s * 50} 80 L {100 + s * 80} 56", "#8E2A6E", 2.6, 0.55))
    S.shape(blob(sym([(100, 54), (60, 60), (26, 84), (20, 116), (38, 140), (100, 144)]), 0.9), HIDE, shadow=3)
    T = "translate(100 124) scale(0.64) translate(-100 -100)"
    for s in (-1, 1):   # horns growing back out of the brow (drawn first: the head covers their roots)
        S.shape(band_taper([(100 + s * 26, 78), (100 + s * 50, 58), (100 + s * 64, 32)], 32, 8, 0.9),
                HORN, T=T, shadow=0)
    S.shape(HEAD, HIDE, T=T, shadow=6, sop=0.4)
    # the eye: higher on the head, a full round arch on top and a shallow curve below (a waning gibbous on its side)
    S.shape("M 66 104 A 34 34 0 0 1 134 104 Q 100 124 66 104 Z", fill="#2A1A34", T=T, shadow=0, side=False)
    S.shape("M 72 104 A 28 28 0 0 1 128 104 Q 100 119 72 104 Z", fill="#F59A3E", T=T, shadow=0, side=False,
            decor='<path d="M 100 80 C 105 88 105 104 100 112 C 95 104 95 88 100 80 Z" fill="#2A1A34"/>')
    return S


# ==================================================================== watcher
@piece("watcher", 112, "Watcher", "Eldritch")
def watcher():
    S = Sprite("WATCHER (round 25, r25-arcane; picked, with the designer's notes: 'Eye a bit more forward. Spikes on head "
               "aren't great. Maybe bigger eye'): an eldritch floater seen from above: a soft fleshy violet orb, one huge "
               "eye now bigger and set forward on the orb, two big horns sweeping back out of the crown (round 24's "
               "ring of small nubs gone; each horn grows out of the orb, its root covered by it), six tentacles trailing "
               "behind. The eye is painted (no glint, no glow). #back (tentacles, sway), #body. " + LAY)
    FLESH, DFLESH, PALE, HORN = "#8E5E9E", "#5E3A6E", "#D8B8DE", "#E6DED2"
    S.group("back", (100, 96), "tentacles")
    for a, L, w, curl in ((-92, 50, 12, 16), (-68, 64, 13, 14), (-44, 72, 13, 12), (44, 72, 13, -12), (68, 64, 13, -14), (92, 50, 12, -16)):
        pts = []
        for i in range(7):
            t = i / 6
            ang = math.radians(180 + a + curl * math.sin(t * math.pi * 1.2))
            r = 36 + L * t
            pts.append((100 + r * math.sin(ang), 100 + r * math.cos(ang)))
        S.shape(band_taper(pts, w * 2, 3), FLESH, shadow=0,
                decor="".join(f'<path d="{circ(x, y, 2.8)}" fill="{PALE}" opacity="0.6"/>' for x, y in pts[2:5]))
    S.group("body")
    for s in (-1, 1):   # two big horns sweeping back and out (drawn first: the orb covers their roots)
        pts = []
        for i in range(7):
            t = i / 6
            ang = math.radians(180 - s * (14 + 12 * t * t))
            r = 36 + 52 * t
            pts.append((100 + r * math.sin(ang), 104 + r * math.cos(ang)))
        S.shape(band_taper(pts, 24, 5, 0.9), HORN, shadow=3)
    S.shape(circ(100, 104, 52), FLESH, shadow=0)
    # the eye: forward on the orb and bigger; heavy lids, white, iris, slit pupil
    S.shape(ell(100, 122, 40, 31), DFLESH, shadow=4)
    S.add_def('<radialGradient id="gIris" cx="0.45" cy="0.42" r="0.6"><stop offset="0" stop-color="#F6F09A"/>'
              '<stop offset="0.6" stop-color="#C8D84A"/><stop offset="1" stop-color="#6E8E2A"/></radialGradient>')
    S.shape(ell(100, 122, 33, 24), "#F4EEE4", shadow=0, decor=f'<path d="{ell(100, 110, 33, 8)}" fill="#C8A8B8" opacity="0.5"/>')
    S.shape(circ(100, 125, 17), fill="url(#gIris)", shadow=0, side=False, catch=False,
            decor=f'<path d="{ell(100, 125, 4.4, 13.5)}" fill="#1E1428"/>')
    S.shape(blob([(60, 118), (78, 98), (100, 93), (122, 98), (140, 118), (122, 110), (100, 108), (78, 110)], 0.8), FLESH, shadow=3)
    return S


# ==================================================================== mushroom folk
CAPC, SPOT, MFLESH = "#B5483A", "#F4E8D0", "#E8DCC4"


def mitt(S, x, y, a, col, w=26, h=24):
    """A creature's hand the heroes' way: a soft rounded fist, no fingers, no arm."""
    S.shape(rr(0, 0, w, h, 10), col, T=frame(x, y, a), shadow=3)


@piece("toadstool-brute", 118, "Toadstool brute", "Mushroom folk")
def toadstool_brute():
    S = Sprite("TOADSTOOL BRUTE (round 25, r25-arcane; the designer: 'No arms. Hands are weird'): mushroom folk seen from "
               "above: one great red cap with cream spots that is head and body together, its pale gills a lip at the "
               "front edge; two plain rounded mitts of pale mushroom flesh tucked under the cap's front edge, the way the "
               "heroes' and the troll's fists sit (no stalk arms, no fingers). No face. #arm-l/#arm-r, #body. " + LAY)
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 50, 128), "a mitt of mushroom flesh")
        mitt(S, 100 + s * 54, 150, s * 14, MFLESH, 28, 26)
    S.group("body")
    S.shape(ell(100, 132, 50, 26), "#E2D2B0", shadow=0,
            decor=strokes(" ".join(f"M {f(100 + 36 * math.sin(math.radians(a)))} {f(132 + 14 * math.cos(math.radians(a)))} "
                                   f"L {f(100 + 56 * math.sin(math.radians(a)))} {f(132 + 26 * math.cos(math.radians(a)))}"
                                   for a in range(-50, 51, 10)), "#B8A27A", 2.2, 0.8))
    cap = blob([(100, 34), (136, 40), (162, 62), (170, 94), (158, 124), (130, 142), (100, 146), (70, 142), (42, 124),
                (30, 94), (38, 62), (64, 40)], 0.95)
    spots = [(76, 62, 11), (118, 56, 9), (144, 88, 10), (98, 96, 13), (60, 108, 8), (128, 122, 8)]
    S.shape(cap, CAPC, shadow=4,
            decor="".join(f'<path d="{ell(x, y, r, r * 0.82)}" fill="{SPOT}"/>' for x, y, r in spots))
    return S


@piece("sporeling", 82, "Sporeling", "Mushroom folk")
def sporeling():
    S = Sprite("SPORELING (round 25, r25-arcane; the designer: 'No arms. Overall a little strange'): the toadstool brute's "
               "small cousin seen from above, now plainly a mushroom: a smooth violet fairy cap (no spots: not a small "
               "copy of the brute) with a paler rim, its cream gills showing as a lip at the front, and two little "
               "rounded mitts tucked under the front edge (round 24's frilled funnel cap and stalk arms gone). No face. "
               "#arm-l/#arm-r, #body. " + LAY)
    CAPB, RIM = "#7E66B4", "#B4A2DE"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 40, 128), "a little mitt")
        mitt(S, 100 + s * 42, 146, s * 14, MFLESH, 24, 22)
    S.group("body")
    S.shape(ell(100, 128, 40, 20), "#EADCB0", shadow=0,                       # the gills, a lip under the cap's front
            decor=strokes(" ".join(f"M {f(100 + 26 * math.sin(math.radians(a)))} {f(128 + 10 * math.cos(math.radians(a)))} "
                                   f"L {f(100 + 40 * math.sin(math.radians(a)))} {f(128 + 20 * math.cos(math.radians(a)))}"
                                   for a in range(-60, 61, 15)), "#B8A27A", 2, 0.8))
    S.shape(circ(100, 100, 42), CAPB, shadow=4,
            decor=f'<path d="{circ(100, 100, 42)} {circ(100, 97, 33)}" fill="{RIM}" fill-rule="evenodd" opacity="0.75"/>')
    return S


# ==================================================================== bramble brute
def thorn(S, x, y, ang, L=13, w=4.5, col="#E8DCC0", shadow=1):
    """A thorn growing out of a surface at (x, y), pointing along ang (degrees, 0 = +x)."""
    S.shape(rpoly([(-w, 0), (w, 0), (w * 0.22, L), (-w * 0.22, L)], 1.8), col, T=f"translate({f(x)} {f(y)}) rotate({f(ang - 90)})", shadow=shadow, side=False)


def rose(S, x, y, r=13):
    """A wild rose, flat and clean: five round petals, a yellow middle (paint, no swirl)."""
    pet = " ".join(circ(x + r * 0.55 * math.cos(math.radians(a - 90)), y + r * 0.55 * math.sin(math.radians(a - 90)), r * 0.52)
                   for a in range(0, 360, 72))
    S.shape(pet, "#E46A88", shadow=4)
    S.shape(circ(x, y, r * 0.3), "#F4C850", shadow=1, side=False)


@piece("bramble-brute", 132, "Bramble brute", "Plants")
def bramble_brute():
    S = Sprite("BRAMBLE BRUTE (round 25, r25-arcane; the designer: 'Good when looking from afar. But close up ... alignment "
               "/ vine shapes. Flower is meh. Also don't like head'): a hunched beast of bramble in the Ent's family seen "
               "from above: a dark tangle with four thick vines of even width woven over the back, two each way, with "
               "their thorns set along its outer edge and pointing along it; one wild rose of five round petals on a "
               "shoulder; a head that is a knot of old bramble wood with two great thorns "
               "sweeping back from it like horns (no face); the Ent's wooden hands with a thorn at each knuckle, no arms. #arm-l/#arm-r, #body. " + LAY)
    VINE, DVINE, CORE, WOOD = "#5E7A3E", "#3E5228", "#3E4A2A", "#6E5A3E"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 52, 126), "a thorned wooden hand")
        x, y = 100 + s * 58, 154
        T = frame(x, y, s * 8)
        for dx, L in ((-8, 16), (0, 20), (8, 16)):
            S.shape(blob([(dx - 3.5, 4), (dx + 3.5, 4), (dx + 2, L), (dx, L + 4), (dx - 2, L)], 0.7), shade(WOOD, 0.85), T=T, shadow=0)
        S.shape(blob([(-16, -12), (0, -16), (16, -12), (17, 4), (8, 12), (-8, 12), (-17, 4)], 0.85), WOOD, T=T, shadow=3)
        thorn(S, *to_global(x, y, s * 8, -s * 10, -10), -90 - s * 30, 12, 4)
    S.group("body")
    core = blob([(26, 110), (30, 80), (54, 58), (100, 46), (146, 58), (170, 80), (174, 110), (158, 134), (128, 144),
                 (100, 146), (72, 144), (42, 134)], 0.92)
    S.shape(core, CORE, shadow=0)
    # four vines of even width woven over the back: two running one way across it, two the other, each a clean
    # curve, the ones drawn later lying over the earlier (a weave, not stripes); thorns on each vine's outer edge,
    # pointing along it, the same size and spacing everywhere
    vines = [((30, 118), (70, 60), (128, 50)), ((170, 118), (130, 60), (72, 50)), ((40, 136), (98, 86), (164, 80)),
             ((160, 136), (102, 86), (36, 80))]
    for i, (p0, p1, p2) in enumerate(vines):
        sp = curve(p0, p1, p2, 9)
        S.shape(band(sp, 8), VINE if i % 2 == 0 else "#6A8648", shadow=3,
                decor=strokes("M " + " L ".join(f"{f(x)} {f(y + 3.5)}" for x, y in sp[1:-1]), DVINE, 2.4, 0.4))
        for j in (2, 5):
            (x0, y0_), (x1, y1) = sp[j - 1], sp[j + 1]
            ang = math.degrees(math.atan2(y1 - y0_, x1 - x0))
            nx, ny = (y1 - y0_), -(x1 - x0)
            d = math.hypot(nx, ny) or 1
            sgn = -1 if ny / d > 0 else 1   # the outer edge: the side facing back (-y)
            thorn(S, sp[j][0] + sgn * nx / d * 7, sp[j][1] + sgn * ny / d * 7, ang + (-40 if sgn > 0 else 40) + (180 if p0[0] > 100 else 0), 12, 4.5)
    rose(S, 50, 92, 13)
    # the head (p25-foes polish: the rose hip, a round red ball with a star of green sepals, read as a tomato): now a
    # knot of the bramble's old wood, the same wood as its hands, a blunt wedge pointing forward, and two great thorns
    # growing out of its back corners and hooking back like short horns (drawn first: the head covers their
    # roots). Plain wood, like the hands (thorns on its crown were tried: three pale points read as a face). No face.
    for s in (-1, 1):
        pts = [(100 + s * 20, 120), (100 + s * 31, 109), (100 + s * 38, 98), (100 + s * 40, 88)]
        S.shape(band_taper(pts, 16, 2.2, 0.9), "#E8DCC0", shadow=3)
    head = blob([(100, 102), (118, 106), (130, 118), (129, 134), (120, 148), (108, 158), (100, 161), (92, 158), (80, 148),
                 (71, 134), (70, 118), (82, 106)], 0.95)
    S.shape(head, WOOD, shadow=6, sop=0.4)
    return S


# ==================================================================== snapjaw
@piece("snapjaw", 128, "Snapjaw", "Plants")
def snapjaw():
    S = Sprite("SNAPJAW (round 25, r25-arcane; not reached by the designer, the round 25 lessons applied): a walking "
               "flytrap in the Ent's family seen from above: a rosette of broad leaves behind like the Ent's crown, a "
               "thick stalk, a great two-lobed trap for a head held open forward, red inside, four big pale spines along "
               "each lobe's rim (round 24's twelve small ones were fussy), two root-claw hands with no arms. No eyes. "
               "#back (leaf rosette), #arm-l/#arm-r (roots), #body. " + LAY)
    LEAF, DLEAF, BARK, TRAP, MAW = "#6EA048", "#4A7A34", "#7E5E40", "#8AB04E", "#C8453D"
    S.group("back", (100, 80), "leaf rosette")
    for a in (-70, -40, -12, 16, 44, 72):
        T = f"translate(100 88) rotate({180 + a})"
        L = 70 if abs(a) < 30 else 58
        S.shape(blob([(0, 0), (16, L * 0.3), (18, L * 0.6), (0, L), (-18, L * 0.6), (-16, L * 0.3)], 0.85), LEAF if abs(a) < 30 else DLEAF,
                T=T, shadow=0, decor=strokes(f"M 0 6 L 0 {L - 8}", "#3E6A2A", 2.6, 0.6))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 50, 126), "a root claw")
        x, y = 100 + s * 58, 148
        for dx, L in ((-8, 18), (0, 22), (8, 18)):
            S.shape(band_taper([(x + dx, y + 4), (x + dx * 1.5, y + 4 + L)], 8, 3), shade(BARK, 0.85), shadow=0)
        S.shape(circ(x, y, 13), BARK, shadow=3)
    S.group("body")
    S.shape(circ(100, 96, 30), "#6E8E3E", shadow=0)
    for s in (-1, 1):   # the two trap lobes, hinged at the stalk, opening out to the sides
        lobe = blob([(100, 102), (100 + s * 20, 96), (100 + s * 44, 110), (100 + s * 52, 138), (100 + s * 40, 162), (100 + s * 14, 166),
                     (100 + s * 6, 140)], 0.9)
        for i in range(4):   # big pale spines along the outer rim (drawn first: the lobe covers their roots)
            t = (i + 0.5) / 4
            x = 100 + s * (48 + 6 * math.sin(t * math.pi)) - s * 8 * t
            y = 114 + 44 * t
            thorn(S, x, y, (0 if s > 0 else 180) + s * (24 * t - 8), 18, 5, "#F2EAD0", 0)
        S.shape(lobe, TRAP, shadow=4,
                decor=f'<path d="{blob([(100 + s * 6, 112), (100 + s * 22, 110), (100 + s * 38, 124), (100 + s * 42, 144), (100 + s * 32, 156), (100 + s * 14, 156), (100 + s * 8, 136)], 0.9)}" fill="{MAW}"/>')
    return S


# ==================================================================== pixie
@piece("pixie", 64, "Pixie", "Fey")
def pixie():
    S = Sprite("PIXIE (round 25, r25-arcane; the designer: 'I don't know what I'm looking at. Prob no arms'): a tiny fey "
               "person, built the way the approved heroes are so it reads as one at once: a round head with the heroes' "
               "face at the front and a mop of rose-pink hair over the rest of it, shoulders in a cape of two green "
               "leaves, two small fists (no arms), and two pairs of pale wings behind, the front pair bigger. No eyes "
               "(the heroes have none). #back (wings, flutter), #arm-l/#arm-r, #body. " + LAY)
    WING, DWING, LEAFC, HAIR = "#BFE6E2", "#6EA8A0", "#7EB85A", "#E07AA6"
    S.group("back", (100, 96), "wings")
    for s in (-1, 1):
        for a, L, w in ((48, 82, 26), (100, 58, 18)):
            T = f"translate({100 + s * 10} 92) rotate({180 - s * a})"
            S.shape(ell(0, L / 2, w, L / 2), WING, T=T, shadow=0, decor=strokes(f"M 0 6 L 0 {L - 8}", DWING, 2.4, 0.7))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 34, 120), "a little fist")
        S.shape(rr(0, 0, 20, 22, 8), fill="url(#gHand)", T=frame(100 + s * 46, 136, s * 10), shadow=3, side=False)
    S.group("body")
    for s in (-1, 1):   # a cape of two green leaves over the shoulders
        T = f"translate({100 + s * 6} 96) rotate({-s * 72})"
        S.shape(blob([(0, -4), (18, 18), (16, 44), (0, 58), (-16, 44), (-18, 18)], 0.85), LEAFC, T=T, shadow=3,
                decor=strokes("M 0 2 L 0 50", "#4E8A34", 2.4, 0.55))
    S.head(shadow=5, ears=False)
    # hair over the back two thirds of the head, a short fringe at the front
    S.shape(blob([(54, 100), (58, 70), (78, 52), (100, 47), (122, 52), (142, 70), (146, 100), (136, 106), (124, 98), (112, 108),
                  (100, 100), (88, 108), (76, 98), (64, 106)], 0.85), HAIR, shadow=3)
    S.mouth(y=138)
    return S
