"""Round 25 art lane r25-folk: the shared kit for the redone undead and humanoid foes.

Built on the heroes' A2 library (tools/art-heroart/A2: lib.py Sprite, common.py, r19.py), so every shape gets the
heroes' soft top-left-lit fill, a darker right side and a contact shadow, and every file has the heroes' layout (parts
#back / #arm-r / #body / #arm-l inside #sprite, a 220 box, centre 100,100, front = +y, arms with a data-pivot, no
outline: the game draws it). Round 24's kits (tools/e24-undead/kit.py: the Rattler's own skull, jaw, teeth and bone
hands; tools/e24-folk/folk24.py: skins, faces, the heroes' blade) are reused, not copied.

New here (round 25, the designer's notes on round 24):
- fused(): one moulded outline from several primitives (shapely union, then a small round-off), so things that attach
  grow out of what they attach to ("Pieces line up and merge") instead of being stacked parts.
- No line highlights, no crescents, no rim streaks: the only light is the library's fill and at most one soft oval on
  polished metal (soft_hi), exactly like the heroes' helms.
- No baked glows and no glowing eyes: where an effect belongs (a staff's head, a censer) the part carries a data-fx
  attribute "x y" (sprite units) for the effect system to attach to; nothing is drawn for it.
python tools/r25-folk/undead25.py [name ...]   /   python tools/r25-folk/folk25.py [name ...]
"""
import sys, pathlib, math, re
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools" / "art-heroart" / "A2"))
sys.path.insert(0, str(ROOT / "tools" / "e24-undead"))
sys.path.insert(0, str(ROOT / "tools" / "e24-folk"))
from r19 import *          # noqa: F401,F403  Sprite, shapes, colours, strokes, taper (kit12), ...
from r19 import bare
import kit as UK           # the Rattler's parts (round 24 undead kit)
import folk24 as FK        # skins, faces, the heroes' blade (round 24 folk kit)
from shapely.geometry import Polygon, Point, LineString, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity

OUT = ROOT / "art" / "r25" / "r25-folk"
BUILD = {}
LAY = ("Front = DOWN (+y), centre (100,100), the 220 box of every sprite. No outline in the file: the game draws one "
       "round the whole figure. Art only (round 25, lane r25-folk): not wired to any foe.")


def piece(fn):
    BUILD[fn.__name__.replace("_", "-")] = fn
    return fn


def save(name, S):
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / f"{name}.svg"
    p.write_text(bare(S.svg()), encoding="utf-8")
    return p


def fx(S, x, y):
    """Mark the part just opened (S.group) with where an animated effect attaches: data-fx="x y" in sprite units."""
    i = max(j for j, o in enumerate(S.out) if o.startswith("<g id="))
    S.out[i] = S.out[i].replace(">", f' data-fx="{f(x)} {f(y)}">', 1)


# ---------------------------------------------------------------- light (the heroes' only highlight: one soft oval)
def soft_hi(cx, cy, rx, ry, op=0.3):
    return f'<path d="{ell(cx, cy, rx, ry)}" fill="#FFFFFF" opacity="{op}"/>'


def ridge(x, y0, y1, w=5, light_c="#F4F6FA", dark_c="#5E6470"):
    """The heroes' helm ridge (the bandit's, the paladin's): a strip split hard down the middle, light left, dark right."""
    h = w / 2
    return (f'<path d="M {f(x - h)} {f(y0 + 5)} Q {f(x - h * 0.6)} {f(y0)} {f(x)} {f(y0)} L {f(x)} {f(y1)} L {f(x - h)} {f(y1)} Z" fill="{light_c}"/>'
            f'<path d="M {f(x)} {f(y0)} Q {f(x + h * 0.6)} {f(y0)} {f(x + h)} {f(y0 + 5)} L {f(x + h)} {f(y1)} L {f(x)} {f(y1)} Z" fill="{dark_c}"/>')


# ---------------------------------------------------------------- moulded forms (shapely)
def g_circ(cx, cy, r):
    return Point(cx, cy).buffer(r, 64)


def g_ell(cx, cy, rx, ry, a=0):
    e = affinity.scale(Point(0, 0).buffer(1, 64), rx, ry)
    if a:
        e = affinity.rotate(e, a, origin=(0, 0))
    return affinity.translate(e, cx, cy)


def g_cap(pts, w, w1=None):
    """A capsule / tapered limb along a polyline (round ends)."""
    if w1 is None or abs(w1 - w) < 1e-6:
        return LineString(pts).buffer(w / 2, 32)
    parts = []
    n = len(pts)
    for i in range(n - 1):
        a, b = pts[i], pts[i + 1]
        wa = w + (w1 - w) * i / (n - 1)
        wb = w + (w1 - w) * (i + 1) / (n - 1)
        parts.append(unary_union([Point(a).buffer(wa / 2, 32), Point(b).buffer(wb / 2, 32)]).convex_hull)
    return unary_union(parts)


def g_poly(pts):
    return Polygon(pts)


def g_smooth(pts, n=12, closed=True):
    """A closed Catmull-Rom curve through pts, as a polygon."""
    P = list(pts)
    out = []
    m = len(P)
    for i in range(m if closed else m - 1):
        p0, p1, p2, p3 = P[(i - 1) % m], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    return Polygon(out).buffer(0)


def g_path(d, n=16):
    """A closed SVG path of M/L/H/V/C/Q/Z absolute commands (the library's HEAD, SKULL, blob()s) as a polygon."""
    toks = re.findall(r"[MLHVCQZmlhvcqz]|-?\d*\.?\d+(?:e-?\d+)?", d)
    pts, i, cur, cmd = [], 0, (0, 0), None
    rings = []

    def num():
        nonlocal i
        v = float(toks[i]); i += 1; return v
    while i < len(toks):
        if re.match(r"[A-Za-z]", toks[i]):
            cmd = toks[i]; i += 1
            if cmd in "Zz":
                if pts:
                    rings.append(pts); pts = []
                continue
        if cmd == "M":
            if pts:
                rings.append(pts)
            cur = (num(), num()); pts = [cur]; cmd = "L"
        elif cmd == "L":
            cur = (num(), num()); pts.append(cur)
        elif cmd == "H":
            cur = (num(), cur[1]); pts.append(cur)
        elif cmd == "V":
            cur = (cur[0], num()); pts.append(cur)
        elif cmd == "C":
            p1, p2, p3 = (num(), num()), (num(), num()), (num(), num())
            p0 = cur
            for k in range(1, n + 1):
                t = k / n; u = 1 - t
                pts.append(tuple(u ** 3 * p0[j] + 3 * u * u * t * p1[j] + 3 * u * t * t * p2[j] + t ** 3 * p3[j] for j in (0, 1)))
            cur = p3
        elif cmd == "Q":
            p1, p2 = (num(), num()), (num(), num())
            p0 = cur
            for k in range(1, n + 1):
                t = k / n; u = 1 - t
                pts.append(tuple(u * u * p0[j] + 2 * u * t * p1[j] + t * t * p2[j] for j in (0, 1)))
            cur = p2
        else:
            raise ValueError("g_path: unsupported command " + str(cmd))
    if pts:
        rings.append(pts)
    return unary_union([Polygon(r).buffer(0) for r in rings if len(r) > 2])


def fused(*geoms, r=2.5):
    """One moulded form: the union of the parts with the inside corners rounded off (a closing of radius r), so joins
    blend like one cast shape. Returns an SVG path d."""
    g = unary_union(list(geoms))
    if r:
        g = g.buffer(r, 32).buffer(-r, 32)
    return to_d(g)


def to_d(g, prec=1):
    def ring(c):
        c = list(c.coords)
        s = "M " + " L ".join(f"{x:.{prec}f} {y:.{prec}f}" for x, y in c[:-1]) + " Z"
        return s
    polys = [g] if isinstance(g, Polygon) else list(getattr(g, "geoms", []))
    out = []
    for p in polys:
        if p.is_empty:
            continue
        p = p.simplify(0.15)
        out.append(ring(p.exterior))
        for h in p.interiors:
            out.append(ring(h))
    return " ".join(out)


def mirror_g(g, cx=100):
    return affinity.scale(g, -1, 1, origin=(cx, 0))


def sym_g(g, cx=100):
    return unary_union([g, mirror_g(g, cx)])


# ---------------------------------------------------------------- hands (no arms: the heroes' rule)
def open_hand(spread=1.0, fl=12, fw=5.2, palm=(22, 16), thumb=True, claw=0):
    """An open hand as ONE moulded form in a local frame (wrist at -y, fingers toward +y): a palm and four fingers
    blended into it, a thumb on the -x side. claw = length of a pointed tip on each finger (ghouls)."""
    pw, ph = palm
    parts = [g_ell(0, 0, pw / 2, ph / 2)]
    xs = [-7.5, -2.5, 2.5, 7.5]
    for i, x in enumerate(xs):
        L = fl + (1.5 if i in (1, 2) else -1)
        ang = (x / 7.5) * 8 * spread
        tip = (x + math.sin(math.radians(ang)) * L, ph * 0.25 + math.cos(math.radians(ang)) * L)
        parts.append(g_cap([(x * 0.9, ph * 0.2), tip], fw, fw * 0.85))
        if claw:
            dx, dy = tip[0] - x * 0.9, tip[1] - ph * 0.2
            d = math.hypot(dx, dy)
            ux, uy = dx / d, dy / d
            parts.append(g_poly([(tip[0] - uy * fw * 0.38, tip[1] + ux * fw * 0.38), (tip[0] + ux * claw, tip[1] + uy * claw),
                                 (tip[0] + uy * fw * 0.38, tip[1] - ux * fw * 0.38)]))
    if thumb:
        parts.append(g_cap([(-pw * 0.35, -1), (-pw * 0.62, ph * 0.5)], fw * 1.05, fw * 0.9))
    return unary_union(parts)


def place(g, x, y, a=0, k=1.0, flip=False):
    if flip:
        g = affinity.scale(g, -1, 1, origin=(0, 0))
    if k != 1:
        g = affinity.scale(g, k, k, origin=(0, 0))
    if a:
        g = affinity.rotate(g, a, origin=(0, 0))
    return affinity.translate(g, x, y)


# ---------------------------------------------------------------- the heroes' metal (bandit helm, paladin)
HSTEEL, HSTEEL_D, HSTEEL_RIM, RIVET = "#C3C8D1", "#5E6470", "#959EAF", "#E6EAF0"
BLADE_L, BLADE_D = "#E1E3E8", "#8E96A4"
HGOLD = "#E2A93A"
