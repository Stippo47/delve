"""Lane p25-foes (round 25 polish): pictures through each enemy lane's own page.html + shots.mjs (the game renderer),
on this lane's port 9121.
    python tools/p25-foes/shoot.py <lane> big <out-prefix> <name> [name ...]     # one large picture each (lane's 'big')
    python tools/p25-foes/shoot.py <lane> side <out> <title> <name|@kind>[:size] ...   # side by side at one scale
<lane>: beasts | folk | arcane. Big sizes and titles come from the lane's own job tables."""
import json, os, subprocess, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools" / "r25-folk"))
sys.path.insert(0, str(ROOT / "tools" / "r25-arcane" / "src"))
LANE = {"beasts": "r25-beasts", "folk": "r25-folk", "arcane": "r25-arcane"}


def spec(lane, n):
    if lane == "beasts":
        import importlib.util
        src = (ROOT / "tools/r25-beasts/jobs.py").read_text(encoding="utf-8")
        g = {}; exec(src.split("HEROES")[0], g)
        sz, title, what = g["PIECES"][n]
        return {"url": f"art/r25/r25-beasts/{n}.svg", "sizeU": sz, "title": title, "sub": what, "px": 900}
    if lane == "folk":
        import jobs as fj
        return {"url": f"/art/r25/r25-folk/{n}.svg", "sizeU": fj.size(n), "title": n, "sub": "round 25, lane r25-folk", "px": 1000}
    from kit import PIECES
    import build  # noqa: registers PIECES
    if n.startswith("elementals/"):
        e, h = n.split("/")[1].split("-")
        HW = {"core": "head A, round 24's core", "drop": "head B, made of the element", "crest": "head C, core with a crest"}
        return {"url": f"art/r25/r25-arcane/{n}.svg", "sizeU": 124, "title": f"{e.capitalize()} elemental: {HW[h]}", "sub": "Elementals  (r25-arcane, round 25)"}
    fn, size, title, fam = PIECES[n]
    return {"url": f"art/r25/r25-arcane/{n}.svg", "sizeU": size, "title": title, "sub": f"{fam}  (r25-arcane, round 25)"}


def item(lane, tok):
    n, _, s = tok.partition(":")
    if n.startswith("@"):
        d = {"url": n, "label": n[1:], "liked": True}
    elif n.startswith("art/"):
        d = {"url": n, "label": pathlib.Path(n).stem}
    else:
        sp = spec(lane, n); d = {"url": sp["url"], "sizeU": sp["sizeU"], "label": n}
    if s:
        d["sizeU"] = float(s)
    return d


if __name__ == "__main__":
    lane, mode = sys.argv[1], sys.argv[2]
    if mode == "big":
        pre, names = sys.argv[3], sys.argv[4:]
        jobs = [{"out": f"{pre}{n.split('/')[-1]}.png", "fn": "big", "spec": spec(lane, n)} for n in names]
    else:
        out, title, toks = sys.argv[3], sys.argv[4], sys.argv[5:]
        jobs = [{"out": out, "fn": "side", "spec": {"title": title, "items": [item(lane, t) for t in toks]}}]
    jp = HERE / f"jobs-{lane}.json"
    jp.write_text(json.dumps(jobs, indent=1))
    env = dict(os.environ, FOE_PORT="9121")
    subprocess.run(["node", f"tools/{LANE[lane]}/shots.mjs", jp.relative_to(ROOT).as_posix()], cwd=ROOT, env=env, check=False)
