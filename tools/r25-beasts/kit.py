"""r25-beasts (round 25 art lane): the shared kit. Built on the foe-art library the liked wolves were made with
(tools/art-foeart/src lib.py: Sprite = soft top-left-lit fill + darker right side + contact shadow per shape; the game
adds the outline). Files go to art/r25/r25-beasts/<name>.svg (no outline filter inside).

Round 25 rules this kit carries (the designer's round 24 notes): no line down the middle of a head; no eye glows or
highlight dots on eyes; claws sit on toes; parts that animate (tails, tongues, pincers) are their own named layers,
laid out straight and neutral, with the pivot at the joint."""
import sys, math, re, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools" / "art-foeart" / "src"))
from common import *          # noqa: Sprite, blob, sym, ell, rr, circ, cloud, strokes, shade, light, frame, f, curve
from wild8 import tufts      # noqa: the wolves' mane of pointed tufts

OUT = ROOT / "art" / "r25" / "r25-beasts"
INKC = "#2E2836"     # the wolves' nose
LAYOUT = ("Top-down, facing DOWN (+y), centre (100,100), 220 box like art/enemies. Parts in draw order inside #sprite; "
          "no outline in the file (the game adds it). No eyes drawn, no glows.")


def save(name, S):
    OUT.mkdir(parents=True, exist_ok=True)
    t = S.svg()
    t = re.sub(r'<filter id="outline".*?</filter>\n?', '', t, flags=re.S).replace(' filter="url(#outline)"', '')
    p = OUT / f"{name}.svg"
    p.write_text(t, encoding="utf-8")
    return p


def mx(pts):
    return [(200 - x, y) for x, y in pts]


def side(s):
    """Points given for the left side (x < 100) -> that side (s = -1 left, 1 right)."""
    return (lambda pts: pts) if s < 0 else mx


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


# ------------------------------------------------------------------ bodies from a profile
def interp(prof, y):
    """prof: [(y, half width)] in rising y. The half width at y (linear between the given rows)."""
    if y <= prof[0][0]:
        return prof[0][1]
    for (y0, w0), (y1, w1) in zip(prof, prof[1:]):
        if y0 <= y <= y1:
            return w0 + (w1 - w0) * (y - y0) / (y1 - y0)
    return prof[-1][1]


def body(prof, back, front, t=0.95):
    """A symmetric body: the back tip at y=back, then the profile rows, the front tip at y=front."""
    half = [(100, back)] + [(100 - w, y) for y, w in prof] + [(100, front)]
    return blob(sym(half), t)


def band_of(prof, ya, yb, out=1.5, sag=4.0, n=6):
    """A band of the body between rows ya and yb that follows the body's own edge (out units proud of it), its back
    and front edges bowed forward by sag at the middle: a fitted plate or saddle."""
    L = [(100 - interp(prof, ya + (yb - ya) * i / n) - out, ya + (yb - ya) * i / n) for i in range(n + 1)]
    front = [(100 - interp(prof, yb) * 0.5, yb + sag * 0.75), (100, yb + sag)]
    backe = [(100, ya + sag), (100 - interp(prof, ya) * 0.5, ya + sag * 0.75)]
    half = backe[::-1][:0] + L + front
    pts = [(100, ya + sag)] + [(100 - interp(prof, ya) * 0.5, ya + sag * 0.75)] + L + front
    pts = pts + [(200 - x, y) for x, y in pts[::-1]][1:-1]
    return blob(pts, 0.7)


# ------------------------------------------------------------------ paws and claws
def toe_paw(S, fur, cx, cy, a, k=1.0, toes=4, claw="#E8E0CE", cl=8.0, cw=3.0, under=True, cuff=None):
    """A heavy paw (bear): a round pad whose front edge is toes, one claw out of each toe, every claw pointing the same
    way (the paw's forward, +y in its own frame), evenly spaced, the same length: the claws line up with the toes.
    cuff: (colour, n) a ring of feathers over the wrist (the owlbear)."""
    T = f"{frame(cx, cy, a)} scale({k})"
    xs = {3: (-7, 0, 7), 4: (-10.5, -3.5, 3.5, 10.5), 5: (-12, -6, 0, 6, 12)}[toes]
    ty = 9.0
    if under:   # claws first: each grows out from under its toe
        for x in xs:
            S.shape(f"M {f(x - cw)} {f(ty)} L {f(x + cw)} {f(ty)} L {f(x + cw * 0.15)} {f(ty + 5 + cl)} L {f(x - cw * 0.15)} {f(ty + 5 + cl)} Z",
                    claw, T=T, shadow=0, side=False)
    # the pad's outline runs round the back and sides, then over each toe in turn: one shape, the toes its front edge
    pts = [(xs[-1] + 4.6, ty - 3), (15.5, -3), (12, -12.5), (0, -15.5), (-12, -12.5), (-15.5, -3), (xs[0] - 4.6, ty - 3)]
    for i, x in enumerate(xs):
        pts += [(x - 3.4, ty + 3.2), (x, ty + 5.4), (x + 3.4, ty + 3.2)]
        if i < len(xs) - 1:
            pts.append(((x + xs[i + 1]) / 2, ty - 1.8))
    S.shape(blob(pts, 0.8), fur, T=T, shadow=3)
    if cuff:
        col, n = cuff   # one band over the wrist, its front edge a row of n rounded feather tips pointing to the toes
        # (p25-foes polish: the tips were sharp points and read as a zigzag band; now round scallops, the mantle's own)
        d = "M -16 -3 C -17 -10 -9 -15.5 0 -15.5 C 9 -15.5 17 -10 16 -3"
        for k in range(n):   # back along the front edge, right to left: one round scallop per feather
            x0, x1 = 16 - 32 * k / n, 16 - 32 * (k + 1) / n
            r = (x0 - x1) / 2
            y0, y1 = 1.5 - abs(x0) * 0.12, 1.5 - abs(x1) * 0.12
            d += f" L {f(x0)} {f(y0)} A {f(r)} {f(r * 0.95)} 0 0 1 {f(x1)} {f(y1)}"
        S.shape(d + " Z", col, T=T, shadow=2, sop=0.22)


def nose(S, x, y, rx=8.5, ry=6.5, col=INKC, dot="#6A6278"):
    """The wolves' nose: dark, one small soft light dot (as on the approved wolves; no other shine)."""
    S.shape(ell(x, y, rx, ry), col, shadow=2, side=False,
            decor=f'<circle cx="{f(x - rx * 0.35)}" cy="{f(y - ry * 0.3)}" r="{f(rx * 0.26)}" fill="{dot}"/>')


# ------------------------------------------------------------------ segmented parts (tails), laid straight back
def seg_chain(S, gid, joints, widths, color, decor=None, note="tail segment", first_shadow=0):
    """A straight chain of parts down -y: joints [(x, y)] from the root back to the tip. Each segment is its own layer
    gid-1..gid-n (1 at the root) with its pivot at its root joint: a capsule from a little in front of its root joint
    (tucked under the segment before it) back to the next joint, its back end round. Drawn tip first, so each segment
    lies over the one behind it and a bent chain shows no gap. widths: half width at each joint (len(joints))."""
    n = len(joints) - 1
    for i in range(n - 1, -1, -1):
        (x0, y0), (x1, y1) = joints[i], joints[i + 1]
        w0, w1 = widths[i], widths[i + 1]
        S.group(f"{gid}-{i + 1}", (x0, y0), f"{note} {i + 1} of {n} (1 = at the root): pivot = its root joint; laid straight back")
        y0f = y0 + w0 * 0.9                 # reaches forward under the segment before it (or under the body)
        y1b = y1 - w1 * (0.95 if i == n - 1 else 0.85)   # its round back end
        d = blob([(x0, y0f), (x0 - w0 * 0.8, y0f - w0 * 0.35), (x0 - w0, y0), ((x0 + x1) / 2 - (w0 + w1) / 2, (y0 + y1) / 2),
                  (x1 - w1, y1), (x1 - w1 * 0.7, y1b + w1 * 0.25), (x1, y1b), (x1 + w1 * 0.7, y1b + w1 * 0.25), (x1 + w1, y1),
                  ((x0 + x1) / 2 + (w0 + w1) / 2, (y0 + y1) / 2), (x0 + w0, y0), (x0 + w0 * 0.8, y0f - w0 * 0.35)], 0.85)
        S.shape(d, color, shadow=2 if i < n - 1 else first_shadow, sop=0.2, decor=(decor(i, x0, y0, x1, y1, w0, w1) if decor else ""))
