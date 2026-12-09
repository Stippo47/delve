# Round 25, lane r25-rooms (from round 24's r24-props-wild): writes art/r25/r25-props-wild/*.svg and tools/r25-props-wild/pieces.json.
#   python tools/r25-props-wild/gen.py [name ...]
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
OUT = os.path.join(ROOT, 'art', 'r25', 'r25-props-wild')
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
@piece('boulder-moss', 'wildwood', r=24, what='a round boulder under a cushion of moss that grows over its top and spills down the left')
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


@piece('stump', 'wildwood', r=20, what='a cut tree stump from above: ringed face split by one crack, bark wall, five roots of different lengths gripping the floor')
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


@piece('mushroom-big', 'wildwood', r=22, what='a great red toadstool from above with two young ones beside it')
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
        tr(4, 6, S.path(mz, LEAF_SH, 0.3)),
        S.path(mz, S.lg(*MOSS)),
        S.path(scallop(ring(72, 80, [9, 7, 10, 7, 9, 7], sy=0.6)), MOSS_HI, 0.6),
        S.path(poly([(176, 80), (196, 86), (182, 92), (198, 100), (182, 106), (194, 116), (178, 124)]), S.lg(*WOOD), 1),
    ]))
    face = ell(20, 100, 13, 27)[0]
    S.add(S.form(face, S.lg(*WOOD), shade=(5, 0, 0.22), inner=[
        S.line(ell(21, 100, 8, 18)[0], '#A9773F', 2.5, 0.6), S.line(ell(22, 100, 3.5, 9)[0], '#A9773F', 2.5, 0.6)]))


@piece('tree', 'wildwood', sc=2.3, r=44, cells=2, flat=True, what='a tree seen from above, two cells across: a broad crown of five big leafy masses (drawn as the leaf of the Ents is) round a dark middle where the boughs meet over the trunk, and its shadow thrown on the ground down and right of it')
def tree(S):
    # (round 25: "That's a bush. That's no tree. Get rid of top lightest puff. Maybe also smaller puffs.")
    # (p25-rooms: round 25's was still one cell of many little puffs: a bush) A tree is BIG: the crown spans two cells,
    # wider than the Elder Ent, so it stands over the party. Its leaf is drawn as the liked Ents' is: a big lobed outline
    # and a few big masses in two greens. No top puff at all: five masses ring a dark middle, and in that middle the
    # main boughs show, running in from each mass to where they meet over the trunk, so you read the tree's build from
    # above. And it is tall: its shadow falls on the ground well down and right of it (painted under the sprite, soft;
    # the game lays no round disc for it).
    import random
    rnd = random.Random(11)
    S.defs.append('<radialGradient id="treesh"><stop offset="0" stop-color="#1A2612" stop-opacity="0.5"/><stop offset="0.72" stop-color="#1A2612" stop-opacity="0.4"/><stop offset="1" stop-color="#1A2612" stop-opacity="0"/></radialGradient>')
    S.pre.append('<ellipse id="treeshade" cx="122" cy="126" rx="88" ry="84" fill="url(#treesh)"/>')
    out = scallop(ring(100, 98, [84 + rnd.uniform(-5, 4) for _ in range(10)], rot=0.3), 1.2)
    inner = [S.path(out, S.lg('#34562A', '#1C3214'))]
    # the boughs, from each mass in to the trunk's top in the middle
    for d, w in (('M100 100 C88 88 76 76 62 66', 8), ('M100 100 C110 86 120 72 132 60', 6.5), ('M100 100 C118 102 134 106 150 110', 5.5), ('M100 100 C108 116 116 130 124 144', 7), ('M100 100 C88 112 76 126 62 136', 6.5)):
        inner.append(S.line(d, '#4A3424', w, 0.95))
    inner.append(S.path(ell(100, 100, 9, 8)[0], '#5A4230'))
    # the masses: five, big and of different sizes, each lit on its own upper left; the one towards the light lightest, the far one darkest
    masses = ((60, 64, 42, 1.0), (134, 56, 34, 0.7), (156, 110, 28, 0.35), (126, 148, 37, 0.2), (58, 140, 34, 0.5))
    for cx, cy, r, lit in masses:
        lobe = scallop(ring(cx, cy, [r * rnd.uniform(0.9, 1.04) for _ in range(7)], rot=rnd.uniform(0, 1)), 1.18)
        c0 = ('#86B652', '#5A9038') if lit > 0.8 else ('#70A046', '#4A7C30') if lit > 0.4 else ('#5A8A3A', '#386226')
        inner.append(tr(r * 0.18, r * 0.22, S.path(lobe, '#122010', 0.5)))
        inner.append(S.form(lobe, S.lg(*c0), shade=(r * 0.22, r * 0.26, 0.3), shade_col='#1E3418'))
    S.add(S.form(out, '#2E4A22', shade=None, inner=inner))


@piece('bramble', 'wildwood', r=20, what='a thorn bush: a dark tangled mound bristling with pale thorns all round, canes looping over it, a few red berries')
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


@piece('boulder-cracked', 'warren', r=24, what='a big boulder with one crack that follows its form: across the lit top face, then turning down the shaded side')
def boulder_cracked(S):
    # (round 25: "the top of the boulder doesn't make the crack change. Just stamped on") the crack is painted in the stone
    # and follows the form: on the lit top face it runs straight and thin; where it crosses the top face's edge onto
    # the sloping side it bends (the side faces another way) and widens, darker in the shade; no line highlight
    body = smooth([(28, 104), (36, 66), (66, 38), (108, 28), (146, 40), (170, 70), (178, 108), (164, 146), (132, 170), (90, 174), (54, 160), (34, 136)], k=0.8)
    top = smooth([(56, 96), (64, 66), (92, 50), (126, 52), (148, 74), (146, 104), (120, 120), (84, 120)], k=0.8)
    on_top = 'M150 70 L136 80 L124 88 L114 98 L104 108 L92 118'
    on_side = 'M92 118 L90 130 L84 146 L80 166'
    S.add(S.form(body, S.lg('#A39A8E', '#6A6258'), shade=(16, 18, 0.3), inner=[
        S.line(on_side, '#2E262C', 6.5, 0.8),
        S.top(top, S.lg(*STONE_TOP), drop=(6, 9, 0.2)),
        S.line(on_top, '#4A4248', 3.2, 0.8),
        S.line('M124 88 L112 82 L100 84', '#4A4248', 2.2, 0.65),
        S.path(poly([(160, 132), (176, 112), (178, 128), (168, 146)]), '#B9B0A2'),
    ]))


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
        S.line(poly([P(ln * 0.78, -w), P(ln * 0.78, w)], False), dk, 2, 0.35),
    ])


@piece('crystals', 'frost', sc=1.45, r=20, what='two clean ice-blue crystals growing out of a rock, one big and one smaller, leaning apart with open floor between them, their feet hidden in the rock; each a six-sided prism with a lit face and a shaded face')
def crystals(S):
    # (round 25, the crystal lesson: "stacking different shards on top of each other doesn't look good") three crystals,
    # apart, none over another; three flat faces each, no white ridge line.
    # (p25-rooms, re-checked) round 25's three still crossed each other at their feet, the side ones' lines running over
    # the middle one, on top of a rock seat. Now two, leaning well apart so nothing of one lies on the other, and the
    # rock they grow from is drawn over their feet (they come out of it, not lie on it).
    for cx, cy, ang, ln, w in ((92, 128, 252, 98, 20), (116, 130, 314, 62, 14)):
        S.piece(shard(S, cx, cy, ang, ln, w))
    # the rock: low and wide, its lit top face towards the light, lying over the crystals' feet
    seat = blob(104, 138, [48, 30, 26, 30, 50, 34, 28, 32], rot=0.05, sy=0.75)
    top = blob(98, 132, [34, 20, 18, 20, 34, 22, 18, 20], rot=0.05, sy=0.7)
    S.piece(S.form(seat, S.lg('#8E8A9A', '#4E4A5C'), shade=(8, 9, 0.3), inner=[S.top(top, S.lg('#A8A4B4', '#7E7A8E'), drop=(3, 5, 0.18))]))


@piece('boulder-geode', 'warren', r=24, what='a grey boulder burst open along its shaded side: a seam of big violet crystals glowing in the split')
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


@piece('boulder-snow', 'frost', r=24, what='a boulder under a thick cap of snow, the drift soft-edged and overhanging, icicles off its shaded lip')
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


@piece('ice-chunks', 'frost', r=20, what='ragged ice blocks heaped like boulders (the designer: "ice chunks, ragged, not spikes"): flat lit tops, a crack, frozen bubbles')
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


@piece('lava-vent', 'ember', r=24, what='a low vent of cooled black lava: ropey folds of rock round a crater where molten lava sits under a floating crust, one hot crack running out')
def lava_vent(S):
    # (round 25: "Meh") the cone with a target-like glowing mouth and baked glow is gone. Now: a broad low mound of black
    # ropey lava (its folds painted round the crater), the crater a ragged hole, molten lava in it as a colour, with
    # plates of dark crust floating on it; no glow in the file (heat shimmer would be an effect).
    body = smooth(ring(100, 104, [80, 74, 82, 76, 78, 72, 82, 75, 79, 74], rot=0.2), k=0.9)
    rim = smooth(ring(96, 98, [54, 46, 58, 50, 44, 56, 48, 52, 46], rot=0.3), k=0.7)
    mouth = smooth(ring(94, 96, [39, 32, 41, 34, 30, 39, 33, 37, 32], rot=0.4), k=0.8)
    folds = ''.join(S.line(d, '#120A0E', 3, 0.45) for d in ('M36 112 C40 138 64 160 92 166', 'M48 86 C40 104 44 128 60 146', 'M150 60 C168 76 176 100 170 124',
                                                            'M118 170 C140 166 158 150 166 132', 'M64 46 C84 36 112 34 134 44'))
    crust = ''.join(S.path(rag(x, y, [r, r * 0.8, r * 0.95, r * 0.75, r * 0.9], rot=a), S.lg('#4A3430', '#1E1214')) for x, y, r, a in ((82, 86, 10, 0.3), (104, 108, 8, 1.2), (110, 82, 6, 2)))
    S.add(S.form(body, S.lg('#4E4448', '#1E1A20'), shade=(16, 18, 0.32), shade_col='#0E0A0E', inner=[
        folds,
        S.line('M134 124 L150 136 L156 152 L170 160', '#1A0C0A', 8, 0.9), S.line('M134 124 L150 136 L156 152 L170 160', '#E8642A', 3.5),
        tr(5, 7, S.path(rim, '#0E0A0E', 0.45)),
        S.path(rim, S.lg('#5E5258', '#2E262C')),
        S.path(mouth, '#1A0C0A'),
        S.path(smooth(ring(95, 97, [33, 28, 35, 30, 27, 33, 29, 32, 28], rot=0.4), k=0.9), S.lg('#FFB040', '#D8461C')),
        S.line(smooth(ring(95, 97, [33, 28, 35, 30, 27, 33, 29, 32, 28], rot=0.4), k=0.9), '#A8381A', 5, 0.55),
    ]))


@piece('basalt', 'ember', r=22, what='basalt columns packed like a honeycomb, seen end-on: six-sided tops at different heights, each top lit and the taller ones throwing their shadow on the lower')
def basalt(S):
    # (round 25: "Meh") the scattered hexagons with white rims and a baked glow: now the columns fit together as basalt
    # does, sharing their edges; their heights differ, so the taller tops are lighter and shade the lower ones; matte.
    R = 24
    def hexa(cx, cy, r):
        return [(cx + math.cos(i * math.pi / 3 + math.pi / 6) * r, cy + math.sin(i * math.pi / 3 + math.pi / 6) * r) for i in range(6)]
    w = R * math.sqrt(3)
    cells = [(0, 0, 3), (1, 0, 1), (-1, 0, 2), (0.5, 1, 2), (-0.5, 1, 1), (0.5, -1, 1), (-0.5, -1, 2), (1.5, 1, 0), (-1.5, -1, 0)]
    order = sorted(cells, key=lambda c: c[2])
    tops = ['#55525C', '#716D79', '#8E8996', '#ABA6B2']
    for qx, qy, h in order:
        cx, cy = 100 + qx * w, 100 + qy * R * 1.5
        side = poly(hexa(cx, cy, R - 0.8))
        top = poly(hexa(cx - h * 1.6, cy - h * 2.0, R - 2.4))
        S.add(tr(5 + h * 6, 6 + h * 7, S.path(side, '#0E0C12', 0.4)))
        S.add(S.form(side, S.lg('#3A3640', '#1E1C24'), shade=None, inner=[S.path(top, S.lg(tops[h], '#3A3640'))]))


SAND = ('#E8C48A', '#B8894E')
SAND_TOP = ('#F6DCA8', '#D8B276')


@piece('cactus', 'dunes', r=30, what='one big barrel cactus filling its cell, seen from above: deep ribs, rows of pale spines, a pink flower on its crown with a soft rim; a small pup at its foot')
def cactus(S):
    # (round 25: "Should be bigger. Take up tile. Flower maybe soft outline") one big barrel instead of three small, the
    # flower painted on the crown with a soft darker-pink rim of its own (not the ink)
    def barrel(cx, cy, R, ribs, flower=False):
        foot = scallop(ring(cx, cy, [R] * ribs, rot=0.2), 1.7)
        inner = []
        for i in range(ribs):
            a = 0.2 + (i + 0.5) / ribs * math.tau
            inner.append(S.line('M%s %s L%s %s' % (f(cx - R * 0.1), f(cy - R * 0.12), f(cx + math.cos(a) * R * 0.98), f(cy + math.sin(a) * R * 0.98)), '#2E5A2E', max(2.4, R * 0.06), 0.45))
            for k in (0.5, 0.82):
                inner.append(S.path(ell(cx + math.cos(a + 0.2) * R * k, cy + math.sin(a + 0.2) * R * k, max(1.8, R * 0.04))[0], '#F2E8C8', 0.85))
        if flower:
            fx, fy = cx - R * 0.1, cy - R * 0.12
            pet = scallop(ring(fx, fy, [R * 0.3] * 6, rot=0.3), 1.35)
            inner.append(S.line(pet, '#B8487A', 3.2, 0.8))
            inner.append(S.path(pet, S.lg('#FFA0C4', '#E86A9E')))
            inner.append(S.path(ell(fx, fy, R * 0.1)[0], '#FFD84A'))
        return S.form(foot, S.rg([(0, '#8EC062'), (1, '#3E7A3E')], cx=0.4, cy=0.36, r=0.7), shade=(R * 0.18, R * 0.22, 0.26), shade_col='#183018', inner=inner)
    S.add(barrel(98, 98, 82, 14, flower=True))
    S.add(barrel(166, 164, 20, 8))


BONE = ('#FBF1DC', '#CDB894')
BONE_DK = '#8E7656'


@piece('beast-skull', 'dunes', r=24, what='the skull of a huge horned beast half sunk in the sand, seen from above: a broad cranium, deep eye sockets at its sides, a long tapering snout, ridged horns curling back')
def beast_skull(S):
    # (round 25: "Good but I know you can do better"; with the ribcage it could become a boss's look) one moulded skull:
    # the horns grow out of the cranium (no seam), ringed with growth ridges painted on, the sockets cut into its sides,
    # the snout narrowing to nostrils; no line highlight
    horn = lambda side: tube([(100 + side * 30, 70), (100 + side * 58, 48), (100 + side * 84, 54), (100 + side * 92, 82), (100 + side * 82, 104)], 30, 9)
    skull = smooth([(100, 34), (132, 42), (146, 66), (142, 96), (128, 114), (120, 146), (112, 178), (100, 186), (88, 178), (80, 146), (72, 114), (58, 96), (54, 66), (68, 42)], k=0.9)
    inner = []
    for side in (-1, 1):
        h = horn(side)
        rings = ''.join(S.line('M%s %s L%s %s' % (f(100 + side * a), f(b), f(100 + side * c), f(d)), '#7E6A4A', 2.6, 0.45)
                        for a, b, c, d in ((50, 40, 60, 60), (66, 38, 72, 58), (80, 46, 84, 64), (86, 64, 98, 70), (84, 84, 96, 86)))
        S.add(S.form(h, S.lg('#E2D0AA', '#8E7A58'), shade=(6, 7, 0.28), shade_col='#3A2A1A', inner=[rings]))
    S.add(S.form(skull, S.lg('#F2E6CC', '#C2AC84'), shade=(12, 14, 0.26), shade_col='#3A2A1A', inner=[
        S.line('M76 86 C86 96 94 96 100 90 C106 96 114 96 124 86', '#8E7656', 3.2, 0.4),
        S.line('M100 44 L100 84', '#8E7656', 2.4, 0.3),
        S.path(smooth([(56, 92), (72, 96), (78, 112), (66, 118), (56, 108)], k=0.7), '#3E2E20', 0.9),
        S.path(smooth([(144, 92), (128, 96), (122, 112), (134, 118), (144, 108)], k=0.7), '#3E2E20', 0.9),
        S.path(smooth([(94, 166), (100, 160), (106, 166), (104, 178), (96, 178)], k=0.7), '#3E2E20', 0.85),
        S.line('M88 128 C94 136 106 136 112 128', '#8E7656', 2.4, 0.35),
    ]))
    # the sand drifted against its lower jaw end (painted, not ink)
    S.add(S.path(smooth([(70, 176), (100, 194), (132, 176), (118, 184), (82, 184)], k=0.8), S.lg('#E8C48A', '#C89A5E'), 0.9))


@piece('ribcage', 'dunes', sc=2.4, r=24, cells=2, flat=True,
       what='the ribs of a fallen giant lying on its side, two cells long: its arched spine along one side, six long ribs sweeping over from it in one direction to the sand on the other side, an oval cage, the hollow of the chest in shade under them')
def ribcage(S):
    # (round 25: "Shadow under bad"; "could be done better") (p25-rooms: round 25's still read as a fish skeleton) A
    # fish is a straight spine down the middle with thin ribs fanning out evenly on both sides. A great beast lies on its
    # side: its spine is along ONE edge, arched like a back, a chain of knobbled vertebrae; its ribs all spring from that
    # side and sweep over the chest together, all bowed the same way like the staves of a barrel, to land in the sand on
    # the far side, long in the middle and short at both ends, so the whole is an oval cage. Under them the chest is a
    # hollow in shade and each rib throws its shadow across it (painted outside the inked sprite: the game lays no disc
    # for it). The same bone as the beast skull, so the two read as one creature.
    BONE = ('#F2E6CC', '#C2AC84')
    SAND = '#D6B079'
    def spine_at(x):  # the back's arch
        t = (x - 100) / 92.0
        return 66 - 24 * (1 - t * t)
    ribs = []
    for x0, ln in ((40, 74), (65, 102), (90, 120), (115, 122), (140, 106), (164, 80)):
        y0 = spine_at(x0) + 6
        bow = ln * 0.19
        pts = [(x0, y0), (x0 + bow * 0.75, y0 + ln * 0.28), (x0 + bow, y0 + ln * 0.58), (x0 + bow * 0.65, y0 + ln * 0.86), (x0 + bow * 0.2, y0 + ln)]
        ribs.append(pts)
    tips = [p[-1] for p in ribs]
    # the hollow of the chest: the sand inside the cage, in shade; then each rib's shadow across it (down and right)
    hollow = smooth([(34, 66), (70, 46), (112, 42), (160, 52), (182, 76)] + [(x + 10, y - 6) for x, y in reversed(tips)] + [(30, 100)], k=0.9)
    shade_ribs = ''.join(S.path(tube([(x + 9, y + 8) for x, y in pts], 13, 6), '#5A3E22', 0.24) for pts in ribs)
    S.pre.append('<g id="ribshade">%s%s</g>' % (S.path(hollow, '#9A7448', 0.24), shade_ribs))
    # the ribs, each one moulded bone, thick where it leaves the spine, tapering to its end in the sand
    for pts in ribs:
        S.piece(S.form(tube(pts, 13, 7), S.lg(*BONE), shade=(4, 4, 0.24), shade_col='#3A2A1A'))
    # the spine along the back, over the ribs' heads: a chain of vertebrae following the arch, each with its knob
    vert = ''
    xs = list(range(16, 192, 15))
    for k, x in enumerate(xs):
        y = spine_at(x); a = math.atan2(spine_at(x + 1) - spine_at(x - 1), 2)
        ca, sa = math.cos(a), math.sin(a)
        R = lambda u, v: (x + u * ca - v * sa, y + u * sa + v * ca)
        w = 7.5 if 2 <= k <= len(xs) - 3 else 6
        vert += S.form(smooth([R(-w, -6), R(w, -6), R(w + 1, 6), R(-w - 1, 6)], k=0.6), S.lg(*BONE), shade=(3, 4, 0.22), shade_col='#3A2A1A')
        vert += S.form(smooth([R(-3.5, -5), R(3.5, -5), R(2, -14), R(-2.5, -14)], k=0.7), S.lg(*BONE), shade=(2, 3, 0.2), shade_col='#3A2A1A')
    S.piece(vert)
    # sand drifted over the rib ends and over the spine's two ends: painted, soft, no line of its own
    for x, y in tips:
        S.decal(S.path(smooth(ring(x + 1, y + 1, [13, 10, 12, 9, 13, 10], rot=0.3), k=0.9), SAND))
    for x in (16, 190):
        S.decal(S.path(smooth(ring(x, spine_at(x) + 2, [15, 11, 14, 10, 15, 11], rot=0.1), k=0.9), SAND))


@piece('ant-mound', 'dunes', r=24, what='a termite mound from above: a lumpy clay tower with chimneys, their mouths dark, small tunnel holes in the packed earth')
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


@piece('reeds', 'sewers', r=16, what='a clump of reeds on a mud tussock: blades fanning out and bending over, brown cattail heads standing up among them')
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
            ]))


@piece('lily-pads', 'sewers', r=30, flat=True, what='lily pads floating on a pool of still dark water: round leaves with their notch and veins, one white flower; flat, walked over')
def lily_pads(S):
    # (round 25: "Weird just in the ground") they lie on their own pool of water now (painted outside the inked sprite,
    # so it has no ink line: water is flat); the pads keep their outline
    pool = smooth(ring(100, 102, [86, 80, 90, 78, 84, 88, 76, 86, 82, 84], rot=0.2), k=0.95)
    S.pre.append('<g id="pond">%s%s</g>' % (S.path(pool, S.lg('#3E6A6A', '#24484E')), S.line(pool, '#5E8A7A', 4, 0.45)))
    def pad(cx, cy, R, notch):
        a = math.radians(notch)
        d = 'M%s %s L%s %s A%s %s 0 1 0 %s %s Z' % (f(cx), f(cy), f(cx + math.cos(a - 0.24) * R), f(cy + math.sin(a - 0.24) * R), f(R), f(R),
                                                   f(cx + math.cos(a + 0.24) * R), f(cy + math.sin(a + 0.24) * R))
        veins = ''.join(S.line('M%s %s L%s %s' % (f(cx), f(cy), f(cx + math.cos(a + k) * R * 0.8), f(cy + math.sin(a + k) * R * 0.8)), '#3E7A34', 2, 0.35)
                        for k in (1.0, 2.0, 3.14, 4.28, 5.28))
        return S.form(d, S.rg([(0, '#9AD06A'), (1, '#4E8E3E')], cx=0.4, cy=0.38, r=0.7), shade=(R * 0.1, R * 0.12, 0.18), shade_col='#1E3A1A', inner=[veins])
    for cx, cy, R, n in ((68, 70, 28, 40), (138, 74, 23, 160), (116, 136, 32, 250), (58, 134, 18, 300)):
        S.piece(pad(cx, cy, R, n))
    flower = scallop(ring(98, 102, [13] * 7, rot=0.2), 1.3)
    S.piece(S.form(flower, S.rg([(0, '#FFFFFF'), (1, '#F2C8DA')], cx=0.4, cy=0.4, r=0.7), shade=(3, 4, 0.2), inner=[S.path(ell(98, 102, 4.5)[0], '#FFD84A')]))


@piece('web', 'frost', r=30, flat=True, what='a big spider web strung across the floor: strands thick enough to see, each with a soft grey-blue edge (no black ink), a silk-wrapped catch; flat, no shadow')
def web(S):
    # (round 25: "Too hard to see. Soft outline (not fully black)") thicker strands, each laid over a soft darker band
    # (its outline, grey-blue and see-through) instead of the game's black ink: the whole web sits outside the inked
    # sprite. Fewer frost beads.
    cx, cy = 100, 100
    spokes = [(a, 88 + 8 * math.sin(a * 3)) for a in [i / 10 * math.tau + 0.15 * math.sin(i * 1.7) for i in range(10)]]
    paths = []
    for a, r in spokes:
        paths.append('M%s %s L%s %s' % (f(cx), f(cy), f(cx + math.cos(a) * r), f(cy + math.sin(a) * r)))
    for k in range(1, 7):
        pts = [(cx + math.cos(a) * r * k / 7.2, cy + math.sin(a) * r * k / 7.2) for a, r in spokes]
        d = 'M%s %s' % (f(pts[0][0]), f(pts[0][1]))
        for i in range(len(pts)):
            p, q = pts[i], pts[(i + 1) % len(pts)]
            mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
            mx, my = mx + (cx - mx) * 0.08, my + (cy - my) * 0.08
            d += ' Q%s %s %s %s' % (f(mx), f(my), f(q[0]), f(q[1]))
        paths.append(d)
    soft = ''.join(S.line(d, '#4A5A70', 6.5, 0.35) for d in paths)
    silk = ''.join(S.line(d, '#F4F8FF', 3.2, 0.95) for d in paths)
    beads = ''.join(S.path(ell(cx + math.cos(a) * r * k, cy + math.sin(a) * r * k, 2.6)[0], '#FFFFFF') for (a, r), k in zip(spokes[::2], (0.5, 0.72, 0.36, 0.8, 0.6)))
    cocoon = smooth([(126, 58), (138, 52), (152, 60), (156, 76), (150, 92), (138, 96), (128, 86), (124, 72)])
    coc = S.line(cocoon, '#4A5A70', 5, 0.4) + S.path(cocoon, S.lg('#FFFFFF', '#B8C0CC')) + S.line('M126 64 L154 70 M124 76 L156 80 M128 88 L152 90', '#8A94A4', 2, 0.45)
    S.pre.append('<g id="webs">%s%s%s%s</g>' % (soft, silk, beads, coc))


# ------------------------------------------------------------------------------------------------ write
def main():
    os.makedirs(OUT, exist_ok=True)
    want = sys.argv[1:]
    for name, p in PIECES.items():
        if want and name not in want:
            continue
        S = Svg('%s (round 25, lane r25-rooms): %s. Seen from straight above; drawn at sc %s (1.2 = one cell), collider r %s room units. Made by tools/r25-props-wild/gen.py.' % (name.upper(), p['what'], p['sc'], p['r']))
        p['fn'](S)
        with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8', newline='\n') as fh:
            fh.write(S.text())
    meta = {k: {a: b for a, b in v.items() if a != 'fn'} for k, v in PIECES.items()}
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pieces.json'), 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(meta, fh, indent=1)
    print('wrote', len(want) or len(PIECES), 'pieces')


if __name__ == '__main__':
    main()
