"""Round 25 art lane r25-arcane (from round 24's e24-arcane kit): shared pieces and saving, on the A2 library the liked foes were built with (lib.py,
common.py: copied from tools/art-foeart/src). The game draws the outline, so the saved files carry no filter."""
import re, math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from common import *

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / "art" / "r25" / "r25-arcane"
PARTS = ("Parts in draw order inside #sprite; the game draws the outline. Facing = DOWN (+y), centre (100,100). "
         "Hands and whatever they hold are in the arm groups, never in #body.")
PIECES = {}   # name -> (builder, sizeU, title, family)


def piece(name, size, title, family):
    def deco(fn):
        PIECES[name] = (fn, size, title, family)
        return fn
    return deco


def bare(svg):
    svg = re.sub(r'<filter id="outline".*?</filter>\n?', '', svg, flags=re.S)
    svg = re.sub(r'<g id="sprite"[^>]*>', '<g id="sprite">', svg, count=1)
    return svg


def fx(S, name, x, y):
    """Round 25: an effect anchor (where the casters lane's animated effects attach: a flame jet, sparks, a glow). Art
    never bakes the effect itself; the anchors go on #sprite as data-fx="name x y; ..." (the game reads nothing yet)."""
    if not hasattr(S, "fxs"):
        S.fxs = []
    S.fxs.append(f"{name} {f(x)} {f(y)}")


def save(name, S, sub=None):
    out = OUT / sub if sub else OUT
    out.mkdir(parents=True, exist_ok=True)
    p = out / f"{name}.svg"
    svg = bare(S.svg())
    if getattr(S, "fxs", None):
        svg = svg.replace('<g id="sprite">', f'<g id="sprite" data-fx="{"; ".join(S.fxs)}">', 1)
    p.write_text(svg, encoding="utf-8")
    return p


def hi(x, y, rx, ry, o=0.22, a=0, col="#FFFFF4"):
    """A soft catch-light (top left of a form)."""
    t = f' transform="rotate({a} {f(x)} {f(y)})"' if a else ""
    return f'<path d="{ell(x, y, rx, ry)}" fill="{col}" opacity="{o}"{t}/>'


def fillp(d, col, o=1.0):
    op = f' opacity="{o}"' if o < 1 else ""
    return f'<path d="{d}" fill="{col}"{op}/>'


def grad_r(S, gid, stops, cx=0.4, cy=0.36, r=0.75):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    S.add_def(f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{r}">{s}</radialGradient>')
    return f"url(#{gid})"


def grad_l(S, gid, stops, x1=0, y1=0, x2=0, y2=1):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    S.add_def(f'<linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>')
    return f"url(#{gid})"


def band_taper(pts, w0, w1, t=0.8):
    """A limb along a polyline, w0 wide at the start, w1 at the end, round ends."""
    n = len(pts)
    L, R = [], []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(i - 1, 0)], pts[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        w = (w0 + (w1 - w0) * i / (n - 1)) / 2
        L.append((x + nx * w, y + ny * w))
        R.append((x - nx * w, y - ny * w))
    return blob(L + R[::-1], t)


def leaf(cx, cy, a, L, w):
    T = frame(cx, cy, a)
    return blob([(0, 0), (w * 0.9, L * 0.3), (w, L * 0.55), (0, L), (-w, L * 0.55), (-w * 0.9, L * 0.3)], 0.8), T


def crown(S, cx, cy, R, n, col, dcol, sy=0.8, k=0.62, rot=0, shadow=0):
    T = f"translate({cx} {cy}) scale(1 {sy}) translate({-cx} {-cy})"
    S.shape(cloud(cx, cy, R, n, k, rot), col, shadow=shadow, T=T,
            decor=(fillp(ell(cx, cy, R * 0.55, R * 0.55), dcol, 0.5) + hi(cx - R * 0.35, cy - R * 0.35, R * 0.32, R * 0.26, 0.14)))


def rpoly(pts, r=5):
    """A polygon with its corners rounded by r (crystals, cut stone, plate)."""
    n = len(pts)
    d = ""
    for i in range(n):
        p0, p1, p2 = pts[i - 1], pts[i], pts[(i + 1) % n]
        def toward(a, b):
            L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            k = min(r, L / 2) / L
            return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
        a, b = toward(p1, p0), toward(p1, p2)
        d += (f"M {f(a[0])} {f(a[1])}" if i == 0 else f" L {f(a[0])} {f(a[1])}") + f" Q {f(p1[0])} {f(p1[1])} {f(b[0])} {f(b[1])}"
    return d + " Z"


def tongues(cx, cy, R, tips, sx=1.0, t=0.7):
    """A flame-like outline: tips = [(angle deg, length factor)], valleys halfway between at 0.62 R. Angle 0 = +y (front),
    180 = back."""
    pts = []
    n = len(tips)
    for i, (a, k) in enumerate(tips):
        a2, k2 = tips[(i + 1) % n]
        if a2 < a:
            a2 += 360
        for ang, r in ((a, R * k), ((a + a2) / 2, R * 0.6 * min(1.0, (k + k2) / 2))):
            pts.append((cx + r * math.sin(math.radians(ang)) * sx, cy + r * math.cos(math.radians(ang))))
    return blob(pts, t)
