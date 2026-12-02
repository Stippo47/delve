# Round 24 lane r24-floors: the draft Riffle deck (tools/riffle/decks/r24-r24-floors.json). Not sent.
#   python tools/r24-floors/make-deck.py
import json, os

C = '../../../docs/clips/r24-floors/'
P = {  # id: (label, item text)
    'mossy-ruins': ('Mossy ruins', 'Old flags half gone to grass, moss banked at the walls and over their broken caps.'),
    'forest-clearing': ('Forest clearing', 'Short grass, clover, a few flowers by the edges only; walls of thick bushes.'),
    'swamp': ('Swamp', 'Olive mud, murky green pools, reeds at the walls; walls of muddy bank.'),
    'bandit-camp': ('Bandit camp', 'Trodden earth, grass at the edges, straw and logs; a stake palisade.'),
    'mine-rails': ('Mine with rails', 'Packed earth, one rail line door to door; rough rock held up by timber.'),
    'ice-cave': ('Ice cave', 'Big ice plates, snow banked at the walls; faceted ice walls capped with snow.'),
    'lava-cave': ('Lava cave', 'Cooled basalt plates, a few cracks still glowing, only near the walls.'),
    'crystal-cave': ('Crystal cave', 'Smooth violet stone; crystal clusters growing over the wall lips.'),
    'mushroom-grotto': ('Mushroom grotto', 'Plum loam, faint moss; giant mushroom caps on the wall lips.'),
    'library': ('Library', 'Long oak boards, a worn rug in each stretch; bookcases for walls.'),
    'throne-hall': ('Throne hall', 'Big flags, a wine runner straight from the way in; banners on the walls.'),
    'temple': ('Temple', 'Pale marble on the diagonal, a warm border; round columns in the walls.'),
    'ossuary': ('Bone ossuary', 'Dusty flags, bones only against the walls; walls of skulls and bones.'),
    'courtyard': ('Castle courtyard', 'Square setts, grass in the seams, a flagged way; battlements with merlons.'),
    'flooded-cellar': ('Flooded cellar', 'Brick floor half under still water; damp walls, a dark wet line.'),
    'sewer-works': ('Sewer works', 'Big setts, a shallow gutter with a trickle; brick walls with outfalls.'),
    'ship-deck': ('Ship deck', 'Long deck planks and a hatch; the ship’s rail for walls, the sea beyond.'),
    'market-street': ('Market street', 'Setts, flagged gutters; shopfronts with striped awnings for walls.'),
}
FAM = [
    ('wild', 'Woods and wilds', ['mossy-ruins', 'forest-clearing', 'swamp', 'bandit-camp'], 'mossy-ruins'),
    ('caves', 'Caves', ['mine-rails', 'ice-cave', 'lava-cave', 'crystal-cave', 'mushroom-grotto'], 'crystal-cave'),
    ('halls', 'Halls', ['library', 'throne-hall', 'temple', 'ossuary', 'courtyard'], 'throne-hall'),
    ('wet', 'Water and town', ['flooded-cellar', 'sewer-works', 'ship-deck', 'market-street'], 'ship-deck'),
]
cards = [{
    'id': 'report', 'kind': 'report', 'rarity': 'rare', 'title': 'New rooms: in a fight',
    'text': '18 new places, floor and walls, each in a real room at phone size with a fight on it.',
    'why': 'Art only, nothing is in the game. Floors stay in a narrow range of tone with big soft shapes, so the fighters stay the strongest thing on screen; most of the detail sits against the walls. Walls are built like today’s: a short face, a top, one ink line.',
    'image': C + 'ship-deck/arena.png',
    'parts': [{'id': i, 'title': P[i][0], 'text': P[i][1], 'images': [C + i + '/arena.png']} for f in FAM for i in f[2]],
}]
for fid, title, ids, pick in FAM:
    cards.append({
        'id': fid, 'kind': 'board', 'rarity': 'uncommon', 'title': title,
        'text': 'Each place on its own, large: an L-shaped room with a free wall. Tick the ones to keep.',
        'why': 'The in-fight shot of each is in the report card. Each place has its own wall build, not a recolour of one wall.',
        'pick': [pick],
        'items': [{'id': i, 'label': P[i][0], 'image': C + i + '/big.png', 'thumb': C + i + '/arena.png', 'text': P[i][1]} for i in ids],
    })
deck = {'title': 'Art: new rooms (r24)', 'topic': 'art', 'stack': 'r24-art', 'order': 1, 'cards': cards}
for c in cards:
    assert len(c['title']) <= 26, c['title']
    assert len(c['text']) <= 110, c['text']
    assert len(c['why']) <= 300, c['why']
    for it in c.get('items', []) + c.get('parts', []):
        assert len(it['text']) <= 110, it['text']
        for k in ('image', 'thumb'):
            if k in it: assert os.path.exists(os.path.normpath(os.path.join('tools/riffle/decks', it[k]))), it[k]
os.makedirs('tools/riffle/decks', exist_ok=True)
json.dump(deck, open('tools/riffle/decks/r24-r24-floors.json', 'w', encoding='utf8'), indent=1, ensure_ascii=False)
print('ok', len(cards), 'cards')
