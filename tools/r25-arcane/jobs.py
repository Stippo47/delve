"""Round 25 art lane r25-arcane: write a jobs file for shots.mjs and run it.

    python tools/r25-arcane/jobs.py big <name> [name ...]          # one large picture each + game size beside Ent, Wisp, Troll
    python tools/r25-arcane/jobs.py board <out> <title> <svg-rel:size:label> ...   # side by side (for my critique)
    python tools/r25-arcane/jobs.py arena <out> <theme> <svg-rel:size:label> ...   # standing in a real room at game size
svg-rel is relative to art/r25/r25-arcane (or starts with @ for a game kind, or art/ for any file)."""
import json, sys, pathlib, subprocess
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE / "src"))
import build  # noqa: E402
from kit import PIECES  # noqa: E402
CLIPS = "docs/clips/r25-arcane"


def item(tok):
    u, s, label = (tok.split(":") + ["", ""])[:3]
    if not (u.startswith("@") or u.startswith("art/")):
        u = f"art/r25/r25-arcane/{u}.svg"
    d = {"url": u, "label": label}
    if s:
        d["sizeU"] = float(s)
    if u.startswith("@"):
        d["liked"] = True
    return d


def run(jobs, name):
    p = HERE / f"jobs-{name}.json"
    p.write_text(json.dumps(jobs))
    subprocess.run(["node", str(HERE / "shots.mjs"), str(p.relative_to(ROOT))], cwd=ROOT, check=False)


if __name__ == "__main__":
    mode, args = sys.argv[1], sys.argv[2:]
    if mode == "big":
        jobs = []
        for n in args:
            fn, size, title, fam = PIECES[n]
            jobs.append({"out": f"{CLIPS}/{n}.png", "fn": "big",
                         "spec": {"url": f"art/r25/r25-arcane/{n}.svg", "sizeU": size, "title": title, "sub": f"{fam}  (r25-arcane, round 25)"}})
        run(jobs, "big")
    elif mode == "bigs":   # big pictures of loose files: out:svg-rel:size:title
        jobs = []
        for tok in args:
            out, u, s, title = tok.split(":", 3)
            it = item(f"{u}:{s}:{title}")
            jobs.append({"out": f"{CLIPS}/{out}.png", "fn": "big", "spec": {"url": it["url"], "sizeU": it["sizeU"], "title": title, "sub": "r25-arcane, round 25"}})
        run(jobs, "bigs")
    elif mode == "variants":   # every elemental head and every iron golem file, titled
        import elem25, iron
        HW = {"core": "head A, round 24's core", "drop": "head B, made of the element", "crest": "head C, core with a crest"}
        jobs = []
        for e in elem25.ELEMENTS:
            for h in elem25.HEADS:
                jobs.append({"out": f"{CLIPS}/elementals/{e}-{h}.png", "fn": "big", "spec": {"url": f"art/r25/r25-arcane/elementals/{e}-{h}.svg",
                             "sizeU": 132 if e == "earth" else 124, "title": f"{e.capitalize()} elemental: {HW[h]}", "sub": "Elementals  (r25-arcane, round 25)"}})
        for f in sorted((ROOT / "art/r25/r25-arcane/iron-golem").glob("*.svg")):
            n = f.stem.split("-")[1:]
            title = (f"Iron golem: {n[1]} head" if n[0] == "head" else f"Iron golem: {n[1]} hands" if n[0] == "hands"
                     else f"Iron golem: {n[0]} head, {n[1]} left, {n[2]} right")
            jobs.append({"out": f"{CLIPS}/iron-golem/{f.stem}.png", "fn": "big", "spec": {"url": f"art/r25/r25-arcane/iron-golem/{f.name}",
                         "sizeU": 136, "title": title, "sub": "Golems: the iron golem generator  (r25-arcane, round 25)"}})
        if args:
            jobs = [j for j in jobs if any(a in j["out"] for a in args)]
        run(jobs, "variants")
    elif mode == "board":
        out, title, toks = args[0], args[1], args[2:]
        items = [item(t) for t in toks]
        run([{"out": f"{CLIPS}/{out}.png", "fn": "side", "spec": {"title": title, "big": 2.4 if len(items) > 5 else 3, "items": items}}], "board")
    elif mode == "arena":
        out, theme, toks = args[0], args[1], args[2:]
        units = [{"kind": "paladin", "x": 150, "y": 370, "team": "hero"}, {"kind": "archer", "x": 270, "y": 390, "team": "hero"},
                 {"kind": "ent", "x": 400, "y": 380, "face": 180}, {"kind": "troll", "x": 520, "y": 370, "face": 180},
                 {"kind": "wisp", "x": 600, "y": 300, "face": 180}]
        its = [item(t) for t in toks]
        xs = [80 + i * (480 / max(1, len(its) - 1)) for i in range(len(its))] if len(its) > 1 else [320]
        for i, it in enumerate(its):
            units.append({"url": it["url"], "sizeU": it.get("sizeU", 120), "label": it["label"], "x": xs[i], "y": 150 if i % 2 == 0 else 220, "face": 90})
        run([{"out": f"{CLIPS}/{out}.png", "fn": "arena", "spec": {"theme": theme, "W": 660, "H": 494, "units": units}}], "arena")
