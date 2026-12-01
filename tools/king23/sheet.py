# Lane king23: a check sheet of frames from a watch folder, cropped (for checking only; not a deliverable)
#   python tools/king23/sheet.py <folder> <out.jpg> f1 f2 ... [--crop x0,y0,x1,y1] [--cols 3] [--w 520]
import sys
from PIL import Image
a = sys.argv[1:]; crop = None; cols = 3; W = 520
def take(k):
    global a
    if k in a: i = a.index(k); v = a[i + 1]; a = a[:i] + a[i + 2:]; return v
c = take('--crop'); crop = tuple(map(int, c.split(','))) if c else None
cols = int(take('--cols') or 3); W = int(take('--w') or 520)
d, out, fr = a[0], a[1], [int(x) for x in a[2:]]
ims = [Image.open(f'{d}/f{f:05d}.jpg') for f in fr]
if crop: ims = [i.crop(crop) for i in ims]
ims = [i.resize((W, int(i.size[1] * W / i.size[0]))) for i in ims]
w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (w * cols, h * rows))
for i, im in enumerate(ims): S.paste(im, ((i % cols) * w, (i // cols) * h))
S.save(out)
