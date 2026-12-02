# Round 24 (lane video24): a picture of the video camera's path, before and after, from two
# tools/video24/stills.mjs --trace files: where a fixed point of the room sits on screen (across and up the frame) and
# the zoom, frame by frame. The old camera's small back-and-forth shows as wiggles; the new one's as smooth curves.
#   python tools/video24/campath.py before.json after.json out.png [--from 3]
import json, sys, math
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

a, b, out = sys.argv[1:4]
start = float(sys.argv[sys.argv.index('--from') + 1]) if '--from' in sys.argv else 3.0
def load(p):
    r = json.load(open(p))
    rows = [(i / 30, q) for i, q in enumerate(r) if i / 30 >= start and q['ph'] == 'fight']
    t = [x for x, _ in rows]
    return t, [q['m'][4] for _, q in rows], [q['m'][5] for _, q in rows], [math.hypot(q['m'][0], q['m'][1]) for _, q in rows]
A, B = load(a), load(b)
plt.rcParams.update({'font.size': 13, 'font.family': 'sans-serif'})
fig, ax = plt.subplots(3, 1, figsize=(12, 9), sharex=True, facecolor='#171B2E')
labels = ['across the frame (px)', 'up the frame (px)', 'zoom']
for k in range(3):
    x = ax[k]; x.set_facecolor('#1F2440')
    x.plot(A[0], A[k + 1], color='#FF6B5A', lw=1.6, label='before')
    x.plot(B[0], B[k + 1], color='#5FA8FF', lw=2.2, label='after')
    x.set_ylabel(labels[k], color='#F2E8D2'); x.tick_params(colors='#9BA2C0')
    for s in x.spines.values(): s.set_color('#3B4478')
    x.grid(color='#2E3560', lw=0.6)
ax[0].legend(facecolor='#171B2E', edgecolor='#3B4478', labelcolor='#F2E8D2', loc='upper right')
ax[2].set_xlabel('seconds into the film', color='#F2E8D2')
fig.suptitle('The camera, frame by frame: where the room sits on screen', color='#F2E8D2', fontsize=16)
fig.tight_layout(); fig.savefig(out, dpi=110, facecolor=fig.get_facecolor())
print(out)
