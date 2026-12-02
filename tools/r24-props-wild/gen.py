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
from lib import Svg, smooth, poly, ring, blob, ell, f, INK, SHADE  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'art', 'r24', 'r24-props-wild')
PIECES = {}


def piece(name, theme, sc=1.2, r=33, sh=None, what='', flat=False):
    def deco(fn):
        PIECES[name] = dict(fn=fn, theme=theme, sc=sc, r=r, sh=sh, what=what, flat=flat)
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
@piece('boulder-moss', 'wildwood', r=33, what='a two-humped boulder with a blanket of moss slipping off its top-left')
def boulder_moss(S):
    body = smooth([(30, 100), (40, 66), (66, 42), (104, 32), (140, 40), (164, 64), (171, 92), (182, 118), (177, 148), (153, 168), (118, 172), (92, 164), (64, 167), (42, 150), (32, 126)])
    top1 = smooth([(62, 92), (66, 68), (88, 54), (116, 54), (138, 68), (140, 90), (124, 106), (96, 112), (72, 106)])
    top2 = smooth([(122, 140), (130, 126), (148, 122), (162, 132), (160, 148), (144, 156), (128, 152)])
    moss = smooth([(26, 104), (30, 82), (40, 64), (48, 48), (64, 38), (82, 34), (98, 24), (118, 27), (138, 32), (153, 46), (150, 62), (138, 68), (129, 58), (120, 64), (117, 82), (104, 92), (92, 80), (83, 86), (79, 106), (65, 112), (55, 100), (45, 106), (38, 119)], k=0.9)
    peb = blob(46, 160, [15, 13, 14, 12, 15, 13])
    S.add(S.form(peb, S.lg(*STONE), shade=(5, 6, 0.26)))
    S.add(S.form(body, S.lg(*STONE), shade=(16, 18, 0.28), inner=[
        S.line('M172 94 C160 104 150 112 134 116', SHADE, 5, 0.22),
        S.top(top2, S.lg(*STONE_TOP), drop=(4, 6, 0.2)),
        S.top(top1, S.lg(*STONE_TOP), drop=(6, 9, 0.2)),
        tr(5, 8, S.path(moss, SHADE, 0.25)),
    ]))
    S.add(S.form(moss, S.lg(*MOSS), shade=(9, 11, 0.24), shade_col='#2A421A', inner=[
        S.path(blob(62, 62, [15, 11, 14, 10, 13, 11]), MOSS_HI, 0.75),
        S.path(blob(102, 44, [16, 9, 14, 8, 15, 9]), MOSS_HI, 0.75),
        S.path(blob(132, 46, [8, 6, 8, 6]), MOSS_HI, 0.6),
        S.path(blob(44, 92, [7, 6, 8, 6]), MOSS_HI, 0.6),
    ]))
    # a tuft that slid onto the low hump
    S.add(S.form(blob(151, 134, [11, 8, 10, 7, 11, 8], rot=0.4), S.lg(*MOSS), shade=(4, 5, 0.24), shade_col='#2A421A'))


def stump_outline(cx, cy, base, roots, n=72):
    pts = []
    for i in range(n):
        a = i / n * 360
        r = base
        for ra, amp, wd in roots:
            dd = (a - ra + 180) % 360 - 180
            r += amp * math.exp(-(dd / wd) ** 2)
        r += 1.6 * math.sin(math.radians(a * 5 + 40))
        pts.append((cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r))
    return pts


@piece('stump', 'wildwood', r=31, what='a cut tree stump from above: ringed face, bark wall, five roots of different lengths')
def stump(S):
    cx, cy = 100, 100
    roots = [(28, 30, 13), (98, 20, 15), (158, 32, 12), (232, 22, 14), (300, 28, 13)]
    bark = smooth(stump_outline(cx, cy, 50, roots), k=1.0)
    grooves = ''
    for ra, amp, wd in roots:
        a = math.radians(ra)
        x0, y0 = cx + math.cos(a) * 46, cy + math.sin(a) * 46
        x1, y1 = cx + math.cos(a) * (46 + amp * 0.8), cy + math.sin(a) * (46 + amp * 0.8)
        grooves += S.line('M%s %s L%s %s' % (f(x0), f(y0), f(x1), f(y1)), '#4A3422', 3.5, 0.5)
    for a in (62, 130, 195, 266, 335):
        a = math.radians(a)
        grooves += S.line('M%s %s L%s %s' % (f(cx + math.cos(a) * 44), f(cy + math.sin(a) * 44), f(cx + math.cos(a) * 51), f(cy + math.sin(a) * 51)), '#4A3422', 3, 0.4)
    face_out = blob(cx - 1, cy - 2, [43, 41, 44, 42, 43, 40, 44, 42], rot=0.3)
    face = blob(cx - 2, cy - 3, [38, 36, 39, 37, 38, 35, 39, 37], rot=0.3)
    r1 = blob(cx - 2, cy - 3, [28, 26, 29, 27, 28, 25, 29, 27], rot=0.5)
    r2 = blob(cx - 3, cy - 4, [17, 15, 18, 16, 17, 15], rot=0.2)
    S.add(S.form(bark, S.lg('#9C7752', '#5E452C'), shade=(11, 13, 0.3), inner=[
        grooves,
        S.path(face_out, '#6A4A2C'),
    ]))
    S.add(S.form(face, S.lg('#F0D3A2', '#CFA36C'), shade=None, inner=[
        S.line(r1, '#A9773F', 3, 0.55), S.line(r2, '#A9773F', 3, 0.55),
        S.path(poly([(97, 96), (136, 108), (133, 118)]), '#6A4A2C', 0.85),
        S.path(ell(97, 96, 4.5)[0], '#8E5F33'),
        tr(3, 4, S.line(blob(cx - 2, cy - 3, [38, 36, 39, 37, 38, 35, 39, 37], rot=0.3), SHADE, 7, 0.14)),
        S.glint('M70 84 C74 74 82 67 92 64', 5, 0.4),
    ]))
    # moss creeping up the long left root
    S.add(S.form(smooth([(22, 108), (30, 96), (44, 92), (56, 98), (52, 110), (42, 122), (30, 122)]), S.lg(*MOSS), shade=(4, 5, 0.24), shade_col='#2A421A', inner=[
        S.path(blob(36, 102, [8, 5, 7, 5]), MOSS_HI, 0.7)]))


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
    S.piece(cap(S, 158, 148, 24, [1, 0.95, 1.02, 0.96, 1, 0.97], [(0.1, 200, 6), (0.6, 30, 4.5), (0.62, 150, 4), (0.6, 270, 4)], hi=False))
    S.piece(cap(S, 44, 150, 17, [1, 0.96, 1.02, 0.97, 1, 0.95], [(0.15, 220, 4.5), (0.6, 40, 3.2), (0.62, 150, 3)], hi=False))
    S.piece(cap(S, 96, 92, 62, [1, 0.97, 1.02, 0.98, 1.01, 0.96, 1.02, 0.98, 1, 0.97], [
        (0.12, 215, 11.5), (0.5, 318, 9.5), (0.52, 72, 9), (0.5, 160, 8.5), (0.58, 248, 8),
        (0.82, 18, 7.5), (0.84, 118, 7.5), (0.85, 205, 7), (0.84, 288, 7), (0.86, 345, 5)], rot=0.2))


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
