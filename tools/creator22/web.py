# Round 22, lane creator22: draws the peasant-to-role web for docs/creator22.md (docs/creator22-web.svg).
# A plan picture only; nothing in the game reads it. python tools/creator22/web.py
import math, os
W = H = 1240; CX = CY = 620
R = [0, 185, 345, 500]
COL = {'p': '#C9B48A', 'war': '#C0624A', 'wild': '#5E9E5A', 'shadow': '#8A6AB8', 'holy': '#D9B23A', 'arc': '#4F86C6', 'tool': '#A07A4A'}
# id: (label, ring, angle deg (0 = top, clockwise), family)
N = {
 'peasant': ('Peasant', 0, 0, 'p'),
 'militia': ('Militia', 1, 0, 'war'), 'brawler': ('Brawler', 1, 51, 'war'), 'farm': ('Farmhand', 1, 103, 'tool'),
 'hunter': ('Hunter', 1, 154, 'wild'), 'cutpurse': ('Cutpurse', 1, 206, 'shadow'), 'hedge': ('Hedge-witch', 1, 257, 'wild'),
 'acolyte': ('Acolyte', 1, 309, 'holy'),
 'knight': ('Knight', 2, 345, 'war'), 'guard': ('Guard', 2, 16, 'war'), 'barb': ('Barbarian', 2, 44, 'war'), 'monk': ('Monk', 2, 72, 'holy'),
 'reaper': ('Reaper', 2, 100, 'tool'), 'tinker': ('Tinker', 2, 128, 'tool'), 'ranger': ('Ranger', 2, 157, 'wild'),
 'duelist': ('Duelist', 2, 188, 'shadow'), 'rogue': ('Rogue', 2, 216, 'shadow'), 'occult': ('Occultist', 2, 243, 'shadow'),
 'druid': ('Druid', 2, 266, 'wild'), 'mage': ('Mage', 2, 290, 'arc'), 'priest': ('Priest', 2, 317, 'holy'),
 'paladin': ('Paladin', 3, 330, 'holy'), 'warlord': ('Warlord', 3, 356, 'war'), 'bastion': ('Bastion', 3, 22, 'war'),
 'berserk': ('Berserker', 3, 48, 'war'), 'engineer': ('Engineer', 3, 128, 'tool'), 'tide': ('Tide Hunter', 3, 158, 'arc'),
 'assassin': ('Assassin', 3, 214, 'shadow'), 'necro': ('Necromancer', 3, 243, 'shadow'), 'archmage': ('Archmage', 3, 274, 'arc'),
 'spellblade': ('Spellblade', 3, 304, 'arc'),
}
E = [('peasant', k) for k in ['militia', 'brawler', 'farm', 'hunter', 'cutpurse', 'hedge', 'acolyte']] + [
 ('militia', 'knight'), ('militia', 'guard'), ('brawler', 'barb'), ('brawler', 'monk'), ('farm', 'reaper'), ('farm', 'tinker'),
 ('hunter', 'ranger'), ('cutpurse', 'duelist'), ('cutpurse', 'rogue'), ('hedge', 'occult'), ('hedge', 'druid'), ('acolyte', 'priest'),
 ('knight', 'paladin'), ('knight', 'warlord'), ('guard', 'bastion'), ('barb', 'berserk'), ('tinker', 'engineer'), ('ranger', 'tide'),
 ('rogue', 'assassin'), ('occult', 'necro'), ('mage', 'archmage'), ('mage', 'spellblade')]
OV = [('acolyte', 'mage'), ('hedge', 'mage'), ('priest', 'paladin'), ('hunter', 'tinker'), ('brawler', 'guard'),
      ('cutpurse', 'occult'), ('knight', 'spellblade')]
def pos(k):
    _, r, a, _f = N[k]; t = math.radians(a)
    return CX + R[r] * math.sin(t), CY - R[r] * math.cos(t)
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Segoe UI, Helvetica, Arial, sans-serif">',
     f'<rect width="{W}" height="{H}" fill="#1E2433"/>']
for i, lv in [(1, 'level 3'), (2, 'level 6'), (3, 'level 10')]:
    o.append(f'<circle cx="{CX}" cy="{CY}" r="{R[i]}" fill="none" stroke="#3A4358" stroke-width="2"/>')
def curve(a, b, dash):
    (x1, y1), (x2, y2) = pos(a), pos(b)
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    # bow overlap links out away from the middle a little so they read as cross-links
    if dash:
        dx, dy = mx - CX, my - CY; d = math.hypot(dx, dy) or 1; mx += dx / d * 40; my += dy / d * 40
    return f'<path d="M {x1:.0f} {y1:.0f} Q {mx:.0f} {my:.0f} {x2:.0f} {y2:.0f}" fill="none" ' + (
        'stroke="#E8D9A8" stroke-width="3" stroke-dasharray="9 8" opacity="0.75"/>' if dash else 'stroke="#AEB6C8" stroke-width="4" opacity="0.8"/>')
for a, b in E: o.append(curve(a, b, False))
for a, b in OV: o.append(curve(a, b, True))
for k, (lab, r, a, fam) in N.items():
    x, y = pos(k); fs = 34 if r == 0 else 25 if r < 3 else 24
    w = max(96, len(lab) * fs * 0.56 + 26); h = fs + 22
    o.append(f'<rect x="{x - w / 2:.0f}" y="{y - h / 2:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{h / 2:.0f}" fill="{COL[fam]}" stroke="#10131B" stroke-width="4"/>')
    o.append(f'<text x="{x:.0f}" y="{y + fs * 0.35:.0f}" fill="#10131B" font-size="{fs}" font-weight="700" text-anchor="middle">{lab}</text>')
o.append(f'<text x="30" y="46" fill="#E9ECF2" font-size="30" font-weight="700">Peasant to role: a web, not a tree</text>')
o.append(f'<text x="30" y="82" fill="#AEB6C8" font-size="21">Solid: the usual next step. Dashed: an overlap (two ways in).</text>')
o.append(f'<text x="30" y="{H - 52}" fill="#AEB6C8" font-size="21">Some lines stop early (Reaper, Monk, Druid); Mage goes on to Archmage.</text>')
o.append(f'<text x="30" y="{H - 22}" fill="#AEB6C8" font-size="21">Fire, frost, storm, water, earth, air are themes on a role, not roles of their own.</text>')
o.append(f'<text x="{W - 30}" y="46" fill="#AEB6C8" font-size="21" text-anchor="end">Rings: level 3, level 6, level 10</text>')
o.append('</svg>')
out = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'creator22-web.svg')
open(out, 'w', encoding='utf-8').write('\n'.join(o))
print('wrote', os.path.normpath(out))
