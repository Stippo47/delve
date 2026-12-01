# Round 22, lane creator22b: the schools sheet and the layers example (docs/creator22b/schools.svg, layers.svg).
# A plan picture only.   python tools/creator22b/cards.py
import os, math, sys
sys.path.insert(0, os.path.dirname(__file__))
from tri import SCHOOL_COL, mix_col
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'creator22b')
BG, INK, DIM, CARD = '#1E2433', '#E9ECF2', '#AEB6C8', '#252C3E'
FONT = 'Segoe UI, Helvetica, Arial, sans-serif'
K = '#10131B'

SCHOOLS = [
 ('Elemental', 'yours', 'Raw force from six elements that mix: wet freezes faster, wet carries shock, water puts out fire.',
  'burn, wet, chill and freeze, shock, stagger (earth), knock-back (air)', 'the element on the focus head and hems: flame, drop, crystal, bolt, swirl, stone',
  'the six elemental Mages; Warhelm (storm), Harpooner (water), Digger (earth)'),
 ('Radiant', 'yours', 'Heals, shields and smites. Hurts the undead more.', 'Radiance', 'gold trim, sun discs, white cloth, a soft halo',
  'Cleric, Paladin, Valkyrie'),
 ('Dark', 'yours', 'Raises the dead, drains life, curses so the foe can\'t heal.', 'Cursed, Bleeding', 'bone charms, skulls, green soul fire, ragged black',
  'Necromancer, Granny Reaper; Plague Doctor (overlap)'),
 ('Occult', 'yours', 'Pays with its own health for power, calls imps, hexes.', 'Hex (frog), Cursed', 'horns, sigils, candles, red-violet flame',
  'Warlock, Cultist, Witch'),
 ('Spirit', 'yours', 'Totems, spirit beasts, roots and growth, links friends together.', 'Entangle; spirit summons', 'feathers, masks, beads, pelts, teal wisps',
  'Shaman, Druid; Bearskin, Werewolf, Monk (overlap)'),
 ('Illusion', 'yours', 'Copies, swaps, charm, confusion, darkness. Wins by tricking.', 'Charm, Confused, Fear', 'masks, a mirror shimmer, doubled outlines, pink-violet',
  'Enchantress; Shade, Jester, Ninja (overlap)'),
 ('Song', 'mine', 'Sung buffs and sleep. Works by being heard: Silence stops it.', 'Sleepy; buffs to friends', 'an instrument as the focus: lute, drum, horn',
  'Bard; the war drum and choir foes'),
 ('Mind', 'mine', 'Moves things and bends time. Control with no element.', 'Slowed, Lifted', 'floating stones and gears, clock faces, pale rings',
  'Telekinetic, Clockmaker, Seer'),
]
ELEM = [('fire', '#F0803C'), ('water', '#4FA3E0'), ('frost', '#BDEBFF'), ('storm', '#F2E05A'), ('air', '#D8E8E0'), ('earth', '#A07A4A')]

def wrap(s, n):
    out, line = [], ''
    for w in s.split():
        if len(line) + len(w) + 1 > n: out.append(line); line = w
        else: line = (line + ' ' + w).strip()
    if line: out.append(line)
    return out

def schools():
    Wd, CW, CH = 1500, 720, 420
    Hd = 170 + 4 * (CH + 20) + 70
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {Wd} {Hd}" width="{Wd}" height="{Hd}" font-family="{FONT}">',
         f'<rect width="{Wd}" height="{Hd}" fill="{BG}"/>',
         f'<text x="28" y="56" fill="{INK}" font-size="40" font-weight="700">Schools of magic</text>',
         f'<text x="28" y="100" fill="{DIM}" font-size="27">Six from your list, two I added (marked). Elemental is one school; you focus on an element inside it.</text>',
         f'<text x="28" y="140" fill="{DIM}" font-size="27">Bombs, brews and machines are not a school: they are kit (craft), as the game already treats them.</text>']
    for i, (name, who, does, stat, look, seed) in enumerate(SCHOOLS):
        x = 20 + (i % 2) * (CW + 20); y = 170 + (i // 2) * (CH + 20); c = SCHOOL_COL[name]
        o.append(f'<rect x="{x}" y="{y}" width="{CW}" height="{CH}" rx="18" fill="{CARD}" stroke="{c}" stroke-width="4"/>')
        o.append(f'<rect x="{x}" y="{y}" width="{CW}" height="64" rx="18" fill="{c}"/><rect x="{x}" y="{y + 40}" width="{CW}" height="24" fill="{c}"/>')
        o.append(f'<text x="{x + 24}" y="{y + 45}" fill="{K}" font-size="36" font-weight="800">{name}</text>')
        if who == 'mine': o.append(f'<text x="{x + CW - 24}" y="{y + 44}" fill="{K}" font-size="25" font-weight="700" text-anchor="end">my addition</text>')
        yy = y + 102
        for ln in wrap(does, 50):
            o.append(f'<text x="{x + 24}" y="{yy}" fill="{INK}" font-size="27" font-weight="600">{ln}</text>'); yy += 34
        yy += 6
        for lab, txt in (('statuses', stat), ('look', look), ('from today', seed)):
            lines = wrap(txt, 46)
            o.append(f'<text x="{x + 24}" y="{yy}" fill="{c}" font-size="24" font-weight="700">{lab}</text>')
            for ln in lines:
                o.append(f'<text x="{x + 170}" y="{yy}" fill="{DIM}" font-size="24">{ln}</text>'); yy += 30
            yy += 6
        if name == 'Elemental':
            ex = x + 24
            for e, ec in ELEM:
                w = len(e) * 15 + 30
                o.append(f'<rect x="{ex}" y="{y + CH - 52}" width="{w}" height="36" rx="12" fill="{ec}" stroke="{K}" stroke-width="2"/>')
                o.append(f'<text x="{ex + w / 2}" y="{y + CH - 26}" fill="{K}" font-size="23" font-weight="700" text-anchor="middle">{e}</text>')
                ex += w + 10
    o.append(f'<text x="28" y="{Hd - 26}" fill="{DIM}" font-size="26">A school shows as shapes on the focus, trim and hems; colour alone never marks it.</text>')
    o.append('</svg>')
    open(os.path.join(OUT, 'schools.svg'), 'w', encoding='utf-8').write('\n'.join(o))

EXAMPLES = [
 ('Harpooner', 296, {'attack': 30, 'defence': 10, 'support': 0, 'utility': 60}, 'Thrown', 'Trident: sharp, mid speed, reach, one target',
  'Elemental, water', ['Reel In (thrown, hooked head)', 'Rogue Wave (water)', 'Brace (reach)']),
 ('Paladin', 18, {'attack': 20, 'defence': 50, 'support': 30, 'utility': 0}, 'Shield and blade', 'Arming sword: sharp, mid, close, one target',
  'Radiant', ['Shield Bash (needs a shield)', 'Consecrate (Radiant)', 'Guard (defence)']),
 ('Cleric', 42, {'attack': 15, 'defence': 15, 'support': 70, 'utility': 0}, 'none: hands hold a focus', 'Staff (focus): spells heavier',
  'Radiant', ['Mending Ray (Radiant, support)', 'Sanctuary (Radiant, defence)', 'Smite (Radiant, attack)']),
]
PCOL = {'attack': '#E0605A', 'defence': '#7FB0E0', 'support': '#8CCB7A', 'utility': '#F2CF52'}

def layers():
    Wd, Hd = 1500, 1420
    CW = 470
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {Wd} {Hd}" width="{Wd}" height="{Hd}" font-family="{FONT}">',
         f'<rect width="{Wd}" height="{Hd}" fill="{BG}"/>',
         f'<text x="28" y="56" fill="{INK}" font-size="40" font-weight="700">The layers on one unit</text>',
         f'<text x="28" y="100" fill="{DIM}" font-size="27">Paladin and Cleric share a school (Radiant) but not a purpose. Purpose is its own layer, not the triangle.</text>']
    rows = [('1  triangle spot', 150), ('2  purpose', 470), ('3  fighting style', 760), ('4  weapon traits', 880), ('5  school', 1040), ('next skills it is offered', 1160)]
    for i, (name, ang, purp, style, weap, school, skills) in enumerate(EXAMPLES):
        x = 20 + i * (CW + 20)
        o.append(f'<rect x="{x}" y="130" width="{CW}" height="{Hd - 180}" rx="18" fill="{CARD}" stroke="{mix_col(ang)}" stroke-width="4"/>')
        o.append(f'<text x="{x + CW / 2}" y="186" fill="{INK}" font-size="40" font-weight="800" text-anchor="middle">{name}</text>')
        # 1 triangle
        cx, cy, R = x + CW / 2, 390, 105
        pts = ' '.join(f'{cx + R * math.sin(math.radians(a)):.0f},{cy - R * math.cos(math.radians(a)):.0f}' for a in (0, 120, 240))
        o.append(f'<polygon points="{pts}" fill="#1E2433" stroke="#5A6680" stroke-width="3"/>')
        for a, lab in ((0, 'K'), (120, 'M'), (240, 'R')):
            o.append(f'<text x="{cx + (R + 24) * math.sin(math.radians(a)):.0f}" y="{cy - (R + 24) * math.cos(math.radians(a)) + 9:.0f}" fill="{DIM}" font-size="26" font-weight="700" text-anchor="middle">{lab}</text>')
        phi = min(abs(((ang - n) + 180) % 360 - 180) for n in (60, 180, 300)); r = (R / 2) / math.cos(math.radians(phi)) * 0.92
        o.append(f'<circle cx="{cx + r * math.sin(math.radians(ang)):.0f}" cy="{cy - r * math.cos(math.radians(ang)):.0f}" r="13" fill="{mix_col(ang)}" stroke="{INK}" stroke-width="3"/>')
        o.append(f'<text x="{x + 24}" y="236" fill="{DIM}" font-size="24">1  triangle spot (honed, far out)</text>')
        # 2 purpose bars
        o.append(f'<text x="{x + 24}" y="530" fill="{DIM}" font-size="24">2  purpose</text>')
        for j, (p, v) in enumerate(purp.items()):
            yy = 552 + j * 48
            o.append(f'<text x="{x + 24}" y="{yy + 24}" fill="{INK}" font-size="25">{p}</text>')
            o.append(f'<rect x="{x + 150}" y="{yy}" width="290" height="32" rx="8" fill="#1E2433"/>')
            if v: o.append(f'<rect x="{x + 150}" y="{yy}" width="{290 * v / 100:.0f}" height="32" rx="8" fill="{PCOL[p]}"/>')
        for lab, y0, txt in (('3  fighting style', 800, style), ('4  weapon and its traits', 900, weap), ('5  school', 1030, school)):
            o.append(f'<text x="{x + 24}" y="{y0}" fill="{DIM}" font-size="24">{lab}</text>')
            for k, ln in enumerate(wrap(txt, 30)):
                o.append(f'<text x="{x + 24}" y="{y0 + 40 + k * 34}" fill="{INK}" font-size="28" font-weight="600">{ln}</text>')
        o.append(f'<text x="{x + 24}" y="1150" fill="{DIM}" font-size="24">skills these layers let it learn</text>')
        for k, sk in enumerate(skills):
            for m, ln in enumerate(wrap(sk, 32)):
                o.append(f'<text x="{x + 24}" y="{1190 + k * 50 + m * 30}" fill="{INK}" font-size="26">{"• " if m == 0 else "   "}{ln}</text>')
    o.append(f'<text x="28" y="{Hd - 20}" fill="{DIM}" font-size="26">A level-up offers three skills whose layers the unit meets, leaning to what it already uses.</text>')
    o.append('</svg>')
    open(os.path.join(OUT, 'layers.svg'), 'w', encoding='utf-8').write('\n'.join(o))

schools(); layers(); print('cards written')
