# Lane king22: a check sheet of frames from a watch folder, cropped round the king (for checking only; not a deliverable)
#   python tools/king22/sheet.py <folder> <out.jpg> f1 f2 ... [--crop x0,y0,x1,y1]
import sys, json
from PIL import Image
a = sys.argv[1:]; crop = None
if '--crop' in a: i = a.index('--crop'); crop = tuple(map(int, a[i + 1].split(','))); a = a[:i] + a[i + 2:]
d, out, fr = a[0], a[1], [int(x) for x in a[2:]]
ims = [Image.open(f'{d}/f{f:05d}.jpg') for f in fr]
if crop: ims = [i.crop(crop) for i in ims]
w, h = ims[0].size; cols = 3; rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (w * cols, h * rows))
for i, im in enumerate(ims): S.paste(im, ((i % cols) * w, (i // cols) * h))
S.save(out)
