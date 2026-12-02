# Round 24 (lane video24): the board card of the refilmed set for tools/riffle/decks/r24-video24.json, from
# tools/video24/list.txt and the films' logs. Prints the card as JSON; the rest of the deck is written by hand.
#   python tools/video24/deck.py > board.json
import json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LABEL = {
 '01-rats': '73 rats on a Paladin', '02-berserker': 'Berserker in a ring', '03-haymaker': 'Haymaker and bandits',
 '04-werewolves': 'Werewolf pack', '05-goblins': 'The goblin mob', '06-dragonborn': 'Dragonborn and imps',
 '06-speed-armour': 'Fast vs armoured', '07-peasants': 'Peasant revolt', '08-wurm': 'Wurm and villagers',
 '09-monk': 'Monk and ogres', '10-glass': 'Glass cannons', '11-assassins': 'Assassins', '12-slimes': 'Slime split',
 '13-bombs': 'Bomb rush', '14-necro': 'Necromancer', '15-frost': 'Frost and shatter', '16-king': 'The Bone King',
 '16-bear': 'Bear and digger', '17-spider': 'Momma Spider', '18-samurai': 'Samurai waves',
 '19-gladiator': 'Gladiator gauntlet', '20-bard': 'Villager army, bard', '21-wide-titans': 'Wide: troll vs yeti',
 '22-wide-troll': 'Wide: archers vs troll', '23-wide-tanks': 'Wide: tanks vs casters', '24-farmer-witch': 'Farmer vs witch'}
OPEN = {'hook': 'opens on the last moments', 'drop': 'drop-in opening', 'board': 'line-up cards', 'card': 'title card',
        'versus': 'face-off opening', 'callout': 'pointer tags opening', 'rollcall': 'roll call opening'}
NOTE = json.load(open(sys.argv[1], encoding='utf-8')) if len(sys.argv) > 1 else {}
items = []
for line in open(os.path.join(ROOT, 'tools/video24/list.txt')):
    a = line.split()
    if not a: continue
    name, scn, intro = a[0], a[1], a[2]
    for nb in ('', '-nobars'):
        f = f'docs/clips/video24/films/{name}{nb}.mp4'
        if not os.path.exists(os.path.join(ROOT, f)): continue
        log = open(os.path.join(ROOT, f'docs/clips/video24/films/{name}{nb}.log'), encoding='utf-8', errors='replace').read()
        m = re.search(r'([\d.]+)s \(hook', log); secs = float(m.group(1)) if m else 0
        lab = LABEL.get(name, name) + (', no bars' if nb else '')
        txt = f"{round(secs)} s, {OPEN[intro]}{', silent' if intro == 'hook' else ''}." + (' ' + NOTE[name + nb] if NOTE.get(name + nb) else '')
        items.append({'id': name + nb, 'label': lab[:40], 'video': '../../../' + f, 'text': txt})
print(json.dumps(items, indent=1, ensure_ascii=False))
