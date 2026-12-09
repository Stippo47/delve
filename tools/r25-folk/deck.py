"""Round 25 art lane r25-folk: writes the draft deck tools/riffle/decks/r25-r25-folk.json (not sent).
python tools/r25-folk/deck.py"""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
C = "../../../docs/clips/r25-folk/"


def item(i, label, text=None, img=None):
    d = {"id": i, "label": label, "image": C + (img or i) + ".png"}
    if text:
        d["text"] = text
    return d


def part(i, title, text, img):
    return {"id": i, "title": title, "text": text, "images": [C + img + ".png"]}


cards = [
    {"id": "report", "kind": "report", "rarity": "epic", "title": "Undead and folk, redone",
     "text": "Every undead and humanoid foe from last round drawn again, through the game's own outline, at game size here.",
     "why": "Started from the approved art each time: the Rattler's skull, the bandit's helm, the game's mummy, lizardman, goblin "
            "and jackal. No highlight lines, no glows, no arms. Pin anything that looks wrong.",
     "details": "Each room is the real game at phone size: the paladin, the crossbowman and two of today's bandits stand along "
                "the bottom, the new pieces above them.\n\nThe bandits were not touched (approved).\n\nFour humanoids from last "
                "round were cut: see the card about them.",
     "parts": [part("arena-skeletons", "Skeletons", "Skeletons, the court, the bone giant and golem.", "arena-skeletons"),
               part("arena-flesh", "Zombies and graves", "Zombies, ghouls, mummy, gravedigger, plague-bearer, wraith.", "arena-flesh"),
               part("arena-beasts-spirits", "Beasts and spirits", "Bone hound and rat, banshee, wraith, mummy, death knight.", "arena-beasts-spirits"),
               part("arena-folk-a", "Cult and outlaws", "The cult, deckhand, raider, deserter, poacher, dwarf.", "arena-folk-a"),
               part("arena-folk-b", "Greenskins and beasts", "Goblin, orc, kobold, lizardfolk, gnoll, jackal.", "arena-folk-b")]},
    {"id": "notes", "kind": "report", "rarity": "rare", "title": "Your notes, answered",
     "text": "Each of your notes on last round's undead, with last round's piece beside the new one.",
     "why": "Each picture has a hero, the Rattler and a bandit on the left for scale, then last round's piece, then the new one. "
            "Mark any part that's still off.",
     "parts": [
         part("skeleton-knight", "Knight", "Armour now the people's: the bandit's helm, plain steel pauldrons, the heroes' blade. No scratches.", "work/cmp-skeleton-knight"),
         part("skeleton-shield", "Shieldbearer", "Kept. Shield's shine, crack and rust spots taken off; the cross painted flat.", "work/cmp-skeleton-shield"),
         part("skeleton-mage", "Mage", "No glow on hand or staff. A bone staff with a small skull. Blue eyes kept, painted flat.", "work/cmp-skeleton-mage"),
         part("skeleton-crossbow", "Crossbowman", "The Crossbowman hero's crossbow, bolt outlined. Quiver across the back, mouth at the shoulder.", "work/cmp-skeleton-crossbow"),
         part("zombie", "Zombie", "No arms; new hands, one shape with long fingers. Three mouths to choose from.", "work/cmp-zombie"),
         part("zombie-bloated", "Bloated", "Polished: strap gone; the shirt is torn in three real tears with the swollen skin bulging out.", "work/cmp-zombie-bloated"),
         part("zombie-crawler", "Crawler", "No arms: hands planted wide, the back and torn waist dragging behind.", "work/cmp-zombie-crawler"),
         part("ghoul", "Ghoul", "Hands only, and a version with a forearm from the hand. Bigger fangs, plain ears.", "work/cmp-ghoul"),
         part("mummy", "Mummy", "Built on the game's mummy, plus the closed eye slot and the royal headcloth. No glow.", "work/cmp-mummy"),
         dict(part("spirits", "Spirits", "Both redone in the ghost's build: dark eye holes, nothing lit, tails as their own part.", "work/cmp-banshee"), images=[C + "work/cmp-wraith.png", C + "work/cmp-banshee.png"]),
         part("lich", "Lich", "Glows gone: dark sockets, open claw, flat gem; collar's gold edge part of the collar.", "work/cmp-lich"),
         part("death-knight", "Death knight", "Plate gauntlets, horns grown from the helm and mirrored, no eye glow, a broad steel sword.", "work/cmp-death-knight"),
     ]},
    {"id": "skeletons", "kind": "board", "rarity": "rare", "title": "Skeletons and the court",
     "text": "The Rattler's own skull in each, dressed for its job.",
     "why": "Each keeps the Rattler's skull, jaw and bone hands, so they stand beside today's skeletons. Tick the ones that work; "
            "comment on any that don't.",
     "pick": ["skeleton-knight", "death-knight", "skeleton-crossbow"],
     "items": [item("skeleton-knight", "Knight", "Bandit's helm, red plume, steel pauldrons, the heroes' sword."),
               item("skeleton-shield", "Shieldbearer", "Kite shield, bone cross painted on, notched sword."),
               item("skeleton-mage", "Mage", "Purple hood, flat blue eyes, bone staff with a skull."),
               item("skeleton-crossbow", "Crossbowman", "The hero's crossbow, a quiver at the shoulder."),
               item("lich", "Lich", "Gold circlet, high collar, a gold reliquary."),
               item("death-knight", "Death knight", "Horned closed helm, gauntlets, broad sword."),
               item("possessed-armour", "Possessed armour", "Empty plate: the bandit's helm style closed up, a halberd.")]},
    {"id": "bonebeasts", "kind": "board", "rarity": "uncommon", "title": "Bone beasts",
     "text": "Skeletons not built like the Rattler.",
     "why": "No arms on any of them: hands or paws only. Tails lie straight back as their own part so the game can swing them. "
            "Nothing glows.",
     "pick": ["bone-hound", "bone-giant"],
     "items": [item("bone-giant", "Bone giant", "Small skull on a great yoke, big hands, a thighbone club."),
               item("bone-hound", "Bone hound", "A wolf's skeleton, dark sockets, straight tail."),
               item("bone-rat", "Bone rat", "One of a swarm; drawn small in game."),
               item("bone-golem", "Bone golem", "Polished: a cage of thick ribs and a spine over a dark hollow; big fists.")]},
    {"id": "zombies", "kind": "board", "rarity": "rare", "title": "Zombies and the ghoul",
     "text": "Hands only now, no arms.",
     "why": "Each hand is one shape, palm and fingers together, set at the front of the shoulders like the heroes' fists.",
     "pick": ["zombie", "ghoul"],
     "items": [item("zombie", "Shambler", "Lank hair, crooked mouth, reaching hands."),
               item("zombie-bloated", "Bloated", "Polished: real torn holes in the shirt, the swollen skin bulging out."),
               item("zombie-crawler", "Crawler", "Dragging its back, hands planted ahead."),
               item("ghoul", "Ghoul", "Big ears, four fangs, clawed hands.")]},
    {"id": "mouths", "kind": "board", "rarity": "uncommon", "title": "Zombie mouth",
     "text": "You asked to try different mouths. Three on the same zombie.",
     "why": "The mouth is most of the face from above, so it decides the zombie's look. The pick also goes on the bloated "
            "one; the crawler uses the slack one.",
     "pick": ["zombie"],
     "items": [item("zombie", "Crooked", "A crooked grimace, lower at one side, teeth bared."),
               item("zombie-mouth-slack", "Slack", "Jaw hanging open, two teeth left."),
               item("zombie-mouth-gape", "Gape", "A round open moan.")]},
    {"id": "ghoul-arms", "kind": "board", "rarity": "uncommon", "title": "Ghoul: hand or forearm",
     "text": "You asked to see it without arms, maybe with a forearm out of the hand. Both here.",
     "why": "The forearm stops short of the shoulder, so there is no elbow or upper arm. My pick is hands only: it matches "
            "every other foe, and the forearm still reads as an arm at game size.",
     "pick": ["ghoul"],
     "items": [item("ghoul", "Hands only"), item("ghoul-forearm", "Forearm from the hand")]},
    {"id": "mage-eyes", "kind": "question", "rarity": "uncommon", "title": "Skeleton mage's eyes",
     "text": "You liked the mage's eyes but not the glows. They're now flat blue paint in the sockets, no glow. Keep them?",
     "why": "Every other skeleton has dark sockets. Flat blue keeps what you liked without the glow; the other way is dark "
            "sockets like the rest.",
     "pick": "Keep the flat blue: it marks the mage as the court's caster.",
     "images": [C + "skeleton-mage.png"]},
    {"id": "graves", "kind": "board", "rarity": "rare", "title": "Graves and spirits",
     "text": "The mummy, the grave folk, and the two spirits.",
     "why": "The mummy starts from the game's own. The spirits are built like the game's ghost. Where an effect belongs (a "
            "lantern's light, a censer's smoke) the art only marks the spot; the effect itself comes later.",
     "pick": ["mummy", "banshee"],
     "items": [item("mummy", "Mummy", "The game's mummy, royal headcloth, closed eye slot."),
               item("gravedigger", "Gravedigger", "Flat hat, spade, a lantern (flat pane)."),
               item("plague-bearer", "Plague-bearer", "Sack hood, linen band, a censer."),
               item("wraith", "Wraith", "Polished: peaked hood, a gaunt skull face in shadow, long bony fingers."),
               item("banshee", "Banshee", "The ghost with long dark hair, wailing.")]},
    {"id": "outlaws", "kind": "board", "rarity": "rare", "title": "Cult and outlaws",
     "text": "Humanoids you hadn't reviewed yet, redone with every lesson.",
     "why": "Matte cloth with no light ovals, steel like the bandit's helm, beards and knots as one shape, the crossbow the "
            "hero's. The bandits themselves are not touched.",
     "pick": ["cult-hierophant", "sea-raider", "deserter-knight"],
     "items": [item("cult-acolyte", "Acolyte", "Crimson hood, blank mask, sickle."),
               item("cult-hierophant", "Hierophant", "Antlers rooted on a gold circlet, sun staff."),
               item("pirate-deckhand", "Deckhand", "Striped rag, boarding hook."),
               item("sea-raider", "Sea raider", "Steel helm, blond beard, shield, axe."),
               item("deserter-knight", "Deserter", "Old bascinet, mail hood, notched sword."),
               item("poacher", "Poacher", "Fur-ruffed hood, the hero's crossbow.")]},
    {"id": "beastfolk", "kind": "board", "rarity": "rare", "title": "Greenskins, beast-folk",
     "text": "Goblin, orc, kobold, lizardfolk, gnoll, jackal, dwarf.",
     "why": "Started from the game's goblin, lizardman and jackal. Ears and horns grow out of the head now instead of "
            "sitting on it; tails are their own part.",
     "pick": ["lizardfolk", "gnoll", "dwarf-delver"],
     "items": [item("goblin-pothelm", "Pot-helm goblin", "Polished: an upturned saucepan, round, rim and handle; not a bowler."),
               item("orc-berserker", "Orc berserker", "Claw-mark war paint over the crown, two axes."),
               item("kobold", "Kobold", "Polished: swept-back horns, a tail, a tied loot sack, a pick."),
               item("lizardfolk", "Lizardfolk", "The game's lizardman as a frilled lizard, a toothed club."),
               item("gnoll", "Gnoll", "Spotted hyena, ears from the skull, flail."),
               item("jackal-guard", "Jackal guard", "The game's jackal, cleaner."),
               item("dwarf-delver", "Dwarf", "Face showing, beard, helm lamp, pick.")]},
    {"id": "cut", "kind": "question", "rarity": "uncommon", "title": "Four cut as copies",
     "text": "Last round's goblin cutter, hobgoblin, orc warrior and orc shaman copied foes the game already has. Cut them?",
     "why": "Each was the game's own goblin, hobgoblin, orc or orc shaman again with small changes, so they'd add nothing in a "
            "room. The first picture is the game's own; the second, last round's copies.",
     "pick": "Leave them cut; the game's own four stay as they are.",
     "images": [C + "study/game-folk.png", C + "study/r24-folk-1.png"]},
    {"id": "moving", "kind": "report", "rarity": "common", "title": "Parts that move",
     "text": "Tails, the wraith's train, the banshee's hair and the mummy's strips are each their own part.",
     "why": "So the game can swing them, as in this film. Watch it through; pin anything that comes apart.",
     "videos": [C + "moving-parts.mp4"]},
]

deck = {"title": "Undead and folk (round 25)", "topic": "art", "stack": "r25-art", "priority": 2, "cards": cards}
out = ROOT / "tools" / "riffle" / "decks" / "r25-r25-folk.json"
out.write_text(json.dumps(deck, indent=1, ensure_ascii=False), encoding="utf-8")
print(out)
