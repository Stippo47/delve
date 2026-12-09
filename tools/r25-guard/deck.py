# Round 25 lane r25-guard: the draft deck (not sent) -> tools/riffle/decks/r25-guard.json, and a square thumb for each
# board item (the worn view, large), cut from its picture -> docs/clips/r25-guard/thumbs/.
#   python tools/r25-guard/deck.py
import json, os
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CL = os.path.join(ROOT, 'docs', 'clips', 'r25-guard')
REL = '../../../docs/clips/r25-guard/'
os.makedirs(os.path.join(CL, 'thumbs'), exist_ok=True)

def thumb(rel):
    src = os.path.join(CL, rel); im = Image.open(src)
    x0 = (im.width - 620 * 2 - 24) // 2 + 644 if im.width > 1300 else (im.width - 620) // 2  # the worn view's panel (tools/r25-guard/page.html item())
    out = 'thumbs/' + rel.replace('/', '-')
    im.crop((x0, 76, x0 + 620, 696)).resize((400, 400), Image.LANCZOS).save(os.path.join(CL, out))
    return REL + out

def items(pairs):
    out = []
    for rel, label in pairs:
        assert os.path.exists(os.path.join(CL, rel)), rel
        out.append({'id': os.path.splitext(os.path.basename(rel))[0], 'label': label, 'image': REL + rel, 'thumb': thumb(rel)})
    return out

def board(id, title, text, why, pairs, pick):
    it = items(pairs)
    ids = {i['id'] for i in it}
    assert all(p in ids for p in pick), (id, pick)
    return {'id': id, 'kind': 'board', 'title': title, 'text': text, 'why': why, 'items': it, 'pick': pick}

S = lambda ids, names: [(f'shields/{i}.png', n) for i, n in zip(ids, names)]
C = lambda ids, names: [(f'charms/{i}.png', n) for i, n in zip(ids, names)]
G4 = ['crude', 'plain', 'fine', 'grand']
cards = [
    {'id': 'report', 'kind': 'report', 'title': 'Shields and charms, again',
     'text': 'Every shield, guard and charm done again: shaded like the Paladin, Dame and Bulwark, drawn by the game.',
     'why': 'One dark step over the right half, no rim glints, no crescents of light, no shadow past an edge. Emblems are flat paint. No arrows stuck in, no baked magic. Necklaces sit close under the chin. Each picture: the piece large, then worn, then at game size.',
     'images': [REL + 'arena/shields.png', REL + 'arena/charms.png']},
    board('found', 'Found shields', 'Pot lid, planks, barrel lid, cellar door. Your three picks kept, notes applied.',
          'Planks: a brace at the top and the bottom now. Barrel lid: the brown bits past the edge are gone. Cellar door: the iron lies flat, no shadow off the edge. Pot lid: one moulded handle.',
          S(['potlid-0', 'plank-0', 'barrel-0', 'door-0'], ['Pot lid', 'Plank shield', 'Barrel lid', 'Cellar door']), ['plank-0', 'barrel-0', 'door-0']),
    board('round', 'Round shields', 'Bucklers and round shields, four grades each.',
          'The middle is a plain disc now, like the Bulwark\'s boss. No crescent inside the rim, no glint on it. The crude round has a rawhide edge in place of the lashing that read as stitches.',
          S([f'buckler-{i}' for i in range(4)] + [f'round-{i}' for i in range(4)], [f'Buckler, {g}' for g in G4] + [f'Round, {g}' for g in G4]), ['buckler-1', 'buckler-3', 'round-1', 'round-2', 'round-3']),
    board('targe', 'Targes and great rounds', 'Targes redone as Highland targes; the great round with a thinner rim.',
          'A targe now: dark leather, brass nails in rings, a big brass boss, a spike on the grand one. Great round: rim cut from 8 to 5, the plain one gets a painted band, the fine one a bold eight-part field.',
          S([f'targe-{i}' for i in range(4)] + [f'aspis-{i}' for i in range(3)], [f'Targe, {g}' for g in G4] + ['Great round, plain', 'Great round, fine', 'Great round, grand']), ['targe-2', 'targe-3', 'aspis-1', 'aspis-2']),
    board('pointed', 'Heater and kite', 'Your seven picks kept, with every note applied.',
          'No rim highlight. The grand heater\'s gold corners are now part of its rim, and its crown is one smaller shape. The kite\'s boss sits higher, at its widest. Bolts round a rim are mirrored, evenly spaced.',
          S([f'heater-{i}' for i in range(4)] + [f'kite-{i}' for i in range(4)], [f'Heater, {g}' for g in G4] + [f'Kite, {g}' for g in G4]),
          ['heater-0', 'heater-1', 'heater-2', 'heater-3', 'kite-0', 'kite-1', 'kite-2']),
    board('tall', 'Tall shields', 'Tower, pavise, legion and long oval: thinner rims, parts lined up.',
          'Rims cut to 4.5. Bands, spines and bosses end at the rim, bolts are mirrored, and the grand tower\'s field follows its battlement. Legion wings sit above the boss, not under its bar.',
          S([f'tower-{i}' for i in range(4)] + [f'pavise-{i}' for i in range(4)] + [f'scutum-{i}' for i in range(3)] + [f'oval-{i}' for i in range(3)],
            [f'Tower, {g}' for g in G4] + [f'Pavise, {g}' for g in G4] + ['Legion, plain', 'Legion, fine', 'Legion, grand', 'Long oval, plain', 'Long oval, fine', 'Long oval, grand']),
          ['tower-1', 'tower-2', 'tower-3', 'pavise-2', 'scutum-1', 'oval-1']),
    board('odd', 'Odd shapes', 'Crescent, hide, spiked, lantern and shell shields.',
          'The spiked shield has small spikes between the big ones and no grey marks on its face. The crescent emblem is a clean shape now.',
          S(['pelta-0', 'pelta-1', 'pelta-2', 'hide-0', 'hide-1', 'hide-2', 'spiked-0', 'spiked-1', 'lantern-0', 'lantern-1', 'carapace-0'],
            ['Crescent, plain', 'Crescent, fine', 'Crescent, grand', 'Hide, crude', 'Hide, plain', 'Hide, fine', 'Spiked, plain', 'Spiked, fine', 'Lantern, plain', 'Lantern, fine', 'Shell shield']),
          ['pelta-1', 'hide-1', 'spiked-1', 'lantern-0']),
    board('guard', 'Hand guards', 'The guard\'s arm now goes under the body. Wraps show skin.',
          'Wraps: three dark bands with skin between, not a bandaged hand. Bracer: a plain cuff, under the shoulder. Gauntlets: no light lines on the plates. They stay small at game size; only the parrying hook reads well.',
          S([f'guard-{i}' for i in range(4)], ['Wraps', 'Bracer', 'Gauntlet', 'Parrying gauntlet']), ['guard-2', 'guard-3']),
    board('material', 'What it is made of', 'The plain round shield in twelve materials. Metal is plain: no shine.',
          'No hammer dents, no shine patches, no white lines on bone, no glare on crystal: each material is its colour plus its own flat marks (boards, weave, patches, ribs, plates).',
          S([f'mat-{m}' for m in ['wood', 'oak', 'wicker', 'hide', 'leather', 'bronze', 'copper', 'iron', 'steel', 'gold', 'bone', 'crystal']],
            ['Wood', 'Dark oak', 'Wicker', 'Hide', 'Leather', 'Bronze', 'Copper', 'Iron', 'Steel', 'Gold', 'Bone', 'Crystal']),
          ['mat-wood', 'mat-oak', 'mat-leather', 'mat-bronze', 'mat-iron', 'mat-steel', 'mat-gold']),
    board('wear', 'Wear and damage', 'No arrows. One plain crack. Marks are in the paint, under the boss and bands.',
          'Cracked: one dark crack, no lighter line, no branch. Dents are soft dark scoops with no light edge. Chips, cracks and dents lie in the surface, so a boss or band sits over them.',
          S([f'cond-heater-{c}' for c in ['pristine', 'worn', 'dented', 'cracked', 'splintered', 'patched', 'broken']] + [f'cond-round-{c}' for c in ['worn', 'dented', 'cracked', 'splintered', 'patched', 'broken']],
            ['As new', 'Chipped paint', 'Dented', 'Cracked', 'Splintered', 'Patched', 'Half broken', 'Round: chipped', 'Round: dented', 'Round: cracked', 'Round: splintered', 'Round: patched', 'Round: half broken']),
          ['cond-heater-pristine', 'cond-heater-cracked', 'cond-heater-broken', 'cond-round-splintered']),
    board('emblem', 'Emblems', 'Flat paint now: no shadow under them. A sideways moon added.',
          'Each emblem is painted flat on the field and split by the same dark step as the rest of the shield, so it reads as paint. New: the sideways moon, and an eight-part field. Tree, flame and crown redrawn.',
          S(['emb-' + e for e in ['cross', 'saltire', 'chevron', 'pale', 'fess', 'bend', 'quarter', 'chief', 'gyron', 'roundel', 'sun', 'crescent', 'moon', 'star', 'lozenge', 'skull', 'tree', 'flame', 'wave', 'eye', 'bolt', 'tower', 'crown', 'wings', 'flower', 'hand', 'boar']],
            ['Cross', 'Saltire', 'Chevron', 'Pale', 'Fess', 'Bend', 'Quarters', 'Chief', 'Eight parts', 'Roundel', 'Sun', 'Crescent', 'Moon', 'Star', 'Lozenge', 'Skull', 'Tree', 'Flame', 'Wave', 'Eye', 'Bolt', 'Tower', 'Crown', 'Wings', 'Flower', 'Hand', 'Boar']),
          ['emb-cross', 'emb-chevron', 'emb-quarter', 'emb-sun', 'emb-crescent', 'emb-moon', 'emb-star', 'emb-lozenge', 'emb-tree', 'emb-tower', 'emb-wings']),
    {'id': 'anchors', 'kind': 'report', 'title': 'Where magic goes',
     'text': 'No magic is drawn into a shield or charm now. Each gives a spot where an animated effect attaches.',
     'why': 'Shields: a line across the face and its middle point. Charms: a point and a reach. The casters lane draws the moving effect there. The dashed line and pink dot in these pictures are markers only.',
     'images': [REL + 'anchors/shields.png', REL + 'anchors/charms.png']},
    board('pendants', 'Pendants', 'Hung close under the chin now, not out in front.',
          'They used to hang far below the chin. Now the cord hides under the head and the piece sits just past the chin, like the plain person\'s own pendant. Crystal: one clean shard, no shine. No glints on metal.',
          C(['items-' + i for i in ['pendant', 'medallion', 'locket', 'shard', 'vial', 'eye']], ['Pendant', 'Medallion', 'Locket', 'Crystal shard', 'Vial', 'Eldritch eye']), ['items-pendant', 'items-medallion', 'items-shard']),
    board('holy', 'Holy symbols', 'Bigger and bolder, close under the chin.',
          'They were hard to see. Fewer fine lines now, and the frames grow by grade. At game size they still read as a small gold shape under the chin.',
          C(['items-' + i for i in ['sun', 'wheel', 'crescent', 'holystar', 'hand']], ['Sun disc', 'Star wheel', 'Crescent moon', 'Six-point star', 'Open hand']), ['items-sun', 'items-holystar']),
    board('lucky', 'Lucky charms', 'Your picks kept. The key has a new bow.',
          'Key: one bold round bow with a collar at every grade, hung a little lower so the bow shows below the chin. Rabbit\'s foot and dice as they were, with no glints.',
          C(['items-' + i for i in ['rabbitfoot', 'horseshoe', 'clover', 'dice', 'key']] + [f'grades-key-{g}' for g in range(5)],
            ["Rabbit's foot", 'Horseshoe', 'Clover', 'Lucky dice', 'Key', 'Key: crude', 'Key: plain', 'Key: fine', 'Key: ornate', 'Key: legendary']), ['items-rabbitfoot', 'items-dice', 'items-key']),
    board('strings', 'Strings round the neck', 'Close to the body now. Claw string cut, coins plain, rosary redone.',
          'Teeth hang just under the chin. Coins are plain discs, fewer and bigger. The rosary has bigger beads and a plain cross. The legendary tooth string is a plain gold line, no small beads.',
          C(['items-' + i for i in ['teeth', 'shells', 'coins', 'beads', 'prayer', 'rosary']] + [f'grades-teeth-{g}' for g in range(5)],
            ['Tooth necklace', 'Shell string', 'Coin string', 'Bead string', 'Prayer beads', 'Rosary', 'Teeth: crude', 'Teeth: plain', 'Teeth: fine', 'Teeth: ornate', 'Teeth: legendary']),
          ['items-teeth', 'items-beads', 'items-prayer', 'grades-teeth-3', 'grades-teeth-4']),
    board('spirit', 'Spirit and dark charms', 'No top bead on the feathers. No red eyes.',
          'Feather fetish: the bead is gone; a flat binding ties the quills and casts no shadow on them. Skull: plain sockets at every grade.',
          C(['items-' + i for i in ['feathers', 'mask', 'skull']], ['Feather fetish', 'Spirit mask', 'Skull charm']), ['items-feathers', 'items-skull']),
    board('honours', 'Honours (redo)', 'Medal, torc, collar and chain of office, all redrawn.',
          'Medal: a short ribbon to a disc, a star, then a star on a plate. Torc: heavier, no twist marks. Collar: a broad band round the neck, showing round the head. Chain of office: a heavy line with plates and a badge.',
          C(['items-' + i for i in ['medal', 'torc', 'collar', 'office']] + [f'grades-medal-{g}' for g in range(5)] + [f'grades-collar-{g}' for g in range(5)],
            ['Medal', 'Torc', 'Jewelled collar', 'Chain of office'] + [f'Medal: {g}' for g in ['crude', 'plain', 'fine', 'ornate', 'legendary']] + [f'Collar: {g}' for g in ['crude', 'plain', 'fine', 'ornate', 'legendary']]),
          ['items-torc', 'items-office', 'grades-collar-3']),
    board('ears', 'Ears and nose (redo)', 'At the ear lobe, at the plain person\'s size. Ear cuff cut.',
          'Round 24\'s were too big and hung into the hands. Now each hangs from the lobe onto the shoulder, sized like the approved earrings. The ear cuff was too small to read and is cut.',
          C(['items-' + i for i in ['hoops', 'studs', 'gemdrops', 'featherear', 'fangear', 'plug', 'nosering', 'bullring']] + [f'grades-hoops-{g}' for g in range(5)],
            ['Hoops', 'Studs', 'Gem drops', 'Feather', 'Fang', 'Ear plug', 'Nose ring', 'Septum ring'] + [f'Hoops: {g}' for g in ['crude', 'plain', 'fine', 'ornate', 'legendary']]),
          ['items-hoops', 'items-studs', 'items-featherear', 'items-nosering']),
    board('hands', 'Wrists and fingers', 'Bangles without stacked shadows; cuff at the wrist; bigger beads.',
          'Bangles are one piece, so one never shades the next. The wide cuff sits at the wrist, not over the hand. Bead bracelet beads are bigger and overlap a little.',
          C(['items-' + i for i in ['bangles', 'armcuff', 'beadwrist', 'charmwrist', 'wrap', 'spikeband', 'band', 'signet', 'gemring', 'knuckles', 'clawring']] + [f'grades-armcuff-{g}' for g in range(5)],
            ['Bangles', 'Wide cuff', 'Bead bracelet', 'Charm bracelet', 'Leather wrap', 'Spiked band', 'Plain band', 'Signet', 'Gem ring', 'Knuckle rings', 'Claw ring'] + [f'Cuff: {g}' for g in ['crude', 'plain', 'fine', 'ornate', 'legendary']]),
          ['items-bangles', 'items-armcuff', 'items-beadwrist', 'items-spikeband']),
    board('hip', 'At the hip (redo)', 'Hung at the body\'s side, tucked under the shoulder, behind the hand.',
          'Round 24 hung them in the air beside the hand. Now the top tucks under the shoulder and the rest shows past the body\'s edge. Fewer, bigger shapes. Book, bell, scroll case and belt skull cut.',
          C(['items-' + i for i in ['pouch', 'satchel', 'flask', 'hipflask', 'gourd', 'lantern', 'keyring', 'horn', 'fetish']] + [f'grades-pouch-{g}' for g in range(5)],
            ['Coin pouch', 'Satchel', 'Potion flask', 'Hip flask', 'Gourd', 'Belt lantern', 'Key ring', 'Horn', 'Fetish bundle'] + [f'Pouch: {g}' for g in ['crude', 'plain', 'fine', 'ornate', 'legendary']]),
          ['items-pouch', 'items-flask', 'items-gourd', 'items-keyring']),
    board('grades', 'Grades', 'The ladders: pendant and sun disc.',
          'Each grade changes the outline: a frame, then a scalloped frame with a drop, then a rayed star.',
          C([f'grades-pendant-{g}' for g in range(5)] + [f'grades-sun-{g}' for g in range(5)],
            [f'Pendant: {g}' for g in ['crude', 'plain', 'fine', 'ornate', 'legendary']] + [f'Sun: {g}' for g in ['crude', 'plain', 'fine', 'ornate', 'legendary']]),
          ['grades-pendant-1', 'grades-pendant-2', 'grades-sun-1', 'grades-sun-2']),
    board('mats', 'Materials, gems, wear', 'Medallions in eight materials, pendants in eight gems, four wear states.',
          'No glints or shine on any of them; a big stone keeps only the soft spot the plain person\'s pendant has.',
          C([f'mats-{m}' for m in ['wood', 'bone', 'bronze', 'iron', 'silver', 'gold', 'crystal', 'obsidian']] + [f'gems-{g}' for g in ['ruby', 'sapphire', 'emerald', 'amethyst', 'aqua', 'amber', 'pearl', 'jet']] + [f'conds-medallion-{c}' for c in ['new', 'worn', 'chipped', 'broken']],
            ['Wood', 'Bone', 'Bronze', 'Iron', 'Silver', 'Gold', 'Crystal', 'Obsidian', 'Ruby', 'Sapphire', 'Emerald', 'Amethyst', 'Aquamarine', 'Amber', 'Pearl', 'Jet', 'New', 'Worn', 'Chipped', 'Broken']),
          ['mats-bronze', 'mats-gold', 'gems-ruby', 'gems-sapphire']),
    board('kits', 'Charms together', 'Three charms on one person: priest, shaman, noble, sailor, fighter, mayor.',
          'Several pieces worn at once, on different builds, to check they sit together without clashing.',
          [(f'charms/kits-{k}.png', n) for k, n in [('cleric', 'Village priest'), ('shaman', 'Spirit talker'), ('noble', 'Minor noble'), ('sailor', 'Sailor ashore'), ('brute', 'Pit fighter'), ('mayor', 'Town mayor')]], ['kits-cleric', 'kits-mayor']),
]
deck = {'title': 'Round 25: shields and charms', 'topic': 'art', 'stack': 'r25-art', 'cards': cards}
out = os.path.join(ROOT, 'tools', 'riffle', 'decks', 'r25-guard.json')
json.dump(deck, open(out, 'w', encoding='utf8'), indent=1, ensure_ascii=False)
print('wrote', out, len(cards), 'cards')
