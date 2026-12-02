# Round 24, lane r24-props-wild: writes art/r24/r24-props-wild/*.svg and tools/r24-props-wild/pieces.json.
#   python tools/r24-props-wild/gen.py [name ...]
# Each piece is drawn by hand below (its points), in lib.py's grammar. PIECES holds what the preview needs:
# theme (the floor it is shown on), sc (the scale it is drawn at: 1.2 = one 80-unit cell, the grid rock's), r (its
# collider in room units: the game's round shadow is r x 1.45), sh (shadow discs for a long thing, in the art's frame).
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import Svg, smooth, poly, ring, blob, ell, f, scallop, tube, INK, SHADE  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'art', 'r24', 'r24-props-wild')
PIECES = {}


def piece(name, theme, sc=1.2, r=33, sh=None, what='', flat=False, cells=1):
    def deco(fn):
        PIECES[name] = dict(fn=fn, theme=theme, sc=sc, r=r, sh=sh, what=what, flat=flat, cells=cells)
        return fn
    return deco


def tr(dx, dy, s):
    return '<g transform="translate(%s %s)">%s</g>' % (f(dx), f(dy), s)


def spots(S, cx, cy, R, lst, col, op=None):
    """Spots painted on a dome: (rho 0..1, angle deg, radius). Squashed towards the rim, so the cap reads round."""
    out = ''
    for rho, a, r in lst:
        x, y = cx + math.cos(math.radians(a)) * R * rho, cy + math.sin(math.radians(a)) * R * rho
        k = max(0.5, math.sqrt(max(0.0, 1 - rho * rho)))
        d, t = ell(x, y, r * k, r, a)
        out += S.path(d, col, op, tr=t)
    return out


STONE = ('#B4AB9F', '#7A7166')
STONE_TOP = ('#D8D0C4', '#B0A79A')
MOSS = ('#8DB651', '#55873A')
MOSS_HI = '#B4D46C'


# ------------------------------------------------------------------------------------------------ the Wildwood
@piece('boulder-moss', 'wildwood', r=33, what='a round boulder under a cushion of moss that grows over its top and spills down the left')
def boulder_moss(S):
    body = smooth([(30, 98), (40, 66), (64, 42), (100, 30), (138, 36), (164, 60), (176, 96), (170, 132), (148, 160), (112, 174), (76, 168), (46, 150), (32, 124)])
    top = smooth([(70, 96), (74, 70), (96, 54), (126, 56), (146, 74), (146, 98), (128, 114), (98, 116), (78, 110)])
    # the moss: lobes round its free edge, the rest follows the rock (clipped to it)
    mpts = ring(66, 70, [62, 70, 66, 74, 68, 46, 50, 44, 58, 66, 60, 70, 64, 70], rot=-1.2)
    moss = scallop(mpts, 1.15)
    hi = scallop(ring(62, 62, [30, 34, 28, 34, 30, 26, 30, 24, 30, 26], rot=-1.0), 1.2)
    peb = blob(166, 164, [11, 10, 11, 9, 11, 10])
    S.add(S.form(peb, S.lg(*STONE), shade=(5, 6, 0.26), inner=[S.path(blob(163, 160, [5, 4, 5, 4]), STONE_TOP[0], 0.8)]))
    mc = S.clip(body)
    S.add(S.form(body, S.lg(*STONE), shade=(16, 18, 0.28), inner=[
        S.top(ell(146, 114, 16, 11)[0], S.lg(*STONE_TOP), drop=(4, 6, 0.2)),
        S.glint('M150 66 C158 74 164 84 166 96', 5, 0.3),
        tr(6, 9, S.path(moss, '#2A421A', 0.3)),
        '<g clip-path="url(#%s)">' % mc + S.path(moss, S.lg(*MOSS)) +
        '<g clip-path="url(#%s)">' % S.clip(moss) + tr(10, 12, S.path(moss, '#2A421A', 0.22)) + '</g>' +
        S.path(hi, MOSS_HI, 0.55) + S.glint('M44 74 C50 58 62 48 78 44', 5, 0.3) + '</g>',
    ]))


def stump_outline(cx, cy, base, roots, n=90):
    pts = []
    for i in range(n):
        a = i / n * 360
        r = base
        for ra, amp, wd in roots:
            dd = (a - ra + 180) % 360 - 180
            r += amp * math.exp(-(dd / wd) ** 2)
        r += 1.2 * math.sin(math.radians(a * 7 + 40))
        pts.append((cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r))
    return pts


def root_outline(cx, cy, base, roots):
    """Trunk round (cx,cy) with roots (angle, length, half width in degrees): each root a broad base narrowing to a
    round tip (two points at the tip, two shoulders), the gaps between them gently dipped."""
    pts = []
    rs = sorted(roots)
    for i, (a, ln, w) in enumerate(rs):
        na = rs[(i + 1) % len(rs)][0] + (360 if i + 1 == len(rs) else 0)
        P = lambda ang, r: (cx + math.cos(math.radians(ang)) * r, cy + math.sin(math.radians(ang)) * r)
        pts += [P(a - w, base + ln * 0.35), P(a - w * 0.42, base + ln), P(a + w * 0.42, base + ln), P(a + w, base + ln * 0.35)]
        gap = na - a
        pts.append(P(a + gap / 2, base - 3))
    return pts


@piece('stump', 'wildwood', r=31, what='a cut tree stump from above: ringed face split by one crack, bark wall, four broad roots gripping the floor')
def stump(S):
    cx, cy = 100, 98
    roots = [(18, 30, 13), (96, 14, 15), (158, 26, 12), (222, 16, 14), (292, 24, 12)]
    bark = smooth(root_outline(cx, cy, 54, roots), k=1.0)
    grooves = ''
    for ra, amp, wd in roots:
        for off in (-6, 6):
            a = math.radians(ra + off)
            x0, y0 = cx + math.cos(a) * 50, cy + math.sin(a) * 50
            x1, y1 = cx + math.cos(a) * (50 + amp * 0.75), cy + math.sin(a) * (50 + amp * 0.75)
            grooves += S.line('M%s %s L%s %s' % (f(x0), f(y0), f(x1), f(y1)), '#4A3422', 3, 0.4)
    for a in (70, 165, 245, 335):
        a = math.radians(a)
        grooves += S.line('M%s %s L%s %s' % (f(cx + math.cos(a) * 46), f(cy + math.sin(a) * 46), f(cx + math.cos(a) * 53), f(cy + math.sin(a) * 53)), '#4A3422', 3, 0.4)
    rad = [44, 43, 45, 44, 44, 42, 45, 43, 44, 43]
    face_out = blob(cx - 1, cy - 2, rad, rot=0.3)
    face = blob(cx - 2, cy - 3, [r - 5 for r in rad], rot=0.3)
    r1 = blob(cx - 4, cy - 4, [r - 16 for r in rad], rot=0.5)
    r2 = blob(cx - 6, cy - 5, [r - 28 for r in rad], rot=0.2)
    crack = smooth([(143, 92), (128, 97), (114, 100), (128, 101), (142, 101)], closed=True, k=0.4)
    S.add(S.form(bark, S.lg('#9C7752', '#5E452C'), shade=(11, 13, 0.3), inner=[grooves, S.path(face_out, '#6A4A2C')]))
    S.add(S.form(face, S.lg('#F0D3A2', '#CFA36C'), shade=None, inner=[
        S.line(r1, '#A9773F', 3, 0.5), S.line(r2, '#A9773F', 3, 0.5),
        S.path(ell(cx - 7, cy - 6, 3.5)[0], '#A9773F', 0.8),
        S.path(crack, '#4A3422', 0.9),
        tr(3, 4, S.line(blob(cx - 2, cy - 3, [r - 5 for r in rad], rot=0.3), SHADE, 7, 0.14)),
        S.glint('M68 86 C72 76 80 68 90 64', 5, 0.4),
    ]))


CAP = [(0, '#F58252'), (0.55, '#D9523A'), (1, '#A8322C')]
CREAM = '#FCEBD2'


def cap(S, cx, cy, R, wob, sp, stops=CAP, rot=0.0, hi=True):
    d = blob(cx, cy, [R * w for w in wob], rot=rot)
    inner = [
        S.line(d, '#7E2226', R * 0.26, 0.3),
        spots(S, cx, cy, R, sp, CREAM),
    ]
    if hi:
        inner.append(S.path(ell(cx - R * 0.3, cy - R * 0.34, R * 0.34, R * 0.2, -35)[0], '#FFFFFF', 0.2, tr=ell(cx - R * 0.3, cy - R * 0.34, R * 0.34, R * 0.2, -35)[1]))
    return S.form(d, S.rg(stops, cx=0.36, cy=0.32, r=0.72), shade=(R * 0.2, R * 0.24, 0.2), shade_col='#5A1A24', inner=inner)


@piece('mushroom-big', 'wildwood', r=31, what='a great red toadstool from above with two young ones under its rim')
def mushroom_big(S):
    S.piece(cap(S, 170, 150, 23, [1, 0.95, 1.02, 0.96, 1, 0.97], [(0.1, 200, 6), (0.62, 40, 4.5), (0.62, 160, 4.5)], hi=False))
    S.piece(cap(S, 32, 62, 17, [1, 0.96, 1.02, 0.97, 1, 0.95], [(0.15, 220, 4.5), (0.6, 60, 3.5)], hi=False))
    S.piece(cap(S, 100, 100, 64, [1, 0.97, 1.02, 0.98, 1.01, 0.96, 1.02, 0.98, 1, 0.97], [
        (0.1, 215, 13), (0.56, 320, 11), (0.55, 80, 10.5), (0.58, 165, 10), (0.56, 250, 9.5),
        (0.85, 25, 7.5), (0.86, 125, 7.5), (0.86, 205, 7), (0.85, 290, 7)], rot=0.2))


BARK = ('#9C7752', '#5E452C')
WOOD = ('#F0D3A2', '#CFA36C')
LEAF = ('#7DB04A', '#4E7E32')
LEAF_HI = '#A6CF62'
LEAF_SH = '#24391A'


@piece('log', 'wildwood', sc=2.4, r=22, cells=2, sh=[[-62, -4, 17], [-31, -2, 18], [0, 0, 18], [31, 1, 18], [62, 3, 16]],
       what='a fallen trunk two cells long: sawn end with rings on the left, splintered break on the right, a branch stub, moss on its back')
def log(S):
    body = smooth([(20, 74), (60, 70), (100, 72), (140, 76), (176, 80), (184, 88), (178, 96), (186, 104), (180, 114), (178, 124), (140, 128), (100, 128), (60, 126), (20, 126), (12, 100)], k=0.9)
    stub = tube([(112, 80), (122, 60), (136, 48)], 22, 14)
    S.add(S.form(stub, S.lg(*BARK), shade=(6, 7, 0.28), inner=[S.path(ell(137, 47, 6, 5)[0], WOOD[1])]))
    grooves = ''.join(S.line(smooth([(x0, y), (x0 + 40, y + 2), (x0 + 80, y + 1)], closed=False), '#4A3422', 3, 0.35)
                      for x0, y in ((40, 88), (70, 104), (34, 116), (110, 112), (124, 94), (96, 120)))
    mz = scallop(ring(78, 84, [20, 14, 22, 15, 22, 14, 20, 16], sy=0.55))
    S.add(S.form(body, S.lg(*BARK, x2=0.2, y2=1), shade=(0, 14, 0.3), inner=[
        grooves,
        S.line('M30 82 C70 78 110 80 150 86', '#FFFFFF', 5, 0.22),
        tr(4, 6, S.path(mz, LEAF_SH, 0.3)),
        S.path(mz, S.lg(*MOSS)),
        S.path(scallop(ring(72, 80, [9, 7, 10, 7, 9, 7], sy=0.6)), MOSS_HI, 0.6),
        S.path(poly([(176, 80), (196, 86), (182, 92), (198, 100), (182, 106), (194, 116), (178, 124)]), S.lg(*WOOD), 1),
    ]))
    face = ell(20, 100, 13, 27)[0]
    S.add(S.form(face, S.lg(*WOOD), shade=(5, 0, 0.22), inner=[
        S.line(ell(21, 100, 8, 18)[0], '#A9773F', 2.5, 0.6), S.line(ell(22, 100, 3.5, 9)[0], '#A9773F', 2.5, 0.6)]))


@piece('tree', 'wildwood', r=34, what='an oak seen from above: only its crown, kept to one cell, so the crown is the obstacle and never covers a fighter')
def tree(S):
    out = scallop(ring(100, 100, [74, 80, 72, 82, 76, 70, 80, 74, 78, 72, 80], rot=0.3), 1.1)
    mid = scallop(ring(88, 86, [46, 52, 44, 50, 46, 42, 50, 44, 48], rot=0.6), 1.1)
    top = scallop(ring(78, 74, [22, 26, 20, 25, 22, 19, 24], rot=0.2), 1.15)
    S.add(S.form(out, S.lg('#6A9E3E', '#3E6A2A'), shade=(14, 16, 0.3), shade_col=LEAF_SH, inner=[
        tr(6, 9, S.path(mid, LEAF_SH, 0.25)),
        S.path(mid, S.lg(*LEAF)),
        tr(4, 6, S.path(top, LEAF_SH, 0.22)),
        S.path(top, S.lg('#B0D46C', '#86B24E')),
        S.glint('M64 66 C68 58 76 54 84 54', 4.5, 0.4),
        S.path(scallop(ring(150, 66, [10, 8, 11, 9, 10], rot=0.4)), LEAF[0], 0.8),
        S.path(scallop(ring(46, 132, [9, 8, 10, 8, 9], rot=0.1)), LEAF[0], 0.7),
    ]))


@piece('bramble', 'wildwood', r=30, what='a thorn bush: a dark tangled mound bristling with pale thorns all round, canes looping over it, a few red berries')
def bramble(S):
    # the silhouette: a lobed mound whose rim is broken by thorns (one fused outline)
    pts = []
    n = 44
    for i in range(n):
        a = i / n * math.tau + 0.1
        base = 58 + 5 * math.sin(a * 3 + 1) + 3 * math.sin(a * 5)
        r = base + (14 if i % 2 == 0 else 0) * (0.7 + 0.3 * math.sin(i * 2.3))
        pts.append((100 + math.cos(a) * r, 102 + math.sin(a) * r))
    body = poly(pts)
    canes = ['M52 120 C60 80 110 60 140 84 C160 100 150 128 126 130', 'M76 64 C110 70 130 110 112 142 C100 160 74 150 72 130',
             'M150 70 C132 96 98 104 66 96']
    S.add(S.form(body, S.lg('#557E3A', '#2A4226'), shade=(12, 14, 0.34), shade_col=LEAF_SH, inner=[
        S.path(scallop(ring(88, 90, [30, 26, 33, 27, 31, 25, 30], rot=0.4), 1.15), '#6E9848', 0.9),
        ''.join(S.line(c, '#2A1A1C', 5.5, 0.5) + S.line(c, '#7A4440', 3) for c in canes[:2]),
        # thorns on the canes
        ''.join(S.path(poly([(x - 3, y), (x + dx, y + dy), (x + 3, y + 1)]), '#EAD9B8') for x, y, dx, dy in
                ((70, 82, -4, -8), (118, 70, 2, -9), (152, 100, 9, 2), (124, 118, 2, 8), (102, 84, 7, -6), (88, 152, -2, 9), (112, 150, 7, 5))),
        ''.join(S.path(ell(x, y, 6.5)[0], '#D9384A') + S.path(ell(x - 2, y - 2.2, 2.2)[0], '#FFD8D8', 0.9)
                for x, y in ((122, 52), (146, 136), (58, 140), (96, 118))),
    ]))


@piece('boulder-cracked', 'warren', r=33, what='a big faceted boulder with a forked crack across its top and a chip broken off its side')
def boulder_cracked(S):
    body = smooth([(28, 104), (36, 66), (66, 38), (108, 28), (146, 40), (170, 70), (178, 108), (164, 146), (132, 170), (90, 174), (54, 160), (34, 136)], k=0.8)
    top = smooth([(56, 96), (64, 66), (92, 50), (126, 52), (148, 74), (146, 104), (120, 120), (84, 120)], k=0.8)
    crack = 'M150 46 L132 70 L138 82 L116 100 L120 110 L92 130 L96 142 L80 168'
    fork = 'M116 100 L98 96 L84 104'
    S.add(S.form(body, S.lg('#A39A8E', '#6A6258'), shade=(16, 18, 0.3), inner=[
        S.top(top, S.lg(*STONE_TOP), drop=(6, 9, 0.2)),
        S.glint('M66 78 C72 64 84 56 98 54', 5, 0.4),
        tr(3, 3, S.line(crack, '#FFFFFF', 5, 0.35)), tr(3, 3, S.line(fork, '#FFFFFF', 4, 0.3)),
        S.line(crack, '#2B2230', 5), S.line(fork, '#2B2230', 4),
        # the chipped side: a pale flat scar
        S.path(poly([(160, 132), (176, 112), (178, 128), (168, 146)]), '#C9C0B2'),
    ]))
    S.piece(S.form(blob(178, 166, [10, 8, 10, 8, 9, 8], rot=0.5), S.lg(*STONE), shade=(3, 4, 0.25)))


def cone(S, cx, cy, R, tip=(-0.2, -0.24), cols=('#D2C4B0', '#7E7062'), ridges=7, ridge_col='#5E5246', sh=0.3, rot=0.0):
    """A cone or spire from straight above: a round foot, the tip seen near the middle (pulled to the light), drip
    ridges running down from the tip to the foot (what tells a spire from a dome), dark on its lower right."""
    rad = [R, R * 0.94, R * 1.04, R * 0.97, R * 1.02, R * 0.93, R]
    foot = blob(cx, cy, rad, rot=0.4 + rot)
    tx, ty = cx + tip[0] * R, cy + tip[1] * R
    inner = []
    for i in range(ridges):
        a = rot + i / ridges * math.tau + 0.3
        ex, ey = cx + math.cos(a) * R * 0.98, cy + math.sin(a) * R * 0.98
        mx, my = (tx + ex) / 2 + math.cos(a + 1.2) * R * 0.08, (ty + ey) / 2 + math.sin(a + 1.2) * R * 0.08
        lit = math.cos(a + math.pi * 0.75)  # facing the top-left light
        inner.append(S.line('M%s %s Q%s %s %s %s' % (f(tx), f(ty), f(mx), f(my), f(ex), f(ey)),
                            '#FFFFFF' if lit > 0.3 else ridge_col, max(2, R * 0.07), 0.35 if lit > 0.3 else 0.32))
    inner.append(S.path(ell(tx, ty, R * 0.13)[0], '#F4ECE0', 0.9))
    return S.form(foot, S.rg([(0, cols[0]), (1, cols[1])], cx=0.5 + tip[0] * 0.5, cy=0.5 + tip[1] * 0.5, r=0.62), shade=(R * 0.22, R * 0.26, sh), inner=inner)


CRY = ('#B9F2FF', '#4FA9D8')
CRY_DK = '#2D6E9E'


def shard(S, cx, cy, ang, ln, w, cols=CRY, dk=CRY_DK):
    """One crystal lying out from (cx,cy) along ang: a long six-sided prism seen from above, its point out; the lit
    face (upper left of its ridge) and the dark face either side of the ridge line."""
    a = math.radians(ang)
    ux, uy = math.cos(a), math.sin(a)
    nx, ny = -uy, ux
    P = lambda s, t: (cx + ux * s + nx * t, cy + uy * s + ny * t)
    out = [P(0, -w), P(ln * 0.78, -w), P(ln, 0), P(ln * 0.78, w), P(0, w)]
    ridge = [P(0, 0), P(ln * 0.78, 0), P(ln, 0)]
    # which side of the ridge faces the light (up-left): the side whose normal points towards (-1,-1)
    lit_side = -1 if (nx * -1 + ny * -1) < 0 else 1
    lit = [P(0, 0), P(ln * 0.78, 0), P(ln, 0), P(ln * 0.78, lit_side * w), P(0, lit_side * w)]
    return S.form(poly(out), S.lg(cols[1], dk), shade=None, inner=[
        S.path(poly(lit), S.lg(*cols)),
        S.line(poly(ridge, False), '#FFFFFF', 2.5, 0.55),
        S.line(poly([P(ln * 0.78, -w), P(ln * 0.78, w)], False), dk, 2, 0.35),
    ])


@piece('crystals', 'frost', r=32, what='a cluster of ice-blue crystals bursting out of a rock seat, points outward, one great shard and smaller ones')
def crystals(S):
    seat = blob(100, 108, [44, 40, 46, 42, 44, 38, 46, 40], rot=0.3)
    S.add(S.form(seat, S.lg('#8E8A9A', '#4E4A5C'), shade=(10, 12, 0.3)))
    for cx, cy, ang, ln, w in ((92, 108, 200, 62, 15), (108, 112, 60, 64, 14), (98, 104, 300, 74, 17), (104, 112, 125, 50, 12),
                               (96, 110, 250, 48, 11), (110, 104, 10, 56, 13), (92, 100, 160, 44, 10)):
        S.piece(shard(S, cx, cy, ang, ln, w))
    S.piece(shard(S, 100, 100, 330, 30, 13))


@piece('boulder-geode', 'warren', r=33, what='a grey boulder burst open along its shaded side: a seam of big violet crystals glowing in the split')
def boulder_geode(S):
    body = smooth([(30, 100), (40, 64), (70, 38), (110, 30), (148, 42), (172, 72), (178, 110), (160, 148), (124, 172), (82, 172), (48, 152), (32, 128)], k=0.85)
    seam = smooth([(138, 46), (166, 74), (176, 112), (160, 150), (122, 172), (96, 160), (118, 140), (132, 108), (128, 74)], k=0.9)
    top = smooth([(52, 96), (58, 68), (80, 52), (106, 52), (116, 72), (108, 100), (86, 114), (62, 112)])
    gems = ''
    for x, y, a, ln, w in ((140, 62, 200, 30, 9), (156, 90, 190, 34, 10), (154, 122, 205, 34, 10), (132, 148, 240, 30, 9), (164, 110, 170, 22, 7)):
        gems += shard(S, x + 26 * math.cos(math.radians(a + 180)) * 0, y, a, ln, w, cols=('#F6DCFF', '#B272EA'), dk='#6A2E9E')
    S.add(S.form(body, S.lg(*STONE), shade=(16, 18, 0.28), inner=[
        S.top(top, S.lg(*STONE_TOP), drop=(6, 9, 0.2)),
        S.glint('M62 78 C68 66 78 58 92 56', 5, 0.4),
        tr(-4, -4, S.path(seam, '#D8D0C4', 0.8)),
        S.path(seam, '#2A1638'),
        '<g clip-path="url(#%s)">' % S.clip(seam) + S.path(ell(150, 110, 30, 50)[0], '#B66CFF', 0.35) + gems + '</g>',
    ]))
    S.pre.append('<ellipse id="glow" cx="150" cy="112" rx="40" ry="60" fill="#C07AFF" opacity="0.2"/>')


@piece('boulder-snow', 'frost', r=33, what='a boulder under a thick cap of snow, the drift soft-edged and overhanging, icicles off its shaded lip')
def boulder_snow(S):
    body = smooth([(30, 102), (38, 66), (66, 40), (106, 30), (146, 40), (172, 70), (178, 108), (162, 146), (126, 170), (84, 172), (48, 154), (32, 128)], k=0.85)
    snow = smooth([(30, 98), (40, 60), (74, 36), (118, 30), (154, 46), (166, 76), (156, 98), (146, 104), (136, 114), (120, 112), (106, 124), (88, 120), (72, 128), (56, 120), (40, 122)], k=0.95)
    S.add(S.form(body, S.lg('#A49FA8', '#5E5A66'), shade=(16, 18, 0.3), inner=[
        tr(4, 8, S.path(snow, '#2A2E48', 0.32)),
        S.path(snow, S.lg('#FFFFFF', '#EEF4FA')),
        '<g clip-path="url(#%s)">' % S.clip(snow) + tr(12, 14, S.path(snow, '#9AB2D8', 0.2)) + '</g>',
        S.glint('M52 76 C58 58 74 46 94 42', 6, 0.95),
        ''.join(S.path(poly([(x - 4.5, y - 2), (x, y + l), (x + 4.5, y - 2)]), '#D6F0FF') for x, y, l in ((146, 104, 13), (120, 112, 10), (88, 120, 12))),
    ]))


ICE = ('#E6F8FF', '#8CC8EA')
ICE_DK = '#4A8CC0'


@piece('ice-chunks', 'frost', r=33, what='ragged ice blocks heaped like boulders (the designer: "ice chunks, ragged, not spikes"): flat lit tops, a crack, frozen bubbles')
def ice_chunks(S):
    chunks = [
        (rag(62, 72, [36, 28, 40, 30, 26, 38, 32, 35, 29], rot=0.3), rag(56, 66, [22, 17, 24, 18, 16, 23, 19], rot=0.6)),
        (rag(154, 150, [28, 24, 31, 22, 29, 26, 23], rot=0.9), rag(149, 144, [17, 14, 18, 13, 17, 15], rot=1.1)),
        (rag(116, 104, [60, 46, 62, 52, 44, 58, 50, 61, 47, 55], rot=0.1), rag(108, 96, [38, 30, 40, 33, 28, 37, 31, 39], rot=0.25)),
    ]
    for out, top in chunks:
        S.piece(S.form(out, S.lg('#A8DCF4', ICE_DK), shade=(10, 12, 0.24), shade_col='#1E3A66', inner=[
            S.top(top, S.lg(*ICE), drop=(5, 7, 0.16)),
        ]))
    S.decal(S.line('M96 70 L106 88 L98 100 L112 116 L106 128', '#5A9ACC', 3, 0.75))
    S.decal(S.glint('M80 84 C86 72 98 64 112 62', 4.5, 0.8))
    S.decal(S.glint('M42 64 C46 56 52 52 60 50', 3.5, 0.8))
    S.decal(S.path(ell(130, 90, 4)[0], '#FFFFFF', 0.8) + S.path(ell(138, 98, 2.5)[0], '#FFFFFF', 0.7) + S.path(ell(70, 82, 3)[0], '#FFFFFF', 0.7))


def rag(cx, cy, radii, rot=0.0, sy=1.0):
    """A ragged chunk: uneven corners, softly rounded."""
    return smooth(ring(cx, cy, radii, rot, sy), True, k=0.35)


BASALT = ('#5A4A4A', '#2A2026')
BASALT_TOP = ('#7A6862', '#4A3C3C')
LAVA = '#FFB43A'


@piece('lava-vent', 'ember', r=33, what='a squat cone of black rock with a glowing mouth: lava welling in its crater, hot cracks running down its sides')
def lava_vent(S):
    body = smooth(ring(100, 102, [76, 70, 78, 72, 74, 68, 78, 71, 75], rot=0.2), k=0.9)
    rim = blob(94, 94, [44, 41, 46, 42, 44, 40, 45], rot=0.3)
    mouth = blob(92, 92, [30, 28, 32, 29, 30, 27, 31], rot=0.5)
    cracks = ['M128 120 L146 132 L152 150 L166 158', 'M60 128 L50 146 L36 152', 'M124 62 L142 50 L162 54', 'M66 66 L52 52']
    S.pre.append('<ellipse id="glow" cx="94" cy="94" rx="70" ry="66" fill="#FF8A2A" opacity="0.22"/>')
    S.add(S.form(body, S.lg(*BASALT), shade=(16, 18, 0.32), shade_col='#120A10', inner=[
        ''.join(S.line(c, '#3A1A14', 7, 0.7) + S.line(c, LAVA, 3) for c in cracks),
        tr(6, 9, S.path(rim, '#120A10', 0.4)),
        S.path(rim, S.lg(*BASALT_TOP)),
        S.glint('M60 86 C62 70 72 58 86 54', 4, 0.3),
        S.path(mouth, S.rg([(0, '#FFF6C8'), (0.4, '#FFC24A'), (0.8, '#F07A26'), (1, '#C8401A')], cx=0.56, cy=0.58, r=0.6)),
        '<g clip-path="url(#%s)">' % S.clip(mouth) + tr(-8, -9, S.line(mouth, '#7A2A14', 7, 0.45)) + '</g>',
    ]))


@piece('basalt', 'ember', r=33, what='a knot of basalt columns seen end-on: six-sided tops at different heights, the tallest lit, heat in the seams')
def basalt(S):
    def hexa(cx, cy, r, rot=0.0):
        return [(cx + math.cos(rot + i * math.pi / 3) * r, cy + math.sin(rot + i * math.pi / 3) * r) for i in range(6)]
    cols = [(64, 136, 26, 0.1, 0), (140, 140, 28, 0.25, 0), (150, 72, 24, 0.05, 1), (58, 70, 25, 0.2, 1), (102, 160, 22, 0.15, 0),
            (100, 100, 34, 0.12, 2)]
    for cx, cy, r, rot, h in sorted(cols, key=lambda c: c[4]):
        out = smooth(hexa(cx, cy, r + 4, rot), k=0.25)
        top = smooth(hexa(cx - 2, cy - 3, r - 3, rot), k=0.25)
        light = [BASALT_TOP, ('#8C7A72', '#5A4A48'), ('#A08C82', '#6A5852')][h]
        S.piece(S.form(out, S.lg(*BASALT), shade=(8 + h * 3, 10 + h * 3, 0.3), shade_col='#120A10', inner=[
            S.top(top, S.lg(*light), drop=(4, 6, 0.25)),
            S.line(poly(hexa(cx - 2, cy - 3, r - 3, rot)[3:6], False), '#FFFFFF', 2.5, 0.25),
        ]))
    S.pre.append('<ellipse id="glow" cx="100" cy="108" rx="64" ry="60" fill="#FF7A2A" opacity="0.12"/>')


SAND = ('#E8C48A', '#B8894E')
SAND_TOP = ('#F6DCA8', '#D8B276')


@piece('cactus', 'dunes', r=30, what='a clump of barrel cacti from above: ribbed round tops with spine dots, one crowned with a pink flower')
def cactus(S):
    def barrel(cx, cy, R, ribs, flower=False):
        foot = scallop(ring(cx, cy, [R] * ribs, rot=0.2), 1.6)
        inner = []
        for i in range(ribs):
            a = 0.2 + (i + 0.5) / ribs * math.tau
            inner.append(S.line('M%s %s L%s %s' % (f(cx - R * 0.12), f(cy - R * 0.14), f(cx + math.cos(a) * R), f(cy + math.sin(a) * R)), '#2E5A2E', max(2, R * 0.07), 0.4))
            for k in (0.45, 0.78):
                inner.append(S.path(ell(cx + math.cos(a + 0.18) * R * k, cy + math.sin(a + 0.18) * R * k, max(1.6, R * 0.05))[0], '#FFF4D8', 0.9))
        if flower:
            fx, fy = cx - R * 0.14, cy - R * 0.16
            inner.append(S.path(scallop(ring(fx, fy, [R * 0.32] * 5, rot=0.3), 1.4), '#F27AA6'))
            inner.append(S.path(ell(fx, fy, R * 0.11)[0], '#FFD84A'))
        else:
            inner.append(S.path(ell(cx - R * 0.12, cy - R * 0.14, R * 0.1)[0], '#D8E8A8', 0.9))
        return S.form(foot, S.rg([(0, '#9CCB6A'), (1, '#3E7A3E')], cx=0.4, cy=0.36, r=0.7), shade=(R * 0.2, R * 0.24, 0.26), shade_col='#183018', inner=inner)
    S.piece(barrel(150, 142, 26, 9))
    S.piece(barrel(52, 70, 22, 8))
    S.piece(barrel(96, 100, 50, 12, flower=True))


BONE = ('#FBF1DC', '#CDB894')
BONE_DK = '#8E7656'


@piece('beast-skull', 'dunes', r=34, what='the skull of a huge horned beast, seen from above: broad brow dome, long snout, two horns sweeping back and out')
def beast_skull(S):
    horn_l = tube([(70, 78), (44, 66), (24, 76), (18, 100)], 26, 9)
    horn_r = tube([(130, 78), (156, 66), (176, 76), (182, 100)], 26, 9)
    for h in (horn_l, horn_r):
        S.piece(S.form(h, S.lg('#E8D8B8', '#9A8462'), shade=(5, 6, 0.26), shade_col='#3A2A1A', inner=[
            S.line('M70 74 C52 64 36 66 26 80', BONE_DK, 2.5, 0.3), S.line('M130 74 C148 64 164 66 174 80', BONE_DK, 2.5, 0.3)]))
    skull = smooth([(100, 40), (128, 46), (142, 70), (138, 100), (124, 120), (118, 150), (110, 176), (100, 182), (90, 176), (82, 150), (76, 120), (62, 100), (58, 70), (72, 46)], k=0.9)
    S.piece(S.form(skull, S.lg(*BONE), shade=(10, 12, 0.24), shade_col='#3A2A1A', inner=[
        # the brow ridges and the dip between them
        S.line('M74 88 C84 96 94 96 100 90 C106 96 116 96 126 88', BONE_DK, 3, 0.35),
        S.line('M100 48 L100 84', BONE_DK, 2.5, 0.25),
        # the eye sockets show as notches at its sides, the nostrils at the snout's tip
        S.path(ell(70, 104, 9, 6, 30)[0], '#4A3A2A', 0.85, tr=ell(70, 104, 9, 6, 30)[1]),
        S.path(ell(130, 104, 9, 6, -30)[0], '#4A3A2A', 0.85, tr=ell(130, 104, 9, 6, -30)[1]),
        S.path(ell(94, 170, 3.5, 5)[0], '#4A3A2A', 0.8), S.path(ell(106, 170, 3.5, 5)[0], '#4A3A2A', 0.8),
        S.line('M92 132 L98 140 L94 150', BONE_DK, 2, 0.35),
        S.glint('M78 60 C86 50 96 46 106 46', 5, 0.55),
    ]))


@piece('ribcage', 'dunes', sc=2.4, r=24, cells=2, sh=[[-54, 0, 20], [-18, 0, 22], [18, 0, 22], [54, 0, 20]],
       what='the ribs of a fallen giant, two cells long: a spine down the middle and great curved ribs arching out to both sides, half sunk in sand')
def ribcage(S):
    spine = tube([(22, 100), (60, 96), (100, 98), (140, 102), (178, 100)], 18, 12)
    for x0, lr in ((48, 1), (74, 1), (100, 1), (126, 1), (150, 1)):
        for side in (-1, 1):
            ln = 48 - abs(x0 - 96) * 0.25
            pts = [(x0, 100), (x0 + 6, 100 + side * ln * 0.5), (x0 + 16, 100 + side * ln * 0.88), (x0 + 30, 100 + side * ln)]
            S.piece(S.form(tube(pts, 11, 6), S.lg(*BONE), shade=(3, 4, 0.24), shade_col='#3A2A1A'))
    S.piece(S.form(spine, S.lg(*BONE), shade=(4, 5, 0.24), shade_col='#3A2A1A', inner=[
        ''.join(S.line('M%s 92 L%s 108' % (f(x), f(x)), BONE_DK, 2.5, 0.4) for x in range(36, 176, 13)),
        S.glint('M30 96 C70 92 110 94 160 98', 3, 0.5)]))


@piece('ant-mound', 'dunes', r=32, what='a termite mound from above: a lumpy clay tower with chimneys, their mouths dark, small tunnel holes in the packed earth')
def ant_mound(S):
    body = scallop(ring(100, 104, [70, 64, 74, 66, 72, 62, 74, 68, 70, 64], rot=0.3), 1.35)
    lumps = [(90, 88, 34), (128, 112, 22), (68, 126, 20), (132, 70, 16)]
    inner = []
    for x, y, r in sorted(lumps, key=lambda l: l[2]):
        d = scallop(ring(x, y, [r, r * 0.9, r * 1.05, r * 0.92, r, r * 0.88], rot=0.4), 1.3)
        inner += [tr(r * 0.2, r * 0.26, S.path(d, '#4A2A16', 0.3)), S.path(d, S.lg('#E0A870', '#B47444'))]
        hx, hy = x - r * 0.1, y - r * 0.12
        inner.append(S.path(ell(hx, hy, r * 0.3, r * 0.24)[0], '#3A2010'))
        inner.append(S.path(ell(hx + r * 0.05, hy + r * 0.08, r * 0.24, r * 0.12)[0], '#6A3A1E', 0.8))
    inner += [S.path(ell(x, y, 3.5, 3)[0], '#3A2010', 0.7) for x, y in ((54, 90), (150, 136), (110, 150), (40, 120))]
    inner.append(S.glint('M66 74 C72 64 82 58 94 56', 4.5, 0.35))
    S.add(S.form(body, S.lg('#C88A56', '#7E4E2C'), shade=(14, 16, 0.3), shade_col='#4A2A16', inner=inner))


@piece('reeds', 'sewers', r=30, what='a clump of reeds on a mud tussock: blades fanning out and bending over, brown cattail heads standing up among them')
def reeds(S):
    import random
    rnd = random.Random(7)
    S.add(S.form(blob(100, 104, [44, 40, 46, 42, 44, 39], rot=0.2), S.lg('#6A5A3A', '#3A2E20'), shade=(8, 9, 0.3)))
    blades = []
    for i in range(13):
        a = i / 13 * math.tau + rnd.uniform(-0.15, 0.15)
        ln = rnd.uniform(56, 84)
        bend = rnd.uniform(-0.4, 0.4)
        x0, y0 = 100 + math.cos(a) * 8, 104 + math.sin(a) * 8
        x1, y1 = 100 + math.cos(a) * ln * 0.55, 104 + math.sin(a) * ln * 0.55
        x2, y2 = 100 + math.cos(a + bend) * ln, 104 + math.sin(a + bend) * ln
        blades.append((math.cos(a + 2.35), [(x0, y0), (x1, y1), (x2, y2)]))
    for lit, pts in sorted(blades, key=lambda b: b[0]):
        col = ('#B6D46A', '#7EA444') if lit > 0 else ('#7EA444', '#4A7034')
        S.add(S.form(tube(pts, 14, 3), S.lg(*col), shade=None))
    for x, y, rot in ((86, 86, -30), (116, 94, 20), (96, 120, 60), (124, 124, 10)):
        S.add(S.form(ell(x, y, 11, 7)[0], S.lg('#B07848', '#5A3A20'), shade=(2, 3, 0.3), tr=ell(x, y, 11, 7, rot)[1], inner=[
            S.path(ell(x - 3, y - 2, 4, 2)[0], '#FFFFFF', 0.3, tr=ell(x, y, 11, 7, rot)[1])]))


@piece('lily-pads', 'sewers', r=30, flat=True, what='lily pads floating flat on water: five round leaves with their notch and veins, one white flower; flat, no shadow, walked over')
def lily_pads(S):
    def pad(cx, cy, R, notch):
        a = math.radians(notch)
        d = 'M%s %s L%s %s A%s %s 0 1 0 %s %s Z' % (f(cx), f(cy), f(cx + math.cos(a - 0.24) * R), f(cy + math.sin(a - 0.24) * R), f(R), f(R),
                                                   f(cx + math.cos(a + 0.24) * R), f(cy + math.sin(a + 0.24) * R))
        veins = ''.join(S.line('M%s %s L%s %s' % (f(cx), f(cy), f(cx + math.cos(a + k) * R * 0.8), f(cy + math.sin(a + k) * R * 0.8)), '#3E7A34', 2, 0.35)
                        for k in (1.0, 2.0, 3.14, 4.28, 5.28))
        return S.form(d, S.rg([(0, '#9AD06A'), (1, '#4E8E3E')], cx=0.4, cy=0.38, r=0.7), shade=(R * 0.1, R * 0.12, 0.18), shade_col='#1E3A1A', inner=[veins])
    for cx, cy, R, n in ((60, 64, 30, 40), (142, 72, 25, 160), (114, 140, 36, 250), (44, 142, 19, 300), (166, 154, 16, 90)):
        S.piece(pad(cx, cy, R, n))
    flower = scallop(ring(96, 100, [14] * 7, rot=0.2), 1.3)
    S.piece(S.form(flower, S.rg([(0, '#FFFFFF'), (1, '#F2C8DA')], cx=0.4, cy=0.4, r=0.7), shade=(3, 4, 0.2), inner=[
        S.path(ell(96, 100, 5)[0], '#FFD84A')]))


@piece('web', 'frost', r=30, flat=True, what='a big spider web strung across the floor of the web caves: spokes and spiral beaded with frost, a silk-wrapped catch in it; flat, no shadow')
def web(S):
    cx, cy = 100, 100
    spokes = [(a, 86 + 10 * math.sin(a * 3)) for a in [i / 11 * math.tau + 0.15 * math.sin(i * 1.7) for i in range(11)]]
    out = ''
    for a, r in spokes:
        out += S.line('M%s %s L%s %s' % (f(cx), f(cy), f(cx + math.cos(a) * r), f(cy + math.sin(a) * r)), '#F4F8FF', 2.6, 0.9)
    for k in range(1, 8):
        pts = [(cx + math.cos(a) * r * k / 8.4, cy + math.sin(a) * r * k / 8.4) for a, r in spokes]
        d = 'M%s %s' % (f(pts[0][0]), f(pts[0][1]))
        for i in range(len(pts)):
            p, q = pts[i], pts[(i + 1) % len(pts)]
            mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
            mx, my = mx + (cx - mx) * 0.08, my + (cy - my) * 0.08
            d += ' Q%s %s %s %s' % (f(mx), f(my), f(q[0]), f(q[1]))
        out += S.line(d, '#F4F8FF', 1.8, 0.8)
    beads = ''.join(S.path(ell(cx + math.cos(a) * r * k, cy + math.sin(a) * r * k, 2.2)[0], '#FFFFFF', 0.95)
                    for (a, r), k in zip(spokes, (0.5, 0.7, 0.35, 0.8, 0.6, 0.45, 0.75, 0.55, 0.65, 0.4, 0.85)))
    S.decal(out + beads)
    cocoon = smooth([(126, 58), (138, 52), (152, 60), (156, 76), (150, 92), (138, 96), (128, 86), (124, 72)])
    S.piece(S.form(cocoon, S.lg('#FFFFFF', '#B8C0CC'), shade=(4, 5, 0.25), inner=[
        S.line('M126 64 L154 70 M124 76 L156 80 M128 88 L152 90 M136 54 L130 94', '#8A94A4', 2, 0.45)]))


# ------------------------------------------------------------------------------------------------ write
def main():
    os.makedirs(OUT, exist_ok=True)
    want = sys.argv[1:]
    for name, p in PIECES.items():
        if want and name not in want:
            continue
        S = Svg('%s (round 24, lane r24-props-wild): %s. Seen from straight above; drawn at sc %s (1.2 = one cell), collider r %s room units. Made by tools/r24-props-wild/gen.py.' % (name.upper(), p['what'], p['sc'], p['r']))
        p['fn'](S)
        with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8', newline='\n') as fh:
            fh.write(S.text())
    meta = {k: {a: b for a, b in v.items() if a != 'fn'} for k, v in PIECES.items()}
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pieces.json'), 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(meta, fh, indent=1)
    print('wrote', len(want) or len(PIECES), 'pieces')


if __name__ == '__main__':
    main()
