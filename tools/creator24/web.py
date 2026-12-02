# Round 24, lane creator24: the behaviour web pictures (docs/creator24.md section 1).
#   circle   the six-drive circle with today's heroes as landmarks
#   options  triangle, 3D, two axes, circle: where the Cleric lands next to the Knight in each
#   drift    one peasant's path round the circle (your ranger -> rogue example)
#   loot     who takes what after a room: want = fit x how much better
# python tools/creator24/web.py   then   node tools/creator24/png.mjs
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import *

def circle_base(o, cx, cy, R, fs=1.0, labels=True, titles=True, rim_sub=True, fade=1.0):
    # sectors
    for k, lab, a, col, role, plain, does in DRIVES:
        x0, y0 = polar(cx, cy, R, a - 30); x1, y1 = polar(cx, cy, R, a + 30)
        o.append(f'<path d="M{cx},{cy} L{x0:.1f},{y0:.1f} A{R},{R} 0 0 1 {x1:.1f},{y1:.1f} Z" fill="{col}" opacity="{0.2 * fade:.2f}"/>')
    for k, lab, a, col, role, plain, does in DRIVES:
        x0, y0 = polar(cx, cy, R, a - 30)
        o.append(f'<line x1="{cx}" y1="{cy}" x2="{x0:.0f}" y2="{y0:.0f}" stroke="{LINE}" stroke-width="2"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="#5A6680" stroke-width="4"/>')
    for f, dash in ((0.36, '10 8'), (0.66, '10 8')):
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{R * f:.0f}" fill="none" stroke="#56607A" stroke-width="2.5" stroke-dasharray="{dash}"/>')
    if labels:
        for k, lab, a, col, role, plain, does in DRIVES:
            x, y = polar(cx, cy, R + 58 * fs, a)
            text(o, x, y + 14 * fs, lab.upper(), 46 * fs, col, 'middle', 800)
            if rim_sub:
                text(o, x, y + 44 * fs, does, 19 * fs, DIM, 'middle')
    if titles:
        for k, lab, a, col, role, plain, does in DRIVES:
            x, y = polar(cx, cy, R * 0.25, a)
            pill(o, x, y, tw(plain, 24 * fs), 40 * fs, col, plain, 24 * fs)
        pill(o, cx, cy, tw('Peasant', 26 * fs), 44 * fs, '#C9B48A', 'Peasant', 26 * fs)

def hero_r(R, c):
    return R * (0.35 + 0.6 * c * c)

def drive_label_boxes(cx, cy, R, fs=1.0):
    out = []
    for k, lab, a, col, role, plain, does in DRIVES:
        x, y = polar(cx, cy, R + 58 * fs, a)
        out.append({'x': x, 'y': y + 18 * fs, 'ax': x, 'ay': y, 'w': max(tw(lab, 46 * fs), tw(does, 19 * fs)), 'h': 80 * fs, 'fix': True})
    return out

def hero_spots(cx, cy, R):
    out = []; seen = {}
    for name, w, school in HEROES:
        a, c = drive_vec(w)
        key = (round(a), round(c, 2)); n = seen.get(key, 0); seen[key] = n + 1
        a += (-7, 7, 0)[n] if n or any(drive_vec(h[1]) == drive_vec(w) and h[0] != name for h in HEROES) else 0
        x, y = polar(cx, cy, hero_r(R, c), a)
        out.append((name, x, y, a, school))
    return out

# ------------------------------------------------------------------ circle
def draw_circle():
    W, H, cx, cy, R = 2000, 2100, 1000, 1000, 680
    o = svg_open(W, H)
    title(o, 'The behaviour web: a circle of six', [
        'Direction: what a unit likes to do. Distance out: how set in it. It moves as the unit fights, loots and learns.',
        'The six directions are the six roles the game already gives heroes (tank, melee, ranged, skirmish, caster, support).'])
    circle_base(o, cx, cy, R)
    spots = hero_spots(cx, cy, R)
    boxes = []
    for name, x, y, a, school in spots:
        f = 19
        boxes.append({'x': x, 'y': y - 22, 'ax': x, 'ay': y - 22, 'w': tw(name, f) - 6, 'h': 28, 'name': name, 'dx': x, 'dy': y, 'school': school})
    # the dots themselves are fixed obstacles so labels don't sit on them
    obst = [{'x': x, 'y': y, 'ax': x, 'ay': y, 'w': 24, 'h': 24, 'fix': True} for _, x, y, _, _ in spots]
    obst += [{'x': polar(cx, cy, R * 0.25, d[2])[0], 'y': polar(cx, cy, R * 0.25, d[2])[1], 'ax': 0, 'ay': 0,
              'w': tw(d[5], 24), 'h': 40, 'fix': True} for d in DRIVES]
    obst.append({'x': cx, 'y': cy, 'ax': cx, 'ay': cy, 'w': 130, 'h': 44, 'fix': True})
    obst += drive_label_boxes(cx, cy, R)
    relax(boxes + obst, iters=6000, pad=5, pull=0.008)
    for b in boxes:
        if math.hypot(b['x'] - b['dx'], b['y'] - b['dy']) > 30:
            o.append(f'<line x1="{b["dx"]:.0f}" y1="{b["dy"]:.0f}" x2="{b["x"]:.0f}" y2="{b["y"]:.0f}" stroke="#8792AA" stroke-width="1.5" opacity="0.8"/>')
    for b in boxes:
        o.append(f'<rect x="{b["x"] - b["w"] / 2:.0f}" y="{b["y"] - 14:.0f}" width="{b["w"]:.0f}" height="28" rx="8" fill="#141824" opacity="0.82"/>')
        text(o, b['x'], b['y'] + 6.5, b['name'], 19, INK, 'middle', 600)
    for b in boxes:   # dots over the labels, so none hides
        col = SCHOOL_COL.get(b['school'], '#C8CDD8') if b['school'] else '#C8CDD8'
        o.append(f'<circle cx="{b["dx"]:.0f}" cy="{b["dy"]:.0f}" r="8" fill="{col}" stroke="{DARK}" stroke-width="2.5"/>')
    # ring notes
    text(o, 28, H - 214, 'Dashed rings: inside the first, plain (named by the first weapon); inside the second, set (named by main weapon or school); out to the rim, honed.', 22, DIM)
    # legend
    y0 = H - 150
    text(o, 28, y0, 'Dots: today\'s heroes as landmarks, placed by their game role plus what their skills lean to (my read). Colour: their school.', 22, DIM)
    xs = 28; y1 = y0 + 44
    for s, c in list(SCHOOL_COL.items()) + [('no school', '#C8CDD8')]:
        o.append(f'<circle cx="{xs + 9}" cy="{y1 - 7}" r="9" fill="{c}" stroke="{DARK}" stroke-width="2"/>')
        text(o, xs + 24, y1, s, 20, INK); xs += tw(s, 20) + 30
        if xs > W - 160: xs = 28; y1 += 34
    text(o, 28, H - 30, 'No lines: nothing leads to a hero. A unit passes near a landmark and gets offered things like its kit; it never takes its name.', 22, DIM)
    save('circle', o)

# ------------------------------------------------------------------ options
def mini_frame(o, x, y, w, h, head, verdict, good):
    o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="{PANEL}" stroke="{"#7FD08A" if good else "#56607A"}" stroke-width="{4 if good else 2}"/>')
    text(o, x + 24, y + 46, head, 30, INK, weight=700)
    for i, line in enumerate(verdict):
        text(o, x + 24, y + h - 64 + i * 30, line, 21, DIM)

def dot_lab(o, x, y, lab, col, below=False, fs=21):
    o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="10" fill="{col}" stroke="{DARK}" stroke-width="3"/>')
    text(o, x, y + (32 if below else -18), lab, fs, INK, 'middle', 700)

def draw_options():
    W, H = 1800, 1560
    o = svg_open(W, H)
    title(o, 'Triangle, 3D, two axes, or a circle?', [
        'You: "Cleric so close to knight. Maybe the triangle categories are wrong." and "Circle?"',
        'Each sketch puts the Knight, the Cleric, the Paladin and the Rogue where that shape would.'])
    PW, PH = 860, 640
    pos = [(30, 160), (910, 160), (30, 830), (910, 830)]
    # A. triangle (the second pass)
    x, y = pos[0]
    mini_frame(o, x, y, PW, PH, 'A. The triangle (second pass)', [
        'Healing has no corner, so the Cleric is squeezed in as', '"part knight, part mage". The categories mix two questions.'], False)
    cx, cy, Rt = x + PW / 2, y + 340, 220
    pts = [polar(cx, cy, Rt, a) for a in (0, 120, 240)]
    o.append('<polygon points="' + ' '.join(f'{a:.0f},{b:.0f}' for a, b in pts) + f'" fill="#2C3449" stroke="#5A6680" stroke-width="3"/>')
    for (px, py), lab, col in zip(pts, ('KNIGHT', 'MAGE', 'ROGUE'), ('#C9643F', '#4F86C6', '#4FA36B')):
        text(o, px + (0 if lab == 'KNIGHT' else (60 if lab == 'MAGE' else -60)), py + (-14 if lab == 'KNIGHT' else 34), lab, 28, col, 'middle', 800)
    k = polar(cx, cy, Rt * 0.6, 0); c = polar(cx, cy, Rt * 0.55, 42); p = polar(cx, cy, Rt * 0.65, 18); r = polar(cx, cy, Rt * 0.55, 240)
    o.append(f'<line x1="{k[0]:.0f}" y1="{k[1]:.0f}" x2="{c[0]:.0f}" y2="{c[1]:.0f}" stroke="#F06A5A" stroke-width="4" stroke-dasharray="8 6"/>')
    dot_lab(o, *k, 'Knight', '#C8CDD8'); dot_lab(o, *c, 'Cleric', SCHOOL_COL['Radiant'], True); dot_lab(o, p[0] + 52, p[1] - 4, 'Paladin', SCHOOL_COL['Radiant']); dot_lab(o, *r, 'Rogue', '#C8CDD8')
    text(o, c[0] + 110, c[1] + 6, 'too close', 22, '#F06A5A', 'middle', 700)
    # B. 3D
    x, y = pos[1]
    mini_frame(o, x, y, PW, PH, 'B. 3D: knight, rogue, mage as axes', [
        'Same three categories, so the same problem; seen straight on', 'it is the triangle, turned it piles near and far over each other.'], False)
    ox, oy = x + PW / 2 - 40, y + 420
    ax = {'KNIGHT': (0, -250, '#C9643F'), 'MAGE': (230, 110, '#4F86C6'), 'ROGUE': (-230, 110, '#4FA36B')}
    for lab, (dx, dy, col) in ax.items():
        o.append(f'<line x1="{ox}" y1="{oy}" x2="{ox + dx}" y2="{oy + dy}" stroke="{col}" stroke-width="5"/>')
        text(o, ox + dx * 1.12, oy + dy * 1.12 + 8, lab, 26, col, 'middle', 800)
    for g in (0.33, 0.66):
        o.append(f'<polygon points="{ox},{oy - 250 * g} {ox + 230 * g},{oy + 110 * g} {ox - 230 * g},{oy + 110 * g}" fill="none" stroke="#56607A" stroke-width="2" stroke-dasharray="6 6"/>')
    dot_lab(o, ox + 40, oy - 170, 'Knight', '#C8CDD8'); dot_lab(o, ox + 100, oy - 100, 'Cleric', SCHOOL_COL['Radiant']); dot_lab(o, ox - 150, oy + 60, 'Rogue', '#C8CDD8')
    # C. two axes
    x, y = pos[2]
    mini_frame(o, x, y, PW, PH, 'C. Two axes: close or far, steel or spell', [
        'Easy to measure, but the Knight and the Rogue land on the', 'same spot: both fight close with steel. Not enough.'], False)
    gx, gy, G = x + PW / 2, y + 310, 180
    o.append(f'<line x1="{gx - G}" y1="{gy}" x2="{gx + G}" y2="{gy}" stroke="#8792AA" stroke-width="3"/>')
    o.append(f'<line x1="{gx}" y1="{gy - G}" x2="{gx}" y2="{gy + G}" stroke="#8792AA" stroke-width="3"/>')
    text(o, gx - G - 8, gy + 8, 'steel', 24, DIM, 'end', 700); text(o, gx + G + 8, gy + 8, 'spell', 24, DIM, 'start', 700)
    text(o, gx, gy - G - 12, 'close', 24, DIM, 'middle', 700); text(o, gx, gy + G + 30, 'far', 24, DIM, 'middle', 700)
    dot_lab(o, gx - 120, gy - 110, 'Knight + Rogue', '#F06A5A')
    dot_lab(o, gx + 60, gy - 110, 'Paladin', SCHOOL_COL['Radiant']); dot_lab(o, gx + 120, gy - 50, 'Cleric', SCHOOL_COL['Radiant'])
    dot_lab(o, gx - 120, gy + 110, 'Archer', '#C8CDD8', True); dot_lab(o, gx + 130, gy + 100, 'Mage', '#C8CDD8', True)
    # D. circle
    x, y = pos[3]
    mini_frame(o, x, y, PW, PH, 'D. A circle of six (my pick)', [
        'Healing gets its own direction. The Knight\'s neighbour is the Paladin,', 'half guard, half healer; the Cleric sits in Mend, leaning to Cast.'], True)
    ccx, ccy, CR = x + PW / 2, y + 330, 165
    circle_base(o, ccx, ccy, CR, fs=0.6, labels=True, titles=False, rim_sub=False)
    for name in ('Tower', 'Paladin', 'Cleric', 'Twinfang'):
        nm, w, sch = next(h for h in HEROES if h[0] == name)
        a, c = drive_vec(w); px, py = polar(ccx, ccy, hero_r(CR, c), a)
        lab = {'Tower': 'Knight (Tower)', 'Twinfang': 'Rogue (Twinfang)'}.get(name, name)
        col = SCHOOL_COL.get(sch, '#C8CDD8') if sch else '#C8CDD8'
        o.append(f'<circle cx="{px:.0f}" cy="{py:.0f}" r="9" fill="{col}" stroke="{DARK}" stroke-width="3"/>')
        lx = px + (16 if name == 'Tower' else -16)
        if name == 'Twinfang': text(o, px, py - 18, lab, 20, INK, 'middle', 700)
        else: text(o, lx, py + 7, lab, 20, INK, 'start' if name == 'Tower' else 'end', 700)
    save('options', o)

# ------------------------------------------------------------------ drift
DRIFT = [  # level, angle, commitment (0..1 of R), label, note side
    (0, None, 0.0, 'Peasant', ''),
    (1, 120, 0.30, 'L1 picks up a slingshot', 'Hunter'),
    (3, 122, 0.48, 'L3 crude bow, hood', 'Hunter'),
    (5, 126, 0.62, 'L5 good bow; skips the iron sword', 'Archer'),
    (7, 148, 0.58, 'L7 takes a fine dagger', 'Archer-Thief'),
    (9, 160, 0.66, 'L9 learns Smoke Bomb', 'Thief-Archer'),
    (12, 178, 0.80, 'L12 twin daggers, cloak', 'Rogue'),
]
FORKS = [  # where it might go next: towards a landmark
    ('Jester', 'full rogue: near the Jester'),
    ('Witch', 'or a hex touch: towards the Witch'),
]

def draw_drift():
    W, H, cx, cy, R = 1800, 1900, 900, 930, 650
    o = svg_open(W, H)
    title(o, 'One peasant\'s drift: your ranger-to-rogue example', [
        'Wren is born leaning Hunt (and restless). Every dot is where she stands after that level; the name follows the spot.',
        'Nobody chose "rogue" for her: a good dagger she could use, then the skills it opened, moved her.'])
    circle_base(o, cx, cy, R, titles=False, fade=0.8)
    for name, x, y, a, school in hero_spots(cx, cy, R):
        o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6" fill="#8792AA" opacity="0.55"/>')
    spots = {n: (x, y) for n, x, y, a, sc in hero_spots(cx, cy, R)}
    for name in ('Ninja', 'Jester', 'Witch', 'Twinfang'):
        x, y = spots[name]
        text(o, x + 12, y + 6, name, 19, '#AEB6C8', 'start', italic=True)
    pts = []
    for lv, a, c, lab, nm in DRIFT:
        pts.append((cx, cy) if a is None else polar(cx, cy, R * c, a))
    path = 'M' + ' L'.join(f'{x:.0f},{y:.0f}' for x, y in pts)
    o.append(f'<path d="{path}" fill="none" stroke="{YOURS}" stroke-width="6" stroke-linejoin="round"/>')
    for hn, lab in FORKS:
        x, y = spots[hn]
        o.append(f'<line x1="{pts[-1][0]:.0f}" y1="{pts[-1][1]:.0f}" x2="{x:.0f}" y2="{y:.0f}" stroke="{YOURS}" stroke-width="4" stroke-dasharray="10 8"/>')
        o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="9" fill="none" stroke="{YOURS}" stroke-width="3"/>')
        text(o, x - 16, y + (60 if hn == 'Witch' else 34), lab, 21, YOURS, 'end', 600)
    offs = {0: (0, 50, 'middle'), 1: (22, -14, 'start'), 3: (24, 0, 'start'), 5: (24, 8, 'start'), 7: (24, 26, 'start'), 9: (-24, -30, 'end'), 12: (26, 6, 'start')}
    for (lv, a, c, lab, nm), (x, y) in zip(DRIFT, pts):
        o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="12" fill="{YOURS}" stroke="{DARK}" stroke-width="3"/>')
        dx, dy, anc = offs[lv]
        if lv == 0:
            pill(o, x, y + 2, 150, 44, '#C9B48A', 'Peasant', 26); continue
        text(o, x + dx, y + dy, lab, 22, INK, anc, 700)
        text(o, x + dx, y + dy + 28, '= ' + nm, 22, YOURS, anc, 700)
    y0 = H - 130
    text(o, 28, y0, 'Why the dagger and not the sword: a dagger is a Trick weapon, Trick is next to Hunt, and Wren already had Roll (a Trick skill).', 22, DIM)
    text(o, 28, y0 + 36, 'The iron sword was better than anything she held, but it pulls to Strike, two steps away: Bram the Brawler took it.', 22, DIM)
    text(o, 28, y0 + 72, 'A split title (Archer-Thief) shows while the second direction is at least half the first. The stronger one is named first.', 22, DIM)
    save('drift', o)

# ------------------------------------------------------------------ loot
UNITS = [('Wren', 'Hunter (lvl 6)', 'H', 'leans Hunt, has Roll'), ('Bram', 'Brawler (lvl 6)', 'S', 'leans Strike, club'),
         ('Ash', 'Apprentice (lvl 6)', 'C', 'leans Cast, amber wand')]
DROPS = [  # item, drives it pulls to, [ (fit, better) per unit ], note
    ('Iron sword', 'Strike, Guard', [(0.15, 0.9), (0.85, 0.8), (0.05, 0.9)]),
    ('Fine dagger', 'Trick, Strike', [(0.6, 0.8), (0.45, 0.3), (0.2, 0.7)]),
    ('Quartz wand', 'Cast', [(0.05, 0.7), (0.0, 0.7), (0.95, 0.6)]),
    ('Good bow', 'Hunt', [(0.95, 0.15), (0.1, 0.8), (0.15, 0.8)]),
]

def draw_loot():
    W, H = 1800, 1400
    o = svg_open(W, H)
    title(o, 'After a room: who takes what', [
        'Each unit scores each drop: want = fit (does it match how I fight?) x better (is it an upgrade for me?).',
        'Highest want takes it; anyone under the line leaves it on the floor. Ties: the unit with less gear picks first.'])
    x0, y0, cw, rh = 360, 230, 440, 235
    for j, (nm, title_, d, note) in enumerate(UNITS):
        x = x0 + j * cw
        pill(o, x + cw / 2 - 20, y0, tw(nm + ', ' + title_, 26), 50, DRIVE[d][3], nm + ', ' + title_, 26)
        text(o, x + cw / 2 - 20, y0 + 52, note, 20, DIM, 'middle')
    LINE_AT = 0.25
    for i, (item, pulls, cells) in enumerate(DROPS):
        y = y0 + 120 + i * rh
        o.append(f'<rect x="20" y="{y - 20}" width="{W - 40}" height="{rh - 20}" rx="16" fill="{PANEL}"/>')
        text(o, 44, y + 40, item, 30, INK, weight=700)
        text(o, 44, y + 76, 'pulls to ' + pulls, 21, DIM)
        wants = [f * b for f, b in cells]
        best = max(range(3), key=lambda k: wants[k])
        for j, (f, b) in enumerate(cells):
            x = x0 + j * cw
            wnt = f * b
            text(o, x, y + 18, f'fit {f:.2f}  x  better {b:.2f}', 20, DIM)
            bw = 360
            o.append(f'<rect x="{x}" y="{y + 34}" width="{bw}" height="34" rx="6" fill="#1A1F2C" stroke="#56607A" stroke-width="2"/>')
            col = '#7FD08A' if j == best and wnt >= LINE_AT else ('#8792AA' if wnt >= LINE_AT else '#5A6178')
            o.append(f'<rect x="{x}" y="{y + 34}" width="{bw * wnt:.0f}" height="34" rx="6" fill="{col}"/>')
            o.append(f'<line x1="{x + bw * LINE_AT:.0f}" y1="{y + 28}" x2="{x + bw * LINE_AT:.0f}" y2="{y + 74}" stroke="#F06A5A" stroke-width="3"/>')
            text(o, x + bw + 12, y + 60, f'{wnt:.2f}', 22, INK, weight=700)
            if j == best and wnt >= LINE_AT:
                text(o, x, y + 108, 'takes it', 24, '#7FD08A', weight=800)
        notes = {
            0: 'Wren and Ash ignore it, though it beats their gear: it does not fit how they fight.',
            1: 'Wren\'s Roll and hood overlap the Trick side, so a good dagger fits her better than Bram.',
            2: 'Only Ash wants it; nobody else would carry a wand.',
            3: 'Wren already has a good bow (better 0.15): she leaves it. Nobody else wants it. Stays on the floor.',
        }[i]
        text(o, 44, y + 150, notes, 21, DIM)
    text(o, 28, H - 40, "Red line: the least want worth picking up (0.25). Fit: how close the item's pull is to where the unit stands, plus skills it opens that it knows.", 20, DIM)
    save('loot', o)

if __name__ == '__main__':
    draw_circle(); draw_options(); draw_drift(); draw_loot()
