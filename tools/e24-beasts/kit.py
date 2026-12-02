"""e24-beasts (round 24 art lane): the shared kit. Built on the library the liked wolves were made with
(tools/art-foeart/src: lib.py Sprite = soft top-left-lit fill + darker right side + contact shadow per shape; the
outline is added by the game). Files go to art/r24/e24-beasts/<name>.svg as game copies (no outline filter inside)."""
import sys, math, re, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools" / "art-foeart" / "src"))
from common import *          # noqa: Sprite, blob, sym, ell, rr, circ, cloud, strokes, strip, band, shade, light, frame, f, curve
from wild8 import tufts      # the wolves' mane of pointed tufts

OUT = ROOT / "art" / "r24" / "e24-beasts"
INKC = "#2E2836"     # the wolves' nose
CLAW = "#F4F1EA"     # the wolves' claws
LAYOUT = ("Top-down, facing DOWN (+y), centre (100,100), 220 box like art/enemies. Parts in draw order inside #sprite; "
          "no outline in the file (the game adds it). No eyes.")


def save(name, S):
    OUT.mkdir(parents=True, exist_ok=True)
    t = S.svg()
    t = re.sub(r'<filter id="outline".*?</filter>\n?', '', t, flags=re.S).replace(' filter="url(#outline)"', '')
    p = OUT / f"{name}.svg"
    p.write_text(t, encoding="utf-8")
    return p


def taper(spine, w0, w1, t=0.8):
    """A limb along a polyline: half width w0 at the start, w1 at the (rounded) end."""
    n = len(spine)
    L, R = [], []
    for i, (x, y) in enumerate(spine):
        a, b = spine[max(i - 1, 0)], spine[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        w = w0 + (w1 - w0) * i / (n - 1)
        L.append((x + nx * w, y + ny * w)); R.append((x - nx * w, y - ny * w))
    a, b = spine[-2], spine[-1]
    d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
    tip = (b[0] + (b[0] - a[0]) / d * w1, b[1] + (b[1] - a[1]) / d * w1)
    return blob(L + [tip] + R[::-1], t)


def bend(p0, p1, p2, n=7):
    """A smooth 3-point limb spine (hip, knee, foot)."""
    return curve(p0, p1, p2, n)


def mx(pts):
    return [(200 - x, y) for x, y in pts]


def paw(S, fur, cx, cy, a, k=1.0, claws=3, claw=CLAW, cl=9, pad=None):
    """The wolves' paw: a round furry pad with short claws forward (+y in its own frame)."""
    T = f"{frame(cx, cy, a)} scale({k})"
    xs = {2: (-4.5, 4.5), 3: (-6.5, 0, 6.5), 4: (-9, -3, 3, 9)}[claws]
    for dx in xs:
        S.shape(f"M -2.8 0 L 2.8 0 L 0 {cl} Z", claw, T=f"{T} translate({dx} 9)", shadow=0, side=False)
    S.shape(pad or blob([(-12, -9), (0, -13), (12, -9), (13, 5), (0, 12), (-13, 5)], 0.9), fur, T=T, shadow=3)


def nose(S, x, y, rx=8.5, ry=6.5, col=INKC, dot="#6A6278"):
    S.shape(ell(x, y, rx, ry), col, shadow=2, side=False,
            decor=f'<circle cx="{f(x - rx * 0.35)}" cy="{f(y - ry * 0.3)}" r="{f(rx * 0.28)}" fill="{dot}"/>')


def ragged(cx, cy, rx, ry, n=14, depth=0.12, seed=1, t=0.7, rot=0):
    """A soft ragged oval (a shaggy coat): n clumps round an ellipse, each clump's tip a little in or out (fixed
    pseudo-random by seed), rounded valleys between; no thin spikes, unlike tufts() stretched."""
    pts = []
    for i in range(2 * n):
        a = math.radians(rot + 360 * i / (2 * n) - 90)
        j = ((i * 7919 + seed * 104729) % 97) / 97 - 0.5
        k = 1 + (0.06 * j if i % 2 == 0 else -depth + 0.04 * j)
        pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    return blob(pts, t)
