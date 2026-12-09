"""Round 25 art lane r25-arcane: the elementals. The designer on round 24's: all five picked, "I like the bodies overall.
Wouldn't mind seeing head alternatives although what is here is good if you can't make something better. This goes
for all of them"; storm "lacking a bit"; "I'd like to see more of them for the other elements like dark and radiant,
plants, etc".

So: the five bodies kept as they were, with the round 25 lessons applied only where they broke one (line highlights
and glints gone, crystals cleaned to a few clean forms, no bubble glints); three heads for every element (the
round 24 core kept as A, and two others); storm reworked; dark, radiant and plant elementals on the same build (a
body with the element's own silhouette and one mark, a head, two fists of the element, no arms drawn past the fists'
roots, no face, no glow: cores are lit by their own paint only).

    fire_elemental(head="core" | "drop" | "crest")   etc.; heads per element in HEADS.
"""
from arcane import *

HEAD_WORDS = {"core": "A: the round 24 core (a bright ball, no face)",
              "drop": "B: a head made of the element, drawn back like the wisp's tail, a small core at its front",
              "crest": "C: the core with a crest of the element's mark fanning back from it"}


def grad(S, gid, stops, cx=0.42, cy=0.4, r=0.7):
    st = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    S.add_def(f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{r}">{st}</radialGradient>')
    return f"url(#{gid})"


def core(S, gid, stops, x=100, y=120, r=24, sh=5, deco=""):
    """Head A, round 24's core: a ball lit by its own paint (light at the top left), one soft catch-light like the
    liked wisp's (0.35 there; 0.3 here), no halo."""
    S.shape(circ(x, y, r), fill=grad(S, gid, stops), shadow=sh, side=False,
            decor=hi(x - r * 0.3, y - r * 0.33, r * 0.36, r * 0.27, 0.3, col="#FFFFFF") + deco)
    fx(S, "core", x, y)


def drop(S, gid, outer, inner, x=100, y=118, r=24, L=42, core_stops=None):
    """Head B: a head of the element itself in the liked wisp's own shape: round at the front, drawn back into a tuft
    of three tips (one point alone read as a nose), its inner colour lighter, a small core set in its front."""
    r, L = r * 1.12, L * 0.9
    pts = [(x, y + r), (x + r * 0.92, y + r * 0.3), (x + r * 0.8, y - r * 0.5), (x + r * 0.62, y - r - L * 0.55),
           (x + r * 0.3, y - r - L * 0.3), (x, y - r - L), (x - r * 0.3, y - r - L * 0.3), (x - r * 0.62, y - r - L * 0.55),
           (x - r * 0.8, y - r * 0.5), (x - r * 0.92, y + r * 0.3)]
    S.shape(blob(pts, 0.8), fill=grad(S, gid + "o", [(0, inner), (1, outer)], cy=0.7, r=0.75), shadow=5, sop=0.35,
            side=False, over=f"url(#{S._grad(outer, 'side')})")
    if core_stops:
        S.shape(circ(x, y + r * 0.25, r * 0.5), fill=grad(S, gid + "c", core_stops), shadow=2, side=False)
    fx(S, "core", x, y + r * 0.25)


def crest(S, gid, stops, mark, x=100, y=120, r=22):
    """Head C: the core with a crest of the element's mark fanning back from behind it (the mark is drawn first, so
    the core covers its roots: one form, not a pile)."""
    mark(S, x, y, r)
    core(S, gid, stops, x, y, r)


def fist_pair(S, build, pivot_dx=52, pivot_y=112, words="a fist"):
    """Two fists, each its own part (#arm-l, #arm-r), built for its side."""
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * pivot_dx, pivot_y), words)
        build(S, s)


# ==================================================================== fire
FIRE_CORE = [(0, "#FFFBEA"), (0.5, "#FFF0B0"), (1, "#FFC85A")]


def fire_body(S):
    S.add_def('<radialGradient id="fFire" cx="0.5" cy="0.72" r="0.7"><stop offset="0" stop-color="#FFC85A"/>'
              '<stop offset="0.45" stop-color="#FF8A3D"/><stop offset="1" stop-color="#C8401F"/></radialGradient>'
              '<radialGradient id="fMid" cx="0.5" cy="0.75" r="0.7"><stop offset="0" stop-color="#FFE08A"/>'
              '<stop offset="1" stop-color="#FF9A44"/></radialGradient>'
              '<radialGradient id="fFist" cx="0.45" cy="0.62" r="0.7"><stop offset="0" stop-color="#FFF0B0"/>'
              '<stop offset="0.45" stop-color="#FFB04A"/><stop offset="1" stop-color="#E0582A"/></radialGradient>')
    S.group("back", (100, 96), "the flame body")
    outer = [(40, 132), (32, 106), (34, 84), (20, 60), (44, 68), (40, 40), (62, 54), (66, 22), (82, 44), (96, 4),
             (110, 38), (128, 12), (132, 46), (156, 30), (154, 62), (178, 56), (166, 86), (168, 108), (160, 132),
             (134, 150), (100, 156), (66, 150)]
    S.shape(blob(outer, 0.75), fill="url(#fFire)", shadow=0, side=False, over=f"url(#{S._grad('#B8361C', 'side')})")
    inner = [(66, 130), (58, 104), (62, 82), (54, 62), (72, 70), (76, 44), (92, 62), (100, 30), (110, 60), (124, 42),
             (128, 72), (146, 64), (138, 94), (134, 128), (100, 142)]
    S.shape(blob(inner, 0.75), fill="url(#fMid)", shadow=0, side=False, catch=False)

    def fist(S, s):
        x, y = 100 + s * 54, 154
        S.shape(band_taper([(100 + s * 52, 110), (100 + s * 58, 132), (x, y - 6)], 26, 22), fill="url(#fFire)",
                shadow=0, side=False, over=f"url(#{S._grad('#B8361C', 'side')})")
        S.shape(blob([(x - 16, y - 2), (x - 10, y - 20), (x - 2, y - 12), (x + 4, y - 26), (x + 10, y - 12), (x + 17, y - 4),
                      (x + 14, y + 12), (x, y + 18), (x - 14, y + 12)], 0.8), fill="url(#fFist)", shadow=3, side=False,
                over=f"url(#{S._grad('#B8361C', 'side')})")
    fist_pair(S, fist, words="a fist of flame")
    S.group("body")
    plates = [[(38, 108), (40, 84), (56, 68), (76, 62), (82, 74), (70, 90), (58, 112)],
              [(162, 108), (160, 84), (144, 68), (124, 62), (118, 74), (130, 90), (142, 112)],
              [(86, 56), (100, 50), (114, 56), (110, 68), (90, 68)]]
    cracks = ["M 44 100 L 50 94 L 49 88 L 56 82 L 60 74 M 56 82 L 63 82 L 68 76",
              "M 156 100 L 150 92 L 152 86 L 145 80 L 142 72 M 145 80 L 137 79", "M 92 58 L 98 62 L 103 59 L 108 63"]
    for pts, cr in zip(plates, cracks):   # basalt plates, their cracks painted ember (paint, no glow)
        S.shape(blob(pts, 0.75), "#4A3E3C", shadow=4, decor=strokes(cr, "#FF9A44", 2.6))


def fire_mark(S, x, y, r):
    for a, L in ((-34, 30), (0, 40), (34, 30)):   # three flame tongues, each curling as the wisp's tail does
        T = f"translate({x} {y}) rotate({180 + a})"
        S.shape(blob([(-r * 0.5, 0), (-r * 0.45, L * 0.5), (-4, r + L * 0.75), (2, r + L), (r * 0.25, r + L * 0.45),
                      (r * 0.5, 0)], 0.8), fill="url(#fFire)", T=T, shadow=0, side=False)


@piece("fire-elemental", 124, "Fire elemental", "Elementals")
def fire_elemental(head="core"):
    S = Sprite("FIRE ELEMENTAL (round 25, r25-arcane; head " + head + "): round 24's picked body kept: a spirit of flame "
               "seen from above, flame tongues behind, a broken shell of basalt plates with ember cracks painted in, two "
               "fists of flame. Head: " + HEAD_WORDS[head] + ". #back (the flame, sways), #arm-l/#arm-r, #body. " + LAY)
    fire_body(S)
    if head == "core":
        core(S, "fCore", FIRE_CORE, y=120, r=26)
    elif head == "drop":
        drop(S, "fDrop", "#E0582A", "#FFE08A", y=120, r=26, L=40, core_stops=FIRE_CORE)
    else:
        crest(S, "fCore", FIRE_CORE, fire_mark, y=120, r=24)
    return S


# ==================================================================== frost
ICE, DICE, SNOW = "#86CDEE", "#4A9CC8", "#FAFDFF"
FROST_CORE = [(0, "#FFFFFF"), (0.55, "#DDF6FF"), (1, "#8CCFEE")]


def shard(S, x, y, a, L, w, col, shadow=0):
    """One clean ice shard: a long six-sided prism ending in a point, one lit face (round 25: fewer, cleaner crystals,
    never stacked piles)."""
    T = f"translate({f(x)} {f(y)}) rotate({f(a)})"
    S.shape(rpoly([(-w, 0), (w, 0), (w * 0.8, L * 0.72), (0, L), (-w * 0.8, L * 0.72)], 3), col, T=T, shadow=shadow,
            decor=f'<path d="M 0 0 L -{f(w)} 0 L -{f(w * 0.8)} {f(L * 0.72)} L 0 {f(L)} Z" fill="#FFFFFF" opacity="0.28"/>')


def frost_body(S):
    S.group("back", (100, 96), "the shards")
    # round 24 had five shards overlapping in a pile; now three clean ones, spread so none sits on another
    for x, y, a, L, w, col in ((70, 70, 180 - 38, 62, 14, DICE), (100, 62, 180, 72, 15, "#5AAAD4"), (130, 70, 180 + 38, 62, 14, DICE)):
        shard(S, x, y, a, L, w, col)

    def fist(S, s):
        x, y = 100 + s * 58, 158
        S.shape(band_taper([(100 + s * 52, 106), (100 + s * 62, 132), (x, y - 8)], 26, 22), ICE, shadow=0)
        S.shape(rpoly([(x - 18, y - 12), (x - 4, y - 20), (x + 16, y - 14), (x + 20, y + 6), (x + 8, y + 20), (x - 12, y + 18),
                       (x - 20, y + 2)], 5), ICE, shadow=3,
                decor=f'<path d="M {x - 4} {y - 20} L {x - 2} {y + 2} L {x - 20} {y + 2} L {x - 18} {y - 12} Z" fill="#FFFFFF" opacity="0.3"/>')
    fist_pair(S, fist, 54, 110, "a fist of ice")
    S.group("body")
    body = rpoly([(36, 96), (52, 66), (80, 54), (120, 54), (148, 66), (164, 96), (160, 128), (136, 150), (100, 156),
                  (64, 150), (40, 128)], 12)
    S.shape(body, ICE, shadow=0,
            decor='<path d="M 36 96 L 52 66 L 92 100 L 40 128 Z" fill="#FFFFFF" opacity="0.26"/>'
            '<path d="M 92 100 L 164 96 L 160 128 L 136 150 Z" fill="#2E6E9C" opacity="0.26"/>'
            '<path d="M 92 100 L 136 150 L 100 156 L 64 150 Z" fill="#2E6E9C" opacity="0.12"/>')
    snow = blob([(38, 94), (46, 70), (66, 56), (100, 50), (134, 56), (154, 70), (162, 94), (154, 100), (148, 92), (140, 104),
                 (130, 90), (118, 98), (106, 88), (92, 100), (80, 90), (68, 102), (58, 90), (46, 102)], 0.8)
    S.add_def('<linearGradient id="gSnow" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#FFFFFF"/>'
              '<stop offset="1" stop-color="#E4F2FA"/></linearGradient>')
    S.shape(snow, fill="url(#gSnow)", shadow=5, sop=0.25, side=False, over=f"url(#{S._grad('#9FC8E0', 'side')})")


def frost_mark(S, x, y, r):
    for a, L in ((-30, 34), (0, 44), (30, 34)):
        shard(S, x + math.sin(math.radians(a)) * r * 0.3, y - r * 0.3, 180 - a, r + L, 9, "#BFE6F8")


@piece("frost-elemental", 124, "Frost elemental", "Elementals")
def frost_elemental(head="core"):
    S = Sprite("FROST ELEMENTAL (round 25, r25-arcane; head " + head + "): round 24's picked body kept: a spirit of ice seen "
               "from above, faceted blue ice under a drift of snow, now three clean shards behind (round 24's were a "
               "pile), two fists of cut ice. Head: " + HEAD_WORDS[head] + ". #back (the shards), #arm-l/#arm-r, #body. " + LAY)
    frost_body(S)
    flake = strokes("M 100 112 L 100 136 M 89.6 118 L 110.4 130 M 89.6 130 L 110.4 118", "#FFFFFF", 2.4, 0.55)
    if head == "core":
        core(S, "gFrostCore", FROST_CORE, y=124, r=24, deco=flake)
    elif head == "drop":
        # an ice head: one big clean six-sided crystal lying back, its lit faces flat (a cut gem, not a pile)
        hx, hy = 100, 122
        hexa = [(hx, hy + 26), (hx + 22, hy + 12), (hx + 22, hy - 18), (hx, hy - 40), (hx - 22, hy - 18), (hx - 22, hy + 12)]
        S.shape(rpoly(hexa, 5), "#A8DCF4", shadow=5, sop=0.35,
                decor=f'<path d="{poly([hexa[4], hexa[5], hexa[0], (hx, hy)])}" fill="#FFFFFF" opacity="0.35"/>'
                f'<path d="{poly([hexa[1], hexa[2], (hx, hy - 6), (hx, hy)])}" fill="#2E6E9C" opacity="0.22"/>')
        fx(S, "core", hx, hy)
    else:
        crest(S, "gFrostCore", FROST_CORE, frost_mark, y=124, r=22)
    return S


# ==================================================================== earth
SOIL, DSOIL, TURF, STONE, AMB = "#8A6A4E", "#5E4634", "#7E9A4E", "#A89C8C", "#E8A848"


def crystal(S, x, y, a, L, w, col=AMB, shadow=3):
    """One clean amber crystal: a prism with a pointed end and one lit face."""
    T = f"translate({f(x)} {f(y)}) rotate({f(a)})"
    S.shape(rpoly([(-w, 0), (w, 0), (w, L * 0.72), (0, L), (-w, L * 0.72)], 2.5), col, T=T, shadow=shadow,
            decor=f'<path d="M 0 0 L -{f(w)} 0 L -{f(w)} {f(L * 0.72)} L 0 {L} Z" fill="#FFF0C0" opacity="0.4"/>')


def earth_body(S):
    def fist(S, s):
        x, y = 100 + s * 60, 160
        S.shape(band_taper([(100 + s * 58, 100), (100 + s * 68, 130), (x, y - 6)], 32, 26), SOIL, shadow=0,
                decor=strokes(f"M {100 + s * 56} 116 Q {100 + s * 72} 126 {100 + s * 62} 144", DSOIL, 2.4, 0.6))
        S.shape(blob([(x - 20, y - 6), (x - 10, y - 20), (x + 8, y - 20), (x + 21, y - 6), (x + 18, y + 12), (x + 2, y + 20),
                      (x - 16, y + 14)], 0.9), STONE, shadow=3,
                decor=strokes(f"M {x + 4} {y - 18} L {x + 8} {y - 2} L {x + 16} {y + 4}", "#7A6E60", 2.2, 0.6))
    fist_pair(S, fist, 60, 104, "a soil arm and boulder fist")
    S.group("body")
    mound = blob([(24, 110), (30, 80), (56, 56), (100, 46), (144, 56), (170, 80), (176, 110), (160, 136), (130, 148),
                  (100, 150), (70, 148), (40, 136)], 0.9)
    turf = blob([(46, 74), (66, 58), (100, 52), (134, 58), (154, 74), (138, 90), (118, 80), (100, 92), (80, 80), (62, 90)], 0.8)
    S.shape(mound, SOIL, shadow=0,
            decor=f'<path d="{turf}" fill="{TURF}"/>'
            + f'<path d="{ell(62, 112, 6, 4.5)} {ell(146, 116, 5, 4)} {ell(132, 100, 4, 3)} {ell(52, 96, 4, 3)}" fill="#B8AC9A"/>'
            + strokes("M 38 120 Q 50 126 58 136 M 162 120 Q 150 126 142 136", DSOIL, 3, 0.5))
    # round 24 had a fan of three shards on each shoulder; now two clean crystals each, spread apart
    for s in (-1, 1):
        bx, by = 100 + s * 56, 76
        crystal(S, bx, by, 180 + s * 22, 30, 8)
        crystal(S, bx + s * 8, by + 6, 180 + s * 62, 22, 7)


def earth_stone(S, deco=""):
    S.shape(blob([(100, 92), (124, 98), (134, 120), (126, 144), (100, 154), (74, 144), (66, 120), (76, 98)], 0.95), STONE,
            shadow=6, decor=strokes("M 120 102 L 114 118 L 122 128", "#7A6E60", 2.4, 0.5) + deco)


@piece("earth-elemental", 132, "Earth elemental", "Elementals")
def earth_elemental(head="core"):
    S = Sprite("EARTH ELEMENTAL (round 25, r25-arcane; head " + head + "): round 24's picked body kept: a walking hill seen "
               "from above, dark loam with turf and pebbles, clean amber crystals at the shoulders (round 24's were piles "
               "of shards), boulder fists. Head: " + {"core": "A: round 24's smooth river stone", "drop": "B: the river "
               "stone with one clean amber crystal growing back out of it", "crest": "C: the river stone wearing a cap "
               "of turf"}[head] + ". #arm-l/#arm-r, #body. " + LAY)
    earth_body(S)
    if head == "drop":
        crystal(S, 100, 104, 180, 44, 10, shadow=0)
        earth_stone(S)
    elif head == "crest":
        earth_stone(S, deco=f'<path d="{blob([(68, 118), (76, 98), (100, 90), (124, 98), (132, 118), (120, 112), (110, 120), (100, 110), (90, 120), (80, 112)], 0.8)}" fill="{TURF}"/>')
    else:
        earth_stone(S)
    fx(S, "core", 100, 122)
    return S


# ==================================================================== air
AIR, DAIR = "#D6E8EE", "#9BB8C6"
AIR_CORE = [(0, "#FFFFFF"), (0.6, "#F2FAFC"), (1, "#BCD6E0")]


def air_body(S):
    S.group("back", (100, 90), "wind streamers")
    # round 24's swooshes kept; the pale line painted along each (a line highlight) gone
    for th0, k, col in ((96, 0.9, DAIR), (166, 1.2, "#B8D0DA"), (236, 1.0, DAIR)):
        spine = []
        for i in range(7):
            t = i / 6
            r, th = 40 + 48 * k * t, math.radians(th0 + 80 * t)
            spine.append((100 + r * math.sin(th), 104 + r * math.cos(th)))
        S.shape(band_taper(spine, 32, 4), col, shadow=0)

    def fist(S, s):
        x, y = 100 + s * 56, 154
        sw = 1 if s > 0 else 0
        S.shape(band_taper([(100 + s * 50, 108), (100 + s * 58, 130), (x, y - 6)], 22, 16), AIR, shadow=0)
        S.shape(circ(x, y, 17), AIR, shadow=3,
                decor=strokes(f"M {x + s * 10} {y - 6} A 10 10 0 1 {sw} {x - s * 2} {y + 10} A 6 6 0 1 {sw} {x - s * 4} {y}", DAIR, 2.6, 0.8))
    fist_pair(S, fist, 50, 110, "a whirlwind fist")
    S.group("body")
    S.shape(cloud(100, 110, 54, 13, 0.62), AIR, shadow=0, decor=f'<path d="{ell(100, 150, 56, 22)}" fill="{DAIR}" opacity="0.35"/>')


def air_mark(S, x, y, r):
    for th0 in (150, 210):   # two small curls of wind leaving the head, both turning the same way
        spine = []
        for i in range(6):
            t = i / 5
            rr_, th = r * 0.6 + 40 * t, math.radians(th0 + 70 * t)
            spine.append((x + rr_ * math.sin(th), y + rr_ * math.cos(th)))
        S.shape(band_taper(spine, 24, 4), DAIR, shadow=0)


@piece("air-elemental", 120, "Air elemental", "Elementals")
def air_elemental(head="core"):
    S = Sprite("AIR ELEMENTAL (round 25, r25-arcane; head " + head + "): round 24's picked body kept: a gust seen from "
               "above, pale cloud, three streamers turning one way (their painted highlight lines gone), whirlwind fists. "
               "Head: " + HEAD_WORDS[head] + ". #back (the streamers), #arm-l/#arm-r, #body. " + LAY)
    air_body(S)
    if head == "core":
        core(S, "gAirCore", AIR_CORE, y=124, r=22)
    elif head == "drop":
        drop(S, "gAirDrop", DAIR, "#F2FAFC", y=122, r=24, L=38, core_stops=AIR_CORE)
    else:
        crest(S, "gAirCore", AIR_CORE, air_mark, y=124, r=22)
    return S


# ==================================================================== water
WAT, DWAT = "#5DB7E0", "#2F7FB8"
WAT_CORE = [(0, "#FFFFFF"), (0.5, "#DFF6FF"), (1, "#7CCCEE")]


def water_body(S):
    S.group("back", (100, 90), "the splash")
    # round 24's splash lobes kept; its three loose drops (separate islands, each ringed in ink, with glints) gone
    lobes = blob([(42, 100), (36, 76), (46, 56), (58, 64), (64, 46), (80, 36), (88, 50), (100, 30), (114, 48), (122, 34),
                  (138, 44), (140, 62), (156, 54), (164, 74), (160, 100)], 0.85)
    S.shape(lobes, DWAT, shadow=0)

    def fist(S, s):
        x, y = 100 + s * 56, 156
        S.shape(band_taper([(100 + s * 52, 108), (100 + s * 60, 132), (x, y - 6)], 24, 20), WAT, shadow=0)
        S.shape(circ(x, y, 18), WAT, shadow=3)
    fist_pair(S, fist, 52, 112, "a fist of water")
    S.group("body")
    body = blob([(36, 112), (44, 84), (70, 70), (100, 66), (130, 70), (156, 84), (164, 112), (150, 138), (124, 152),
                 (100, 156), (76, 152), (50, 138)], 0.95)
    # bubbles inside as flat paler rings of paint (no white glint dots)
    S.shape(body, WAT, shadow=4,
            decor="".join(f'<path d="{circ(x, y, r)}" fill="#BFE9F8" opacity="0.6"/>'
                          for x, y, r in ((60, 104, 5), (70, 122, 3.5), (140, 100, 4.5), (132, 132, 3), (148, 118, 3))))


def water_mark(S, x, y, r):
    S.shape(blob([(x - r * 0.9, y), (x - r, y - r * 0.9), (x - r * 0.5, y - r * 1.5), (x - r * 0.2, y - r * 1.1), (x, y - r * 1.9),
                  (x + r * 0.3, y - r * 1.2), (x + r * 0.6, y - r * 1.6), (x + r, y - r * 0.9), (x + r * 0.9, y)], 0.85), DWAT, shadow=0)


@piece("water-elemental", 124, "Water elemental", "Elementals")
def water_elemental(head="core"):
    S = Sprite("WATER ELEMENTAL (round 25, r25-arcane; head " + head + "): round 24's picked body kept: a living wave seen "
               "from above, a smooth body of water, a crown of splash lobes behind (the loose drops gone), round water "
               "fists; bubbles as flat paint, no glints. Head: " + HEAD_WORDS[head] + ". #back, #arm-l/#arm-r, #body. " + LAY)
    water_body(S)
    if head == "core":
        core(S, "gWatCore", WAT_CORE, y=122, r=24)
    elif head == "drop":
        drop(S, "gWatDrop", DWAT, "#8ED4F2", y=120, r=25, L=40, core_stops=WAT_CORE)
    else:
        crest(S, "gWatCore", WAT_CORE, water_mark, y=122, r=22)
    return S


# ==================================================================== storm (reworked)
CLOUD, DCLOUD, BOLT, DBOLT = "#7482AC", "#4A5680", "#FFE066", "#E0A82A"
STORM_CORE = [(0, "#FFFFFF"), (0.5, "#FFF7C2"), (1, "#FFD84A")]


def bolt(S, T, L=60, w=11, shadow=2):
    """One chunky forked bolt along local +y, three zigzag steps, solid yellow paint (a thing, not a glow)."""
    k = L / 60
    pts = [(-w, 0), (w * 0.7, 0), (w * 0.25, 18 * k), (w * 1.25, 18 * k), (-w * 0.1, 40 * k), (w * 0.7, 40 * k), (-w * 0.7, 60 * k),
           (-w * 1.0, 60 * k), (-w * 0.4, 44 * k), (-w * 1.35, 44 * k), (-w * 0.15, 24 * k), (-w * 1.15, 24 * k)]
    S.shape(rpoly(pts, 3.6), BOLT, T=T, shadow=shadow, over=f"url(#{S._grad(DBOLT, 'side')})")


def storm_body(S):
    # (p25-foes polish: three long bolts forking out of the back and two long bolts in the fists made it the spikiest
    # thing at game size.) Now the silhouette is the cloud's: the thunderhead trails back in a tail of heaped billows
    # (as the fire trails its tongues), only two bolts fork out past its back edge, and each fist grips a short
    # bolt whose point alone shows past the knuckles. Five jagged things became two small tips and two points.
    S.group("back", (100, 90), "the thunderhead's trailing billows and two short bolts")
    for x, y, a in ((80, 50, 180 - 32), (120, 50, 180 + 32)):
        bolt(S, f"translate({x} {y}) rotate({a})", L=46, w=12, shadow=0)
    S.shape(circles([(100, 70, 28), (76, 80, 22), (124, 80, 22), (100, 46, 21), (84, 56, 16), (116, 56, 16)]),
            DCLOUD, shadow=0, over=f"url(#{S._grad(DCLOUD, 'side')})")

    def fist(S, s):
        x, y = 100 + s * 58, 154
        # a cloud fist gripping a short bolt, point forward (the heroes' grip: the fist over it)
        bolt(S, f"translate({x + s * 2} {y - 6}) rotate({s * 4})", L=44, w=10, shadow=0)
        S.shape(circles([(x - 9, y - 2, 12), (x + 9, y - 2, 12), (x, y - 10, 12), (x, y + 6, 11)]), CLOUD, shadow=3,
                over=f"url(#{S._grad(DCLOUD, 'side')})")
        fx(S, ("l" if s < 0 else "r") + "-spark", x, y + 30)
    fist_pair(S, fist, 54, 110, "a cloud fist gripping a short bolt")
    S.group("body")
    # the thundercloud in two tones: a dark heavy underside, lighter billows heaped on top of it
    S.shape(cloud(100, 112, 60, 14, 0.62), DCLOUD, shadow=0)
    S.shape(cloud(96, 100, 44, 9, 0.7, 12), CLOUD, shadow=4, sop=0.3)


def storm_mark(S, x, y, r):
    bolt(S, f"translate({x + 4} {y - r * 0.4}) rotate(180)", L=r + 34, w=11, shadow=0)


@piece("storm-elemental", 124, "Storm elemental", "Elementals")
def storm_elemental(head="core"):
    S = Sprite("STORM ELEMENTAL (round 25, r25-arcane, reworked; head " + head + "; the designer: 'lacking a bit'): a "
               "thunderhead seen from above, lighter billows heaped on a dark heavy underside, two big chunky bolts "
               "forking back out of it, and in each cloud fist a short bolt held like a javelin. The bolts are solid "
               "yellow things, not glows (the crackle is an effect at data-fx). Head: " + HEAD_WORDS[head] + ". #back "
               "(bolts), #arm-l/#arm-r, #body. " + LAY)
    storm_body(S)
    zig = strokes("M 93 112 L 103 121 L 97 125 L 108 136", "#C8A020", 2.6, 0.6)
    if head == "core":
        core(S, "gStormCore", STORM_CORE, y=124, r=24, deco=zig)
    elif head == "drop":
        # (p25-foes polish: a small pale cloud with a thin bolt line painted on it was the weakest head.) Now a
        # thunderhead of a head in the wisp's way: a big round billow of pale storm cloud, clearly lighter than the
        # body, its two side billows swept back, and the storm's own small bright core set in its front where the
        # cloud parts (the same core as head A, smaller), so it reads as a head with the lightning inside it.
        S.shape(circles([(100, 118, 22), (82, 108, 14), (118, 108, 14), (88, 94, 12), (112, 94, 12), (100, 100, 16)]), "#C6CEEA",
                shadow=5, sop=0.35, over=f"url(#{S._grad(CLOUD, 'side')})")
        S.shape(circ(100, 128, 11.5), fill=grad(S, "gStormCoreB", STORM_CORE), shadow=2, side=False)
        fx(S, "core", 100, 128)
    else:
        crest(S, "gStormCore", STORM_CORE, storm_mark, y=124, r=22)
    return S


# ==================================================================== dark (new)
SHADE, INSIDE, VIO = "#3A3052", "#7A5EB4", "#8E7AC8"


def dark_body(S):
    S.group("back", (100, 96), "trailing shadow")
    # smoke, not flame: the fire's tongues, each blunt and rounded at its end (two points close together per tip)
    tips = [(28, 64), (46, 44), (70, 30), (100, 20), (130, 30), (154, 44), (172, 64)]
    valleys = [(44, 78), (58, 60), (84, 50), (116, 50), (142, 60), (156, 78)]
    outer = [(38, 128), (30, 104), (30, 86)]
    for i, (tx, ty) in enumerate(tips):
        a = math.atan2(ty - 100, tx - 100) + math.pi / 2
        outer += [(tx - 6 * math.cos(a), ty - 6 * math.sin(a)), (tx + 6 * math.cos(a), ty + 6 * math.sin(a))]
        if i < len(valleys):
            outer.append(valleys[i])
    outer += [(170, 86), (170, 104), (162, 128), (134, 148), (100, 154), (66, 148)]
    S.shape(blob(outer, 0.9), SHADE, shadow=0)
    # lighter violet smoke inside it (the fire's lighter inner flame, in shadow's colours)
    inner = [(64, 128), (56, 104), (58, 84), (52, 68), (70, 72), (76, 52), (92, 64), (100, 44), (108, 64), (124, 52), (130, 72),
             (148, 68), (142, 84), (144, 104), (136, 128), (100, 140)]
    S.shape(blob(inner, 0.85), INSIDE, shadow=0, catch=False)

    def fist(S, s):
        x, y = 100 + s * 56, 156
        S.shape(band_taper([(100 + s * 52, 110), (100 + s * 58, 132), (x, y - 6)], 24, 20), SHADE, shadow=0)
        S.shape(circles([(x - 7, y, 12), (x + 7, y, 12), (x, y - 8, 12), (x, y + 6, 11)]), INSIDE, shadow=3)
    fist_pair(S, fist, 52, 112, "a fist of shadow")
    S.group("body")


DARK_CORE = [(0, "#FBF8FF"), (0.5, "#E2D6FF"), (1, "#A88AE6")]


def dark_core(S, x=100, y=122, r=24):
    core(S, "gDarkCore", DARK_CORE, x, y, r)


def dark_mark(S, x, y, r):
    for a, L in ((-34, 26), (0, 34), (34, 26)):
        T = f"translate({x} {y}) rotate({180 + a})"
        S.shape(blob([(-r * 0.5, 0), (-r * 0.5, L * 0.6), (-6, r + L), (6, r + L), (r * 0.5, L * 0.6), (r * 0.5, 0)], 0.95),
                SHADE, T=T, shadow=0)


@piece("dark-elemental", 124, "Dark elemental", "Elementals")
def dark_elemental(head="core"):
    S = Sprite("DARK ELEMENTAL (round 25, r25-arcane, new; head " + head + "): the elementals' build in shadow, seen from "
               "above: the fire elemental's build in smoke: a near-black body of smoke drawn back into blunt rounded tongues, a lighter "
               "violet smoke inside it, two fists of shadow; no plates, the colours are its mark. Head: " +
               {"core": "A: a pale violet core", "drop": "B: a head of smoke drawn back, a core at its front",
                "crest": "C: the core with a crest of dark smoke"}[head] + ". #back, #arm-l/#arm-r, #body. " + LAY)
    dark_body(S)
    if head == "core":
        dark_core(S)
    elif head == "drop":
        drop(S, "gDarkDrop", SHADE, "#8A6EC4", y=120, r=25, L=40, core_stops=DARK_CORE)
    else:
        dark_mark(S, 100, 122, 22)
        dark_core(S, 100, 122, 22)
    return S


# ==================================================================== radiant (new)
GOLD, DGOLD, PALE = "#F4CF62", "#C8962E", "#FFF3C8"
RAD_CORE = [(0, "#FFFFFF"), (0.55, "#FFF8DC"), (1, "#F8DC80")]


def radiant_body(S):
    S.group("back", (100, 96), "the sunburst")
    # straight, even rays all round the back: a sun's, never a flame's (each a solid tapered blade of pale gold)
    for a in range(-90, 91, 30):
        T = f"translate(100 104) rotate({180 + a})"
        L = 62 if a % 60 == 0 else 50
        S.shape(rpoly([(-12, 30), (12, 30), (2.5, L + 30), (-2.5, L + 30)], 4), "#F8E08A", T=T, shadow=0)

    def fist(S, s):
        x, y = 100 + s * 56, 156
        S.shape(band_taper([(100 + s * 52, 110), (100 + s * 58, 132), (x, y - 6)], 24, 20), GOLD, shadow=0)
        S.shape(circ(x, y, 17), GOLD, shadow=3)
    fist_pair(S, fist, 52, 112, "a fist of light")
    S.group("body")
    body = blob([(38, 110), (44, 82), (68, 64), (100, 58), (132, 64), (156, 82), (162, 110), (150, 136), (124, 150),
                 (100, 154), (76, 150), (50, 136)], 0.95)
    S.shape(body, "#F2D676", shadow=4)
    # (a gold ring round the head was tried: it read as a glow halo, so the rays alone are its mark)


def radiant_mark(S, x, y, r):
    for a in (-40, 0, 40):
        T = f"translate({x} {y}) rotate({180 + a})"
        S.shape(rpoly([(-7, r * 0.6), (7, r * 0.6), (2, r + 30 + (6 if abs(a) < 20 else 0)), (-2, r + 30 + (6 if abs(a) < 20 else 0))], 3), GOLD, T=T, shadow=0)


@piece("radiant-elemental", 124, "Radiant elemental", "Elementals")
def radiant_elemental(head="core"):
    S = Sprite("RADIANT ELEMENTAL (round 25, r25-arcane, new; head " + head + "): the elementals' build in light, seen "
               "from above: a pale gold body with a sunburst of straight, even rays behind it (a sun's, not a flame's), "
               "the rays are its mark (a gold ring round the head read as a halo of glow), two gold fists. No glow: the light is paint; "
               "shimmer would be an effect. Head: " + HEAD_WORDS[head] + ". #back (rays), #arm-l/#arm-r, #body. " + LAY)
    radiant_body(S)
    if head == "core":
        core(S, "gRadCore", RAD_CORE, y=122, r=24)
    elif head == "drop":
        drop(S, "gRadDrop", DGOLD, PALE, y=120, r=25, L=36, core_stops=RAD_CORE)
    else:
        crest(S, "gRadCore", RAD_CORE, radiant_mark, y=122, r=22)
    return S


# ==================================================================== plant (new)
LEAF, DLEAF, VEIN, BARK = "#78A84E", "#4E7E34", "#3E6A2A", "#7E5E40"
SEED = [(0, "#F4F8C8"), (0.55, "#D8EC88"), (1, "#9CC450")]


def leaf_shape(L, w):
    return blob([(0, 0), (w * 0.9, L * 0.3), (w, L * 0.58), (w * 0.4, L * 0.9), (0, L), (-w * 0.4, L * 0.9), (-w, L * 0.58),
                 (-w * 0.9, L * 0.3)], 0.8)


def plant_body(S):
    S.group("back", (100, 92), "the leaves")
    # five broad leaves fanned back like a hosta's, each with one painted midrib (the Ent's crown is a cloud of small
    # leaves; this is a few big ones)
    for a, L, col in ((-64, 62, DLEAF), (64, 62, DLEAF), (-30, 76, LEAF), (30, 76, LEAF), (0, 84, "#88B85A")):
        T = f"translate(100 96) rotate({180 + a})"
        S.shape(leaf_shape(L, 22), col, T=T, shadow=0 if abs(a) > 40 else 3, decor=strokes(f"M 0 6 L 0 {L - 10}", VEIN, 2.6, 0.55))

    def fist(S, s):
        x, y = 100 + s * 58, 158
        S.shape(band_taper([(100 + s * 52, 108), (100 + s * 62, 132), (x, y - 6)], 24, 20), BARK, shadow=0)
        # a fist of root: a knot of wood with three blunt root-fingers
        for dx in (-9, 0, 9):
            S.shape(rr(x + dx, y + 12, 9, 16, 4.5), shade(BARK, 0.9), shadow=0)
        S.shape(blob([(x - 16, y - 6), (x - 6, y - 16), (x + 8, y - 16), (x + 17, y - 4), (x + 14, y + 10), (x, y + 14),
                      (x - 14, y + 10)], 0.9), BARK, shadow=3)
    fist_pair(S, fist, 54, 110, "a root fist")
    S.group("body")
    body = blob([(38, 110), (44, 82), (68, 64), (100, 58), (132, 64), (156, 82), (162, 110), (150, 136), (124, 150),
                 (100, 154), (76, 150), (50, 136)], 0.95)
    S.shape(body, "#6A9A44", shadow=4)
    for s in (-1, 1):   # a broad leaf lying over each shoulder, tip out (painted midrib)
        T = f"translate({100 + s * 24} 92) rotate({-s * 62})"
        S.shape(leaf_shape(48, 16), LEAF, T=T, shadow=3, decor=strokes("M 0 6 L 0 38", VEIN, 2.2, 0.5))


def plant_mark(S, x, y, r):
    for a in (-34, 0, 34):
        T = f"translate({x} {y}) rotate({180 + a})"
        S.shape(leaf_shape(r + 40, 15), "#A2CC6A", T=T, shadow=0, decor=strokes(f"M 0 6 L 0 {r + 30}", VEIN, 2.2, 0.5))


def bud(S, x=100, y=120, r=24):
    """Head B for plant: a closed flower bud: pale green sepals wrapped round a seed-yellow tip."""
    for a in (-60, 0, 60, 180):
        T = f"translate({x} {y}) rotate({180 + a})"
        S.shape(leaf_shape(r + 12, r * 0.55), "#8EBE5E", T=T, shadow=0 if a else 4)
    S.shape(circ(x, y + 2, r * 0.55), fill=grad(S, "gBud", SEED), shadow=3, side=False)
    fx(S, "core", x, y)


@piece("plant-elemental", 124, "Plant elemental", "Elementals")
def plant_elemental(head="core"):
    S = Sprite("PLANT ELEMENTAL (round 25, r25-arcane, new; head " + head + "): the elementals' build in growing things, "
               "seen from above: a green body with painted veins and five broad leaves fanned back behind it like a "
               "hosta's (a few big leaves: the Ent's crown is many small ones), root fists. Head: " + {
                   "core": "A: a seed of pale green-gold, lit by its paint", "drop": "B: a closed flower bud",
                   "crest": "C: the seed with three leaves fanning back"}[head] + ". #back (leaves), #arm-l/#arm-r, #body. " + LAY)
    plant_body(S)
    if head == "core":
        core(S, "gSeed", SEED, y=122, r=24)
    elif head == "drop":
        bud(S, 100, 122, 24)
    else:
        crest(S, "gSeed", SEED, plant_mark, y=122, r=22)
    return S


ELEMENTS = ("fire", "frost", "earth", "air", "water", "storm", "dark", "radiant", "plant")
HEADS = ("core", "drop", "crest")
FN = {"fire": fire_elemental, "frost": frost_elemental, "earth": earth_elemental, "air": air_elemental,
      "water": water_elemental, "storm": storm_elemental, "dark": dark_elemental, "radiant": radiant_elemental,
      "plant": plant_elemental}


def variants():
    """Every element with every head: art/r25/r25-arcane/elementals/<element>-<head>.svg"""
    out = []
    for e in ELEMENTS:
        for h in HEADS:
            out.append(save(f"{e}-{h}", FN[e](h), "elementals"))
    return out
