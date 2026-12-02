"""Round 24 art lane e24-undead: the shared kit. Built on the library the approved wolves, fiends and heroes were drawn
with (tools/art-foeart/src: lib.py Sprite, common.py, beasts9.py), plus the Rattler's own skull, jaw, teeth, shoulder
balls and bone hands, path for path and colour for colour (art/enemies/rattler.svg), so new skeletons are the same
skeleton. Files carry no outline: the game draws one round the whole figure.
python tools/e24-undead/build.py [name ...]   -> art/r24/e24-undead/<name>.svg"""
import sys, math, re, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools" / "art-foeart" / "src"))
from lib import *                       # noqa
from common import strokes, strip, band, curve, circles, scl   # noqa
from beasts9 import taper, flame        # noqa

OUT = ROOT / "art" / "r24" / "e24-undead"
LAY = ("Front = DOWN (+y), centre (100,100), the 220 box of every sprite. No outline in the file: the game draws one "
       "round the whole figure. Art only (round 24, lane e24-undead): not wired to any foe.")
BUILD = {}

# ---- the Rattler's colours
BONE, BONE_D, TOOTH, SOCK = "#EFE2BE", "#C9B88E", "#FFF8E6", "#2B2230"
IRON, IRON_D, RUST, RUST_D = "#948B84", "#5E5552", "#C0662E", "#A04E24"
WOODC, WRAP = "#84583A", "#6A3E28"
# ---- the Bone King's court: soul blue, royal purple, tarnished gold, dark iron
SOUL, SOUL_L, SOUL_D = "#7FD8F4", "#DDF8FF", "#2E7FA8"
PURPLE, PURPLE_D, GOLD_T, DIRON = "#5A3A78", "#3A2450", "#C9A24A", "#4A4654"

RATTLER_DEFS = (
    '<linearGradient id="shX" x1="70" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4A3220" stop-opacity="0"/><stop offset="1" stop-color="#4A3220" stop-opacity="0.34"/></linearGradient>'
    '<linearGradient id="gSkull" x1="52" y1="40" x2="150" y2="70" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FCF6E4"/><stop offset="0.5" stop-color="#F0E2BE"/><stop offset="1" stop-color="#D6C096"/></linearGradient>'
    '<radialGradient id="gDome" cx="84" cy="74" r="44" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>'
    '<linearGradient id="gBone" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#F7EDD3"/><stop offset="1" stop-color="#E0CFA4"/></linearGradient>'
    '<linearGradient id="gBone2" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#DCCDA6"/><stop offset="1" stop-color="#B6A47C"/></linearGradient>'
    '<linearGradient id="gSock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2230"/><stop offset="1" stop-color="#4A3A3C"/></linearGradient>'
    '<linearGradient id="shB" x1="0.35" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4A3220" stop-opacity="0"/><stop offset="1" stop-color="#4A3220" stop-opacity="0.3"/></linearGradient>'
    '<radialGradient id="gGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="0.45" stop-color="#9FE4FF" stop-opacity="0.9"/><stop offset="1" stop-color="#3E9AD0" stop-opacity="0"/></radialGradient>'
)
SKULL = ("M100 48 C126 48 145 64 145 90 C145 102 144 109 147 116 C149 121 146 127 138 130 C135 135 130 138 124 139 L76 139 "
         "C70 138 65 135 62 130 C54 127 51 121 53 116 C56 109 55 102 55 90 C55 64 74 48 100 48 Z")
JAW = ("M 71 153 C 71 150 74 148.5 77 149.5 C 90 152 110 152 123 149.5 C 126 148.5 129 150 129 153 C 128 164 116 171 100 171 "
       "C 84 171 72 164 71 153 Z")
SOCKETS = ('<path d="M69 108 C71 102.5 89 101.5 92 106.5 C94.5 112.5 89.5 121 81 121 C72.5 121 66.5 114 69 108 Z" fill="url(#gSock)"/>'
           '<path d="M 131 108 C 129 102.5 111 101.5 108 106.5 C 105.5 112.5 110.5 121 119 121 C 127.5 121 133.5 114 131 108 Z" fill="url(#gSock)"/>')
NOSE = ('<path d="M 100 119 C 102.5 122.5 105.5 126 106 129 C 106.5 132 104 133 102.2 131.6 L 100 130 L 97.8 131.6 C 96 133 93.5 '
        '132 94 129 C 94.5 126 97.5 122.5 100 119 Z" fill="url(#gSock)"/>')


def new(comment):
    S = Sprite(comment + " " + LAY)
    S.add_def(RATTLER_DEFS)
    return S


def save(name, S):
    t = S.svg()
    t = re.sub(r'<filter id="outline".*?</filter>\n?', '', t, flags=re.S)
    t = t.replace('<g id="sprite" filter="url(#outline)">', '<g id="sprite">')
    t = re.sub(r'<g id="sprite"([^>]*) data-line="[^"]*"', r'<g id="sprite"\1', t)
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / f"{name}.svg"
    p.write_text(t, encoding="utf-8")
    return p


def piece(fn):
    BUILD[fn.__name__.replace("_", "-")] = fn
    return fn


def hi(cx, cy, rx, ry, op=0.14, col="#FFFFF4"):
    return f'<path d="{ell(cx, cy, rx, ry)}" fill="{col}" opacity="{op}"/>'


def glow(cx, cy, r, op=1.0):
    """A soft soul-light: white core, soul blue, fading out (painted on, not a shape)."""
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="url(#gGlow)" opacity="{op}"/>'


def eye_glows(col=SOUL, core=SOUL_L, r=4.2, y=111.5, xs=(81, 119)):
    return "".join(f'<circle cx="{x}" cy="{y}" r="{f(r * 1.9)}" fill="{col}" opacity="0.35"/><circle cx="{x}" cy="{y}" r="{f(r)}" fill="{col}"/>'
                   f'<circle cx="{f(x - 0.8)}" cy="{f(y - 0.8)}" r="{f(r * 0.45)}" fill="{core}"/>' for x in xs)


# ------------------------------------------------------------------ the Rattler's parts
def balls(S, T="", r=12.5, xs=(42, 158), y=110):
    for x in xs:
        S.shape(circ(x, y, r), fill="url(#gBone2)", over="url(#shX)", T=T, shadow=3)


def skull(S, T="", jaw=True, teeth=True, extra="", sockets=True, jaw_dy=0, shadow=5):
    """The Rattler's skull (upper teeth under it, sockets and nose painted on), then its separate lower jaw."""
    if teeth:
        for i, x in enumerate((80.7, 90.35, 100, 109.65, 119.3)):
            S.shape(rr(x, 138.25 if i in (0, 4) else 138.75, 6.6, 12.5 if i in (0, 4) else 13.5, 3), fill=TOOTH, T=T, shadow=0, side=False)
    S.shape(SKULL, fill="url(#gSkull)", over="url(#shX)", T=T, shadow=shadow,
            decor='<rect x="40" y="30" width="120" height="140" fill="url(#gDome)"/>' + (SOCKETS if sockets else "") + NOSE + extra)
    if jaw:
        TJ = (T + f" translate(0 {jaw_dy})") if jaw_dy else T
        S.shape(JAW, fill="url(#gBone)", over="url(#shX)", T=TJ, shadow=4)
        for x in (84, 94, 106, 116):
            S.shape(rr(x, 150.25, 6.2, 7.5, 3), fill=TOOTH, T=TJ, shadow=0, side=False)


def bone_hand(S, x, y, a=0, k=1.0):
    """The Rattler's open hand: four finger bones (drawn first) and a palm; fingers point along local +y."""
    T = frame(x, y, a) + (f" scale({k})" if k != 1 else "")
    for i in range(4):
        S.shape(rr(-9 + i * 6, 11, 4.2, 9, 2.1), fill="url(#gBone)", over="url(#shB)", T=T, shadow=0)
    S.shape(rr(0, 0, 22, 15, 6), fill="url(#gBone)", over="url(#shB)", T=T, shadow=3)


def bone_fist(S, T, y=0, side=1, k=1.0):
    """The Rattler's fist on a handle that runs along local y (the frame T): four knuckle bones down the handle, then
    the palm over it. side = which side the knuckles show."""
    TT = T + f" translate(0 {f(y)})" + (f" scale({k})" if k != 1 else "")
    for i in range(4):
        S.shape(rr(side * 5.2, -9.6 + i * 6.4, 9.5, 5.8, 2.5), fill="url(#gBone)", over="url(#shB)", T=TT, shadow=0)
    S.shape(rr(-side * 2.6, 0, 15.5, 26, 6.5), fill="url(#gBone)", over="url(#shB)", T=TT, shadow=3)


def rust(spots):
    return "".join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" opacity="0.92"/>' for x, y, rx, ry, c in spots)


def sword(S, T, blade=62, w=24, grip=30, notched=True, col=IRON, guard=RUST, rusty=True, fuller="#5E5552"):
    """A sword in the frame T: pommel at y=0, grip, guard, blade to y = grip + 10 + blade (the Rattler's irons)."""
    S.shape(circ(0, 0, 6.5), IRON, T=T, shadow=0)
    S.shape(rr(0, grip / 2 + 2, 9, grip, 3), WRAP, T=T, shadow=0)
    g = grip + 6
    S.shape(rr(0, g, w + 12, 8.5, 4), guard, T=T, shadow=3)
    h = w / 2
    b0, b1 = g + 4, g + 4 + blade
    pts = [(-h, b0), (h, b0), (h, b1 - 16), (0, b1), (-h, b1 - 16)]
    if notched:
        pts = [(-h, b0), (h, b0), (h, b0 + blade * 0.42), (h - 5, b0 + blade * 0.5), (h, b0 + blade * 0.58), (h, b1 - 16), (0, b1), (-h, b1 - 16)]
    dec = f'<rect x="-1.6" y="{b0}" width="3.2" height="{blade - 16}" fill="{fuller}" opacity="0.4"/>'
    if rusty:
        dec += rust([(-4, b0 + blade * 0.3, 6, 4.5, RUST), (5, b0 + blade * 0.72, 4, 6, RUST_D), (-5, b0 + blade * 0.62, 3, 3.5, "#D07A3E")])
    S.shape(poly(pts), col, T=T, shadow=3, decor=dec)


# ------------------------------------------------------------------ shared flesh pieces (the heroes' bust build)
ZSKIN, ZSKIN_D = "#9DB08A", "#6E8462"        # zombie: grey-green
RAG, RAG_D = "#6E6A86", "#4A4660"            # zombie: a dull blue-grey shirt
LINEN, LINEN_D, LINEN_L = "#D8CDAE", "#A99C7A", "#EFE6CC"
FLESH_DEFS = (
    '<radialGradient id="gZHand" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#B6C8A0"/><stop offset="1" stop-color="#7E9470"/></radialGradient>'
    '<linearGradient id="gZFace" x1="0" y1="50" x2="0.2" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#B8C9A4"/><stop offset="1" stop-color="#8CA27C"/></linearGradient>'
    '<linearGradient id="gZSide" x1="100" y1="0" x2="152" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2E3A2A" stop-opacity="0"/><stop offset="1" stop-color="#2E3A2A" stop-opacity="0.32"/></linearGradient>'
    '<linearGradient id="gLinen" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#EFE6CC"/><stop offset="1" stop-color="#C4B690"/></linearGradient>'
    '<linearGradient id="gLinSide" x1="100" y1="0" x2="152" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4A3E2A" stop-opacity="0"/><stop offset="1" stop-color="#4A3E2A" stop-opacity="0.34"/></linearGradient>'
)


def arm_reach(S, s, x0=100, sh=(44, 108), hand=(56, 168), w0=24, w1=17, col=RAG, handfill="url(#gZHand)", fingers=4,
              torn=True, k=1.0):
    """A reaching arm: a tapered sleeve from the shoulder forward, a hand at its end with fingers pointing on (+y)."""
    sx, sy = (sh[0] if s < 0 else 200 - sh[0]), sh[1]
    hx, hy = (hand[0] if s < 0 else 200 - hand[0]), hand[1]
    mx, my = (sx + hx) / 2 + s * -2, (sy + hy) / 2
    S.shape(taper([(sx, sy), (mx, my), (hx, hy - 14)], w0, w1, 0.8), col, shadow=0,
            decor=(strokes(f"M {f(hx - 8)} {f(hy - 22)} L {f(hx - 3)} {f(hy - 15)} L {f(hx + 2)} {f(hy - 22)} L {f(hx + 7)} {f(hy - 16)}",
                           shade(col, 0.6), 2.4, 0.7) if torn else ""))
    T = frame(hx, hy, 0) + (f" scale({k})" if k != 1 else "")
    for i in range(fingers):
        S.shape(rr(-7.5 + i * 5, 11, 4.4, 10 + (1.5 if i in (1, 2) else 0), 2.2), fill=handfill, T=T, shadow=0, side=False)
    S.shape(rr(0, 0, 21, 17, 7), fill=handfill, T=T, shadow=3, side=False)


