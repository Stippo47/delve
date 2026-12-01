# Round 22, lane creator22b: draws the four step ladders (peasant to archer, soldier, apprentice, thief) as top-down
# SKETCH figures, one new piece per level, the new piece outlined in yellow. docs/creator22b/ladder-*.svg.
# A plan picture, not game art: it shows WHICH shape changes at each step, not how the piece will be drawn.
import os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'creator22b')
BG, INK, DIM = '#1E2433', '#E9ECF2', '#AEB6C8'
FONT = 'Segoe UI, Helvetica, Arial, sans-serif'
NEW = '#FFD84A'; K = '#10131B'
SKIN = '#E0B48A'

def st(new): return f'stroke="{NEW if new else K}" stroke-width="{4.5 if new else 2.5}"'

# ---- pieces: each returns svg in figure space (head at 0,0, facing up)
def p_body(kind, new):
    s = st(new)
    if kind == 'tunic':
        return f'<ellipse cx="0" cy="10" rx="38" ry="22" fill="#B8A07A" {s}/>'
    if kind == 'padded':
        q = ''.join(f'<path d="M {-36 + i * 3} {2 + i * 8} Q 0 {8 + i * 8} {36 - i * 3} {2 + i * 8}" fill="none" stroke="#8E7E5A" stroke-width="2"/>' for i in range(4))
        return f'<ellipse cx="0" cy="10" rx="42" ry="25" fill="#CDBB8E" {s}/>' + q
    if kind == 'crude':
        return (p_body('padded', False) +
                f'<rect x="-46" y="-6" width="26" height="22" rx="3" fill="#8A8F98" {s} transform="rotate(-14 -33 5)"/>'
                f'<circle cx="31" cy="6" r="14" fill="#6E747C" {s}/>'
                f'<path d="M -22 4 L 18 6" stroke="#B89A5A" stroke-width="3" stroke-dasharray="4 3"/>')
    if kind in ('knight', 'iron'):
        b = (f'<ellipse cx="0" cy="10" rx="44" ry="26" fill="#A9B0BA" {s}/>'
             f'<line x1="0" y1="-12" x2="0" y2="34" stroke="#7B828C" stroke-width="3"/>'
             f'<ellipse cx="-34" cy="6" rx="17" ry="14" fill="#C3C9D1" {s}/><ellipse cx="34" cy="6" rx="17" ry="14" fill="#C3C9D1" {s}/>')
        if kind == 'iron':
            b += ''.join(f'<path d="M {sx * 26} {0 + i * 5} Q {sx * 34} {-4 + i * 5} {sx * 44} {2 + i * 5}" fill="none" stroke="#7B828C" stroke-width="2"/>' for sx in (-1, 1) for i in range(3))
            b += f'<path d="M -14 30 L 14 30 L 12 58 L 0 66 L -12 58 Z" fill="#E8E2CF" {s}/><circle cx="0" cy="46" r="7" fill="#F2CF52" stroke="{K}" stroke-width="2"/>'
        return b
    if kind == 'robe':
        return f'<ellipse cx="0" cy="16" rx="44" ry="34" fill="#6B5B95" {s}/><path d="M -30 40 Q 0 52 30 40" fill="none" stroke="#4E4270" stroke-width="3"/>'
    if kind in ('leather', 'studded'):
        b = f'<ellipse cx="0" cy="10" rx="40" ry="23" fill="#7A5534" {s}/><path d="M 0 -8 L 0 30" stroke="#C9A56A" stroke-width="2" stroke-dasharray="3 4"/>'
        if kind == 'studded': b += ''.join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#D8D2C2"/>' for x, y in ((-24, 4), (-14, 16), (14, 16), (24, 4), (-26, 20), (26, 20)))
        return b
    raise KeyError(kind)

def p_head(kind, new):
    s = st(new)
    hair = f'<circle cx="0" cy="0" r="16" fill="#5A3A22" stroke="{K}" stroke-width="2.5"/>'
    if kind == 'hair': return f'<circle cx="0" cy="0" r="16" fill="#5A3A22" {s}/>'
    if kind == 'hood': return f'<path d="M -18 -2 A 18 18 0 0 1 18 -2 Q 16 16 0 34 Q -16 16 -18 -2 Z" fill="#6E7B4F" {s}/><circle cx="0" cy="-4" r="9" fill="#3E4630"/>'
    if kind == 'goodhood':
        zz = ' '.join(f'L {x} {38 if i % 2 else 30}' for i, x in enumerate(range(-36, 37, 8)))
        return (f'<path d="M -38 2 Q 0 -10 38 2 {zz.replace("L 36", "L 36")} Z" fill="#4E5A36" {s}/>'
                f'<path d="M -18 -2 A 18 18 0 0 1 18 -2 Q 16 18 0 40 Q -16 18 -18 -2 Z" fill="#5F6E40" {s}/><circle cx="0" cy="-4" r="9" fill="#2E3524"/>')
    if kind == 'cowl': return f'<path d="M -21 -2 A 21 21 0 0 1 21 -2 Q 18 22 0 50 Q -18 22 -21 -2 Z" fill="#2F2A3A" {s}/><circle cx="0" cy="-5" r="10" fill="#15121C"/>'
    if kind == 'pot': return f'<circle cx="0" cy="0" r="21" fill="none" stroke="#5C6068" stroke-width="5"/><circle cx="0" cy="0" r="18" fill="#8A8F98" {s}/>'
    if kind == 'kettle': return f'<circle cx="0" cy="0" r="27" fill="#8A8F98" {s}/><circle cx="0" cy="0" r="15" fill="#A9B0BA" stroke="{K}" stroke-width="2"/>'
    if kind == 'great': return f'<rect x="-17" y="-19" width="34" height="36" rx="8" fill="#B5BCC6" {s}/><line x1="-11" y1="-10" x2="11" y2="-10" stroke="{K}" stroke-width="4"/><line x1="0" y1="-19" x2="0" y2="17" stroke="#7B828C" stroke-width="3"/>'
    if kind == 'hat': return (f'<circle cx="0" cy="2" r="30" fill="#4A3F7A" {s}/><circle cx="-2" cy="4" r="18" fill="#5A4D92" stroke="{K}" stroke-width="2"/>'
                              f'<circle cx="-4" cy="8" r="9" fill="#6A5CA6" stroke="{K}" stroke-width="2"/><path d="M -4 8 Q 6 22 -8 28" fill="none" stroke="{K}" stroke-width="3"/>')
    if kind == 'scarf': return hair + f'<path d="M -8 12 L -14 44 L -6 44 L -2 14 Z M 8 12 L 16 42 L 8 44 L 2 14 Z" fill="#9A3B3B" {s}/><path d="M -15 6 Q 0 14 15 6" fill="none" stroke="#9A3B3B" stroke-width="7"/>'
    raise KeyError(kind)

def p_back(kind, new):
    s = st(new)
    if kind == 'quiver': return f'<g transform="rotate(28 22 28)"><rect x="16" y="4" width="14" height="46" rx="5" fill="#7A5534" {s}/>' + ''.join(f'<path d="M {19 + i * 4} 4 l -2 -10 l 4 0 z" fill="#E8E2CF"/>' for i in range(3)) + '</g>'
    if kind == 'cape': return f'<path d="M -36 2 Q 0 -6 36 2 L 30 50 Q 0 58 -30 50 Z" fill="#5D4A6E" {s}/>'
    if kind == 'cloak': return f'<path d="M -40 0 Q 0 -8 40 0 L 36 66 Q 0 76 -36 66 Z" fill="#3E5A3A" {s}/>'
    if kind == 'tatter':
        zz = ' '.join(f'L {x} {72 if i % 2 else 60}' for i, x in enumerate(range(36, -37, -9)))
        return f'<path d="M -40 0 Q 0 -8 40 0 L 36 60 {zz} Z" fill="#26222F" {s}/>'
    if kind == 'mantle': return f'<ellipse cx="0" cy="8" rx="46" ry="20" fill="#3B3466" {s}/>'
    if kind == 'ember':
        zz = ' '.join(f'L {x} {64 if i % 2 else 48}' for i, x in enumerate(range(40, -41, -10)))
        return f'<path d="M -46 0 Q 0 -8 46 0 L 42 50 {zz} Z" fill="#B4472A" {s}/>'
    raise KeyError(kind)

def p_main(kind, new):
    s = st(new)
    if kind == 'none': return ''
    if kind == 'wsword': return f'<rect x="31" y="-72" width="7" height="58" rx="3" fill="#A67C4E" {s}/><rect x="25" y="-18" width="19" height="5" fill="#7A5534" stroke="{K}" stroke-width="2"/>'
    if kind == 'csword': return f'<path d="M 31 -16 L 31 -70 L 35 -80 L 39 -70 L 39 -56 L 36 -52 L 39 -48 L 39 -16 Z" fill="#8A8F98" {s}/><rect x="30" y="-18" width="10" height="10" fill="#B89A5A" stroke="{K}" stroke-width="2"/>'
    if kind == 'asword': return f'<path d="M 31 -16 L 31 -84 L 35 -94 L 39 -84 L 39 -16 Z" fill="#C3C9D1" {s}/><rect x="22" y="-20" width="26" height="6" rx="2" fill="#7B828C" stroke="{K}" stroke-width="2"/>'
    if kind == 'knife': return f'<path d="M 32 -14 L 32 -36 Q 36 -44 38 -36 L 38 -14 Z" fill="#A9B0BA" {s}/>'
    if kind == 'dagger': return f'<path d="M 32 -16 L 32 -46 L 35 -54 L 38 -46 L 38 -16 Z" fill="#C3C9D1" {s}/><rect x="27" y="-18" width="16" height="5" fill="#7B828C" stroke="{K}" stroke-width="2"/>'
    if kind == 'fang': return f'<path d="M 32 -14 Q 26 -40 42 -62 Q 36 -38 40 -14 Z" fill="#D8DDE4" {s}/>'
    if kind == 'stick': return f'<line x1="34" y1="16" x2="34" y2="-84" stroke="#7A5534" stroke-width="7" stroke-linecap="round"/><line x1="34" y1="16" x2="34" y2="-84" stroke="{NEW if new else "none"}" stroke-width="1"/>' + (f'<circle cx="34" cy="-34" r="44" fill="none" stroke="{NEW}" stroke-width="3" stroke-dasharray="6 6"/>' if new else '')
    if kind == 'staff': return f'<line x1="34" y1="18" x2="34" y2="-88" stroke="#7A5534" stroke-width="7" stroke-linecap="round"/><circle cx="34" cy="-92" r="9" fill="#8B6A42" {s}/>'
    if kind == 'crystal': return f'<line x1="34" y1="18" x2="34" y2="-84" stroke="#6B5B95" stroke-width="7" stroke-linecap="round"/><path d="M 34 -112 L 44 -94 L 34 -80 L 24 -94 Z" fill="#9FD8F0" {s}/>'
    if kind == 'flame': return (f'<line x1="34" y1="18" x2="34" y2="-84" stroke="#5A3A22" stroke-width="7" stroke-linecap="round"/>'
                                f'<path d="M 34 -122 Q 46 -104 42 -94 Q 50 -96 46 -84 L 22 -84 Q 18 -96 26 -94 Q 22 -104 34 -122 Z" fill="#F0803C" {s}/>')
    raise KeyError(kind)

def p_off(kind, new):
    s = st(new)
    if kind == 'none': return ''
    if kind == 'cbow': return f'<path d="M -44 -46 Q -58 -36 -56 -22 Q -60 -10 -46 4" fill="none" stroke="#8B6A42" stroke-width="7" stroke-linecap="round"/><path d="M -44 -46 Q -58 -36 -56 -22 Q -60 -10 -46 4" fill="none" stroke="{NEW if new else "none"}" stroke-width="2"/><line x1="-44" y1="-46" x2="-46" y2="4" stroke="#DDD" stroke-width="1.5"/>' + ring(-50, -21, 32, new)
    if kind == 'obow': return f'<path d="M -42 -64 Q -70 -22 -42 22" fill="none" stroke="#A67C4E" stroke-width="7" stroke-linecap="round"/><line x1="-42" y1="-64" x2="-42" y2="22" stroke="#DDD" stroke-width="1.5"/>' + ring(-52, -21, 46, new)
    if kind == 'gbow': return (f'<path d="M -40 -70 Q -48 -62 -54 -56 Q -72 -22 -54 14 Q -48 20 -40 28" fill="none" stroke="#6B3F22" stroke-width="7" stroke-linecap="round"/>'
                               f'<rect x="-68" y="-28" width="12" height="14" fill="#C9A56A"/><line x1="-40" y1="-70" x2="-40" y2="28" stroke="#DDD" stroke-width="1.5"/>' + ring(-52, -21, 52, new))
    if kind == 'lbow': return f'<path d="M -40 -96 Q -76 -22 -40 52" fill="none" stroke="#6B3F22" stroke-width="7" stroke-linecap="round"/><line x1="-40" y1="-96" x2="-40" y2="52" stroke="#DDD" stroke-width="1.5"/>' + ring(-54, -22, 76, new)
    if kind == 'fbow': return p_off('lbow', False) + ''.join(f'<path d="M {x} {y} l -9 -6 l 4 -9 l 9 6 z M {x} {y} l 10 -4 l -2 10 z" fill="#BDEBFF" stroke="{NEW if new else K}" stroke-width="{3 if new else 1.5}"/>' for x, y in ((-40, -96), (-40, 52)))
    if kind == 'book': return f'<rect x="-60" y="-34" width="24" height="30" rx="2" fill="#7B3B2B" {s}/><line x1="-48" y1="-34" x2="-48" y2="-4" stroke="#E8E2CF" stroke-width="2"/>'
    if kind == 'tome': return f'<rect x="-64" y="-38" width="30" height="36" rx="3" fill="#3B2E5A" {s}/><circle cx="-49" cy="-20" r="7" fill="#F0803C" stroke="{K}" stroke-width="2"/>'
    if kind == 'knife': return f'<path d="M -32 -14 L -32 -36 Q -36 -44 -38 -36 L -38 -14 Z" fill="#A9B0BA" {s}/>'
    if kind == 'dagger': return f'<path d="M -32 -16 L -32 -46 L -35 -54 L -38 -46 L -38 -16 Z" fill="#C3C9D1" {s}/><rect x="-43" y="-18" width="16" height="5" fill="#7B828C" stroke="{K}" stroke-width="2"/>'
    if kind == 'fang': return f'<path d="M -32 -14 Q -26 -40 -42 -62 Q -36 -38 -40 -14 Z" fill="#D8DDE4" {s}/>'
    if kind == 'cshield': return f'<circle cx="-46" cy="-18" r="24" fill="#8B6A42" {s}/>' + ''.join(f'<line x1="{x}" y1="-40" x2="{x}" y2="4" stroke="#5A3A22" stroke-width="2"/>' for x in (-56, -46, -36))
    if kind in ('heater', 'sun'):
        b = f'<path d="M -72 -40 L -20 -40 L -22 -14 Q -34 6 -46 14 Q -58 6 -70 -14 Z" fill="#C3C9D1" {s}/><path d="M -46 -40 L -46 12" stroke="#7B828C" stroke-width="3"/>'
        if kind == 'sun': b = b.replace('#C3C9D1', '#E8E2CF') + f'<circle cx="-46" cy="-18" r="9" fill="#F2CF52" {st(new)}/>' + ''.join(
            f'<line x1="-46" y1="-18" x2="{-46 + 16 * c:.0f}" y2="{-18 + 16 * sn:.0f}" stroke="#F2CF52" stroke-width="3"/>' for c, sn in ((1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7)))
        return b
    raise KeyError(kind)

def ring(x, y, r, new): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{NEW}" stroke-width="3" stroke-dasharray="6 6"/>' if new else ''

def p_extra(kind, new):
    s = st(new)
    if kind == 'pouches': return f'<circle cx="-30" cy="26" r="8" fill="#7A5534" {s}/><circle cx="30" cy="26" r="8" fill="#7A5534" {s}/>'
    return ''

def figure(state, new, x, y, sc):
    g = [f'<g transform="translate({x} {y}) scale({sc})">']
    if state.get('back'): g.append(p_back(state['back'], new == 'back'))
    g.append(p_body(state['body'], new == 'body'))
    if state.get('extra'): g.append(p_extra(state['extra'], new == 'extra'))
    g.append(p_main(state.get('main', 'none'), new == 'main'))
    g.append(p_off(state.get('off', 'none'), new == 'off'))
    g.append(f'<circle cx="34" cy="-12" r="8" fill="{SKIN}" stroke="{K}" stroke-width="2"/><circle cx="-34" cy="-12" r="8" fill="{SKIN}" stroke="{K}" stroke-width="2"/>')
    g.append(p_head(state['head'], new == 'head'))
    g.append('</g>')
    return ''.join(g)

# ---- the ladders: (level, slot, piece, caption, role name or None)
START = {'body': 'tunic', 'head': 'hair', 'main': 'none', 'off': 'none'}
LADDERS = {
 'archer': ('Peasant to Archer, then Ranger', [
    (1, 'off', 'cbow', 'crude bow', None), (2, 'off', 'obow', 'an ok bow', None), (3, 'head', 'hood', 'a hood', None),
    (4, 'back', 'quiver', 'a quiver', None), (5, 'off', 'gbow', 'a good bow', None), (6, 'head', 'goodhood', 'a good hood', 'Archer')],
    [(8, 'body', 'leather', 'leather jerkin', None), (10, 'off', 'lbow', 'longbow', None), (12, 'back', 'cloak', 'cloak', 'Hunter'),
     (15, 'body', 'studded', 'studded leather', None), (18, 'off', 'fbow', 'frost-tip bow', 'Ranger')]),
 'soldier': ('Peasant to Soldier, then Paladin', [
    (1, 'main', 'wsword', 'wooden sword', None), (2, 'body', 'padded', 'padded coat', None), (3, 'head', 'pot', 'pot helm', None),
    (4, 'off', 'cshield', 'plank shield', None), (5, 'main', 'csword', 'crude sword', None), (6, 'body', 'crude', 'crude armour', 'Soldier')],
    [(8, 'head', 'kettle', 'kettle helm', None), (10, 'off', 'heater', 'iron shield', None), (12, 'body', 'knight', 'knight armour', 'Knight'),
     (15, 'body', 'iron', 'good iron, tabard', None), (18, 'off', 'sun', 'sun shield', 'Paladin')]),
 'apprentice': ('Peasant to Apprentice, then Pyromancer', [
    (1, 'main', 'stick', 'walking stick', None), (2, 'head', 'hood', 'hood (shared)', None), (3, 'off', 'book', 'a book', None),
    (4, 'body', 'robe', 'a robe', None), (5, 'main', 'staff', 'carved staff', None), (6, 'head', 'hat', 'pointed hat', 'Apprentice')],
    [(8, 'back', 'mantle', 'mantle', None), (10, 'main', 'crystal', 'crystal staff', None), (12, 'off', 'tome', 'school tome', 'Elementalist'),
     (15, 'main', 'flame', 'flame staff', None), (18, 'back', 'ember', 'ember mantle', 'Pyromancer')]),
 'thief': ('Peasant to Thief, then Twinfang', [
    (1, 'main', 'knife', 'kitchen knife', None), (2, 'head', 'scarf', 'face scarf', None), (3, 'off', 'knife', 'second knife', None),
    (4, 'head', 'hood', 'a hood', None), (5, 'body', 'leather', 'leather vest', None), (6, 'back', 'cape', 'short cape', 'Thief')],
    [(8, 'main', 'dagger', 'a real dagger', None), (10, 'head', 'cowl', 'deep cowl', None), (12, 'off', 'dagger', 'matched daggers', 'Sneak'),
     (15, 'back', 'tatter', 'ragged cloak', None), (18, 'main', 'fang', 'curved fangs', 'Twinfang')]),
}
EXTRA_AFTER = {}

def draw(key):
    title, row1, row2 = LADDERS[key]
    W, H = 1500, 1300
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="{FONT}">',
         f'<rect width="{W}" height="{H}" fill="{BG}"/>',
         f'<text x="28" y="56" fill="{INK}" font-size="40" font-weight="700">{title}</text>',
         f'<text x="28" y="100" fill="{DIM}" font-size="27">Seen from above (a sketch of what changes, not the art). Yellow outline: the new piece at that level.</text>',
         f'<text x="28" y="168" fill="{INK}" font-size="30" font-weight="700">Levels 1 to 6: one new piece a level. Still called "Peasant" until the kit adds up.</text>']
    state = dict(START)
    def cell(cx, cy, lv, slot, piece, cap, name, sc, cw):
        state[slot] = piece
        new = slot
        if key == 'thief' and lv == 18: state['off'] = 'fang'
        o.append(f'<rect x="{cx - cw / 2 + 6}" y="{cy - 190}" width="{cw - 12}" height="{430 if name else 400}" rx="18" fill="#252C3E" stroke="{NEW if name else "#3A4358"}" stroke-width="{4 if name else 2}"/>')
        o.append(figure(state, new, cx, cy, sc))
        o.append(f'<text x="{cx}" y="{cy + 162}" fill="{DIM}" font-size="26" text-anchor="middle">level {lv}</text>')
        o.append(f'<text x="{cx}" y="{cy + 196}" fill="{INK}" font-size="27" font-weight="600" text-anchor="middle">+ {cap}</text>')
        if name:
            o.append(f'<text x="{cx}" y="{cy + 236}" fill="{NEW}" font-size="33" font-weight="800" text-anchor="middle">= {name}</text>')
    cw1 = (W - 40) / 6
    for i, (lv, slot, piece, cap, name) in enumerate(row1):
        cell(20 + cw1 * (i + 0.5), 400, lv, slot, piece, cap, name, 1.75, cw1)
        if (key, lv) in EXTRA_AFTER:
            s, p = EXTRA_AFTER[(key, lv)]; state[s] = p
    o.append(f'<text x="28" y="{745:.0f}" fill="{INK}" font-size="30" font-weight="700">Then it spreads out. One path shown; the steps between are skills.</text>')
    cw2 = (W - 40) / 5
    for i, (lv, slot, piece, cap, name) in enumerate(row2):
        cell(20 + cw2 * (i + 0.5), 975, lv, slot, piece, cap, name, 1.75, cw2)
    o.append(f'<text x="28" y="{H - 30}" fill="{DIM}" font-size="26">Every step changes a shape you can see from above. Colour is the player\'s and never counts as a step.</text>')
    o.append('</svg>')
    open(os.path.join(OUT, f'ladder-{key}.svg'), 'w', encoding='utf-8').write('\n'.join(o))

for k in LADDERS: draw(k)
print('ladders written')
