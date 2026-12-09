# Round 25, lane r25-rooms: writes the draft deck tools/riffle/decks/r25-r25-rooms.json (not sent).
#   python tools/r25-rooms/make-deck.py
# (p25-rooms: polished) the pieces redone in the polish pass show their new pictures from docs/clips/p25-rooms/after/
# (before ones in docs/clips/p25-rooms/before/), and a first card lists each fix with its before and after.
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
C = '../../../docs/clips/r25-rooms/'
P = '../../../docs/clips/p25-rooms/after/'
B = '../../../docs/clips/p25-rooms/before/'
POLISHED_PLACES = {'mine-rails', 'crystal-cave', 'ship-deck', 'market-street'}
POLISHED_WILD = {'tree', 'ribcage', 'crystals'}
place_img = lambda pid, v: (P if pid in POLISHED_PLACES else C) + pid + '/' + v + '.png'
wild_img = lambda pid, sfx='': (P if pid in POLISHED_WILD else C + 'props-wild/') + pid + sfx + '.png'
dun_img = lambda pid, sfx='': (P if pid == 'pillar-fallen-row' else C + 'props-dungeon/') + pid + sfx + '.png'

PLACES = [
    ('mossy-ruins', 'Mossy ruins', 'Moss now grows as long cushions along the wall tops and a damp band at the foot; no drips.'),
    ('forest-clearing', 'Forest clearing', 'Was a problem. Now the forest edge: trunks up the wall, ferns at their feet, the canopy over.'),
    ('swamp', 'Swamp', 'Kept; walls as tall as the doors, block tops are rock now.'),
    ('bandit-camp', 'Bandit camp', 'Kept; the palisade is as tall as the doors.'),
    ('mine-rails', 'Mine with rails', 'Polished: each post runs up into a beam along the top, boards behind, so the timber reads as a frame.'),
    ('ice-cave', 'Ice cave', 'Kept; walls as tall as the doors, block tops are ice now.'),
    ('lava-cave', 'Lava cave', 'The glow runs in the floor plates\' own seams and goes on up the wall as a crack.'),
    ('crystal-cave', 'Crystal cave', 'Polished: one clean crystal per spot, growing out of a dark crevice; no small one beside it.'),
    ('mushroom-grotto', 'Mushroom grotto', 'Kept; caps no longer peek out from under the doors.'),
    ('library', 'Library', 'Bookcases that join the walls mesh with them; rugs differ in size, shape and colour.'),
    ('throne-hall', 'Throne hall', 'New walls: dark plinth, big courses, a cornice, long banners hanging down the face.'),
    ('temple', 'Temple', 'New walls: columns standing up the face (base, round shaft, capital), not discs.'),
    ('ossuary', 'Bone ossuary', 'Taller walls give the bones room: bone ends, a band of skulls, bone ends, a coping.'),
    ('courtyard', 'Castle courtyard', 'Kept; a wall walk wide enough for its merlons.'),
    ('flooded-cellar', 'Flooded cellar', 'Each puddle is one still shape now, kept apart; no stacked lobes.'),
    ('sewer-works', 'Sewer works', 'Kept; walls as tall as the doors.'),
    ('ship-deck', 'Ship deck', 'Polished: a low rail with open sea and foam past it; the doors stand in deckhouses as tall as they are.'),
    ('market-street', 'Market street', 'Polished: a row of different houses and open shops, goods out on the pavement, setts laid across.'),
]

DUN = {
    'pillars': ('Pillars and statues', [
        ('pillar', 'Pillar', 'Matte now: no sheen, no white ring, no crescent.'),
        ('pillar-cracked', 'Cracked pillar', 'One crack from the bite across the top, going on down onto the plinth in line.'),
        ('pillar-broken', 'Broken pillar', 'Same lessons; a rougher break of a few big facets.'),
        ('pillar-fallen-row', 'Fallen pillar, laid out', 'Polished: one even shadow along its whole length now, not a round one under each piece.'),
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
    ('tree', 'Tree (2x2)', 'Polished: two cells across, five big masses (the Ents\' leaf) round the boughs, its shadow thrown aside.'),
    ('stump', 'Stump', 'Highlight gone.'),
    ('lava-vent', 'Lava vent', 'A low mound of ropey black lava, lava in its crater; no baked glow.'),
    ('basalt', 'Basalt columns', 'Columns packed like a honeycomb at different heights.'),
    ('cactus', 'Barrel cactus', 'One big barrel filling its cell, the flower with a soft rim.'),
    ('beast-skull', 'Beast skull', 'One moulded skull, ringed horns grown out of it, deep sockets.'),
    ('ribcage', 'Ribcage', 'Polished: a giant on its side: arched spine on one edge, ribs sweeping over it; same bone as the skull.'),
    ('lily-pads', 'Lily pads', 'On a pool of still water now, not on the ground.'),
    ('web', 'Web', 'Thicker strands with a soft grey-blue edge, no black ink.'),
    ('boulder-cracked', 'Cracked boulder', 'The crack follows the form: thin on the top, wider down the side.'),
    ('crystals', 'Crystals', 'Polished: two crystals leaning apart, their feet in the rock; nothing lies over anything.'),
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
FIXES = [
    ('mine', 'Mine: posts, not pegs', 'Each post runs from the floor into a beam along the top, with boards behind: a timber frame along the wall.',
     [B + 'mine-rails/fight.png', P + 'mine-rails/fight.png', P + 'mine-rails/room.png']),
    ('market', 'Market street: a street', 'Different houses and open shops, goods out on the pavement, setts laid across the way through.',
     [B + 'market-street/room.png', P + 'market-street/room.png', P + 'market-street/fight.png']),
    ('ship', 'Ship deck: more sea', 'A low rail, foam and open sea past it; doors in deckhouses. Third: one game line makes all beyond sea.',
     [B + 'ship-deck/room.png', P + 'ship-deck/room.png', P + 'ship-deck-wired/fight.png']),
    ('fallen', 'Fallen pillar shadow', 'One even shadow along the whole column now, rounding off only at its two ends.',
     [B + 'pillar-fallen-row.png', P + 'pillar-fallen-row.png', P + 'pillar-fallen-row-arena.png']),
    ('ribcage', 'Ribcage: not a fish', 'A giant lying on its side: the arched spine along one edge, ribs sweeping over from it.',
     [B + 'ribcage-arena.png', P + 'ribcage-arena.png', P + 'remains-arena.png']),
    ('tree', 'Tree: not a bush', 'Two cells across, bigger than the Elder Ent: five big masses round the boughs, its shadow aside.',
     [B + 'tree-arena.png', P + 'tree-arena.png', P + 'tree.png']),
    ('crystals', 'Crystals, re-checked', 'In the cave one crystal per spot from a crevice; the prop is two crystals apart, feet in the rock.',
     [B + 'crystal-cave/room.png', P + 'crystal-cave/room.png', B + 'crystals.png', P + 'crystals.png']),
    ('doors', 'Door arches: one line', 'The arch tops rise past the floor picture. One game line (56 not 48) and they sit in the wall.',
     [B + 'throne-hall/room.png', P + 'throne-hall-pad56/room.png']),
]
cards.append({
    'id': 'polished', 'kind': 'report', 'rarity': 'rare', 'title': cut('Polished: the weak spots', 26),
    'text': cut('The spots round 25 itself flagged, fixed. Each part shows before, then after.', 110),
    'why': cut('Mine posts, the market street, the ship\'s sea, the fallen pillar\'s shadow, the ribcage, the tree; crystals checked again. The door arches need one line in the game; the picture shows it made in a preview only.', 300),
    'images': [P + 'market-street/room.png'],
    'parts': [{'id': i, 'title': cut(t, 26), 'text': cut(x, 110), 'images': im} for i, t, x, im in FIXES],
})
PICKS = {'pillars': ['pillar', 'pillar-cracked', 'pillar-fallen-row', 'statue'], 'wood': ['crates', 'barrel-water', 'table-long', 'mine-cart', 'mine-cart-empty'], 'graves': ['grave', 'sarcophagus', 'bones'], 'stone': ['well', 'anvil', 'wall-broken']}
for half, sl in (('a', PLACES[:9]), ('b', PLACES[9:])):
  cards.append({
    'id': 'walls-' + half, 'kind': 'report', 'rarity': 'rare', 'title': cut('Walls as tall as the doors', 26),
    'text': cut('Every place\'s walls now reach as far as the doors\' arches, and wall runs that join a wall mesh with it.', 110),
    'why': cut('The face is 40 deep (was 14 to 16), the top 8: the most the floor picture holds. Joined wall runs: their faces turn the corner into the wall, their top runs on into its top. Each place is shown in one test room: doors, a joined run, a free run, both corners.', 300),
    'images': [C + 'ossuary/room.png'],
    'parts': [{'id': pid, 'title': name, 'text': cut(note, 110), 'images': [place_img(pid, 'room'), place_img(pid, 'fight')]} for pid, name, note in sl],
})
cards.append({
    'id': 'rooms', 'kind': 'board', 'rarity': 'rare', 'title': cut('Rooms: keep which?', 26),
    'text': cut('The 18 places redone, each in the same test room with a fight.', 110),
    'why': cut('Tick the ones that pass; comment on any that don\'t.', 300),
    'pick': ['ossuary', 'library', 'ship-deck', 'lava-cave', 'throne-hall', 'temple'],
    'items': [{'id': pid, 'label': name, 'image': place_img(pid, 'room'), 'text': note} for pid, name, note in PLACES],
})
for key, (title, items) in DUN.items():
    cards.append({
        'id': 'dungeon-' + key, 'kind': 'board', 'rarity': 'uncommon', 'title': cut(title, 26),
        'text': cut('Large, through the game\'s own renderer; each has a game-size shot beside the party.', 110),
        'why': cut('Same rules for all: no sheen or line highlight, matte paint, joins checked, things on the grid (2x2 where asked).', 300),
        'pick': PICKS[key],
        'items': [{'id': pid, 'label': name, 'image': dun_img(pid), 'text': note} for pid, name, note in items],
    })
cards.append({
    'id': 'dungeon-arena', 'kind': 'report', 'rarity': 'common', 'title': cut('Dungeon props, game size', 26),
    'text': cut('Each piece in a room beside the party, a foe, a kept crate and barrel.', 110),
    'why': cut('How they sit next to the fighters and the props you kept, at the size you play at.', 300),
    'images': [dun_img('pillar-fallen-row', '-arena')],
    'parts': [{'id': pid, 'title': name, 'text': cut(note, 110), 'images': [C + 'props-dungeon/' + pid + '-arena.png']}
              for k, (t, items) in DUN.items() for pid, name, note in items if pid not in ('pillar-fallen-row',)][:12],
})
cards.append({
    'id': 'wild', 'kind': 'board', 'rarity': 'uncommon', 'title': cut('Natural props', 26),
    'text': cut('The ones you named redone; line highlights gone from all of them.', 110),
    'why': cut('Large, through the game\'s renderer, on their own floor. Game-size shots are in the clips folder beside each.', 300),
    'pick': ['tree', 'cactus', 'beast-skull', 'lily-pads', 'web'],
    'items': [{'id': pid, 'label': name, 'image': wild_img(pid), 'text': note} for pid, name, note in WILD],
})
deck = {'title': 'Art: rooms and props (r25, polished)', 'topic': 'art', 'stack': 'r25-art', 'order': 3, 'cards': cards}
out = os.path.join(ROOT, 'tools', 'riffle', 'decks', 'r25-r25-rooms.json')
with open(out, 'w', encoding='utf-8', newline='\n') as fh:
    json.dump(deck, fh, indent=1, ensure_ascii=False)
print('->', os.path.relpath(out, ROOT))
