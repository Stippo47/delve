# Writes tools/r24-props-wild/spec-all.json from pieces.json: per piece one large still (alone, on its own floor) and
# one game-size arena still (beside the party, a foe of that dungeon and one of the kept rocks).
#   python tools/r24-props-wild/make_spec.py [name ...]
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, 'pieces.json'), encoding='utf8'))
FOE = {'wildwood': 'wolf', 'warren': 'goblin', 'sewers': 'rat', 'crypt': 'skeleton', 'frost': 'frostWolf', 'ember': 'imp',
       'spire': 'wolf', 'dunes': 'scarab', 'foundry': 'goblin'}
OLD = {'wildwood': 'rock-1', 'frost': 'rock-1', 'dunes': 'rock-1', 'ember': 'magma-boulder', 'crypt': 'rock-3', 'warren': 'rock-4', 'sewers': 'rock-2'}
want = sys.argv[1:]
out = []
for n, p in P.items():
    if want and n not in want:
        continue
    th = p.get('theme', 'wildwood')
    t = {'name': 'r24-props-wild/' + n, 'sc': p['sc'], 'r': p['r'], 'sh': p.get('sh'), 'flat': p.get('flat', False)}
    big_cells = p.get('cells', 1)
    z = 3.0 / big_cells
    out.append({'out': 'docs/clips/r24-props-wild/%s.png' % n, 'theme': th, 'zoom': z, 'cam': [2.5, 4], 'nodecor': True,
                'crop': [195 - 150, 232 + 150 - 150, 300, 300], 'things': [dict(t, at=[2.5, 4])]})
    out.append({'out': 'docs/clips/r24-props-wild/%s-arena.png' % n, 'theme': th, 'zoom': 0.8, 'cam': [2.5, 4],
                'crop': [0, 422 - 200, 390, 400],
                'heroes': [[2.5, 5.2], [1.4, 5.7], [3.6, 5.7]],
                'foes': [{'kind': FOE.get(th, 'wolf'), 'at': [4.4, 2.6]}],
                'things': [dict(t, at=[2.5, 3.2]), {'old': OLD.get(th, 'rock-1'), 'at': [0.6, 2.6]}]})
json.dump(out, open(os.path.join(HERE, 'spec-all.json'), 'w', encoding='utf8'), indent=0)
print(len(out), 'shots')
