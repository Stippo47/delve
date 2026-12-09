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
        self.out.append(('a', s))

    def decal(self, s):
        """Painted over what is drawn before, never outlined (only matters in a file with own-outlined parts)."""
        self.out.append(('d', s))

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
        # (round 25: "I don't know if I like the line highlight you've been putting on stuff. Especially things that
        # should be rather matte") no line highlights on any wild prop
        return ''

    def piece(self, s):
        """A part outlined on its own (data-ink="own"): where it lies over the part before, its line shows."""
        self.own = True
        self.out.append(('o', s))

    def text(self):
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" width="220" height="220">\n'
                '  <!-- %s -->\n  <defs>\n    %s\n  </defs>\n%s  <g id="sprite" stroke-linejoin="round">\n    %s\n  </g>\n</svg>\n'
                % (self.note, '\n    '.join(self.defs), ''.join('  %s\n' % p for p in self.pre), '\n    '.join(self.items())))

    def items(self):
        # a file with own-outlined parts outlines only those: so there every plain part is made one too
        return [('<g data-ink="own">%s</g>' % s) if (k == 'o' or (k == 'a' and self.own)) else s for k, s in self.out]


def scallop(pts, bulge=1.0):
    """A closed path through the points, each span an outward arc (the Ent's leafy crown: lobes). bulge scales the arc
    radius against half the span (1 = half circles, more = flatter)."""
    d = 'M%s %s' % (f(pts[0][0]), f(pts[0][1]))
    n = len(pts)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        r = math.hypot(b[0] - a[0], b[1] - a[1]) / 2 * bulge
        d += ' A%s %s 0 0 1 %s %s' % (f(r), f(r), f(b[0]), f(b[1]))
    return d + ' Z'


def tube(pts, w0, w1, k=1.0, n=24, wf=None):
    """A tapering tube along a centre line (Catmull-Rom through pts), w0 wide at the start, w1 at the end, round tip.
    Returns a smooth closed path (one form)."""
    # sample the centre line
    m = len(pts)
    ext = [pts[0]] + list(pts) + [pts[-1]]
    cl = []
    for i in range(m - 1):
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        for s in range(n):
            t = s / n
            t2, t3 = t * t, t * t * t
            cl.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    cl.append(pts[-1])
    L, R = [], []
    N = len(cl)
    for i, (x, y) in enumerate(cl):
        a = cl[max(0, i - 1)]; b = cl[min(N - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        w = (wf(i / (N - 1)) if wf else (w0 + (w1 - w0) * i / (N - 1))) / 2
        L.append((x + nx * w, y + ny * w)); R.append((x - nx * w, y - ny * w))
    # round end cap
    ex, ey = cl[-1]; px, py = cl[-2]
    dx, dy = ex - px, ey - py; d = math.hypot(dx, dy) or 1
    tip = (ex + dx / d * w1 / 2, ey + dy / d * w1 / 2)
    pts2 = L[::3] + [L[-1], tip, R[-1]] + R[::-3][1:]
    return poly(pts2)
