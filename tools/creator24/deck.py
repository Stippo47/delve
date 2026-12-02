# Round 24, lane creator24: writes the draft Riffle deck tools/riffle/decks/r24-creator24.json (topic builds, stack
# r24) for the third pass of the unit creator plan, and checks the card limits. Not sent; the lead reviews and sends.
#   python tools/creator24/deck.py
import json, os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
P = lambda n: f'../../../docs/clips/creator24/{n}.png'
LIM = {'title': 26, 'text': 110, 'why': 300, 'pick': 150}

cards = [
    {'id': 'web', 'kind': 'design', 'rarity': 'epic', 'title': 'A behaviour web',
     'text': 'No tree. A unit stands on a circle and moves with what it does, picks up and learns. Mark any part off.',
     'why': 'You said: treat the web as a behavioural thing, heroes as guidelines not end goals, and a ranged unit ignoring the sword but drifting to rogue after a good dagger. Each part is one piece of that.',
     'pick': 'Nothing gets built yet. First step: one board of the six base weapons for you to approve.',
     'images': [P('circle')],
     'details': 'Six directions, each a thing a unit likes to do: Guard, Strike, Hunt, Trick, Cast, Mend. They are the six roles the game already gives heroes (tank, melee, ranged, skirmish, caster, support). Distance out is how set it is. Its spot comes from its gear, its skills and what it actually did in fights. It is born leaning one way, with a quirk; that fades as it fights. Nothing is locked: the web only steers what it wants and what it is offered.',
     'parts': [
         {'id': 'circle', 'title': 'The circle of six', 'text': 'Guard, Strike, Hunt, Trick, Cast, Mend. Like sits next to like; heroes are dots, no lines.', 'images': [P('circle')]},
         {'id': 'drift', 'title': 'Your ranger-to-rogue', 'text': 'Wren: slingshot, bow, skips the sword, takes a dagger, Archer-Thief, then Rogue.', 'images': [P('drift')]},
         {'id': 'loot', 'title': 'Looting', 'text': 'Each unit scores each drop: fit times how much better. Highest want takes it.', 'images': [P('loot')]},
         {'id': 'names', 'title': 'Names off the spot', 'text': 'A plain title as soon as it holds a weapon; then by main weapon or school; splits show both.'},
         {'id': 'landmarks', 'title': 'Heroes as landmarks', 'text': 'Near a hero, its kind of skills and gear come up more. Never its name. Griffon is back on.', 'images': [P('circle')]},
     ]},
    {'id': 'weapons', 'kind': 'design', 'rarity': 'rare', 'title': 'Base weapons',
     'text': 'Your five bases plus the knife from your note in the middle; material and variation as two separate knobs.',
     'why': 'Your note: stick, wooden club, slingshot, amber wand, rock; a spear before a pitchfork; sword materials crude wood to iron; broadsword, machete, rapier lines. Yellow on the map is what you named, grey is mine.',
     'pick': 'Material raises numbers and changes the shape; a variation changes how it fights and which skills it opens.',
     'images': [P('bases')],
     'parts': [
         {'id': 'bases', 'title': 'The weapon map', 'text': 'Everything grows from six bases. Farm tools are now variations further out.', 'images': [P('bases')]},
         {'id': 'materials', 'title': 'The material ladder', 'text': 'Crude wood, wood, stone, copper, iron, steel, rare. Each step changes the shape.', 'images': [P('materials')]},
         {'id': 'swords', 'title': 'Sword variations', 'text': 'Your sword lines drawn, with the estoc for the cut-off rapier.', 'images': [P('swords')]},
     ]},
    {'id': 'schools', 'kind': 'design', 'rarity': 'rare', 'title': 'Schools: fifteen',
     'text': 'Your notes folded in, plus five of mine for the gaps. Each school has one rule of its own.',
     'why': 'Alchemy and Hex added, plants into Elemental with the Druid, Occult as demonic and eldritch with Blood inside, Werewolf and Bearskin out of Spirit. Mine: Wild, Shadow, Runes, Artifice, and Fortune held.',
     'pick': 'Schools are themes for every unit, not only casters: a Guard can be Runes, a Thief Shadow or Hex.',
     'images': [P('schools')],
     'parts': [
         {'id': 'list', 'title': 'The fifteen', 'text': 'What each does, its statuses, which heroes sit in it, and what changed.', 'images': [P('schools')]},
         {'id': 'drives', 'title': 'Themes for everyone', 'text': 'Which of the six directions each school feeds.', 'images': [P('schools-drives')]},
     ]},
    {'id': 'shape', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Triangle, 3D or circle?',
     'text': 'Swap the knight, rogue, mage triangle for a circle of six: Guard, Strike, Hunt, Trick, Cast, Mend?',
     'why': 'Healing had no corner, so the Cleric landed beside the Knight. 3D keeps the same three corners. Two axes put the Knight and Rogue on one spot. On the circle healing has its own direction.',
     'pick': 'The circle of six.', 'images': [P('options'), P('circle')]},
    {'id': 'landmarks', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Heroes as landmarks?',
     'text': 'Heroes become dots where their kit puts them: no lines to them, never a unit\'s name?',
     'why': 'They stay your predefined characters. A unit passing near the Dame gets duelling-guard skills and gear in its own colours, maybe a cape, but is not called Dame. Nothing is forced into place.',
     'pick': 'Yes. 59 heroes on the circle (Griffon too); The Mob off it.', 'images': [P('circle')]},
    {'id': 'names', 'kind': 'question', 'rarity': 'uncommon', 'title': 'How a name reads',
     'text': 'A plain title the moment it holds any weapon, from where that weapon points; then set, then honed?',
     'why': 'Your "as soon as they get the weapon". A stick makes a steady peasant a Watchman, a hot one a Brawler. A bow makes an Archer; a school adds its word (Frost Archer). Split builds show both: Archer-Thief.',
     'pick': 'Plain at the first weapon, set by main weapon or school, honed adds the school, splits show both.', 'images': [P('drift')]},
    {'id': 'temper', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Born leaning one way?',
     'text': 'Each unit is born with a favourite direction, a second, and one quirk. It fades as the unit fights?',
     'why': 'Quirks (mine): Steady, Restless, Greedy, Generous. They steer choices most at level 1 and least by level 12: a unit becomes what it does. Gives videos characters without words.',
     'pick': 'Yes, with those four quirks to start.'},
    {'id': 'offers', 'kind': 'question', 'rarity': 'uncommon', 'title': 'What a level-up offers',
     'text': 'Three choices: two from near the unit\'s spot, one from a neighbouring direction. Nothing locked?',
     'why': 'Your "not too restrictive and each level to have a purpose": every level gives a piece, a skill or a tier, and the third offer is the door to drift. A gear skill still needs its gear.',
     'pick': 'Two near, one next door; any unit can pick up anything.'},
    {'id': 'loot', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Who takes the loot?',
     'text': 'Units take drops by want: fit times how much better. Automatic in battles and videos?',
     'why': 'Your example: the archer ignores the better sword; a good dagger fits her Roll and hood, so she takes it. On video it is a scene with no words: units walk to what they want.',
     'pick': 'Automatic in battle mode and videos; in the campaign you can hand an item to someone else.', 'images': [P('loot')]},
    {'id': 'bases', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Six bases?',
     'text': 'Your five base weapons plus the knife from your note, and no extra base for Guard or Mend?',
     'why': 'Guard and Mend have no weapon of their own. Instead a Guard starts with the stick and a pot lid in the off hand, and the amber wand\'s sparks can warm a friend as well as sting a foe.',
     'pick': 'Six: stick, wooden club, slingshot, amber wand, rock, knife.', 'images': [P('bases')]},
    {'id': 'ladder', 'kind': 'question', 'rarity': 'uncommon', 'title': 'The material ladder',
     'text': 'Crude wood, wood, stone, copper, iron, steel, then a rare boss-drop step. Uneven per family?',
     'why': 'Your sword ladder carried on. A stone sword is a wooden paddle with flaked stone teeth, so each step changes the shape. A bow has no metal steps; an axe starts at stone.',
     'pick': 'That ladder, uneven by family.', 'images': [P('materials')]},
    {'id': 'rapier', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Rapier into...?',
     'text': 'Your note stopped at "rapier into." Estoc: no edge, a long stiff point that pierces armour?',
     'why': 'It keeps the rapier\'s thrusts and adds an answer to armour, and from above it reads as longer and stiffer than the rapier, with a plain cross instead of the swept hilt.',
     'pick': 'The estoc.', 'images': [P('swords')]},
    {'id': 'plants', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Plants: an element?',
     'text': 'Plants as an element inside Elemental, the Druid its plant focus, not a Nature school?',
     'why': 'Your "plants are more elemental than spirit" and "Nature prob". Inside Elemental, plants mix with the others: they drink water and spread, and fire burns them.',
     'pick': 'An element inside Elemental.', 'images': [P('schools')]},
    {'id': 'blood', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Blood: in Occult?',
     'text': 'Occult gets three focuses inside it, like the elements: Demonic, Eldritch, Blood?',
     'why': 'Your "blood magic might even be its own school or class under occult with overlap". As a focus it shares Occult\'s rule (pay with your own health) and stays one step from Demonic.',
     'pick': 'A focus inside Occult.', 'images': [P('schools')]},
    {'id': 'mine', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Five schools of mine',
     'text': 'Wild, Shadow, Runes, Artifice and Fortune, for the gaps you felt. Which to add?',
     'why': 'Wild: beasts and shapeshifters (Werewolf, Bearskin). Shadow: rogue magic. Runes: marks that wait, and an answer to magic. Artifice: machines, since brews went to Alchemy. Fortune: luck, hard to balance.',
     'pick': 'Add Wild, Shadow, Runes and Artifice; hold Fortune.', 'images': [P('schools'), P('schools-drives')]},
    {'id': 'death', 'kind': 'question', 'rarity': 'uncommon', 'title': 'Rename Dark to Death?',
     'text': 'Necromancy\'s school called Death instead of Dark, so the new Shadow school can have "dark"?',
     'why': 'Necromancy feeds on the fallen, which "Death" says plainly. Two schools both about darkness would blur.',
     'pick': 'Yes, Death.'},
]

for c in cards:
    for k, n in LIM.items():
        if len(c.get(k, '')) > n: print(f'TOO LONG {c["id"]}.{k}: {len(c[k])} > {n}')
    for p in c.get('parts', []):
        if len(p['title']) > 26: print('TOO LONG part title', p['id'])
        if len(p['text']) > 110: print('TOO LONG part text', p['id'], len(p['text']))
    for img in c.get('images', []) + [i for p in c.get('parts', []) for i in p.get('images', [])]:
        if not os.path.exists(os.path.join(ROOT, 'tools', 'riffle', 'decks', img)): print('MISSING', img)

deck = {'title': 'Unit creator plan, third pass', 'topic': 'builds', 'stack': 'r24', 'cards': cards}
out = os.path.join(ROOT, 'tools', 'riffle', 'decks', 'r24-creator24.json')
with open(out, 'w', encoding='utf8') as f:
    json.dump(deck, f, indent=1, ensure_ascii=False)
print('wrote', os.path.relpath(out, ROOT), len(cards), 'cards')
