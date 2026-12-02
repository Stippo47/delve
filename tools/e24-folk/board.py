"""e24-folk: boards. `python board.py cmp <name...>`: the named new pieces beside two heroes, large and at game size
(a working sheet in tmp/). `python board.py big <name...>`: one full-resolution picture of each into docs/clips/e24-folk."""
import sys
from sheets import *

N = ROOT / "art" / "r24" / "e24-folk"
H = ROOT / "art" / "heroes"
E = ROOT / "art" / "enemies"
CLIPS = ROOT / "docs" / "clips" / "e24-folk"
HERO = 86.4                      # a hero's drawn size in room units (vr 22, headR 54 -> 22 * 220 / 54 ~ 89.6; heroes use 86.4)
SIZE = {}                        # name -> size in room units, for pieces drawn bigger than a hero (brutes, chiefs, ogres)


def size(n):
    return SIZE.get(n, HERO)


REFS = [("bandit (today's foe)", E / "bandit-spear.svg", 22 * 220 / 54), ("paladin (hero)", H / "paladin.svg", HERO)]


def cmp(names, out=None, refs=None):
    items = list(refs or REFS) + [(n, N / f"{n}.svg", size(n)) for n in names]
    row("cmp-" + "-".join(names)[:60], items, out or (TMP / ("cmp-" + "-".join(names)[:60] + ".png")), big=4)


def big(names):
    for n in names:
        single("big-" + n, N / f"{n}.svg", size(n) * (1.0 if size(n) <= HERO else 1.0), CLIPS / f"{n}.png", px=900, bg="wood")


if __name__ == "__main__":
    import json
    try:
        SIZE.update(json.loads((HERE / "sizes.json").read_text()))
    except FileNotFoundError:
        pass
    mode, names = sys.argv[1], sys.argv[2:]
    (cmp if mode == "cmp" else big)(names)
    run()
