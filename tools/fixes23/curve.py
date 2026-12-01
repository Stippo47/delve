# Round 23 (lane fixes23): the hurt darkness, old (round 21/22: a straight line, 10 steps, to 65%) against new (round 23:
# an exponential decay curve, steps of darkness, to 33%; js/clarity.js darkOf). python tools/fixes23/curve.py <out.png>
import sys, math
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
OLD_MAX, NEW_MAX, TAU, STEPS = 0.65, 0.33, 0.1, 10
EDGE = math.exp(-1 / TAU)
def old(h): s = math.floor((1 - h) * STEPS + 0.5); return s / STEPS * OLD_MAX
def new_smooth(h): return NEW_MAX * max(0, (math.exp(-h / TAU) - EDGE) / (1 - EDGE))
def new(h): s = math.floor(new_smooth(h) / NEW_MAX * STEPS + 0.5); return s / STEPS * NEW_MAX
hs = [i / 1000 for i in range(1001)]
fig, ax = plt.subplots(figsize=(8, 5), dpi=150)
ax.step([h * 100 for h in hs], [old(h) * 100 for h in hs], color='#9A8F86', lw=2, label='before: straight line to 65%', where='mid')
ax.plot([h * 100 for h in hs], [new_smooth(h) * 100 for h in hs], color='#C8553D', lw=1, ls='--', label='after: the curve')
ax.step([h * 100 for h in hs], [new(h) * 100 for h in hs], color='#C8553D', lw=2.4, label='after: as drawn (10 cached steps), to 33%', where='mid')
ax.axvline(25, color='#bbb', lw=1, ls=':'); ax.text(25.5, 60, '25% health', color='#888', fontsize=9)
ax.set_xlim(100, 0); ax.set_ylim(0, 70); ax.set_xlabel('health left (%)'); ax.set_ylabel('how much darker (%)')
ax.set_title('Hurt darkness: before and after'); ax.legend(loc='upper left', frameon=False); ax.grid(alpha=0.25)
for side in ('top', 'right'): ax.spines[side].set_visible(False)
fig.tight_layout(); fig.savefig(sys.argv[1])
for h in (1, .75, .5, .3, .25, .2, .15, .1, .05, 0): print(f'{int(h*100):3d}% health: before {old(h)*100:4.1f}%  after {new(h)*100:4.1f}% (curve {new_smooth(h)*100:4.1f}%)')
