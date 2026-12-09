"""Round 25 art lane r25-arcane: write the draft deck tools/riffle/decks/r25-r25-arcane.json (not sent).
python tools/r25-arcane/deck.py"""
import json, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE / "src"))
import build  # noqa: E402,F401
import elem25, iron  # noqa: E402

REL = "../../../docs/clips/r25-arcane/"
WHY = "Tick the ones worth keeping; say what's off on the rest. Each picture: large, then game size beside the Ent, Wisp, Troll."


def it(i, label, png, text):
    return {"id": i, "label": label, "image": REL + png, "thumb": REL + "thumbs/" + pathlib.Path(png).name, "text": text}


EL_TEXT = {"fire": "Round 24's picked fire body.", "frost": "Picked body; three clean shards (was a pile).",
           "earth": "Picked body; two clean crystals a shoulder.", "air": "Picked body; streamer lines gone.",
           "water": "Picked body; loose drops and glints gone.", "storm": "Polished: calmer outline, cloud trails back, two bolts behind, a short bolt in each fist.",
           "dark": "New: the fire's build in smoke, violet inside.", "radiant": "New: pale gold, sun rays, a gold ring round the head.",
           "plant": "New: broad leaves fanned back, root fists."}
HEAD_TEXT = {"core": "A: round 24's core.", "drop": "B: a head of the element, the wisp's shape.", "crest": "C: the core with a crest."}
EARTH_HEAD = {"core": "A: round 24's river stone.", "drop": "B: the stone with one crystal.", "crest": "C: the stone with a turf cap."}

cards = [{
    "id": "report", "kind": "report", "rarity": "rare", "title": "Magical foes, done again",
    "text": "Every round 24 piece redone to your notes; heads on all elementals; dark, radiant, plant; a golem generator.",
    "why": "Drawn by the game's own renderer at dpr 3, each beside the liked Ent, Wisp and Troll at game size. No baked glows, no "
           "glowing eyes, no arms, no line highlights. What still looks off is said in the details.",
    "details": (ROOT / "docs" / "r25-arcane.md").read_text(encoding="utf-8"),
    "images": [REL + "arena-elements-a.png", REL + "arena-elements-b.png", REL + "arena-made.png", REL + "arena-wild.png"],
}]
cards.append({"id": "elementals", "kind": "board", "rarity": "rare", "title": "Elementals",
              "text": "The five you picked, storm reworked, and dark, radiant and plant new.", "why": WHY,
              "pick": ["fire-elemental", "frost-elemental", "earth-elemental", "air-elemental", "water-elemental", "storm-elemental", "dark-elemental"],
              "items": [it(f"{e}-elemental", f"{e.capitalize()} elemental", f"{e}-elemental.png", EL_TEXT[e]) for e in elem25.ELEMENTS]})
for e in elem25.ELEMENTS:
    words = EARTH_HEAD if e == "earth" else HEAD_TEXT
    if e == "storm":   # (p25-foes polish)
        words = dict(HEAD_TEXT, drop="Polished B: a pale billow head, the core in front.")
    cards.append({"id": f"heads-{e}", "kind": "board", "rarity": "common", "title": f"{e.capitalize()} heads",
                  "text": "Three heads on the same body. Tick the ones you'd keep.", "why": "You asked for head alternatives on every "
                  "elemental. A is the one you saw. No faces, no glows.", "pick": ["core"],
                  "items": [it(h, h.capitalize(), f"elementals/{e}-{h}.png", words[h]) for h in elem25.HEADS]})
cards.append({"id": "iron-heads", "kind": "board", "rarity": "rare", "title": "Iron golem heads",
              "text": "Your 'good body' kept, arm stubs gone; three heads.", "why": "Tick the heads worth keeping. The helm is round 24's with its furnace glow out.",
              "pick": ["dome"],
              "items": [it("helm", "Helm", "iron-golem/iron-head-helm.png", "Round 24's, the glow gone."),
                        it("dome", "Dome", "iron-golem/iron-head-dome.png", "Dark dome, brass ridge, a visor slot."),
                        it("horned", "Horned", "iron-golem/iron-head-horned.png", "The dome with two iron horns.")]})
HW = {"fist": "Riveted fist.", "claw": "Three hooked talons.", "drill": "A fluted drill.", "flamer": "Nozzle, brass fuel tank.",
      "cannon": "A short cannon.", "laser": "A fist and a red light blade.", "current": "Copper-tipped fingers, a coil."}
cards.append({"id": "iron-hands", "kind": "board", "rarity": "rare", "title": "Iron golem hands",
              "text": "Every hand is its own part; any left with any right, on any head.",
              "why": "Tick the hands worth keeping. The last four are mixed ones the generator made. Flames, sparks and the blade's hum "
                     "are effects for later, not painted in.",
              "pick": ["fist", "claw", "drill", "cannon"],
              "items": [it(k, k.capitalize(), f"iron-golem/iron-hands-{k}.png", HW[k]) for k in iron.HANDS]
              + [it(f"mix-{h}-{l}-{r}", f"{h} {l} {r}", f"iron-golem/iron-{h}-{l}-{r}.png", "A mix.") for h, l, r in iron.MIXES]})
cards.append({"id": "made", "kind": "board", "rarity": "rare", "title": "Golems and animated things",
              "text": "Clay on its own base, crystal with clean crystals, armour, book, blade.", "why": WHY,
              "pick": ["clay-golem", "crystal-golem", "living-armour", "grimoire", "haunted-blade"],
              "items": [it("clay-golem", "Clay golem", "clay-golem.png", "Its own base: one soft pear of clay, flat hands."),
                        it("crystal-golem", "Crystal golem", "crystal-golem.png", "Three clean prisms, no piles."),
                        it("living-armour", "Living armour", "living-armour.png", "Plate with nobody in it, every piece apart."),
                        it("grimoire", "Grimoire", "grimoire.png", "Lying open flat, seen straight from above."),
                        it("haunted-blade", "Haunted blade", "haunted-blade.png", "The heroes' sword, long; a broken chain.")]})
cards.append({"id": "wild", "kind": "board", "rarity": "rare", "title": "Fiends and growing things",
              "text": "Your notes on each, applied; snapjaw was never reached and got the same care.", "why": WHY,
              "pick": ["demon-brute", "watcher", "tar-ooze", "toadstool-brute", "bramble-brute", "snapjaw"],
              "items": [it("demon-brute", "Demon brute", "demon-brute.png", "One big eye, round on top, higher; no teeth."),
                        it("watcher", "Watcher", "watcher.png", "Eye bigger and forward; two big horns."),
                        it("tar-ooze", "Tar ooze", "tar-ooze.png", "No arms; what's in it is stained; matte."),
                        it("toadstool-brute", "Toadstool brute", "toadstool-brute.png", "No arms; plain rounded mitts."),
                        it("sporeling", "Sporeling", "sporeling.png", "A plain violet cap, gills, little mitts."),
                        it("bramble-brute", "Bramble brute", "bramble-brute.png", "Polished: head now a wood knot with two thorn horns (was a rose hip)."),
                        it("snapjaw", "Snapjaw", "snapjaw.png", "No arms; four big spines a lobe."),
                        it("pixie", "Pixie", "pixie.png", "A tiny person: hair, leaf cape, wings, fists.")]})

deck = {"title": "Round 25: magical foes, done again", "topic": "art", "stack": "r25-art", "priority": 2, "cards": cards}
out = ROOT / "tools" / "riffle" / "decks" / "r25-r25-arcane.json"
out.write_text(json.dumps(deck, indent=1, ensure_ascii=False), encoding="utf-8")
print(out.relative_to(ROOT).as_posix(), len(cards), "cards")
