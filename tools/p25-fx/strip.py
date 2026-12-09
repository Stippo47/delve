# lane p25-fx: frame strips of a film's kept frames, to watch the motion frame by frame.
#   python tools/p25-fx/strip.py <frames dir> <out prefix> [every] [n]
# <prefix>-close.png: the close-up row (both figures) of every <every>th frame, n frames, half size, two columns.
# <prefix>-game.png: the game-size panel (iPhone 11 pixels, 1:1), every <every>th frame, n frames, two columns.
# <prefix>-seam.png: the last two frames and the first two side by side (the loop's seam: they must run on smoothly).
import sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; every = int(sys.argv[3]) if len(sys.argv) > 3 else 6; n = int(sys.argv[4]) if len(sys.argv) > 4 else 8
allf = sorted(f for f in os.listdir(d) if f.endswith('.png'))
fr = allf[::every][:n]
def grid(tiles, cols=2, bg=(237, 230, 216), labels=None):
    w, h = tiles[0].size; rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (w * cols + 6 * (cols - 1), h * rows + 6 * (rows - 1)), bg); dr = ImageDraw.Draw(sheet)
    for i, t in enumerate(tiles):
        x, y = (i % cols) * (w + 6), (i // cols) * (h + 6); sheet.paste(t, (x, y))
        if labels: dr.text((x + 6, y + 4), labels[i], fill=(200, 40, 90))
    return sheet
ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in fr]
W = ims[0].width
labels = [f.replace('.png', '') for f in fr]
grid([im.crop((0, 52, W, 382)).resize((W // 2, 165)) for im in ims], labels=labels).save(out + '-close.png')
grid([im.crop((0, 728, W, im.height - 16)) for im in ims], labels=labels).save(out + '-game.png')
seam = [allf[-2], allf[-1], allf[0], allf[1]]
grid([Image.open(os.path.join(d, f)).convert('RGB').crop((0, 52, W, 382)).resize((W // 2, 165)) for f in seam], cols=4, labels=seam).save(out + '-seam.png')
