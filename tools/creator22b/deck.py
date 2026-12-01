# Round 22, lane creator22b: writes the draft Riffle deck tools/riffle/decks/r22-creator22b.json (not sent; the lead sends).
import json, os
def I(n): return f'../../../docs/clips/creator22b/{n}.png'
def Q(id, title, text, why, pick, images=None):
    c = {'id': id, 'kind': 'question', 'rarity': 'uncommon', 'title': title, 'text': text, 'why': why, 'pick': pick}
    if images: c['images'] = images
    return c
cards = [
 {'id': 'changed', 'kind': 'design', 'rarity': 'epic', 'title': 'Unit plan: labels redone',
  'text': 'Second pass on the unit creator plan. Same web feel, every label redone from your notes. Mark any part off.',
  'why': 'You said the web vibe was right and the labels wrong, then said why. Each part below is one of your notes and what changed for it.',
  'pick': 'Nothing gets built yet; the first step is still one board for you to approve.',
  'images': [I('triangle')],
  'details': 'Full plan: docs/creator22b.md (the first pass, docs/creator22.md, is kept). About 235 to 360 agent-hours over eleven stages.',
  'parts': [
   {'id': 'steps', 'title': 'Steps before a name', 'text': 'Levels 1 to 5 add one visible piece each; the base role name lands at 6.', 'images': [I('ladder-archer')]},
   {'id': 'roster', 'title': 'A new, plain roster', 'text': 'Plain bases and branches; 58 of today\'s heroes become the honed outer ring.', 'images': [I('triangle')]},
   {'id': 'tri', 'title': 'Knight, rogue, mage', 'text': 'A flat triangle: direction is the mix, distance out is how honed.', 'images': [I('triangle-3d')]},
   {'id': 'map', 'title': 'Weapon neighbours', 'text': 'Spear, halberd, axe: cheap moves to a neighbour keep your skills.', 'images': [I('weapons')]},
   {'id': 'layers', 'title': 'Five layers', 'text': 'Triangle spot, purpose, fighting style, weapon traits, school.', 'images': [I('layers')]},
   {'id': 'schools', 'title': 'Schools of magic', 'text': 'Your six, Elemental with six elements inside, plus two of mine.', 'images': [I('schools')]},
  ]},
 {'id': 'ladders', 'kind': 'design', 'rarity': 'rare', 'title': 'Peasant to base role',
  'text': 'Four ladders: one new piece each level, the name at level 6, then it spreads out. Yellow: the new piece.',
  'why': 'Your words: crude bow, ok bow, hood, good bow, good hood, then a base archer. The archer ladder is exactly that (plus a quiver). The other three do the same for knight, caster and rogue.',
  'pick': 'These are sketches of which shape changes, not the art. Stage 0 draws your archer ladder properly for you to approve.',
  'images': [I('ladder-archer')],
  'parts': [
   {'id': 'archer', 'title': 'Archer, then Ranger', 'text': 'Crude bow, ok bow, hood, quiver, good bow, good hood = Archer.', 'images': [I('ladder-archer')]},
   {'id': 'soldier', 'title': 'Soldier, then Paladin', 'text': 'Wooden sword, padded coat, pot helm, plank shield, crude sword, crude armour.', 'images': [I('ladder-soldier')]},
   {'id': 'apprentice', 'title': 'Apprentice, then Pyromancer', 'text': 'Walking stick, hood (the same piece), book, robe, carved staff, pointed hat.', 'images': [I('ladder-apprentice')]},
   {'id': 'thief', 'title': 'Thief, then Twinfang', 'text': 'Kitchen knife, face scarf, second knife, hood, leather vest, short cape.', 'images': [I('ladder-thief')]},
  ]},
 Q('tri', 'Triangle or 3D?', 'Knight, rogue, mage at the corners of a flat triangle, or as three axes in 3D?',
   'Looking straight down the three axes of the 3D version gives exactly this triangle, so nothing is lost. Turned, 3D slides near and far roles over each other, and a still on the phone can\'t show which are honed.',
   'The flat triangle: direction is the mix, distance out is how honed.', [I('triangle'), I('triangle-3d')]),
 {'id': 'roster', 'kind': 'design', 'rarity': 'rare', 'title': 'The new roster',
  'text': '7 plain bases at level 6, 22 plain branches at 12, 58 honed roles at 18: today\'s heroes, by name.',
  'why': 'Plain and generic near the middle, honed and focused far out, as you asked. Casters pick a school at the branch; honed roles focus an element or a style.',
  'pick': 'Mark any name that feels off; renaming is cheap now.',
  'images': [I('triangle')],
  'parts': [
   {'id': 'knight', 'title': 'Knight side', 'text': 'Soldier and Brawler, their six branches and honed roles.', 'images': [I('triangle-knight')]},
   {'id': 'rogue', 'title': 'Rogue side', 'text': 'Thief, Archer and Tinker, their eight branches and honed roles.', 'images': [I('triangle-rogue')]},
   {'id': 'mage', 'title': 'Mage side', 'text': 'Apprentice and Acolyte, their eight branches and honed roles.', 'images': [I('triangle-mage')]},
   {'id': 'unique', 'title': 'Two stay unique', 'text': 'The Griffon (a beast) and The Mob (a crowd of peasants).'},
   {'id': 'ranger', 'title': 'One rename', 'text': 'The Archer hero becomes Ranger, since Archer is now the base role.'},
  ]},
 {'id': 'maps', 'kind': 'design', 'rarity': 'rare', 'title': 'Weapon and armour maps',
  'text': 'Neighbours are cheap to move between. Spear to axe goes through the halberd, as you said.',
  'why': 'Using a weapon builds practice: all of it carries to the same weapon, half to a neighbour, a quarter two lines away. Skills ask for traits (sharp and sweeps), so neighbours share skills.',
  'pick': 'The middle of the map is the peasant\'s own tools; every war weapon grows from one.',
  'images': [I('weapons')],
  'parts': [
   {'id': 'weapons', 'title': 'Weapon map', 'text': 'Your spear, halberd, axe path in yellow; straight from spear to axe is far.', 'images': [I('weapons')]},
   {'id': 'armour', 'title': 'Armour map', 'text': 'Robes, leather, iron, hides. Dragon scale from two lines; gold pieces from bosses.', 'images': [I('armour')]},
  ]},
 {'id': 'layers', 'kind': 'design', 'rarity': 'rare', 'title': 'Five layers per unit',
  'text': 'Triangle spot, purpose, fighting style, weapon traits, school. A skill asks for layers, never a hero.',
  'why': 'Your "multiple levels": schools for casters, fighting styles, sharp or blunt, fast or slow, area or single, and attack, defence, support, utility. Purpose is its own layer, so a Radiant caster can heal or smite.',
  'pick': 'Level-ups offer three skills the unit\'s layers allow, leaning to what it already uses.',
  'images': [I('layers')]},
 {'id': 'schools', 'kind': 'design', 'rarity': 'rare', 'title': 'Schools of magic',
  'text': 'Elemental, Radiant, Dark, Occult, Spirit, Illusion: yours. Song and Mind: mine. Elemental holds six elements.',
  'why': 'Each school has its play, its statuses, its look and the heroes it grows from. A school shows as shapes on the focus, trims and hems, never colour alone.',
  'pick': 'Bombs, brews and machines stay kit, a fighting style, not a school.',
  'images': [I('schools')]},
 Q('name', 'When does a name land?', 'Base role at level 6, branch at 12, honed at 18; before 6 it is "Peasant" with gear steps?',
   'Your archer needs five gear steps before it is an archer. The look changes every level, which tells the story; the name is the payoff.',
   'Names at 6, 12 and 18; levels 1 to 5 are visible gear steps.', [I('ladder-archer')]),
 Q('earned', 'Where early pieces come', 'The first pieces come with the level (two offered, one picked), not from the shop?',
   'A video can then show a peasant growing fight to fight with no shop visits. From the base role on, the shop and drops take over.',
   'Earned with the level; shop and drops from level 6 on.'),
 Q('heroes', 'Heroes as honed roles?', 'Today\'s heroes become the honed ring under their own names, and stay as presets?',
   'Keeps their names, looks and kits; their 180 abilities become the skill pool. Only the Archer hero is renamed (Ranger). Griffon and The Mob stay unique.',
   'Yes: 58 honed roles plus presets; two unique.', [I('triangle-knight')]),
 Q('mine', 'Song and Mind schools?', 'I added two schools: Song (Bard) and Mind (Telekinetic, Clockmaker, Seer). Keep them?',
   'Song already has its own rule in the game: it works by being heard, so Silence stops it. Mind has three heroes no other school fits, all about moving and timing rather than hurting.',
   'Keep both.', [I('schools')]),
 Q('druid', 'Druid: Spirit or Nature?', 'Druid inside the Spirit school, or a Nature school of its own?',
   'Roots, beasts and ancestors are all spirits of the land, and one fewer school keeps the list short.',
   'Inside Spirit.'),
 Q('focus', 'How far does focus go?', 'Elementalist casts any two elements; the honed role commits to one, keeps one other plain?',
   'Matches "you can focus on a magic type more": a Pyromancer gets fire\'s big spells (Inferno) but can still cast a plain frost one.',
   'Two at branch; one mastered plus one plain when honed.'),
 Q('switch', 'Cost of a weapon switch', 'Practice carries half per line on the weapon map, so far jumps start from nothing?',
   'One rule makes the spear, halberd, axe path worth walking, and a spearman who grabs an axe is clumsy with it at first.',
   'Half per line; nothing three or more lines away.', [I('weapons')]),
 Q('purpose', 'Purpose: its own layer?', 'Attack, defence, support, utility on each skill, shown as a mix per unit, apart from the triangle?',
   'A Radiant caster can be support (Cleric) or attack (Smite) without moving on the triangle. A per-unit lean can steer what level-ups offer; in videos it comes from personality.',
   'Its own layer, one per skill, with an optional lean per unit.', [I('layers')]),
 Q('style', 'One fighting style a time?', 'The style is whatever the hands hold now; other known style skills wait?',
   'Shield and blade needs a shield; twin blades need two blades. Tying style to the hands keeps it visible in the look.',
   'Style follows the hands; other known skills wait.'),
 Q('names', 'Base and branch names', 'Soldier, Brawler, Archer, Thief, Tinker, Apprentice, Acolyte, and plain branches. Right feel?',
   'You wanted the first splits generic and simple. Branch names stay plain too (Man-at-arms, Sneak, Brewer, Spirit Caller); the honed names carry the flavour.',
   'These names; mark any to change.', [I('triangle')]),
]
deck = {'title': 'Unit creator plan, second pass', 'topic': 'builds', 'stack': 'r22b', 'cards': cards}
bad = 0
for c in cards:
    for k, lim in (('title', 26), ('text', 110), ('why', 300), ('pick', 150)):
        if len(c.get(k, '')) > lim: print('LONG', c['id'], k, len(c[k])); bad += 1
    for p in c.get('parts', []):
        if len(p['title']) > 40: print('LONG part title', p['id']); bad += 1
        if len(p['text']) > 120: print('long part text', c['id'], p['id'], len(p['text'])); bad += 1
    for im in c.get('images', []) + [i for p in c.get('parts', []) for i in p.get('images', [])]:
        if not os.path.exists(os.path.join(os.path.dirname(__file__), '..', 'riffle', 'decks', im)): print('MISSING', im); bad += 1
out = os.path.join(os.path.dirname(__file__), '..', 'riffle', 'decks', 'r22-creator22b.json')
open(out, 'w', encoding='utf-8').write(json.dumps(deck, indent=1, ensure_ascii=False) + '\n')
print('wrote', os.path.normpath(out), len(cards), 'cards', bad, 'problems')
