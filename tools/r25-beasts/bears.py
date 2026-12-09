"""r25-beasts: the bears (bear, cave bear, war bear, owlbear). python bears.py [name ...] -> art/r25/r25-beasts/<name>.svg
The round 24 bear was picked (GO); its notes: "Don't like snoot. Claws don't actually line up. Maybe bigger wider head";
cave bear "Too spikey mane"; war bear "Doesnt line up with body well. Just sits on top"; owlbear "Mane and body a bit
off. Head could be better. Claws are just ok. Tail feathers? Feathers on claw cuffs"; for all: no line down the head."""
import sys
from kit import *

COL = {
    "bear": dict(fur="#7A5A44", ruff="#937257", muzzle="#B39272", ear="#5A4032", claw="#E4DCCB", dark="#5E4434"),
    "cave-bear": dict(fur="#625E5C", ruff="#7E7874", muzzle="#9C948C", ear="#45403F", claw="#E8E2D6", dark="#4A4644"),
}
# the bear's body, half widths down its length (back at y 30, shoulders widest)
PROF = [(36, 30), (48, 41), (64, 45), (84, 47), (104, 52), (124, 53), (140, 47), (152, 34)]


def head_d(cy=0, w=1.0, muz=1.0):
    """One moulded head: a wide round skull and the muzzle growing out of it (no separate snout piece)."""
    half = [(100, 103 + cy), (100 - 20 * w, 106 + cy), (100 - 34 * w, 115 + cy), (100 - 39.5 * w, 124 + cy), (100 - 41 * w, 136 + cy), (100 - 36 * w, 152 + cy),
            (100 - 26 * w, 164 + cy), (100 - 19 * muz, 174 + cy), (100 - 15.5 * muz, 186 + cy), (100 - 8 * muz, 194 + cy), (100, 196 + cy)]
    return blob(sym(half), 0.9)


def bear(name="bear"):
    cave, war = name == "cave-bear", name == "war-bear"
    c = COL["cave-bear" if cave else "bear"]
    fur = c["fur"]
    desc = {"bear": "BEAR (round 25 redo): a brown bear from above, the wolves' family made heavy: one big body, a scalloped "
                    "ruff over the shoulders, a big wide head with the muzzle moulded out of the skull (pale, no stripe), a "
                    "big dark nose, small round ears, two heavy forepaws whose four claws come out of the four toes.",
            "cave-bear": "CAVE BEAR (round 25 redo): the old grey bear of the caves, bigger in the shoulder: a heavy shaggy "
                         "mane of soft rounded clumps (not spikes) over the shoulders, a longer skull, a grey coat, three "
                         "old claw scars painted on the brow.",
            "war-bear": "WAR BEAR (round 25 redo): the brown bear barded for war: the barding follows the bear's own body: "
                        "three iron lames shaped to its back and shoulders (their edges are the body's edge), riveted in "
                        "pairs, and a fitted iron brow plate over the skull; the bear's own ears, muzzle and paws."}[name]
    S = Sprite(desc + " Parts: #back (stub tail; pivot at its root), #arm-l / #arm-r (forepaws, under the body), #body. " + LAYOUT)
    S.group("back", (100, 36), "stub tail")
    S.shape(ell(100, 30, 11, 10), shade(fur, 0.9), shadow=0)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 40, 132), "forepaw, under the body")
        toe_paw(S, fur, 100 + s * 46, 166, -s * 6, 1.4, claw=c["claw"], cl=3.5, cw=2.4)
    S.group("body")
    S.shape(body(PROF, 22, 160), fur, shadow=0, decor=f'<path d="{ell(100, 76, 26, 40)}" fill="{shade(fur, 0.84)}" opacity="0.45"/>')
    if cave:   # a shaggy mane of soft rounded clumps: the ruff made heavier, no spikes
        S.shape(cloud(100, 116, 58, 13, 0.62, 7), c["ruff"], shadow=3, sop=0.2,
                T="translate(100 116) scale(1.08 0.78) translate(-100 -116)")
    else:
        S.shape(cloud(100, 118, 46, 14, 0.55, 6), c["ruff"], shadow=3, sop=0.2,
                T="translate(100 118) scale(1.14 0.74) translate(-100 -118)")
    if war:
        steel, dk = "#8E96A4", "#5E6674"
        # three lames, each the body's own band (its edges are the body's edge, a hair proud), the front one over the ruff
        for ya, yb in ((40, 64), (60, 84), (80, 104)):
            S.shape(band_of(PROF, ya, yb, out=1.2, sag=5), steel, shadow=3, sop=0.28,
                    decor=f'<path d="{band_of(PROF, yb - 5, yb + 2, out=3, sag=5)}" fill="{dk}" opacity="0.35"/>'
                          + "".join(f'<circle cx="{f(100 + sd * interp(PROF, (ya + yb) / 2) * 0.62)}" cy="{f((ya + yb) / 2 + 3)}" r="2.4" fill="{dk}"/>' for sd in (-1, 1)))
    for s in (-1, 1):   # ears on the skull's top corners
        S.shape(circ(100 + s * 37, 116, 11.5), fur, shadow=2, sop=0.18,
                decor=f'<path d="{circ(100 + s * 37.5, 117.5, 6)}" fill="{c["ear"]}" opacity="0.9"/>')
    sc = ""
    if cave:
        sc = "".join(strokes(f"M {120 + i * 7} {122 + i * 2} Q {115 + i * 7} {136 + i * 2} {118 + i * 7} {150 + i * 2}", "#3C3736", 3.2, 0.45) for i in range(3))
    hd = head_d(2 if cave else 0, 0.97 if cave else 1.0, 1.0)
    mz = c["muzzle"]
    muzzle = (f'<path d="M 74 {172 + (2 if cave else 0)} C 84 163 116 163 126 {172 + (2 if cave else 0)} L 132 210 L 68 210 Z" fill="{mz}"/>')
    S.shape(hd, fur, shadow=4, sop=0.2, decor=muzzle + sc)
    if war:   # a fitted brow plate: the skull's own top, cut by a curve, two rivets
        plate = blob(sym([(100, 108), (76, 111), (62, 121), (58, 134), (70, 140), (86, 146), (100, 148)]), 0.8)
        S.shape(plate, "#8E96A4", shadow=3, sop=0.28,
                decor="".join(f'<circle cx="{100 + sd * 18}" cy="134" r="2.4" fill="#5E6674"/>' for sd in (-1, 1)))
    nose(S, 100, 187 + (2 if cave else 0), 11, 7.5)
    return save(name, S)


BUILD = {"bear": bear, "cave-bear": lambda: bear("cave-bear"), "war-bear": lambda: bear("war-bear")}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
