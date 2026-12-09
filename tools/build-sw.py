"""Rewrite the FILES list in sw.js from what's on disk, and optionally set VERSION.

python tools/build-sw.py [0.6.0]

Everything the game loads goes in: the page, manifest, icons, js/ (not the lab bench), css/, and every SVG under art/.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
sw = ROOT / "sw.js"
files = ["./", "index.html", "manifest.webmanifest"]
files += sorted(str(p.relative_to(ROOT)).replace("\\", "/") for p in (ROOT / "icons").glob("*.png"))
files += sorted(str(p.relative_to(ROOT)).replace("\\", "/") for p in (ROOT / "js").glob("*.js") if p.name not in ("lab.js", "zoo.js", "dresser.js"))  # (round 25, lead: the Zoo and Dresser pages are not part of the game)
files += sorted(str(p.relative_to(ROOT)).replace("\\", "/") for p in (ROOT / "css").glob("*.css"))
files += sorted(str(p.relative_to(ROOT)).replace("\\", "/") for p in (ROOT / "art").rglob("*.svg") if not p.relative_to(ROOT / "art").parts[0] in ("r24", "r25"))  # (round 25, lead: art/r24 and art/r25 are gear and art libraries the game does not load yet; ~4 MB the phone needn't cache)
files += sorted(str(p.relative_to(ROOT)).replace("\\", "/") for p in (ROOT / "sfx").glob("*.m4a"))  # (round 21, lane sound21: the recorded sounds, about 1.3 MB)

lines, line = [], "const FILES = ["
for f in files:
    item = f"'{f}', "
    if len(line) + len(item) > 118:
        lines.append(line.rstrip()); line = "  "
    line += item
lines.append(line.rstrip().rstrip(",") + "];")
s = sw.read_text(encoding="utf-8")
s = re.sub(r"const FILES = \[.*?\];", "\n".join(lines), s, count=1, flags=re.S)
if len(sys.argv) > 1:
    s = re.sub(r"const VERSION = '[^']*'", f"const VERSION = '{sys.argv[1]}'", s, count=1)
sw.write_text(s, encoding="utf-8")
print(len(files), "files")
