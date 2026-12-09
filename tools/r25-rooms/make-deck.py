# Round 25, lane r25-rooms: writes the draft deck tools/riffle/decks/r25-r25-rooms.json (not sent).
#   python tools/r25-rooms/make-deck.py
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
C = '../../../docs/clips/r25-rooms/'

PLACES = [
    ('mossy-ruins', 'Mossy ruins', 'Moss now grows as long cushions along the wall tops and a damp band at the foot; no drips.'),
    ('forest-clearing', 'Forest clearing', 'Was a problem. Now the forest edge: trunks up the wall, ferns at their feet, the canopy over.'),
    ('swamp', 'Swamp', 'Kept; walls as tall as the doors, block tops are rock now.'),
    ('bandit-camp', 'Bandit camp', 'Kept; the palisade is as tall as the doors.'),
    ('mine-rails', 'Mine with rails', 'Walls: rough rock held up by timber sets, posts up the face and a beam along the top.'),
    ('ice-cave', 'Ice cave', 'Kept; walls as tall as the doors, block tops are ice now.'),
    ('lava-cave', 'Lava cave', 'The glow runs in the floor plates\' own seams and goes on up the wall as a crack.'),
    ('crystal-cave', 'Crystal cave', 'One clean crystal at a time, sometimes a small one beside it; never stacked shards.'),
    ('mushroom-grotto', 'Mushroom grotto', 'Kept; caps no longer peek out from under the doors.'),
    ('library', 'Library', 'Bookcases that join the walls mesh with them; rugs differ in size, shape and colour.'),
    ('throne-hall', 'Throne hall', 'New walls: dark plinth, big courses, a cornice, long banners hanging down the face.'),
    ('temple', 'Temple', 'New walls: columns standing up the face (base, round shaft, capital), not discs.'),
    ('ossuary', 'Bone ossuary', 'Taller walls give the bones room: bone ends, a band of skulls, bone ends, a coping.'),
    ('courtyard', 'Castle courtyard', 'Kept; a wall walk wide enough for its merlons.'),
    ('flooded-cellar', 'Flooded cellar', 'Each puddle is one still shape now, kept apart; no stacked lobes.'),
    ('sewer-works', 'Sewer works', 'Kept; walls as tall as the doors.'),
    ('ship-deck', 'Ship deck', 'An open rail on stanchions above a low bulwark: the sea shows all along the side.'),
    ('market-street', 'Market street', 'Was a problem. House fronts now: plaster, timber, shutters, plain awnings, tiled eaves.'),
]

DUN = {
    'pillars': ('Pillars and statues', [
        ('pillar', 'Pillar', 'Matte now: no sheen, no white ring, no crescent.'),
        ('pillar-cracked', 'Cracked pillar', 'One crack from the bite across the top, going on down onto the plinth in line.'),
        ('pillar-broken', 'Broken pillar', 'Same lessons; a rougher break of a few big facets.'),
        ('pillar-fallen-row', 'Fallen pillar, laid out', 'A start, two middles and an end, a cell each: lay as many middles as wanted.'),
        ('pillar-fallen-start', 'Fallen pillar: start', 'The capital end: the square block, its ring, then the shaft.'),
        ('pillar-fallen-mid', 'Fallen pillar: middle', 'One drum, flutes in the same place on every piece, a straight joint.'),
        ('pillar-fallen-end', 'Fallen pillar: end', 'The snapped end: a rough break, chips.'),
        ('statue', 'Statue (2x2)', 'The Paladin\'s own art cast in bronze, on a plinth two cells square.'),
        ('statue-headless', 'Headless statue (2x2)', 'The same with the head off: the stump on the shoulders, the helmet on the plinth.'),
    ]),
    'wood': ('Wood', [
        ('crates', 'Crates (2x2)', 'Four crates over two cells by two, a small one stacked on one. Battens and one brace.'),
        ('barrel-water', 'Open water barrel', 'The one you liked, on its own; matte water.'),
        ('table-long', 'Long table', 'Laid for a meal; no sheen line.'),
        ('table-round', 'Round table', 'A tavern table with two stools.'),
        ('table-small', 'Writing table', 'An open book, ink and quill, a candle.'),
        ('weapon-rack', 'Weapon rack', 'Seen from straight above: weapons leaning on a rail, feet on the floor, heads over it.'),
        ('mine-cart', 'Mine cart', 'On its track, a tub that widens to its rim, lumps of rock and gold ore.'),
        ('mine-cart-empty', 'Empty mine cart', 'The same cart empty: its inside walls and board floor.'),
    ]),
    'graves': ('Graves and shrines', [
        ('grave', 'Grave', 'A ledger slab with a cut cross, the headstone at its head.'),
        ('coffin', 'Coffin', 'Plain wood, two iron straps.'),
        ('sarcophagus', 'Sarcophagus', 'A stone tomb, a sword in low relief on the lid.'),
        ('altar', 'Altar', 'Stone, a red cloth, a chalice, two unlit candles.'),
        ('bones', 'Bone pile', 'Long bones crossed every way, two skulls.'),
        ('hoard', 'Treasure heap', 'Fewer, bigger coins on a gold mound, a goblet, a gem.'),
    ]),
    'stone': ('Stone and iron', [
        ('well', 'Well', 'Stone ring, dark shaft, matte water, roller and bucket.'),
        ('candelabra', 'Candelabrum', 'Iron, five arms, candles unlit.'),
        ('anvil', 'Anvil', 'On a stump, a hammer on its face.'),
        ('forge', 'Forge', 'Coals painted dark, a few red in the middle; no glow in the file.'),
        ('rubble', 'Rubble', 'Fallen cut blocks heaped.'),
        ('wall-broken', 'Broken wall', 'Two blocks thick in a bond, broken down to different heights.'),
    ]),
}
WILD = [
    ('tree', 'Tree', 'Six clusters round the middle, dark hollows between; no pale top puff.'),
    ('stump', 'Stump', 'Highlight gone.'),
    ('lava-vent', 'Lava vent', 'A low mound of ropey black lava, lava in its crater; no baked glow.'),
    ('basalt', 'Basalt columns', 'Columns packed like a honeycomb at different heights.'),
    ('cactus', 'Barrel cactus', 'One big barrel filling its cell, the flower with a soft rim.'),
    ('beast-skull', 'Beast skull', 'One moulded skull, ringed horns grown out of it, deep sockets.'),
    ('ribcage', 'Ribcage', 'Each rib\'s own shadow under its arch, ends sunk in sand.'),
    ('lily-pads', 'Lily pads', 'On a pool of still water now, not on the ground.'),
    ('web', 'Web', 'Thicker strands with a soft grey-blue edge, no black ink.'),
    ('boulder-cracked', 'Cracked boulder', 'The crack follows the form: thin on the top, wider down the side.'),
    ('crystals', 'Crystals', 'Three clean crystals, apart.'),
    ('boulder-moss', 'Mossy boulder', 'Line highlight gone.'),
    ('mushroom-big', 'Toadstool', 'As picked.'),
    ('log', 'Fallen log', 'Line highlight gone.'),
    ('bramble', 'Bramble', 'Unchanged.'),
    ('boulder-snow', 'Snowy boulder', 'Unchanged.'),
    ('ice-chunks', 'Ice chunks', 'Unchanged.'),
    ('boulder-geode', 'Geode boulder', 'Unchanged.'),
    ('ant-mound', 'Ant mound', 'Line highlight gone.'),
    ('reeds', 'Reeds', 'Highlight on the heads gone.'),
]


def cut(s, n):
    assert len(s) <= n, (len(s), n, s)
    return s


cards = []
PICKS = {'pillars': ['pillar', 'pillar-cracked', 'pillar-fallen-row', 'statue'], 'wood': ['crates', 'barrel-water', 'table-long', 'mine-cart', 'mine-cart-empty'], 'graves': ['grave', 'sarcophagus', 'bones'], 'stone': ['well', 'anvil', 'wall-broken']}
for half, sl in (('a', PLACES[:9]), ('b', PLACES[9:])):
  cards.append({
    'id': 'walls-' + half, 'kind': 'report', 'rarity': 'rare', 'title': cut('Walls as tall as the doors', 26),
    'text': cut('Every place\'s walls now reach as far as the doors\' arches, and wall runs that join a wall mesh with it.', 110),
    'why': cut('The face is 40 deep (was 14 to 16), the top 8: the most the floor picture holds. Joined wall runs: their faces turn the corner into the wall, their top runs on into its top. Each place is shown in one test room: doors, a joined run, a free run, both corners.', 300),
    'images': [C + 'ossuary/room.png'],
    'parts': [{'id': pid, 'title': name, 'text': cut(note, 110), 'images': [C + pid + '/room.png', C + pid + '/fight.png']} for pid, name, note in sl],
})
cards.append({
    'id': 'rooms', 'kind': 'board', 'rarity': 'rare', 'title': cut('Rooms: keep which?', 26),
    'text': cut('The 18 places redone, each in the same test room with a fight.', 110),
    'why': cut('Tick the ones that pass; comment on any that don\'t.', 300),
    'pick': ['ossuary', 'library', 'ship-deck', 'lava-cave', 'throne-hall', 'temple'],
    'items': [{'id': pid, 'label': name, 'image': C + pid + '/room.png', 'text': note} for pid, name, note in PLACES],
})
for key, (title, items) in DUN.items():
    cards.append({
        'id': 'dungeon-' + key, 'kind': 'board', 'rarity': 'uncommon', 'title': cut(title, 26),
        'text': cut('Large, through the game\'s own renderer; each has a game-size shot beside the party.', 110),
        'why': cut('Same rules for all: no sheen or line highlight, matte paint, joins checked, things on the grid (2x2 where asked).', 300),
        'pick': PICKS[key],
        'items': [{'id': pid, 'label': name, 'image': C + 'props-dungeon/' + pid + '.png', 'text': note} for pid, name, note in items],
    })
cards.append({
    'id': 'dungeon-arena', 'kind': 'report', 'rarity': 'common', 'title': cut('Dungeon props, game size', 26),
    'text': cut('Each piece in a room beside the party, a foe, a kept crate and barrel.', 110),
    'why': cut('How they sit next to the fighters and the props you kept, at the size you play at.', 300),
    'images': [C + 'props-dungeon/pillar-fallen-row-arena.png'],
    'parts': [{'id': pid, 'title': name, 'text': cut(note, 110), 'images': [C + 'props-dungeon/' + pid + '-arena.png']}
              for k, (t, items) in DUN.items() for pid, name, note in items if pid not in ('pillar-fallen-row',)][:12],
})
cards.append({
    'id': 'wild', 'kind': 'board', 'rarity': 'uncommon', 'title': cut('Natural props', 26),
    'text': cut('The ones you named redone; line highlights gone from all of them.', 110),
    'why': cut('Large, through the game\'s renderer, on their own floor. Game-size shots are in the clips folder beside each.', 300),
    'pick': ['tree', 'cactus', 'beast-skull', 'lily-pads', 'web'],
    'items': [{'id': pid, 'label': name, 'image': C + 'props-wild/' + pid + '.png', 'text': note} for pid, name, note in WILD],
})
deck = {'title': 'Art: rooms and props (r25)', 'topic': 'art', 'stack': 'r25-art', 'order': 3, 'cards': cards}
out = os.path.join(ROOT, 'tools', 'riffle', 'decks', 'r25-r25-rooms.json')
with open(out, 'w', encoding='utf-8', newline='\n') as fh:
    json.dump(deck, fh, indent=1, ensure_ascii=False)
print('->', os.path.relpath(out, ROOT))
