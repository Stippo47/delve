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
