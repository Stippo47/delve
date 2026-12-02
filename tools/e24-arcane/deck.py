"""Write the draft Riffle deck tools/riffle/decks/r24-e24-arcane.json (not sent). python tools/e24-arcane/deck.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent / "src"))
import build
from kit import PIECES

IMG = "../../../docs/clips/e24-arcane/"
TEXT = {
    "fire-elemental": "Flame body, a broken basalt shell, white-hot core. No face.",
    "frost-elemental": "Cut ice, shards behind, snow on its shoulders.",
    "earth-elemental": "A walking hill: turf, amber crystals, a river-stone head.",
    "air-elemental": "A cloud whose streamers all turn one way, like a whirlwind.",
    "water-elemental": "Splash lobes and loose drops thrown behind it.",
    "storm-elemental": "A thundercloud with bolts forking out of its back.",
    "iron-golem": "Riveted plate, a chimney, a furnace grate for a visor.",
    "crystal-golem": "One cut amethyst; prisms on its shoulders; the golem rune.",
    "clay-golem": "Soft terracotta, finger gouges, the rune pressed in.",
    "living-armour": "Headless plate; ghost-light rises out of the empty neck.",
    "grimoire": "A spellbook flapping its covers like wings.",
    "haunted-blade": "A greatsword flying point first, a ghost tail behind.",
    "demon-brute": "The liked imp grown big: its colours, horns, a straight tail.",
    "watcher": "One big eye in a fleshy orb, six tentacles behind.",
    "tar-ooze": "A wide tar puddle with a helm, ribs and a coin sunk in it.",
    "pixie": "Tiny fey: dragonfly wings, a rose for hair. No eyes.",
    "toadstool-brute": "One great spotted cap that is head and body.",
    "sporeling": "A small chanterelle with a frilled funnel cap.",
    "snapjaw": "A walking flytrap in the Ent's family.",
    "bramble-brute": "Woven bramble, thorns, one rose. The Ent's mouth.",
}
FAMILIES = [
    ("elementals", "Elementals", "Same build (core head, two fists), a different body and mark for each element.",
     ["fire-elemental", "frost-elemental", "earth-elemental", "air-elemental", "water-elemental", "storm-elemental"],
     ["fire-elemental", "storm-elemental", "frost-elemental"]),
    ("golems", "Golems", "Three new materials beside the liked stone golems; two keep the family rune.",
     ["iron-golem", "crystal-golem", "clay-golem"], ["crystal-golem", "iron-golem"]),
    ("animated", "Animated things", "Armour, a book and a sword with no one inside.",
     ["living-armour", "grimoire", "haunted-blade"], ["living-armour"]),
    ("fiends", "Fiend and eldritch", "A demon in the liked imp's colours, and one eye-thing.",
     ["demon-brute", "watcher"], ["watcher"]),
    ("growing", "Fungi, plants, ooze, fey", "Mushroom folk, two plants in the Ent's family, a tar ooze, a pixie.",
     ["toadstool-brute", "sporeling", "snapjaw", "bramble-brute", "tar-ooze", "pixie"], ["snapjaw", "toadstool-brute"]),
]
cards = [{
    "id": "report", "kind": "report", "rarity": "rare", "title": "Magical and made foes",
    "text": "20 new foes: elementals, golems, animated things, a demon, an eye, fungi, plants, an ooze, a pixie.",
    "why": "Art only, nothing wired. Each was drawn beside the Ent, Troll, Wisp and stone golem and redone until it read at game "
           "size; the in-arena shots show them at real size by the heroes. Weak spots are said plainly in the details.",
    "details": pathlib.Path(__file__).resolve().parents[2].joinpath("docs", "e24-arcane.md").read_text(encoding="utf-8"),
    "items": [{"id": k, "label": k.title(), "image": IMG + f"arena-{k}.png"} for k in build.ARENAS],
}]
for fid, title, text, names, pick in FAMILIES:
    cards.append({"id": fid, "kind": "board", "rarity": "rare", "title": title, "text": text,
                  "why": "Tick the ones worth keeping; say what's off on the rest. Each picture: large, then game size in four facings.",
                  "pick": pick,
                  "items": [{"id": n, "label": PIECES[n][2], "image": IMG + f"{n}.png", "text": TEXT[n]} for n in names]})
for c in cards:
    assert len(c["title"]) <= 26, c["title"]
    assert len(c["text"]) <= 110, c["text"]
    assert len(c["why"]) <= 300, c["why"]
    assert len(", ".join(c.get("pick", []))) <= 150
    for it in c.get("items", []):
        assert len(it.get("text", "")) <= 110, it
deck = {"title": "Round 24: magical and made foes", "topic": "art", "stack": "r24-art", "priority": 2, "cards": cards}
out = pathlib.Path(__file__).resolve().parents[1] / "riffle" / "decks" / "r24-e24-arcane.json"
out.write_text(json.dumps(deck, indent=2, ensure_ascii=False), encoding="utf-8")
print(out)
