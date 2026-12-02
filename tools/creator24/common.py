# Round 24, lane creator24: shared drawing helpers and data for the third pass of the unit creator plan
# (docs/creator24.md). A plan tool only; nothing in the game reads it. Each picture script writes docs/creator24/*.svg;
# `node tools/creator24/png.mjs` turns them into stills in docs/clips/creator24/.
import math, os

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'creator24')
BG, INK, DIM, LINE, PANEL = '#1E2433', '#E9ECF2', '#AEB6C8', '#3A4358', '#262D40'
DARK = '#10131B'
FONT = 'Segoe UI, Helvetica, Arial, sans-serif'
YOURS = '#FFD84A'   # the designer's own words, drawn in yellow

def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def svg_open(W, H):
    return [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="{FONT}">',
            f'<rect width="{W}" height="{H}" fill="{BG}"/>']

def save(name, o):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf8') as f:
        f.write('\n'.join(o + ['</svg>']))
    print('wrote docs/creator24/' + name + '.svg')

def text(o, x, y, s, fs=24, fill=INK, anchor='start', weight=400, italic=False, extra=''):
    st = ' font-style="italic"' if italic else ''
    o.append(f'<text x="{x:.0f}" y="{y:.0f}" fill="{fill}" font-size="{fs}" font-weight="{weight}" text-anchor="{anchor}"{st} {extra}>{esc(s)}</text>')

def title(o, s, sub=(), x=28, y=52):
    text(o, x, y, s, 38, INK, weight=700)
    for i, t in enumerate(sub):
        text(o, x, y + 44 + i * 36, t, 25, DIM)

def tw(s, fs):
    return len(str(s)) * fs * 0.55 + fs * 0.9

def pill(o, x, y, w, h, fill, lab, fs, sub=None, subfs=None, dot=None, stroke=DARK, sw=3, ink=DARK):
    o.append(f'<rect x="{x - w / 2:.0f}" y="{y - h / 2:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{min(h / 2, 16):.0f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
    subfs = subfs or fs * 0.7
    ty = y + fs * 0.35 - (subfs * 0.55 if sub else 0)
    o.append(f'<text x="{x:.0f}" y="{ty:.0f}" fill="{ink}" font-size="{fs:.0f}" font-weight="700" text-anchor="middle">{esc(lab)}</text>')
    if sub:
        o.append(f'<text x="{x:.0f}" y="{ty + subfs * 1.15:.0f}" fill="#1E2433" font-size="{subfs:.0f}" text-anchor="middle">{esc(sub)}</text>')
    if dot:
        o.append(f'<circle cx="{x + w / 2 - 4:.0f}" cy="{y - h / 2 + 4:.0f}" r="{fs * 0.4:.0f}" fill="{dot}" stroke="{DARK}" stroke-width="3"/>')

def relax(boxes, iters=900, pad=6, pull=0.02):
    """push overlapping label boxes apart; each pulled gently back towards its anchor (ax, ay)"""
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
                        if not a.get('fix'): a['x'] += s
                        if not b.get('fix'): b['x'] -= s
                    else:
                        s = (1 if a['y'] >= b['y'] else -1) * oy / 2
                        if not a.get('fix'): a['y'] += s
                        if not b.get('fix'): b['y'] -= s
        for b in boxes:
            if not b.get('fix'):
                b['x'] += (b['ax'] - b['x']) * pull; b['y'] += (b['ay'] - b['y']) * pull
        if not moved: break

# ------------------------------------------------------------------ the six drives (the circle)
# The game already sorts every hero into one of six roles (heroes*.js `role`): tank, melee, ranged, skirmish, caster,
# support. The circle's six directions are those roles, named by what a unit likes to DO. Angle: degrees clockwise
# from the top. Order chosen so neighbours share behaviour (Hunt next to Trick: your ranger to rogue drift).
DRIVES = [
    # id, label, angle, colour, game role, plain title (first weapon), what it does
    ('G', 'Guard', 0, '#5B82BC', 'tank', 'Watchman', 'stands in front, takes the hits, keeps friends safe'),
    ('S', 'Strike', 60, '#C2563D', 'melee', 'Brawler', 'charges in and hits hard up close'),
    ('H', 'Hunt', 120, '#6E9C45', 'ranged', 'Hunter', 'picks targets from far off'),
    ('T', 'Trick', 180, '#3E9C8E', 'skirmish', 'Thief', 'slips round, strikes from behind, steals, dodges'),
    ('C', 'Cast', 240, '#7C5CBC', 'caster', 'Apprentice', 'hurts and bends the fight with spells'),
    ('M', 'Mend', 300, '#C9A23A', 'support', 'Healer', 'heals, shields and lifts friends'),
]
DRIVE = {d[0]: d for d in DRIVES}

def drive_vec(w):
    """w: {'G': 1, 'M': .6}: a unit's drive weights -> (angle deg, commitment 0..1)"""
    x = sum(v * math.sin(math.radians(DRIVE[k][2])) for k, v in w.items())
    y = sum(v * math.cos(math.radians(DRIVE[k][2])) for k, v in w.items())
    tot = sum(w.values()) or 1
    return (math.degrees(math.atan2(x, y)) % 360, math.hypot(x, y) / tot)

def polar(cx, cy, r, a):
    t = math.radians(a)
    return cx + r * math.sin(t), cy - r * math.cos(t)

# ------------------------------------------------------------------ schools (section 3)
SCHOOL_COL = {
    'Elemental': '#F0803C', 'Radiant': '#F2CF52', 'Death': '#7FD08A', 'Occult': '#D0507A', 'Hex': '#B07AD8',
    'Spirit': '#5FC9C0', 'Illusion': '#E59AF0', 'Song': '#F29AC8', 'Mind': '#8AB8F8', 'Alchemy': '#B8D84A',
    'Wild': '#C79A5E', 'Shadow': '#7A86A8', 'Runes': '#6FD8F0', 'Artifice': '#D8B48A', 'Fortune': '#F0E0A0',
}

# The 59 heroes as landmarks: drive weights (game role = 1.0, then my read of what their skills lean to) and school.
# Griffon is on it (he's a man in a winged helm); only The Mob is not (a crowd of peasants).
HEROES = [
    ('Old Guard', {'G': 1, 'S': .4}, None), ('Bulwark', {'G': 1}, None), ('Dame', {'G': 1, 'S': .3, 'T': .2}, None),
    ('Griffon', {'G': 1, 'S': .3, 'M': .3}, None), ('Paladin', {'G': 1, 'M': .6}, 'Radiant'), ('Tower', {'G': 1}, None),
    ('Warden', {'G': 1, 'T': .3}, 'Runes'),
    ('Granny Reaper', {'S': 1, 'C': .4}, 'Death'), ('Bearskin', {'S': 1, 'G': .4}, 'Wild'), ('Berserker', {'S': 1}, None),
    ('Digger', {'S': 1, 'C': .3, 'T': .2}, 'Elemental'), ('Gladiator', {'S': 1, 'H': .4}, None),
    ('Haymaker', {'S': 1, 'G': .2, 'T': .2}, None), ('Monk', {'S': 1, 'G': .3, 'M': .2}, 'Spirit'),
    ('Samurai', {'S': 1, 'T': .3}, None), ('Warhelm', {'S': 1, 'C': .3}, 'Elemental'), ('Werewolf', {'S': 1, 'T': .3}, 'Wild'),
    ('Wildmane', {'S': 1}, None),
    ('Javelin Huntress', {'H': 1, 'S': .4}, None), ('Ranger', {'H': 1}, None), ('Crossbowman', {'H': 1, 'G': .4}, None),
    ('Engineer', {'H': 1, 'G': .3, 'C': .2}, 'Artifice'), ('Falconer', {'H': 1, 'T': .2}, 'Wild'),
    ('Grenadier', {'H': 1, 'C': .4}, 'Alchemy'), ('Harpooner', {'H': 1, 'S': .3}, 'Elemental'), ('Marksman', {'H': 1}, None),
    ('Ninja', {'H': 1, 'T': .6}, 'Shadow'), ('Slinger', {'H': 1, 'T': .2}, None), ('Trapper', {'H': 1, 'T': .4}, 'Artifice'),
    ('Bandit', {'T': 1, 'S': .3}, 'Fortune'), ('Jester', {'T': 1, 'C': .4}, 'Illusion'), ('Pirate', {'T': 1, 'S': .3, 'H': .3}, 'Fortune'),
    ('Shade', {'T': 1, 'C': .3}, 'Shadow'), ('Twinfang', {'T': 1, 'S': .2}, None),
    ('Plague Doctor', {'C': 1, 'M': .4}, 'Alchemy'), ('Air Mage', {'C': 1, 'T': .3}, 'Elemental'),
    ('Earth Mage', {'C': 1, 'G': .4}, 'Elemental'), ('Frost Mage', {'C': 1, 'H': .2}, 'Elemental'),
    ('Storm Mage', {'C': 1, 'H': .3}, 'Elemental'), ('Alchemist', {'C': 1, 'H': .3, 'M': .2}, 'Alchemy'),
    ('Cultist', {'C': 1, 'S': .3}, 'Occult'), ('Necromancer', {'C': 1, 'T': .2}, 'Death'), ('Pyromancer', {'C': 1}, 'Elemental'),
    ('Telekinetic', {'C': 1, 'G': .2}, 'Mind'), ('Warlock', {'C': 1, 'T': .2}, 'Occult'), ('Witch', {'C': 1, 'T': .4}, 'Hex'),
    ('Water Mage', {'M': 1, 'C': .6}, 'Elemental'), ('Grandpa Sickle', {'M': 1, 'S': .4}, None), ('Bard', {'M': 1, 'T': .2}, 'Song'),
    ('Beekeeper', {'M': 1, 'H': .3}, 'Wild'), ('Chef', {'M': 1, 'G': .2}, 'Alchemy'), ('Cleric', {'M': 1, 'C': .3}, 'Radiant'),
    ('Clockmaker', {'M': 1, 'C': .4, 'G': .3}, 'Mind'), ('Druid', {'M': 1, 'C': .4, 'S': .25}, 'Elemental'),
    ('Enchantress', {'M': 1, 'T': .4, 'C': .2}, 'Illusion'), ('Quartermaster', {'M': 1, 'G': .4}, 'Artifice'),
    ('Seer', {'M': 1, 'C': .3, 'T': .25}, 'Mind'), ('Shaman', {'M': 1, 'C': .2, 'S': .2}, 'Spirit'),
    ('Valkyrie', {'M': 1, 'S': .4, 'G': .3}, 'Radiant'),
]
