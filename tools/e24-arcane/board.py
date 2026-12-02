"""Write tools/e24-arcane/board.json: one side-by-side board of pieces beside liked foes (for my critique).
python tools/e24-arcane/board.py <out-name> <liked kinds comma> <piece> [piece ...]"""
import json, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent / "src"))
import build
from kit import PIECES
out, liked, names = sys.argv[1], [k for k in sys.argv[2].split(",") if k], sys.argv[3:]
items = [{"url": "@" + k, "label": k + " (liked)", "liked": True} for k in liked]
items += [{"url": f"art/r24/e24-arcane/{n}.svg", "sizeU": PIECES[n][1], "label": PIECES[n][2]} for n in names]
spec = {"title": out, "big": 2.4 if len(items) > 5 else 3, "items": items}
pathlib.Path(__file__).with_name("board.json").write_text(json.dumps([{"out": f"docs/clips/e24-arcane/boards/{out}.png", "fn": "side", "spec": spec}]))
