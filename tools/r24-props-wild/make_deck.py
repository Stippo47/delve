# Writes the draft Riffle deck tools/riffle/decks/r24-r24-props-wild.json (not sent) from pieces.json.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
P = json.load(open(os.path.join(HERE, 'pieces.json'), encoding='utf8'))
IMG = '../../../docs/clips/r24-props-wild/%s.png'
LABEL = {'boulder-moss': 'Mossy boulder', 'boulder-cracked': 'Cracked boulder', 'boulder-geode': 'Geode boulder', 'boulder-snow': 'Snowy boulder',
         'stump': 'Stump', 'log': 'Fallen log', 'tree': 'Tree (crown)', 'bramble': 'Thorn bush', 'mushroom-big': 'Toadstool',
         'reeds': 'Reeds', 'lily-pads': 'Lily pads', 'cactus': 'Barrel cacti', 'crystals': 'Crystals', 'ice-chunks': 'Ice chunks',
         'lava-vent': 'Lava vent', 'basalt': 'Basalt columns', 'beast-skull': 'Beast skull', 'ribcage': 'Ribcage', 'ant-mound': 'Termite mound',
         'web': 'Web'}
SHORT = {  # card text, 110 max
    'boulder-moss': 'Moss grows over its top and spills down the left. Wildwood.',
    'boulder-cracked': 'A forked crack across its top, a chip off its side. Warren.',
    'boulder-geode': 'Split along its dark side, violet crystals glowing in the split.',
    'boulder-snow': 'A thick snow cap overhanging, icicles on the shaded lip. Frost.',
    'stump': 'Ringed face with one crack, five roots of different lengths.',
    'log': 'Two cells long: sawn end, broken end, branch stub, moss.',
    'tree': 'Only the crown, kept to one cell: it is the obstacle, so it never covers a fighter.',
    'bramble': 'A dark mound with thorns all round its edge, canes and red berries.',
    'mushroom-big': 'A great red toadstool with two young ones.',
    'reeds': 'Blades fanning over a mud tussock, cattail heads. Sewers.',
    'lily-pads': 'Flat on water, no shadow, walked over. Five leaves and a flower.',
    'cactus': 'Three barrel cacti: ribs, spines, one pink flower. Dunes.',
    'crystals': 'Ice-blue shards bursting out of a rock seat. Frost.',
    'ice-chunks': 'Ragged chunks heaped like boulders, as you asked: not spikes.',
    'lava-vent': 'A black cone with a glowing crater and hot cracks. Ember.',
    'basalt': 'Six-sided column tops at three heights. Ember.',
    'beast-skull': 'A huge horned skull from above. Dunes.',
    'ribcage': 'Two cells long: spine and ribs of a giant. Dunes.',
    'ant-mound': 'A lumpy clay mound with chimney mouths. Dunes.',
    'web': 'Flat on the floor, no shadow: spokes, frost beads, a wrapped catch.',
}
FAM = [
    ('rocks', 'Boulders', ['boulder-moss', 'boulder-cracked', 'boulder-geode', 'boulder-snow'], ['boulder-moss', 'boulder-snow']),
    ('wood', 'Trees and wood', ['tree', 'stump', 'log', 'bramble', 'mushroom-big'], ['log', 'mushroom-big', 'tree']),
    ('cold-hot', 'Ice and fire', ['crystals', 'ice-chunks', 'lava-vent', 'basalt'], ['crystals', 'lava-vent', 'basalt']),
    ('desert-water', 'Desert and water', ['cactus', 'beast-skull', 'ribcage', 'ant-mound', 'reeds', 'lily-pads', 'web'], ['cactus', 'beast-skull', 'lily-pads']),
]
assert sorted(sum((f[2] for f in FAM), [])) == sorted(P), 'every piece on a board'
cards = [{
    'id': 'report', 'kind': 'board', 'rarity': 'rare', 'title': 'Natural props in rooms',
    'text': 'Each prop at game size in its own dungeon floor, beside the party, a foe and one of the kept rocks.',
    'why': 'Art only, nothing wired. Shadows follow the one shadow rule: no bigger than 1.3 times the body. Dropped as weak: roots, stalagmites, a mesa rock, brown mushrooms.',
    'items': [{'id': n + '-arena', 'label': LABEL[n], 'image': IMG % (n + '-arena')} for f in FAM for n in f[2]],
}]
for fid, title, names, pick in FAM:
    cards.append({'id': fid, 'kind': 'board', 'rarity': 'rare', 'title': title,
                  'text': 'Large, on their own floor. Tick what you would keep; comment on what reads wrong.',
                  'why': 'Seen from straight above, lit from the top left, one ink line from the game. Each is one moulded form, detail kept to what reads at game size.',
                  'pick': pick,
                  'items': [{'id': n, 'label': LABEL[n], 'image': IMG % n, 'text': SHORT[n]} for n in names]})
deck = {'title': 'Round 24: natural props', 'topic': 'art', 'stack': 'r24-art', 'order': 1, 'priority': 2, 'cards': cards}
for c in cards:
    assert len(c['title']) <= 26 and len(c['text']) <= 110 and len(c['why']) <= 300, c['id']
    for it in c['items']:
        assert len(it.get('text', '')) <= 110, it['id']
json.dump(deck, open(os.path.join(ROOT, 'tools', 'riffle', 'decks', 'r24-r24-props-wild.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
print('deck written,', len(cards), 'cards')
