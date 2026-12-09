# my own review sheets: item pictures shrunk into a grid (not for the deck)
import sys, os
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
cols, w = 5, 620
ims = [Image.open(f) for f in files]
h = int(ims[0].size[1] * w / ims[0].size[0])
M = Image.new('RGB', (cols * w, ((len(ims) + cols - 1) // cols) * h), 'white')
for i, im in enumerate(ims): M.paste(im.resize((w, int(im.size[1] * w / im.size[0]))), ((i % cols) * w, (i // cols) * h))
M.save(out)
