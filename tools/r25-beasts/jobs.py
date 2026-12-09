"""r25-beasts: the pictures. python jobs.py -> jobs.json; then node tools/r25-beasts/shots.mjs tools/r25-beasts/jobs.json
One large picture per piece (with game size in four facings below), and in-arena stills at game size beside heroes and
the liked wolves. Everything is drawn by the game's own renderer (page.html: js/parts.js), the outline is the game's."""
import json, pathlib
A = "art/r25/r25-beasts/"
PIECES = {   # name: (game size, title, what changed)
    "bear": (145, "Bear", "bigger, wider head; muzzle moulded into it; three white claws out of the toes"),
    "cave-bear": (160, "Cave bear", "soft clumped mane, no spikes; the bear's new head and claws"),
    "war-bear": (150, "War bear", "polished: a red cloth caparison laid over the back (not armadillo bands); steel brow plate"),
    "owlbear": (150, "Owlbear", "polished: wrist cuffs are round feather scallops like the mantle (not a zigzag)"),
    "stag": (135, "Stag", "polished: haunches, a pale rump patch round a short tail (no peg on a round end)"),
    "thornback": (130, "Thornback", "thorns spread over the back; today's tusks, under the snout disc"),
    "tusker": (135, "Old Tusker", "broad bristle saddle; today's tusks grown big; no head stripe"),
    "giant-rat": (85, "Giant rat", "tail straight back in 4 parts; pink nose leather on the tip"),
    "plague-rat": (85, "Plague rat", "same tail and nose as the giant rat"),
    "toad": (105, "Giant toad", "webbed; pale throat round the front; eye domes with lids; big flat warts"),
    "toad-open": (105, "Giant toad, mouth open", "open mouth; the tongue is its own part"),
    "scorpion": (110, "Scorpion", "tail in 6 parts for the strike; pincers with no arms"),
    "centipede": (120, "Giant centipede", "polished: broad rust head, big fangs, long antennae; tail end tapers, short legs held close"),
    "croc": (106, "Croc", "today's croc; only the axe heads cleaned (no rust, no streak)"),
    "scarab": (80, "Scarab", "polished: the wing cases one rounded egg (no longer squarish)"),
    "panther": (125, "Panther (not reviewed)", "tail straight back in 5 parts; no muzzle line; plain nose"),
    "giant-bat": (110, "Giant bat (not reviewed)", "no line down the head"),
    "vulture": (125, "Vulture (not reviewed)", "no shine spot on the head"),
    "monitor": (120, "Monitor (not reviewed)", "tail straight back in 5 parts; no head line"),
}
HEROES = [{"kind": "knight", "x": 150, "y": 400, "face": -90, "team": "hero"}, {"kind": "rogue", "x": 320, "y": 410, "face": -90, "team": "hero"},
          {"kind": "archer", "x": 490, "y": 400, "face": -90, "team": "hero"}]
ARENAS = {   # key: (theme, liked foes beside them, pieces)
    "bears": ("wildwood", ["wolf", "alpha"], ["bear", "cave-bear", "war-bear", "owlbear"]),
    "hunters": ("wildwood", ["wolf", "direWolf"], ["stag", "thornback", "tusker"]),
    "vermin": ("sewers", ["wolf"], ["giant-rat", "plague-rat", "toad", "toad-open", "croc"]),
    "shells": ("dunes", ["wolf"], ["scorpion", "centipede", "scarab"]),
    "others": ("wildwood", ["wolf"], ["panther", "giant-bat", "vulture", "monitor"]),
}
jobs = []
for n, (sz, title, what) in PIECES.items():
    jobs.append({"out": f"docs/clips/r25-beasts/{n}.png", "fn": "big",
                 "spec": {"url": A + n + ".svg", "sizeU": sz, "title": title, "sub": what, "px": 900}})
for key, (theme, liked, group) in ARENAS.items():
    units = list(HEROES)
    row = [{"kind": k} for k in liked] + [{"url": A + g + ".svg", "sizeU": PIECES[g][0]} for g in group]
    xs = [70 + i * (500 / max(1, len(row) - 1)) for i in range(len(row))]
    for i, u in enumerate(row):
        units.append({**u, "x": xs[i], "y": 190 if i % 2 == 0 else 250, "face": 90})
    jobs.append({"out": f"docs/clips/r25-beasts/arena-{key}.png", "fn": "arena", "clip": {"x": 0, "y": 200, "width": 414, "height": 510}, "spec": {"theme": theme, "W": 640, "H": 494, "units": units}})
pathlib.Path(__file__).with_name("jobs.json").write_text(json.dumps(jobs, indent=0))
print(len(jobs), "jobs")
