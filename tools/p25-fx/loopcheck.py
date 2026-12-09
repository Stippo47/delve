# lane p25-fx: compare each film's first frame (T = 0) with the same frame drawn at T = LOOP (tools/p25-fx/loopcheck.mjs).
import os
from PIL import Image, ImageChops
A, B = 'docs/clips/p25-fx/fx', 'docs/clips/p25-fx/loopcheck'
for d in sorted(os.listdir(B)):
    if not d.endswith('.frames'): continue
    a = Image.open(os.path.join(A, d, 'f0000.png')).convert('RGB'); b = Image.open(os.path.join(B, d, 'f0000.png')).convert('RGB')
    diff = ImageChops.difference(a, b); bb = diff.getbbox(); n = sum(1 for p in diff.get_flattened_data() if max(p) > 24)
    print(f"{d.replace('.mp4.frames', ''):22s} {'SEAMLESS' if n == 0 else f'{n} pixels differ'}")
