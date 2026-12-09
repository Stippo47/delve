"""Round 25 art lane r25-folk: the humanoid foes, redone (round 24's were art/r24/e24-folk, never reviewed; every
lesson from the undead and the other round 24 decks applied). Not the bandits: they are approved and stay.
python tools/r25-folk/folk25.py [name ...]   (no names = all)   -> art/r25/r25-folk/<name>.svg"""
import sys
from k25 import *          # noqa: F401,F403
from k25 import FK

PR, PL = (154, 108), (46, 108)

# the game's Lizardman (art/enemies/lizardman.svg), path for path: its head, shoulders, upper-arm bumps and claw
LZ_HEAD = ("M100 52 C127 52 143 70 143 94 C143 110 137 121 129 131 C122 141 120 155 114 166 C110 172 105 174 100 174 C95 174 90 "
           "172 86 166 C80 155 78 141 71 131 C63 121 57 110 57 94 C57 70 73 52 100 52 Z")
LZ_SHOULDERS = "M30 108 C30 85 56 78 100 78 C144 78 170 85 170 108 C170 131 144 140 100 140 C56 140 30 131 30 108 Z"


def lizard_claw(S, x, y, col, a=0, flip=False):
    """The Lizardman's claw: the heroes' fist in scales, three pale claw tips at its front edge, one moulded form."""
    g = unary_union([g_poly([(-12.5, -3), (12.5, -3), (12.5, 3), (-12.5, 3)]).buffer(8, 32)]
                    + [g_poly([(dx - 3.4, 9), (dx + 3.4, 9), (dx + 0.6, 19), (dx - 0.6, 19)]) for dx in (-8, 0, 8)])
    S.shape(fused(place(g, x, y, a, flip=flip), r=1.2), col, shadow=3, side=False,
            decor=f'<g transform="{frame(x, y, a)}"><path d="M -14 9.5 H 14 V 24 H -14 Z" fill="#F2E6C4"/></g>')


# ================================================================== LIZARDFOLK
@piece
def lizardfolk():
    """Round 24's was "more blob than lizard". Round 25 starts from the game's own Lizardman (its head, shoulders and
    claws, path for path) and makes it a different lizard: a frilled one, the frill fanned round the back of the head
    (one shape, its ribs painted on), dark bands painted across the skull following its curve, a straight tail behind
    (its own part, so it can be posed), and a flat wooden war club edged with three black stone teeth a side."""
    S = Sprite("LIZARDFOLK (round 25, r25-folk): the game's Lizardman build (head, shoulders, claws) as a frilled lizard: "
               "teal scales, dark bands across the skull, an orange frill fanned round the back of the head, a straight "
               "tail behind (#back, its own part), a flat wooden war club edged with black stone teeth in the right claw. "
               + LAY)
    SC, SC_D, FR, FR_D = "#4E9C84", "#2E6A5A", "#E07A3A", "#A84C26"
    S.group("back", (100, 84), "the tail, straight back (posed by the game)")
    S.shape(to_d(g_cap([(100, 92), (100, 50), (100, 8)], 30, 9)), SC, shadow=0,
            decor="".join(f'<path d="M 80 {y} Q 100 {y - 5} 120 {y} L 120 {y + 6} Q 100 {y + 1} 80 {y + 6} Z" fill="{SC_D}" opacity="0.55"/>' for y in (22, 40, 58)))
    S.group("arm-r", PR, "the war club")
    T = frame(158, 148, -14)
    S.shape(rr(0, 2, 8, 30, 3), "#6A4428", T=T, shadow=0)
    club = g_smooth([(-9, 12), (9, 12), (13, 40), (14, 64), (0, 72), (-14, 64), (-13, 40)], 10)
    S.shape(to_d(club), "#A87444", T=T, shadow=2, decor='<path d="M 0 0 V 80 H 20 V 0 Z" fill="#7A5030" opacity="0.5"/>')
    teeth = unary_union([g_poly([(s * 10, y - 6), (s * 19, y), (s * 10, y + 6)]).buffer(1.6, 16) for s in (-1, 1) for y in (34, 54)])
    S.shape(to_d(teeth), "#3A3640", T=T, shadow=0, side=False)
    lizard_claw_T(S, T, SC)
    S.group("body")
    S.shape(LZ_SHOULDERS, SC_D, shadow=0)
    for x in (65, 135):
        S.shape(to_d(g_ell(x, 104, 13, 12)), SC, shadow=0)
    # the frill: one fan round the back of the head, its edge pushed out at each rib (blunt points), ribs painted on
    pts = []
    for i in range(15):
        a = -180 + i * (180 / 14)
        rr_ = 1.0 if i % 2 == 0 else 0.84
        pts.append((100 + 66 * rr_ * math.cos(math.radians(a)), 92 + 50 * rr_ * math.sin(math.radians(a))))
    pts += [(150, 118), (100, 112), (50, 118)]
    fan = g_smooth(pts, 8)
    ribs = "".join(strokes(f"M 100 96 L {f(100 + 60 * math.cos(math.radians(a)))} {f(96 + 46 * math.sin(math.radians(a)))}", FR_D, 4.5, 0.55)
                   for a in range(-180, 1, 180 // 7))
    S.shape(fused(fan, r=1.5), FR, shadow=3, decor=ribs)
    spots = "".join(f'<path d="{ell(x, y, rx, ry)}" fill="{SC_D}" opacity="0.55"/>' for x, y, rx, ry in
                    ((80, 70, 6, 5), (118, 68, 5, 5), (100, 84, 5, 4.5), (72, 100, 4.5, 4), (128, 98, 5, 4.5), (88, 118, 4, 3.5),
                     (114, 120, 4, 3.5), (100, 140, 3.5, 3)))
    S.shape(LZ_HEAD, SC, shadow=5, decor=spots + f'<path d="{ell(93, 163, 2.6, 3.6)} {ell(107, 163, 2.6, 3.6)}" fill="#1E3A32"/>')
    S.group("arm-l", PL, "the free claw")
    lizard_claw(S, 54, 142, SC, 4)
    return save("lizardfolk", S)


def lizard_claw_T(S, T, col):
    """The Lizardman's held claw: the heroes' fist in scales round the handle (like its spear hand), no claw tips."""
    S.shape(rr(0, 0, 25, 22, 8), col, T=T, shadow=3, side=False)


if __name__ == "__main__":
    import folk25b  # noqa: F401  (the other humanoids; they register themselves in BUILD)
    names = sys.argv[1:] or list(BUILD)
    for n in names:
        print("built", BUILD[n]())
