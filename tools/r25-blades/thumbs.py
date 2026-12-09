# Square thumbs for the deck: the held figure cut from each big picture (docs/clips/r25-blades/*.png -> thumbs/).
import os, glob
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'clips', 'r25-blades')
os.makedirs(os.path.join(D, 'thumbs'), exist_ok=True)
for p in glob.glob(os.path.join(D, '*.png')):
    n = os.path.basename(p)
    if n.startswith('arena'): continue
    im = Image.open(p); W, H = im.size; S = 760
    cx = 30 + S * 1.5 if W > 1400 else W / 2
    box = (int(cx - S / 2), 70, int(cx + S / 2), 70 + S)
    im.crop(box).resize((480, 480), Image.LANCZOS).save(os.path.join(D, 'thumbs', n))
print('thumbs done')
