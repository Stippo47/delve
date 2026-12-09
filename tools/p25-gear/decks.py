# Round 25 polish lane p25-gear: adds a "Polished" report card (one part per fix, before beside after) to each r25 gear
# deck, and a note on every item a fix changed. Run once; it replaces its own card and notes if run again.
#   python tools/p25-gear/decks.py
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
DECKS = os.path.join(HERE, '..', 'riffle', 'decks')
C = '../../../docs/clips/'
B = lambda lane, f: f'{C}p25-gear/before/{lane}/{f}'
A = lambda lane, f: f'{C}{lane}/{f}'
NOTE = 'Polished: '

FIXES = {
 'r25-blades': dict(after='r25-blades-report', text='Four weak spots fixed: thin swords told apart, the khopesh a blade, the masterwork guard straight.', parts=[
   ('thin', 'Rapier, sabre, katana', 'Rapier: longer, thinner needle under a wider gold cross. Sabre: a strong curve. Katana: bigger dark tsuba, clear of the shoulder.',
     [B('r25-blades', 'study-fam-held.png'), C + 'p25-gear/work/fam-held.png']),
   ('khopesh', 'Khopesh', 'Was an even hook, like a cane. Now a narrow neck opening into a broad sickle crescent with a sharp point.',
     [B('r25-blades', 'sw-shape-fam-khopesh.png'), A('r25-blades', 'sw-shape-fam-khopesh.png')]),
   ('master', 'Masterwork guard', 'Its quillons curled toward the point and showed as a C under the fist. Now straight, flaring into broad flat ends.',
     [B('r25-blades', 'sw-grade-grade-arming-master.png'), A('r25-blades', 'sw-grade-grade-arming-master.png')]),
 ], items={'fam-rapier': 'longer, thinner, a wider cross', 'fam-sabre': 'a stronger curve, a bolder knuckle bow', 'fam-katana': 'a bigger tsuba that clears the shoulder',
          'fam-khopesh': 'a sickle crescent, not a cane', 'grade-arming-master': 'straight flared guard, no C', 'grade-great-master': 'straight flared guard'}),
 'r25-r25-heavy': dict(after='report', text='The halberd axe and the glaive edge now face outward, clear of the chin.', parts=[
   ('halberd', 'Halberd', 'The axe was turned in under the chin. Turned out, the head clears the face and reads on the floor.',
     [B('r25-heavy', 'halberd-1.png'), A('r25-heavy', 'halberd-1.png')]),
   ('glaive', 'Glaive', 'The edge faces outward now; the effects line follows it.',
     [B('r25-heavy', 'glaive-3.png'), A('r25-heavy', 'glaive-3.png')]),
 ], items={**{f'halberd-{i}': 'the axe faces outward' for i in range(5)}, **{f'glaive-{i}': 'the edge faces outward' for i in range(5)}}),
 'r25-r25-ranged': dict(after='about', text='The slingshot is held like the Archer\'s bow now; the crossbow stirrup shows past the bolt.', parts=[
   ('sling', 'Slingshot', 'Was a busy dark wedge. Now a wide Y with its band as a live string, like the Archer\'s: straight at rest, pulled back as it draws.',
     [B('r25-ranged', 'slings-slingshot.png'), A('r25-ranged', 'slings-slingshot.png')]),
   ('stirrup', 'Crossbow stirrup', 'Was hidden behind the bolt. Now a broad iron loop whose sides stand clear of the bolt.',
     [B('r25-ranged', 'crossbows-light-good.png'), A('r25-ranged', 'crossbows-light-good.png')]),
 ], videos={'sling': [A('r25-ranged', 'film-draw-slingshot.mp4')]},
 items={'slingshot-crude': 'held like a bow, the band a live string', 'slingshot': 'held like a bow, the band a live string', 'slingshot-good': 'held like a bow, the band a live string',
        'slingshot-fine': 'held like a bow, the band a live string', 'light-good': 'a broad stirrup, clear of the bolt', 'heavy-master': 'a broad stirrup, clear of the bolt'},
 retext={'slingshot': 'held as the Archer holds a bow'}),
 'r25-guard': dict(after='report', text='Hand guards now sit on the person\'s own fist; neck pieces and rings are bigger and bolder.', parts=[
   ('wraps', 'Wraps', 'Was a flat, bigger fist of its own. Now the person\'s own fist with straps on it.',
     [B('r25-guard', 'shields-guard-0.png'), A('r25-guard', 'shields/guard-0.png')]),
   ('bracer', 'Bracer', 'The same fist as the other hand, the cuff behind it; no stray shadow under it.',
     [B('r25-guard', 'shields-guard-1.png'), A('r25-guard', 'shields/guard-1.png')]),
   ('holy', 'Holy symbols', 'Too small: now a third bigger, and from the fine grade the symbol stands on a dark enamel field inside its rim.',
     [B('r25-guard', 'charms-items-holystar.png'), A('r25-guard', 'charms/items-holystar.png'), B('r25-guard', 'charms-items-hand.png'), A('r25-guard', 'charms/items-hand.png')]),
   ('pendant', 'Pendants', 'Every piece hung alone under the chin is drawn a third bigger.',
     [B('r25-guard', 'charms-items-pendant.png'), A('r25-guard', 'charms/items-pendant.png'), B('r25-guard', 'arena-charms.png'), A('r25-guard', 'arena/charms.png')]),
   ('rings', 'Rings', 'Finger rings drawn 1.6 times bigger, so the stone reads on the fist.',
     [B('r25-guard', 'charms-items-gemring.png'), A('r25-guard', 'charms/items-gemring.png')]),
 ], items={'guard-0': 'the person\'s own fist, straps on it', 'guard-1': 'the person\'s own fist',
          **{k: 'a third bigger' for k in ['items-pendant', 'items-medallion', 'items-locket'] + [f'grades-pendant-{i}' for i in range(5)] + ['conds-medallion-new', 'conds-medallion-worn', 'conds-medallion-chipped', 'conds-medallion-broken']},
          **{k: 'a third bigger, a dark field behind the symbol' for k in ['items-sun', 'items-wheel', 'items-crescent', 'items-holystar', 'items-hand'] + [f'grades-sun-{i}' for i in range(5)]},
          **{k: '1.6 times bigger' for k in ['items-band', 'items-signet', 'items-gemring']}}),
 'r25-r25-wear': dict(after='report', text='Crowns read on fair hair, big hair stays under hats, the hood is a hood, wool and linen show.', parts=[
   ('crown', 'Crowns on fair hair', 'A velvet cap fills the ring (crimson, the second colour) and the band sits on a darker shadow. The iron crown stays open.',
     [C + 'p25-gear/wear-before/crowns-blonde.png', C + 'p25-gear/wear-after/crowns-blonde.png']),
   ('hair', 'Hair under hats', 'An afro or wild mane showed its full width under a brim. Now the hair is kept close to the head under it.',
     [C + 'p25-gear/wear-before/hair-under-nasal.png', C + 'p25-gear/wear-after/hair-under-nasal.png', C + 'p25-gear/wear-before/hair-under-strawhat.png', C + 'p25-gear/wear-after/hair-under-strawhat.png']),
   ('hood', 'Hooded cloak', 'The hood read as a lighter lobe. Now the cloak\'s own cloth, open: a dark hollow inside it, as a hood fallen back.',
     [C + 'p25-gear/wear-before/hooded-cloak.png', C + 'p25-gear/wear-after/hooded-cloak.png']),
   ('cloth', 'Cloth', 'In one dye they matched. Wool now has knitted ribs, linen a few soft folds; felt and cloth stay smooth.',
     [C + 'p25-gear/wear-before/hood-cloth.png', C + 'p25-gear/wear-after/hood-cloth.png', C + 'p25-gear/wear-before/hat-cloth.png', C + 'p25-gear/wear-after/hat-cloth.png']),
 ], items={'crown-1': 'a velvet cap inside the ring', 'crown-2': 'a velvet cap inside the ring', 'hooded-cloak-0': 'the hood open, a dark hollow'}),
 'r25-r25-casters': dict(after='report', text='The crystal shard and quill wands are held at their ends, not part way along.', parts=[
   ('crystal', 'Crystal shard wand', 'The bound end now lies in the fist; the shard runs forward from it.',
     [B('r25-casters', 'form-wand-crystal.png'), A('r25-casters', 'form-wand-crystal.png')]),
   ('quill', 'Quill wand', 'The bare quill lies in the fist; the feather starts past it.',
     [B('r25-casters', 'form-wand-quill.png'), A('r25-casters', 'form-wand-quill.png')]),
 ], items={'form-wand-crystal': 'held at its bound end', 'form-wand-quill': 'held by the bare quill'}),
}

for deck, F in FIXES.items():
    path = os.path.join(DECKS, deck + '.json')
    d = json.load(open(path, encoding='utf-8'))
    cards = [c for c in d['cards'] if not c['id'].endswith('-polished')]
    pid = (deck.replace('r25-r25-', 'r25-')) + '-polished'
    parts = []
    for p in F['parts']:
        part = {'id': p[0], 'title': p[1], 'text': p[2], 'images': p[3]}
        if F.get('videos', {}).get(p[0]): part['videos'] = F['videos'][p[0]]
        parts.append(part)
    card = {'id': pid, 'kind': 'report', 'rarity': 'rare', 'title': 'Polished', 'text': F['text'],
            'why': 'Each part: round 25 as it was, then polished, both drawn by the game. Nothing else in the deck changed.', 'parts': parts}
    at = next(i for i, c in enumerate(cards) if c['id'] == F['after']) + 1
    cards.insert(at, card)
    for c in cards:
        for it in c.get('items', []):
            t = it.get('text', '')
            if t.startswith(NOTE) or ' ' + NOTE in t: t = t[:t.find(NOTE)].rstrip(' .;') if t.find(NOTE) > 0 else ''
            if it['id'] in F.get('retext', {}): t = F['retext'][it['id']]
            if it['id'] in F['items']:
                note = NOTE + F['items'][it['id']] + '.'
                t = (t.rstrip('.') + '. ' + note) if t else note
                if len(t) > 110: t = note
            if t: it['text'] = t
            elif 'text' in it: del it['text']
    d['cards'] = cards
    json.dump(d, open(path, 'w', encoding='utf-8', newline='\n'), indent=1, ensure_ascii=False)
    print('wrote', deck, len(cards), 'cards')
