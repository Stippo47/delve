# Round 24, lane r24-props-wild: a small SVG builder in the grammar of art/props/*.svg (the rocks, barrel, brazier the
# designer kept): a 220 box (viewBox -10 -10 220 220), everything solid in <g id="sprite"> (the renderer grows the one
# ink outline round it), fills lit from the top left (gradients running 0,0 -> 0.8,1), a darker right/bottom side made
# by the form's own shape laid over itself, shifted down-right, see-through dark (the rocks' way), a lit top face with
# its own small drop shade, one soft white streak. No cast shadow in the file: the game's round shadow layer does it.
import math

INK = '#2B2230'
SHADE = '#3A3138'


def f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')


def smooth(pts, closed=True, k=1.0):
    """Catmull-Rom through the points as cubic beziers (k: 1 = round, lower = tighter)."""
    n = len(pts)
    if n < 3:
        return 'M' + ' L'.join('%s %s' % (f(x), f(y)) for x, y in pts)
    d = 'M%s %s' % (f(pts[0][0]), f(pts[0][1]))
    segs = n if closed else n - 1
    for i in range(segs):
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k)
        d += ' C%s %s %s %s %s %s' % (f(c1[0]), f(c1[1]), f(c2[0]), f(c2[1]), f(p2[0]), f(p2[1]))
    return d + (' Z' if closed else '')


def poly(pts, closed=True):
    return 'M' + ' L'.join('%s %s' % (f(x), f(y)) for x, y in pts) + (' Z' if closed else '')


def ring(cx, cy, radii, rot=0.0, sy=1.0):
    """Points round (cx,cy) at equal angles, one per radius (clockwise from the right), squashed by sy."""
    n = len(radii)
    return [(cx + math.cos(rot + i / n * math.tau) * r, cy + math.sin(rot + i / n * math.tau) * r * sy) for i, r in enumerate(radii)]


def blob(cx, cy, radii, rot=0.0, sy=1.0, k=1.0):
    return smooth(ring(cx, cy, radii, rot, sy), True, k)


def ell(cx, cy, rx, ry=None, rot=0):
    ry = rx if ry is None else ry
    d = 'M%s %s a%s %s 0 1 0 %s 0 a%s %s 0 1 0 %s 0 Z' % (f(cx - rx), f(cy), f(rx), f(ry), f(rx * 2), f(rx), f(ry), f(-rx * 2))
    return d, (' transform="rotate(%s %s %s)"' % (f(rot), f(cx), f(cy)) if rot else '')


class Svg:
    def __init__(self, note):
        self.note = note
        self.defs = []
        self.pre = []    # layers before #sprite, never outlined (a glow on the floor: id="glow")
        self.out = []    # inside #sprite
        self.n = 0
        self.own = False

    def uid(self, p):
        self.n += 1
        return '%s%d' % (p, self.n)

    def lg(self, c0, c1, x2=0.8, y2=1.0, x1=0.0, y1=0.0):
        i = self.uid('g')
        self.defs.append('<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (i, f(x1), f(y1), f(x2), f(y2), c0, c1))
        return 'url(#%s)' % i

    def rg(self, stops, cx=0.38, cy=0.36, r=0.7):
        """stops: [(offset, colour[, opacity])]"""
        i = self.uid('r')
        s = ''.join('<stop offset="%s" stop-color="%s"%s/>' % (f(o[0]), o[1], (' stop-opacity="%s"' % f(o[2])) if len(o) > 2 else '') for o in stops)
        self.defs.append('<radialGradient id="%s" cx="%s" cy="%s" r="%s">%s</radialGradient>' % (i, f(cx), f(cy), f(r), s))
        return 'url(#%s)' % i

    def clip(self, d, tr=''):
        i = self.uid('c')
        self.defs.append('<clipPath id="%s"><path d="%s"%s/></clipPath>' % (i, d, tr))
        return i

    # ---- emit
    def add(self, s):
        self.out.append(s)

    def path(self, d, fill, op=None, tr='', extra=''):
        return '<path d="%s" fill="%s"%s%s%s/>' % (d, fill, '' if op is None else ' opacity="%s"' % f(op), tr, extra)

    def line(self, d, col, w, op=None, cap='round'):
        return '<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="%s" stroke-linejoin="round"%s/>' % (d, col, f(w), cap, '' if op is None else ' opacity="%s"' % f(op))

    def form(self, d, fill, shade=(14, 16, 0.26), inner=(), tr='', shade_col=SHADE):
        """One moulded form: its fill, then (clipped to it) its own shape shifted down-right in see-through dark, then
        whatever is painted on it (inner: svg strings). Returns the svg string."""
        c = self.clip(d, tr)
        s = self.path(d, fill, tr=tr)
        s += '<g clip-path="url(#%s)">' % c
        if shade:
            s += '<g transform="translate(%s %s)">%s</g>' % (f(shade[0]), f(shade[1]), self.path(d, shade_col, shade[2], tr=tr))
        s += ''.join(inner) + '</g>'
        return s

    def top(self, d, fill, drop=(5, 8, 0.2), tr=''):
        """A lit top face painted on a form: its small drop shade, then itself."""
        return '<g transform="translate(%s %s)">%s</g>' % (f(drop[0]), f(drop[1]), self.path(d, SHADE, drop[2], tr=tr)) + self.path(d, fill, tr=tr)

    def glint(self, d, w=5, op=0.4):
        return self.line(d, '#FFFFFF', w, op)

    def piece(self, s):
        """A part outlined on its own (data-ink="own"): where it lies over the part before, its line shows."""
        self.own = True
        self.out.append('<g data-ink="own">%s</g>' % s)

    def text(self):
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n'
                '  <!-- %s -->\n  <defs>\n    %s\n  </defs>\n%s  <g id="sprite" stroke-linejoin="round">\n    %s\n  </g>\n</svg>\n'
                % (self.note, '\n    '.join(self.defs), ''.join('  %s\n' % p for p in self.pre), '\n    '.join(self.out)))
