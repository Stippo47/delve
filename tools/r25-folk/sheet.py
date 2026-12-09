"""Round 25 r25-folk: a working contact sheet of the large pictures (for the lane's own checking only, never sent).
python tools/r25-folk/sheet.py out.png a.png b.png ...  (each cropped to its large figure, laid in a row of up to 4)"""
import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert("RGB") for f in files]
ims = [im.crop((60, 70, im.width - 60, int(im.height * 0.74))) for im in ims]
w = 640
ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
cols = min(4, len(ims)); rows = (len(ims) + cols - 1) // cols
H = max(im.height for im in ims)
sheet = Image.new("RGB", (cols * w, rows * H), (237, 230, 216))
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * w, (i // cols) * H))
sheet.save(out)
