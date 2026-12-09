# a strip of close-up crops from a film's kept frames, to watch the motion frame by frame: strip.py <frames dir> <out.png> [every] [n] [cols]
import sys, os
from PIL import Image
d, out = sys.argv[1], sys.argv[2]; every = int(sys.argv[3]) if len(sys.argv) > 3 else 4; n = int(sys.argv[4]) if len(sys.argv) > 4 else 8
fr = sorted(f for f in os.listdir(d) if f.endswith('.png'))[::every][:n]
ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in fr]
W, H = ims[0].size; ch = 52 + 330
crops = [im.crop((0, 52, W, ch)) for im in ims]
cw = crops[0].width
sheet = Image.new('RGB', (cw, (ch - 52) * len(crops)), (237, 230, 216))
for i, c in enumerate(crops): sheet.paste(c, (0, i * (ch - 52)))
sheet = sheet.resize((cw // 2, sheet.height // 2))
sheet.save(out)
