// Round 20b, lane herobal20: each hero's balance in one place. The designer: "You have permission to balance the hero's
// as you see fit so they all sit around the same strength (but obviously have some situations they are better at. The
// overall win rate should be around the same on average for many different situations)."
//
// Laid over each hero once, in heroes.js, after ROLE_TUNE and ARMOUR (so a role's share stays the role's).
// Measured with tools/herobal20 (the strength suite and its formula: docs/herobal20.md).
//
// POWER: the even lever, the same shape for every hero, so a hero's profile (what it is best at) is kept:
//   p   its power: health, damage (weapon and every ability) and healing all x p
//   c   its cooldowns: every ability's cooldown x c (abilities count most at tiers II and III, so this mostly moves
//       those tiers against tier I)
// Set by tools/herobal20/tune.mjs from the measured strength, passes by hand on top.
export const POWER = {
// AUTO-BEGIN
  paladin: { p: 1.07, c: 1 },
  tower: { p: 1.07, c: 1 },
  archer: { p: 0.93, c: 1 },
  twinfang: { p: 1.05, c: 1 },
  wildmane: { p: 1.03, c: 1 },
  berserker: { p: 1.04, c: 1.04 },
  granny: { p: 1, c: 1.03 },
  pyromancer: { p: 0.98, c: 0.95 },
  frost: { p: 1.03, c: 1.01 },
  storm: { p: 0.97, c: 1 },
  cleric: { p: 1.08, c: 1.03 },
  bard: { p: 1.08, c: 0.98 },
  druid: { p: 1.1, c: 1 },
  necromancer: { p: 1.07, c: 0.96 },
  plague: { p: 0.96, c: 1 },
  oldguard: { p: 1.02, c: 1.05 },
  dame: { p: 1.11, c: 1 },
  griffon: { p: 1.1, c: 0.97 },
  bulwark: { p: 1.08, c: 0.96 },
  bearskin: { p: 1.02, c: 1 },
  warhelm: { p: 0.93, c: 0.98 },
  rogueBandit: { p: 0.95, c: 1 },
  shade: { p: 0.93, c: 0.97 },
  haymaker: { p: 1.03, c: 1.02 },
  digger: { p: 0.93, c: 1.06 },
  grandpa: { p: 1.11, c: 1.03 },
  alchemist: { p: 0.95, c: 1.05 },
  shaman: { p: 1.09, c: 0.97 },
  witch: { p: 0.92, c: 0.97 },
  warlock: { p: 0.98, c: 0.96 },
  cultist: { p: 0.96, c: 0.98 },
  monk: { p: 0.97, c: 1.03 },
  seer: { p: 1.05, c: 1 },
  chef: { p: 1.02, c: 1 },
  beekeeper: { p: 0.96, c: 0.97 },
  quartermaster: { p: 1.11, c: 0.98 },
  crossbowman: { p: 0.9, c: 1 },
  falconer: { p: 0.95, c: 0.98 },
  grenadier: { p: 0.89, c: 1.02 },
  harpooner: { p: 0.92, c: 0.99 },
  huntress: { p: 0.89, c: 1 },
  marksman: { p: 0.95, c: 0.98 },
  ninja: { p: 0.98, c: 0.97 },
  pirate: { p: 0.97, c: 1.03 },
  slinger: { p: 0.92, c: 1.01 },
  trapper: { p: 0.96, c: 1.01 },
  gladiator: { p: 0.97, c: 1 },
  jester: { p: 1.03, c: 1 },
  samurai: { p: 0.96, c: 0.99 },
  valkyrie: { p: 1.15, c: 0.98 },
  engineer: { p: 1.02, c: 0.94 },
  werewolf: { p: 1.06, c: 1 },
  enchantress: { p: 1.03, c: 1.02 },
  mob: { p: 0.97, c: 1 },
  clockwork: { p: 0.92, c: 1.08 },
  airMage: { p: 0.96, c: 1.02 },
  warden: { p: 1.07, c: 1 },
  telekinetic: { p: 0.92, c: 1.05 },
  earthMage: { p: 0.9, c: 1.02 },
  waterMage: { p: 1.02, c: 1 },
// AUTO-END
};
// HERO_TUNE: the hand changes, each with its reason (the measurement it answers):
//   hp, dmg, atkCd, speed, heal   x that stat     armor, dodge   set it     cd: { abilityId: x }   x that ability's cooldown
// Changes inside a kit (an ability that never fired, a bad target rule) are in the kit files, marked
// "(round 20b, lane herobal20: ...)", and listed under `kit` here so every change to a hero reads in one place.
export const HERO_TUNE = {
};

const healer = (h) => h.abilities.some((ab) => /h/.test(ab.tags || '')) || /heal|mend/i.test(h.abilities.map((a) => a.desc).join(' '));
export function applyHeroTune(HEROES) {
  for (const [id, P] of Object.entries(POWER)) {
    const h = HEROES[id]; if (!h) continue; const s = h.stats;
    s.hp = Math.round(s.hp * P.p); s.dmg = Math.round(s.dmg * P.p * 100) / 100;
    if (healer(h)) s.healMul = (s.healMul || 1) * P.p;
    if (P.c !== 1) for (const ab of h.abilities) ab.cd = Math.round(ab.cd * P.c * 10) / 10;
  }
  for (const [id, T] of Object.entries(HERO_TUNE)) {
    const h = HEROES[id]; if (!h) continue; const s = h.stats;
    for (const k of ['hp', 'dmg', 'atkCd', 'speed']) if (T[k] != null) s[k] = k === 'hp' ? Math.round(s[k] * T[k]) : Math.round(s[k] * T[k] * 100) / 100;
    if (T.heal != null) s.healMul = (s.healMul || 1) * T.heal;
    if (T.armor != null) s.armor = T.armor;
    if (T.dodge != null) s.dodge = T.dodge;
    if (T.cd) for (const ab of h.abilities) if (T.cd[ab.id] != null) ab.cd = Math.round(ab.cd * T.cd[ab.id] * 10) / 10;
  }
}
