"""e24-folk step 1: the liked pieces, the heroes and today's humanoid foes, large and at game size (study sheets)."""
from sheets import *
E = ROOT / "art" / "enemies"; H = ROOT / "art" / "heroes"
S = ROOT / "tools" / "e24-folk" / "study"
U = lambda vr, headR: vr * 220 / headR
row("liked-a", [("Wolf", E / "wolf.svg", U(18, 35)), ("Dire wolf", E / "dire-wolf.svg", U(18, 35) * 1.25), ("The Alpha", E / "alpha.svg", U(34, 40)), ("Wisp", E / "wisp.svg", U(16, 34))], S / "liked-a.png")
row("liked-b", [("Ent", E / "ent.svg", U(34, 59)), ("Elder Ent", E / "elder-ent.svg", U(60, 66)), ("Troll", E / "troll.svg", U(40, 66))], S / "liked-b.png", big=2.2)
hs = ["bandit", "paladin", "berserker", "huntress", "pirate", "cultist", "trapper", "samurai", "necromancer", "gladiator"]
row("heroes-a", [(h, H / f"{h}.svg", 86.4) for h in hs[:5]], S / "heroes-a.png", big=5)
row("heroes-b", [(h, H / f"{h}.svg", 86.4) for h in hs[5:]], S / "heroes-b.png", big=5)
bs = ["bandit", "bandit-axe", "bandit-daggers", "bandit-spear", "bandit-torch", "bandit-greatsword", "poacher"]
row("bandits-old", [(b, E / f"{b}.svg", U(22, 54)) for b in bs], S / "bandits-old.png", big=4.4)
row("bandits-old2", [("bandit-brute", E / "bandit-brute.svg", U(30, 64)), ("bandit-chief", E / "bandit-chief.svg", U(32, 54)), ("jackal", E / "jackal.svg", U(22, 54)), ("lizardman", E / "lizardman.svg", U(23, 56)), ("lizardman-blade", E / "lizardman-blade.svg", U(23, 56))], S / "bandits-old2.png", big=3.6)
row("greens-old", [("goblin", E / "goblin.svg", U(16, 42)), ("hobgoblin", E / "hobgoblin.svg", U(22, 54)), ("orc", E / "orc.svg", U(27, 62)), ("orc-shaman", E / "orc-shaman.svg", U(25, 56)), ("chieftain", E / "chieftain.svg", U(34, 60))], S / "greens-old.png", big=3.6)
run()
