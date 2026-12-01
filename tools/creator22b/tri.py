# Round 22, lane creator22b: draws the role triangle (overview, three side close-ups, a 3D comparison) into
# docs/creator22b/*.svg. A plan picture only.   python tools/creator22b/tri.py   then   node tools/creator22b/png.mjs
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from roster import BASE, BRANCH, LEAF, UNIQUE, ROLES

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'creator22b')
BG, INK, DIM, LINE = '#1E2433', '#E9ECF2', '#AEB6C8', '#3A4358'
FONT = 'Segoe UI, Helvetica, Arial, sans-serif'
CORNER = {0: (201, 100, 63), 120: (79, 134, 198), 240: (79, 163, 107)}   # knight red, mage blue, rogue green
SCHOOL_COL = {'Radiant': '#F2CF52', 'Elemental': '#F0803C', 'Dark': '#7FD08A', 'Occult': '#D0507A', 'Spirit': '#5FC9C0',
              'Illusion': '#C58AF0', 'Song': '#F29AC8', 'Mind': '#8AB8F8'}
RING = [0, 0.33, 0.64, 0.92]

def mix_col(a):
    """colour of a role from its angle: a blend of the two corners it lies between"""
    a %= 360
    for c0 in (0, 120, 240):
        c1 = (c0 + 120) % 360
        d = (a - c0) % 360
        if d <= 120:
            t = d / 120; A, B = CORNER[c0], CORNER[c1]
            return '#%02X%02X%02X' % tuple(round(A[i] * (1 - t) + B[i] * t) for i in range(3))

def edge_r(a, R):
    """distance from the centre to the triangle's edge (circumradius R) along angle a (clockwise from up)"""
    phi = min(abs(((a - n) + 180) % 360 - 180) for n in (60, 180, 300))
    return (R / 2) / math.cos(math.radians(phi))

def tri_pos(a, ring, R, cx, cy):
    r = edge_r(a, R) * RING[ring]; t = math.radians(a)
    return cx + r * math.sin(t), cy - r * math.cos(t)

def tw(s, fs): return len(s) * fs * 0.56 + fs * 0.9

def relax(boxes, fixed, iters=600, pad=6):
    """push overlapping label boxes apart; each pulled gently back towards its anchor"""
    for _ in range(iters):
        moved = False
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                a, b = boxes[i], boxes[j]
                ox = (a['w'] + b['w']) / 2 + pad - abs(a['x'] - b['x'])
                oy = (a['h'] + b['h']) / 2 + pad - abs(a['y'] - b['y'])
                if ox > 0 and oy > 0:
                    moved = True
                    if ox < oy:
                        s = (1 if a['x'] >= b['x'] else -1) * ox / 2
                        if not a['fix']: a['x'] += s
                        if not b['fix']: b['x'] -= s
                    else:
                        s = (1 if a['y'] >= b['y'] else -1) * oy / 2
                        if not a['fix']: a['y'] += s
                        if not b['fix']: b['y'] -= s
        for b in boxes:
            if not b['fix']: b['x'] += (b['ax'] - b['x']) * 0.02; b['y'] += (b['ay'] - b['y']) * 0.02
        if not moved: break

def pill(o, x, y, w, h, fill, lab, fs, sub=None, subfs=None, dot=None, bold=True, stroke='#10131B'):
    o.append(f'<rect x="{x - w / 2:.0f}" y="{y - h / 2:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{min(h / 2, 22):.0f}" fill="{fill}" stroke="{stroke}" stroke-width="3"/>')
    ty = y + fs * 0.35 - (subfs * 0.55 if sub else 0)
    o.append(f'<text x="{x:.0f}" y="{ty:.0f}" fill="#10131B" font-size="{fs}" font-weight="{700 if bold else 600}" text-anchor="middle">{lab}</text>')
    if sub:
        o.append(f'<text x="{x:.0f}" y="{ty + subfs * 1.15:.0f}" fill="#1E2433" font-size="{subfs}" text-anchor="middle">{sub}</text>')
    if dot:
        o.append(f'<circle cx="{x + w / 2 - 4:.0f}" cy="{y - h / 2 + 4:.0f}" r="{fs * 0.42:.0f}" fill="{dot}" stroke="#10131B" stroke-width="3"/>')

def school_of(focus):
    for s in SCHOOL_COL:
        if focus.startswith(s): return s
    return None

def draw(name, R, W, H, cx, cy, show_leaves, crop=None, title='', notes=()):
    o = []
    # triangle rings
    def tri_pts(scale):
        return ' '.join(f'{x:.0f},{y:.0f}' for x, y in (tri_pos(a, 0, R, cx, cy) if False else
                        (cx + R * scale * math.sin(math.radians(a)), cy - R * scale * math.cos(math.radians(a))) for a in (0, 120, 240)))
    o.append(f'<polygon points="{tri_pts(1.0)}" fill="#252C3E" stroke="#5A6680" stroke-width="4"/>')
    for i, lv in ((1, 'base, level 6'), (2, 'branch, level 12'), (3, 'honed, level 18')):
        o.append(f'<polygon points="{tri_pts(RING[i])}" fill="none" stroke="{LINE}" stroke-width="3" stroke-dasharray="{"" if i < 3 else "14 10"}"/>')
    # ring names along the left edge of each ring
    for i, lv in (((3, 'level 18: honed'),) if show_leaves != 'sector' else ()):
        x, y = tri_pos(300, i, R, cx, cy)
        o.append(f'<text x="{x - 12:.0f}" y="{y - 14:.0f}" fill="#8792AA" font-size="{int(R * 0.034)}" font-style="italic" text-anchor="middle" transform="rotate(-60 {x - 12:.0f} {y - 14:.0f})">{lv}</text>')
    # nodes and their boxes
    fs = {0: int(R * 0.044), 1: int(R * 0.04), 2: int(R * 0.033), 3: int(R * 0.03)}
    if show_leaves == 'sector': fs = {0: int(R * 0.05), 1: int(R * 0.04), 2: int(R * 0.034), 3: int(R * 0.03)}
    nodes = {}
    def keep(k, ring):
        if ring < 3: return True
        if not show_leaves: return False
        return True
    for k, v in ROLES.items():
        lab, ring, ang, par, foc = v[:5]
        if not keep(k, ring): continue
        x, y = tri_pos(ang, ring, R, cx, cy)
        f = fs[ring]; sub = None
        if ring == 3 and foc: sub = foc
        if ring == 2 and foc and foc[0].isupper(): sub = 'school: ' + foc.replace(' (mine)', '*')
        h = f + 18 + (f * 0.85 if sub else 0)
        w = max(tw(lab, f), tw(sub, f * 0.7) if sub else 0)
        nodes[k] = {'x': x, 'y': y, 'ax': x, 'ay': y, 'w': w, 'h': h, 'fix': ring < 1, 'lab': lab, 'ring': ring, 'ang': ang,
                    'par': par, 'sub': sub, 'f': f, 'foc': foc}
    # leaves start a little outside so they fan around the honed ring
    relax(list(nodes.values()), None)
    # links
    for k, n in nodes.items():
        for i, p in enumerate(n['par']):
            if p not in nodes: continue
            m = nodes[p]; dash = i > 0
            col = '#E8D9A8' if dash else '#AEB6C8'
            o.insert(len(o), f'<line x1="{m["x"]:.0f}" y1="{m["y"]:.0f}" x2="{n["x"]:.0f}" y2="{n["y"]:.0f}" stroke="{col}" stroke-width="{3 if dash else 4}" '
                     + (f'stroke-dasharray="10 9" opacity="0.7"/>' if dash else 'opacity="0.75"/>'))
    for k, n in nodes.items():
        dot = None
        s = school_of(n['foc'] or '') if n['ring'] >= 2 else None
        if s: dot = SCHOOL_COL[s]
        fill = '#C9B48A' if n['ring'] == 0 else mix_col(n['ang'])
        pill(o, n['x'], n['y'], n['w'], n['h'], fill, n['lab'], n['f'], n['sub'], n['f'] * 0.7, dot)
    # corners
    cf = int(R * 0.075)
    for a, lab, dx, dy, anc in ((0, 'KNIGHT', 0, -cf * 0.55, 'middle'), (120, 'MAGE', -cf * 0.2, cf * 1.25, 'end'), (240, 'ROGUE', cf * 0.2, cf * 1.25, 'start')):
        x, y = cx + R * math.sin(math.radians(a)), cy - R * math.cos(math.radians(a))
        r, g, b = CORNER[a]
        o.append(f'<text x="{x + dx:.0f}" y="{y + dy:.0f}" fill="#{r:02X}{g:02X}{b:02X}" font-size="{cf}" font-weight="800" text-anchor="{anc}" letter-spacing="4">{lab}</text>')
    if crop:
        x0, y0, cw, ch = crop
    else:
        x0, y0, cw, ch = 0, 0, W, H
    head = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {cw} {ch}" width="{cw}" height="{ch}" font-family="{FONT}">',
            f'<rect width="{cw}" height="{ch}" fill="{BG}"/>', f'<g transform="translate({-x0} {-y0})">']
    tail = ['</g>']
    tf = 40
    if title:
        tail.append(f'<rect x="0" y="0" width="{cw}" height="{tf * 2.6 + 10 if notes else tf * 1.8:.0f}" fill="{BG}" opacity="0.92"/>')
        tail.append(f'<text x="28" y="{tf * 1.25:.0f}" fill="{INK}" font-size="{tf}" font-weight="700">{title}</text>')
    for i, t in enumerate(notes):
        tail.append(f'<text x="28" y="{tf * 1.25 + 44 * (i + 1):.0f}" fill="{DIM}" font-size="28">{t}</text>')
    tail.append('</svg>')
    open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8').write('\n'.join(head + o + tail))
    return nodes

def legend(o, x, y, fs=27):
    o.append(f'<text x="{x}" y="{y}" fill="{INK}" font-size="{fs}" font-weight="700">Coloured dot = magic school</text>')
    for i, (s, c) in enumerate(SCHOOL_COL.items()):
        xx, yy = x + (i % 2) * 250, y + 46 + (i // 2) * 46
        o.append(f'<circle cx="{xx + 12}" cy="{yy - 9}" r="12" fill="{c}" stroke="#10131B" stroke-width="3"/>')
        o.append(f'<text x="{xx + 32}" y="{yy}" fill="{DIM}" font-size="{fs}">{s}{"*" if s in ("Song", "Mind") else ""}</text>')

def add_to(name, extra):
    p = os.path.join(OUT, name + '.svg'); s = open(p, encoding='utf-8').read()
    s = s.replace('</svg>', '\n'.join(extra) + '\n</svg>'); open(p, 'w', encoding='utf-8').write(s)

os.makedirs(OUT, exist_ok=True)

# 1. overview: rings 0 to 2 named, the honed ring as dots
W, H = 1600, 1720
R, cx, cy = 820, 800, 1060
nodes = draw('triangle', R, W, H, cx, cy, False, title='Peasant to role: the triangle',
             notes=('Centre: plain and generic. Further out: more honed. Angle: the mix of knight, rogue and mage.',
                    'Rings: base at level 6, branch at 12, honed at 18 (dashed). Solid line: the usual way. Dashed: a second way in.'))
dots = []
for k, v in LEAF.items():
    x, y = tri_pos(v[2], 3, R, cx, cy)
    s = school_of(v[4]); c = SCHOOL_COL[s] if s else mix_col(v[2])
    dots.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="11" fill="{c}" stroke="#10131B" stroke-width="3"/>')
foot = [f'<text x="28" y="{H - 62}" fill="{DIM}" font-size="28">Dots on the dashed ring: the 58 honed roles, today\'s heroes (close-ups on the next pictures).</text>',
        f'<text x="28" y="{H - 22}" fill="{DIM}" font-size="28">* = school I added. Not on the triangle: Griffon (a beast) and The Mob (a crowd).</text>']
add_to('triangle', dots + foot)

# 2. the three sides, close up: base, branch and honed roles as columns (the triangle can't hold 58 names readably)
SIDES = {'triangle-knight': ('The knight side: base, branch, honed', ['soldier', 'brawler']),
         'triangle-rogue': ('The rogue side: base, branch, honed', ['thief', 'archer', 'tinker']),
         'triangle-mage': ('The mage side: base, branch, honed', ['acolyte', 'apprentice'])}
for name, (title, bases) in SIDES.items():
    o = []; rows = []   # (base, branch, [leaves])
    for b in bases:
        brs = sorted([k for k, v in BRANCH.items() if v[3][0] == b], key=lambda k: BRANCH[k][2])
        for br in brs:
            lv = sorted([k for k, v in LEAF.items() if v[3][0] == br], key=lambda k: LEAF[k][2])
            rows.append((b, br, lv))
    RH, top, gap = 84, 190, 26
    y = top; pos = {}
    for b, br, lv in rows:
        n = max(1, len(lv))
        for i, k in enumerate(lv): pos[k] = y + i * RH + RH / 2
        pos[br] = y + (n * RH) / 2
        y += n * RH + gap
    for b in bases:
        ys = [pos[br] for bb, br, lv in rows if bb == b]; pos[b] = sum(ys) / len(ys)
    H = int(y + 150); W = 1500
    X = {1: 190, 2: 560, 3: 1080}
    def node_line(a, b, dash=False):
        (x1, y1), (x2, y2) = a, b
        mx = (x1 + x2) / 2
        o.append(f'<path d="M {x1:.0f} {y1:.0f} C {mx:.0f} {y1:.0f} {mx:.0f} {y2:.0f} {x2:.0f} {y2:.0f}" fill="none" stroke="#AEB6C8" stroke-width="4" opacity="0.7"/>')
    for b, br, lv in rows:
        node_line((X[1] + 110, pos[b]), (X[2] - 130, pos[br]))
        for k in lv: node_line((X[2] + 130, pos[br]), (X[3] - 200, pos[k]))
    for k in bases:
        lab, ring, ang = BASE[k][:3]
        pill(o, X[1], pos[k], tw(lab, 40), 64, mix_col(ang), lab, 40)
    for b, br, lv in rows:
        lab, ring, ang, par, foc = BRANCH[br]
        sub = ('school: ' + foc.replace(' (mine)', '*')) if foc[0].isupper() else foc
        also = [ROLES[p][0] for p in par[1:]]
        if also: sub += ', also from ' + ' and '.join(also)
        s = school_of(foc)
        pill(o, X[2], pos[br], max(tw(lab, 34), tw(sub, 22)), 74, mix_col(ang), lab, 34, sub, 22, SCHOOL_COL[s] if s else None)
        for k in lv:
            lab2, ring2, ang2, par2, foc2, purp = LEAF[k]
            sub2 = foc2.replace('Elemental: ', 'Elemental, ')
            also2 = [ROLES[p][0] for p in par2[1:]]
            s2 = school_of(foc2)
            w = max(tw(lab2, 32), tw(sub2, 22))
            pill(o, X[3] - 200 + w / 2, pos[k], w, 70, mix_col(ang2), lab2, 32, sub2, 22, SCHOOL_COL[s2] if s2 else None)
            if also2:
                o.append(f'<text x="{X[3] - 200 + w + 18:.0f}" y="{pos[k] + 10:.0f}" fill="#E8D9A8" font-size="26">also from {" and ".join(also2)}</text>')
    o.append(f'<text x="{X[1]}" y="150" fill="{DIM}" font-size="28" text-anchor="middle">base, level 6</text>')
    o.append(f'<text x="{X[2]}" y="150" fill="{DIM}" font-size="28" text-anchor="middle">branch, level 12</text>')
    o.append(f'<text x="{X[3] - 200}" y="150" fill="{DIM}" font-size="28">honed, level 18 (today\'s heroes)</text>')
    head = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="{FONT}">',
            f'<rect width="{W}" height="{H}" fill="{BG}"/>',
            f'<text x="28" y="56" fill="{INK}" font-size="40" font-weight="700">{title}</text>',
            f'<text x="28" y="100" fill="{DIM}" font-size="27">Under each name: its magic school (and dot) or its fighting style. Before the base role: gear steps, no name.</text>']
    foot = [f'<text x="28" y="{H - 50}" fill="{DIM}" font-size="27">Colour = where it sits between knight (red), rogue (green) and mage (blue). * = school I added.</text>', '</svg>']
    open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8').write('\n'.join(head + o + foot))

# 3. a 3D look for comparison: the three as axes, roles as points at depth
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1180" width="1400" height="1180" font-family="{FONT}">',
     f'<rect width="1400" height="1180" fill="{BG}"/>',
     f'<text x="28" y="56" fill="{INK}" font-size="40" font-weight="700">The same roles in 3D, for comparison</text>',
     f'<text x="28" y="102" fill="{DIM}" font-size="28">Knight, rogue and mage as three axes. Near and far mix up on a small screen.</text>']
O = (680, 770)
AX = {'KNIGHT': (0, -1), 'MAGE': (0.87, 0.5), 'ROGUE': (-0.87, 0.5)}
# a slanted view: knight up, rogue towards you (down-left), mage away (right, smaller)
P = {'k': (0, -540), 'r': (-450, 220), 'm': (430, 60)}
for lab, key in (('KNIGHT', 'k'), ('ROGUE', 'r'), ('MAGE', 'm')):
    dx, dy = P[key]
    o.append(f'<line x1="{O[0]}" y1="{O[1]}" x2="{O[0] + dx}" y2="{O[1] + dy}" stroke="#5A6680" stroke-width="5"/>')
    r, g, b = CORNER[{'k': 0, 'm': 120, 'r': 240}[key]]
    o.append(f'<text x="{O[0] + dx * 1.1:.0f}" y="{O[1] + dy * 1.1 + 14:.0f}" fill="#{r:02X}{g:02X}{b:02X}" font-size="44" font-weight="800" text-anchor="middle">{lab}</text>')
def bary(a):
    a %= 360
    for c0, c1, k0, k1 in ((0, 120, 'k', 'm'), (120, 240, 'm', 'r'), (240, 360, 'r', 'k')):
        if c0 <= a <= c1:
            t = (a - c0) / 120; d = {'k': 0, 'm': 0, 'r': 0}; d[k0] += 1 - t; d[k1] += t; return d
for k in ('soldier', 'knight', 'paladin', 'thief', 'shade', 'apprentice', 'elem', 'pyro', 'archer', 'ranger', 'duelist', 'priest', 'cleric', 'tinker', 'engineer'):
    lab, ring, ang = ROLES[k][:3]
    w = bary(ang); d = RING[ring] * 1.05
    x = O[0] + d * sum(w[q] * P[q][0] for q in 'kmr'); y = O[1] + d * sum(w[q] * P[q][1] for q in 'kmr')
    depth = 0.75 + 0.5 * (w['r'] - w['m'] * 0.6) * RING[ring] + 0.15
    f = int(26 * depth)
    o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{9 * depth:.0f}" fill="{mix_col(ang)}" stroke="#10131B" stroke-width="2"/>')
    o.append(f'<text x="{x + 14:.0f}" y="{y - 10:.0f}" fill="{INK}" font-size="{f}" opacity="{min(1, 0.5 + 0.45 * depth):.2f}">{lab}</text>')
o.append(f'<text x="28" y="1100" fill="{DIM}" font-size="28">Turned like this, near and far roles slide over each other. Seen straight on, the three axes</text>')
o.append(f'<text x="28" y="1142" fill="{DIM}" font-size="28">make exactly the flat triangle: the triangle IS this 3D web, viewed from the front.</text>')
o.append('</svg>')
open(os.path.join(OUT, 'triangle-3d.svg'), 'w', encoding='utf-8').write('\n'.join(o))
# legend on the overview
leg = []; legend(leg, 1060, 260)
add_to('triangle', leg)
print('triangle pictures written')
