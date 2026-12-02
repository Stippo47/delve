"""e24-folk: humanoid foes in the heroes' build (round 24, art only).

Built on the heroes' A2 library (tools/art-heroart/A2: lib.py Sprite, common.py, kit12.py, r19.py), so every shape gets
the heroes' soft top-left-lit fill, darker right side and contact shadow, and every file has the heroes' layout: parts
#back / #arm-r / #body / #arm-l inside #sprite, a 220 box, centre 100,100, front = +y, the arms with a data-pivot, no
outline (the game draws it). People: no eyes, brows or blush, the one small mouth curve; no arms, just fists.
Weapons sit in the arm parts, drawn before #body, so they pass under the shoulder and show forward of it.
"""
import sys, pathlib, math
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[0] / "art-heroart" / "A2"))
from r19 import *          # noqa: F401,F403  (Sprite, shapes, colours, head, fist, mouth, strokes, taper, hi ...)
from r19 import bare

ROOT = HERE.parents[1]
OUT = ROOT / "art" / "r24" / "e24-folk"

# ---------------------------------------------------------------- palette shared by the bandit family
LEATHER, DLEATHER = "#8A5A38", "#5E3C26"
OXBLOOD = "#A8322E"          # the bandits' mark: one oxblood-red cloth on everyone
OLIVE = "#6B7140"
ROPE = "#C9AE78"
IRONW = "#8E96A2"

SKINS = {  # (face gradient stops top->bottom, hand light, hand dark, ear light, ear dark, mouth)
    "fair": None,
    "tan": ("#8E5A3E", "#B07A56", "#C9926A", "#D09A72", "#BE8862", "#D8A27A", "#B47A56", "#D29C74", "#B98560", "#8E5236"),
    "dark": ("#5E3626", "#7A4A32", "#93603F", "#98653F", "#875838", "#A06C46", "#7E5034", "#9C6A44", "#84573A", "#5A2E20"),
    "ruddy": ("#A8644E", "#CC8A6A", "#E4A888", "#E8AC8C", "#D69A7C", "#EEB898", "#CC8C6C", "#E8A888", "#CC8E70", "#A05A46"),
}


def skin_defs(S, key):
    """Adds a face and a hand gradient for a skin; returns (face url, hand url, ears, mouth colour)."""
    if key == "fair":
        return "url(#gFace)", "url(#gHand)", ("#F0C49D", "#D8A27C"), "#C98868"
    c = SKINS[key]
    S.add_def(f'<linearGradient id="gFace_{key}" x1="0" y1="95" x2="0" y2="153" gradientUnits="userSpaceOnUse">'
              f'<stop offset="0" stop-color="{c[0]}"/><stop offset="0.2" stop-color="{c[1]}"/><stop offset="0.45" stop-color="{c[2]}"/>'
              f'<stop offset="0.85" stop-color="{c[3]}"/><stop offset="1" stop-color="{c[4]}"/></linearGradient>'
              f'<radialGradient id="gHand_{key}" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="{c[5]}"/>'
              f'<stop offset="1" stop-color="{c[6]}"/></radialGradient>')
    return f"url(#gFace_{key})", f"url(#gHand_{key})", (c[7], c[8]), c[9]


def face(S, sk, ears=True, decor="", d=HEAD, ear_y=108.7, bald=None):
    """The heroes' head (their exact path), optional ears, extra paint clipped to it (stubble, scars, warpaint).
    bald = a colour: a bare scalp lit from the top left like any other shape (the face gradient is dark at the top,
    where hair would shade it)."""
    fc, _, er, _ = sk
    if bald:
        if ears:
            S.shape(ell(52.1, ear_y, 7, 9.6), fill=er[0], shadow=0, side=False)
            S.shape(ell(147.8, ear_y, 7, 9.6), fill=er[1], shadow=0, side=False)
        return S.shape(d, bald, shadow=5, decor=decor)
    if ears:
        S.shape(ell(52.1, ear_y, 7, 9.6), fill=er[0], shadow=0, side=False)
        S.shape(ell(147.8, ear_y, 7, 9.6), fill=er[1], shadow=0, side=False)
    return S.shape(d, fill=fc, shadow=5, decor='<rect x="100" y="40" width="56" height="120" fill="url(#gFaceSide)"/>' + decor)


def hand(S, sk, cx, cy, a=0, T=None, w=21, h=25, shadow=3):
    fist(S, cx, cy, a, T=T, w=w, h=h, shadow=shadow, hand=sk[1])


def stubble(col="#5A4034", op=0.3, top=122):
    """Stubble: a soft darker band round the jaw, the mouth left clear."""
    return (f'<path d="M 50 {top} C 62 {top + 4} 80 {top + 2} 92 {top + 10} C 96 {top + 12} 104 {top + 12} 108 {top + 10} '
            f'C 120 {top + 2} 138 {top + 4} 150 {top} L 150 160 L 50 160 Z" fill="{col}" opacity="{op}"/>')


def blade(S, T, L, w=12, steel=STEEL, curve=0.0, tip=1.0, guard=None, grip=DLEATHER, pommel=None, sk=None, back=0):
    """A sword or knife in frame T: the grip in the fist at 0, the blade running +y. The heroes' blade: split down the
    middle with a hard edge, light on the left, dark on the right (the designer: "2 lines dark on 1 side light on the
    other. Sharp contrast instead of gradient"). curve bellies it to the right (a falchion / cutlass)."""
    c = curve
    pts = [(-w / 2, 8), (-w / 2 + c * 0.3, 8 + L * 0.5), (-w * 0.35 + c, 8 + L * 0.85), (c * 0.6, 8 + L * tip + 4),
           (w / 2 + c * 1.2, 8 + L * 0.82), (w / 2 + c * 0.6, 8 + L * 0.45), (w / 2, 8)]
    d = blob(pts, 0.55)
    S.shape(rr(0, -6 - back / 2, 7, 18 + back, 3), grip, T=T, shadow=0)
    if pommel:
        S.shape(circ(0, -16 - back, 5.5), pommel, T=T, shadow=0, side=False)
    dark = f'<path d="M {f(c * 0.25)} 6 L {f(c * 0.6)} {f(8 + L + 6)} L 40 {f(8 + L + 6)} L 40 6 Z" fill="{DSTEEL}"/>'
    S.shape(d, steel, T=T, shadow=2, decor=dark)
    if guard:
        S.shape(rr(0, 6, guard[0], 6, 3), guard[1], T=T, shadow=0)
    if sk:
        hand(S, sk, 0, -4, T=T)


def tufts(pts, depth=5, every=1):
    """Fur: between each pair of points along an open edge, a small tuft pushed out to the left of travel (the outside
    when the edge runs clockwise on screen). Returns the new point list for blob()."""
    out = []
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        out.append((x0, y0))
        if i % every == 0:
            dx, dy = x1 - x0, y1 - y0
            d = math.hypot(dx, dy) or 1
            out.append(((x0 + x1) / 2 + dy / d * depth, (y0 + y1) / 2 - dx / d * depth))
    out.append(pts[-1])
    return out


def arc(cx, cy, rx, ry, a0, a1, n):
    """Points on an ellipse from angle a0 to a1 (degrees, 0 = +x, 90 = +y: front)."""
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1))))
            for i in range(n)]


def save(name, S):
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / f"{name}.svg"
    p.write_text(bare(S.svg()), encoding="utf-8")
    return p
