"""Lane spore26 (round 26): the sporeling, as a set of genuinely different directions for the designer to pick from.
The designer on the sporeling: "No arms. Overall a little strange". Round 25's plain violet cap (option 0, kept as
art/r25/r25-arcane/sporeling.svg, untouched) read as plain; p25-foes' four tries each read as something else.

Built in the r25-arcane lane's own kit (tools/r25-arcane/src: one soft top-left-lit fill a shape, a darker right side,
contact shadows, the game draws the ink outline), matte, no arms, no glows, no eyes.

    python tools/spore26/spore26.py            -> art/r25/r25-arcane/sporeling-<a|b|c|d>.svg
    python tools/spore26/spore26.py shots      -> also the pictures in docs/clips/spore26/ (game renderer, Edge, port 9142)
"""
import sys, json, math, pathlib, subprocess
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools" / "r25-arcane" / "src"))
from arcane import *          # noqa: E402,F401  (the lane's kit: Sprite, shapes, LAY, save)
from kit import save          # noqa: E402

MFLESH = "#E8DCC4"            # the toadstool brute's mushroom flesh (its mitts), shared by the whole family
OPTIONS = {}                  # key -> (builder, sizeU, title, one-line)


def option(key, size, title, line):
    def deco(fn):
        OPTIONS[key] = (fn, size, title, line)
        return fn
    return deco


def mitt(S, x, y, a, col=MFLESH, w=24, h=22):
    """A creature's hand the heroes' way: a soft rounded fist, no fingers, no arm (wild25.mitt)."""
    S.shape(rr(0, 0, w, h, 10), col, T=frame(x, y, a), shadow=3)


def face_grad(S, gid, top, mid, low):
    """Like the heroes' gFace (dark where the hair/cap shades the brow, light at the front), in another flesh."""
    S.add_def(f'<linearGradient id="{gid}" x1="0" y1="95" x2="0" y2="153" gradientUnits="userSpaceOnUse">'
              f'<stop offset="0" stop-color="{top}"/><stop offset="0.25" stop-color="{shade(mid, 0.9)}"/>'
              f'<stop offset="0.5" stop-color="{mid}"/><stop offset="0.85" stop-color="{mid}"/>'
              f'<stop offset="1" stop-color="{low}"/></linearGradient>')
    return f"url(#{gid})"


# ==================================================================== A (dropped): a face under a spotted cap
# Lead review: a round cap with big pale spots over a small face is too close to a well-known game's mushroom helper.
# Kept here (not built) for the record; its SVG and picture are in docs/clips/spore26/work/sporeling-a-spotted.*
def spore_a_spotted():
    S = Sprite("SPORELING, option A (lane spore26, round 26): a little mushroom person, built the way the heroes and the "
               "pixie are: a round head of pale mushroom flesh with the heroes' face at the front (a mouth, no eyes), "
               "a broad violet cap over the back of it overhanging the sides like a brim, three big soft pale spots "
               "painted on the cap, two mitts of mushroom flesh (no arms). #arm-l/#arm-r, #body. " + LAY)
    CAPB, SPOTC = "#7E66B4", "#E4DAF2"
    for gid, s in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s * 40, 128), "a little mitt")
        mitt(S, 100 + s * 50, 140, s * 12)
    S.group("body")
    face = face_grad(S, "gSporeFace", "#8E7E6A", "#F2E8D2", "#E2D4B6")
    S.shape(HEAD, fill=face, shadow=0, decor='<rect x="100" y="40" width="56" height="120" fill="url(#gFaceSide)" opacity="0.6"/>')
    S.mouth(y=140, col="#B89A78")
    # the cap: a broad dome over the back of the head, wider than the head (a brim at the sides), its front edge a
    # shallow arch so the face shows under it
    cap = blob([(100, 34), (134, 38), (160, 56), (170, 84), (166, 108), (152, 118), (128, 110), (100, 106), (72, 110),
                (48, 118), (34, 108), (30, 84), (40, 56), (66, 38)], 0.95)
    spots = [(74, 64, 13, 11), (124, 58, 11, 9.5), (150, 92, 9, 8), (100, 86, 7, 6)]
    S.shape(cap, CAPB, shadow=4, sop=0.25,
            decor="".join(f'<path d="{ell(x, y, rx, ry)}" fill="{SPOTC}"/>' for x, y, rx, ry in spots[:3]))
    return S


# ==================================================================== A1, A2: a face under the cap, its own cap
def face_head(S, gid="gSporeFace"):
    face = face_grad(S, gid, "#8E7E6A", "#F2E8D2", "#E2D4B6")
    S.shape(HEAD, fill=face, shadow=0, decor='<rect x="100" y="40" width="56" height="120" fill="url(#gFaceSide)" opacity="0.6"/>')
    S.mouth(y=141, col="#B89A78")


@option("a1", 74, "A1: face under a wide gilled cap", "the heroes' face under a broad low ochre umbrella cap, its "
        "gills showing as a fringe round the face, faint streaks on the cap, two mitts")
def spore_a1():
    S = Sprite("SPORELING, option A1 (lane spore26, round 26): a little mushroom person: the heroes' head in pale "
               "mushroom flesh with their mouth (no eyes), under a broad, low umbrella cap of muted ochre that is much "
               "wider than the head; under the cap's front edge its cream gills show as a fringe round the face (the "
               "toadstool brute's gill lip, the family mark); faint darker streaks painted flat on the cap, running out "
               "from its crown. No spots. Two mitts (no arms). #arm-l/#arm-r, #body. " + LAY)
    CAP, STREAK, GILL = "#B08A4E", "#8E6C38", "#EADCB4"
    for gid, s_ in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s_ * 44, 128), "a little mitt")
        mitt(S, 100 + s_ * 54, 142, s_ * 14)
    S.group("body")
    face_head(S)
    cap = blob([(100, 36), (140, 40), (168, 58), (178, 84), (170, 106), (148, 114), (124, 107), (100, 104), (76, 107),
                (52, 114), (30, 106), (22, 84), (32, 58), (60, 40)], 0.95)
    # the gills: the cap's own outline dropped a little, so only a crescent shows under its front edge, lined toward
    # the crown (drawn under the cap, over the head)
    gl = " ".join(f"M {f(100 + 30 * math.sin(math.radians(a)))} {f(80 + 22 * math.cos(math.radians(a)))} "
                  f"L {f(100 + 96 * math.sin(math.radians(a)))} {f(80 + 50 * math.cos(math.radians(a)))}"
                  for a in range(-80, 81, 8))
    S.shape(cap, GILL, T="translate(0 10)", shadow=0, decor=strokes(gl, "#B8A27A", 2, 0.8))
    # (v1's streaks all left one point and read as whiskers: now short, faint, spread round the cap, running out
    # toward the rim)
    streaks = " ".join(f"M {f(100 + 46 * math.sin(math.radians(a)))} {f(76 - 24 * math.cos(math.radians(a)))} "
                       f"L {f(100 + 70 * math.sin(math.radians(a)))} {f(76 - 34 * math.cos(math.radians(a)))}"
                       for a in range(-150, 151, 25) if abs(a) > 10)
    S.shape(cap, CAP, shadow=4, sop=0.25, decor=strokes(streaks, STREAK, 2.4, 0.3))
    return S


@option("a2", 74, "A2: face under a peaked cap", "the heroes' face under a muted violet peaked cap whose tip "
        "trails back, a darker ring painted round its brim, two mitts")
def spore_a2():
    S = Sprite("SPORELING, option A2 (lane spore26, round 26): a little mushroom person: the heroes' head in pale "
               "mushroom flesh with their mouth (no eyes), under a tall peaked cap of muted violet (a liberty-cap "
               "mushroom) leaning back, so from above its point trails out behind the head; a darker ring painted flat "
               "round the brim, following its edge, and faint streaks running up toward the point. No spots. Two mitts "
               "(no arms). #arm-l/#arm-r, #body. " + LAY)
    CAP, RING, STREAK = "#7A6896", "#5C4C7A", "#665482"
    for gid, s_ in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s_ * 40, 128), "a little mitt")
        mitt(S, 100 + s_ * 50, 142, s_ * 12)
    S.group("body")
    face_head(S)
    # a teardrop: the brim round the front and sides, the point trailing back (the cap leans back)
    cap = blob([(100, 2), (116, 24), (140, 50), (162, 76), (164, 100), (148, 114), (124, 108), (100, 106), (76, 108),
                (52, 114), (36, 100), (38, 76), (60, 50), (84, 24)], 0.9)
    inner = blob([(100, 16), (113, 34), (132, 56), (150, 78), (151, 96), (140, 102), (122, 97), (100, 95), (78, 97),
                  (60, 102), (49, 96), (50, 78), (68, 56), (87, 34)], 0.9)
    ring = f'<path d="{cap} {inner}" fill="{RING}" fill-rule="evenodd" opacity="0.55"/>'
    streaks = " ".join(f"M {f(100 + dx * 0.25)} 30 Q {f(100 + dx * 0.7)} 60 {f(100 + dx)} 92" for dx in (-36, -14, 14, 36))
    S.shape(cap, CAP, shadow=4, sop=0.25, decor=strokes(streaks, STREAK, 2.4, 0.5) + ring)
    return S


# ==================================================================== B: a puffball
@option("b", 74, "B: a puffball", "a different mushroom: a round puffball whose cream skin has cracked into big "
        "plates over the tan flesh under it, two mitts")
def spore_b():
    S = Sprite("SPORELING, option B (lane spore26, round 26): a different mushroom altogether: a puffball, one round "
               "ball seen from above. Its pale skin has cracked into big rounded plates (painted, flat, smaller and "
               "squeezed toward the edge so they follow the ball's curve) over the tan flesh beneath. Two mitts of "
               "the same flesh (no arms). No face. #arm-l/#arm-r, #body. " + LAY)
    BASE, PLATE = "#C8A67A", "#F2EAD8"
    for gid, s_ in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s_ * 40, 128), "a little mitt")
        mitt(S, 100 + s_ * 50, 142, s_ * 12, "#E8DCC0")
    S.group("body")
    R, cx, cy = 58, 100, 96
    def onball(u, v):
        """(u, v) on a flat map of the ball's top half (unit disc) -> the picture: plates squeeze toward the rim."""
        r, a = math.hypot(u, v), math.atan2(v, u)
        k = math.sin(min(r, 1.3) * math.pi / 2) / r if r > 1e-6 else math.pi / 2
        return cx + R * u * k, cy + R * v * k
    # the cracks: an irregular net (Voronoi cells round fixed seeds on the ball's flat map), so it is torn skin, not
    # the even tiles of a turtle shell; each plate shrunk toward its middle leaves a narrow crack of the flesh beneath
    rnd = __import__("random").Random(26)
    seeds = [(0.0, 0.0)]
    for ring, n in ((0.5, 6), (0.95, 11), (1.3, 16)):
        for i in range(n):
            t = math.radians(360 * i / n + rnd.uniform(-12, 12) + ring * 40)
            r = ring * rnd.uniform(0.88, 1.1)
            seeds.append((r * math.cos(t), r * math.sin(t)))
    def clip(poly, px, py, qx, qy):
        """Keep the part of poly nearer seed p than seed q."""
        mx, my, nx, ny = (px + qx) / 2, (py + qy) / 2, qx - px, qy - py
        side = lambda u: (u[0] - mx) * nx + (u[1] - my) * ny
        out = []
        for i in range(len(poly)):
            A, B = poly[i], poly[(i + 1) % len(poly)]
            sa, sb = side(A), side(B)
            if sa <= 0:
                out.append(A)
            if sa * sb < 0:
                t = sa / (sa - sb)
                out.append((A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t))
        return out
    plates = []
    for i, (px, py) in enumerate(seeds):
        poly = [(-2, -2), (2, -2), (2, 2), (-2, 2)]
        for j, (qx, qy) in enumerate(seeds):
            if j != i:
                poly = clip(poly, px, py, qx, qy)
        if len(poly) < 3 or math.hypot(px, py) > 1.25:
            continue
        gx, gy = sum(u for u, v in poly) / len(poly), sum(v for u, v in poly) / len(poly)
        shrunk = [(gx + (u - gx) * 0.84, gy + (v - gy) * 0.84) for u, v in poly]
        pic = [onball(u, v) for u, v in shrunk]
        area = abs(sum(pic[i][0] * pic[i - 1][1] - pic[i - 1][0] * pic[i][1] for i in range(len(pic)))) / 2
        if area < 70:   # (v3 had slivers of plate along the rim: fussy at large size, so those are left as flesh)
            continue
        plates.append(f'<path d="{rpoly(pic, 6)}" fill="{PLATE}"/>')
    S.shape(circ(cx, cy, R), BASE, shadow=0, decor="".join(plates))
    return S


# ==================================================================== C: mostly cap, tiny feet
# (tried and dropped: a shaggy inkcap, white with brown scales; an egg with flecks (v3), then a cookie / cauliflower in
# a bowl once the inky margin went on (v4). Pictures in docs/clips/spore26/work/v3-, v4-.)
@option("c", 74, "C: all cap, tiny feet", "mostly cap: a broad violet bell cap ribbed with grooves round its margin, only "
        "two tiny feet showing under its front; no hands")
def spore_c():
    S = Sprite("SPORELING, option C (lane spore26, round 26): mostly cap: a broad violet bell cap that is the whole "
               "creature seen from above, a little wider than long, its margin ribbed with grooves running "
               "in toward the crown (painted, flat, like a bonnet mushroom's), and only two tiny feet of mushroom flesh "
               "showing under its front edge. No hands, no arms, no face. The feet are #arm-l/#arm-r so the game's "
               "attack moves them (a little stomp). #arm-l/#arm-r, #body. " + LAY)
    CAPB, RIM, GROOVE = "#7E66B4", "#B4A2DE", "#6A529E"
    for gid, s_ in (("arm-l", -1), ("arm-r", 1)):
        S.group(gid, (100 + s_ * 20, 140), "a tiny foot")
        S.shape(ell(100 + s_ * 22, 154, 12, 10), MFLESH, shadow=3)
    S.group("body")
    cx, cy, rx, ry = 100, 98, 62, 54
    grooves = []
    for i in range(20):   # grooves on the margin, running in toward the crown, fading out a third of the way in
        a = math.radians(360 * i / 20 + 9)
        x0, y0 = cx + rx * 0.5 * math.sin(a), cy + ry * 0.5 * math.cos(a)
        x1, y1 = cx + rx * 1.02 * math.sin(a), cy + ry * 1.02 * math.cos(a)
        grooves.append(f"M {f(x0)} {f(y0)} L {f(x1)} {f(y1)}")
    rim = f'<path d="{ell(cx, cy, rx, ry)} {ell(cx, cy - 2, rx * 0.66, ry * 0.66)}" fill="{RIM}" fill-rule="evenodd" opacity="0.7"/>'
    # (v5 had a paler margin band too: the hard line where it met the crown made the cap read as a dish, hollow, so the
    # grooves alone carry it now)
    S.shape(ell(cx, cy, rx, ry), CAPB, shadow=5, sop=0.3, decor=strokes(" ".join(grooves), GROOVE, 3, 0.75))
    return S


# ==================================================================== D: an earthstar
@option("d", 74, "D: an earthstar", "my own pick: an earthstar, a puffball ball sitting on a star of split skin rays "
        "it walks on; no hands")
def spore_d():
    S = Sprite("SPORELING, option D (lane spore26, round 26): an earthstar, a real mushroom: a round spore ball sitting "
               "in the middle of a star of thick pointed rays (its outer skin, split and peeled back), which it walks "
               "on. Seen from above: the rays fan out round the ball, their pale inner face up; the ball is soft "
               "grey-violet. No hands, no arms, no face. #body. " + LAY)
    RAY, BALL = "#BFA07A", "#8C7AA6"
    S.group("body")
    n = 6
    for i in range(n):   # each ray its own thick tapering tongue of skin, the tip blunt (not a star point, not a petal)
        a = 360 * i / n + 180 / n
        S.shape(blob([(0, 20), (16, 34), (11, 52), (0, 64), (-11, 52), (-16, 34)], 0.8), RAY,
                T=f"translate(100 100) rotate({f(a)})", shadow=0)
    S.shape(circ(100, 100, 41), BALL, shadow=5, sop=0.3)
    return S


def build(keys=None):
    out = []
    for k in keys or OPTIONS:
        p = save(f"sporeling-{k}", OPTIONS[k][0]())
        out.append(p)
        print(p.relative_to(ROOT).as_posix())
    return out


CLIPS = "docs/clips/spore26"
REFS = [{"url": "art/r25/r25-arcane/toadstool-brute.svg", "sizeU": 118}, "@ent", "@wisp"]
REFS_LABEL = "toadstool brute, liked Ent, Wisp"


def shots(tag="", keys=None):
    """Large + game size on a light and a dark floor for each option (and option 0), then one line-up board."""
    jobs = []
    items = [("0", "sporeling", 82, "0: round 25's sporeling (as it is)")] + \
            [(k, f"sporeling-{k}", OPTIONS[k][1], OPTIONS[k][2]) for k in (keys or OPTIONS)]
    for k, name, size, title in items:
        jobs.append({"out": f"{CLIPS}/{tag}sporeling-{k}.png", "fn": "big",
                     "spec": {"url": f"art/r25/r25-arcane/{name}.svg", "sizeU": size, "title": f"Sporeling {title}",
                              "sub": "Mushroom folk  (spore26, round 26: options for the designer)", "refs": REFS,
                              "refsLabel": REFS_LABEL}})
    board = [{"url": "art/r25/r25-arcane/toadstool-brute.svg", "sizeU": 118, "label": "toadstool brute", "liked": True},
             {"url": "@ent", "label": "Ent (liked)", "liked": True}, {"url": "@wisp", "label": "Wisp (liked)", "liked": True}]
    board += [{"url": f"art/r25/r25-arcane/{name}.svg", "sizeU": size, "label": title.split(":")[0] + ": " + title.split(": ")[-1] if ":" in title else title}
              for k, name, size, title in items]
    jobs.append({"out": f"{CLIPS}/{tag}lineup.png", "fn": "side",
                 "spec": {"title": "Sporeling options beside the toadstool brute, Ent and Wisp (game renderer; light and dark floor)",
                          "big": 2.2, "items": board}})
    p = HERE / "jobs.json"
    p.write_text(json.dumps(jobs, indent=1))
    subprocess.run(["node", str(HERE / "shots.mjs"), str(p.relative_to(ROOT))], cwd=ROOT, check=False)


if __name__ == "__main__":
    args = sys.argv[1:]
    build()
    if args and args[0] == "shots":
        shots(args[1] if len(args) > 1 else "")
