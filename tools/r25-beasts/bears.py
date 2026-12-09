"""r25-beasts: the bears (bear, cave bear, war bear, owlbear). python bears.py [name ...] -> art/r25/r25-beasts/<name>.svg
The round 24 bear was picked (GO); its notes: "Don't like snoot. Claws don't actually line up. Maybe bigger wider head";
cave bear "Too spikey mane"; war bear "Doesnt line up with body well. Just sits on top"; owlbear "Mane and body a bit
off. Head could be better. Claws are just ok. Tail feathers? Feathers on claw cuffs"; for all: no line down the head."""
import sys, math
from kit import *

COL = {
    "bear": dict(fur="#7A5A44", ruff="#937257", muzzle="#B39272", ear="#5A4032", claw="#E4DCCB", dark="#5E4434"),
    "cave-bear": dict(fur="#5E5A58", ruff="#8A847E", muzzle="#9C948C", ear="#45403F", claw="#E8E2D6", dark="#4A4644"),
}
# the bear's body, half widths down its length (back at y 30, shoulders widest)
PROF = [(36, 30), (48, 41), (64, 45), (84, 47), (104, 52), (124, 53), (140, 47), (152, 34)]


def head_half(cy=0, w=1.0, muz=1.0):
    return [(100, 103 + cy), (100 - 20 * w, 106 + cy), (100 - 34 * w, 115 + cy), (100 - 39.5 * w, 124 + cy), (100 - 41 * w, 136 + cy), (100 - 36 * w, 152 + cy),
            (100 - 26 * w, 164 + cy), (100 - 19 * muz, 174 + cy), (100 - 15.5 * muz, 186 + cy), (100 - 8 * muz, 194 + cy), (100, 196 + cy)]


def head_d(cy=0, w=1.0, muz=1.0):
    """One moulded head: a wide round skull and the muzzle growing out of it (no separate snout piece)."""
    return blob(sym(head_half(cy, w, muz)), 0.9)


def bear(name="bear"):
    cave, war = name == "cave-bear", name == "war-bear"
    c = COL["cave-bear" if cave else "bear"]
    fur = c["fur"]
    desc = {"bear": "BEAR (round 25 redo): a brown bear from above, the wolves' family made heavy: one big body, a scalloped "
                    "ruff over the shoulders, a big wide head with the muzzle moulded out of the skull (pale, no stripe), a "
                    "big dark nose, small round ears, two heavy forepaws whose three white claws come out of the three toes.",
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
        toe_paw(S, fur, 100 + s * 46, 166, -s * 6, 1.4, toes=3, claw="#F4F1EA", cl=7, cw=3.3)
    S.group("body")
    S.shape(body(PROF, 22, 160), fur, shadow=0, decor=f'<path d="{ell(100, 76, 26, 40)}" fill="{shade(fur, 0.84)}" opacity="0.45"/>')
    if cave:   # a shaggy mane of soft rounded clumps: the ruff made heavier, no spikes
        S.shape(cloud(100, 116, 58, 13, 0.62, 7), c["ruff"], shadow=3, sop=0.2,
                T="translate(100 116) scale(1.08 0.78) translate(-100 -116)")
    elif not war:
        S.shape(cloud(100, 118, 46, 14, 0.55, 6), c["ruff"], shadow=3, sop=0.2,
                T="translate(100 118) scale(1.14 0.74) translate(-100 -118)")
    if war:   # (p25-foes polish: the three equal lames read as an armadillo's bands)
        # a war mount's dress instead: one red cloth caparison laid over the back, following the body (its sides hang a
        # little past the body's edge and end in a row of rounded dags), its border and a gold trim painted on flat;
        # the steel stays on the head (the brow plate)
        cloth, hem, gold = "#8A3A34", "#5C2226", "#C9A055"
        half = [(100, 44), (86, 45), (74, 50)]
        ys = [57 + i * 13 for i in range(5)]          # rounded dags down each side
        for y in ys:
            w = interp(PROF, y + 2) + 3
            half += [(100 - w + 2, y - 5), (100 - w - 1.5, y - 1), (100 - w - 2.8, y + 3.5), (100 - w + 0.5, y + 7.5)]
        half += [(100 - interp(PROF, 124) + 3, 122), (80, 120), (100, 120)]
        cap = blob(sym(half), 0.75)
        trim = blob(sym([(100, 52), (84, 53), (74, 58)] + [(100 - interp(PROF, y) + 7.5, y) for y in (66, 80, 94, 108)] + [(100 - interp(PROF, 124) + 10, 124)]), 0.9)
        S.shape(cap, cloth, shadow=3, sop=0.3,
                decor=f'<path d="{cap}" fill="none" stroke="{hem}" stroke-width="10" opacity="0.8"/>'
                      f'<path d="{trim}" fill="none" stroke="{gold}" stroke-width="2.8" opacity="0.9"/>')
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
    if war:   # a fitted brow plate: the skull's own outline (a hair proud of it) back of the eyes, its front edge a curve
        hh = [(x - 1.2 if x < 100 else x, y - 1.2 if x == 100 else y) for x, y in head_half() if y < 136] + [(68, 136), (86, 141), (100, 152)]
        S.shape(blob(sym(hh), 0.85), "#8E96A4", shadow=3, sop=0.28,
                decor=f'<path d="M 50 130 L 86 137 L 100 147 L 114 137 L 150 130 L 150 160 L 50 160 Z" fill="#5E6674" opacity="0.3"/>'
                      + "".join(f'<circle cx="{100 + sd * 20}" cy="126" r="2.4" fill="#5E6674"/>' for sd in (-1, 1)))
    nose(S, 100, 187 + (2 if cave else 0), 11, 7.5)
    return save(name, S)


def owlbear(name="owlbear", fur="#7A5E46", feather="#B4A488", disc="#ECE0C4", beak="#D9C48C", tuft="#7A6650", talon="#3E3638"):
    S = Sprite("OWLBEAR (round 25 redo): the bear's heavy body with an owl's head: a fan of tail feathers at the back, a "
               "mantle of feathers over the shoulders that runs out into the fur in a row of feather tips (one form, its "
               "rows painted on, not stacked), a round feathered owl head with a pale heart-shaped face at the front and a "
               "hooked beak growing out from between its two halves, two feathered ear tufts swept out and back, the "
               "bear's paws with dark talons and a cuff of feathers round each wrist. No eyes. Parts: #back (tail "
               "feathers; pivot at their root), #arm-l / #arm-r (forepaws, under the body), #body. " + LAYOUT)
    S.group("back", (100, 38), "tail feathers: a short fan straight back")
    for a, L in ((-34, 30), (-17, 34), (0, 36), (17, 34), (34, 30)):
        S.shape(blob([(-6.5, 0), (-7.5, -L * 0.55), (-4.5, -L), (0, -L - 3), (4.5, -L), (7.5, -L * 0.55), (6.5, 0)], 0.8),
                tuft if a else shade(tuft, 0.92), T=f"translate(100 40) rotate({a})", shadow=2 if a else 0, sop=0.18)
    for s, g in ((-1, "arm-l"), (1, "arm-r")):
        S.group(g, (100 + s * 40, 132), "forepaw with talons, a cuff of feathers round the wrist; under the body")
        toe_paw(S, fur, 100 + s * 46, 166, -s * 6, 1.4, toes=3, claw=talon, cl=6.5, cw=2.8, cuff=(feather, 4))
    S.group("body")
    S.shape(body(PROF, 26, 160), fur, shadow=0, decor=f'<path d="{ell(100, 76, 26, 40)}" fill="{shade(fur, 0.84)}" opacity="0.45"/>')
    # the mantle: one scalloped shape (its scallops are feather tips), two more rows of tips painted inside it
    MT = "translate(100 122) scale(1.16 0.74) translate(-100 -122)"
    rows = "".join(f'<path d="{cloud(100, 122 + dy, R, n, 0.6, 7)}" transform="{MT}" fill="none" stroke="{shade(feather, 0.74)}" '
                   f'stroke-width="2.8" opacity="0.45"/>' for dy, R, n in ((10, 38, 11), (20, 27, 9)))
    S.shape(cloud(100, 122, 50, 13, 0.6, 7), feather, T=MT, shadow=3, sop=0.2, decor=rows)
    for s in (-1, 1):   # ear tufts: three feathers fanned out and back from the crown's corner
        for a, L in ((-s * 112, 28), (-s * 128, 34), (-s * 144, 27)):
            S.shape(blob([(-5.5, 0), (-6, L * 0.5), (-3, L), (0, L + 2), (3, L), (6, L * 0.5), (5.5, 0)], 0.8), tuft,
                    T=f"translate({100 + s * 30} 118) rotate({a})", shadow=2, sop=0.18)
    head = blob(sym([(100, 108), (82, 110), (68, 120), (62, 136), (64, 152), (72, 164), (86, 172), (100, 174)]), 0.95)
    face = (f'<path d="M 60 150 C 70 142 86 144 100 156 C 114 144 130 142 140 150 L 140 190 L 60 190 Z" fill="{disc}"/>'
            f'<path d="M 64 152 C 74 146 88 148 100 158 C 112 148 126 146 136 152" fill="none" stroke="{shade(feather, 0.75)}" stroke-width="3" opacity="0.5"/>')
    S.shape(head, light(feather, 1.04), shadow=4, sop=0.2, decor=face)
    S.shape(blob([(92, 152), (100, 149), (108, 152), (110, 164), (104, 178), (100, 186), (96, 178), (90, 164)], 0.8), beak, shadow=3, sop=0.28,
            decor=f'<path d="M 88 174 Q 100 170 112 174 L 100 192 Z" fill="{shade(beak, 0.62)}" opacity="0.6"/>')
    return save(name, S)


BUILD = {"owlbear": owlbear, "bear": bear, "cave-bear": lambda: bear("cave-bear"), "war-bear": lambda: bear("war-bear")}
if __name__ == "__main__":
    for n in sys.argv[1:] or list(BUILD):
        print(BUILD[n]().relative_to(ROOT).as_posix())
