"""Round 25 art lane r25-arcane: golems and animated things redone (clay golem on its own base, crystal golem with
clean crystals, living armour, grimoire, haunted blade). Replaces round 24's made.py pieces of the same names."""
from arcane import *
import made  # noqa: F401  (round 24's pieces register first; these replace them)
from made import rune

STEEL, DSTEEL, GOLD = "#D3D8E0", "#7D879A", "#F2B53A"


def sword(S, T, L=118, w=11, guard=GOLD, grip="#6E4222", pommel=GOLD, blade_col="#D3D8E0"):
    """The approved heroes' sword (art/heroes/paladin.svg's arming sword) in the local frame T: the grip runs back to
    -y, the blade forward along +y from the guard at y=0. Same paint: a two-tone blade (light left, darker right half),
    the thin fuller line the heroes' blades have, a gold guard and pommel, a brown grip."""
    blade = rpoly([(-w, 0), (w, 0), (w, L - 26), (0, L), (-w, L - 26)], 2)
    S.shape(blade, blade_col, T=T, shadow=0, side=False,
            decor=f'<rect x="0" y="0" width="{w + 2}" height="{L + 4}" fill="#6F7A8E" opacity="0.45"/>'
            f'<rect x="-1.2" y="12" width="2.4" height="{f(L * 0.55)}" fill="#F4F6FA" opacity="0.55"/>')
    S.shape(rr(0, -16, 9, 32, 3), grip, T=T, shadow=0)
    S.shape(circ(0, -34, 7.5), pommel, T=T, shadow=0)
    S.shape(rr(0, 0, w * 2 + 22, 8, 4), guard, T=T, shadow=3)


# ==================================================================== clay golem (its own base)
CLAY, DCLAY, WET = "#B87652", "#7E4A30", "#CC8A64"


@piece("clay-golem", 128, "Clay golem", "Golems")
def clay_golem():
    S = Sprite("CLAY GOLEM (round 25, r25-arcane; the designer: 'I don't think it works with the same base as the stone "
               "golem'): its own base, not the stone golems' three boulders and two boulder fists: one soft slumped mass "
               "of wet clay seen from above, pear-shaped (narrow at the back, heavy and wide at the shoulders), a small "
               "head sunk into the front of it with the family's rune pressed into its brow, the dents of the hands that "
               "shaped it painted on (flat), and two big flat clay hands, a thumb and four short fingers, pressed to the "
               "floor in front. No arms. #arm-l/#arm-r, #body. " + LAY)
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 50, 128), "a flat clay hand")
        x, y = 100 + s * 56, 158
        T = frame(x, y, s * 10)
        for fx_, L in ((-13, 18), (-4.5, 22), (4.5, 22), (13, 18)):   # four fingers out of the palm's front
            S.shape(rr(fx_, 8 + L / 2, 9.5, L, 4.75), CLAY, T=T, shadow=0)
        S.shape(rr(-s * 19, -2, 11, 20, 5.5), CLAY, T=f"{T} rotate({s * 40} {-s * 19} -2)", shadow=0)   # the thumb, inner side
        S.shape(blob([(-20, -12), (0, -16), (20, -12), (22, 6), (14, 14), (-14, 14), (-22, 6)], 0.9), CLAY, T=T, shadow=3)
    S.group("body")
    body = blob([(100, 34), (124, 40), (146, 58), (164, 86), (170, 116), (158, 140), (130, 150), (100, 146), (70, 150),
                 (42, 140), (30, 116), (36, 86), (54, 58), (76, 40)], 0.95)
    S.shape(body, CLAY, shadow=0,
            decor="".join(f'<path d="{ell(x, y, rx, ry)}" fill="{DCLAY}" opacity="0.32" transform="rotate({a} {x} {y})"/>'
                          for x, y, rx, ry, a in ((68, 76, 12, 6, -30), (136, 70, 11, 5.5, 30), (148, 114, 10, 5, 62)))
            + strokes("M 100 40 Q 96 70 100 100", DCLAY, 2.4, 0.35))      # the seam where two slabs were joined
    T = "translate(100 136) scale(1.28) translate(-100 -130)"
    head = blob([(100, 106), (120, 112), (128, 130), (120, 148), (100, 154), (80, 148), (72, 130), (80, 112)], 0.95)
    S.shape(head, WET, T=T, shadow=6, sop=0.4,
            decor=f'<path d="M 100 116 L 108 126 L 100 136 L 92 126 Z" fill="none" stroke="{DCLAY}" stroke-width="4" stroke-linejoin="round" opacity="0.7"/>')
    return S


# ==================================================================== crystal golem (clean crystals)
AME, DAME, LAME = "#A88AD8", "#6A4E9E", "#DCCBFA"


def prism(S, x, y, a, L, w, col, shadow=3):
    """One clean crystal: a six-sided prism with a pointed end; one lit face, one shaded face, flat."""
    T = f"translate({f(x)} {f(y)}) rotate({f(a)})"
    S.shape(rpoly([(-w, 0), (w, 0), (w, L * 0.74), (0, L), (-w, L * 0.74)], 3), col, T=T, shadow=shadow,
            decor=f'<path d="M 0 0 L -{f(w)} 0 L -{f(w)} {f(L * 0.74)} L 0 {f(L)} Z" fill="#FFFFFF" opacity="0.28"/>')


@piece("crystal-golem", 132, "Crystal golem", "Golems")
def crystal_golem():
    S = Sprite("CRYSTAL GOLEM (round 25, r25-arcane): a construct cut from one great amethyst, seen from above: a broad "
               "chest cut like a gem (flat facets), three clean prisms fanned back out of its back, apart from each other (round 24's clusters "
               "of stacked shards gone: 'stacking different shards on top of each other doesn't look good'), a cut-gem "
               "head with the golem family's amber rune, and two six-sided prism fists (no arms). #arm-l/#arm-r, #body. " + LAY)
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 56, 128), "a prism fist")
        x, y = 100 + s * 60, 156
        hexa = [(x + 21 * math.cos(math.radians(a)), y + 21 * math.sin(math.radians(a))) for a in range(0, 360, 60)]
        S.shape(rpoly(hexa, 3), AME, shadow=4,
                decor=f'<path d="{poly([hexa[3], hexa[4], hexa[5], (x, y)])}" fill="#FFFFFF" opacity="0.28"/>'
                + f'<path d="{poly([hexa[0], hexa[1], hexa[2], (x, y)])}" fill="{DAME}" opacity="0.35"/>')
    S.group("body")
    # one clean prism growing straight back out of the middle of the back (drawn first: the chest covers its root).
    # (one per shoulder read as rabbit ears, and with the fists as crossed bones; one alone as a stump)
    for x, y, a, L in ((64, 64, 180 - 44, 56), (100, 54, 180, 64), (136, 64, 180 + 44, 56)):   # three clean prisms fanned out of the back,
        prism(S, x, y, a, L, 13, LAME, shadow=0)                                # roots apart, none lying on another
    chest = [(36, 100), (48, 64), (78, 48), (122, 48), (152, 64), (164, 100), (150, 134), (100, 150), (50, 134)]
    c = (100, 96)
    S.shape(rpoly(chest, 8), AME, shadow=3,
            decor=f'<path d="{poly([chest[0], chest[1], chest[2], c])}" fill="#FFFFFF" opacity="0.26"/>'
            f'<path d="{poly([chest[2], chest[3], c])}" fill="#FFFFFF" opacity="0.12"/>'
            f'<path d="{poly([chest[4], chest[5], chest[6], c])}" fill="{DAME}" opacity="0.38"/>'
            f'<path d="{poly([chest[6], chest[7], chest[8], c])}" fill="{DAME}" opacity="0.18"/>')
    head = [(100, 100), (122, 108), (130, 128), (118, 150), (100, 156), (82, 150), (70, 128), (78, 108)]
    S.shape(rpoly(head, 5), LAME, shadow=6, sop=0.4,
            decor=f'<path d="{poly([head[7], head[0], (100, 128), head[6]])}" fill="#FFFFFF" opacity="0.4"/>'
            f'<path d="{poly([head[2], head[3], head[4], (100, 128)])}" fill="{AME}" opacity="0.45"/>'
            + rune(100, 130, 1.0))
    return S


# ==================================================================== living armour
PLATE, DPLATE = "#9AA2B0", "#5E6678"


@piece("living-armour", 120, "Living armour", "Animated")
def living_armour():
    S = Sprite("LIVING ARMOUR (round 25, r25-arcane; the designer: 'No arms. Overall doesn't give living armour'): a "
               "knight's plate with nobody in it, seen from above: a great helm with a dark eye slit, a breastplate, two "
               "round pauldrons and two gauntlets, every piece hanging apart from the next with nothing between them "
               "(the gaps are the read: armour holding itself together), nothing else (round 24's tabard read as hair over the helm). The right gauntlet holds "
               "a sword the way the approved Paladin does (fist round the grip, blade forward and in). No arms, no ghost "
               "glow. #arm-r (sword), #body, #arm-l. " + LAY)
    S.group("arm-r", (146, 120), "gauntlet and sword")
    T = frame(150, 140, 30)
    sword(S, T, L=72, w=9)
    S.shape(rr(0, -16, 22, 26, 8), PLATE, T=T, shadow=3, decor=strokes("M -11 -10 L 11 -10 M -11 -3 L 11 -3", DPLATE, 2.2, 0.6))
    S.group("body")
    # breastplate: a ridged steel shell, the ridge down its middle
    S.shape(blob([(60, 82), (78, 66), (100, 62), (122, 66), (140, 82), (138, 112), (122, 128), (100, 132), (78, 128), (62, 112)], 0.9),
            PLATE, shadow=3, decor=strokes("M 100 66 L 100 128", DPLATE, 3, 0.45))
    for s in (-1, 1):   # pauldrons, set apart from the breastplate by a clear gap
        S.shape(ell(100 + s * 56, 92, 22, 26), PLATE, shadow=3,
                decor=strokes(f"M {100 + s * 40} 104 Q {100 + s * 56} 112 {100 + s * 72} 104", DPLATE, 2.4, 0.5))
    # the great helm, floating a little ahead of the breastplate: flat-topped, a dark eye slit and breath holes
    S.shape(rr(100, 132, 44, 42, 14), "#B4BCC8", shadow=7, sop=0.4,
            decor=f'<path d="{rr(100, 140, 34, 6, 3)}" fill="#1E1A26"/>' + strokes("M 100 112 L 100 134", DPLATE, 2.4, 0.5)
)
    S.group("arm-l", (54, 120), "a gauntlet")
    S.shape(rpoly([(-14, -12), (14, -12), (16, 8), (8, 16), (-8, 16), (-16, 8)], 6), PLATE, T=frame(52, 150, -12), shadow=3,
            decor=strokes("M -12 -4 L 12 -4 M -12 3 L 12 3", DPLATE, 2.2, 0.6))
    return S


# ==================================================================== grimoire
@piece("grimoire", 84, "Grimoire", "Animated")
def grimoire():
    S = Sprite("GRIMOIRE (round 25, r25-arcane; the designer: 'Binder looks off bent like that and paper isn't. Just "
               "perspective is off'): a spellbook lying open flat, seen straight from above, both halves flat and the "
               "same: dark red leather covers with brass corners worked into them, two page blocks with the stacked page "
               "edges showing at the outer sides, the spine down the middle, a sigil painted flat on the pages (no glow), "
               "a ribbon bookmark trailing back. #back (ribbon), #body. " + LAY)
    LEATHER, BRASS, PAGE = "#8E3A3E", "#D9A441", "#F2E6CC"
    S.group("back", (100, 76), "ribbon bookmark")
    S.shape(strip([(104, 78), (106, 56), (100, 38), (104, 22)], 5, taper=(0.9, 1.0)), "#5A4A9A", shadow=0)
    S.group("body")
    cover = rr(100, 100, 152, 94, 9)
    S.shape(cover, LEATHER, shadow=0,
            decor="".join(f'<path d="M {f(x)} {f(y)} l {f(sx * 18)} 0 l {f(-sx * 18)} {f(sy * 18)} Z" fill="{BRASS}"/>'
                          for x, y, sx, sy in ((24, 53, 1, 1), (176, 53, -1, 1), (24, 147, 1, -1), (176, 147, -1, -1))))
    for s in (-1, 1):
        # a page block: the top page, then the stacked page edges along its outer side (flat lines, not shading)
        S.shape(rr(100 + s * 34, 100, 64, 80, 4), PAGE, shadow=2,
                decor=strokes(" ".join(f"M {f(100 + s * (66 - i * 2.6))} 62 L {f(100 + s * (66 - i * 2.6))} 138" for i in range(3)),
                              "#C8B898", 1.6, 0.8)
                + strokes(" ".join(f"M {f(100 + s * 12)} {y} L {f(100 + s * 50)} {y}" for y in (74, 84, 116, 126)), "#B8A88A", 2, 0.5))
    S.shape(rr(100, 100, 6, 84, 3), "#6A2A2E", shadow=0, side=False)          # the spine between the page blocks
    # the sigil, painted flat across the spread (ink and paint, no glow)
    S.raw(strokes(f"{circ(100, 100, 17)} M 100 80 L 100 120 M 83 90 L 117 110 M 83 110 L 117 90", "#6A4EB8", 2.8, 0.9))
    return S


# ==================================================================== haunted blade
@piece("haunted-blade", 104, "Haunted blade", "Animated")
def haunted_blade():
    S = Sprite("HAUNTED BLADE (round 25, r25-arcane; the designer: 'Not bad. Something feels off but I can't name it'): "
               "what was off, named: round 24's blade was short and wide for its grip, its dark guard didn't belong to "
               "its pale blade, and a violet ghost-flame was baked onto its pommel. Now: the approved heroes' sword (the "
               "Paladin's paint and proportions) grown long, hanging in the air with nobody holding it, tipped a little "
               "as if mid-swing; a broken chain hangs from its pommel on its own part (it sways: whatever bound it "
               "is gone); the haunting itself is an effect at its anchor. #back (chain), #body (sword). " + LAY)
    T = frame(96, 64, -8)
    S.group("back", (96, 28), "a broken chain hanging from the pommel")
    for i, (x, y, a) in enumerate(((95, 22, 0), (94, 8, 90))):   # three big links, alternating sides on
        w, h = (12, 17) if a == 0 else (7, 15)
        S.shape(ell(x, y, w / 2 + 1.5, h / 2 + 1.5) + " " + ell(x, y, w / 2 - 2.5, h / 2 - 3), "#7D879A", shadow=0 if i == 0 else 2,
                rule="evenodd")
    S.group("body")
    sword(S, T, L=124, w=13)
    fx(S, "haunt", 98, 100)
    return S
