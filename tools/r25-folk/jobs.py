"""Round 25 art lane r25-folk: writes picture jobs for tools/r25-folk/shots.mjs.
python tools/r25-folk/jobs.py cmp <out-name> <piece> [piece ...]   -> tools/r25-folk/jobs/<out-name>.json: each piece's round 24
                                                                     version beside the new one, with the bar (a hero, a bandit,
                                                                     the Rattler) at one scale, large and at game size.
python tools/r25-folk/jobs.py big <piece> [piece ...]              -> tools/r25-folk/jobs/big.json: one large picture a piece.
Sizes (room units per 220 box; a hero is 86.4) are in SIZES."""
import json, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
NEW = "/art/r25/r25-folk/"
OLD_U, OLD_F = "/art/r24/e24-undead/", "/art/r24/e24-folk/"
UNDEAD = {"skeleton-knight", "skeleton-shield", "skeleton-mage", "skeleton-crossbow", "bone-giant", "bone-hound", "bone-rat",
          "bone-golem", "zombie", "zombie-bloated", "zombie-crawler", "ghoul", "gravedigger", "plague-bearer", "mummy", "wraith",
          "banshee", "lich", "death-knight", "possessed-armour"}
SIZES = {"bandit-chief": 112, "bandit-brute": 108, "goblin-cutter": 66, "goblin-pothelm": 66, "hobgoblin": 90, "orc-warrior": 100,
         "orc-shaman": 96, "orc-berserker": 100, "cult-hierophant": 104, "kobold": 62, "lizardfolk": 92, "gnoll": 96,
         "dwarf-delver": 88, "sea-raider": 92, "deserter-knight": 92, "jackal-guard": 92,
         "bone-giant": 120, "bone-golem": 120, "zombie-bloated": 100, "bone-rat": 48, "bone-hound": 88, "lich": 96, "death-knight": 100}
BAR = {"undead": ["paladin", "rattler", "banditSpear"], "folk": ["paladin", "banditSpear", "bandit"]}


def size(n):
    base = n.split("~")[0]
    for k, v in SIZES.items():
        if base.startswith(k):
            return v
    return 88 if base.split("-mouth")[0].split("-v")[0] in UNDEAD else 86.4


def item(n, old=False):
    base = n.split("~")[0]
    if old:
        return {"url": (OLD_U if base in UNDEAD else OLD_F) + base + ".svg", "sizeU": size(base), "label": base + " (r24)"}
    return {"url": NEW + base + ".svg", "sizeU": size(base), "label": base}


def kind(k):
    return {"url": "@" + k, "label": k, "liked": True}


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "cmp":
        name, pieces = sys.argv[2], sys.argv[3:]
        jobs = []
        for p in pieces:
            fam = "undead" if p.split("-mouth")[0] in UNDEAD else "folk"
            its = [kind(k) for k in BAR[fam]]
            r24 = (OLD_U if p in UNDEAD else OLD_F) + p + ".svg"
            if (HERE.parents[1] / r24.lstrip("/")).exists():
                its.append(item(p, old=True))
            its.append(item(p))
            jobs.append({"out": f"docs/clips/r25-folk/work/{name}-{p}.png", "fn": "side", "spec": {"title": f"{p}: round 24 and round 25 beside the bar", "items": its}})
        (HERE / "jobs" / f"{name}.json").write_text(json.dumps(jobs, indent=1))
    elif mode == "big":
        jobs = [{"out": f"docs/clips/r25-folk/{p}.png", "fn": "big",
                 "spec": {"url": NEW + p + ".svg", "sizeU": size(p), "title": p, "sub": "round 25, lane r25-folk", "px": 1000}}
                for p in sys.argv[2:]]
        (HERE / "jobs" / "big.json").write_text(json.dumps(jobs, indent=1))
    elif mode == "row":
        name, title, pieces = sys.argv[2], sys.argv[3], sys.argv[4:]
        its = [kind(p[1:]) if p.startswith("@") else item(p) for p in pieces]
        jobs = [{"out": f"docs/clips/r25-folk/work/{name}.png", "fn": "side", "spec": {"title": title, "items": its}}]
        (HERE / "jobs" / f"{name}.json").write_text(json.dumps(jobs, indent=1))
