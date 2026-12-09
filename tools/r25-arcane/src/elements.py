"""Round 24 art lane e24-arcane: the elementals after the fire one (frost, earth, air, water, storm).
One shared language: a bright core for a head (no face, the liked wisp's way), two fists of the element, and a body
whose silhouette and one 'mark' belong to the element alone (fire: stone carried in flame; frost: snow on cut ice;
earth: crystal grown in soil; air: streamers that curl; water: a crest caught breaking; storm: bolts out of a cloud)."""
from arcane import *


def core(S, gid, stops, x=100, y=120, r=26, sh=5):
    """The elementals' shared head: a bright core with no face."""
    st = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    S.add_def(f'<radialGradient id="{gid}" cx="0.42" cy="0.4" r="0.7">{st}</radialGradient>')
    S.shape(circ(x, y, r), fill=f"url(#{gid})", shadow=sh, side=False,
            decor=hi(x - 7, y - 8, r * 0.42, r * 0.32, 0.55, col="#FFFFFF"))


@piece("frost-elemental", 124, "Frost elemental", "Elementals")
def frost_elemental():
    S = Sprite("FROST ELEMENTAL (round 24, e24-arcane): a hunched spirit of ice seen from above: a faceted body of blue "
               "ice breaking into a fan of sharp shards behind, a drift of snow lying over its shoulders (the frost "
               "kind's mark), a pale crystal core for a head (no face) and two fists of cut ice. #back (the shards), "
               "#arm-l/#arm-r, #body. " + LAY)
    ICE, DICE, SNOW = "#86CDEE", "#4A9CC8", "#FAFDFF"
    S.group("back", (100, 96), "the shards")
    for ox, oy, a, L, w in ((62, 76, -48, 34, 12), (84, 66, -18, 58, 15), (106, 66, 10, 40, 12), (124, 70, 34, 62, 15),
                            (142, 82, 62, 28, 11)):
        T = f"translate({ox} {oy}) rotate({180 + a})"
        S.shape(rpoly([(-w, 0), (w, 0), (w * 0.75, L * 0.7), (0, L + 22), (-w * 0.75, L * 0.7)], 3),
                DICE if L > 45 else "#7CC4E8", T=T, shadow=0,
                decor=f'<path d="M 0 2 L -{f(w * 0.6)} {f(L * 0.65)} L 0 {f(L + 18)} Z" fill="#FFFFFF" opacity="0.3"/>')
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 54, 110), "an arm of ice")
        x, y = 100 + s * 58, 158
        S.shape(band_taper([(100 + s * 52, 106), (100 + s * 62, 132), (x, y - 8)], 26, 22), "#86CDEE", shadow=0)
        S.shape(rpoly([(x - 18, y - 12), (x - 4, y - 20), (x + 16, y - 14), (x + 20, y + 6), (x + 8, y + 20), (x - 12, y + 18),
                       (x - 20, y + 2)], 5), ICE, shadow=3,
                decor=f'<path d="M {x - 4} {y - 20} L {x - 2} {y + 2} L {x - 20} {y + 2} L {x - 18} {y - 12} Z" fill="#FFFFFF" opacity="0.35"/>'
                + strokes(f"M {x - 2} {y + 2} L {x + 8} {y + 20} M {x - 2} {y + 2} L {x + 20} {y + 6}", "#5AAAD4", 2, 0.5))
    S.group("body")
    body = rpoly([(36, 96), (52, 66), (80, 54), (120, 54), (148, 66), (164, 96), (160, 128), (136, 150), (100, 156),
                  (64, 150), (40, 128)], 12)
    S.shape(body, ICE, shadow=0,
            decor='<path d="M 36 96 L 52 66 L 92 100 L 40 128 Z" fill="#FFFFFF" opacity="0.3"/>'
            '<path d="M 92 100 L 164 96 L 160 128 L 136 150 Z" fill="#2E6E9C" opacity="0.28"/>'
            '<path d="M 92 100 L 136 150 L 100 156 L 64 150 Z" fill="#2E6E9C" opacity="0.12"/>')
    snow = blob([(38, 94), (46, 70), (66, 56), (100, 50), (134, 56), (154, 70), (162, 94), (154, 100), (148, 92), (140, 104),
                 (130, 90), (118, 98), (106, 88), (92, 100), (80, 90), (68, 102), (58, 90), (46, 102)], 0.8)
    S.add_def('<linearGradient id="gSnow" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#FFFFFF"/>'
              '<stop offset="1" stop-color="#E4F2FA"/></linearGradient>')
    S.shape(snow, fill="url(#gSnow)", shadow=5, sop=0.25, side=False, over=side(S, "#9FC8E0"))
    core(S, "gFrostCore", [(0, "#FFFFFF"), (0.55, "#DDF6FF"), (1, "#8CCFEE")], y=124, r=24)
    S.raw(strokes("M 100 110 L 100 138 M 88 117 L 112 131 M 88 131 L 112 117", "#FFFFFF", 2.4, 0.55))
    return S


@piece("earth-elemental", 132, "Earth elemental", "Elementals")
def earth_elemental():
    S = Sprite("EARTH ELEMENTAL (round 24, e24-arcane): a walking hill seen from above: a broad mound of dark loam with "
               "turf and a few pebbles on its back, amber crystals jutting from its shoulders (the earth kind's mark: "
               "crystal grown in soil), a big smooth river-stone head pushed forward (no face) and two boulder fists. "
               "Never the stone golems' cut blocks. #arm-l/#arm-r, #body. " + LAY)
    SOIL, DSOIL, TURF, STONE, AMB = "#8A6A4E", "#5E4634", "#7E9A4E", "#A89C8C", "#E8A848"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 60, 104), "a soil arm and boulder fist")
        x, y = 100 + s * 60, 160
        S.shape(band_taper([(100 + s * 58, 100), (100 + s * 68, 130), (x, y - 6)], 32, 26), SOIL, shadow=0,
                decor=strokes(f"M {100 + s * 56} 116 Q {100 + s * 72} 126 {100 + s * 62} 144", DSOIL, 2.4, 0.6))
        S.shape(blob([(x - 20, y - 6), (x - 10, y - 20), (x + 8, y - 20), (x + 21, y - 6), (x + 18, y + 12), (x + 2, y + 20),
                      (x - 16, y + 14)], 0.9), STONE, shadow=3,
                decor=hi(x - 6, y - 8, 9, 6, 0.3) + strokes(f"M {x + 4} {y - 18} L {x + 8} {y - 2} L {x + 16} {y + 4}", "#7A6E60", 2.2, 0.6))
    S.group("body")
    mound = blob([(24, 110), (30, 80), (56, 56), (100, 46), (144, 56), (170, 80), (176, 110), (160, 136), (130, 148),
                  (100, 150), (70, 148), (40, 136)], 0.9)
    turf = blob([(46, 74), (66, 58), (100, 52), (134, 58), (154, 74), (138, 90), (118, 80), (100, 92), (80, 80), (62, 90)], 0.8)
    S.shape(mound, SOIL, shadow=0,
            decor=f'<path d="{turf}" fill="{TURF}"/>'
            + f'<path d="{ell(62, 112, 6, 4.5)} {ell(146, 116, 5, 4)} {ell(132, 100, 4, 3)} {ell(52, 96, 4, 3)}" fill="#B8AC9A"/>'
            + strokes("M 38 120 Q 50 126 58 136 M 162 120 Q 150 126 142 136", DSOIL, 3, 0.5)
            + hi(74, 66, 24, 8, 0.15, a=-12))
    for s in (-1, 1):
        bx, by = 100 + s * 56, 76
        for a, L, w in ((-30, 30, 8), (0, 24, 7), (28, 18, 6)):
            T = f"translate({bx} {by}) rotate({180 + s * (40 + a)})"
            S.shape(rpoly([(-w, 0), (w, 0), (w * 0.8, L * 0.7), (0, L), (-w * 0.8, L * 0.7)], 2.5), AMB, T=T, shadow=3,
                    decor=f'<path d="M 0 0 L -{f(w * 0.8)} {f(L * 0.7)} L 0 {L} Z" fill="#FFF0C0" opacity="0.45"/>')
    S.shape(blob([(100, 92), (124, 98), (134, 120), (126, 144), (100, 154), (74, 144), (66, 120), (76, 98)], 0.95), STONE,
            shadow=6, decor=hi(88, 108, 13, 8, 0.35) + strokes("M 120 102 L 114 118 L 122 128", "#7A6E60", 2.4, 0.5))
    return S


@piece("air-elemental", 120, "Air elemental", "Elementals")
def air_elemental():
    S = Sprite("AIR ELEMENTAL (round 24, e24-arcane): a gust seen from above: a pale body of cloud, round puffs at the "
               "front that pull out behind into curling streamers of wind (the air kind's mark: everything streams and "
               "curls), a white core for a head (no face) and two small whirlwind fists. #back (the streamers, sway), "
               "#arm-l/#arm-r, #body. " + LAY)
    AIR, DAIR = "#D6E8EE", "#9BB8C6"
    S.group("back", (100, 90), "wind streamers")
    # swooshes leaving the body all turning the same way round (a vortex), each a pointed crescent
    for th0, k, col in ((96, 0.9, DAIR), (166, 1.2, "#B8D0DA"), (236, 1.0, DAIR)):
        spine = []
        for i in range(7):
            t = i / 6
            r, th = 40 + 48 * k * t, math.radians(th0 + 80 * t)
            spine.append((100 + r * math.sin(th), 104 + r * math.cos(th)))
        S.shape(band_taper(spine, 32, 4), col, shadow=0,
                decor=strokes("M " + " L ".join(f"{f(x)} {f(y)}" for x, y in spine[1:-1]), "#F2FAFC", 3, 0.55))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 50, 110), "a whirlwind fist")
        x, y = 100 + s * 56, 154
        sw = 1 if s > 0 else 0
        S.shape(band_taper([(100 + s * 50, 108), (100 + s * 58, 130), (x, y - 6)], 22, 16), AIR, shadow=0)
        S.shape(circ(x, y, 17), AIR, shadow=3,
                decor=strokes(f"M {x + s * 10} {y - 6} A 10 10 0 1 {sw} {x - s * 2} {y + 10} A 6 6 0 1 {sw} {x - s * 4} {y}",
                              DAIR, 2.6, 0.8) + hi(x - 5, y - 6, 6, 4, 0.5, col="#FFFFFF"))
    S.group("body")
    puffs = cloud(100, 110, 54, 13, 0.62)
    S.shape(puffs, AIR, shadow=0,
            decor=f'<path d="{ell(100, 150, 56, 22)}" fill="{DAIR}" opacity="0.35"/>' + hi(76, 80, 16, 8, 0.45, col="#FFFFFF"))
    core(S, "gAirCore", [(0, "#FFFFFF"), (0.6, "#F2FAFC"), (1, "#BCD6E0")], y=124, r=22)
    return S


@piece("water-elemental", 124, "Water elemental", "Elementals")
def water_elemental():
    S = Sprite("WATER ELEMENTAL (round 24, e24-arcane): a living wave seen from above: a smooth body of deep water, its back "
               "breaking into a crown of splash lobes and loose drops thrown behind (the water kind's mark), bubbles inside, a bright bubble core for a head (no face) and two round fists of water. "
               "#back (the splash), #arm-l/#arm-r, #body. " + LAY)
    WAT, DWAT, FOAM = "#5DB7E0", "#2F7FB8", "#F2FBFF"
    S.group("back", (100, 90), "the splash")
    lobes = blob([(42, 100), (36, 76), (46, 56), (58, 64), (64, 46), (80, 36), (88, 50), (100, 30), (114, 48), (122, 34),
                  (138, 44), (140, 62), (156, 54), (164, 74), (160, 100)], 0.85)
    S.shape(lobes, DWAT, shadow=0, decor=hi(66, 52, 14, 6, 0.25, a=-30))
    for x, y, r in ((50, 34, 8), (112, 8, 9), (152, 30, 6)):
        S.shape(circ(x, y, r), WAT, shadow=0, decor=hi(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.3, 0.7, col="#FFFFFF"))
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 52, 112), "a fist of water")
        x, y = 100 + s * 56, 156
        S.shape(band_taper([(100 + s * 52, 108), (100 + s * 60, 132), (x, y - 6)], 24, 20), WAT, shadow=0)
        S.shape(circ(x, y, 18), WAT, shadow=3,
                decor=hi(x - 6, y - 7, 8, 5, 0.6, col="#FFFFFF") + f'<path d="{circ(x + 6, y + 6, 3)}" fill="#BFE9F8" opacity="0.8"/>')
    S.group("body")
    body = blob([(36, 112), (44, 84), (70, 70), (100, 66), (130, 70), (156, 84), (164, 112), (150, 138), (124, 152),
                 (100, 156), (76, 152), (50, 138)], 0.95)
    S.shape(body, WAT, shadow=4,
            decor="".join(f'<path d="{circ(x, y, r)}" fill="#BFE9F8" opacity="0.7"/>'
                          f'<path d="{circ(x - r * 0.3, y - r * 0.3, r * 0.35)}" fill="#FFFFFF" opacity="0.8"/>'
                          for x, y, r in ((60, 104, 5), (70, 122, 3.5), (140, 100, 4.5), (132, 132, 3), (148, 118, 3)))
            + strokes("M 52 92 Q 76 78 100 80", "#BFE9F8", 3.4, 0.6))
    core(S, "gWatCore", [(0, "#FFFFFF"), (0.5, "#DFF6FF"), (1, "#7CCCEE")], y=122, r=24)
    return S


@piece("storm-elemental", 124, "Storm elemental", "Elementals")
def storm_elemental():
    S = Sprite("STORM ELEMENTAL (round 24, e24-arcane): a thundercloud seen from above: a heavy body of dark slate cloud, "
               "three jagged yellow bolts forking out of its back (the storm kind's mark), a crackling yellow core for a "
               "head (no face) and two fists of cloud each holding a spark. #back (bolts), #arm-l/#arm-r, #body. " + LAY)
    CLOUD, DCLOUD, BOLT = "#6E7CA6", "#4A5680", "#FFE66B"
    S.group("back", (100, 90), "the bolts")
    for pts in ([(66, 76), (78, 72), (68, 54), (78, 52), (58, 24), (64, 46), (54, 48), (60, 68)],
                [(94, 70), (108, 70), (100, 46), (112, 44), (100, 4), (102, 34), (88, 38), (96, 54)],
                [(122, 74), (136, 76), (142, 58), (150, 60), (152, 26), (138, 48), (130, 44), (128, 62)]):
        S.shape(rpoly(pts, 2), BOLT, shadow=0, decor=f'<path d="{poly(pts[:4])}" fill="#FFFBEA" opacity="0.4"/>')
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 52, 110), "a cloud fist with a spark")
        x, y = 100 + s * 58, 156
        S.shape(band_taper([(100 + s * 52, 106), (100 + s * 62, 130), (x, y - 8)], 26, 22), DCLOUD, shadow=0)
        S.shape(circles([(x - 8, y, 12), (x + 8, y, 12), (x, y - 8, 12), (x, y + 6, 12)]), CLOUD, shadow=3,
                decor=hi(x - 6, y - 10, 7, 4, 0.3, col="#FFFFFF"))
        S.shape(rpoly(star(x, y + 2, 9, 4, 4, 20), 1), BOLT, shadow=1, side=False)
    S.group("body")
    puffs = cloud(100, 108, 58, 14, 0.62)
    S.shape(puffs, CLOUD, shadow=4,
            decor=f'<path d="{ell(100, 152, 60, 24)}" fill="{DCLOUD}" opacity="0.5"/>' + hi(72, 76, 16, 7, 0.25, col="#FFFFFF"))
    core(S, "gStormCore", [(0, "#FFFFFF"), (0.5, "#FFF7C2"), (1, "#FFD84A")], y=122, r=24)
    S.raw(strokes("M 92 110 L 102 120 L 96 124 L 108 136", "#C8A020", 2.6, 0.6))
    return S
