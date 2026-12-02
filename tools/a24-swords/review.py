# lane a24-swords: a review sheet for my own checking only (not a board): the board pictures shrunk into a grid.
#   python tools/a24-swords/review.py <out.png> <glob> [cols]
import sys, glob
from PIL import Image
out, pat = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
files = sorted(glob.glob(pat))
W = 520
ims = []
for f in files:
    im = Image.open(f).convert('RGB'); k = W / im.width; ims.append(im.resize((W, int(im.height * k))))
H = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (W * cols, H * rows), (255, 255, 255))
for n, im in enumerate(ims): sheet.paste(im, ((n % cols) * W, (n // cols) * H))
sheet.save(out); print(len(ims), 'in', out)
