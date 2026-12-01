# Round 22, lane creator22b: the weapon map and the armour map (neighbours), docs/creator22b/weapons.svg, armour.svg.
# A plan picture only.   python tools/creator22b/maps.py
import os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'creator22b')
BG, INK, DIM = '#1E2433', '#E9ECF2', '#AEB6C8'
FONT = 'Segoe UI, Helvetica, Arial, sans-serif'
K = '#10131B'; HI = '#FFD84A'
TOOL = '#C9B48A'
TRAIT_COL = {'sharp': '#7FB0E0', 'blunt': '#D99A5A', 'shot': '#8CCB7A', 'focus': '#B48AE0', 'tool': TOOL}

def tw(s, fs): return len(s) * fs * 0.58 + fs * 0.9

# name: (x, y, kind, traits line)   kind colours the pill; traits: speed, reach, spread
W = {
 # the peasant's own tools, in the middle
 'Bare hands': (800, 690, 'tool', ''), 'Pitchfork': (690, 470, 'tool', ''), 'Billhook': (880, 460, 'tool', ''),
 'Sickle': (1070, 470, 'tool', ''), 'Hatchet': (1110, 610, 'tool', ''), 'Wood club': (1060, 760, 'tool', ''),
 'Grain flail': (980, 900, 'tool', ''), 'Walking stick': (810, 945, 'tool', ''), 'Crude bow': (570, 890, 'tool', ''),
 'Sling': (480, 790, 'tool', ''), 'Kitchen knife': (560, 650, 'tool', ''), 'Wooden sword': (480, 535, 'tool', ''),
 # polearms, top
 'Javelin': (560, 160, 'sharp', 'thrown, line'), 'Spear': (700, 300, 'sharp', 'mid, reach, line'),
 'Trident': (440, 290, 'sharp', 'mid, reach, 3 points'), 'Harpoon': (200, 200, 'sharp', 'thrown, pulls'),
 'Halberd': (930, 300, 'sharp', 'slow, reach, sweep'), 'Scythe': (1070, 170, 'sharp', 'slow, reach, sweep'),
 'Poleaxe': (1290, 250, 'blunt', 'slow, reach, crush'),
 # axes and blunt, right
 'Axe': (1270, 440, 'sharp', 'slow, close, cleave'), 'Great axe': (1490, 430, 'sharp', 'very slow, sweep'),
 'Mace': (1270, 690, 'blunt', 'mid, close, single'), 'Warhammer': (1480, 580, 'blunt', 'slow, crush'),
 'Maul': (1480, 740, 'blunt', 'very slow, area'), 'War flail': (1230, 880, 'blunt', 'mid, reach, wraps'),
 'Chain': (1450, 920, 'blunt', 'reach, binds'),
 # blades, left
 'Greatsword': (170, 330, 'sharp', 'slow, sweep'), 'Sword': (330, 450, 'sharp', 'mid, close, single'),
 'Sabre': (170, 570, 'sharp', 'fast, close, single'), 'Curved blade': (130, 680, 'sharp', 'fast, draw-cut'),
 'Dagger': (360, 720, 'sharp', 'fast, close, single'), 'Throwing knives': (160, 820, 'sharp', 'fast, thrown'),
 'Fist weapons': (790, 815, 'blunt', 'fast, close'),
 # shooting and thrown, bottom left
 'Bombs and flasks': (330, 910, 'shot', 'thrown, area'), 'Bow': (520, 1060, 'shot', 'mid, far, single'),
 'Longbow': (380, 1180, 'shot', 'slow, very far'), 'Crossbow': (250, 1030, 'shot', 'slow, far, pierce'),
 'Gun': (110, 1130, 'shot', 'slow, far, bang'), 'Quarterstaff': (640, 1180, 'blunt', 'mid, reach, sweep'),
 # foci, bottom right
 'Staff': (880, 1070, 'focus', 'spells heavier'), 'Orb': (880, 1190, 'focus', 'spells wider'),
 'Wand': (1100, 1170, 'focus', 'spells quicker'), 'Book': (1100, 1050, 'focus', 'spells longer'),
}
E = [('Pitchfork', 'Spear'), ('Pitchfork', 'Trident'), ('Spear', 'Trident'), ('Trident', 'Harpoon'), ('Spear', 'Javelin'),
     ('Spear', 'Halberd'), ('Billhook', 'Halberd'), ('Halberd', 'Axe'), ('Halberd', 'Poleaxe'), ('Halberd', 'Scythe'),
     ('Sickle', 'Scythe'), ('Poleaxe', 'Warhammer'), ('Hatchet', 'Axe'), ('Axe', 'Great axe'), ('Wood club', 'Mace'),
     ('Mace', 'Warhammer'), ('Warhammer', 'Maul'), ('Grain flail', 'War flail'), ('War flail', 'Chain'), ('Mace', 'War flail'),
     ('Walking stick', 'Quarterstaff'), ('Walking stick', 'Staff'), ('Staff', 'Wand'), ('Staff', 'Orb'),
     ('Wand', 'Book'), ('Wooden sword', 'Sword'), ('Sword', 'Greatsword'), ('Sword', 'Sabre'),
     ('Sabre', 'Curved blade'), ('Kitchen knife', 'Dagger'), ('Dagger', 'Sword'), ('Dagger', 'Throwing knives'),
     ('Bare hands', 'Fist weapons'), ('Crude bow', 'Bow'), ('Bow', 'Longbow'), ('Bow', 'Crossbow'), ('Crossbow', 'Gun'),
     ('Sling', 'Bombs and flasks'), ('Throwing knives', 'Bombs and flasks')]
PATH = [('Spear', 'Halberd'), ('Halberd', 'Axe')]

def weapons():
    Wd, Hd = 1600, 1400
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {Wd} {Hd}" width="{Wd}" height="{Hd}" font-family="{FONT}">',
         f'<rect width="{Wd}" height="{Hd}" fill="{BG}"/>',
         f'<text x="28" y="56" fill="{INK}" font-size="40" font-weight="700">The weapon map: neighbours</text>',
         f'<text x="28" y="98" fill="{DIM}" font-size="27">Middle: the peasant\'s own tools. A line joins two weapons close enough to swap cheaply.</text>']
    for a, b in E:
        (x1, y1), (x2, y2) = W[a][:2], W[b][:2]
        hi = (a, b) in PATH
        o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{HI if hi else "#7C86A0"}" stroke-width="{12 if hi else 4}" opacity="{1 if hi else 0.8}"/>')
    # Spear to Axe without the halberd: crossed out
    o.append(f'<path d="M 700 300 Q 1000 420 1270 440" fill="none" stroke="#E0605A" stroke-width="4" stroke-dasharray="8 8"/>')
    o.append(f'<text x="990" y="410" fill="#E0605A" font-size="26" font-weight="700" text-anchor="middle">✕ far</text>')
    for n, (x, y, kind, tr) in W.items():
        fs = 27 if kind == 'tool' else 28
        h = fs + 20 + (21 if tr else 0)
        w = max(tw(n, fs), tw(tr, 19) if tr else 0)
        o.append(f'<rect x="{x - w / 2:.0f}" y="{y - h / 2:.0f}" width="{w:.0f}" height="{h:.0f}" rx="16" fill="{TRAIT_COL[kind]}" stroke="{K}" stroke-width="3"/>')
        ty = y + fs * 0.35 - (10 if tr else 0)
        o.append(f'<text x="{x}" y="{ty:.0f}" fill="{K}" font-size="{fs}" font-weight="700" text-anchor="middle">{n}</text>')
        if tr: o.append(f'<text x="{x}" y="{ty + 24:.0f}" fill="#1E2433" font-size="19" text-anchor="middle">{tr}</text>')
    o.append(f'<text x="870" y="240" fill="{HI}" font-size="27" font-weight="700" text-anchor="middle">your example: spear, halberd, axe</text>')
    # key
    ky = 1255
    for i, (lab, c) in enumerate((('farm tool', TOOL), ('sharp', TRAIT_COL['sharp']), ('blunt', TRAIT_COL['blunt']), ('shooting, thrown', TRAIT_COL['shot']), ('spell focus', TRAIT_COL['focus']))):
        x = 40 + i * 300
        o.append(f'<rect x="{x}" y="{ky - 24}" width="34" height="30" rx="8" fill="{c}" stroke="{K}" stroke-width="3"/>')
        o.append(f'<text x="{x + 46}" y="{ky}" fill="{DIM}" font-size="27">{lab}</text>')
    o.append(f'<text x="28" y="{ky + 60}" fill="{INK}" font-size="28">Practice carries: all of it to the same weapon, half to a neighbour, a quarter two lines away, none further.</text>')
    o.append(f'<text x="28" y="{ky + 102}" fill="{DIM}" font-size="26">Under each name: speed, reach, spread. A skill asks for traits (\"sharp and sweeps\"), so neighbours share skills.</text>')
    o.append('</svg>')
    open(os.path.join(OUT, 'weapons.svg'), 'w', encoding='utf-8').write('\n'.join(o))

A = {  # name: (x, y, weight)
 'Sack tunic': (150, 520, 'light'),
 'Robe': (420, 200, 'light'), 'Trimmed robe': (700, 200, 'light'), 'Mantled robe': (980, 200, 'light'), 'Battle robe': (1260, 200, 'medium'),
 'Leather jerkin': (420, 380, 'light'), 'Studded leather': (700, 380, 'medium'), 'Scale coat': (980, 380, 'medium'), 'Fine scale': (1260, 380, 'medium'),
 'Padded coat': (420, 560, 'light'), 'Crude knight armour': (700, 560, 'medium'), 'Knight armour': (980, 560, 'heavy'), 'Good iron armour': (1260, 560, 'heavy'),
 'Hide wrap': (420, 740, 'light'), 'Pelt mantle': (700, 740, 'light'), 'Bear pelt': (980, 740, 'medium'),
 'Dragon scale': (1460, 470, 'legend'), 'Legendary iron': (1460, 650, 'legend'), 'Archmage robe': (1460, 200, 'legend'),
}
AE = [('Sack tunic', 'Robe'), ('Sack tunic', 'Leather jerkin'), ('Sack tunic', 'Padded coat'), ('Sack tunic', 'Hide wrap'),
      ('Robe', 'Trimmed robe'), ('Trimmed robe', 'Mantled robe'), ('Mantled robe', 'Battle robe'), ('Mantled robe', 'Archmage robe'),
      ('Leather jerkin', 'Studded leather'), ('Studded leather', 'Scale coat'), ('Scale coat', 'Fine scale'), ('Fine scale', 'Dragon scale'),
      ('Padded coat', 'Crude knight armour'), ('Crude knight armour', 'Knight armour'), ('Knight armour', 'Good iron armour'),
      ('Good iron armour', 'Legendary iron'), ('Good iron armour', 'Dragon scale'), ('Hide wrap', 'Pelt mantle'), ('Pelt mantle', 'Bear pelt'),
      ('Pelt mantle', 'Studded leather'), ('Studded leather', 'Crude knight armour'), ('Battle robe', 'Knight armour'), ('Bear pelt', 'Scale coat')]
WCOL = {'light': '#C9B48A', 'medium': '#AEB6C8', 'heavy': '#8C97AD', 'legend': '#F2CF52'}

def armour():
    Wd, Hd = 1600, 980
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {Wd} {Hd}" width="{Wd}" height="{Hd}" font-family="{FONT}">',
         f'<rect width="{Wd}" height="{Hd}" fill="{BG}"/>',
         f'<text x="28" y="56" fill="{INK}" font-size="40" font-weight="700">The armour map: the same idea for what you wear</text>',
         f'<text x="28" y="98" fill="{DIM}" font-size="27">Left to right: lighter to heavier. A line: a neighbour, cheap to move to. Gold: from bosses only.</text>']
    for a, b in AE:
        (x1, y1), (x2, y2) = A[a][:2], A[b][:2]
        o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#7C86A0" stroke-width="4" opacity="0.85"/>')
    for n, (x, y, wt) in A.items():
        fs = 25; w = tw(n, fs); h = 50
        o.append(f'<rect x="{x - w / 2:.0f}" y="{y - h / 2}" width="{w:.0f}" height="{h}" rx="16" fill="{WCOL[wt]}" stroke="{K}" stroke-width="3"/>')
        o.append(f'<text x="{x}" y="{y + 9}" fill="{K}" font-size="{fs}" font-weight="700" text-anchor="middle">{n}</text>')
    for i, (lab, wt) in enumerate((('light', 'light'), ('medium', 'medium'), ('heavy', 'heavy'), ('legendary', 'legend'))):
        x = 40 + i * 260
        o.append(f'<rect x="{x}" y="846" width="34" height="30" rx="8" fill="{WCOL[wt]}" stroke="{K}" stroke-width="3"/><text x="{x + 46}" y="870" fill="{DIM}" font-size="27">{lab}</text>')
    o.append(f'<text x="28" y="930" fill="{INK}" font-size="27">Armour training carries like weapon practice: heavier than you are trained for slows you and your spells.</text>')
    o.append('</svg>')
    open(os.path.join(OUT, 'armour.svg'), 'w', encoding='utf-8').write('\n'.join(o))

weapons(); armour(); print('maps written')
