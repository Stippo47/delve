# Round 22, lane creator22b: the second-pass role web as data (docs/creator22b.md). Read by draw.py and deck.py.
# A plan only; nothing in the game reads it.
#
# The triangle: Knight at the top, Mage lower right, Rogue lower left. A role's ANGLE (degrees clockwise from the
# top) is its mix of the three: 0 pure knight, 120 pure mage, 240 pure rogue, 60 half knight half mage, and so on.
# Its RING is how honed it is: 0 the peasant in the middle, 1 base (level 6), 2 branch (level 12), 3 honed (level 18).

# id: (label, ring, angle, [parents], school or style note)
BASE = {
    'peasant': ('Peasant', 0, 0, [], ''),
    'soldier': ('Soldier', 1, 0, ['peasant'], ''),
    'acolyte': ('Acolyte', 1, 52, ['peasant'], ''),
    'apprentice': ('Apprentice', 1, 120, ['peasant'], ''),
    'tinker': ('Tinker', 1, 186, ['peasant'], ''),
    'thief': ('Thief', 1, 234, ['peasant'], ''),
    'archer': ('Archer', 1, 268, ['peasant'], ''),
    'brawler': ('Brawler', 1, 316, ['peasant'], ''),
}
BRANCH = {
    'knight': ('Knight', 2, 0, ['soldier'], 'shield and blade'),
    'priest': ('Priest', 2, 36, ['acolyte'], 'Radiant'),
    'spirit': ('Spirit Caller', 2, 58, ['acolyte'], 'Spirit'),
    'occult': ('Occultist', 2, 80, ['acolyte', 'apprentice'], 'Occult'),
    'dark': ('Dark Mage', 2, 100, ['apprentice', 'acolyte'], 'Dark'),
    'elem': ('Elementalist', 2, 120, ['apprentice'], 'Elemental'),
    'mind': ('Mentalist', 2, 139, ['apprentice'], 'Mind (mine)'),
    'illus': ('Illusionist', 2, 156, ['apprentice', 'thief'], 'Illusion'),
    'minstrel': ('Minstrel', 2, 172, ['apprentice', 'thief'], 'Song (mine)'),
    'brewer': ('Brewer', 2, 189, ['tinker'], 'kit'),
    'sapper': ('Sapper', 2, 206, ['tinker'], 'kit'),
    'sneak': ('Sneak', 2, 223, ['thief'], 'twin blades'),
    'brigand': ('Brigand', 2, 240, ['thief'], 'dirty fighting'),
    'sharp': ('Sharpshooter', 2, 254, ['archer', 'tinker'], 'shooting'),
    'hunter': ('Hunter', 2, 266, ['archer'], 'shooting'),
    'skirm': ('Skirmisher', 2, 278, ['archer'], 'thrown'),
    'duelist': ('Duelist', 2, 290, ['thief', 'soldier'], 'duelling'),
    'pugilist': ('Pugilist', 2, 302, ['brawler'], 'brawling'),
    'farmhand': ('Farmhand', 2, 314, ['brawler'], 'farm tools'),
    'barb': ('Barbarian', 2, 326, ['brawler'], 'fury'),
    'spear': ('Spearman', 2, 338, ['soldier'], 'reach'),
    'maa': ('Man-at-arms', 2, 350, ['soldier'], 'two hands'),
}
# the honed leaves: today's heroes (and their game names). id: (label, ring, angle, parents, focus, purpose lean)
# purpose: A attack, D defence, S support, U utility (the main one first)
LEAF = {
    'paladin': ('Paladin', 3, 18, ['knight', 'priest'], 'Radiant', 'DS'),
    'tower': ('Tower', 3, 4, ['knight'], 'shield and blade', 'D'),
    'dame': ('Dame', 3, 350, ['knight', 'duelist'], 'duelling', 'DA'),
    'oldguard': ('Old Guard', 3, 352, ['maa'], 'two hands', 'DA'),
    'warhelm': ('Warhelm', 3, 10, ['maa', 'elem'], 'Elemental: storm', 'A'),
    'warden': ('Warden', 3, 345, ['maa'], 'chain', 'U'),
    'bulwark': ('Bulwark', 3, 338, ['spear'], 'reach', 'D'),
    'valkyrie': ('Valkyrie', 3, 30, ['spear', 'priest'], 'Radiant', 'SA'),
    'harpooner': ('Harpooner', 3, 296, ['spear', 'skirm'], 'Elemental: water', 'UA'),
    'gladiator': ('Gladiator', 3, 320, ['spear', 'pugilist'], 'thrown', 'AU'),
    'berserker': ('Berserker', 3, 330, ['barb'], 'fury', 'A'),
    'wildmane': ('Wildmane', 3, 326, ['barb'], 'fury', 'A'),
    'bearskin': ('Bearskin', 3, 334, ['barb', 'spirit'], 'Spirit: beast', 'DA'),
    'werewolf': ('Werewolf', 3, 322, ['barb', 'spirit'], 'Spirit: beast', 'A'),
    'haymaker': ('Haymaker', 3, 314, ['farmhand'], 'farm tools', 'U'),
    'digger': ('Digger', 3, 310, ['farmhand', 'elem'], 'Elemental: earth', 'U'),
    'grandpa': ('Grandpa Sickle', 3, 316, ['farmhand'], 'farm tools', 'S'),
    'granny': ('Granny Reaper', 3, 312, ['farmhand', 'dark'], 'Dark', 'A'),
    'monk': ('Monk', 3, 302, ['pugilist', 'spirit'], 'Spirit: calm', 'AD'),
    'pirate': ('Pirate', 3, 292, ['duelist'], 'duelling', 'A'),
    'samurai': ('Samurai', 3, 288, ['duelist'], 'duelling', 'A'),
    'huntress': ('Javelin Huntress', 3, 280, ['skirm'], 'thrown', 'A'),
    'slinger': ('Slinger', 3, 276, ['skirm'], 'thrown', 'U'),
    'ninja': ('Ninja', 3, 272, ['skirm', 'illus'], 'Illusion', 'AU'),
    'ranger': ('Ranger', 3, 268, ['hunter'], 'shooting', 'A'),
    'falconer': ('Falconer', 3, 266, ['hunter'], 'shooting', 'A'),
    'trapper': ('Trapper', 3, 262, ['hunter', 'sapper'], 'kit', 'U'),
    'crossbow': ('Crossbowman', 3, 256, ['sharp'], 'shooting', 'AD'),
    'marksman': ('Marksman', 3, 252, ['sharp'], 'shooting', 'A'),
    'bandit': ('Bandit', 3, 242, ['brigand'], 'dirty fighting', 'U'),
    'jester': ('Jester', 3, 238, ['brigand', 'illus'], 'Illusion', 'U'),
    'twinfang': ('Twinfang', 3, 226, ['sneak'], 'twin blades', 'A'),
    'shade': ('Shade', 3, 220, ['sneak', 'illus'], 'Illusion', 'AU'),
    'grenadier': ('Grenadier', 3, 210, ['sapper'], 'kit', 'A'),
    'engineer': ('Engineer', 3, 204, ['sapper'], 'kit', 'AU'),
    'quarter': ('Quartermaster', 3, 208, ['sapper'], 'kit', 'S'),
    'alchemist': ('Alchemist', 3, 194, ['brewer'], 'kit', 'AU'),
    'plague': ('Plague Doctor', 3, 190, ['brewer', 'dark'], 'kit', 'US'),
    'chef': ('Chef', 3, 186, ['brewer'], 'kit', 'S'),
    'beekeeper': ('Beekeeper', 3, 182, ['brewer'], 'kit', 'SU'),
    'bard': ('Bard', 3, 172, ['minstrel'], 'Song', 'S'),
    'enchantress': ('Enchantress', 3, 158, ['illus'], 'Illusion', 'U'),
    'telekinetic': ('Telekinetic', 3, 144, ['mind'], 'Mind', 'UA'),
    'clockmaker': ('Clockmaker', 3, 140, ['mind', 'sapper'], 'Mind', 'SU'),
    'seer': ('Seer', 3, 136, ['mind', 'priest'], 'Mind', 'SU'),
    'pyro': ('Pyromancer', 3, 112, ['elem'], 'Elemental: fire', 'A'),
    'water': ('Water Mage', 3, 116, ['elem'], 'Elemental: water', 'SD'),
    'frost': ('Frost Mage', 3, 120, ['elem'], 'Elemental: frost', 'UA'),
    'storm': ('Storm Mage', 3, 124, ['elem'], 'Elemental: storm', 'A'),
    'air': ('Air Mage', 3, 128, ['elem'], 'Elemental: air', 'U'),
    'earth': ('Earth Mage', 3, 132, ['elem'], 'Elemental: earth', 'DU'),
    'necro': ('Necromancer', 3, 100, ['dark'], 'Dark', 'AU'),
    'warlock': ('Warlock', 3, 86, ['occult'], 'Occult', 'A'),
    'cultist': ('Cultist', 3, 80, ['occult'], 'Occult', 'AS'),
    'witch': ('Witch', 3, 74, ['occult', 'brewer'], 'Occult', 'U'),
    'shaman': ('Shaman', 3, 62, ['spirit'], 'Spirit', 'S'),
    'druid': ('Druid', 3, 54, ['spirit'], 'Spirit: growth', 'SU'),
    'cleric': ('Cleric', 3, 42, ['priest'], 'Radiant', 'S'),
}
UNIQUE = ['Griffon', 'The Mob']   # not on the web: a beast, and a crowd of peasants

# which game hero each leaf is (game ids), for the md table
HERO_ID = {'oldguard': 'oldguard', 'ranger': 'archer', 'huntress': 'huntress', 'granny': 'granny', 'grandpa': 'grandpa',
           'crossbow': 'crossbowman', 'quarter': 'quartermaster', 'pyro': 'pyromancer', 'water': 'waterMage', 'air': 'airMage',
           'earth': 'earthMage', 'necro': 'necromancer', 'clockmaker': 'clockwork', 'bandit': 'rogueBandit'}

ROLES = {**BASE, **BRANCH, **{k: v[:5] for k, v in LEAF.items()}}
