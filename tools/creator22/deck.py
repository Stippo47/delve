# Round 22, lane creator22: writes the draft Riffle deck tools/riffle/decks/r22-creator22.json (not sent; the lead sends).
import json, os
IMG = '../../../docs/clips/creator22/web.png'
def Q(id, title, text, why, pick):
    return {'id': id, 'kind': 'question', 'rarity': 'uncommon', 'title': title, 'text': text, 'why': why, 'pick': pick}
cards = [
 {'id': 'understand', 'kind': 'design', 'rarity': 'epic', 'title': 'Unit creator: is this it?',
  'text': 'Your unit creator ask said back in seven lines. Mark any line I got wrong. Nothing gets built yet.',
  'why': 'You asked "tell me if you get what I mean". Each line is one part of the ask, so you can mark exactly the one that is off before the plan goes further.',
  'pick': 'If these are right, the next card is the plan built on them.',
  'parts': [
   {'id': 'fewer', 'title': 'Fewer unit types', 'text': 'One kind of unit, a person, in place of 60 fixed heroes.'},
   {'id': 'peasant', 'title': 'Everyone starts a peasant', 'text': 'Sack tunic, farm tool. Over levels it grows into a role: you follow it from pitchfork to mage.'},
   {'id': 'gear', 'title': 'Gear makes the unit', 'text': 'What it holds, wears and has learned decide what it is, and how it looks.'},
   {'id': 'weapons', 'title': 'Weapons from parts', 'text': 'The Warhelm throw, but a water trident that comes back and drags the foe. Same throw, other weapon, other result.'},
   {'id': 'skills', 'title': 'Two kinds of skills', 'text': 'Ones that need a weapon or gear (a shield move needs a shield), and ones it knows whatever it holds.'},
   {'id': 'grades', 'title': 'A graded wardrobe', 'text': 'Wooden sword, crude then better knight armour, good iron, legendary iron or dragon scale. New shapes, not recolours.'},
   {'id': 'web', 'title': 'A web, not trees', 'text': 'Lines differ in length, and roles and pieces can be shared between lines.'},
  ]},
 {'id': 'model', 'kind': 'design', 'rarity': 'epic', 'title': 'The plan in one card',
  'text': 'Body, gear, skills, level. Weapons in four parts. Callings at levels 3, 6 and 10 on a web of roles.',
  'why': 'Every piece of your trident already works on some hero today (the returning hammer, the throw and leap, the harpoon drag, the soak).',
  'pick': 'Build in stages: grade art first, battle mode before the campaign.',
  'details': 'Full plan: docs/creator22.md. Rough size: about 195 to 300 agent-hours over ten stages, about 60 new art pieces. The round 16 pinned "Unit maker" card (15 to 25 hours) is roughly stages 1 and 3 of this.',
  'images': [IMG],
  'parts': [
   {'id': 'slots', 'title': 'Gear slots', 'text': 'Head, body, back, main hand, off hand, charm. Pieces of different lines mix, and it shows.'},
   {'id': 'parts', 'title': 'A weapon is four parts', 'text': 'Family (how it is held), grade, head (returns, hooked, weighted...), theme (water, fire...).'},
   {'id': 'trident', 'title': 'Your trident', 'text': 'Trident, iron, hooked and returns, water. Thrown: it bites, comes back and drags the foe, soaked.'},
   {'id': 'skills', 'title': 'Weapon, gear and free skills', 'text': 'Three abilities and a trait in a fight, as now. A unit can know more and picks which three to carry.'},
   {'id': 'web', 'title': 'Peasant to role', 'text': 'At levels 3, 6, 10 a calling offers roles next on the web. Some lines stop at 6; Mage goes on to Archmage.', 'images': [IMG]},
   {'id': 'themes', 'title': 'Elements are themes', 'text': 'Fire, frost, storm, water, earth and air Mages are one role with six themes.'},
   {'id': 'grades', 'title': 'About 100 art pieces', 'text': "About 40 lifted out of today's heroes, about 60 new. A grade step must change a shape seen from above."},
   {'id': 'heroes', 'title': 'The 60 heroes', 'text': 'Most become roles, themes or skills; each kept as a ready-made preset; about eight stay unique.'},
   {'id': 'video', 'title': 'For the videos', 'text': "A commenter's named peasant, followed fight to fight; the look changes at each calling, no words needed."},
   {'id': 'first', 'title': 'First step', 'text': 'One board: the knight armour and sword lines on a peasant, for you to approve before anything else.'},
  ]},
 Q('heroes', 'Keep the 60 heroes?', 'Kept as ready-made presets to load, fight or hire; new units start as peasants. Agree?',
   'Their 180 abilities become the skill pool and their drawings stay for the presets, so nothing is lost. About eight are not about gear (Werewolf, Clockmaker, Jester, Enchantress, Telekinetic, Mob, Valkyrie, Griffon) and stay unique.',
   'Presets, with those eight kept as unique named heroes.'),
 Q('calling', 'Who picks the role?', 'At levels 3, 6 and 10, two or three roles next on the web are offered. Who chooses?',
   'Leaning the offer towards what the unit used and wore keeps its story coherent: a peasant that fought with spear and shield is offered Militia first. In videos and survivors mode nobody is there to choose.',
   'You choose; the game chooses in videos and survivors mode.'),
 Q('spells', 'Do spells need a staff?', 'Spells as learned skills anyone keeps, or only with a staff in hand?',
   'Free spells let a knight learn one, which is the overlap you described. A focus (staff, wand, orb, book) still matters: it adds its theme and shapes the spells.',
   'Spells are free; a focus adds its theme and shapes them.'),
 Q('slots', 'Skills in a fight', 'Keep three abilities and a trait per unit in a fight?',
   'The fight brain, the screens and the balance tools are built around three and a trait. More skills can be known; the unit carries three.',
   'Three and a trait, as now; more can be known.'),
 Q('swap', 'Swap gear freely?', 'Can gear be changed at camp any time, and what happens to its skills?',
   "Free swapping keeps trying things cheap. Weapon and gear skills go quiet without their gear. The role stays, since it is the unit's story; a later calling can branch into an overlap role.",
   'Swap at camp any time; skills need their gear; the role stays.'),
 Q('forge', 'Build weapons yourself?', 'Weapons found or bought whole, or put together freely from parts?',
   'Fully free assembly breaks balance and makes finds less special. A forge that swaps one part (the head or the theme) for gold still lets you make the trident you want.',
   'Found or bought whole; a forge at camp swaps one part for gold.'),
 Q('grade', 'What is a new grade?', 'In the art, what has to change for a piece to count as the next grade?',
   'You have sent back slight recolours passed off as new designs. A grade must change a shape seen from above at game size: helm outline, pauldrons, crest, cape. Themes are effects on the weapon, named as effects.',
   'A visible shape change; colour is never a grade.'),
 Q('source', 'Where does gear come from?', 'The camp shop up to the deepest dungeon beaten; legendary pieces only from bosses?',
   'Ties the wardrobe to progress and makes the top pieces a story beat: the Cinder Drake drops dragon scale.',
   'Shop by dungeon; legendary and dragon scale only from bosses.'),
 Q('plate', 'Heavy armour on mages?', 'Allowed, but it slows walking and stretches spell cooldowns a little?',
   'Lets a plate-wearing mage exist, as the web allows, without it being free. Stops the obvious best-of-both stack.',
   'Allowed, with a small cost to speed and spell cooldowns.'),
 Q('where', 'Where does it go first?', 'Battle mode and the video tools first, the campaign only once it feels right?',
   'Videos are the goal and battle mode needs no save changes. The campaign keeps working as it is meanwhile.',
   'Battle mode and videos first; the campaign later.'),
 Q('naming', 'How is a role named?', 'The web\'s name plus the theme, like "Tide Hunter" or "Ember Knight"?',
   "Says what the unit is at a glance. The unit's own name is separate and can be a commenter's name for the videos.",
   'Web name plus theme; the unit keeps its own name.'),
]
deck = {'title': 'Unit creator plan', 'topic': 'builds', 'stack': 'r22', 'cards': cards}
for c in cards:
    for k, lim in (('title', 26), ('text', 110), ('why', 300), ('pick', 150)):
        if len(c.get(k, '')) > lim: print('LONG', c['id'], k, len(c[k]))
    for p in c.get('parts', []):
        if len(p['title']) > 40: print('LONG part title', p['id'])
        if len(p['text']) > 120: print('long part text', c['id'], p['id'], len(p['text']))
out = os.path.join(os.path.dirname(__file__), '..', 'riffle', 'decks', 'r22-creator22.json')
open(out, 'w', encoding='utf-8').write(json.dumps(deck, indent=1, ensure_ascii=False) + '\n')
print('wrote', os.path.normpath(out), len(cards), 'cards')
