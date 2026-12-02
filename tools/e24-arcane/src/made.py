"""Round 24 art lane e24-arcane: golems and animated things (crystal golem, clay golem, living armour, grimoire,
haunted blade). The golems keep the family's amber diamond rune (art/enemies/golem.svg) so they read as kin of the
liked stone golems, but each is its own material and silhouette."""
from arcane import *

RUNE = "#FFC84A"


def rune(x, y, k=1.0, col=RUNE, w=3.5):
    """The golem family's rune: an amber diamond outline (as on art/enemies/golem.svg)."""
    return (f'<path d="M {f(x)} {f(y - 10 * k)} L {f(x + 8 * k)} {f(y)} L {f(x)} {f(y + 10 * k)} L {f(x - 8 * k)} {f(y)} Z" '
            f'fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round"/>')


# ==================================================================== crystal golem
@piece("crystal-golem", 132, "Crystal golem", "Golems")
def crystal_golem():
    S = Sprite("CRYSTAL GOLEM (round 24, e24-arcane): a construct cut from one great amethyst seen from above: a broad "
               "faceted chest like a cut gem (pale top-left facets, deep right ones), clusters of prisms growing out of "
               "its shoulders, a clear cut-gem head with the golem family's amber rune in it, and "
               "two fists that are six-sided crystal prisms. #arm-l/#arm-r, #body. " + LAY)
    AME, DAME, LAME, ROCK = "#A88AD8", "#6A4E9E", "#DCCBFA", "#8E8696"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 60, 100), "a crystal arm and prism fist")
        S.shape(band_taper([(100 + s * 60, 96), (100 + s * 68, 128), (100 + s * 62, 148)], 26, 22), DAME, shadow=0)
        x, y = 100 + s * 60, 164
        hexa = [(x + 20 * math.cos(math.radians(a)), y + 20 * math.sin(math.radians(a))) for a in range(0, 360, 60)]
        S.shape(rpoly(hexa, 3), AME, shadow=4,
                decor=f'<path d="{poly([hexa[3], hexa[4], hexa[5], (x, y)])}" fill="#FFFFFF" opacity="0.3"/>'
                + f'<path d="{poly([hexa[0], hexa[1], hexa[2], (x, y)])}" fill="{DAME}" opacity="0.35"/>')
    S.group("body")
    chest = [(36, 100), (48, 64), (78, 48), (122, 48), (152, 64), (164, 100), (150, 134), (100, 150), (50, 134)]
    c = (100, 96)
    S.shape(rpoly(chest, 8), AME, shadow=0,
            decor=f'<path d="{poly([chest[0], chest[1], chest[2], c])}" fill="#FFFFFF" opacity="0.28"/>'
            f'<path d="{poly([chest[2], chest[3], c])}" fill="#FFFFFF" opacity="0.14"/>'
            f'<path d="{poly([chest[4], chest[5], chest[6], c])}" fill="{DAME}" opacity="0.4"/>'
            f'<path d="{poly([chest[6], chest[7], chest[8], c])}" fill="{DAME}" opacity="0.2"/>')
    for s in (-1, 1):   # clusters of prisms growing up out of the shoulders, leaning out and back
        bx, by = 100 + s * 48, 74
        for a, L, w, col in ((-34, 34, 9, LAME), (-4, 44, 11, AME), (26, 30, 8, LAME)):
            T = f"translate({bx} {by}) rotate({180 + s * (30 + a)})"
            S.shape(rpoly([(-w, 0), (w, 0), (w, L * 0.75), (0, L + 8), (-w, L * 0.75)], 2.5), col, T=T, shadow=3,
                    decor=f'<path d="M 0 0 L -{w} 0 L -{w} {f(L * 0.75)} L 0 {L + 8} Z" fill="#FFFFFF" opacity="0.3"/>')
    # the cut-gem head, pushed forward, with the family rune glowing in it
    head = [(100, 100), (122, 108), (130, 128), (118, 150), (100, 156), (82, 150), (70, 128), (78, 108)]
    S.shape(rpoly(head, 5), LAME, shadow=6, sop=0.4,
            decor=f'<path d="{poly([head[7], head[0], (100, 128), head[6]])}" fill="#FFFFFF" opacity="0.45"/>'
            f'<path d="{poly([head[2], head[3], head[4], (100, 128)])}" fill="{AME}" opacity="0.45"/>'
            + rune(100, 130, 1.0))
    return S


# ==================================================================== clay golem
@piece("clay-golem", 128, "Clay golem", "Golems")
def clay_golem():
    S = Sprite("CLAY GOLEM (round 24, e24-arcane): a hand-shaped figure of wet terracotta seen from above: one soft "
               "lumpy mass of shoulders smoothed by fingers (curved gouges, a thumbprint), a round head pushed forward "
               "with the golem family's rune pressed into it, daubs of wet slip where it was patched, and two big "
               "soft mitt hands. Soft and lumpy where the stone golems are hard. #arm-l/#arm-r, #body. " + LAY)
    CLAY, DCLAY, SLIP = "#C27A52", "#8E5236", "#E2A882"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 56, 102), "a clay arm and mitt")
        x, y = 100 + s * 60, 164
        S.shape(band_taper([(100 + s * 58, 96), (100 + s * 72, 126), (x, y - 8)], 34, 26), CLAY, shadow=0,
                decor=strokes(f"M {100 + s * 54} 112 Q {100 + s * 66} 118 {100 + s * 70} 132", DCLAY, 2.4, 0.5))
        S.shape(blob([(x - 18, y - 8), (x - 6, y - 18), (x + 12, y - 16), (x + 20, y - 2), (x + 16, y + 14), (x, y + 20),
                      (x - 16, y + 12)], 0.95), CLAY, shadow=3,
                decor=hi(x - 6, y - 8, 8, 5, 0.25))
        S.shape(ell(x - s * 16, y - 10, 7, 9), CLAY, T=f"rotate({-s * 30} {x - s * 16} {y - 10})", shadow=2)   # thumb
    S.group("body")
    body = blob([(24, 104), (30, 72), (54, 52), (80, 50), (100, 60), (120, 50), (146, 52), (170, 72), (176, 104), (160, 128),
                 (130, 136), (100, 132), (70, 136), (40, 128)], 0.95)
    S.shape(body, CLAY, shadow=0,
            decor=strokes("M 44 92 Q 54 74 74 68 M 156 96 Q 148 78 128 70 M 62 120 Q 70 104 84 100 M 138 122 Q 132 108 118 102",
                          DCLAY, 3, 0.45)
            + f'<path d="{ell(134, 88, 7, 5)}" fill="none" stroke="{DCLAY}" stroke-width="1.6" opacity="0.45"/>'
            f'<path d="{ell(134, 88, 4, 2.8)}" fill="none" stroke="{DCLAY}" stroke-width="1.4" opacity="0.4"/>'
            + hi(72, 70, 22, 9, 0.2, a=-18))
    for pts in ([(54, 70), (66, 62), (72, 70), (66, 84), (58, 86)], [(140, 104), (152, 98), (158, 108), (150, 118)]):
        S.shape(blob(pts, 0.9), fill=SLIP, shadow=0, side=False, catch=False)   # daubs of wet slip where it was patched
    S.shape(blob([(100, 104), (124, 112), (132, 134), (122, 156), (100, 164), (78, 156), (68, 134), (76, 112)], 0.95), "#D08A60", shadow=7, sop=0.4,
            decor=hi(90, 122, 11, 7, 0.28)
            + f'<path d="M 100 126 L 108 136 L 100 146 L 92 136 Z" fill="none" stroke="{DCLAY}" stroke-width="5" stroke-linejoin="round" opacity="0.7"/>'
            + rune(100, 136, 1.0, w=2.6))
    return S


# ==================================================================== living armour
@piece("living-armour", 120, "Living armour", "Animated")
def living_armour():
    S = Sprite("LIVING ARMOUR (round 24, e24-arcane): an empty suit of old dark plate seen from above, with no head: where "
               "the head should be, the open gorget shows a dark hollow with violet ghost-light welling up out of it "
               "(what makes it read as 'empty' from above), heavy dented pauldrons, a ragged tabard on its back and two "
               "gauntlets holding an old broadsword out in front. #back (tabard), #arm-r (sword), #body, #arm-l. " + LAY)
    PLATE, DPLATE, GHOST = "#7E8494", "#4E5466", "#B99CFF"
    S.add_def('<radialGradient id="gHollow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFFFFF"/>'
              '<stop offset="0.3" stop-color="#E6DAFF"/><stop offset="0.75" stop-color="#9B7BD6"/><stop offset="1" stop-color="#3A2A58"/></radialGradient>')
    S.group("back", (100, 70), "tattered tabard")
    S.shape(blob([(52, 74), (148, 74), (152, 56), (138, 46), (128, 54), (116, 40), (104, 50), (90, 40), (78, 52), (64, 44), (50, 56)], 0.6),
            "#5E3440", shadow=0, decor=strokes("M 76 70 L 74 50 M 124 70 L 126 50 M 100 70 L 100 48", "#3E2028", 2.4, 0.5))
    S.group("arm-r", (150, 106), "gauntlet and broadsword")
    T = frame(132, 150, 12)
    S.shape(rpoly([(-8, 4), (8, 4), (8, 58), (0, 74), (-8, 58)], 2), "#C9D2DE", T=T, shadow=0,
            decor='<rect x="-2" y="8" width="3" height="60" fill="#FFFFFF" opacity="0.5"/>'
            )
    S.shape(rr(0, 2, 40, 9, 4), "#8E7A5A", T=T, shadow=2)
    S.shape(rr(0, -10, 9, 18, 4), "#5A4434", T=T, shadow=1)
    S.shape(band_taper([(150, 100), (160, 126), (140, 146)], 24, 20), DPLATE, shadow=0)
    S.shape(rpoly([(-14, -12), (14, -12), (16, 8), (8, 16), (-8, 16), (-16, 8)], 6), PLATE, T=frame(136, 148, 12), shadow=3,
            decor=strokes("M -12 4 L 12 4", DPLATE, 2.4, 0.7) + hi(-4, -4, 6, 4, 0.3))
    S.group("body")
    S.shape(rpoly([(44, 82), (64, 62), (136, 62), (156, 82), (154, 124), (128, 142), (72, 142), (46, 124)], 14), PLATE, shadow=0,
            decor=strokes("M 100 66 L 100 138 M 60 124 Q 100 134 140 124", DPLATE, 3, 0.5)
            + f'<path d="{ell(70, 116, 6, 3.5)} {ell(132, 100, 5, 3)}" fill="{DPLATE}" opacity="0.5"/>' + hi(76, 74, 20, 6, 0.22))
    for s in (-1, 1):   # pauldrons: overlapping lames
        cx = 100 + s * 50
        for i, (dy, k) in enumerate(((0, 1.0), (12, 0.86), (22, 0.7))):
            S.shape(blob([(cx - 24 * k, 84 + dy), (cx - 18 * k, 68 + dy), (cx, 62 + dy), (cx + 18 * k, 68 + dy), (cx + 24 * k, 84 + dy),
                          (cx, 90 + dy)], 0.85), PLATE if i == 0 else light(PLATE, 1.04), shadow=3,
                    decor=hi(cx - 6, 70 + dy, 8, 3.5, 0.3) if i == 0 else "")
    # ghost-light streaming back out of the empty neck, over the back plate (the wisp's flame, in violet)
    S.add_def('<linearGradient id="gGhostT" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E6DAFF"/>'
              '<stop offset="1" stop-color="#8A6AD6"/></linearGradient>')
    S.shape(blob([(80, 112), (76, 90), (84, 74), (82, 54), (94, 66), (100, 44), (108, 64), (120, 52), (118, 74), (124, 90), (120, 112)], 0.75),
            fill="url(#gGhostT)", shadow=0, side=False, catch=False)
    # the open gorget: a raised steel collar round an empty hollow, wider than deep
    S.shape(ell(100, 116, 30, 22), DPLATE, shadow=5, decor=hi(88, 102, 10, 4, 0.25))
    S.shape(ell(100, 116, 21, 13), fill="url(#gHollow)", shadow=0, side=False, catch=False)
    S.group("arm-l", (50, 106), "a gauntlet")
    S.shape(band_taper([(50, 100), (40, 126), (56, 148)], 24, 20), DPLATE, shadow=0)
    S.shape(rpoly([(-14, -12), (14, -12), (16, 8), (8, 16), (-8, 16), (-16, 8)], 6), PLATE, T=frame(60, 152, -14), shadow=3,
            decor=strokes("M -12 4 L 12 4", DPLATE, 2.4, 0.7) + hi(-4, -4, 6, 4, 0.3))
    return S


# ==================================================================== grimoire
@piece("grimoire", 84, "Grimoire", "Animated")
def grimoire():
    S = Sprite("GRIMOIRE (round 24, e24-arcane): a flying spellbook seen from above, flapping open like a bat: two dark "
               "red leather covers for wings with brass corners, a fan of cream pages riffling between them, a glowing "
               "violet sigil on the open spread and a ribbon bookmark trailing behind. No face. #back (ribbon), "
               "#arm-l/#arm-r (the covers, flap), #body (pages). " + LAY)
    LEATHER, BRASS, PAGE = "#8E3A3E", "#D9A441", "#F2E6CC"
    S.group("back", (100, 80), "ribbon bookmark")
    S.shape(strip([(100, 84), (96, 60), (106, 40), (98, 20)], 5, taper=(0.9, 1.0)), "#5A4A9A", shadow=0)
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100, 100), "a cover, flapping", T=f"rotate({-s * 14} 100 100)")
        cover = [(100 + s * 4, 58), (100 + s * 56, 50), (100 + s * 78, 66), (100 + s * 82, 132), (100 + s * 58, 146), (100 + s * 4, 142)]
        S.shape(rpoly(cover, 10), LEATHER, shadow=0,
                decor=strokes(f"M {100 + s * 16} 66 L {100 + s * 16} 136", "#6A2A2E", 3, 0.5)
                + f'<path d="{rpoly([(100 + s * 34, 84), (100 + s * 54, 84), (100 + s * 54, 112), (100 + s * 34, 112)], 4)}" fill="none" stroke="{BRASS}" stroke-width="2.6" opacity="0.8"/>')
        for cx, cy in ((100 + s * 70, 62), (100 + s * 72, 136)):
            S.shape(rpoly([(cx - 9, cy - 8), (cx + 9, cy - 8), (cx + 9, cy + 8), (cx - 9, cy + 8)], 3), BRASS, shadow=2)
    S.group("body")
    for i, (a, k) in enumerate(((-18, 0.92), (18, 0.92), (-6, 1.0), (6, 1.0))):   # riffling pages
        S.shape(rpoly([(100, 64), (100 + (60 if a > 0 else -60) * k, 60), (100 + (64 if a > 0 else -64) * k, 134), (100, 138)], 6),
                shade(PAGE, 0.94) if i < 2 else PAGE, T=f"rotate({a * 0.3} 100 100)", shadow=2,
                decor=strokes(" ".join(f"M {100 + (12 if a > 0 else -12)} {y} L {100 + (50 if a > 0 else -50) * k} {y - 2}" for y in (80, 92, 104, 116)),
                              "#B8A88A", 2, 0.55) if i >= 2 else "")
    S.shape(rr(100, 100, 6, 78, 3), "#C8B898", shadow=0, side=False)
    S.add_def('<radialGradient id="gSigil" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#F4EEFF"/>'
              '<stop offset="0.5" stop-color="#9B7BD6" stop-opacity="0.8"/><stop offset="1" stop-color="#9B7BD6" stop-opacity="0"/></radialGradient>')
    S.raw(f'<path d="{circ(100, 100, 30)}" fill="url(#gSigil)" opacity="0.8"/>'
          + strokes(f"{circ(100, 100, 16)} M 100 82 L 100 118 M 84 92 L 116 108 M 84 108 L 116 92", "#6A4EB8", 2.6, 0.85))
    return S


# ==================================================================== haunted blade
@piece("haunted-blade", 104, "Haunted blade", "Animated")
def haunted_blade():
    S = Sprite("HAUNTED BLADE (round 24, e24-arcane): a heavy old greatsword flying point-first, seen from above, with "
               "no one holding it: a broad notched blade, a wide crossguard with a violet gem, chain wrapped round the "
               "grip, and a ghostly violet streamer trailing from the pommel like the wisp's tail. #back (the streamer, "
               "sways), #body (the sword). " + LAY)
    S.add_def('<linearGradient id="gGhostTail" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#D9C8FF"/>'
              '<stop offset="1" stop-color="#7B5BC6"/></linearGradient>')
    S.group("back", (100, 64), "ghost streamer")
    S.shape(blob([(84, 70), (78, 46), (86, 30), (82, 8), (96, 22), (102, -4), (108, 22), (122, 10), (118, 34), (124, 50), (116, 70)], 0.75),
            fill="url(#gGhostTail)", shadow=0, side=False)
    S.group("body")
    blade = [(80, 82), (120, 82), (122, 156), (100, 194), (78, 156)]
    S.shape(rpoly(blade, 4), "#C9D2DE", shadow=0,
            decor='<path d="M 100 84 L 100 190 L 80 156 L 80 84 Z" fill="#FFFFFF" opacity="0.35"/>'
            + strokes("M 100 88 L 100 178", "#8A94A6", 2.4, 0.6)
            + '<path d="M 116 112 L 110 118 L 116 124 Z M 83 140 L 89 146 L 83 152 Z" fill="#E8E1D4"/>')
    S.shape(rpoly([(58, 70), (142, 70), (146, 82), (100, 88), (54, 82)], 6), "#5E5468", shadow=3,
            decor=hi(80, 72, 14, 3, 0.3))
    S.shape(rr(100, 54, 16, 30, 6), "#4A3A34", shadow=2,
            decor=strokes("M 92 44 L 108 50 M 92 54 L 108 60 M 92 64 L 108 70", "#9AA2AE", 3.2, 0.9))
    S.shape(circ(100, 34, 10), "#5E5468", shadow=2, decor=hi(97, 31, 4, 3, 0.35))
    S.shape(ell(100, 78, 9, 9), "#9B7BD6", shadow=2, side=False,
            decor=f'<path d="{circ(97, 75, 3.5)}" fill="#F4EEFF" opacity="0.85"/>')
    return S
