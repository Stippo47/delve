"""Round 25 art lane r25-arcane: my own contact sheet for checking many big pictures at once (not for the designer),
and the square thumbnails the deck's board tiles use (the piece's large view, cropped square).

    python tools/r25-arcane/sheet.py sheet <out.png> <png> [png ...]
    python tools/r25-arcane/sheet.py thumbs <png> [png ...]        # -> docs/clips/r25-arcane/thumbs/<name>.png"""
import sys, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
CLIPS = ROOT / "docs" / "clips" / "r25-arcane"


def big_box(im):
    """The large view's square: the picture's width-wise middle, from below the title to above the game-size rows."""
    W, H = im.size
    top, s = 80, min(W - 60, int(H * 0.56))
    return ((W - s) // 2, top, (W - s) // 2 + s, top + s)


if __name__ == "__main__":
    mode, args = sys.argv[1], sys.argv[2:]
    if mode == "sheet":
        out, files = args[0], args[1:]
        ims = [Image.open(f).convert("RGB") for f in files]
        tw = 700
        ims = [im.resize((tw, int(im.height * tw / im.width))) for im in ims]
        cols = 4
        rows = (len(ims) + cols - 1) // cols
        th = max(im.height for im in ims)
        sheet = Image.new("RGB", (tw * cols, th * rows), "white")
        for i, im in enumerate(ims):
            sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
        sheet.save(out)
    else:
        (CLIPS / "thumbs").mkdir(parents=True, exist_ok=True)
        for f in args:
            im = Image.open(f).convert("RGB")
            im.crop(big_box(im)).resize((600, 600)).save(CLIPS / "thumbs" / pathlib.Path(f).name)
