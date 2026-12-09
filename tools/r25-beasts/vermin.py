"""r25-beasts: the giant toad (closed and open mouth, its tongue its own part), the giant rat and the plague rat.
python vermin.py [name ...] -> art/r25/r25-beasts/<name>.svg
Notes (round 24): toad "Needs work but as a base. Good. For 1 too much detail in hands and feet. Should see less
individual fingers. More like a webbing between them. More of just an indent in gaps of fingers and toes. Better hands.
Details on body feels off especially when they are layered. I want an open mouth version. And a separate Tongue model
that will protrude out when animating." Rats: "Tail bad. The tail should also be straight back. Procedural animation
handles it like how done now. Idk but nose feels a bit off"."""
import sys, math
from kit import *


def webfoot(n, w, L, dent=2.2):
    """A webbed foot or hand in its own frame (wrist at 0,0, toes forward +y): one paddle whose front edge is n rounded
    toe ends with only a shallow indent in the web between them (no separate fingers)."""
    tw = 2 * w / n
    xs = [w - tw * (i + 0.5) for i in range(n)]      # right to left
    pts = [(0, -3), (w * 0.42, 0), (w * 0.96, L * 0.6)]
    for i, x in enumerate(xs):
        sp = 1 + 0.1 * abs(x) / w
        pts += [((x + tw * 0.42) * sp, L - 0.8), (x * sp, L + 1.6), ((x - tw * 0.42) * sp, L - 0.8)]
        if i < n - 1:
            pts.append(((x - tw / 2) * sp, L - dent))
    pts += [(-w * 0.96, L * 0.6), (-w * 0.42, 0)]
    return blob(pts, 0.9)


TOAD = dict(skin="#8E7242", lip="#E6D4A4", dark="#4E3A26", gland="#9A7C50", eye="#C4AA6A", mouth="#6E3440", tongue="#D27884")
TBODY = sym([(100, 44), (78, 46), (60, 58), (50, 80), (48, 104), (50, 126), (55, 144), (68, 160), (84, 167), (100, 169)])


def toad(name="toad", open_=False):
    c = TOAD
    skin = c["skin"]
    S = Sprite(("GIANT TOAD, MOUTH OPEN (round 25)" if open_ else "GIANT TOAD (round 25 redo)") + ": a squat toad from above, "
               "one fused round body and head: fat thighs at the hips, webbed hind feet tucked forward along the sides, "
               "webbed hands at the front corners (no arms; the toes are only indents in the web), two eye domes on top of the "
               "head with a darker lid line (no shine), a darker saddle and a few big warts painted flat, a pale "
               "throat wrapping the front. " + ("The mouth hangs open: the lower jaw out in front, the dark mouth inside it, and the "
               "tongue (#front-tongue) its own part lying in it, long enough to slide straight out (pose dy, forward, up "
               "to about 95 units) while its back end stays under the head. " if open_ else "") +
               "Parts: #leg-l / #leg-r (hind legs), #arm-l / #arm-r (hands), " + ("#jaw (the lower jaw), #front-tongue "
               "(pivot at the mouth), " if open_ else "") + "#body. " + LAYOUT)
    web = shade(skin, 0.94)
    for s, g in ((-1, "leg-l"), (1, "leg-r")):
        S.group(g, (100 + s * 42, 84), "hind leg: the webbed foot tucked forward along the side, then the thigh")
        S.shape(webfoot(5, 15, 36), web, T=frame(100 + s * 53, 110, -s * 38), shadow=0)
        S.shape(ell(0, 0, 19, 32), skin, T=f"translate({100 + s * 50} 86) rotate({s * 14})", shadow=2, sop=0.2)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 40, 150), "hand: webbed, no arm; it comes out from under the body")
        S.shape(webfoot(4, 13, 27), web, T=frame(100 + s * 50, 146, -s * 32), shadow=0)
    if open_:
        S.group("jaw", None, "the lower jaw, hanging open in front of the head")
        jaw = blob(sym([(100, 146), (70, 148), (56, 158), (58, 174), (72, 187), (100, 192)]), 0.9)
        S.shape(jaw, c["lip"], shadow=0,
                decor=f'<path d="{ell(100, 169, 33, 15)}" fill="{c["mouth"]}"/>')
        S.group("front-tongue", (100, 166), "the tongue: lies straight in the mouth; slides forward out of it (dy) when it lashes")
        tl = blob([(100, 56), (106, 64), (107, 150), (112, 168), (110, 178), (100, 182), (90, 178), (88, 168), (93, 150), (94, 64)], 0.8)
        S.shape(tl, c["tongue"], shadow=0)
    S.group("body")
    # value: a darker saddle over the back, a pale throat that wraps round the whole front edge (paint, flat)
    saddle = f'<path d="{ell(100, 84, 38, 44)}" fill="{c["dark"]}" opacity="0.32"/>'
    warts = "".join(f'<path d="{circ(x, y, r)}" fill="{light(skin, 1.3)}" opacity="0.75"/>'
                    for x, y, r in ((82, 66, 5), (119, 70, 5.5), (66, 98, 4.5), (134, 96, 4.5), (100, 100, 5)))
    glands = "".join(f'<path d="{ell(0, 0, 7, 15)}" transform="translate({100 + sd * 26} 100) rotate({sd * 12})" fill="{light(skin, 1.12)}" opacity="0.8"/>' for sd in (-1, 1))
    thr = 8 if not open_ else 2
    throat = (f'<path d="M 36 {124 + thr} C 56 {146 + thr} 144 {146 + thr} 164 {124 + thr} L 170 200 L 30 200 Z" fill="{c["lip"]}"/>'
              f'<path d="M 36 {124 + thr} C 56 {146 + thr} 144 {146 + thr} 164 {124 + thr}" fill="none" stroke="{shade(c["lip"], 0.8)}" stroke-width="3" opacity="0.5"/>')
    mline = ""
    bd = TBODY if not open_ else sym([(100, 44), (78, 46), (60, 58), (50, 80), (48, 104), (50, 126), (55, 142), (68, 154), (84, 159), (100, 160)])
    S.shape(blob(bd, 0.95), skin, shadow=0, decor=saddle + glands + warts + throat + mline)
    for s in (-1, 1):   # eye bumps: raised domes on top of the head, a darker lid line across the front; no shine
        ex = 100 + s * 34
        S.shape(circ(ex, 122, 13.5), c["eye"], shadow=3, sop=0.3,
                decor=strokes(f"M {ex - 12} 123 Q {ex} 133 {ex + 12} 123", c["dark"], 3, 0.75))
    return save(name, S)


def ragged(cx, cy, rx, ry, n=14, depth=0.12, seed=1, t=0.7, rot=0):
    """A soft ragged oval (a shaggy coat): n clumps round an ellipse, no thin spikes."""
    pts = []
    for i in range(2 * n):
        a = math.radians(rot + 360 * i / (2 * n) - 90)
        j = ((i * 7919 + seed * 104729) % 97) / 97 - 0.5
        k = 1 + (0.06 * j if i % 2 == 0 else -depth + 0.04 * j)
        pts.append((cx + rx * k * math.cos(a), cy + ry * k * math.sin(a)))
    return blob(pts, t)


def rat(name="giant-rat", fur="#7B6E66", belly="#A2968C", skin="#D9A0A0", mange=False):
    desc = {"giant-rat": "GIANT RAT (round 25 redo): a dog-sized rat from above, one pear of a body with the weight at the "
                         "rump, a pointed head (no line down it) with a pale muzzle and a pink nose at its tip, round "
                         "pink-lined ears, two small pink forepaws, and a long bare tail laid straight back in four parts "
                         "so the game can trail it on springs like today's rat's tail.",
            "plague-rat": "PLAGUE RAT (round 25 redo): the giant rat gone sick: thinner, a ragged coat, one bald sore, a "
                          "cluster of green boils, one ear chewed; the same pointed head and pink nose, the same tail in "
                          "four parts laid straight back."}[name]
    S = Sprite(desc + " Parts: #back-tail-4..1 (tail segments, 1 at the root, each pivoting at its root joint), "
               "#arm-l / #arm-r (forepaws, under the body), #body. " + LAYOUT)
    J = [(100, 48), (100, 33), (100, 18), (100, 4), (100, -8)]
    seg_chain(S, "back-tail", J, [7.5, 6.2, 5, 3.8, 2.6], skin, note="tail segment")
    for sd, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + sd * 22, 140), "forepaw")
        S.shape(blob([(-7, -6), (7, -6), (8, 6), (4, 11), (0, 9), (-4, 11), (-8, 6)], 0.8), skin,
                T=frame(100 + sd * 26, 162, -sd * 8), shadow=0, side=False)
    S.group("body")
    hw = 40 if not mange else 34
    bd = blob(sym([(100, 40), (100 - hw * 0.6, 44), (100 - hw, 64), (100 - hw * 1.02, 88), (100 - hw * 0.9, 112),
                   (100 - hw * 0.68, 132), (100 - hw * 0.5, 146), (100, 152)]), 0.95)
    deco = f'<path d="{ell(100, 80, hw * 0.5, 34)}" fill="{shade(fur, 0.84)}" opacity="0.45"/>'
    if mange:
        deco += f'<path d="{ell(84, 74, 9, 12)}" fill="#B88C84"/>'
    S.shape(bd if not mange else ragged(100, 96, 35, 56, 11, 0.13, 3, 0.75), fur, shadow=0, decor=deco)
    if mange:
        S.shape(circles([(116, 84, 6.5), (124, 92, 5), (112, 94, 4.5)]), "#9DAA62", shadow=2, sop=0.25)
        S.shape(ragged(100, 128, 33, 20, 9, 0.16, 5, 0.7), light(fur, 1.05), shadow=3, sop=0.18)
    else:
        S.shape(cloud(100, 128, 30, 12, 0.5, 8), light(fur, 1.06), shadow=3, sop=0.18, T="translate(100 128) scale(1.1 0.7) translate(-100 -128)")
    for sd in (-1, 1):
        chew = mange and sd == -1
        S.shape(circ(100 + sd * 20, 126, 10.5 if not chew else 9), fur, shadow=2, sop=0.18,
                decor=f'<path d="{circ(100 + sd * 20.5, 127, 6.5 if not chew else 5)}" fill="{skin}" opacity="0.85"/>'
                      + (f'<path d="{circ(100 + sd * 28, 120, 4)}" fill="{fur}"/>' if chew else ""))
    hd = blob([(100, 120), (116, 126), (119, 141), (112, 158), (104, 170), (100, 173), (96, 170), (88, 158), (81, 141), (84, 126)], 0.9)
    S.shape(hd, fur, shadow=3, sop=0.18,
            decor=f'<path d="M 82 150 C 92 157 108 157 118 150 L 118 182 L 82 182 Z" fill="{belly}"/>')
    # the nose: pink leather on the tip of the snout, a little proud of it, a soft notch for the nostrils
    S.shape(blob([(100, 176.5), (106, 172.5), (106.5, 168), (102, 165.5), (100, 167), (98, 165.5), (93.5, 168), (94, 172.5)], 0.85),
            skin, shadow=2, sop=0.2, side=False)
    return save(name, S)


BUILD = {"toad": toad, "toad-open": lambda: toad("toad-open", open_=True), "giant-rat": rat,
         "plague-rat": lambda: rat("plague-rat", fur="#6E6E5C", belly="#8E8C76", mange=True)}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
