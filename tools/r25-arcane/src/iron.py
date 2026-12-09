"""Round 25 art lane r25-arcane: the iron golem as a generator. The designer on round 24's iron golem: "Good body. Idk
about the head. Claw or drill hand, or flamethrower or cannon, or laser sword, or current hand. Any combination can be
generated."

So: one body (round 24's, kept: riveted chest, chimney, pauldrons; its arm stubs gone, hands only), a choice of heads,
and a choice of hand for each side. Every hand is its own part (#arm-l / #arm-r, with its own pivot, so the game swings
it), built for its side (the light stays top left, never mirrored). Nothing glows: the flamethrower's flame, the
current's sparks and the laser's hum are effects for the casters lane; each hand carries an effect anchor (data-fx).

    python tools/r25-arcane/src/build.py iron-golem                       # the default combination
    iron_golem(head="dome", left="drill", right="cannon")                  # any combination
"""
from arcane import *

IRON, DIRON, PLATE, BRASS, COPPER, DARK = "#8E94A0", "#5E6472", "#A4AAB4", "#C89A48", "#C07848", "#2E2A34"
HEADS = ("helm", "dome", "horned")
HANDS = ("fist", "claw", "drill", "flamer", "cannon", "laser", "current")


def rivet(x, y, r=3.0, col="#6A707E"):
    """A flat painted rivet head: a darker disc with a lighter top-left half (no glint dot)."""
    return (f'<path d="{circ(x, y, r)}" fill="{col}"/>'
            f'<path d="M {f(x - r)} {f(y)} A {f(r)} {f(r)} 0 0 1 {f(x + r)} {f(y)} Z" fill="#B4BAC4" opacity="0.55"/>')


def rivets(pts, r=3.0):
    return "".join(rivet(x, y, r) for x, y in pts)


# ------------------------------------------------------------------ hands (each in its own arm group)
HX, HY = 60, 150          # hand centre: 100 + s * HX, HY; every hand turns in a little (s * TURN) toward what it hits
TURN = 8


def gauntlet(S, T, w=48, h=36, col=IRON, riv=True):
    """The back of the hand: one heavy riveted housing whose back edge tucks under the chest. Every hand is built on it,
    so the weapon hands keep the fist's weight (no thin sticks that read as legs)."""
    S.shape(rpoly([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2 + 2, h / 2 - 8), (w / 2 - 6, h / 2), (-w / 2 + 6, h / 2),
                   (-w / 2 - 2, h / 2 - 8)], 9), col, T=T, shadow=4,
            decor=rivets([(-w / 4, -h / 2 + 8), (w / 4, -h / 2 + 8)]) if riv else "")


def hand_fist(S, s, T):
    gauntlet(S, T)
    for kx in (-15, -5, 5, 15):    # the knuckle plates along the front edge, part of the fist's edge
        S.shape(rr(kx, 17, 10, 12, 4), PLATE, T=T, shadow=2)
    return (0, 24)


def hand_claw(S, s, T):
    # three heavy hooked talons (a grab): the outer two curl in toward the middle one, roots inside the hand so the
    # hand's edge covers them
    for kx, a in ((-16, -16), (0, 0), (16, 16)):
        r = math.radians(a)
        pts = []
        for i in range(7):
            t = i / 6
            px, py = kx + math.sin(r) * 36 * t, 4 + math.cos(r) * 34 * t
            if kx:
                px -= (kx / 16) * 22 * t ** 2.2
            pts.append((px, py))
        S.shape(band_taper(pts, 16, 3, 0.9), PLATE, T=T, shadow=0)
    gauntlet(S, T, h=32)
    return (0, 38)


def hand_drill(S, s, T):
    gauntlet(S, T)
    S.shape(rr(0, 20, 34, 9, 4), BRASS, T=T, shadow=2)                                          # the chuck collar
    flutes = "".join(f'<path d="M -20 {f(24 + y)} L 20 {f(12 + y)} L 20 {f(20 + y)} L -20 {f(32 + y)} Z" fill="#6E7480" opacity="0.5"/>'
                     for y in (4, 18, 32))
    S.shape(rpoly([(-16, 22), (16, 22), (3, 64), (-3, 64)], 3), PLATE, T=T, shadow=3, decor=flutes)
    return (0, 64)


def hand_flamer(S, s, T):
    gauntlet(S, T)
    S.shape(rr(0, 24, 20, 22, 5), DIRON, T=T, shadow=3)                                         # the nozzle
    S.shape(blob([(-18, 32), (18, 32), (15, 44), (-15, 44)], 0.5), IRON, T=T, shadow=3,           # its wide flared bell
            decor=f'<path d="{ell(0, 43, 12, 2.6)}" fill="{DARK}" opacity="0.5"/>')
    S.shape(rr(0, -4, 34, 15, 7.5), BRASS, T=T, shadow=3,                                         # the fuel tank across its back
            decor=strokes("M -8 -11 L -8 3 M 8 -11 L 8 3", "#9A7434", 2.4, 0.7))
    return (0, 46)


def hand_cannon(S, s, T):
    gauntlet(S, T)
    S.shape(rr(0, 30, 30, 34, 10), DIRON, T=T, shadow=3)                                         # the barrel
    S.shape(rr(0, 20, 34, 8, 3.5), BRASS, T=T, shadow=2)                                         # a band
    S.shape(rr(0, 46, 36, 11, 5), IRON, T=T, shadow=2)                                           # the muzzle ring
    return (0, 52)


def hand_laser(S, s, T):
    # a fist round an emitter hilt, the blade swung outward like the approved heroes hold a sword; the blade is a solid
    # bar of light-coloured paint (no glow: its hum is an effect)
    a = -s * 26 - s * TURN
    TB = f"{T} rotate({a})"
    S.shape(rr(0, 46, 18, 64, 9), fill="#F2675C", T=TB, shadow=0, side=False,
            decor='<rect x="-4.5" y="16" width="9" height="60" rx="4.5" fill="#FFC4BC"/>')
    S.shape(rr(0, 12, 16, 18, 3), "#4E5462", T=TB, shadow=2,
            decor=strokes("M -8 8 L 8 8 M -8 14 L 8 14", "#2E323C", 2, 0.6))
    gauntlet(S, T)
    for kx in (-15, -5, 5, 15):
        S.shape(rr(kx, 17, 10, 12, 4), PLATE, T=T, shadow=2)
    return tuple(round(v, 1) for v in to_global(0, 0, a, 0, 78))


def hand_current(S, s, T):
    # an open iron hand, three blunt copper-tipped fingers spread forward, copper windings round the back of the hand
    for kx, a in ((-14, -14), (0, 0), (14, 14)):
        TF = f"{T} translate({kx} 10) rotate({-a})"
        S.shape(rr(0, 12, 11, 24, 5.5), IRON, T=TF, shadow=0)
        S.shape(rr(0, 22, 11, 9, 4.5), COPPER, T=TF, shadow=1)
    gauntlet(S, T, h=30, riv=False)
    S.shape(rr(0, -2, 40, 16, 6), COPPER, T=T, shadow=2,
            decor=strokes("M -12 -10 L -12 6 M -4 -10 L -4 6 M 4 -10 L 4 6 M 12 -10 L 12 6", "#8A4E2E", 2.4, 0.7))
    return (0, 40)


HAND_FN = {"fist": hand_fist, "claw": hand_claw, "drill": hand_drill, "flamer": hand_flamer, "cannon": hand_cannon,
           "laser": hand_laser, "current": hand_current}
HAND_WORD = {"fist": "a riveted iron fist", "claw": "a three-talon claw", "drill": "a fluted drill",
             "flamer": "a flamethrower nozzle with a brass fuel tank", "cannon": "a short cannon",
             "laser": "a fist round an emitter with a red light-blade", "current": "copper prongs on a wound coil"}


def hand(S, s, kind):
    x = 100 + s * HX
    S.group("arm-l" if s < 0 else "arm-r", (100 + s * 52, 128), HAND_WORD[kind])
    T = frame(x, HY, s * TURN)
    lx, ly = HAND_FN[kind](S, s, T)
    gx, gy = to_global(x, HY, s * TURN, lx, ly)
    fx(S, f"{'l' if s < 0 else 'r'}-{kind}", gx, gy)


# ------------------------------------------------------------------ body (round 24's, kept) and heads
def body(S):
    chest = rpoly([(38, 66), (70, 46), (130, 46), (162, 66), (166, 112), (142, 140), (58, 140), (34, 112)], 16)
    S.shape(chest, IRON, shadow=0,
            decor=strokes("M 66 50 L 70 136 M 134 50 L 130 136", "#5E6472", 3.2, 0.5)
            + rivets([(80, 56), (120, 56), (80, 96), (120, 96)])
            + f'<path d="{ell(142, 60, 8, 4.5)}" fill="#A0583A" opacity="0.45"/>')   # one rust patch, at the back
    # one squat chimney on its back, off to the left; dark inside (the smoke is an effect: anchor "smoke")
    S.shape(rpoly([(64, 34), (90, 34), (92, 58), (62, 58)], 6), "#6A707E", shadow=3,
            decor=strokes("M 62 42 L 92 42", "#4E5462", 3, 0.6))
    S.shape(rr(77, 40, 18, 8, 3), fill=DARK, shadow=0, side=False, catch=False)
    fx(S, "smoke", 77, 40)
    for s in (-1, 1):   # pauldrons: broad flat plates over the shoulders, rivets in the same places on both
        cx = 100 + s * 58
        S.shape(blob([(cx - s * 22, 66), (cx + s * 10, 60), (cx + s * 30, 76), (cx + s * 34, 100), (cx + s * 24, 116),
                      (cx - s * 6, 112), (cx - s * 20, 92)], 0.85), IRON, shadow=4,
                decor=rivets([(cx + s * 8, 68), (cx + s * 24, 82), (cx + s * 26, 102)]))


HEADC, DHEAD = "#5A606C", "#454A56"


def head_helm(S):
    """Round 24's head, its furnace glow taken out: a flat-topped bucket helm, a brass lip, dark grate slots."""
    T = "translate(100 128) scale(1.3) translate(-100 -128)"
    S.shape(rpoly([(74, 100), (126, 100), (130, 146), (118, 158), (82, 158), (70, 146)], 12), HEADC, T=T, shadow=7, sop=0.4)
    S.shape(blob([(72, 150), (100, 154), (128, 150), (124, 158), (116, 162), (84, 162), (76, 158)], 0.6), BRASS, T=T,
            shadow=1, catch=False)
    S.shape(rpoly([(84, 128), (116, 128), (113, 142), (87, 142)], 4), fill=DARK, T=T, shadow=0, side=False, catch=False,
            decor=strokes("M 80 133 L 120 133 M 80 138 L 120 138", HEADC, 2.4))


def head_dome(S):
    """A dark riveted dome sunk between the pauldrons, a brass ridge running front to back, a visor slot at its front
    (the approved Tower's slot)."""
    S.shape(ell(100, 128, 34, 31), HEADC, shadow=7, sop=0.4,
            decor=f'<path d="{rr(100, 146, 40, 7, 3.5)}" fill="{DARK}"/>')
    S.shape(rr(100, 116, 9, 44, 4.5), BRASS, shadow=3)


def head_horned(S):
    """The dome with two short pale iron horns swept out and back, growing out of the dome's sides (drawn under it)."""
    for s in (-1, 1):
        S.shape(band_taper([(100 + s * 20, 122), (100 + s * 38, 112), (100 + s * 46, 94)], 20, 5, 0.9), "#C9CED6", shadow=0)
    S.shape(ell(100, 128, 32, 30), HEADC, shadow=7, sop=0.4,
            decor=f'<path d="{rr(100, 146, 38, 7, 3.5)}" fill="{DARK}"/>')
    S.shape(rr(100, 116, 9, 40, 4.5), BRASS, shadow=3)


def head_pot(S):
    """A cast-iron pot of a head: a flat round lid with a raised rim and a ring handle, the visor slot under the rim."""
    S.shape(circ(100, 128, 33), HEADC, shadow=7, sop=0.4, decor=f'<path d="{rr(100, 150, 36, 7, 3.5)}" fill="{DARK}"/>')
    S.shape(circ(100, 124, 24), "#6A707C", shadow=2, catch=False)
    S.shape(rr(100, 124, 20, 9, 4.5), BRASS, shadow=2)


HEAD_FN = {"helm": head_helm, "dome": head_dome, "horned": head_horned, "pot": head_pot}


def iron_golem(head="dome", left="fist", right="fist"):
    S = Sprite(f"IRON GOLEM (round 25, r25-arcane; generated: head {head}, left {left}, right {right}): a foundry construct "
               "seen from above: round 24's riveted chest, chimney and pauldrons (the designer: 'Good body'), no arms: "
               f"hands only, each its own part. Left: {HAND_WORD[left]}. Right: {HAND_WORD[right]}. Nothing glows; the "
               "flame, smoke, sparks and light-blade hum are effects at the data-fx anchors. #arm-l, #arm-r, #body. " + LAY)
    hand(S, -1, left)
    hand(S, 1, right)
    S.group("body")
    body(S)
    HEAD_FN[head](S)
    return S


@piece("iron-golem", 136, "Iron golem", "Golems")
def iron_golem_default():
    return iron_golem("dome", "fist", "fist")


def variants():
    """Every head on fists, and every hand on both sides (on the dome head), plus a few mixed combinations: the files
    for the pick board. art/r25/r25-arcane/iron-golem/<name>.svg"""
    import shutil
    from kit import OUT
    shutil.rmtree(OUT / "iron-golem", ignore_errors=True)
    out = []
    for h in HEADS:
        out.append(save(f"iron-head-{h}", iron_golem(h, "fist", "fist"), "iron-golem"))
    for k in HANDS:
        out.append(save(f"iron-hands-{k}", iron_golem("dome", k, k), "iron-golem"))
    for h, l, r in MIXES:
        out.append(save(f"iron-{h}-{l}-{r}", iron_golem(h, l, r), "iron-golem"))
    return out


MIXES = (("helm", "drill", "cannon"), ("horned", "claw", "flamer"), ("dome", "current", "laser"), ("helm", "fist", "claw"))
