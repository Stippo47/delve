"""Lane p25-foes: before | after boards (both pictures already drawn by the game renderer through each lane's tools).
python tools/p25-foes/pair.py -> docs/clips/p25-foes/<name>-before-after.png"""
import pathlib
from PIL import Image, ImageDraw, ImageFont
ROOT = pathlib.Path(__file__).resolve().parents[2]
C = ROOT / "docs" / "clips"
PIECES = {"war-bear": "r25-beasts", "owlbear": "r25-beasts", "stag": "r25-beasts", "scarab": "r25-beasts", "centipede": "r25-beasts",
          "zombie-bloated": "r25-folk", "bone-golem": "r25-folk", "wraith": "r25-folk", "goblin-pothelm": "r25-folk", "kobold": "r25-folk",
          "bramble-brute": "r25-arcane", "storm-elemental": "r25-arcane", "storm-drop": "r25-arcane/elementals"}
font = ImageFont.truetype("segoeuib.ttf", 34)
for n, lane in PIECES.items():
    a, b = Image.open(C / "p25-foes" / "before" / f"{n}.png").convert("RGB"), Image.open(C / lane / f"{n}.png").convert("RGB")
    h = max(a.height, b.height)
    out = Image.new("RGB", (a.width + b.width + 30, h + 60), "#EDE6D8")
    out.paste(a, (0, 60)); out.paste(b, (a.width + 30, 60))
    d = ImageDraw.Draw(out)
    d.text((30, 12), "BEFORE", fill="#8A4040", font=font); d.text((a.width + 60, 12), "AFTER (polished)", fill="#2E6A3A", font=font)
    d.rectangle([a.width + 10, 60, a.width + 20, h + 60], fill="#2B2230")
    out.save(C / "p25-foes" / f"{n}-before-after.png")
    print(n)
