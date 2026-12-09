"""Build every r25-arcane piece: python tools/r25-arcane/src/build.py [name ...] -> art/r25/r25-arcane/<name>.svg"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import arcane, elements, made, wild, iron, wild25, elem25, made25  # noqa: F401  (each module registers its pieces)
from kit import PIECES, save, ROOT

# in-arena shots: name -> (room theme, pieces)
ARENAS = {
    "made": ("foundry", ["crystal-golem", "clay-golem", "living-armour", "grimoire", "haunted-blade"]),
    "wild": ("wildwood", ["demon-brute", "watcher", "tar-ooze", "pixie", "sporeling", "snapjaw", "bramble-brute"]),
    "first3": ("ember", ["fire-elemental", "iron-golem", "toadstool-brute"]),
    "elements": ("spire", ["frost-elemental", "earth-elemental", "air-elemental", "water-elemental", "storm-elemental"]),
}

if __name__ == "__main__":
    if "elementals" in sys.argv[1:] or not sys.argv[1:]:   # round 25: every element with every head
        for q in elem25.variants():
            print(q.relative_to(ROOT).as_posix())
    for n in ([a for a in sys.argv[1:] if a != "elementals"] if sys.argv[1:] else list(PIECES)):
        print(save(n, PIECES[n][0]()).relative_to(ROOT).as_posix())
        if n == "elementals":
            continue
        if n == "iron-golem":   # round 25: the generator's heads, hands and mixes
            for q in iron.variants():
                print(q.relative_to(ROOT).as_posix())
