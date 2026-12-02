"""Write tools/e24-arcane/jobs.json: one large picture per piece, and in-arena shots (pieces at game size beside heroes
and liked foes). python tools/e24-arcane/jobs.py [name ...]"""
import json, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent / "src"))
import arcane
from kit import PIECES
names = sys.argv[1:] or list(PIECES)
jobs = []
for n in names:
    fn, size, title, fam = PIECES[n]
    jobs.append({"out": f"docs/clips/e24-arcane/{n}.png", "fn": "big",
                 "spec": {"url": f"art/r24/e24-arcane/{n}.svg", "sizeU": size, "title": title, "sub": f"{fam}  (e24-arcane, round 24)"}})
ARENAS = getattr(arcane, "ARENAS", {})
for key, (theme, group) in ARENAS.items():
    if sys.argv[1:] and not any(g in names for g in group):
        continue
    units = [{"kind": "knight", "x": 140, "y": 360, "team": "hero"}, {"kind": "rogue", "x": 260, "y": 380, "team": "hero"},
             {"kind": "archer", "x": 380, "y": 360, "team": "hero"}, {"kind": "ent", "x": 520, "y": 380, "face": 180}]
    xs = [120, 260, 400, 530][:len(group)] if len(group) <= 4 else [100, 210, 320, 430, 540][:len(group)]
    for i, g in enumerate(group):
        units.append({"url": f"art/r24/e24-arcane/{g}.svg", "sizeU": PIECES[g][1], "x": xs[i], "y": 170 if i % 2 == 0 else 220, "face": 90})
    jobs.append({"out": f"docs/clips/e24-arcane/arena-{key}.png", "fn": "arena", "spec": {"theme": theme, "W": 640, "H": 494, "units": units}})
pathlib.Path(__file__).with_name("jobs.json").write_text(json.dumps(jobs, indent=0))
print(len(jobs), "jobs")
