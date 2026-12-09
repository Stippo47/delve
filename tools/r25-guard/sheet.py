# Round 25 lane r25-guard: a contact sheet of boards, for my own checking only (never a board for the designer).
#   python tools/r25-guard/sheet.py out.png cols width file...
# Each tile: the board scaled to `width`, its file name under it.
import sys, os
from PIL import Image, ImageDraw
out, cols, width = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
files = sys.argv[4:]
tiles = []
for f in files:
    im = Image.open(f).convert('RGB'); k = width / im.width
    tiles.append((im.resize((width, int(im.height * k)), Image.LANCZOS), os.path.basename(f)))
th = max(t.height for t, _ in tiles) + 18
rows = (len(tiles) + cols - 1) // cols
sheet = Image.new('RGB', (cols * width, rows * th), '#EDE6D8'); d = ImageDraw.Draw(sheet)
for i, (t, name) in enumerate(tiles):
    x, y = (i % cols) * width, (i // cols) * th
    sheet.paste(t, (x, y)); d.text((x + 6, y + t.height + 2), name, fill='#2B2230')
sheet.save(out)
