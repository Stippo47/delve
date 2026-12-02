# Round 24, lane creator24: the school pictures (docs/creator24.md section 3).
#   schools         all fifteen: what changed, each one's own rule, statuses, landmarks
#   schools-drives  which of the six drives each school feeds (themes are not only for casters)
# python tools/creator24/schools.py   then   node tools/creator24/png.mjs
import os, sys, textwrap
sys.path.insert(0, os.path.dirname(__file__))
from common import *

TAG = {'kept': ('kept', '#8792AA'), 'changed': ('changed by your notes', '#E0A060'), 'yours': ('new: yours', YOURS), 'mine': ('new: mine', '#7FD08A'),
       'hold': ('new: mine, held', '#AEB6C8')}
# name, tag, its own rule, statuses (game names), landmarks, drives {G S H T C M: 0..2}
SCHOOLS = [
    ('Elemental', 'changed', 'Elements mix: wet carries shock and freezes faster, fire dries the wet and burns plants, plants drink water and spread. Now with plants inside (the Druid).',
     'Burn, Wet, Chill, Shock, Stagger, Entangle', 'Pyromancer, the five other Mages, Druid, Warhelm, Harpooner, Digger', {'G': 1, 'S': 1, 'H': 1, 'C': 2, 'M': 1}),
    ('Radiant', 'kept', 'Heals, shields and smites. Hurts the undead and demons more; healing past full turns into a shield.',
     'Radiance', 'Cleric, Paladin, Valkyrie', {'G': 2, 'S': 1, 'C': 1, 'M': 2}),
    ('Death', 'changed', 'Was "Dark" (renamed so Shadow can have the word). Feeds on the fallen: bodies on the floor are its fuel, to raise, burst or drain.',
     'Curse, Bleed, no-heal', 'Necromancer, Granny Reaper', {'S': 1, 'T': 1, 'C': 2}),
    ('Occult', 'changed', 'Pays with its own health for power. Three focuses inside, like the elements: Demonic (imps, hellfire), Eldritch (eyes, madness), Blood.',
     'Bleed, Confuse, Fear', 'Warlock (demonic), Cultist (blood); no eldritch hero yet', {'S': 1, 'T': 1, 'C': 2}),
    ('Hex', 'yours', 'Makes things go wrong instead of hurting: misses, dropped weapons, trips, frogs. A hex jumps to the nearest foe when its holder dies.',
     'Hex (frog), Curse, Weakened, Disarmed', 'Witch', {'T': 2, 'C': 2}),
    ('Spirit', 'changed', 'Totems and links: fixed spots that pulse, friends linked share their hurt. Plants went to Elemental, beasts to Wild.',
     'spirit summons, Warded', 'Shaman, Monk', {'G': 1, 'S': 1, 'C': 1, 'M': 2}),
    ('Illusion', 'kept', 'Fools who to hit: copies take blows, charmed foes swap sides, confused ones wander.',
     'Charm, Confuse', 'Enchantress, Jester', {'T': 2, 'C': 1, 'M': 1}),
    ('Song', 'kept', 'Works by being heard: Silence stops it and the Deaf ignore it. Buffs friends, lulls foes.',
     'Sleepy, buffs', 'Bard', {'G': 1, 'T': 1, 'M': 2}),
    ('Mind', 'kept', 'Moves things and bends time. No element, so nothing resists it, but heavy things barely move.',
     'Slowed, Lifted', 'Telekinetic, Clockmaker, Seer', {'G': 1, 'C': 2, 'M': 1}),
    ('Alchemy', 'yours', 'Everything lands on the floor: puddles and clouds that mix (oil and fire, water spreads poison). Lobbed, so it grows from the rock.',
     'Poison, Sleepy (gas), Wet, Burn', 'Alchemist, Plague Doctor, Witch, Grenadier, Chef', {'H': 2, 'C': 2, 'M': 1}),
    ('Wild', 'mine', 'Packs and beasts: stronger with friends and animals close, calls beasts, takes a beast\'s shape as a stance. Home for the Werewolf and the Bearskin.',
     'Bleed, Fear (howl)', 'Werewolf, Bearskin, Falconer, Beekeeper', {'G': 1, 'S': 2, 'H': 2, 'T': 1}),
    ('Shadow', 'mine', 'Strongest unseen: from behind, in the dark, just after vanishing. Light (Radiant, fire) breaks it. Rogues get a school of their own.',
     'Fear, Weakened, Blind (new)', 'Shade, Ninja', {'S': 1, 'H': 1, 'T': 2}),
    ('Runes', 'mine', 'Marks that wait: glyphs on the floor and on gear that go off later. Can wipe another school\'s patch on the floor: an answer to magic.',
     'Shackle, Silence', 'Warden', {'G': 2, 'C': 1, 'M': 1}),
    ('Artifice', 'mine', 'Built things act on their own: turrets, traps, clockwork. Take a moment to set up; can be repaired. Machines\' home now brews went to Alchemy.',
     'Trapped, Stagger', 'Engineer, Trapper, Quartermaster, Clockmaker', {'G': 2, 'H': 2, 'M': 1}),
    ('Fortune', 'hold', 'Every result rolls: coin flips, lucky crits, wild outcomes; luck can be saved and spent. Fun on video, hard to balance.',
     '(luck)', 'Bandit, Pirate, Jester', {'S': 1, 'H': 1, 'T': 2}),
]

def draw_schools():
    W, cols, cw, ch = 2000, 3, 640, 255
    rows = (len(SCHOOLS) + cols - 1) // cols
    H = 180 + rows * (ch + 16) + 30
    o = svg_open(W, H)
    title(o, 'Schools and themes: fifteen', [
        'Your notes folded in (Alchemy, Hex, plants into Elemental, Occult as demonic and eldritch, Blood inside it), plus five of mine for the gaps.',
        'Each school earns its place with one rule of its own, not just a colour. Landmarks: today\'s heroes that sit in it.'])
    for i, (nm, tag, rule, st, lm, dr) in enumerate(SCHOOLS):
        c, r = i % cols, i // cols
        x, y = 24 + c * (cw + 16), 170 + r * (ch + 16)
        tl, tc = TAG[tag]
        o.append(f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" rx="16" fill="{PANEL}" stroke="{tc if tag != "kept" else "#3A4358"}" stroke-width="{3 if tag != "kept" else 2}"/>')
        o.append(f'<circle cx="{x + 34}" cy="{y + 38}" r="16" fill="{SCHOOL_COL[nm]}" stroke="{DARK}" stroke-width="3"/>')
        text(o, x + 62, y + 48, nm, 30, INK, weight=800)
        text(o, x + cw - 20, y + 46, tl, 20, tc, 'end', 700)
        yy = y + 88
        for line in textwrap.wrap(rule, 56):
            text(o, x + 22, yy, line, 20, INK); yy += 26
        yy += 8
        for lab, val in (('statuses', st), ('landmarks', lm)):
            wrapped = textwrap.wrap(val, 46)
            text(o, x + 22, yy, lab, 18, '#8792AA', weight=700)
            for j, line in enumerate(wrapped):
                text(o, x + 130, yy, line, 19, DIM); yy += 24
            yy += 4
    save('schools', o)

def draw_matrix():
    W = 1600
    rowh = 62; top = 260
    H = top + len(SCHOOLS) * rowh + 110
    o = svg_open(W, H)
    title(o, 'Every school feeds more than casters', [
        'Which of the six drives each school has skills for. Big dot: its heart. Small dot: some skills there.',
        'So a Guard can be Runes or Artifice, a Striker Wild or Blood, a Thief Shadow or Hex: themes for everyone, as you called them.'])
    x0, colw = 450, 190
    for j, (k, lab, a, col, role, plain, does) in enumerate(DRIVES):
        x = x0 + j * colw
        text(o, x, top - 30, lab.upper(), 30, col, 'middle', 800)
    for i, (nm, tag, rule, st, lm, dr) in enumerate(SCHOOLS):
        y = top + i * rowh + 30
        if i % 2 == 0:
            o.append(f'<rect x="20" y="{y - rowh / 2}" width="{W - 40}" height="{rowh}" rx="10" fill="{PANEL}"/>')
        o.append(f'<circle cx="52" cy="{y}" r="13" fill="{SCHOOL_COL[nm]}" stroke="{DARK}" stroke-width="3"/>')
        text(o, 80, y + 10, nm, 28, INK, weight=700)
        tl, tc = TAG[tag]
        if tag != 'kept': text(o, 250, y + 8, {'changed': 'changed'}.get(tag, tl.replace('new: ', '')), 18, tc, weight=700)
        for j, (k, lab, a, col, role, plain, does) in enumerate(DRIVES):
            v = dr.get(k, 0)
            x = x0 + j * colw
            if v:
                o.append(f'<circle cx="{x}" cy="{y}" r="{22 if v == 2 else 11}" fill="{SCHOOL_COL[nm]}" stroke="{DARK}" stroke-width="3"/>')
            else:
                o.append(f'<circle cx="{x}" cy="{y}" r="4" fill="#3A4358"/>')
    text(o, 28, H - 40, 'My read of where each school\'s skills would land; the tagging pass (the second plan\'s stage 3) settles it skill by skill.', 22, DIM)
    save('schools-drives', o)

if __name__ == '__main__':
    draw_schools(); draw_matrix()
