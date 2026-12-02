# Round 24, lane creator24: the base weapon pictures (docs/creator24.md section 2).
#   bases      the weapon map grown from your five base weapons (and the knife from your note)
#   materials  one sword through the material ladder (a sketch of what changes shape, not the art)
#   swords     the sword's variations: your broadsword / machete / rapier lines and the odd ones
# python tools/creator24/weapons.py   then   node tools/creator24/png.mjs
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import *

KIND = {'base': '#D9C08A', 'sharp': '#86B4E8', 'blunt': '#E0A060', 'shoot': '#8ACB78', 'focus': '#B48AE8', 'lob': '#C8D860'}

# id: (label, sub, kind, angle, r, [parents: first solid, the rest dashed], {parents named in YOUR note})
NODES = {
    'stick': ('Stick', 'mid reach, blunt, quick', 'base', 0, 250, [], set()),
    'club': ('Wooden club', 'close, blunt, slow', 'base', 60, 250, [], set()),
    'slingshot': ('Slingshot', 'far, one pellet', 'base', 120, 250, [], set()),
    'rock': ('Rock', 'lobbed over the front', 'base', 180, 250, [], set()),
    'wand': ('Amber wand', 'weak sparks', 'base', 240, 250, [], set()),
    'knife': ('Knife', 'close, sharp, fast', 'base', 300, 250, [], set()),
    # from the stick
    'wsword': ('Wooden sword', None, 'sharp', 352, 410, ['stick'], {'stick'}),
    'sword': ('Sword', 'variations: next picture', 'sharp', 345, 620, ['wsword'], set()),
    'spear': ('Spear', None, 'sharp', 14, 420, ['stick'], {'stick'}),
    'pitchfork': ('Pitchfork', None, 'sharp', 4, 640, ['spear'], {'spear'}),
    'trident': ('Trident', None, 'sharp', 12, 820, ['pitchfork', 'spear'], set()),
    'javelin': ('Javelin', 'thrown', 'shoot', 22, 640, ['spear'], set()),
    'torch': ('Torch', 'fire touch', 'blunt', 32, 360, ['stick', 'club'], {'stick', 'club'}),
    'stake': ('Stake', 'dagger base', 'sharp', 330, 420, ['stick'], {'stick'}),
    # from the club
    'axe': ('Axe', None, 'sharp', 52, 520, ['club'], {'club'}),
    'halberd': ('Halberd', 'spear + axe', 'sharp', 36, 760, ['spear', 'axe'], set()),
    'greataxe': ('Great axe', None, 'sharp', 52, 760, ['axe'], set()),
    'hammer': ('Hammer', None, 'blunt', 72, 460, ['club'], {'club'}),
    'warhammer': ('Warhammer', None, 'blunt', 70, 700, ['hammer'], set()),
    'maul': ('Maul', None, 'blunt', 82, 760, ['hammer'], set()),
    'mace': ('Mace', None, 'blunt', 90, 470, ['club'], set()),
    'flail': ('Flail', None, 'blunt', 98, 720, ['mace'], set()),
    # from the slingshot
    'bow': ('Bow', None, 'shoot', 118, 470, ['slingshot'], {'slingshot'}),
    'longbow': ('Longbow', None, 'shoot', 110, 720, ['bow'], set()),
    'crossbow': ('Crossbow', None, 'shoot', 124, 700, ['bow'], set()),
    'sling': ('Sling', 'stone shot', 'shoot', 148, 440, ['slingshot', 'rock'], set()),
    # from the rock
    'bomb': ('Bomb', 'Alchemy', 'lob', 168, 520, ['rock'], set()),
    'flask': ('Flask', 'Alchemy', 'lob', 186, 470, ['rock'], set()),
    'bolas': ('Bolas', 'wraps legs', 'lob', 160, 700, ['sling'], set()),
    'shot': ('Throwing stones', 'more, sharper', 'lob', 196, 700, ['rock'], set()),
    # from the amber wand
    'cwand': ('Wand', 'school sets its head', 'focus', 226, 500, ['wand'], set()),
    'orb': ('Orb', 'spells wider', 'focus', 224, 690, ['cwand'], set()),
    'staff': ('Staff', 'wand on a stick: spells heavier', 'focus', 246, 520, ['wand'], set()),
    'book': ('Tome', 'spells longer', 'focus', 244, 690, ['cwand'], set()),
    'athame': ('Ritual knife', 'Hex, Occult', 'focus', 268, 420, ['wand', 'knife'], set()),
    # from the knife
    'dagger': ('Dagger', None, 'sharp', 290, 500, ['knife', 'stake'], {'knife', 'stake'}),
    'kknife': ('Kitchen knife', None, 'sharp', 304, 520, ['knife'], {'knife'}),
    'tknife': ('Throwing knife', None, 'shoot', 276, 560, ['knife'], {'knife'}),
    'stars': ('Throwing stars', None, 'shoot', 278, 800, ['tknife'], {'tknife'}),
    'sai': ('Sai', 'from dagger or knife', 'sharp', 292, 740, ['dagger'], {'dagger'}),
    'twin': ('Twin daggers', None, 'sharp', 302, 760, ['dagger'], set()),
    'sickle': ('Sickle', None, 'sharp', 318, 560, ['knife'], set()),
    'scythe': ('Scythe', 'a sickle on a long haft', 'sharp', 328, 820, ['sickle'], set()),
}

def draw_bases():
    W, H, cx, cy = 2000, 2000, 1000, 1010
    o = svg_open(W, H)
    title(o, 'Base weapons: everything grows from six', [
        'Middle: your five base weapons, and the knife from your note. Out from each: what it grows into, then that one\'s variations.',
        'Yellow line: a link you named. Grey: mine. Dashed: a second way in (two parents). Material is a separate ladder (next pictures).'])
    boxes = {}
    for k, (lab, sub, kind, a, r, par, yours) in NODES.items():
        x, y = polar(cx, cy, r, a)
        fs = 27 if kind == 'base' else 23
        h = fs + 20 + (fs * 0.72 if sub else 0)
        w = max(tw(lab, fs), tw(sub, fs * 0.68) if sub else 0)
        boxes[k] = {'x': x, 'y': y, 'ax': x, 'ay': y, 'w': w, 'h': h, 'fix': kind == 'base', 'k': k}
    relax(list(boxes.values()), iters=2000, pad=10, pull=0.02)
    for k, (lab, sub, kind, a, r, par, yours) in NODES.items():
        b = boxes[k]
        for i, p in enumerate(par):
            m = boxes[p]
            col = YOURS if p in yours else '#8792AA'
            dash = ' stroke-dasharray="12 9"' if i > 0 else ''
            o.append(f'<line x1="{m["x"]:.0f}" y1="{m["y"]:.0f}" x2="{b["x"]:.0f}" y2="{b["y"]:.0f}" stroke="{col}" stroke-width="{5 if p in yours else 3.5}"{dash}/>')
    for k, (lab, sub, kind, a, r, par, yours) in NODES.items():
        b = boxes[k]
        fs = 27 if kind == 'base' else 23
        pill(o, b['x'], b['y'], b['w'], b['h'], KIND[kind], lab, fs, sub, fs * 0.68,
             stroke=YOURS if kind == 'base' else DARK, sw=5 if kind == 'base' else 3)
    xs, y = 28, H - 40
    for kd, lab in (('base', 'base weapon'), ('sharp', 'sharp'), ('blunt', 'blunt'), ('shoot', 'shot or thrown'), ('lob', 'lobbed'), ('focus', 'spell focus')):
        o.append(f'<rect x="{xs}" y="{y - 22}" width="28" height="28" rx="7" fill="{KIND[kd]}" stroke="{DARK}" stroke-width="2"/>')
        text(o, xs + 38, y, lab, 24, INK); xs += tw(lab, 24) + 70
    save('bases', o)

# ------------------------------------------------------------------ sword silhouettes (seen from above, point up)
def blade_path(x, y, L, w, tip=0.18, curve=0.0, wave=0, taper=0.6, single=False, hook=False, leaf=False):
    """a blade from (x, y) at the guard upward, length L, base width w. Returns an svg path d."""
    pts_l, pts_r = [], []
    n = 40
    for i in range(n + 1):
        t = i / n
        if leaf:
            half = w / 2 * (0.75 + 0.6 * math.sin(math.pi * min(t / 0.85, 1)) ** 1.2) * (1 - max(0, t - 0.85) / 0.15)
        else:
            half = w / 2 * (1 - (1 - taper) * t)
            if t > 1 - tip: half *= (1 - t) / tip
        cx = x + curve * L * t * t
        wv = math.sin(t * math.pi * wave * 2) * w * 0.18 if wave else 0
        yy = y - L * t
        if single:
            pts_l.append((cx - half * 1.5 + wv, yy)); pts_r.append((cx + half * 0.3, yy))
        else:
            pts_l.append((cx - half + wv, yy)); pts_r.append((cx + half + wv, yy))
    if hook:   # khopesh: a straight neck then a sickle curve
        pts_l, pts_r = [], []
        for i in range(n + 1):
            t = i / n
            if t < 0.4:
                pts_l.append((x - w * 0.25, y - L * t)); pts_r.append((x + w * 0.25, y - L * t))
            else:
                u = (t - 0.4) / 0.6; ang = u * math.pi * 0.75
                rr = L * 0.42
                ccx, ccy = x + rr, y - L * 0.4
                px, py = ccx - rr * math.cos(ang), ccy - rr * math.sin(ang)
                hw = w * 0.9 * (1 - u * 0.85)
                pts_l.append((px - hw * math.cos(ang), py - hw * math.sin(ang))); pts_r.append((px + hw * 0.3 * math.cos(ang), py + hw * 0.3 * math.sin(ang)))
    d = 'M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in pts_l) + ' L' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in reversed(pts_r)) + ' Z'
    return d

def sword(o, x, y, spec):
    L, w = spec['L'], spec['w']
    fill, edge = spec.get('fill', '#C9D2E0'), spec.get('edge', '#7D8798')
    grip = spec.get('grip', 46)
    # grip and pommel
    o.append(f'<rect x="{x - 6}" y="{y}" width="12" height="{grip}" rx="4" fill="{spec.get("gripc", "#6B4A2E")}" stroke="{DARK}" stroke-width="3"/>')
    pm = spec.get('pommel', 9)
    if pm: o.append(f'<circle cx="{x}" cy="{y + grip + pm * 0.6}" r="{pm}" fill="{spec.get("pommelc", "#8A8F99")}" stroke="{DARK}" stroke-width="3"/>')
    # blade
    o.append(f'<path d="{blade_path(x, y, L, w, **spec.get("blade", {}))}" fill="{fill}" stroke="{DARK}" stroke-width="3" stroke-linejoin="round"/>')
    for extra in spec.get('extras', []):
        o.append(extra(x, y))
    # guard
    g = spec.get('guard')
    if g == 'cross':
        gw = spec.get('gw', 54)
        o.append(f'<rect x="{x - gw / 2}" y="{y - 6}" width="{gw}" height="12" rx="5" fill="{spec.get("guardc", "#8A8F99")}" stroke="{DARK}" stroke-width="3"/>')
    elif g == 'peg':
        o.append(f'<rect x="{x - 16}" y="{y - 5}" width="32" height="10" rx="5" fill="#9C7A4E" stroke="{DARK}" stroke-width="3"/>')
    elif g == 'disc':
        o.append(f'<ellipse cx="{x}" cy="{y}" rx="17" ry="8" fill="#5A4A3A" stroke="{DARK}" stroke-width="3"/>')
    elif g == 'knuckle':
        o.append(f'<path d="M{x - 22},{y} Q{x - 30},{y + grip * 0.6} {x - 4},{y + grip + 4}" fill="none" stroke="{DARK}" stroke-width="9"/>')
        o.append(f'<path d="M{x - 22},{y} Q{x - 30},{y + grip * 0.6} {x - 4},{y + grip + 4}" fill="none" stroke="#B8A060" stroke-width="4"/>')
        o.append(f'<rect x="{x - 24}" y="{y - 5}" width="40" height="10" rx="5" fill="#B8A060" stroke="{DARK}" stroke-width="3"/>')
    elif g == 'swept':
        o.append(f'<rect x="{x - 26}" y="{y - 5}" width="52" height="10" rx="5" fill="#B8A060" stroke="{DARK}" stroke-width="3"/>')
        o.append(f'<ellipse cx="{x}" cy="{y + 8}" rx="16" ry="12" fill="none" stroke="{DARK}" stroke-width="8"/>')
        o.append(f'<ellipse cx="{x}" cy="{y + 8}" rx="16" ry="12" fill="none" stroke="#B8A060" stroke-width="3.5"/>')
        o.append(f'<path d="M{x - 20},{y} Q{x - 28},{y + grip * 0.6} {x - 4},{y + grip + 4}" fill="none" stroke="#B8A060" stroke-width="4"/>')
    elif g == 'bind':
        o.append(f'<rect x="{x - 9}" y="{y - 2}" width="18" height="18" rx="3" fill="#A88A5A" stroke="{DARK}" stroke-width="2.5"/>')
        for i in range(3):
            o.append(f'<line x1="{x - 9}" y1="{y + 2 + i * 5}" x2="{x + 9}" y2="{y + 5 + i * 5}" stroke="{DARK}" stroke-width="1.5"/>')

def teeth(L, w, n=7):
    """stone blade: flaked stone teeth along both edges of a wooden paddle"""
    def f(x, y):
        out = []
        for i in range(n):
            ty = y - L * (0.12 + 0.8 * i / (n - 1))
            for sgn in (-1, 1):
                bx = x + sgn * w * 0.42
                out.append(f'<path d="M{bx:.0f},{ty - 9:.0f} L{bx + sgn * 13:.0f},{ty - 3:.0f} L{bx + sgn * 10:.0f},{ty + 7:.0f} L{bx:.0f},{ty + 9:.0f} Z" fill="#5C5F68" stroke="{DARK}" stroke-width="2.5"/>')
        return ''.join(out)
    return f

def fuller(L, frac=0.7, col='#9AA4B5'):
    return lambda x, y: f'<line x1="{x}" y1="{y - 8}" x2="{x}" y2="{y - L * frac:.0f}" stroke="{col}" stroke-width="3.5" stroke-linecap="round"/>'

def knots(L):
    return lambda x, y: ''.join(f'<ellipse cx="{x + dx}" cy="{y - L * t:.0f}" rx="4" ry="3" fill="#5A3E22"/>' for dx, t in ((-3, 0.3), (4, 0.55), (-2, 0.78)))

def serrate(L, w, n=6):
    def f(x, y):
        out = []
        for i in range(n):
            t = 0.12 + 0.62 * i / (n - 1); half = w / 2 * (1 - 0.4 * t)
            ty = y - L * t
            out.append(f'<path d="M{x + half - 1:.0f},{ty + 8:.0f} L{x + half + 9:.0f},{ty - 6:.0f} L{x + half - 1:.0f},{ty - 8:.0f} Z" fill="#EDE2C8" stroke="{DARK}" stroke-width="2.5" stroke-linejoin="round"/>')
        return ''.join(out)
    return f

def runes(L):
    return lambda x, y: ''.join(f'<path d="M{x - 4},{y - L * t:.0f} l4,-7 l4,7" fill="none" stroke="#FFE08A" stroke-width="2.5"/>' for t in (0.25, 0.42, 0.59))

MATERIALS = [
    ('crude wood', 'a bent stick, bark, no guard, rag grip', {'L': 150, 'w': 18, 'fill': '#8C6A44', 'blade': {'tip': 0.1, 'curve': 0.06, 'taper': 0.8}, 'guard': None, 'pommel': 0, 'gripc': '#B8A688', 'extras': [knots(150)]}),
    ('wood', 'shaped and smooth, a peg for a guard', {'L': 160, 'w': 20, 'fill': '#B08A58', 'blade': {'tip': 0.16, 'taper': 0.85}, 'guard': 'peg', 'pommel': 7, 'pommelc': '#9C7A4E'}),
    ('stone', 'a wooden paddle, flaked stone teeth', {'L': 165, 'w': 28, 'fill': '#9C7A4E', 'blade': {'tip': 0.08, 'taper': 0.9}, 'guard': 'bind', 'pommel': 8, 'pommelc': '#9C7A4E', 'extras': [teeth(165, 28)]}),
    ('copper', 'short and leaf-shaped, soft round edges', {'L': 140, 'w': 22, 'fill': '#D08A5A', 'blade': {'leaf': True}, 'guard': 'cross', 'gw': 34, 'guardc': '#B87048', 'pommel': 8, 'pommelc': '#B87048'}),
    ('iron', 'straight, a groove down it, a full cross', {'L': 175, 'w': 22, 'fill': '#AAB2BE', 'blade': {'tip': 0.14, 'taper': 0.75}, 'guard': 'cross', 'gw': 58, 'pommel': 10, 'extras': [fuller(175)]}),
    ('steel', 'longer, narrower, a sharp point, curled guard', {'L': 200, 'w': 19, 'fill': '#DCE3EC', 'blade': {'tip': 0.2, 'taper': 0.55}, 'guard': 'cross', 'gw': 70, 'pommel': 11, 'extras': [fuller(200, 0.75, '#AAB4C4'),
        lambda x, y: f'<path d="M{x - 35},{y} q-6,-12 4,-16 M{x + 35},{y} q6,-12 -4,-16" fill="none" stroke="{DARK}" stroke-width="6"/><path d="M{x - 35},{y} q-6,-12 4,-16 M{x + 35},{y} q6,-12 -4,-16" fill="none" stroke="#8A8F99" stroke-width="3"/>']}),
    ('rare (boss drop)', 'say dragonbone: a ridge, a toothed back, a claw guard', {'L': 205, 'w': 26, 'fill': '#EDE2C8', 'blade': {'tip': 0.18, 'taper': 0.6}, 'guard': 'cross', 'gw': 64, 'guardc': '#C8B890', 'pommel': 12, 'pommelc': '#C8B890', 'extras': [serrate(205, 26), fuller(205, 0.8, '#B8AA88'),
        lambda x, y: f'<path d="M{x - 32},{y} q-10,-6 -6,-20 M{x + 32},{y} q10,-6 6,-20" fill="none" stroke="{DARK}" stroke-width="7"/><path d="M{x - 32},{y} q-10,-6 -6,-20 M{x + 32},{y} q10,-6 6,-20" fill="none" stroke="#C8B890" stroke-width="3.5"/>']}),
]

def draw_materials():
    W, H = 2000, 930
    o = svg_open(W, H)
    title(o, 'One sword, up the material ladder', [
        'Your ladder: "crude wood, wood, stone, copper, iron, etc." Each step changes the shape seen from above, not only the colour.',
        'A sketch of which shape changes at each step, not the art (the asset lanes draw the real pieces).'])
    n = len(MATERIALS); colw = (W - 80) / n
    for i, (nm, what, spec) in enumerate(MATERIALS):
        x = 40 + colw * (i + 0.5); y = 610
        o.append(f'<rect x="{x - colw / 2 + 8:.0f}" y="170" width="{colw - 16:.0f}" height="700" rx="16" fill="{PANEL}"/>')
        o.append(f'<g transform="translate({x:.0f},{y}) scale(1.6) translate({-x:.0f},{-y})">')
        sword(o, x, y, spec)
        o.append('</g>')
        text(o, x, 752, f'{i + 1}. {nm}', 26, INK, 'middle', 700)
        import textwrap
        for j, wline in enumerate(textwrap.wrap(what, 24)):
            text(o, x, 784 + j * 24, wline, 19, DIM, 'middle')
    text(o, 28, H - 18, 'Numbers go up each step (damage, reach, how long it lasts). Steel and the rare step are where conditions (chipped, broken, engraved) and school touches show best.', 20, DIM)
    save('materials', o)

# ------------------------------------------------------------------ sword variations
VARS = {
    # id: (label, words, col, row, parent, yours, spec)
    'sword': ('Sword', 'the plain one', 0, 1, None, False, {'L': 170, 'w': 22, 'fill': '#AAB2BE', 'blade': {'tip': 0.14, 'taper': 0.75}, 'guard': 'cross', 'gw': 56, 'pommel': 10, 'extras': [fuller(170)]}),
    'broad': ('Broadsword', 'wide, balanced', 1, 0, 'sword', True, {'L': 175, 'w': 30, 'fill': '#AAB2BE', 'blade': {'tip': 0.12, 'taper': 0.85}, 'guard': 'cross', 'gw': 66, 'pommel': 11}),
    'great': ('Greatsword', 'two hands, sweeps', 2, 0, 'broad', True, {'L': 230, 'w': 32, 'grip': 74, 'fill': '#AAB2BE', 'blade': {'tip': 0.12, 'taper': 0.8}, 'guard': 'cross', 'gw': 90, 'pommel': 12, 'extras': [fuller(230, 0.6)]}),
    'flam': ('Flamberge', 'wavy: tears as it cuts', 3, 0, 'great', True, {'L': 230, 'w': 30, 'grip': 74, 'fill': '#C8D0DC', 'blade': {'tip': 0.12, 'taper': 0.8, 'wave': 5}, 'guard': 'cross', 'gw': 90, 'pommel': 12}),
    'long': ('Longsword', 'long grip, reach', 2, 1, 'broad', False, {'L': 205, 'w': 22, 'grip': 64, 'fill': '#AAB2BE', 'blade': {'tip': 0.16, 'taper': 0.7}, 'guard': 'cross', 'gw': 70, 'pommel': 11, 'extras': [fuller(205)]}),
    'katana': ('Katana', 'curved, fast draw', 3, 1, 'long', True, {'L': 205, 'w': 16, 'grip': 64, 'fill': '#DCE3EC', 'gripc': '#2E2A3A', 'blade': {'tip': 0.1, 'taper': 0.9, 'curve': 0.16, 'single': True}, 'guard': 'disc', 'pommel': 0}),
    'machete': ('Machete', 'short, chops', 1, 2, 'sword', True, {'L': 130, 'w': 22, 'fill': '#AAB2BE', 'blade': {'tip': 0.1, 'taper': 1.3, 'single': True}, 'guard': None, 'pommel': 0, 'gripc': '#3A2E26'}),
    'cutlass': ('Cutlass', 'curved, guards the hand', 2, 2, 'machete', True, {'L': 155, 'w': 22, 'fill': '#AAB2BE', 'blade': {'tip': 0.12, 'taper': 1.1, 'curve': 0.1, 'single': True}, 'guard': 'knuckle', 'pommel': 7}),
    'sabre': ('Sabre', 'longer, slimmer curve', 3, 2, 'cutlass', True, {'L': 190, 'w': 17, 'fill': '#DCE3EC', 'blade': {'tip': 0.14, 'taper': 0.9, 'curve': 0.14, 'single': True}, 'guard': 'knuckle', 'pommel': 7}),
    'khopesh': ('Khopesh', 'hooked: pulls shields', 4, 2, None, True, {'L': 175, 'w': 26, 'fill': '#D0A060', 'blade': {'hook': True}, 'guard': None, 'pommel': 8, 'pommelc': '#B88040'}),
    'rapier': ('Rapier', 'thin, thrusts', 1, 3, 'sword', True, {'L': 215, 'w': 9, 'fill': '#DCE3EC', 'blade': {'tip': 0.1, 'taper': 0.7}, 'guard': 'swept', 'pommel': 9, 'pommelc': '#B8A060'}),
    'estoc': ('Estoc (my pick)', 'no edge, pierces armour', 2, 3, 'rapier', False, {'L': 235, 'w': 11, 'grip': 56, 'fill': '#C8D0DC', 'blade': {'tip': 0.06, 'taper': 0.85}, 'guard': 'cross', 'gw': 60, 'pommel': 10}),
}

def draw_swords():
    W, H = 2000, 1720
    o = svg_open(W, H)
    title(o, 'The sword\'s variations', [
        'Your lines: broadsword to greatsword (to flamberge), machete to cutlass to sabre, rapier to "...", longsword to katana, khopesh.',
        'Yellow: you named it. "Rapier into." was cut off: my pick is the estoc. Each also runs the material ladder on its own.'])
    colx = [180, 560, 940, 1320, 1700]; rowy = [560, 920, 1270, 1630]
    pos = {k: (colx[v[2]], rowy[v[3]]) for k, v in VARS.items()}
    for k, (lab, words, c, r, par, yours, spec) in VARS.items():
        if not par: continue
        (x0, y0), (x1, y1) = pos[par], pos[k]
        col = YOURS if yours else '#8792AA'
        sx, sy, ex, ey = x0 + 60, y0 - 92, x1 - 36, y1 - 92
        o.append(f'<path d="M{sx},{sy} C{(sx + ex) / 2 + 40},{sy} {(sx + ex) / 2 - 40},{ey} {ex},{ey}" fill="none" stroke="{col}" stroke-width="5"/>')
        o.append(f'<path d="M{ex - 12},{ey - 8} L{ex},{ey} L{ex - 12},{ey + 8}" fill="none" stroke="{col}" stroke-width="4"/>')
    o.append(f'<path d="M{pos["machete"][0] - 30},{pos["machete"][1] + 10} Q{pos["machete"][0] + 400},{pos["machete"][1] + 120} {pos["khopesh"][0] - 60},{pos["khopesh"][1] - 60}" fill="none" stroke="#8792AA" stroke-width="3" stroke-dasharray="10 8"/>')
    for k, (lab, words, c, r, par, yours, spec) in VARS.items():
        x, y = pos[k]
        sword(o, x, y - spec.get('grip', 46) - 20, spec)
        if not par and k == 'sword':
            text(o, x, y - 330, lab, 26, INK, 'middle', 700); text(o, x, y - 300, words, 20, DIM, 'middle'); continue
        text(o, x + 60, y - 150, lab, 26, YOURS if yours else INK, 'start', 700)
        text(o, x + 60, y - 120, words, 20, DIM, 'start')
    text(o, 28, H - 22, 'Dashed: the khopesh grows from the machete, or from the sickle on the weapon map. Neighbours share skills: the cutlass and sabre keep the machete\'s chops; the estoc keeps the rapier\'s thrusts.', 20, DIM)
    save('swords', o)

if __name__ == '__main__':
    draw_bases(); draw_materials(); draw_swords()
